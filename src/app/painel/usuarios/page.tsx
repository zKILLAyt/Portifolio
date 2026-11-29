import { notFound } from 'next/navigation'
import { Grant,Invite,Role } from '@/components/dashboard-forms'
import { requireAccess } from '@/lib/access'
import { adminDb,authEmailAvailable } from '@/lib/supabase'
export const metadata={title:'Usuários'}
export default async function Page(){
  const access=await requireAccess()
  if(!access.owner)notFound()
  const [profiles,entries,grants]=await Promise.all([
    access.db.from('profiles').select('id,email,display_name,access_role').order('email'),
    access.db.from('entries').select('id,title').order('title'),
    access.db.from('entry_access').select('user_id,entry_id'),
  ])
  if(profiles.error||entries.error||grants.error)throw new Error('Falha ao carregar usuários.')
  return <><h1>Usuários</h1><div className="dashboard-columns">
    <section className="panel"><h2>Enviar convite</h2>{authEmailAvailable&&adminDb()?<Invite/>:<p>Envio de convites indisponível.</p>}</section>
    <section className="panel"><h2>Permissões por conteúdo</h2><Grant users={profiles.data.filter(item=>item.access_role==='USER')} entries={entries.data}/></section>
  </div><section className="section"><h2>Contas autorizadas</h2><div className="dashboard-columns">{profiles.data.map(user=><article key={user.id} className="panel">
    <h3 className="break">{user.display_name||user.email}</h3>{user.display_name&&<p className="break">{user.email}</p>}<p>{user.access_role}</p>
    {user.access_role!=='OWNER'&&<Role id={user.id} role={user.access_role}/>}
    {grants.data.filter(grant=>grant.user_id===user.id).map(grant=><div className="below" key={grant.entry_id}><p>{entries.data.find(entry=>entry.id===grant.entry_id)?.title}</p><Grant users={[]} entries={[]} active={grant}/></div>)}
  </article>)}</div></section></>
}
