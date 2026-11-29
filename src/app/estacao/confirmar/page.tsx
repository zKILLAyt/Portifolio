import Link from 'next/link'
import { confirmAccess } from '@/lib/auth-actions'
export const metadata={title:'Confirmar acesso',referrer:'no-referrer'}
export default async function Page({searchParams}:{searchParams:Promise<{token_hash?:string,type?:string}>}){
  const {token_hash,type}=await searchParams
  const valid=typeof token_hash==='string'&&/^[a-zA-Z0-9_-]{32,512}$/.test(token_hash)&&(type==='invite'||type==='recovery'||type==='email')
  const title=type==='invite'?'Aceitar convite':type==='email'?'Confirmar e-mail':'Confirmar recuperação'
  return <><h1>{title}</h1>{valid?<form action={confirmAccess} className="form">
    <p>{type==='email'?'Confirme para verificar seu endereço de e-mail.':'Confirme para continuar e definir a senha da conta.'}</p><input type="hidden" name="token_hash" value={token_hash}/><input type="hidden" name="type" value={type}/><button className="button main-button">Confirmar acesso</button>
  </form>:<><p>O link é inválido ou está incompleto.</p><Link className="text-link below" href="/estacao">Voltar ao login</Link></>}</>
}
