import { Heading } from '@/components/public'
import { notFound } from 'next/navigation'
import { PrintButton } from '@/components/print-button'
import { list,publicResumePdf,site } from '@/lib/content'
import { canonicalOrigin,publicMetadata } from '@/lib/site-metadata'
import { caseSections } from '@/lib/case-study'
import type { Entry } from '@/lib/model'

export async function generateMetadata(){
  const {curriculo}=await site()
  if(!curriculo)notFound()
  return publicMetadata('/curriculo',curriculo.title,curriculo.summary||'Currículo online.')
}
const formatDate=new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'UTC'})

function ResumeSection({title,items}:{title:string; items:Entry[]}) {
  if(!items.length) return null
  return <section className="resume-section">
    <h2>{title}</h2>
    {items.map(item=><article key={item.id}>
      <h3>{item.title}</h3>
      <p className="resume-meta">{[item.summary,item.group_name].filter(Boolean).join(' · ')}</p>
      {item.body&&<p>{item.body}</p>}
    </article>)}
  </section>
}

export default async function Page() {
  const [settings,experience,education,certifications,pdf]=await Promise.all([
    site(),list('experiencia'),list('formacao'),list('certificacao'),publicResumePdf(),
  ])
  if(!settings.curriculo)notFound()
  const about=settings.sobre
  const contact=[settings.contato?.body,new URL(canonicalOrigin).host,settings.contato?.links.github?.replace('https://','')].filter(Boolean)
  const updates=[about?.updated_at,settings.curriculo?.updated_at,pdf?.created_at,
    ...[...experience,...education,...certifications].map(item=>item.updated_at)]
  const latest=Math.max(...updates.map(value=>value?Date.parse(value):0).filter(Number.isFinite))
  const updated=latest>0?new Date(latest):null
  const file=pdf?'/arquivo/'+pdf.id:null
  return <div className="frame page resume-page">
    <Heading label={settings.curriculo.title} title="Gustavo Gomes" description={settings.curriculo.summary}/>
    {about?.group_name&&<p className="resume-meta">{about.group_name}</p>}
    <p className="resume-meta">{contact.join(' · ')}</p>
    {updated&&<p className="resume-meta">Atualizado em <time dateTime={updated.toISOString().slice(0,10)}>{formatDate.format(updated)}</time></p>}
    <div className="actions resume-actions">
      {file&&<><a className="button main-button" href={file} download>Baixar currículo em PDF</a><a className="button secondary" href={file+'?visualizar=curriculo'}>Visualizar PDF</a></>}
      <PrintButton/>
    </div>
    {about?.summary&&<section className="resume-section"><h2>Perfil profissional</h2><p>{about.summary}</p></section>}
    <ResumeSection title="Experiência profissional" items={experience}/>
    {caseSections(settings.curriculo.body).map(({title,text})=><section className="resume-section" key={title}><h2>{title}</h2><p className="prose">{text}</p></section>)}
    <ResumeSection title="Formação" items={education}/>
    <ResumeSection title="Certificações e cursos" items={certifications}/>
  </div>
}
