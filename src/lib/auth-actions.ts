'use server'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { authDb,authEmailAvailable } from './supabase'
import { getAccess } from './access'
import { url,uuid } from './model'
export type FormState={message:string,qr?:string,secret?:string,factor?:string}
const email=z.email().max(254)
const code=z.string().regex(/^\d{6}$/)
export async function login(_:FormState|null,form:FormData):Promise<FormState>{
  const credentials=z.object({email,password:z.string().min(1).max(256)}).safeParse(Object.fromEntries(form))
  const db=await authDb()
  if(!db)return {message:'Estação temporariamente indisponível.'}
  if(!credentials.success)return {message:'Confira seu e-mail e sua senha.'}
  const {error}=await db.auth.signInWithPassword(credentials.data)
  if(error)return {message:error.status===429?'Muitas tentativas. Aguarde e tente novamente.':'E-mail ou senha inválidos.'}
  redirect('/painel')
}
export async function recover(_:FormState|null,form:FormData):Promise<FormState>{
  if(!authEmailAvailable)return {message:'Recuperação por e-mail indisponível neste ambiente.'}
  const address=email.safeParse(form.get('email'))
  const db=await authDb()
  if(!db)return {message:'Estação temporariamente indisponível.'}
  if(!address.success)return {message:'Informe um e-mail válido.'}
  const {error}=await db.auth.resetPasswordForEmail(address.data,{redirectTo:new URL('/estacao/confirmar',url).href})
  if(error?.status&&(error.status===429||error.status>=500))return {message:'Não foi possível solicitar a recuperação agora. Tente novamente mais tarde.'}
  return {message:'Se houver uma conta autorizada para este e-mail, você receberá as instruções.'}
}
export async function changePassword(_:FormState|null,form:FormData):Promise<FormState>{
  const result=z.object({
    password:z.string().min(12).max(128),
    confirm:z.string().max(128),
    current_password:z.string().max(256).optional(),
  }).safeParse(Object.fromEntries(form))
  const access=await getAccess()
  if(!access?.verified)return {message:'Confirme sua sessão antes de alterar a senha.'}
  if(!result.success||result.data.password!==result.data.confirm)return {message:'As senhas devem coincidir e ter pelo menos 12 caracteres.'}
  const {password,current_password}=result.data
  const {error}=await access.db.auth.updateUser({password,current_password:current_password||undefined})
  if(error)return {message:'Não foi possível alterar a senha. Entre novamente e tente de novo.'}
  await access.db.auth.signOut({scope:'others'})
  return {message:'Senha atualizada.'}
}
export async function verifyMfa(_:FormState|null,form:FormData):Promise<FormState>{
  const access=await getAccess()
  const token=code.safeParse(form.get('code'))
  const factor=uuid.safeParse(form.get('factor'))
  if(!access||!token.success||!factor.success)return {message:'Informe o código de seis dígitos.'}
  const {error}=await access.db.auth.mfa.challengeAndVerify({factorId:factor.data,code:token.data})
  if(error)return {message:'Código inválido ou expirado.'}
  redirect(form.get('continuar')==='senha'?'/estacao/senha':'/painel')
}
export async function enrollMfa():Promise<FormState>{
  const access=await getAccess()
  if(!access?.verified||!access.profile)return {message:'Autorização necessária.'}
  const {data:factors,error:listError}=await access.db.auth.mfa.listFactors()
  if(listError)return {message:'Não foi possível consultar os fatores.'}
  if(factors.totp.length)return {message:'A autenticação multifator já está ativa.'}
  for(const pending of factors.all.filter(factor=>factor.status==='unverified'&&factor.factor_type==='totp')){
    await access.db.auth.mfa.unenroll({factorId:pending.id})
  }
  const {data,error}=await access.db.auth.mfa.enroll({factorType:'totp',issuer:'Gusta Labs'})
  if(error)return {message:'Não foi possível iniciar a configuração.'}
  return {message:'Escaneie o código ou copie a chave para seu autenticador.',qr:data.totp.qr_code,secret:data.totp.secret,factor:data.id}
}
export async function verifyEnrollment(previous:FormState|null,form:FormData):Promise<FormState>{
  const access=await getAccess()
  const token=code.safeParse(form.get('code'))
  const factor=uuid.safeParse(form.get('factor'))
  if(!access?.verified||!token.success||!factor.success)return {...previous,message:'Informe o código de seis dígitos.'}
  const {error}=await access.db.auth.mfa.challengeAndVerify({factorId:factor.data,code:token.data})
  if(error)return {...previous,message:'Código inválido ou expirado.'}
  redirect('/painel/conta')
}
export async function logout(){
  const db=await authDb()
  const {error}=db?await db.auth.signOut({scope:'local'}):{error:null}
  redirect(error?'/estacao/conta?erro=sessao':'/estacao')
}
export async function logoutOthers(_:FormState|null):Promise<FormState>{
  const access=await getAccess()
  if(!access?.verified)return {message:'Confirme sua sessão.'}
  const {error}=await access.db.auth.signOut({scope:'others'})
  return {message:error?'Não foi possível encerrar as sessões.':'As outras sessões foram encerradas.'}
}

export async function confirmAccess(form:FormData){
  const input=z.object({token_hash:z.string().regex(/^[a-zA-Z0-9_-]{32,512}$/),type:z.enum(['invite','recovery','email'])}).safeParse(Object.fromEntries(form))
  const db=await authDb()
  if(db&&input.success){
    const {error}=await db.auth.verifyOtp(input.data)
    if(!error)redirect(input.data.type==='email'?'/painel':'/estacao/senha')
  }
  redirect('/estacao?erro=link')
}
