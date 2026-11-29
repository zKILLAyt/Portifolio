import { Braces, Layers3, Shield, Terminal } from 'lucide-react'
import { publicMetadata } from '@/lib/site-metadata'
import { Heading } from '@/components/public'
import { list } from '@/lib/content'
export const metadata=publicMetadata('/stack','Stack','Linguagens, bancos, ferramentas e estudos de segurança.')
export default async function Page(){
  const entries=await list('tecnologia')
  const icons = [Braces, Layers3, Shield, Terminal]
  const groups=Map.groupBy(entries,entry=>entry.group_name || 'Tecnologias')
  return <div className="frame page stack-page"><Heading label="Ferramentas de trabalho" title="Stack tecnológica" description="Tecnologias que uso nos meus projetos e estudos."/>
    {groups.size===0&&<p className="empty">Nenhuma tecnologia publicada.</p>}
    <div className="stack-groups">{Array.from(groups,([group,items], index)=>{const Icon = icons[index % icons.length]; return <section className="stack-group" key={group}><h2><Icon size={24} aria-hidden="true"/>{group}</h2><ul>{items.map(item=><li key={item.id}><strong>{item.title}{item.tags.length>0&&<small>{item.tags.join(' · ')}</small>}</strong>{item.summary&&<span>{item.summary}</span>}</li>)}</ul></section>})}</div>
  </div>
}
