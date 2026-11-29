import { cache } from 'react'
import { redirect } from 'next/navigation'
import { authDb } from './supabase'
export const getAccess=cache(async ()=>{
  const db=await authDb()
  if (!db) return null
  const {data}=await db.auth.getUser()
  if (!data.user) return null
  const {data:aal}=await db.auth.mfa.getAuthenticatorAssuranceLevel()
  const verified=!!aal && !(aal.nextLevel==='aal2' && aal.currentLevel!=='aal2')
  const {data:profile}=verified ? await db.from('profiles').select('id,email,display_name,access_role').eq('id',data.user.id).maybeSingle() : {data:null}
  const role=profile?.access_role
  return {db,user:data.user,verified,profile,editor:role==='OWNER'||role==='ADMIN',owner:role==='OWNER'}
})
export async function requireAccess() {
  const access=await getAccess()
  if (!access) redirect('/estacao')
  if (!access.verified) redirect('/estacao/mfa')
  if (!access.profile) redirect('/estacao/conta')
  return {...access,profile:access.profile}
}

