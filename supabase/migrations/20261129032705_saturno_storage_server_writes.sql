-- Browsers may read authorized files, but writes must pass the application server's validation.
drop policy saturno_storage_upload on storage.objects;
drop policy saturno_storage_edit_read on storage.objects;
drop policy saturno_storage_remove on storage.objects;
drop policy attachments_insert on public.attachments;
drop policy attachments_delete on public.attachments;
revoke insert, delete on public.attachments from authenticated;
grant select, insert, delete on public.attachments to service_role;

create or replace function saturno_private.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.activity_logs(actor_id, resource, operation, target)
  values(coalesce(auth.uid(), case when current_setting('role', true) = 'service_role'
    then nullif(current_setting('saturno.actor_id', true), '')::uuid end),
    tg_table_name, tg_op, coalesce(
      to_jsonb(new)->>'id', to_jsonb(old)->>'id', to_jsonb(new)->>'entry_id', to_jsonb(old)->>'entry_id'
    ));
  return null;
end;
$$;

create function public.saturno_attach_file(
  actor uuid, file_id uuid, entry uuid, filename text, content_type text, public_read boolean
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform set_config('saturno.actor_id', actor::text, true);
  insert into public.attachments(id, entry_id, name, mime, object_path, is_public)
  values(file_id, entry, filename, content_type, entry::text || '/' || file_id::text, public_read);
end;
$$;
create function public.saturno_detach_file(actor uuid, file_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform set_config('saturno.actor_id', actor::text, true);
  delete from public.attachments where id = file_id;
end;
$$;
revoke all on function public.saturno_attach_file(uuid, uuid, uuid, text, text, boolean),
  public.saturno_detach_file(uuid, uuid) from public, anon, authenticated;
grant execute on function public.saturno_attach_file(uuid, uuid, uuid, text, text, boolean),
  public.saturno_detach_file(uuid, uuid) to service_role;

update storage.buckets set file_size_limit = 3670016
where id = 'saturno-files';

create function public.saturno_orphan_files()
returns table (object_path text) language sql stable security invoker set search_path = '' as $$
  select o.name from storage.objects o
  where o.bucket_id = 'saturno-files'
    and o.created_at < now() - interval '24 hours'
    and o.name ~ '^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and not exists (select 1 from public.attachments a where a.object_path = o.name)
  order by o.created_at, o.name
  limit 100;
$$;
revoke all on function public.saturno_orphan_files() from public, anon, authenticated;
grant execute on function public.saturno_orphan_files() to service_role;
