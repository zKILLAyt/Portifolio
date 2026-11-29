'use client'
export default function ErrorPage({reset}:{reset:()=>void}){
  return <main id="conteudo" tabIndex={-1} className="frame page unavailable-page">
    <h1>Conteúdo indisponível</h1><p>Ocorreu um erro ao carregar esta página.</p>
    <button className="button secondary" onClick={reset}>Tentar novamente</button>
  </main>
}
