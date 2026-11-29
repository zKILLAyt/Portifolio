import { publicMetadata } from '@/lib/site-metadata'
import { Catalog } from '@/components/catalog'
import { Heading } from '@/components/public'
import { list } from '@/lib/content'
export const metadata=publicMetadata('/projetos','Projetos','Explore aplicações, APIs e estudos de Gustavo Gomes.')
export default async function Page(){
  const [entries,categories]=await Promise.all([list('projeto'),list('categoria')])
  return <div className="frame page projects-page"><Heading label="Portfólio" title="Projetos" description="Aplicações web, APIs e estudos em segurança."/><Catalog entries={entries} categories={categories.map(entry=>entry.title)}/></div>
}
