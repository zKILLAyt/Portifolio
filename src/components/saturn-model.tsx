'use client'
import { useEffect,useRef,useState } from 'react'
import {
  AmbientLight,CanvasTexture,DirectionalLight,DoubleSide,Group,Mesh,MeshStandardMaterial,
  PerspectiveCamera,RingGeometry,Scene,SphereGeometry,SRGBColorSpace,WebGLRenderer,
} from 'three'

function surface(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=256
  const context=canvas.getContext('2d')!
  const data=context.createImageData(canvas.width,canvas.height)
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    const latitude=y/canvas.height, longitude=x/canvas.width*Math.PI*2
    const wave=latitude+.008*Math.sin(longitude*5+y*.12)+.004*Math.sin(longitude*13-y*.18)
    const shade=.53+.18*Math.sin(wave*93)+.12*Math.sin(wave*213)+.14*Math.sin(wave*36)
    const index=(y*canvas.width+x)*4
    data.data.set([136+shade*112,94+shade*123,62+shade*114,255],index)
  }
  context.putImageData(data,0,0)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  return texture
}
function rings(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const context=canvas.getContext('2d')!
  const pixels=context.createImageData(512,512)
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const radius=Math.hypot(x-255.5,y-255.5)/255.5
    if(radius<.52||radius>1)continue
    const band=.65+.13*Math.sin(radius*244)+.105*Math.sin(radius*519)+.07*Math.sin(radius*108)
    const alpha=radius>.79&&radius<.82?.17:.95
    pixels.data.set([158+band*86,112+band*99,81+band*98,255*band*alpha],(y*512+x)*4)
  }
  context.putImageData(pixels,0,0)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  return texture
}

export default function SaturnModel({onFallback}:{onFallback:()=>void}){
  const host=useRef<HTMLDivElement>(null)
  const render=useRef<(rotation:number,tilt:number)=>void>(()=>{})
  const drag=useRef<{x:number;y:number}|null>(null)
  const latest=useRef({rotation:0,tilt:24})
  const [rotation,setRotation]=useState(0)
  const [tilt,setTilt]=useState(24)
  useEffect(()=>{
    const container=host.current
    if(!container)return
    let renderer:WebGLRenderer
    try { renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'}) }
    catch {onFallback();return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
    container.append(renderer.domElement)
    renderer.domElement.setAttribute('role','img')
    renderer.domElement.setAttribute('aria-label','Modelo tridimensional de Saturno')
    renderer.domElement.addEventListener('webglcontextlost',onFallback)
    const scene=new Scene(), camera=new PerspectiveCamera(37,1,.1,30), group=new Group()
    scene.add(group,new AmbientLight(0xc6dfdb,.66))
    const light=new DirectionalLight(0xffecdb,2.25)
    light.position.set(-3,3,4);scene.add(light)
    const color=surface(), ringMap=rings()
    const sphere=new SphereGeometry(1,48,36)
    const sphereMaterial=new MeshStandardMaterial({map:color,roughness:1})
    const planet=new Mesh(sphere,sphereMaterial)
    const disk=new RingGeometry(1.29,2.48,96)
    const xy=disk.getAttribute('position'), uv=disk.getAttribute('uv')
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+xy.getX(i)/4.96,.5+xy.getY(i)/4.96)
    const ringMaterial=new MeshStandardMaterial({map:ringMap,side:DoubleSide,transparent:true,alphaTest:.04,roughness:1})
    const ring=new Mesh(disk,ringMaterial)
    ring.rotation.x=-Math.PI/2
    group.add(planet,ring)
    let sized=false
    render.current=(spin,inclination)=>{
      if(!sized)return
      camera.position.z=Math.max(6.1+Math.max(0,Math.abs(inclination)-30)*.033,7.3/camera.aspect)
      camera.updateProjectionMatrix()
      group.rotation.set(inclination*Math.PI/180,.26,-.47)
      planet.rotation.y=spin*Math.PI/180
      renderer.render(scene,camera)
    }
    const update=()=>{
      const width=container.clientWidth, height=container.clientHeight
      if(!width||!height)return
      sized=true
      camera.aspect=width/height
      renderer.setSize(width,height,false)
      render.current(latest.current.rotation,latest.current.tilt)
    }
    const observer=new ResizeObserver(update)
    observer.observe(container);update()
    return ()=>{
      observer.disconnect();render.current=()=>{}
      renderer.domElement.removeEventListener('webglcontextlost',onFallback)
      renderer.domElement.remove()
      sphere.dispose();disk.dispose();sphereMaterial.dispose();ringMaterial.dispose();color.dispose();ringMap.dispose()
      renderer.dispose()
    }
  },[onFallback])
  useEffect(()=>{latest.current={rotation,tilt};render.current(rotation,tilt)},[rotation,tilt])
  return <div className="saturn-model"><div className="model-canvas" ref={host} onPointerDown={event=>{
    if(!event.isPrimary||event.button!==0)return
    drag.current={x:event.clientX,y:event.clientY}
    event.currentTarget.setPointerCapture(event.pointerId)
  }} onPointerMove={event=>{
    const previous=drag.current
    if(!previous||!event.currentTarget.hasPointerCapture(event.pointerId))return
    const deltaX=event.clientX-previous.x, deltaY=event.clientY-previous.y
    drag.current={x:event.clientX,y:event.clientY}
    setRotation(value=>((value+Math.round(deltaX))%360+360)%360)
    setTilt(value=>Math.max(-65,Math.min(65,value+Math.round(deltaY))))
  }} onLostPointerCapture={()=>{drag.current=null}}/><p className="model-hint">Arraste o modelo ou use os controles.</p><div className="model-controls">
    <label>Rotação<input type="range" min={0} max={360} value={rotation} onChange={event=>setRotation(event.target.valueAsNumber)}/></label>
    <label>Inclinação<input type="range" min={-65} max={65} value={tilt} onChange={event=>setTilt(event.target.valueAsNumber)}/></label>
  </div></div>
}
