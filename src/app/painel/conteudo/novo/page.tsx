import { notFound } from 'next/navigation'
import { Editor } from '@/components/dashboard-forms'
import { requireAccess } from '@/lib/access'
export default async function Page({searchParams}:{searchParams:Promise<{tipo?:string}>}){
  const access=await requireAccess()
  if(!access.editor)notFound()
  const {data,error}=await access.db.from('entries').select('kind,title').in('kind',['categoria','tecnologia']).order('title')
  if(error)throw new Error('Falha ao carregar opções.')
  const defaultKind=(await searchParams).tipo==='labs'?'ferramenta':'projeto'
  return <><h1>Novo conteúdo</h1><Editor defaultKind={defaultKind} categories={data.filter(item=>item.kind==='categoria').map(item=>item.title)} technologies={data.filter(item=>item.kind==='tecnologia').map(item=>item.title)}/></>
}
