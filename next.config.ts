import type { NextConfig } from 'next'
import { canonicalOrigin } from './src/lib/site-metadata'

if (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_ENV === 'preview') {
  for (const name of ['NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']) {
    if (!process.env[name]?.trim()) throw new Error(`Variável obrigatória no Vercel: ${name}`)
  }
  for (const name of ['NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_SUPABASE_URL']) {
    if (new URL(process.env[name]!).protocol !== 'https:') throw new Error(`Use HTTPS em ${name} no Vercel.`)
  }
}
if (process.env.VERCEL_ENV === 'production' && new URL(process.env.NEXT_PUBLIC_SITE_URL!).origin !== canonicalOrigin) {
  throw new Error(`Use NEXT_PUBLIC_SITE_URL=${canonicalOrigin} em Production no Vercel.`)
}

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async redirects() {
    return [
      {source:'/index.html',destination:'/',permanent:true},
      {source:'/cybersecurity.html',destination:'/projetos/cybersecurity',permanent:true},
      ...(process.env.VERCEL_ENV === 'production' ? [{
        source: '/:path*', has: [{ type: 'host' as const, value: 'www.gustavogomes.dev.br' }],
        destination: canonicalOrigin + '/:path*', permanent: true,
      }] : []),
    ]
  },
  async headers() {
    return [
      { source:'/:path*', headers:[
        { key:'X-Content-Type-Options', value:'nosniff' },
        { key:'Referrer-Policy', value:'strict-origin-when-cross-origin' },
        { key:'X-Frame-Options', value:'DENY' },
        ...(process.env.VERCEL_ENV === 'production' ? [{key:'Strict-Transport-Security',value:'max-age=31536000'}] : []),
        { key:'Permissions-Policy', value:'camera=(), microphone=(), geolocation=()' },
        { key:'Content-Security-Policy', value:"base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; frame-src https://challenges.cloudflare.com" },
      ] },
      ...['/painel/:path*','/estacao/:path*','/auth/:path*'].map(source=>({source,headers:[
        {key:'X-Robots-Tag',value:'noindex, nofollow'}, {key:'Cache-Control',value:'private, no-store'},
      ]})),
      ...['/projetos/:path*','/laboratorio/:path*','/curriculo','/experiencia','/sitemap.xml'].map(source=>({source,headers:[
        {key:'Cache-Control',value:'no-store'},
      ]})),
    ]
  },
}
export default config


