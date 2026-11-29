import Link from 'next/link'
import { ViewTransition } from 'react'
import { Mark } from '@/components/nav'
export const metadata={title:'Estação de acesso',robots:{index:false,follow:false}}
export default function Layout({children}:{children:React.ReactNode}){
  return <main id="conteudo" className="station" tabIndex={-1}><div className="station-art" aria-hidden="true"/><div className="station-content">
    <Link className="brand" href="/laboratorio"><Mark/> Gusta Labs</Link><ViewTransition default="none" update="page-change"><div className="station-form" data-enter>{children}</div></ViewTransition><Link className="text-link" href="/laboratorio">Voltar ao laboratório</Link>
  </div></main>
}
