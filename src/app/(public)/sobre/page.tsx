import { publicMetadata } from '@/lib/site-metadata'
import Link from 'next/link'
import { Heading,Timeline } from '@/components/public'
import { list,site } from '@/lib/content'
export const metadata=publicMetadata('/sobre','Sobre','Trajetória, formação e interesses de Gustavo Gomes.')
export default async function Page(){
  const [settings,education,certs]=await Promise.all([site(),list('formacao'),list('certificacao')])
  return <div className="frame page profile-page"><div className="profile-intro">
    <div><Heading label="Trajetória" title={settings.sobre?.title || 'Sobre mim'} description={settings.sobre?.summary}/>
      {settings.sobre?.group_name&&<p className="below">{settings.sobre.group_name}</p>}
      {settings.curriculo&&<Link className="text-link" href="/curriculo">Ver currículo</Link>}
    </div>
    {settings.sobre?.body&&<p className="prose">{settings.sobre.body}</p>}
    </div>
    <section className="section profile-section"><h2>Formação acadêmica e complementar</h2><Timeline items={education} empty="Nenhuma formação publicada."/></section>
    {certs.length>0&&<section className="section"><h2>Certificações e cursos</h2><Timeline items={certs} empty="Nenhuma certificação publicada."/></section>}
  </div>
}
