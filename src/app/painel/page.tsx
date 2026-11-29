import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Library } from '@/components/dashboard-library'
import { requireAccess } from '@/lib/access'
import type { Entry } from '@/lib/model'
export default async function Page(){
  const {db,user,editor}=await requireAccess()
  const [entries,favorites,prefs]=await Promise.all([
    db.from('entries').select('*').order('updated_at',{ascending:false}),
    db.from('favorites').select('entry_id').eq('user_id',user.id),
    db.from('user_preferences').select('view_mode').eq('user_id',user.id).maybeSingle(),
  ])
  if(entries.error||favorites.error||prefs.error)throw new Error('Falha ao carregar o acervo.')
  const items=entries.data as Entry[]
  const recent=items.filter(item=>item.kind==='projeto').slice(0,4)
  const resume=items.find(item=>item.kind==='site'&&item.slug==='curriculo')
  return <><header className="dash-heading"><p className="eyebrow">Gusta Labs</p><h1>Acervo</h1><p>Projetos, ferramentas e conteúdo do portfólio.</p>
    {editor&&<div className="actions"><Link className="button secondary" href="/painel/conteudo/novo?tipo=labs">Adicionar recurso</Link>
      {resume&&<Link className="button secondary" href={'/painel/conteudo/'+resume.id}>Gerenciar currículo</Link>}</div>}
    </header>
    <dl className="dash-stats">
      <div><dt>Projetos</dt><dd>{items.filter(item=>item.kind==='projeto').length}</dd></div>
      <div><dt>Ferramentas</dt><dd>{items.filter(item=>item.kind==='ferramenta').length}</dd></div>
      <div><dt>Conteúdos públicos</dt><dd>{items.filter(item=>item.visibility==='publico').length}</dd></div>
    </dl>
    {recent.length>0&&<section className="recent"><h2>Projetos recentes</h2><div>{recent.map(item=><Link key={item.id} href={'/painel/conteudo/'+item.id}>{item.title}<ArrowUpRight size={15} aria-hidden="true"/></Link>)}</div></section>}
    <Library entries={items} favorites={favorites.data.map(item=>item.entry_id)} initialView={prefs.data?.view_mode==='grade'?'grade':'lista'}/>
  </>
}
