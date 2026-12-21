import Link from 'next/link'
import { ViewTransition } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Mark,Nav } from '@/components/nav'
import { professionalFocus } from '@/lib/site-metadata'
import { list,site } from '@/lib/content'
import { panelAvailable } from '@/lib/supabase'
export default async function Layout({children}:{children:React.ReactNode}) {
  const [{curriculo},experience]=await Promise.all([site(),list('experiencia')])
  return <div className="portfolio"><Nav experience={experience.length>0}/>
    <ViewTransition default="none" update="page-change"><main id="conteudo" tabIndex={-1}>{children}</main></ViewTransition>
    <footer className="site-footer"><div className="frame footer-inner">
      <div className="footer-identity"><Link className="brand" href="/"><Mark/> Gustavo Gomes</Link><p>{professionalFocus}</p></div>
      <nav aria-label="Rodapé"><Link href="/projetos">Projetos</Link>{curriculo&&<Link href="/curriculo">Currículo</Link>}<Link href="/contato">Contato</Link>{panelAvailable&&<Link href="/estacao">Estação de acesso <ArrowUpRight size={15} aria-hidden="true"/></Link>}</nav>
    </div></footer>
  </div>
}

