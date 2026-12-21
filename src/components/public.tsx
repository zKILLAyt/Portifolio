import Link from 'next/link'
import { ViewTransition } from 'react'
import { ArrowUpRight, BookOpen, Boxes, Braces, CalendarCheck, Database, Gamepad2, Headset, Layers3, PawPrint, Plus, Shield, Swords, Utensils } from 'lucide-react'
import { statuses, type Entry } from '@/lib/model'
import { caseSections } from '@/lib/case-study'

const projectIcons = new Map([
  ['petcare',PawPrint], ['restaurant-website',Utensils], ['habitquest',CalendarCheck],
  ['ficha-rpg-semi-deuses',Swords], ['api-estoque',Boxes], ['helpdesk-api',Headset], ['bookstore-manager-cli',BookOpen],
  ['pokedex-typescript-lite',Database], ['gametracker',Gamepad2], ['cybersecurity',Shield],
])
export function Heading({label,title,description}:{label:string,title:string,description?:string}) {
  return <header className="page-heading" data-enter><p className="eyebrow">{label}</p><h1>{title}</h1>{description&&<p className="lede">{description}</p>}</header>
}
export function Tags({tags}:{tags:string[]}) {
  return <ul className="tags" aria-label="Tecnologias">{tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
}
export function ProjectArt({project}:{project:Entry}) {
  const [tone,Fallback] = project.group_name==='Segurança'?['security',Shield]:
    project.group_name==='Back-end'?['backend',Database]:
    project.group_name==='Full Stack'?['fullstack',Layers3]:['frontend',Braces]
  const Icon = projectIcons.get(project.slug) ?? Fallback
  return <ViewTransition name={`project-${project.slug}`} share={{default:'none',project:'project-shared'}}>
    <div className={`project-art art-${tone}`} aria-hidden="true">
      <span className="art-orbit"/><span className="art-axis"/><Icon strokeWidth={1.15}/>
    </div>
  </ViewTransition>
}
export function ProjectTile({project,headingLevel=3}:{project:Entry,headingLevel?:2|3}) {
  const Title = headingLevel===2?'h2':'h3'
  return <article className="project-tile"><Link href={'/projetos/'+project.slug} transitionTypes={['project']}>
    <ProjectArt project={project}/>
    <div className="project-text"><p className="eyebrow">{project.group_name || 'Projeto'}</p><Title>{project.title}<ArrowUpRight size={21} aria-hidden="true"/></Title><p>{project.summary}</p></div>
  </Link><details className="project-preview">
    <summary>Detalhes rápidos <span className="sr-only">de {project.title}</span><Plus size={16} aria-hidden="true"/></summary>
    <div className="project-preview-content"><p className="pill">{statuses[project.status]}</p>{project.tags.length>0&&<Tags tags={project.tags}/>}</div>
    {caseSections(project.body).slice(0,1).map(({title,text})=><p key={title}>{text}</p>)}
  </details></article>
}
export function Timeline({items,empty}:{items:Entry[],empty:string}) {
  if(!items.length) return <p className="empty">{empty}</p>
  return <div className="timeline">{items.map(item=><details key={item.id}><summary><span><strong>{item.title}</strong>{(item.group_name || item.summary)&&<small>{[item.summary,item.group_name].filter(Boolean).join(' · ')}</small>}</span><Plus size={19} aria-hidden="true"/></summary>
    {item.body&&<p>{item.body}</p>}{item.tags.length>0&&<Tags tags={item.tags}/>}
    {!item.body&&!item.tags.length&&<p>{item.summary||item.group_name||'Sem detalhes adicionais.'}</p>}
  </details>)}</div>
}
export function External({href,children}:{href:string,children:React.ReactNode}) {
  return /^https?:\/\//i.test(href)?<a className="button secondary" href={href} target="_blank" rel="noopener noreferrer">{children}</a>:null
}
