'use client'
import { useActionState } from 'react'
import { changePassword,enrollMfa,login,logoutOthers,recover,verifyEnrollment,verifyMfa } from '@/lib/auth-actions'
export function AuthForm({mode,factors=[],passwordNext=false}:{mode:'login'|'recuperar'|'senha'|'mfa',factors?:{id:string;friendly_name?:string}[];passwordNext?:boolean}){
  const actions={login,recuperar:recover,senha:changePassword,mfa:verifyMfa}
  const [state,action,pending]=useActionState(actions[mode],null)
  return <form action={action} className="form">
    {(mode==='login'||mode==='recuperar')&&<label>E-mail<input name="email" type="email" autoComplete="username" maxLength={254} required/></label>}
    {mode==='login'&&<label>Senha<input name="password" type="password" autoComplete="current-password" maxLength={256} required/></label>}
    {mode==='senha'&&<><label>Senha atual, se estiver alterando pelo painel<input name="current_password" type="password" autoComplete="current-password" maxLength={256}/></label><label>Nova senha<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label><label>Confirmar senha<input name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label></>}
    {mode==='mfa'&&<><input type="hidden" name="continuar" value={passwordNext?'senha':''}/><label>Autenticador<select name="factor">{factors.map((factor,index)=><option key={factor.id} value={factor.id}>{factor.friendly_name||'Autenticador '+(index+1)}</option>)}</select></label><Code/></>}
    {state&&<p className="notice" role="status">{state.message}</p>}
    <button className="button main-button" disabled={pending||(mode==='mfa'&&!factors.length)}>{pending?'Aguarde…':{login:'Entrar',recuperar:'Solicitar link',senha:'Salvar senha',mfa:'Verificar código'}[mode]}</button>
  </form>
}
function Code(){return <label>Código de seis dígitos<input name="code" type="text" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required/></label>}
export function EnrollForm(){
  const [setup,begin,pending]=useActionState(enrollMfa,null)
  const [result,verify,checking]=useActionState(verifyEnrollment,null)
  if(setup?.factor)return <form action={verify} className="form"><p>{setup.message}</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {setup.qr&&<img className="qr" src={setup.qr} alt="QR para configurar o autenticador" width={180} height={180}/>}
    <p className="break"><code>{setup.secret}</code></p><input type="hidden" name="factor" value={setup.factor}/><Code/>
    {result&&<p role="status" className="notice">{result.message}</p>}<button className="button main-button" disabled={checking}>{checking?'Verificando…':'Ativar autenticador'}</button></form>
  return <form action={begin} className="form">{setup&&<p role="status">{setup.message}</p>}<button className="button secondary" disabled={pending}>{pending?'Preparando…':'Configurar autenticador'}</button></form>
}
export function SessionForm(){
  const [state,action,pending]=useActionState(logoutOthers,null)
  return <form action={action} className="form">{state&&<p role="status">{state.message}</p>}<button className="button secondary" disabled={pending}>Encerrar outras sessões</button></form>
}
