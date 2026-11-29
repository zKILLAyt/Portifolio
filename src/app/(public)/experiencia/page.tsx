import { publicMetadata } from '@/lib/site-metadata'
import Link from 'next/link'
import { Heading,Timeline } from '@/components/public'
import { list,site } from '@/lib/content'
export const metadata=publicMetadata('/experiencia','Experiência','Experiência profissional e competências de Gustavo Gomes.')
export default async function Page(){
  const [entries,settings]=await Promise.all([list('experiencia'),site()])
  return <div className="frame page experience-page"><Heading label="Carreira" title="Experiência profissional" description="Responsabilidades, projetos e competências desenvolvidas."/>
    <Timeline items={entries} empty="Ainda não há experiências profissionais publicadas."/>
    <div className="actions below"><Link className="text-link" href="/projetos">Conheça meus projetos</Link>
      {settings.curriculo&&<Link className="text-link" href="/curriculo">Ver currículo</Link>}</div>
  </div>
}
