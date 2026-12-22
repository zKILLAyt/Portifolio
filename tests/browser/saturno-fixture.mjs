import { createServer } from 'node:http'
import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Loopback-only visual QA service. No production credentials or writes.
const entries = JSON.parse(readFileSync(new URL('../../src/lib/initial.json', import.meta.url), 'utf8'))
for (const entry of entries) {
  if (entry.slug==='curriculo' || ['experiencia','formacao','certificacao'].includes(entry.kind)) entry.visibility='publico'
}
const date = '2026-11-28T12:00:00Z'
const resume = entries.find(entry=>entry.kind==='site'&&entry.slug==='curriculo')
const resumeFiles = ['c0c48df2-1111-4111-8111-111111111111','c0c48df2-2222-4222-8222-222222222222'].map((id,index)=>({
  id,entry_id:resume.id,name:'curriculo-teste.pdf',mime:'application/pdf',object_path:resume.id+'/'+id,
  is_public:index===1,created_at:date,
}))
function makeTestPdf(){
  const text='BT /F1 16 Tf 48 100 Td (Saturno: PDF de teste) Tj ET\n'
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 320 150] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length '+text.length+' >>\nstream\n'+text+'endstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let pdf='%PDF-1.4\n'
  const offsets=objects.map((body,index)=>{
    const offset=pdf.length
    pdf+=(index+1)+' 0 obj\n'+body+'\nendobj\n'
    return String(offset).padStart(10,'0')+' 00000 n \n'
  })
  const xref=pdf.length
  return pdf+'xref\n0 6\n0000000000 65535 f \n'+offsets.join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n'
}
const testPdf=makeTestPdf()
const users = ['owner','unlisted','mfa'].map((name,index) => ({
  id: `0b45babc-20f1-4930-8000-00000000000${index+1}`, email: `${name}@example.test`,
  aud:'authenticated',role:'authenticated',created_at:date,app_metadata:{},user_metadata:{},
  factors:name==='mfa'?[{id:'0b45babc-20f1-4930-8000-000000000004',factor_type:'totp',status:'verified',created_at:date,updated_at:date}]:[],
}))
const profile = { id:users[0].id,email:users[0].email,display_name:'Conta de teste',access_role:'OWNER' }
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
const sign = value => createHmac('sha256','saturno-local-browser-fixture').update(value).digest('base64url')
function session(user) {
  const now=Math.floor(Date.now()/1000)
  const token=encode({alg:'HS256',typ:'JWT'})+'.'+encode({sub:user.id,aal:'aal1',iat:now,exp:now+3600,role:'authenticated',aud:'authenticated'})
  return {access_token:token+'.'+sign(token), refresh_token:'local-fixture-refresh',expires_in:3600,token_type:'bearer',user}
}
function identify(header='') {
  const [headerPart,payload,signature]=header.replace(/^Bearer /,'').split('.')
  if(!payload||sign(headerPart+'.'+payload)!==signature)return null
  return users.find(item=>item.id===JSON.parse(Buffer.from(payload,'base64url')).sub)
}
function filter(rows, params) {
  for (const [column,value] of params) {
    if (value.startsWith('eq.')) rows=rows.filter(row=>String(row[column])===value.slice(3))
    if (value.startsWith('in.(')) rows=rows.filter(row=>value.slice(4,-1).split(',').includes(row[column]))
  }
  const order=params.get('order')
  if(order) {
    const fields=order.split(',').map(field=>field.split('.'))
    rows=[...rows].sort((a,b)=>{
      for(const [field, direction] of fields) {
        const comparison=typeof a[field]==='number'?a[field]-b[field]:String(a[field]).localeCompare(String(b[field]),'pt-BR')
        if(comparison)return direction==='desc'?-comparison:comparison
      }
      return 0
    })
  }
  const limit=params.get('limit')
  return limit ? rows.slice(0,Number(limit)) : rows
}
createServer(async (request,response)=>{
  const url=new URL(request.url,'http://127.0.0.1:54372')
  const send=(value,status=200)=>{
    response.writeHead(status,{'Content-Type':'application/json'})
    response.end(JSON.stringify(value))
  }
  if(url.pathname==='/health')return send({ready:true})
  const user=identify(request.headers.authorization)
  if(url.pathname==='/auth/v1/token'&&url.searchParams.get('grant_type')==='password'){
    const chunks=[]
    for await(const chunk of request)chunks.push(chunk)
    const form=JSON.parse(Buffer.concat(chunks).toString())
    const account=users.find(item=>item.email===form.email)
    if(account&&form.password==='Saturno-visual-local-000')return send(session(account))
    return send({code:'invalid_credentials',msg:'Invalid login credentials'},400)
  }
  if(url.pathname==='/auth/v1/user')return user?send(user):send({code:'session_not_found',msg:'Session not found'},401)
  if(url.pathname==='/rest/v1/entries'&&request.method==='GET')return send(filter(entries.filter(entry=>entry.visibility==='publico'||user?.id===profile.id),url.searchParams))
  // Confirma a edição sem gravar: os testes paralelos compartilham estes registros.
  if(url.pathname==='/rest/v1/entries'&&request.method==='PATCH'&&user?.id===profile.id)return send({id:url.searchParams.get('id').slice(3)})
  const readableFiles=resumeFiles.filter(file=>user?.id===profile.id||file.is_public&&resume.visibility==='publico')
  if(url.pathname==='/rest/v1/attachments'&&request.method==='GET')return send(filter(readableFiles,url.searchParams))
  if(url.pathname.startsWith('/storage/v1/object/')){
    if(!readableFiles.some(file=>url.pathname.endsWith('/saturno-files/'+file.object_path)))return send({message:'Arquivo indisponível'},404)
    response.writeHead(200,{'Content-Type':'application/pdf'})
    return response.end(testPdf)
  }
  if(!user)return send({message:'Authentication required'},401)
  if(url.pathname==='/rest/v1/profiles')return send(filter(user.id===profile.id?[profile]:[],url.searchParams))
  if(url.pathname==='/rest/v1/user_preferences')return send([{view_mode:'lista'}])
  if(url.pathname==='/rest/v1/favorites'&&request.method==='GET')return send([{entry_id:entries.find(entry=>entry.slug==='petcare').id}])
  if(url.pathname==='/rest/v1/rpc/saturno_sessions')return send([{id:'visual',device:'Chromium · sessão de teste',started_at:date,is_current:true}])
  if(['/rest/v1/activity_logs','/rest/v1/contact_messages','/rest/v1/entry_access'].includes(url.pathname))return send([])
  return send({message:'Unexpected fixture request'},404)
}).listen(54372,'127.0.0.1')
