import 'server-only'
import { cookies,headers } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'
export const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL
export const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const panelAvailable = Boolean(endpoint && publishable)
export const authEmailAvailable = process.env.VERCEL_ENV !== 'preview' || process.env.AUTH_EMAIL_ENABLED === 'true'
const options = { auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false} }
export function publicDb() {
  return endpoint && publishable ? createClient<Database>(endpoint,publishable,{
    ...options,global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store'})},
  }) : null
}
export async function authDb() {
  if (!endpoint || !publishable) return null
  const [jar,requestHeaders] = await Promise.all([cookies(),headers()])
  const device=requestHeaders.get('user-agent')?.slice(0,512)
  return createServerClient<Database>(endpoint,publishable,{
    global:device?{headers:{'User-Agent':device}}:undefined,
    cookieOptions:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production' && (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://')},
    cookies:{getAll:()=>jar.getAll(),setAll:values=>{
      try { values.forEach(({name,value,options})=>jar.set(name,value,options)) } catch { /* Proxy refreshes read-only requests. */ }
    }},
  })
}
export function adminDb() {
  const key=process.env.SUPABASE_SECRET_KEY
  return endpoint && key ? createClient<Database>(endpoint,key,options) : null
}

