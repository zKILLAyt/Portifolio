import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MAX_FILE_BYTES,validateUpload} from '../src/lib/upload-file.mjs'

const formats = [
  ['image/png', [137,80,78,71,13,10,26,10]],
  ['image/jpeg', [255,216,255,224,0,0,0,0]],
  ['image/webp', Buffer.from('RIFF0000WEBP')],
  ['application/pdf', Buffer.from('%PDF-1.7')],
  ['application/zip', [80,75,3,4,0,0,0,0]],
]

test('Upload aceita as assinaturas e os MIME permitidos', async () => {
  for (const [type, bytes] of formats) {
    const file = new File([Uint8Array.from(bytes)], 'teste', {type})
    assert.deepEqual(await validateUpload(file), {mime:type})
  }
})

test('Upload rejeita MIME incompatível, formato desconhecido e tamanhos fora do limite', async () => {
  const pdf = new File(['%PDF-1.7'], 'teste.png', {type:'image/png'})
  const text = new File(['texto qualquer'], 'teste.pdf', {type:'application/pdf'})
  const tooSmall = new File(['%PDF-'], 'teste.pdf', {type:'application/pdf'})
  const type = 'application/pdf'
  const boundary = size => new File(['%PDF-1.7', new Uint8Array(size - 8)], 'teste.pdf', {type})
  assert.deepEqual(await validateUpload(pdf), {error:'format'})
  assert.deepEqual(await validateUpload(text), {error:'format'})
  assert.deepEqual(await validateUpload(tooSmall), {error:'size'})
  assert.deepEqual(await validateUpload(boundary(MAX_FILE_BYTES)), {mime:type})
  assert.deepEqual(await validateUpload(boundary(MAX_FILE_BYTES + 1)), {error:'size'})
  assert.deepEqual(await validateUpload(null), {error:'size'})
})
