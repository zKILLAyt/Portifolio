import { NextResponse } from 'next/server'
import { url } from '@/lib/model'
export function GET(request:Request){
  const target=new URL('/estacao/confirmar',url)
  target.search=new URL(request.url).search
  return NextResponse.redirect(target,{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}})
}
