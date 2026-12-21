import { ArrowUpRight, FlaskConical } from 'lucide-react'
import { publicMetadata } from '@/lib/site-metadata'
import Link from 'next/link'
import { External,Heading,Tags } from '@/components/public'
import { list,site,publicFiles } from '@/lib/content'
import { panelAvailable } from '@/lib/supabase'
import { linkLabels } from '@/lib/model'
export const metadata=publicMetadata('/laboratorio','Gusta Labs','Ferramentas, automações e experimentos do laboratório de Gustavo Gomes.')
export default async function Page(){
  const [settings,tools]=await Promise.all([site(),list('ferramenta')])
  const resources=await Promise.all(tools.map(async tool=>({tool,files:await publicFiles(tool.id)})))
  return <div className="frame page lab-page"><Heading label="Laboratório" title={settings.laboratorio?.title || 'Gusta Labs'} description={settings.laboratorio?.summary}/>
    {panelAvailable&&<div className="lab-banner"><FlaskConical size={38} strokeWidth={1.25} aria-hidden="true"/><div><h2>Estação de acesso</h2><p>{settings.laboratorio?.body}</p></div><Link className="button main-button" href="/estacao">Acessar estação</Link></div>}
    <section className="section"><h2>Recursos públicos</h2>{resources.length===0&&<p className="empty">Nenhum recurso publicado.</p>}
      {resources.map(({tool,files})=><article className="tool-row" key={tool.id}><h3><Link className="text-link" href={'/laboratorio/'+tool.slug}>{tool.title}<ArrowUpRight size={17} aria-hidden="true"/></Link></h3>{tool.group_name&&<p className="eyebrow">{tool.group_name}</p>}<p>{tool.summary}</p><Tags tags={tool.tags}/><div className="actions">
        {Object.entries(tool.links).map(([key,href])=><External key={key} href={href}>{linkLabels[key]||key}</External>)}
        {files.map(file=><a className="button secondary" key={file.id} href={'/arquivo/'+file.id}>Baixar {file.name}</a>)}
      </div></article>)}
    </section>
  </div>
}
