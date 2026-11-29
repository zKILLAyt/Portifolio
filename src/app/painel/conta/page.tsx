import Link from 'next/link'
import { EnrollForm,SessionForm } from '@/components/auth-form'
import { Preferences } from '@/components/dashboard-forms'
import { requireAccess } from '@/lib/access'
export const metadata={title:'Minha conta'}
export default async function Page(){
  const {db,user,profile}=await requireAccess()
  const [prefs,factors,sessions]=await Promise.all([
    db.from('user_preferences').select('view_mode').eq('user_id',user.id).maybeSingle(),
    db.auth.mfa.listFactors(),
    db.rpc('saturno_sessions')
  ])
  return <><h1>Minha conta</h1><div className="dashboard-columns"><section className="panel"><h2>Perfil</h2><p className="break">{user.email} · {profile.access_role}</p>
    <Preferences name={profile.display_name} mode={prefs.data?.view_mode || 'lista'}/></section>
    <section className="panel"><h2>Segurança</h2>
    {factors.error?<p>Não foi possível consultar os autenticadores.</p>:factors.data.totp.length?<p>Autenticador ativo.</p>:<EnrollForm/>}
    <Link className="text-link below" href="/estacao/senha">Alterar senha</Link></section>
    <section className="panel"><h2>Dispositivos e sessões</h2>
      {sessions.error?<p>Não foi possível consultar as sessões.</p>:<ul className="session-list">{(sessions.data as {id:string;device:string;started_at:string;is_current:boolean}[]).map(session=><li key={session.id}><strong>{session.is_current?'Sessão atual':'Outra sessão'}</strong><p className="break">{session.device || 'Dispositivo desconhecido'}</p><time dateTime={session.started_at}>{new Date(session.started_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}</time></li>)}</ul>}
      <SessionForm/></section>
  </div></>
}
