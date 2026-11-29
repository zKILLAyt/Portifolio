import type { MetadataRoute } from 'next'
import { canonicalOrigin, preview } from '@/lib/site-metadata'
export default function robots(): MetadataRoute.Robots {
  if (preview) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/painel','/estacao','/auth','/arquivo'] }, sitemap: new URL('/sitemap.xml', canonicalOrigin).href }
}
