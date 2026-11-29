import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DeleteForm,Editor,Upload } from '@/components/dashboard-forms'
import { External,Tags } from '@/components/public'
import { requireAccess } from '@/lib/access'
import { kinds,uuid,type Entry } from '@/lib/model'
export default async function Page({params}:{params:Promise<{id:string}>}){
  const {id}=await params
  if(!uuid.safeParse(id).success)notFound()
  const access=await requireAccess()
  const [result,files,taxonomy]=await Promise.all([
    access.db.from('entries').select('*').eq('id',id).maybeSingle(),
    access.db.from('attachments').select('id,name,is_public').eq('entry_id',id).order('created_at'),
    access.editor?access.db.from('entries').select('kind,title').in('kind',['categoria','tecnologia']).order('title'):{data:[],error:null}
  ])
  if(result.error||files.error||taxonomy.error)throw new Error('Falha ao carregar o registro.')
  if(!result.data)notFound()
  const entry=result.data as Entry
  return <><Link className="text-link" href="/painel">Voltar ao acervo</Link><header className="dash-heading"><p className="eyebrow">{kinds[entry.kind]}</p><h1>{entry.title}</h1></header>
    {access.editor?<><Editor entry={entry} categories={taxonomy.data.filter(item=>item.kind==='categoria').map(item=>item.title)} technologies={taxonomy.data.filter(item=>item.kind==='tecnologia').map(item=>item.title)}/></>:
      <section><p>{entry.summary}</p><p className="prose">{entry.body}</p><Tags tags={entry.tags}/><div className="actions">{Object.entries(entry.links).map(([key,href])=><External key={key} href={href}>{key}</External>)}</div></section>}
    <section className="panel below"><h2>Arquivos</h2>
      {files.data.length===0&&<p>Nenhum arquivo disponível.</p>}
      <ul className="file-list">{files.data.map(file=><li key={file.id}><a className="text-link" href={'/arquivo/'+file.id+'?acesso=privado'}>Baixar {file.name}</a>
        {access.editor&&<><p>{file.is_public?'Disponível quando o conteúdo está público':'Restrito'}</p><DeleteForm id={file.id} file/></>}</li>)}</ul>
      {access.editor&&<Upload id={id} resume={entry.kind==='site'&&entry.slug==='curriculo'}/>}
    </section>
    {access.editor&&<DeleteForm id={id}/>}
  </>
}

