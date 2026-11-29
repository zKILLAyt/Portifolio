create schema saturno_private;
revoke all on schema saturno_private from public;
grant usage on schema saturno_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '' check (length(display_name)<=120),
  access_role text not null check (access_role in ('OWNER','ADMIN','USER')),
  created_at timestamptz not null default now()
);
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('projeto','ferramenta','categoria','tecnologia','experiencia','formacao','certificacao','site')),
  slug text not null check (length(slug)<=90 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) between 1 and 120),
  summary text not null default '' check (length(summary)<=400),
  body text not null default '' check (length(body)<=12000),
  group_name text not null default '' check (length(group_name)<=100),
  tags text[] not null default '{}' check (cardinality(tags)<=24 and length(array_to_string(tags,','))<=1464),
  status text not null default 'em-desenvolvimento' check (status in ('ativo','em-desenvolvimento','arquivado')),
  visibility text not null default 'privado' check (visibility in ('publico','privado')),
  featured boolean not null default false,
  links jsonb not null default '{}' check (jsonb_typeof(links)='object' and length(links::text)<=5000
    and not jsonb_path_exists(links, '$.* ? (@.type() != "string" || !(@ like_regex "^https?://[^[:space:]]+$" flag "i"))')),
  position integer not null default 0 check (position between 0 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(kind,slug)
);
create index public_entries on public.entries(kind,position,title) where visibility='publico';
create index recent_entries on public.entries(updated_at desc);
create table public.entry_access (
  entry_id uuid references public.entries(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key(entry_id,user_id)
);
create index entry_access_user on public.entry_access(user_id);
create table public.attachments (
  id uuid primary key,
  entry_id uuid not null references public.entries(id) on delete restrict,
  name text not null check(length(name) between 1 and 200),
  mime text not null check (mime in ('image/webp','image/png','image/jpeg','application/pdf','application/zip')),
  object_path text not null unique check (object_path = entry_id::text || '/' || id::text),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create index attachment_entry on public.attachments(entry_id);
create table public.favorites (
  user_id uuid references public.profiles(id) on delete cascade,
  entry_id uuid references public.entries(id) on delete cascade,
  primary key(user_id,entry_id)
);
create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  view_mode text not null default 'lista' check (view_mode in ('lista','grade'))
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 100),
  email text not null check (length(email) between 3 and 254),
  message text not null check (length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);
create table public.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  resource text not null,
  operation text not null,
  target text,
  created_at timestamptz not null default now()
);
create index recent_activity on public.activity_logs(created_at desc);
create table saturno_private.contact_limits (
  fingerprint text not null, window_start timestamptz not null, hits integer not null,
  primary key(fingerprint,window_start)
);

alter table public.profiles enable row level security;
alter table public.entries enable row level security;
alter table public.entry_access enable row level security;
alter table public.attachments enable row level security;
alter table public.favorites enable row level security;
alter table public.user_preferences enable row level security;
alter table public.contact_messages enable row level security;
alter table public.activity_logs enable row level security;
alter table saturno_private.contact_limits enable row level security;

create function saturno_private.role_for_session() returns text language sql stable security definer set search_path='' as $$
  select p.access_role from public.profiles p
  where p.id=(select auth.uid())
    and exists(select 1 from auth.sessions s where s.id::text=auth.jwt()->>'session_id' and s.user_id=p.id
      and (s.not_after is null or s.not_after>now()))
    and (auth.jwt()->>'aal'='aal2' or not exists(
      select 1 from auth.mfa_factors f where f.user_id=p.id and f.status='verified'));
$$;
revoke all on function saturno_private.role_for_session() from public,anon;
grant execute on function saturno_private.role_for_session() to authenticated;

create policy entries_public on public.entries for select to anon, authenticated using (visibility='publico');
create policy entries_allowed on public.entries for select to authenticated using (
  (select saturno_private.role_for_session()) is not null and
  exists(select 1 from public.entry_access g where g.entry_id=entries.id and g.user_id=(select auth.uid()))
);
create policy entries_editors on public.entries for all to authenticated
  using ((select saturno_private.role_for_session()) in ('OWNER','ADMIN'))
  with check ((select saturno_private.role_for_session()) in ('OWNER','ADMIN'));
create policy profile_read on public.profiles for select to authenticated
  using ((select saturno_private.role_for_session()) is not null and (id=(select auth.uid()) or (select saturno_private.role_for_session())='OWNER'));
create policy own_name on public.profiles for update to authenticated
  using ((select saturno_private.role_for_session()) is not null and id=(select auth.uid()))
  with check ((select saturno_private.role_for_session()) is not null and id=(select auth.uid()));
create policy grant_read on public.entry_access for select to authenticated
  using ((select saturno_private.role_for_session())='OWNER' or (user_id=(select auth.uid()) and (select saturno_private.role_for_session()) is not null));
create policy grant_manage on public.entry_access for all to authenticated
  using ((select saturno_private.role_for_session())='OWNER') with check ((select saturno_private.role_for_session())='OWNER');

create policy attachments_public on public.attachments for select to anon,authenticated using (
  is_public and exists(select 1 from public.entries e where e.id=entry_id and e.visibility='publico')
);
create policy attachments_granted on public.attachments for select to authenticated using (
  (select saturno_private.role_for_session()) is not null and
  exists(select 1 from public.entry_access g where g.entry_id=attachments.entry_id and g.user_id=(select auth.uid()))
);
create policy attachments_edit on public.attachments for all to authenticated
  using ((select saturno_private.role_for_session()) in ('OWNER','ADMIN'))
  with check ((select saturno_private.role_for_session()) in ('OWNER','ADMIN'));

create policy favorites_read on public.favorites for select to authenticated
  using (user_id=(select auth.uid()) and (select saturno_private.role_for_session()) is not null and exists(select 1 from public.entries e where e.id=entry_id));
create policy favorites_add on public.favorites for insert to authenticated
  with check (user_id=(select auth.uid()) and (select saturno_private.role_for_session()) is not null and exists(select 1 from public.entries e where e.id=entry_id));
create policy favorites_delete on public.favorites for delete to authenticated
  using (user_id=(select auth.uid()) and (select saturno_private.role_for_session()) is not null);
create policy preferences_own on public.user_preferences for all to authenticated
  using (user_id=(select auth.uid()) and (select saturno_private.role_for_session()) is not null)
  with check (user_id=(select auth.uid()) and (select saturno_private.role_for_session()) is not null);
create policy contact_owner on public.contact_messages for select to authenticated using ((select saturno_private.role_for_session())='OWNER');
create policy audit_owner on public.activity_logs for select to authenticated using ((select saturno_private.role_for_session())='OWNER');

revoke all on public.entries,public.profiles,public.entry_access,public.attachments,public.favorites,
  public.user_preferences,public.contact_messages,public.activity_logs from public,anon,authenticated;
grant select on public.entries,public.attachments to anon,authenticated;
grant insert,update,delete on public.entries,public.entry_access,public.favorites,public.user_preferences to authenticated;
grant insert,delete on public.attachments to authenticated;
grant select on public.profiles,public.entry_access,public.favorites,public.user_preferences,public.activity_logs,public.contact_messages to authenticated;
grant update(display_name) on public.profiles to authenticated;
grant select,insert on public.profiles to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('saturno-files','saturno-files',false,8388608,array['image/webp','image/png','image/jpeg','application/pdf','application/zip']);
create policy saturno_storage_read on storage.objects for select to anon, authenticated using (
  bucket_id='saturno-files' and exists(select 1 from public.attachments a where a.object_path=storage.objects.name)
);
create policy saturno_storage_upload on storage.objects for insert to authenticated with check (
  bucket_id='saturno-files' and (select saturno_private.role_for_session()) in ('OWNER','ADMIN')
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}$'
);
create policy saturno_storage_edit_read on storage.objects for select to authenticated using (
  bucket_id='saturno-files' and (select saturno_private.role_for_session()) in ('OWNER','ADMIN')
);
create policy saturno_storage_remove on storage.objects for delete to authenticated using (
  bucket_id='saturno-files' and (select saturno_private.role_for_session()) in ('OWNER','ADMIN')
);

create function saturno_private.touch_entry() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
create trigger touch_entry before update on public.entries for each row execute function saturno_private.touch_entry();

create function saturno_private.audit() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.activity_logs(actor_id,resource,operation,target)
  values(auth.uid(),tg_table_name,tg_op,coalesce(
    to_jsonb(new)->>'id',to_jsonb(old)->>'id',to_jsonb(new)->>'entry_id',to_jsonb(old)->>'entry_id'
  ));
  return null;
end;
$$;
revoke all on function saturno_private.audit() from public,anon,authenticated;
create trigger audit_entry after insert or update or delete on public.entries for each row execute function saturno_private.audit();
create trigger audit_attachment after insert or delete on public.attachments for each row execute function saturno_private.audit();
create trigger audit_grant after insert or delete on public.entry_access for each row execute function saturno_private.audit();
create trigger audit_profile after insert or update or delete on public.profiles for each row execute function saturno_private.audit();

create function saturno_private.set_role(target_user uuid, new_role text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if (select saturno_private.role_for_session()) is distinct from 'OWNER'
    or new_role not in ('ADMIN','USER') then raise insufficient_privilege; end if;
  update public.profiles set access_role=new_role where id=target_user and access_role<>'OWNER';
  if not found then raise exception 'Perfil indisponível'; end if;
end;
$$;
revoke all on function saturno_private.set_role(uuid,text) from public,anon;
grant execute on function saturno_private.set_role(uuid,text) to authenticated;
create function public.saturno_set_role(target_user uuid,new_role text) returns void
language sql security invoker set search_path='' as $$select saturno_private.set_role(target_user,new_role)$$;
revoke all on function public.saturno_set_role(uuid,text) from public,anon;
grant execute on function public.saturno_set_role(uuid,text) to authenticated;

grant usage on schema saturno_private to service_role;
grant select,insert,update,delete on saturno_private.contact_limits to service_role;
create policy service_contact_limit on saturno_private.contact_limits for all to service_role using (true) with check (true);
grant insert on public.contact_messages to service_role;
create function public.saturno_submit_contact(fingerprint text, sender_name text,sender_email text,content text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare total integer;
begin
  if fingerprint is null or fingerprint !~ '^[0-9a-f]{64}$' then raise invalid_parameter_value; end if;
  delete from saturno_private.contact_limits where window_start<now()-interval '2 days';
  insert into saturno_private.contact_limits as limits values(fingerprint,date_trunc('hour',now()),1)
  on conflict on constraint contact_limits_pkey do update set hits=least(limits.hits+1,6) returning hits into total;
  if total>5 then return false; end if;
  insert into public.contact_messages(name,email,message) values(sender_name,sender_email,content);
  return true;
end;
$$;
revoke all on function public.saturno_submit_contact(text,text,text,text) from public,anon,authenticated;
grant execute on function public.saturno_submit_contact(text,text,text,text) to service_role;

