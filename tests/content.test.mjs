import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { entrySchema } from '../src/lib/model.ts'

const entries=JSON.parse(readFileSync(new URL('../src/lib/initial.json',import.meta.url),'utf8'))
const published=entries.filter(entry=>entry.visibility==='publico')
const project=slug=>published.find(entry=>entry.kind==='projeto'&&entry.slug===slug)

test('Conteúdo versionado é válido e sem identificadores repetidos',()=>{
  for(const entry of entries)assert.ok(entrySchema.safeParse(entry).success,entry.slug)
  assert.equal(new Set(entries.map(entry=>entry.id)).size,entries.length)
  assert.equal(new Set(entries.map(entry=>entry.kind+'/'+entry.slug)).size,entries.length)
})
test('Conteúdo público não traz exemplos fictícios',()=>{
  assert.doesNotMatch(JSON.stringify(entries),/\(exemplo\)/i)
})
test('Conteúdo versionado não expõe telefone',()=>{
  assert.doesNotMatch(JSON.stringify(entries),/\+55|\(\d{2}\)\s*9?\d{4}|wa\.me/)
})
test('Projetos correspondem aos repositórios',()=>{
  assert.doesNotMatch(JSON.stringify(published),/mongodb/i)
  assert.deepEqual(project('api-estoque').tags,['Node.js','Express','React','MySQL','JWT'])
  assert.equal(project('gametracker').status,'em-desenvolvimento')
  assert.match(project('pokedex-typescript-lite').body,/em memória/)
  assert.ok(project('bookstore-manager-cli').tags.includes('PostgreSQL'))
  for(const slug of ['petcare','habitquest','restaurant-website','ficha-rpg-semi-deuses','api-estoque'])assert.ok(project(slug).links.demo,slug)
})
