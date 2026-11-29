import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getAccess } from '@/lib/access'
import { logout } from '@/lib/auth-actions'
export const metadata={title:'Verificação em duas etapas'}
export default async function Page({searchParams}:{searchParams:Promise<{continuar?:string}>}){
  const access=await getAccess()
  if(!access)redirect('/estacao')
  if(access.verified)redirect('/painel')
  const {data}=await access.db.auth.mfa.listFactors()
  return <><h1>Verificação em duas etapas</h1><p>Use o código do seu aplicativo autenticador.</p><AuthForm mode="mfa" factors={data?.totp} passwordNext={(await searchParams).continuar==='senha'}/>
    <form className="below" action={logout}><button className="button secondary">Sair</button></form></>
}
