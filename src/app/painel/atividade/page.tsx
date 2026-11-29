import { notFound } from 'next/navigation'
import { requireAccess } from '@/lib/access'
export const metadata={title:'Atividade e mensagens'}
const time=(date:string)=>new Date(date).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})
export default async function Page(){
  const access=await requireAccess()
  if(!access.owner)notFound()
  const [activity,messages]=await Promise.all([
    access.db.from('activity_logs').select('*').order('created_at',{ascending:false}).limit(50),
    access.db.from('contact_messages').select('*').order('created_at',{ascending:false}).limit(50),
  ])
  if(activity.error||messages.error)throw new Error('Falha ao carregar atividades e mensagens.')
  return <><h1>Atividade e mensagens</h1><div className="dashboard-columns">
    <section className="panel"><h2>Mensagens recebidas</h2>{messages.data.length===0&&<p>Nenhuma mensagem recebida.</p>}
      {messages.data.map(item=><article className="tool-row break" key={item.id}><h3>{item.name}</h3><p>{item.email}</p><p className="prose">{item.message}</p><time dateTime={item.created_at}>{time(item.created_at)}</time></article>)}</section>
    <section className="panel"><h2>Histórico administrativo</h2>{activity.data.length===0&&<p>Nenhuma atividade registrada.</p>}
      <ul className="session-list">{activity.data.map(item=><li className="break" key={item.id}><strong>{item.operation} · {item.resource}</strong><p>{item.target}</p><p>{item.actor_id || 'Sistema'}</p><time dateTime={item.created_at}>{time(item.created_at)}</time></li>)}</ul></section>
  </div></>
}
