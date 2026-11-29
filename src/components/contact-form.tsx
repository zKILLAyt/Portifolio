'use client'
import { useActionState,useState,useEffect,useRef } from 'react'
import Script from 'next/script'
import { sendContact } from '@/lib/contact-action'
type Turnstile = {render:(el:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void;reset:(id:string)=>void}
export function ContactForm({siteKey}:{siteKey:string}){
  const [state,action,pending]=useActionState(sendContact,null)
  const [ready,setReady]=useState(false)
  const [token,setToken]=useState('')
  const [challengeError,setChallengeError]=useState(false)
  const host=useRef<HTMLDivElement>(null)
  const widget=useRef<string|null>(null)
  const api=()=> (window as Window & {turnstile?:Turnstile}).turnstile
  useEffect(()=>{
    const engine=api()
    if(!ready||!host.current||!engine)return
    const id=engine.render(host.current,{sitekey:siteKey,theme:'dark',size:'flexible',language:'pt-br',action:'contact',
      callback:(value:string)=>{setToken(value);setChallengeError(false)},
      'expired-callback':()=>setToken(''),
      'error-callback':()=>{setToken('');setChallengeError(true)},
    })
    widget.current=id
    return ()=>{engine.remove(id);widget.current=null}
  },[ready,siteKey])
  useEffect(()=>{if(state&&widget.current!==null){setToken('');api()?.reset(widget.current)}},[state])
  return <form action={action} className="form">
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={()=>setReady(true)} onError={()=>setChallengeError(true)}/>
    <label>Nome<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
    <label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>Mensagem<textarea name="message" required minLength={10} maxLength={3000} rows={5}/></label>
    <label hidden>Site<input name="website" autoComplete="off" tabIndex={-1}/></label>
    <input name="challenge" type="hidden" value={token}/>
    <div ref={host}/>
    {challengeError&&<p role="status" className="notice">A verificação não carregou. Recarregue a página ou use outro canal de contato.</p>}
    {state&&<p role="status" className="notice">{state.message}</p>}
    <button className="button main-button" disabled={pending||!token}>{pending?'Enviando…':'Enviar mensagem'}</button>
  </form>
}
