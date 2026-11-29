'use client'
import { useCallback,useRef,useState } from 'react'
import type { PointerEvent } from 'react'
import dynamic from 'next/dynamic'
const SaturnModel=dynamic(()=>import('./saturn-model'),{
  ssr:false,loading:()=> <div className="model-loading" role="status">Carregando Saturno 3D…</div>,
})
export function Saturn() {
  const scene=useRef<HTMLDivElement>(null)
  const [paused,setPaused]=useState(false)
  const [threeD,setThreeD]=useState(false)
  const [unavailable,setUnavailable]=useState(false)
  const fallback=useCallback(()=>{setUnavailable(true);setThreeD(false)},[])
  function reset() {
    scene.current?.style.setProperty('--rx','0deg')
    scene.current?.style.setProperty('--ry','0deg')
  }
  function point(event:PointerEvent<HTMLDivElement>) {
    if(paused || event.pointerType!=='mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect=event.currentTarget.getBoundingClientRect()
    scene.current?.style.setProperty('--rx',(-8*((event.clientY-rect.top)/rect.height-.5))+'deg')
    scene.current?.style.setProperty('--ry',(10*((event.clientX-rect.left)/rect.width-.5))+'deg')
  }
  return <div className="planet-stage" onPointerMove={point} onPointerLeave={reset} data-paused={paused} data-model={threeD}>
    {threeD?<SaturnModel onFallback={fallback}/>:<div className="planet-scene" ref={scene}>
      <div className="orbit orbit-outer" aria-hidden="true"><i/></div><div className="orbit orbit-inner" aria-hidden="true"/>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="planet-image" src="/saturno.webp" width="1000" height="760" fetchPriority="high" alt="Ilustração de Saturno com anéis em tons de cobre"/>
    </div>}
    <div className="planet-actions">
      {!unavailable&&<button type="button" className="planet-view" onClick={()=>{reset();setThreeD(!threeD)}}>{threeD?'Voltar à ilustração':'Explorar em 3D'}</button>}
      {!threeD&&<button type="button" className="planet-toggle" onClick={()=>{reset();setPaused(!paused)}}>{paused?'Retomar animação':'Pausar animação'}</button>}
      {unavailable&&<p className="notice" role="status">Modelo 3D indisponível neste navegador.</p>}
    </div>
  </div>
}
