import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, readdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const fixtures = {
  owner:'aaaaaaaa-1111-4111-8111-111111111111',
  admin:'aaaaaaaa-2222-4222-8222-222222222222',
  user:'aaaaaaaa-3333-4333-8333-333333333333',
  uninvited:'aaaaaaaa-4444-4444-8444-444444444444',
  privateEntry:'ffffffff-1111-4111-8111-111111111111',
  publicEntry:'ffffffff-2222-4222-8222-222222222222',
  privateFile:'dddddddd-1111-4111-8111-111111111111',
  publicFile:'dddddddd-2222-4222-8222-222222222222',
}
const sessionId=id=>id.replace('aaaaaaaa','bbbbbbbb')
const {owner,admin,user,uninvited,privateEntry,publicEntry,privateFile,publicFile}=fixtures
const directory=new URL('../supabase/migrations/',import.meta.url)
const profileRows=[[owner,'OWNER'],[admin,'ADMIN'],[user,'USER']]
async function setup(beforeStage5){
  const db=new PGlite()
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create schema storage;
    create table auth.users(id uuid primary key);
    create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz,user_agent text,created_at timestamptz default now());
    create table auth.mfa_factors(user_id uuid references auth.users(id),status text);
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
    grant usage on schema auth to authenticated;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
    create table storage.objects(bucket_id text,name text,created_at timestamptz default now());
    create table public.feedbacks(id uuid primary key);
    grant select on public.feedbacks to anon,authenticated;
    create function storage.allow_only_operation(expected text) returns boolean language sql stable
      as $$select coalesce(current_setting('storage.test_operation',true)=expected,false)$$;
    create function storage.allow_any_operation(expected text[]) returns boolean language sql stable
      as $$select coalesce(current_setting('storage.test_operation',true)=any(expected),false)$$;
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated,anon,service_role;
    grant select on storage.objects to authenticated,anon,service_role;
    grant delete,insert on storage.objects to authenticated;
  `)
  await db.query("select set_config('storage.test_operation','object.get_authenticated',false)")
  for(const filename of (await readdir(directory)).filter(file=>file.endsWith('.sql')).sort()){
    if(filename.includes('saturno_perfil_profissional'))await beforeStage5?.(db)
    await db.exec(await readFile(new URL(filename,directory),'utf8'))
  }
  for(const id of [owner,admin,user,uninvited]){
    await db.query('insert into auth.users values($1)',[id])
    await db.query('insert into auth.sessions(id,user_id,user_agent) values($1,$2,$3)',[sessionId(id),id,'Browser de teste'])
  }
  for(const [id,role] of profileRows)await db.query('insert into public.profiles(id,email,access_role) values($1,$2,$3)',[id,role.toLowerCase()+'@example.test',role])
  await db.query("insert into public.entries(id,kind,slug,title,visibility) values($1,'projeto','teste-privado','Privado','privado'),($2,'projeto','teste-publico','Público','publico')",[privateEntry,publicEntry])
  await db.query("insert into public.attachments(id,entry_id,name,mime,object_path,is_public) values($1,$2,'restrito.pdf','application/pdf',$3,true),($4,$5,'publico.pdf','application/pdf',$6,true)",[privateFile,privateEntry,privateEntry+'/'+privateFile,publicFile,publicEntry,publicEntry+'/'+publicFile])
  await db.query("insert into storage.objects(bucket_id,name) values('saturno-files',$1),('saturno-files',$2)",[privateEntry+'/'+privateFile,publicEntry+'/'+publicFile])
  return db
}
async function identity(db,role,id,aal='aal1'){
  await db.exec('reset role')
  await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,session_id:sessionId(id),aal}:{})])
  await db.exec('set role '+role)
}
const read=async(db,sql,params)=>(await db.query(sql,params)).rows
test('Migrações, catálogo original e arquivos públicos',async t=>{
  const db=await setup();t.after(()=>db.close())
  await identity(db,'anon')
  assert.equal((await read(db,"select id from public.entries where kind='projeto'")).length,10)
  assert.deepEqual(await read(db,"select id from public.entries where slug='teste-privado'"),[])
  assert.deepEqual(await read(db,'select id from public.attachments'),[{id:publicFile}])
  assert.deepEqual(await read(db,'select name from storage.objects'),[{name:publicEntry+'/'+publicFile}])
  await db.query("select set_config('storage.test_operation','object.sign',false)")
  assert.deepEqual(await read(db,'select name from storage.objects'),[])
  await assert.rejects(db.query("insert into public.entries(kind,slug,title) values('projeto','intruso','Teste')"),{code:'42501'})
})
test('USER precisa de concessão e ADMIN não altera permissões',async t=>{
  const db=await setup();t.after(()=>db.close())
  await identity(db,'authenticated',user)
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[privateEntry]),[])
  await assert.rejects(db.query('update public.profiles set access_role=$1 where id=$2',['OWNER',user]),{code:'42501'})
  await assert.rejects(db.query('select public.saturno_set_role($1,$2)',[user,'ADMIN']),{code:'42501'})
  await identity(db,'authenticated',admin)
  assert.equal((await read(db,'select id from public.entries where id=$1',[privateEntry])).length,1)
  await assert.rejects(db.query('insert into public.entry_access values($1,$2)',[privateEntry,user]),{code:'42501'})
  await identity(db,'authenticated',owner)
  await db.query('insert into public.entry_access values($1,$2)',[privateEntry,user])
  await identity(db,'authenticated',user)
  assert.equal((await read(db,'select id from public.entries where id=$1',[privateEntry])).length,1)
  assert.equal((await read(db,'select id from public.attachments where id=$1',[privateFile])).length,1)
  assert.equal((await read(db,'select name from storage.objects where name=$1',[privateEntry+'/'+privateFile])).length,1)
  await db.query('select public.saturno_preferences($1,$2)',['Usuário teste','grade'])
  assert.deepEqual(await read(db,'select view_mode from public.user_preferences'),[{view_mode:'grade'}])
  assert.equal((await read(db,'select * from public.saturno_sessions()')).length,1)
  await identity(db,'authenticated',uninvited)
  assert.deepEqual(await read(db,'select id from public.profiles'),[])
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[privateEntry]),[])
})
test('MFA e sessões revogadas bloqueiam recursos privados',async t=>{
  const db=await setup();t.after(()=>db.close())
  await db.query("insert into auth.mfa_factors values($1,'verified')",[admin])
  await identity(db,'authenticated',admin)
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[privateEntry]),[])
  await identity(db,'authenticated',admin,'aal2')
  assert.equal((await read(db,'select id from public.entries where id=$1',[privateEntry])).length,1)
  await db.exec('reset role')
  await db.query('delete from auth.sessions where user_id=$1',[admin])
  await identity(db,'authenticated',admin,'aal2')
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[privateEntry]),[])
})
test('Publicação e retirada alteram acesso a arquivos',async t=>{
  const db=await setup();t.after(()=>db.close())
  await identity(db,'authenticated',admin)
  await db.query("select set_config('storage.test_operation','object.sign',false)")
  assert.deepEqual(await read(db,'select name from storage.objects'),[])
  await db.query("select set_config('storage.test_operation','object.delete_many',false)")
  assert.deepEqual(await read(db,'select name from storage.objects'),[])
  await assert.rejects(db.query("insert into storage.objects(bucket_id,name) values('saturno-files',$1)",[privateEntry+'/'+publicFile]),{code:'42501'})
  await assert.rejects(db.query('delete from public.attachments where id=$1',[privateFile]),{code:'42501'})
  await db.query("select set_config('storage.test_operation','object.get_authenticated',false)")
  await db.query("update public.entries set visibility='publico' where id=$1",[privateEntry])
  await identity(db,'anon')
  assert.equal((await read(db,'select name from storage.objects where name=$1',[privateEntry+'/'+privateFile])).length,1)
  await identity(db,'authenticated',admin)
  await db.query("update public.entries set visibility='privado' where id=$1",[privateEntry])
  await identity(db,'anon')
  assert.deepEqual(await read(db,'select name from storage.objects where name=$1',[privateEntry+'/'+privateFile]),[])
  await identity(db,'authenticated',owner)
  assert.ok((await read(db,'select id from public.activity_logs')).length>0)
})
test('Conferência de acesso da CDN segue as mesmas regras do download',async t=>{
  const db=await setup();t.after(()=>db.close())
  const files=()=>read(db,'select name from storage.objects order by name')
  const restricted={name:privateEntry+'/'+privateFile}, open={name:publicEntry+'/'+publicFile}
  // A CDN consulta esta operação antes de entregar o arquivo.
  await db.query("select set_config('storage.test_operation','object.get_authenticated_info',false)")
  await identity(db,'authenticated',admin)
  assert.deepEqual(await files(),[restricted,open])
  for(const [role,id] of [['anon'],['authenticated',user],['authenticated',uninvited]]){
    await identity(db,role,id)
    assert.deepEqual(await files(),[open])
  }
  for(const operation of ['object.sign','object.sign_many','object.list','object.list_v2']){
    await db.query("select set_config('storage.test_operation',$1,false)",[operation])
    await identity(db,'authenticated',admin)
    assert.deepEqual(await files(),[],operation)
  }
})
test('Currículo troca o PDF publicado sem perder versões anteriores',async t=>{
  const db=await setup();t.after(()=>db.close())
  const [{id:resume}]=await read(db,"select id from public.entries where kind='site' and slug='curriculo'")
  await identity(db,'anon')
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[resume]),[])
  assert.deepEqual(await read(db,"select id from public.entries where kind='experiencia'"),[])
  const attachments=()=>read(db,'select id,is_public from public.attachments where entry_id=$1 order by id',[resume])
  const added=['dddddddd-3333-4333-8333-333333333333','dddddddd-4444-4444-8444-444444444444']
  await identity(db,'authenticated',admin)
  assert.deepEqual(await read(db,'select visibility from public.entries where id=$1',[resume]),[{visibility:'privado'}])
  await identity(db,'service_role')
  for(const id of added){
    await db.query("select public.saturno_attach_file($1,$2,$3,'curriculo.pdf','application/pdf',true)",[admin,id,resume])
  }
  await assert.rejects(db.query("select public.saturno_attach_file($1,$2,$3,'imagem.png','image/png',true)",[admin,privateFile,resume]),{code:'23514'})
  assert.deepEqual(await attachments(),[{id:added[0],is_public:false},{id:added[1],is_public:true}])
  await identity(db,'anon')
  assert.deepEqual(await attachments(),[])
  await identity(db,'authenticated',admin)
  await db.query("update public.entries set visibility='publico' where id=$1",[resume])
  await identity(db,'anon')
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[resume]),[{id:resume}])
  assert.deepEqual(await attachments(),[{id:added[1],is_public:true}])
  await identity(db,'authenticated',admin)
  await db.query("update public.entries set visibility='privado' where id=$1",[resume])
  await identity(db,'anon')
  assert.deepEqual(await read(db,'select id from public.entries where id=$1',[resume]),[])
  assert.deepEqual(await attachments(),[])
})
test('A Etapa 5 enriquece o catálogo sem sobrescrever conteúdo próprio nem publicar rascunhos',async t=>{
  const db=await setup(async db=>{
    await db.exec("update public.entries set body='Conteúdo editorial próprio', visibility='privado' where slug='petcare'")
    await db.exec("update public.entries set title='Meu título', summary='Meu perfil' where slug='inicio'")
  })
  t.after(()=>db.close())
  assert.deepEqual(await read(db,"select body,visibility from public.entries where slug='petcare'"),[{body:'Conteúdo editorial próprio',visibility:'privado'}])
  assert.deepEqual(await read(db,"select title,summary,body from public.entries where slug='inicio'"),
    [{title:'Meu título',summary:'Meu perfil',body:'Dados, Automação e Desenvolvimento de Software'}])
  assert.equal((await read(db,"select id from public.entries where kind='experiencia'")).length,3)
})
test('Limpeza só identifica objetos Saturno órfãos com mais de 24 horas',async t=>{
  const db=await setup();t.after(()=>db.close())
  const stale=privateEntry+'/'+publicFile, recent=publicEntry+'/'+privateFile
  await db.query("update storage.objects set created_at=now()-interval '2 days'")
  await db.query("insert into storage.objects(bucket_id,name,created_at) values('saturno-files',$1,now()-interval '2 days'),('saturno-files',$2,now()),('other',$2,now()-interval '2 days')",[stale,recent])
  await identity(db,'authenticated',owner)
  await assert.rejects(db.query('select * from public.saturno_orphan_files()'),{code:'42501'})
  await identity(db,'service_role')
  assert.deepEqual(await read(db,'select * from public.saturno_orphan_files()'),[{object_path:stale}])
  await db.query('select public.saturno_detach_file($1,$2)',[admin,publicFile])
  await db.query("select public.saturno_attach_file($1,$2,$3,'teste.pdf','application/pdf',false)",[admin,publicFile,publicEntry])
  await identity(db,'authenticated',owner)
  assert.deepEqual(await read(db,"select actor_id,operation from public.activity_logs where target=$1 and actor_id=$2 order by operation",[publicFile,admin]),
    [{actor_id:admin,operation:'DELETE'},{actor_id:admin,operation:'INSERT'}])
})
test('Contato exige serviço e limita submissões repetidas',async t=>{
  const db=await setup();t.after(()=>db.close())
  const submit="select public.saturno_submit_contact($1,'Nome',$2,$3) as sent"
  const fingerprint='a'.repeat(64), email='sender@example.test'
  await identity(db,'anon')
  await assert.rejects(db.query(submit,[fingerprint,email,'Mensagem de teste']),{code:'42501'})
  await assert.rejects(db.query('select id from public.feedbacks'),{code:'42501'})
  await identity(db,'service_role')
  for(let i=0;i<6;i++)assert.equal((await read(db,submit,[fingerprint,email,'Mensagem de teste '+i]))[0].sent,i<5)
  assert.equal((await read(db,submit,['b'.repeat(64),email.toUpperCase(),'Mensagem de teste 0']))[0].sent,false)
  await identity(db,'authenticated',owner)
  assert.equal((await read(db,'select id from public.contact_messages')).length,5)
  await identity(db,'authenticated',user)
  assert.deepEqual(await read(db,'select id from public.contact_messages'),[])
})
test('Carga inicial deixa o banco igual ao conteúdo publicado',async t=>{
  const db=await setup();t.after(()=>db.close())
  await db.exec(await readFile(new URL('../supabase/carga/conteudo-publicado.sql',import.meta.url),'utf8'))
  const expected=JSON.parse(await readFile(new URL('../src/lib/initial.json',import.meta.url),'utf8')).map(({updated_at,...entry})=>entry)
  const byId=(a,b)=>a.id.localeCompare(b.id)
  const saved=await read(db,'select id,kind,slug,title,summary,body,group_name,tags,status,visibility,featured,links,position from public.entries where id<>all($1::uuid[])',[[privateEntry,publicEntry]])
  assert.deepEqual(saved.sort(byId),expected.sort(byId))
})
