alter policy saturno_storage_read on storage.objects using (
  bucket_id='saturno-files'
  and (select storage.allow_only_operation('object.get_authenticated'))
  and exists(select 1 from public.attachments a where a.object_path=storage.objects.name)
);

alter policy saturno_storage_edit_read on storage.objects using (
  bucket_id='saturno-files'
  and (select storage.allow_any_operation(array['object.delete','object.delete_many']))
  and (select saturno_private.role_for_session()) in ('OWNER','ADMIN')
);
