import { canonicalOrigin,publicMetadata } from '@/lib/site-metadata'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { External,Heading,ProjectArt,Tags } from '@/components/public'
import { publicEntry,publicFiles } from '@/lib/content'
import { linkLabels,statuses } from '@/lib/model'
import { caseSections } from '@/lib/case-study'
import { StructuredData } from '@/components/structured-data'
type Params={params:Promise<{slug:string}>}
async function getProject({params}:Params){return publicEntry('projeto',(await params).slug)}
export async function generateMetadata(p:Params){
  const project=await getProject(p)
  if(!project)return {title:'Projeto indisponível',robots:{index:false}}
  return publicMetadata('/projetos/'+project.slug,project.title,project.summary)
}
export default async function Page(p:Params){
  const project=await getProject(p)
  if(!project)notFound()
  const attachments=await publicFiles(project.id)
  return <div className="frame page project-page"><Link className="text-link" href="/projetos" transitionTypes={['project']}>Voltar a projetos</Link>
    <StructuredData value={{'@context':'https://schema.org','@type':'CreativeWork',name:project.title,description:project.summary,
      url:canonicalOrigin+'/projetos/'+project.slug,author:{'@type':'Person','@id':canonicalOrigin+'/#gustavo-gomes',name:'Gustavo Gomes'},
      keywords:project.tags,inLanguage:'pt-BR'}}/>
    <div className="project-masthead"><Heading label={project.group_name || 'Projeto'} title={project.title} description={project.summary}/><ProjectArt project={project}/></div>
    <div className="project-facts"><p className="pill">{statuses[project.status]}</p><Tags tags={project.tags}/></div>
    {caseSections(project.body).map(({title,text},index)=><section className="project-body" key={index}><h2>{title}</h2><p className="prose">{text}</p></section>)}
    {(Object.keys(project.links).length>0||attachments.length>0)&&<section className="section"><h2>Links e demonstrações</h2>
      <div className="actions">{Object.entries(project.links).map(([key,href])=><External key={key} href={href}>{linkLabels[key]||key}</External>)}</div>
      {attachments.length>0&&<div className="media-grid">{attachments.map(file=>file.mime.startsWith('image/')?<figure key={file.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={'/arquivo/'+file.id} alt={file.name} loading="lazy"/>
      </figure>:<a className="text-link" key={file.id} href={'/arquivo/'+file.id}>Baixar {file.name}</a>)}</div>}
    </section>}
  </div>
}
