'use client'
import { useEffect,useRef,useState,useSyncExternalStore,ViewTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, PanelLeftClose, PanelLeftOpen, CircleUserRound, LayoutGrid, Users, Inbox, Plus, X, ExternalLink } from 'lucide-react'
import { Mark } from './nav'
import { kinds,matches,type Entry } from '@/lib/model'
import { logout } from '@/lib/auth-actions'
const mobileSidebar = '(max-width: 560px)'
function subscribeToSidebar(callback:()=>void) {
  const media=window.matchMedia(mobileSidebar)
  media.addEventListener('change',callback)
  return ()=>media.removeEventListener('change',callback)
}
const defaultSidebar = () => window.matchMedia(mobileSidebar).matches
const serverSidebar = () => false
export function PanelShell({children,entries,editor,owner,identity}:{children:React.ReactNode,entries:Entry[],editor:boolean,owner:boolean,identity:string}){
  const path=usePathname()
  const [sidebarChoice,setSidebarChoice]=useState<boolean|null>(null)
  const compact=useSyncExternalStore(subscribeToSidebar,defaultSidebar,serverSidebar)
  const collapsed=sidebarChoice??compact
  const [query,setQuery]=useState('')
  const dialog=useRef<HTMLDialogElement>(null)
  const results=entries.filter(entry=>matches(entry,query)).slice(0,12)
  useEffect(()=>{
    function keyboard(event:KeyboardEvent){if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();dialog.current?.showModal()}}
    window.addEventListener('keydown',keyboard)
    return ()=>window.removeEventListener('keydown',keyboard)
  },[])
  const links=[{href:'/painel',label:'Acervo',Icon:LayoutGrid},{href:'/painel/conta',label:'Minha conta',Icon:CircleUserRound},
    ...(owner?[{href:'/painel/usuarios',label:'Usuários',Icon:Users},{href:'/painel/atividade',label:'Atividade e mensagens',Icon:Inbox}]:[])]
  return <div className="workspace" data-collapsed={collapsed} data-sidebar-default={sidebarChoice===null}>
    <aside className="sidebar"><div className="side-top"><Link className="brand" href="/painel" aria-label="Gusta Labs, painel"><Mark/><span>Gusta Labs</span></Link>
      <button className="icon-button" aria-label={collapsed?'Expandir menu':'Recolher menu'} aria-expanded={!collapsed} aria-controls="panel-navigation" onClick={()=>setSidebarChoice(!collapsed)}>{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}</button></div>
      <nav id="panel-navigation" aria-label="Painel">{links.map(({href,label,Icon})=><Link href={href} key={href} aria-label={label} aria-current={(path===href||href==='/painel'&&path.startsWith('/painel/conteudo/'))?'page':undefined}><Icon size={19} aria-hidden="true"/><span>{label}</span></Link>)}</nav>
      <div className="side-bottom"><Link href="/laboratorio" aria-label="Laboratório público"><ExternalLink size={18}/><span>Laboratório público</span></Link><p className="break">{identity}</p><form action={logout}><button className="button secondary">Sair</button></form></div>
    </aside>
    <div className="workspace-main"><div className="panel-bar">
      <button className="button secondary search-trigger" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onClick={()=>dialog.current?.showModal()}><Search size={17} aria-hidden="true"/> Busca global <kbd aria-hidden="true">Ctrl K</kbd></button>
      {editor&&<Link className="button main-button" href="/painel/conteudo/novo"><Plus size={17}/> Novo conteúdo</Link>}
    </div><ViewTransition default="none" update="page-change"><main id="conteudo" className="workspace-content" tabIndex={-1}>{children}</main></ViewTransition></div>
    <dialog ref={dialog} aria-labelledby="search-title" onKeyDown={event=>{
      if(event.key==='Escape'){event.preventDefault();event.currentTarget.close()}
    }} onClose={()=>setQuery('')}><div className="dialog-top"><h2 id="search-title">Busca global</h2><button className="icon-button" aria-label="Fechar busca" onClick={()=>dialog.current?.close()}><X/></button></div>
      <label>Buscar no painel<input autoFocus type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Projeto, ferramenta ou conteúdo"/></label>
      <p className="search-count" role="status">{results.length?(`Exibindo ${results.length} ${results.length===1?'resultado':'resultados'}`):'Nenhum resultado.'}</p>
      <ul className="search-results">{results.map(entry=><li key={entry.id}><Link href={'/painel/conteudo/'+entry.id} onClick={()=>dialog.current?.close()}><strong>{entry.title}</strong><span>{kinds[entry.kind]}</span></Link></li>)}</ul>
    </dialog>
  </div>
}
