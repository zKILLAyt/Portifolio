'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link, { useLinkStatus } from 'next/link'
import { Menu, X } from 'lucide-react'
export const pages=[['/','Início'],['/sobre','Sobre'],['/projetos','Projetos'],['/experiencia','Experiência'],['/stack','Stack'],['/laboratorio','Gusta Labs'],['/contato','Contato']]
export function Mark(){return <span className="mark" aria-hidden="true"><i/></span>}
function NavigationStatus(){
  const { pending } = useLinkStatus()
  return pending ? <span className="nav-pending" role="status"><span className="sr-only">Carregando página</span></span> : null
}
export function Nav({experience}:{experience:boolean}) {
  const path=usePathname()
  const [open,setOpen]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!open)return
    function close(event:KeyboardEvent){
      if(event.key!=='Escape')return
      setOpen(false)
      toggle.current?.focus()
    }
    window.addEventListener('keydown',close)
    return ()=>window.removeEventListener('keydown',close)
  },[open])
  return <header className="top"><div className="reading-progress" aria-hidden="true"/><div className="frame top-inner">
    <Link className="brand" href="/" onClick={()=>setOpen(false)}><Mark/> Gustavo Gomes</Link>
    <button ref={toggle} type="button" className="menu" aria-label={open?'Fechar menu':'Abrir menu'} aria-expanded={open} aria-controls="site-nav" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="site-nav" aria-label="Principal" className={open?'open':''}>
      {pages.filter(([href])=>experience||href!=='/experiencia').map(([href,label])=><Link key={href} href={href} aria-current={(href==='/'?path===href:path===href || path.startsWith(href+'/'))?'page':undefined} onClick={()=>setOpen(false)}>{label}<NavigationStatus/></Link>)}
    </nav>
  </div></header>
}
