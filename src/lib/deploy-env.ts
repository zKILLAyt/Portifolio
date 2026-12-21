type Env=Record<string,string|undefined>

const required=['NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
const backend=['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY']

// Sem nenhuma variável do Supabase, o site publica o conteúdo versionado.
export function checkDeployEnv(env:Env,canonicalOrigin:string) {
  if (env.VERCEL_ENV!=='production'&&env.VERCEL_ENV!=='preview') return
  if (!backend.some(name=>env[name]?.trim())) return
  for (const name of required) {
    if (!env[name]?.trim()) throw new Error(`Variável obrigatória no Vercel: ${name}`)
  }
  for (const name of ['NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_SUPABASE_URL']) {
    if (new URL(env[name]!).protocol!=='https:') throw new Error(`Use HTTPS em ${name} no Vercel.`)
  }
  if (env.VERCEL_ENV==='production'&&new URL(env.NEXT_PUBLIC_SITE_URL!).origin!==canonicalOrigin) {
    throw new Error(`Use NEXT_PUBLIC_SITE_URL=${canonicalOrigin} em Production no Vercel.`)
  }
}
