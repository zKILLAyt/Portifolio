'use client'
import { useState } from 'react'
import type { FormEvent } from 'react'
export function LabTool({kind}:{kind:'base64'|'sha256'}){
  const [text,setText]=useState('')
  const [mode,setMode]=useState('encode')
  const [result,setResult]=useState('')
  const [error,setError]=useState('')
  async function run(event:FormEvent){
    event.preventDefault()
    setError('');setResult('')
    try {
      const bytes=new TextEncoder().encode(text)
      if(kind==='sha256'){
        const hash=await crypto.subtle.digest('SHA-256',bytes)
        setResult(Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join(''))
      } else if(mode==='encode'){
        setResult(btoa(Array.from(bytes,byte=>String.fromCharCode(byte)).join('')))
      } else {
        setResult(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(text.trim()),character=>character.charCodeAt(0))))
      }
    } catch {
      setError(kind==='sha256'?'O navegador não conseguiu gerar o hash.':'Informe Base64 válido para texto UTF-8.')
    }
  }
  return <form className="form panel" onSubmit={run}>
    {kind==='base64'&&<label>Operação<select value={mode} onChange={event=>setMode(event.target.value)}><option value="encode">Codificar</option><option value="decode">Decodificar</option></select></label>}
    <div className="form-field"><label htmlFor="lab-text">Texto</label><textarea id="lab-text" name="text" rows={5} value={text} onChange={event=>setText(event.target.value)} maxLength={10000} required/></div>
    <button className="button main-button">{kind==='sha256'?'Gerar hash':'Converter texto'}</button>
    {error&&<p role="alert">{error}</p>}
    {result&&<div className="form-field"><label htmlFor="lab-result">Resultado</label><textarea id="lab-result" rows={3} value={result} readOnly/></div>}
  </form>
}

