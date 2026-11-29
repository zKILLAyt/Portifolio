'use client'
import { useState,useTransition } from 'react'
import Link from 'next/link'
import { Star } from 'lucide-react'
import { kinds,statuses,matches,type Entry } from '@/lib/model'
import { setFavorite } from '@/lib/dashboard-actions'
function Favorite({id,active}:{id:string,active:boolean}){
  const [pending,start]=useTransition()
  return <button type="button" className="icon-button" aria-label={active?'Remover dos favoritos':'Adicionar aos favoritos'} aria-pressed={active} disabled={pending} onClick={()=>start(()=>setFavorite(id,!active))}>
    <Star size={19} fill={active?'currentColor':'none'} aria-hidden="true"/></button>
}
export function Library({entries,favorites,initialView}:{entries:Entry[],favorites:string[],initialView:'grade'|'lista'}){
  const [mode,setMode]=useState(initialView)
  const [query,setQuery]=useState('')
  const [kind,setKind]=useState('')
  const [status,setStatus]=useState('')
  const [visibility,setVisibility]=useState('')
  const [category,setCategory]=useState('')
  const [technology,setTechnology]=useState('')
  const technologies=[...new Set(entries.flatMap(entry=>entry.tags))].sort()
  const [starred,setStarred]=useState(false)
  const groups=[...new Set(entries.map(entry=>entry.group_name).filter(Boolean))].sort()
  const filtered=entries.filter(entry=>matches(entry,query)&&(!kind||entry.kind===kind)&&(!status||entry.status===status)&&
    (!visibility||entry.visibility===visibility)&&(!category||entry.group_name===category)&&(!technology||entry.tags.includes(technology))&&(!starred||favorites.includes(entry.id)))
  return <section className="library-section" aria-labelledby="library-title">
    <div className="library-header"><h2 id="library-title">Biblioteca de conteúdo</h2>
      <div className="segmented" role="group" aria-label="Filtrar por tipo">
        <button type="button" aria-pressed={!kind} onClick={()=>setKind('')}>Todos</button>
        <button type="button" aria-pressed={kind==='projeto'} onClick={()=>setKind('projeto')}>Projetos</button>
        <button type="button" aria-pressed={kind==='ferramenta'} onClick={()=>setKind('ferramenta')}>Ferramentas</button>
      </div>
    </div>
    <div className="filters dash-filters">
      <label>Buscar<input type="search" value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <label>Tipo<select value={kind} onChange={event=>setKind(event.target.value)}><option value="">Todos</option>{Object.entries(kinds).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Status<select value={status} onChange={event=>setStatus(event.target.value)}><option value="">Todos</option>{Object.entries(statuses).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Visibilidade<select value={visibility} onChange={event=>setVisibility(event.target.value)}><option value="">Todas</option><option value="publico">Pública</option><option value="privado">Privada</option></select></label>
      <label>Categoria<select value={category} onChange={event=>setCategory(event.target.value)}><option value="">Todas</option>{groups.map(group=><option key={group}>{group}</option>)}</select></label>
      <label>Tecnologia<select value={technology} onChange={event=>setTechnology(event.target.value)}><option value="">Todas</option>{technologies.map(tag=><option key={tag}>{tag}</option>)}</select></label>
    </div>
    <div className="catalog-toolbar"><label className="check"><input type="checkbox" checked={starred} onChange={event=>setStarred(event.target.checked)}/> Somente favoritos</label>
      <div className="segmented"><button aria-pressed={mode==='lista'} onClick={()=>setMode('lista')}>Lista</button><button aria-pressed={mode==='grade'} onClick={()=>setMode('grade')}>Grade</button></div>
    </div>
    <p role="status" className="library-count">{filtered.length} {filtered.length===1?'registro':'registros'}</p>
    {filtered.length===0?<p className="empty">Nenhum conteúdo encontrado.</p>:mode==='lista'?
      <table className="library-table"><caption className="sr-only">Resultados da biblioteca</caption>
        <thead><tr><th scope="col">Título</th><th scope="col">Tipo</th><th scope="col">Status</th><th scope="col">Visibilidade</th><th scope="col"><span className="sr-only">Favoritos</span></th></tr></thead>
        <tbody>{filtered.map(entry=><tr key={entry.id}><th scope="row"><Link href={'/painel/conteudo/'+entry.id}>{entry.title}</Link><span className="table-mobile-meta">{kinds[entry.kind]} · {statuses[entry.status]} · {entry.visibility==='publico'?'Público':'Privado'}</span></th><td>{kinds[entry.kind]}</td><td><span className="entry-status" data-status={entry.status}>{statuses[entry.status]}</span></td><td>{entry.visibility==='publico'?'Público':'Privado'}</td><td><Favorite id={entry.id} active={favorites.includes(entry.id)}/></td></tr>)}</tbody>
      </table>:
      <ul className="library grade">{filtered.map(entry=><li key={entry.id}><div><Link href={'/painel/conteudo/'+entry.id}>{entry.title}</Link><p>{kinds[entry.kind]} · {statuses[entry.status]} · {entry.visibility==='publico'?'Público':'Privado'}</p>{entry.summary&&<p>{entry.summary}</p>}</div><Favorite id={entry.id} active={favorites.includes(entry.id)}/></li>)}</ul>}
  </section>
}

