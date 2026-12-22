'use client'
import { startTransition,useActionState,useState,type FormEvent } from 'react'
import { kinds,labCategories,linkLabels,statuses,type Entry,type Kind } from '@/lib/model'
import { saveEntry,deleteEntry,uploadFile,removeFile,savePreferences,invite,changeRole,changeGrant,type Result } from '@/lib/dashboard-actions'
function Feedback({state}:{state:Result|null}){return state?<p className="notice" role="status">{state.message}</p>:null}
// O React reinicia o formulário após a ação e devolve as listas ao valor inicial da página.
// O envio manual mantém na tela o que foi salvo e o que foi digitado quando há erro.
const keepValues=(action:(form:FormData)=>void)=>(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  const form=new FormData(event.currentTarget)
  startTransition(()=>action(form))
}
export function Editor({entry,categories,technologies,defaultKind='projeto'}:{entry?:Entry,categories:string[],technologies:string[],defaultKind?:Kind}){
  const [state,action,pending]=useActionState(saveEntry.bind(null,entry?.id||null),null)
  const [kind,setKind]=useState(entry?.kind||defaultKind)
  const lab=kind==='ferramenta'
  const resume=entry?.kind==='site'&&entry.slug==='curriculo'
  return <form action={action} onSubmit={keepValues(action)} className="form panel">
    {resume&&<p className="hint">A visibilidade deste registro controla a página do currículo e o acesso ao PDF. A versão online usa os registros públicos de experiência, formação e certificações.</p>}
    <div className="form-grid"><label>Tipo<select name="kind" value={kind} onChange={event=>setKind(event.target.value as Kind)}>{Object.entries(kinds).map(([key,label])=><option key={key} value={key}>{key==='ferramenta'?'Ferramentas e recursos do Gusta Labs':label}</option>)}</select></label>
      <label>Identificador na URL<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={90} defaultValue={entry?.slug}/></label></div>
    <label>Título<input name="title" required maxLength={120} defaultValue={entry?.title}/></label>
    <label>Resumo<textarea name="summary" rows={2} maxLength={400} defaultValue={entry?.summary}/></label>
    <label>Descrição ou informação principal<textarea name="body" rows={6} maxLength={12000} defaultValue={entry?.body} aria-describedby={kind==='projeto'?'case-hint':undefined}/></label>
    {kind==='projeto'&&<p className="hint" id="case-hint">No estudo de caso, comece cada seção em uma nova linha com “## ” seguido de um título, como “## Contexto”.</p>}
    <div className="form-grid"><label>{lab?'Categoria do Gusta Labs':'Categoria, grupo ou período'}<input name="group_name" list="categories" maxLength={100} defaultValue={entry?.group_name}/>
      <datalist id="categories">{(lab?[...new Set([...labCategories,...categories])]:categories).map(name=><option key={name} value={name}/>)}</datalist></label>
      <label>Tecnologias ou competências (separadas por vírgulas)<input name="tags" defaultValue={entry?.tags.join(', ')}/></label></div>
    {technologies.length>0&&<p className="hint">Tecnologias cadastradas: {technologies.join(', ')}</p>}
    <div className="form-grid"><label>Status<select name="status" defaultValue={entry?.status||'em-desenvolvimento'}>{Object.entries(statuses).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Visibilidade<select name="visibility" defaultValue={entry?.visibility||'privado'}><option value="privado">Privado</option><option value="publico">Público</option></select></label>
      <label>Ordem<input name="position" type="number" min={0} max={10000} defaultValue={entry?.position||0} required/></label></div>
    <label className="check"><input name="featured" type="checkbox" defaultChecked={entry?.featured}/> Mostrar em destaque</label>
    {lab&&<p className="hint">Recursos públicos aparecem na vitrine do Gusta Labs. Para divulgar anexos, autorize cada arquivo após salvar o registro.</p>}
    <details open={Object.keys(entry?.links||{}).length>0}><summary>Links externos</summary><div className="form-grid">
      {Object.entries(linkLabels).map(([key,label])=><label key={key}>{label}<input name={key} type="url" maxLength={1000} defaultValue={entry?.links[key]}/></label>)}
    </div></details>
    <Feedback state={state}/><button className="button main-button" disabled={pending}>{pending?'Salvando…':'Salvar conteúdo'}</button>
  </form>
}
export function DeleteForm({id,file=false}:{id:string,file?:boolean}){
  const [state,action,pending]=useActionState((file?removeFile:deleteEntry).bind(null,id),null)
  return <details className="danger"><summary>{file?'Remover arquivo':'Excluir conteúdo'}</summary><form action={action} className="form">
    <label className="check"><input name="confirm" value="sim" type="checkbox" required/> Confirmo a {file?'remoção do arquivo':'exclusão deste conteúdo'}</label>
    <Feedback state={state}/><button className="button danger-button" disabled={pending}>{pending?'Removendo…':'Confirmar exclusão'}</button>
  </form></details>
}
export function Upload({id,resume=false}:{id:string,resume?:boolean}){
  const [state,action,pending]=useActionState(uploadFile.bind(null,id),null)
  return <form className="form" action={action}>
    <label>{resume?'Currículo em PDF':'Arquivo'} (até 3,5 MiB)<input type="file" name="file" accept={resume?'.pdf':'.png,.jpg,.jpeg,.webp,.pdf,.zip'} required/></label>
    <label className="check"><input type="checkbox" name="public"/> {resume?'Usar como PDF do currículo quando o registro estiver público':'Disponibilizar quando o conteúdo estiver público'}</label>
    {resume&&<p className="hint">Um novo PDF marcado para publicação substitui o anterior na página. As versões anteriores ficam no acervo privado.</p>}
    <Feedback state={state}/><button className="button secondary" disabled={pending}>{pending?'Enviando…':'Enviar arquivo'}</button>
  </form>
}
export function Preferences({name,mode}:{name:string,mode:string}){
  const [state,action,pending]=useActionState(savePreferences,null)
  return <form action={action} onSubmit={keepValues(action)} className="form"><label>Nome de exibição<input name="display_name" defaultValue={name} required maxLength={120}/></label>
    <label>Visualização padrão<select name="view_mode" defaultValue={mode}><option value="lista">Lista</option><option value="grade">Grade</option></select></label>
    <Feedback state={state}/><button className="button main-button" disabled={pending}>Salvar preferências</button></form>
}
export function Invite(){
  const [state,action,pending]=useActionState(invite,null)
  return <form action={action} className="form"><label>E-mail<input name="email" type="email" required maxLength={254}/></label>
    <label>Nível de acesso<select name="role"><option>USER</option><option>ADMIN</option></select></label>
    <Feedback state={state}/><button className="button main-button" disabled={pending}>Convidar usuário</button></form>
}
export function Role({id,role}:{id:string,role:string}){
  const [state,action,pending]=useActionState(changeRole,null)
  return <form action={action} onSubmit={keepValues(action)} className="form"><input name="target_user" type="hidden" value={id}/>
    <label>Nível de acesso<select name="new_role" defaultValue={role}><option>USER</option><option>ADMIN</option></select></label>
    <Feedback state={state}/><button className="button secondary" disabled={pending}>Salvar acesso</button></form>
}
export function Grant({users,entries,active}:{users:{id:string;email:string}[],entries:{id:string;title:string}[],active?:{user_id:string;entry_id:string}}){
  const [state,action,pending]=useActionState(changeGrant,null)
  return <form action={action} className="form"><input name="mode" type="hidden" value={active?'revogar':'liberar'}/>
    {active?<><input name="user_id" type="hidden" value={active.user_id}/><input name="entry_id" type="hidden" value={active.entry_id}/></>:
      <><label>Usuário<select name="user_id" required><option value="">Selecionar</option>{users.map(user=><option key={user.id} value={user.id}>{user.email}</option>)}</select></label>
      <label>Conteúdo<select name="entry_id" required><option value="">Selecionar</option>{entries.map(entry=><option key={entry.id} value={entry.id}>{entry.title}</option>)}</select></label></>}
    <Feedback state={state}/><button className="button secondary" disabled={pending}>{active?'Revogar acesso':'Conceder acesso'}</button></form>
}

