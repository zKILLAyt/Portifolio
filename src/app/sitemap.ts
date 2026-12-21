import type { MetadataRoute } from 'next'
import { list,site } from '@/lib/content'
import { canonicalOrigin as url, preview } from '@/lib/site-metadata'
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  if (preview) return []
  const [{curriculo},experience]=await Promise.all([site(),list('experiencia')])
  return [...['/','/sobre','/projetos',...(experience.length?['/experiencia']:[]),'/stack','/laboratorio','/contato'].map(path=>({url:new URL(path,url).href})),
    ...(curriculo?[{url:new URL('/curriculo',url).href}]:[]),
    ...(await list('ferramenta')).map(entry=>({url:new URL('/laboratorio/'+entry.slug,url).href,lastModified:entry.updated_at})),
    ...(await list('projeto')).map(entry=>({url:new URL('/projetos/'+entry.slug,url).href,lastModified:entry.updated_at}))]
}
