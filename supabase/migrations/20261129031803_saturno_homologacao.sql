create index if not exists favorites_entry_id_idx on public.favorites(entry_id);

-- Legacy data stays available to database operators only. Fresh installs may not have this table.
do $$
begin
  if to_regclass('public.feedbacks') is not null then
    alter table public.feedbacks enable row level security;
    revoke all on public.feedbacks from public, anon, authenticated;
    comment on table public.feedbacks is
      'Tabela legada preservada. Sem políticas para a API pública; o contato atual usa contact_messages.';
  end if;
end;
$$;

alter policy entries_public on public.entries to anon;
drop policy entries_editors on public.entries;
alter policy entries_allowed on public.entries using (
  visibility = 'publico'
  or (select saturno_private.role_for_session()) in ('OWNER', 'ADMIN')
  or (
    (select saturno_private.role_for_session()) is not null
    and exists (
      select 1 from public.entry_access g
      where g.entry_id = entries.id and g.user_id = (select auth.uid())
    )
  )
);
create policy entries_insert on public.entries for insert to authenticated
  with check ((select saturno_private.role_for_session()) in ('OWNER', 'ADMIN'));
create policy entries_update on public.entries for update to authenticated
  using ((select saturno_private.role_for_session()) in ('OWNER', 'ADMIN'))
  with check ((select saturno_private.role_for_session()) in ('OWNER', 'ADMIN'));
create policy entries_delete on public.entries for delete to authenticated
  using ((select saturno_private.role_for_session()) in ('OWNER', 'ADMIN'));

drop policy grant_manage on public.entry_access;
create policy grant_insert on public.entry_access for insert to authenticated
  with check ((select saturno_private.role_for_session()) = 'OWNER');
create policy grant_update on public.entry_access for update to authenticated
  using ((select saturno_private.role_for_session()) = 'OWNER')
  with check ((select saturno_private.role_for_session()) = 'OWNER');
create policy grant_delete on public.entry_access for delete to authenticated
  using ((select saturno_private.role_for_session()) = 'OWNER');

alter policy attachments_public on public.attachments to anon;
drop policy attachments_edit on public.attachments;
alter policy attachments_granted on public.attachments using (
  (is_public and exists (
    select 1 from public.entries e where e.id = entry_id and e.visibility = 'publico'
  ))
  or (select saturno_private.role_for_session()) in ('OWNER', 'ADMIN')
  or (
    (select saturno_private.role_for_session()) is not null
    and exists (
      select 1 from public.entry_access g
      where g.entry_id = attachments.entry_id and g.user_id = (select auth.uid())
    )
  )
);
create policy attachments_insert on public.attachments for insert to authenticated
  with check ((select saturno_private.role_for_session()) in ('OWNER', 'ADMIN'));
create policy attachments_delete on public.attachments for delete to authenticated
  using ((select saturno_private.role_for_session()) in ('OWNER', 'ADMIN'));

create index contact_messages_email_created_idx
  on public.contact_messages (lower(email), created_at desc);
grant select (email, message, created_at) on public.contact_messages to service_role;

create or replace function public.saturno_submit_contact(
  fingerprint text, sender_name text, sender_email text, content text
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare total integer;
begin
  if fingerprint is null or fingerprint !~ '^[0-9a-f]{64}$' then raise invalid_parameter_value; end if;
  delete from saturno_private.contact_limits where window_start < now() - interval '2 days';
  insert into saturno_private.contact_limits as limits values (fingerprint, date_trunc('hour', now()), 1)
  on conflict on constraint contact_limits_pkey do update set hits = least(limits.hits + 1, 6)
  returning hits into total;
  if total > 5 then return false; end if;

  -- Serialize matching senders independently of the rate limit's network fingerprint.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('saturno-contact:' || lower(sender_email), 0)
  );
  if exists (
    select 1 from public.contact_messages
    where lower(email) = lower(sender_email) and message = content
      and created_at >= now() - interval '15 minutes'
  ) then return false; end if;
  insert into public.contact_messages(name, email, message) values (sender_name, sender_email, content);
  return true;
end;
$$;
