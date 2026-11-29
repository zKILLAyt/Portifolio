import type { Metadata } from 'next'
import '@fontsource-variable/geist'
import '@fontsource-variable/space-grotesk'
import './globals.css'
import './saturno.css'
import { canonicalOrigin, preview, siteDescription,siteTitle } from '@/lib/site-metadata'
export const metadata:Metadata={
  metadataBase:new URL(canonicalOrigin),title:{default:siteTitle,template:'%s | Gustavo Gomes'},
  description:siteDescription,
  ...(preview ? {robots:{index:false,follow:false}} : {}),
  icons:{icon:[{url:'/saturno-icon.svg',type:'image/svg+xml',sizes:'any'},{url:'/saturno-icon-192.png',type:'image/png',sizes:'192x192'}],apple:'/saturno-apple.png'},
}
export default function Layout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="pt-BR"><body><a className="skip" href="#conteudo">Pular para o conteúdo</a>{children}</body></html>
}

