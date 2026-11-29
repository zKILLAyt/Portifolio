import { publicMetadata } from '@/lib/site-metadata'
import { ArrowUpRight, Mail } from 'lucide-react'
import { External,Heading } from '@/components/public'
import { ContactForm } from '@/components/contact-form'
import { site,publicFiles } from '@/lib/content'
import Link from 'next/link'
import { linkLabels } from '@/lib/model'
export const metadata=publicMetadata('/contato','Contato','Entre em contato com Gustavo Gomes para projetos e oportunidades.')
export default async function Page(){
  const settings=await site()
  const info=settings.contato
  const files=info?await publicFiles(info.id):[]
  const siteKey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const ready=Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.SUPABASE_SECRET_KEY&&process.env.CONTACT_RATE_SECRET&&process.env.TURNSTILE_SECRET_KEY&&siteKey)
  return <div className="frame page contact-page"><Heading label="Contato" title={info?.title || 'Contato'} description={info?.summary}/>
    <div className="contact-grid"><section className="panel"><h2>Enviar mensagem</h2>{ready&&siteKey?<ContactForm siteKey={siteKey}/>:<p className="empty">O formulário está indisponível. Use um dos canais de contato.</p>}</section>
    <section className="panel"><h2>Canais de contato</h2><div className="actions">
      {settings.curriculo&&<Link className="button secondary" href="/curriculo">Currículo online</Link>}
      {info?.body&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.body)&&<a className="button secondary" href={'mailto:'+info.body}><Mail size={17} aria-hidden="true"/> E-mail <ArrowUpRight size={15} aria-hidden="true"/></a>}
      {Object.entries(info?.links||{}).map(([key,href])=><External href={href} key={key}>{linkLabels[key]||key}</External>)}
      {files.map(file=><a className="button secondary" key={file.id} href={'/arquivo/'+file.id}>Baixar {file.name}</a>)}
    </div></section></div>
  </div>
}

