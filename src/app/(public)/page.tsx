import { canonicalOrigin,publicMetadata,siteDescription } from '@/lib/site-metadata'
import Link from 'next/link'
import { GitFork, MoveUpRight, Orbit } from 'lucide-react'
import { Saturn } from '@/components/saturn'
import { ProjectTile,Tags } from '@/components/public'
import { list,site } from '@/lib/content'
import { StructuredData } from '@/components/structured-data'
export const metadata = publicMetadata('/')
export default async function Home() {
  const [settings,projects,stack]=await Promise.all([site(),list('projeto'),list('tecnologia')])
  const intro=settings.inicio, featured=projects.filter(entry=>entry.featured).slice(0,3)
  return <>
    <StructuredData value={{'@context':'https://schema.org','@graph':[
      {'@type':'WebSite','@id':canonicalOrigin+'/#site',name:'Gustavo Gomes · Saturno',url:canonicalOrigin,
        description:siteDescription,inLanguage:'pt-BR',publisher:{'@id':canonicalOrigin+'/#gustavo-gomes'}},
      {'@type':'Person','@id':canonicalOrigin+'/#gustavo-gomes',name:'Gustavo Gomes',url:canonicalOrigin,
        brand:{'@type':'Brand',name:'Saturno',logo:canonicalOrigin+'/saturno-icon.svg'}},
    ]}}/>
    <section className="hero"><div className="frame hero-inner">
      <div className="hero-copy" data-enter>
        {intro?.group_name&&<p className="availability"><span/>{intro.group_name}</p>}
        <h1>{intro?.title || 'Gustavo Gomes'}</h1>
        {intro?.body&&<p className="hero-title">{intro.body}</p>}
        <p className="lede">{intro?.summary}</p>
        <div className="actions"><Link className="button main-button" href="/projetos">Explorar projetos <MoveUpRight size={17} aria-hidden="true"/></Link>
          {settings.contato?.links.github&&<a className="button secondary" href={settings.contato.links.github}><GitFork size={17} aria-hidden="true"/> GitHub</a>}
        </div>
      </div>
      <Saturn/>
    </div></section>
    {featured.length>0&&<section className="frame section"><div className="section-head"><div><p className="eyebrow">Portfólio</p><h2>Projetos em destaque</h2></div><Link className="text-link" href="/projetos">Ver todos os projetos <MoveUpRight size={15}/></Link></div>
      <div className="project-grid featured-grid">{featured.map(project=><ProjectTile key={project.id} project={project}/>)}</div>
    </section>}
    {stack.length>0&&<section className="frame section stack-strip"><div><h2>Minha stack</h2><Tags tags={stack.slice(0,8).map(item=>item.title)}/></div><Link className="text-link" href="/stack">Conhecer tecnologias <MoveUpRight size={15}/></Link></section>}
    <section className="frame section lab-strip"><Orbit size={40} strokeWidth={1.25} aria-hidden="true"/><div><h2>Gusta Labs</h2><p>{settings.laboratorio?.summary}</p></div><Link className="button secondary" href="/laboratorio">Abrir laboratório</Link></section>
  </>
}

