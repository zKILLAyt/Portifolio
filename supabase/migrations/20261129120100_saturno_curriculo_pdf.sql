grant update (is_public) on public.attachments to service_role;
grant select (id, kind, slug) on public.entries to service_role;

drop trigger audit_attachment on public.attachments;
create trigger audit_attachment after insert or update or delete on public.attachments
for each row execute function saturno_private.audit();

create or replace function public.saturno_attach_file(
  actor uuid, file_id uuid, entry uuid, filename text, content_type text, public_read boolean
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  resume boolean;
begin
  perform set_config('saturno.actor_id', actor::text, true);
  select kind = 'site' and slug = 'curriculo' into resume
    from public.entries where id = entry;
  if resume then
    if content_type <> 'application/pdf' then
      raise exception 'O currículo deve estar em PDF' using errcode = '23514';
    end if;
    if public_read then
      perform pg_advisory_xact_lock(hashtextextended(entry::text, 0));
      update public.attachments set is_public = false
        where entry_id = entry and mime = 'application/pdf' and is_public;
    end if;
  end if;
  insert into public.attachments(id, entry_id, name, mime, object_path, is_public)
  values(file_id, entry, filename, content_type, entry::text || '/' || file_id::text, public_read);
end;
$$;
