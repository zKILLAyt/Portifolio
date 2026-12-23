-- A CDN do Supabase confere o acesso com object.get_authenticated_info antes de entregar o arquivo.
-- As duas operações usam as regras de public.attachments. Links assinados e listagens continuam bloqueados.
alter policy saturno_storage_read on storage.objects using (
  bucket_id='saturno-files'
  and (select storage.allow_any_operation(array['object.get_authenticated','object.get_authenticated_info']))
  and exists(select 1 from public.attachments a where a.object_path=storage.objects.name)
);
