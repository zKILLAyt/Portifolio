import { publicMetadata } from '@/lib/site-metadata'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Heading,External } from '@/components/public'
import { LabTool } from '@/components/lab-tools'
import { publicEntry,publicFiles } from '@/lib/content'
import { linkLabels } from '@/lib/model'
type Params={params:Promise<{slug:string}>}
async function getTool({params}:Params){return publicEntry('ferramenta',(await params).slug)}
export async function generateMetadata(params:Params){
  const entry=await getTool(params)
  return entry?publicMetadata('/laboratorio/'+entry.slug,entry.title,entry.summary):{title:'Ferramenta indisponível',robots:{index:false}}
}
export default async function Page(params:Params){
  const entry=await getTool(params)
  if(!entry)notFound()
  const attachments=await publicFiles(entry.id)
  return <div className="frame page tool-page"><Link className="text-link" href="/laboratorio">Voltar ao laboratório</Link><Heading label="Gusta Labs" title={entry.title} description={entry.summary}/>
    {entry.body&&<p className="prose">{entry.body}</p>}
    {(entry.slug==='base64'||entry.slug==='sha256')&&<LabTool kind={entry.slug}/>}
    <div className="actions">{Object.entries(entry.links).map(([key,href])=><External key={key} href={href}>{linkLabels[key]||key}</External>)}
      {attachments.map(file=><a key={file.id} className="button secondary" href={'/arquivo/'+file.id}>Baixar {file.name}</a>)}</div>
  </div>
}
