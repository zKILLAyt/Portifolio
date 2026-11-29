import { z } from 'zod'
export const kinds = {
  projeto:'Projetos', ferramenta:'Ferramentas', categoria:'Categorias', tecnologia:'Tecnologias',
  experiencia:'Experiências', formacao:'Formação', certificacao:'Certificações', site:'Conteúdo do site',
} as const
export type Kind = keyof typeof kinds
export const statuses = {'ativo':'Ativo','em-desenvolvimento':'Em desenvolvimento','arquivado':'Arquivado'} as const
export type Status = keyof typeof statuses
export const labCategories = [
  'Projetos pessoais','Ferramentas profissionais','Automações','Experimentos','Aplicações web',
  'Executáveis','Repositórios','Documentações','Arquivos','Ideias futuras',
] as const
export const linkLabels:Record<string,string> = {
  repositorio:'Repositório',demo:'Demonstração',download:'Download',documentacao:'Documentação',
  github:'GitHub',linkedin:'LinkedIn',whatsapp:'WhatsApp',curriculo:'Currículo',
}
export type Entry = {
  id:string; kind:Kind; slug:string; title:string; summary:string; body:string; group_name:string;
  tags:string[]; status:Status; visibility:'publico'|'privado'; featured:boolean; links:Record<string,string>;
  position:number; updated_at:string;
}
export const slug = z.string().min(1).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
export const safeLink = z.url({protocol:/^https?$/}).max(1000)
export const entrySchema = z.object({
  kind:z.enum(Object.keys(kinds) as [Kind,...Kind[]]), slug,
  title:z.string().trim().min(1).max(120), summary:z.string().trim().max(400), body:z.string().trim().max(12000),
  group_name:z.string().trim().max(100), tags:z.array(z.string().trim().min(1).max(60)).max(24),
  status:z.enum(Object.keys(statuses) as [Status,...Status[]]),
  visibility:z.enum(['publico','privado']), featured:z.boolean(), links:z.record(z.string(),safeLink),
  position:z.coerce.number().int().min(0).max(10000),
})
export const normalize = (value:string) => value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR')
export function matches(entry:Entry, query:string) {
  const value=normalize([entry.title,entry.summary,entry.group_name,...entry.tags].join(' '))
  return normalize(query).trim().split(/\s+/).every(word=>value.includes(word))
}
export const url = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
export const uuid = z.uuid()
