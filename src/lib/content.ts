import { cache } from 'react'
import { connection } from 'next/server'
import { publicDb } from './supabase'
import { slug } from './model'
import type { Entry, Kind } from './model'
import initial from './initial.json'

const fallback=(initial as Entry[]).filter(entry=>entry.visibility==='publico')
const limit=()=>AbortSignal.timeout(5000)
// O banco pode pausar no plano gratuito. Nesse caso, o site usa a cópia versionada.
const offline=(message:string)=>console.error('Banco indisponível, usando a cópia versionada:',message)

export const getEntries = cache(async ():Promise<Entry[]> => {
  const db = publicDb()
  if (!db) return fallback
  await connection()
  const {data,error}=await db.from('entries').select('*').eq('visibility','publico').order('position').order('title').retry(false).abortSignal(limit())
  if (error) { offline(error.message); return fallback }
  return data as Entry[]
})
export async function list(kind:Kind) { return (await getEntries()).filter(entry=>entry.kind===kind) }
export const publicEntry = cache(async (kind:Kind, identifier:string):Promise<Entry|null> => {
  if (!slug.safeParse(identifier).success) return null
  const db=publicDb()
  const saved=()=>fallback.find(entry=>entry.kind===kind && entry.slug===identifier) ?? null
  if (!db) return saved()
  await connection()
  const {data,error}=await db.from('entries').select('*')
    .eq('kind',kind).eq('slug',identifier).eq('visibility','publico').retry(false).abortSignal(limit()).maybeSingle()
  if (error) { offline(error.message); return saved() }
  return data as Entry|null
})
export async function site() { return Object.fromEntries((await list('site')).map(entry=>[entry.slug,entry])) }
export async function publicFiles(id:string) {
  const db=publicDb()
  if (!db) return []
  const {data,error}=await db.from('attachments').select('id,name,mime').eq('entry_id',id).order('created_at').retry(false).abortSignal(limit())
  if (error) { offline(error.message); return [] }
  return data
}

export const publicResumePdf = cache(async () => {
  const entry=await publicEntry('site','curriculo')
  const db=publicDb()
  if (!entry||!db) return null
  const {data,error}=await db.from('attachments').select('id,name,created_at')
    .eq('entry_id',entry.id).eq('mime','application/pdf').eq('is_public',true)
    .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).retry(false).abortSignal(limit()).maybeSingle()
  if (error) { offline(error.message); return null }
  return data
})

