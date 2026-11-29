'use client'
import { useState } from 'react'
import { matches,statuses,type Entry } from '@/lib/model'
import { ProjectTile } from './public'
export function Catalog({entries,categories}:{entries:Entry[],categories:string[]}){
  const [query,setQuery]=useState('')
  const [category,setCategory]=useState('')
  const [status,setStatus]=useState('')
  const [tech,setTech]=useState('')
  const [featured,setFeatured]=useState(false)
  const tags=[...new Set(entries.flatMap(entry=>entry.tags))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
  const groups=[...new Set([...categories,...entries.map(entry=>entry.group_name).filter(Boolean)])].sort()
  const results=entries.filter(entry=>matches(entry,query)&&(!category||entry.group_name===category)&&(!status||entry.status===status)&&(!tech||entry.tags.includes(tech))&&(!featured||entry.featured))
  return <>
    <div className="filters"><label>Buscar projetos<input type="search" value={query} placeholder="Nome, tema ou tecnologia" onChange={event=>setQuery(event.target.value)}/></label>
      <label>Categoria<select value={category} onChange={event=>setCategory(event.target.value)}><option value="">Todas</option>{groups.map(group=><option key={group}>{group}</option>)}</select></label>
      <label>Tecnologia<select value={tech} onChange={event=>setTech(event.target.value)}><option value="">Todas</option>{tags.map(tag=><option key={tag}>{tag}</option>)}</select></label>
      <label>Status<select value={status} onChange={event=>setStatus(event.target.value)}><option value="">Todos</option>{Object.entries(statuses).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label>
    </div>
    <div className="catalog-toolbar"><p role="status">{results.length} {results.length===1?'projeto':'projetos'}</p><label className="check"><input type="checkbox" checked={featured} onChange={event=>setFeatured(event.target.checked)}/> Somente destaques</label></div>
    {results.length>0?<div className="project-grid catalog-grid">{results.map(project=><ProjectTile key={project.id} project={project} headingLevel={2}/>)}</div>:<p className="empty">Nenhum projeto encontrado.</p>}
  </>
}
