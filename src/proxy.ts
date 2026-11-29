import { createServerClient } from '@supabase/ssr'
import { NextResponse,type NextRequest } from 'next/server'
export async function proxy(request:NextRequest) {
  const endpoint=process.env.NEXT_PUBLIC_SUPABASE_URL
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  let response=NextResponse.next({request})
  if (!endpoint || !key) return response
  const client=createServerClient(endpoint,key,{
    cookieOptions:{httpOnly:true,sameSite:'lax',secure:request.nextUrl.protocol==='https:'},
    cookies:{getAll:()=>request.cookies.getAll(),setAll:(values,headers)=>{
      values.forEach(({name,value})=>request.cookies.set(name,value))
      response=NextResponse.next({request})
      values.forEach(({name,value,options})=>response.cookies.set(name,value,options))
      Object.entries(headers ?? {}).forEach(([key,value])=>response.headers.set(key,value))
    }},
  })
  await client.auth.getClaims()
  response.headers.set('Cache-Control','private, no-store')
  return response
}
export const config={matcher:['/painel/:path*','/estacao/:path*']}
