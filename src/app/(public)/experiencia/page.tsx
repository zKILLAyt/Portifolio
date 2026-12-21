import { publicMetadata } from '@/lib/site-metadata'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Heading,Timeline } from '@/components/public'
import { list,site } from '@/lib/content'
export async function generateMetadata(){
  if(!(await list('experiencia')).length)notFound()
  return publicMetadata('/experiencia','Experiência','Experiência profissional e competências de Gustavo Gomes.')
}
export default async function Page(){
  const [entries,settings]=await Promise.all([list('experiencia'),site()])
  if(!entries.length)notFound()
  return <div className="frame page experience-page"><Heading label="Carreira" title="Experiência profissional" description="Responsabilidades, projetos e competências desenvolvidas."/>
    <Timeline items={entries} empty="Ainda não há experiências profissionais publicadas."/>
    <div className="actions below"><Link className="text-link" href="/projetos">Conheça meus projetos</Link>
      {settings.curriculo&&<Link className="text-link" href="/curriculo">Ver currículo</Link>}</div>
  </div>
}
