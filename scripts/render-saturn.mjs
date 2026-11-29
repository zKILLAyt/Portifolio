import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')
const width = 1000, height = 760
const rgba = Buffer.alloc(width * height * 4)
const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0)
const norm = a => a.map(n=>n/Math.hypot(...a))
const axis = norm([.49,.86,.30]), light = norm([-.53,.46,.79])
const tau = 2 * Math.PI
const noise = (x,y) => {
  const v = Math.sin(x*12.9898+y*78.233)*43758.5453
  return v-Math.floor(v)
}
const clamp = (n,min=0,max=1)=>Math.max(min,Math.min(max,n))
for(let j=0;j<height;j++) for(let i=0;i<width;i++){
  const x=(i-width*.50)/189, y=(height*.52-j)/189
  const d2=x*x+y*y, index=(j*width+i)*4
  const z=-(axis[0]*x+axis[1]*y)/axis[2]
  const r=Math.hypot(x,y,z)
  const sphere=d2<=1, front=sphere?Math.sqrt(1-d2):-Infinity
  if(r>1.27 && r<2.48 && z>front){
    const p=[x,y,z]
    const stripes=.63+.15*Math.sin(r*168)+.095*Math.sin(r*395)+.10*Math.sin(r*42)
    const gap=(r>1.97 && r<2.035) ? .16 : 1
    const projected=dot(p,light)
    const shadow=projected<0 && r*r-projected*projected<1 ? .26 : 1
    const brightness=stripes*shadow*(.84+noise(i,j)*.16)
    rgba[index]=224*brightness+39
    rgba[index+1]=186*brightness+33
    rgba[index+2]=145*brightness+26
    rgba[index+3]=255*gap*clamp((r-1.27)*24)*clamp((2.48-r)*32)*clamp(.39+stripes*.56)
  } else if(sphere) {
    const p=[x,y,front], lat=dot(p,axis)
    const longitude=Math.atan2(x,front)
    const wave=lat+.018*Math.sin(longitude*6+lat*12)+.009*Math.sin(longitude*19-lat*9)
    const bands=.54+.17*Math.sin(wave*48)+.075*Math.sin(wave*113)+.064*Math.sin(wave*223)+.12*Math.sin(wave*18)
    const diffuse=Math.pow(clamp(dot(p,light)),.86)
    const grazing=Math.pow(1-front,3.2)*diffuse
    const t=-lat/dot(light,axis)
    const crossing=Math.hypot(...p.map((n,k)=>n+t*light[k]))
    const shadow=t>0 && crossing>1.29 && crossing<2.41 ? .66+.08*Math.sin(crossing*190) : 1
    const warmth=clamp(.22+bands*.78)
    const lit=(.047+diffuse*.96)*shadow
    const grain=(noise(i+tau,j)-.5)*5
    rgba[index]=clamp((177+94*warmth)*lit+grazing*20+grain,0,255)
    rgba[index+1]=clamp((146+77*warmth)*lit+grazing*26+grain,0,255)
    rgba[index+2]=clamp((107+64*warmth)*lit+grazing*28+grain,0,255)
    rgba[index+3]=255*clamp((1-Math.sqrt(d2))*170)
  }
}
await mkdir('public',{recursive:true})
const render = sharp(rgba,{raw:{width,height,channels:4}})
await render.clone().webp({quality:86}).toFile('public/saturno.webp')
const planet = await render.clone().resize(705).png().toBuffer()
const type = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect x="44" y="44" width="1112" height="542" fill="none" stroke="#5b5a48"/>
  <path d="M78 239H156" stroke="#edb68c" stroke-width="3"/>
  <g font-family="Arial, sans-serif">
    <text x="81" y="214" fill="#bcb9a9" font-size="20" letter-spacing="4">SATURNO</text>
    <text x="78" y="321" fill="#f4efe3" font-size="67" font-weight="bold">Gustavo Gomes</text>
    <text x="81" y="374" fill="#edb68c" font-size="28">Dados, Automação e</text>
    <text x="81" y="409" fill="#edb68c" font-size="28">Desenvolvimento de Software</text>
    <text x="81" y="529" fill="#bcb9a9" font-size="21">gustavogomes.dev.br</text>
  </g>
</svg>`)
await sharp({create:{width:1200,height:630,channels:4,background:'#181a16'}})
  .composite([{input:planet,left:490,top:47},{input:type}]).png().toFile('public/saturno-og.png')
await Promise.all([
  sharp('public/saturno-icon.svg',{density:288}).resize(192,192).png().toFile('public/saturno-icon-192.png'),
  sharp('public/saturno-icon.svg',{density:288}).resize(180,180).flatten({background:'#181a16'}).png().toFile('public/saturno-apple.png'),
])
