import { createClient } from '@supabase/supabase-js'

const endpoint=process.env.NEXT_PUBLIC_SUPABASE_URL
const key=process.env.SUPABASE_SECRET_KEY
const args=process.argv.slice(2)
if (!endpoint || !key || args.some(argument=>argument!=='--apply')) {
  console.error('Configure a URL do Supabase e a chave de servidor. Use --apply para excluir órfãos.')
  process.exit(1)
}

const db=createClient(endpoint,key,{auth:{persistSession:false,autoRefreshToken:false}})
const {data,error}=await db.rpc('saturno_orphan_files')
if (error) {
  console.error('Falha ao consultar os órfãos no Supabase.')
  process.exit(1)
}
if (!args.includes('--apply') || data.length===0) {
  console.log(`Arquivos órfãos com mais de 24 horas no lote: ${data.length}.`)
} else {
  const {data:removed,error:removeError}=await db.storage.from('saturno-files').remove(data.map(item=>item.object_path))
  if (removeError) {
    console.error('Falha ao remover o lote. Consulte novamente antes de repetir.')
    process.exit(1)
  }
  console.log(`Arquivos removidos: ${removed.length} de ${data.length} candidatos.`)
}
