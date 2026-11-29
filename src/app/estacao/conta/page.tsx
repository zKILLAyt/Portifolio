import { redirect } from 'next/navigation'
import { getAccess } from '@/lib/access'
import { logout } from '@/lib/auth-actions'
export default async function Page(){
  const access=await getAccess()
  if(!access)redirect('/estacao')
  if(!access.verified)redirect('/estacao/mfa')
  if(access.profile)redirect('/painel')
  return <><h1>Conta sem acesso</h1><p>O administrador do Gusta Labs precisa autorizar esta conta.</p><form action={logout}><button className="button secondary">Sair</button></form></>
}
