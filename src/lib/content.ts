import { cache } from 'react'
import { connection } from 'next/server'
import { publicDb } from './supabase'
import { slug } from './model'
import type { Entry, Kind } from './model'
import initial from './initial.json'

const fallback=(initial as Entry[]).filter(entry=>entry.visibility==='publico')

export const getEntries = cache(async ():Promise<Entry[]> => {
  const db = publicDb()
  if (!db) return fallback
  await connection()
  const {data,error}=await db.from('entries').select('*').eq('visibility','publico').order('position').order('title')
  if (error) throw new Error('Não foi possível carregar o portfólio.')
  return data as Entry[]
})
export async function list(kind:Kind) { return (await getEntries()).filter(entry=>entry.kind===kind) }
export const publicEntry = cache(async (kind:Kind, identifier:string):Promise<Entry|null> => {
  if (!slug.safeParse(identifier).success) return null
  const db=publicDb()
  if (!db) return fallback.find(entry=>entry.kind===kind && entry.slug===identifier) ?? null
  await connection()
  const {data,error}=await db.from('entries').select('*')
    .eq('kind',kind).eq('slug',identifier).eq('visibility','publico').maybeSingle()
  if (error) throw new Error('Não foi possível carregar o conteúdo.')
  return data as Entry|null
})
export async function site() { return Object.fromEntries((await list('site')).map(entry=>[entry.slug,entry])) }
export async function publicFiles(id:string) {
  const db=publicDb()
  if (!db) return []
  const {data,error}=await db.from('attachments').select('id,name,mime').eq('entry_id',id).order('created_at')
  if (error) throw new Error('Não foi possível carregar os anexos.')
  return data
}

export const publicResumePdf = cache(async () => {
  const entry=await publicEntry('site','curriculo')
  const db=publicDb()
  if (!entry||!db) return null
  const {data,error}=await db.from('attachments').select('id,name,created_at')
    .eq('entry_id',entry.id).eq('mime','application/pdf').eq('is_public',true)
    .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle()
  if (error) throw new Error('Não foi possível carregar o currículo.')
  return data
})

