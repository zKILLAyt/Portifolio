'use server'
import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getAccess } from './access'
import { adminDb,authEmailAvailable } from './supabase'
import { entrySchema,linkLabels,uuid,url } from './model'
import { validateUpload } from './upload-file.mjs'

export type Result={message:string,ok?:boolean}
const fail=(message='Não foi possível concluir a operação.'):Result=>({message})
function refreshed(){
  revalidatePath('/','layout')
}
export async function saveEntry(id:string|null,_:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  if(!access?.editor)return fail('Permissão insuficiente.')
  if(id&&!uuid.safeParse(id).success)return fail()
  const links=Object.fromEntries(Object.keys(linkLabels).flatMap(key=>{
    const value=String(form.get(key)??'').trim()
    return value?[[key,value]]:[]
  }))
  const input=entrySchema.safeParse({...Object.fromEntries(form),featured:form.has('featured'),
    tags:[...new Set(String(form.get('tags')||'').split(',').map(tag=>tag.trim()).filter(Boolean))],links})
  if(!input.success)return fail('Revise os campos, o identificador e os endereços dos links.')
  const write=id?access.db.from('entries').update(input.data).eq('id',id):access.db.from('entries').insert(input.data)
  const {data,error}=await write.select('id').single()
  if(error)return fail(error.code==='23505'?'Já existe um registro desse tipo com o mesmo identificador.':undefined)
  refreshed()
  if(!id)redirect('/painel/conteudo/'+data.id)
  return {message:'Conteúdo salvo.',ok:true}
}
export async function deleteEntry(id:string,confirmed:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  if(!access?.editor||!uuid.safeParse(id).success)return fail('Permissão insuficiente.')
  if(form.get('confirm')!=='sim')return fail('Marque a confirmação para excluir.')
  const {data,error}=await access.db.from('entries').delete().eq('id',id).select('id').maybeSingle()
  if(error||!data)return fail(error?.code==='23503'?'Remova os anexos antes de excluir este registro.':undefined)
  refreshed()
  redirect('/painel')
}
export async function uploadFile(entryId:string,_:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  if(!access?.editor||!uuid.safeParse(entryId).success)return fail('Permissão insuficiente.')
  const admin=adminDb()
  if(!admin)return fail('Envio de arquivos indisponível.')
  const file=form.get('file')
  if(!(file instanceof File))return fail('Selecione um arquivo.')
  const upload=await validateUpload(file)
  if('error' in upload)return fail(upload.error==='size'?'Selecione um arquivo de até 3,5 MiB.':'Use um arquivo PNG, JPEG, WebP, PDF ou ZIP válido.')
  const {mime}=upload
  const {data:entry}=await access.db.from('entries').select('kind,slug').eq('id',entryId).maybeSingle()
  if(!entry)return fail('Registro indisponível.')
  if(entry.kind==='site'&&entry.slug==='curriculo'&&mime!=='application/pdf')return fail('O currículo deve estar em PDF.')
  const id=randomUUID(), path=entryId+'/'+id
  const storage=admin.storage.from('saturno-files')
  const {error}=await storage.upload(path,file,{contentType:mime,upsert:false,cacheControl:'0'})
  if(error)return fail('Falha no upload. Confira o tamanho e o formato do arquivo.')
  const name=file.name.replace(/[\u0000-\u001f\u007f/\\]/g,'').slice(0,200) || 'Arquivo'
  const {error:metadataError}=await admin.rpc('saturno_attach_file',{
    actor:access.user.id,file_id:id,entry:entryId,filename:name,content_type:mime,public_read:form.has('public'),
  })
  if(metadataError){
    const {data:linked,error:checkError}=await admin.from('attachments').select('id').eq('id',id).maybeSingle()
    if(!linked){
      if(!checkError)await storage.remove([path])
      return fail('Falha ao vincular o arquivo.')
    }
  }
  refreshed()
  return {message:'Arquivo enviado.',ok:true}
}
export async function removeFile(id:string,_:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  if(!access?.editor||!uuid.safeParse(id).success)return fail('Permissão insuficiente.')
  const admin=adminDb()
  if(!admin)return fail('Remoção de arquivos indisponível.')
  if(form.get('confirm')!=='sim')return fail('Marque a confirmação para remover.')
  const {data}=await access.db.from('attachments').select('object_path').eq('id',id).maybeSingle()
  if(!data)return fail('Arquivo indisponível.')
  const {error}=await admin.storage.from('saturno-files').remove([data.object_path])
  if(error)return fail('Falha ao remover o arquivo.')
  const {error:unlink}=await admin.rpc('saturno_detach_file',{actor:access.user.id,file_id:id})
  if(unlink)return fail('Falha ao remover o vínculo. Refaça a operação.')
  refreshed()
  return {message:'Arquivo removido.',ok:true}
}
export async function setFavorite(id:string,enabled:boolean){
  const access=await getAccess()
  if(!access?.profile||!uuid.safeParse(id).success)return
  const user_id=access.user.id
  const {error}=enabled?await access.db.from('favorites').insert({entry_id:id,user_id}):
    await access.db.from('favorites').delete().eq('entry_id',id).eq('user_id',user_id)
  if(error&&error.code!=='23505')throw new Error('Não foi possível atualizar o favorito.')
  revalidatePath('/painel')
}
export async function savePreferences(_:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  if(!access?.profile)return fail('Permissão insuficiente.')
  const input=z.object({display_name:z.string().trim().min(1).max(120),view_mode:z.enum(['lista','grade'])}).safeParse(Object.fromEntries(form))
  if(!input.success)return fail('Preencha o nome e o modo de visualização.')
  const {error}=await access.db.rpc('saturno_preferences',input.data)
  if(error)return fail()
  revalidatePath('/painel','layout')
  return {message:'Preferências salvas.',ok:true}
}
export async function invite(_:Result|null,form:FormData):Promise<Result>{
  if(!authEmailAvailable)return fail('Envio de convites indisponível neste ambiente.')
  const access=await getAccess(), admin=adminDb()
  if(!access?.owner||!admin)return fail('Convites indisponíveis.')
  const input=z.object({email:z.email().max(254),role:z.enum(['ADMIN','USER'])}).safeParse(Object.fromEntries(form))
  if(!input.success)return fail('Informe um e-mail e um nível de acesso válidos.')
  const {data,error}=await admin.auth.admin.inviteUserByEmail(input.data.email,{redirectTo:new URL('/estacao/confirmar',url).href})
  if(error||!data.user)return fail('Não foi possível convidar. Confira o endereço e a configuração de e-mail.')
  const {error:profileError}=await admin.from('profiles').insert({id:data.user.id,email:input.data.email,access_role:input.data.role})
  if(profileError)return fail('Convite enviado. Vincule manualmente o perfil antes de liberar o acesso.')
  revalidatePath('/painel/usuarios')
  return {message:'Convite enviado.',ok:true}
}
export async function changeRole(_:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  const input=z.object({target_user:uuid,new_role:z.enum(['ADMIN','USER'])}).safeParse(Object.fromEntries(form))
  if(!access?.owner||!input.success)return fail('Permissão insuficiente ou dados inválidos.')
  const {error}=await access.db.rpc('saturno_set_role',input.data)
  if(error)return fail()
  revalidatePath('/painel/usuarios')
  return {message:'Permissão atualizada.',ok:true}
}
export async function changeGrant(_:Result|null,form:FormData):Promise<Result>{
  const access=await getAccess()
  const input=z.object({user_id:uuid,entry_id:uuid,mode:z.enum(['liberar','revogar'])}).safeParse(Object.fromEntries(form))
  if(!access?.owner||!input.success)return fail('Permissão insuficiente ou dados inválidos.')
  const {user_id,entry_id,mode}=input.data
  const {error}=mode==='liberar'?await access.db.from('entry_access').upsert({user_id,entry_id},{ignoreDuplicates:true}):
    await access.db.from('entry_access').delete().eq('user_id',user_id).eq('entry_id',entry_id)
  if(error)return fail()
  revalidatePath('/painel/usuarios')
  return {message:mode==='liberar'?'Acesso liberado.':'Acesso revogado.',ok:true}
}

