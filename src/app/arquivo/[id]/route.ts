import { publicDb,authDb } from '@/lib/supabase'
import { uuid } from '@/lib/model'
import { publicResumePdf } from '@/lib/content'

const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'}
const unavailable=()=>new Response(null,{status:404,headers})

export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params
  const parsed=uuid.safeParse(id)
  if(!parsed.success)return unavailable()
  const search=new URL(request.url).searchParams
  const privateFile=search.get('acesso')==='privado'
  const db=privateFile?await authDb():publicDb()
  const {data}=db?await db.from('attachments').select('name,object_path,mime').eq('id',id).maybeSingle():{data:null}
  if(!db||!data)return unavailable()
  const resumePreview=!privateFile&&search.get('visualizar')==='curriculo'
  if(resumePreview&&(data.mime!=='application/pdf'||(await publicResumePdf())?.id!==id))return unavailable()
  const {data:stream}=await db.storage.from('saturno-files').download(data.object_path,{}, {cache:'no-store'}).asStream()
  if(!stream)return unavailable()
  const inline=!privateFile&&(data.mime.startsWith('image/')||resumePreview)
  const filename=encodeURIComponent(data.name).replace(/['()*]/g,character=>'%'+character.charCodeAt(0).toString(16))
  return new Response(stream,{headers:{
    ...headers,
    'Content-Type':data.mime,
    'Content-Disposition':inline?'inline':`attachment; filename*=UTF-8''${filename}`,
  }})
}
