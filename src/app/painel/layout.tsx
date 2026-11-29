import { PanelShell } from '@/components/panel-shell'
import { requireAccess } from '@/lib/access'
import type { Entry } from '@/lib/model'
export const metadata={title:'Painel Gusta Labs',robots:{index:false,follow:false}}
export default async function Layout({children}:{children:React.ReactNode}){
  const access=await requireAccess()
  const {data,error}=await access.db.from('entries').select('id,kind,title,summary,group_name,tags').order('title')
  if(error)throw new Error('Falha ao carregar o painel.')
  return <PanelShell entries={data as Entry[]} editor={access.editor} owner={access.owner} identity={access.profile.display_name||access.profile.email}>{children}</PanelShell>
}
