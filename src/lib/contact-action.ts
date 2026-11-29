'use server'
import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import { headers } from 'next/headers'
import { z } from 'zod'
import { adminDb } from './supabase'
import { url } from './model'
const schema=z.object({name:z.string().trim().min(2).max(100),email:z.email().max(254),message:z.string().trim().min(10).max(3000),challenge:z.string().min(1).max(2048),website:z.literal('')})
export async function sendContact(_:unknown,form:FormData){
  const data=schema.safeParse(Object.fromEntries(form))
  if(!data.success)return {message:'Confira os campos e a verificação antes de enviar.'}
  const db=adminDb(), rateSecret=process.env.CONTACT_RATE_SECRET, turnstile=process.env.TURNSTILE_SECRET_KEY
  if(!db||!rateSecret||!turnstile)return {message:'Envio indisponível. Use um dos canais de contato.'}
  try {
    const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',body:new URLSearchParams({secret:turnstile,response:data.data.challenge}),signal:AbortSignal.timeout(5000),
    })
    const result=await response.json()
    if(!response.ok||result.success!==true||result.hostname!==new URL(url).hostname||result.action!=='contact')
      return {message:'Refaça a verificação e tente novamente.'}
    const requestHeaders=await headers()
    const ip=process.env.VERCEL==='1' ? requestHeaders.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : undefined
    const fingerprint=createHmac('sha256',rateSecret)
      .update(ip && isIP(ip) ? 'ip:'+ip : 'email:'+data.data.email.toLowerCase()).digest('hex')
    const {data:sent,error}=await db.rpc('saturno_submit_contact',{fingerprint,sender_name:data.data.name,sender_email:data.data.email,content:data.data.message})
    if(error)return {message:'Falha ao enviar. Tente novamente mais tarde.'}
    return {message:sent?'Mensagem enviada. Obrigado pelo contato!':'Mensagem repetida ou limite de envio atingido. Tente novamente mais tarde.'}
  } catch { return {message:'Falha ao verificar o envio. Tente novamente.'} }
}
