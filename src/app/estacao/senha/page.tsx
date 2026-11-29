import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getAccess } from '@/lib/access'
export const metadata={title:'Alterar senha'}
export default async function Page(){
  const access=await getAccess()
  if(access&&!access.verified)redirect('/estacao/mfa?continuar=senha')
  return <><h1>Definir senha</h1>{access?<><AuthForm mode="senha"/><Link className="text-link below" href="/painel">Abrir painel</Link></>:<p>O link deve ser aberto em uma sessão válida. Retorne à <Link href="/estacao/recuperar">recuperação de senha</Link>.</p>}</>
}
