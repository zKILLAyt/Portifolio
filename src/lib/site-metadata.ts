import type { Metadata } from 'next'

export const canonicalOrigin = 'https://gustavogomes.dev.br'
export const professionalFocus = 'Dados, Automação e Desenvolvimento de Software'
export const siteTitle = 'Gustavo Gomes | ' + professionalFocus
export const siteDescription = 'Portfólio Saturno de Gustavo Gomes, com projetos de dados, automação e desenvolvimento de software.'
export const preview = process.env.VERCEL_ENV === 'preview'

export function publicMetadata(path: string, title?: string, description = siteDescription): Metadata {
  const canonical = new URL(path, canonicalOrigin).href
  const socialTitle = title ? `${title} | Gustavo Gomes` : siteTitle
  const image = { url: '/saturno-og.png', width: 1200, height: 630, alt: 'Gustavo Gomes · Dados, Automação e Desenvolvimento de Software · Saturno' }
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical },
    openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Gustavo Gomes · Saturno', title: socialTitle, description, url: canonical, images: [image] },
    twitter: { card: 'summary_large_image', title: socialTitle, description, images: [image] },
  }
}
