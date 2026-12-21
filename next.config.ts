import type { NextConfig } from 'next'
import { checkDeployEnv } from './src/lib/deploy-env'
import { canonicalOrigin } from './src/lib/site-metadata'

checkDeployEnv(process.env, canonicalOrigin)

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async redirects() {
    return [
      {source:'/index.html',destination:'/',permanent:true},
      {source:'/cybersecurity.html',destination:'/projetos/cybersecurity',permanent:true},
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


