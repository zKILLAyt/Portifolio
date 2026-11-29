import { AuthForm } from '@/components/auth-form'
import { authEmailAvailable } from '@/lib/supabase'
import Link from 'next/link'
export const metadata={title:'Recuperação de senha'}
export default function Page(){return <><h1>Recuperar senha</h1>{authEmailAvailable?<><p>Solicite um link para o e-mail da sua conta.</p><AuthForm mode="recuperar"/></>:<p>Recuperação por e-mail indisponível neste ambiente.</p>}<Link className="text-link below" href="/estacao">Voltar ao login</Link></>}
