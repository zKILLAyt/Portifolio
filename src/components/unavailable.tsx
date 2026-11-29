import Link from 'next/link'

export function Unavailable() {
  return <>
    <h1>Página indisponível</h1>
    <p>O endereço solicitado não está disponível.</p>
    <Link className="button secondary" href="/">Voltar ao início</Link>
  </>
}
