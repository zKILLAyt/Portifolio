import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getAccess } from '@/lib/access'
import { publicDb } from '@/lib/supabase'
export default async function Page({searchParams}:{searchParams:Promise<{erro?:string}>}){
  const [access,query]=await Promise.all([getAccess(),searchParams])
  if(access?.profile||access&&!access.verified)redirect('/painel')
  return <><p className="eyebrow">Gusta Labs</p><h1>Estação de acesso</h1><p>Entre com uma conta convidada para acessar o painel.</p>
    {query.erro&&<p role="status" className="notice">O link de acesso expirou ou é inválido.</p>}
    {access?<Link className="button secondary" href="/estacao/conta">Ver situação da conta</Link>:publicDb()?<AuthForm mode="login"/>:<p className="notice">Estação temporariamente indisponível.</p>}
    <Link className="text-link below" href="/estacao/recuperar">Esqueci minha senha</Link>
  </>
}
