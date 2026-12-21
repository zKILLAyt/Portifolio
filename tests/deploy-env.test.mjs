import test from 'node:test'
import assert from 'node:assert/strict'
import { checkDeployEnv } from '../src/lib/deploy-env.ts'

const origin='https://gustavogomes.dev.br'
const full={NEXT_PUBLIC_SITE_URL:origin,NEXT_PUBLIC_SUPABASE_URL:'https://x.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'k'}

test('Vercel publica sem Supabase usando o conteúdo versionado',()=>{
  for(const VERCEL_ENV of ['preview','production'])assert.doesNotThrow(()=>checkDeployEnv({VERCEL_ENV},origin))
})
test('Vercel rejeita configuração parcial, HTTP e origem incorreta',()=>{
  const {NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:_key,...partial}=full
  assert.throws(()=>checkDeployEnv({VERCEL_ENV:'production',...partial},origin),/PUBLISHABLE_KEY/)
  assert.throws(()=>checkDeployEnv({VERCEL_ENV:'preview',SUPABASE_SECRET_KEY:'k'},origin),/NEXT_PUBLIC_SITE_URL/)
  assert.throws(()=>checkDeployEnv({VERCEL_ENV:'preview',...full,NEXT_PUBLIC_SUPABASE_URL:'http://x.test'},origin),/HTTPS/)
  assert.throws(()=>checkDeployEnv({VERCEL_ENV:'production',...full,NEXT_PUBLIC_SITE_URL:'https://outro.test'},origin),/gustavogomes/)
  assert.doesNotThrow(()=>checkDeployEnv({VERCEL_ENV:'production',...full},origin))
  assert.doesNotThrow(()=>checkDeployEnv({},origin))
})
