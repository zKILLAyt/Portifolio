import { createRequire } from 'node:module'
import { readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')
const root = process.argv[2] || 'test-results/saturno-visual'
const sizes = ['1920x1080','1440x900','768x1024','390x844']
const sections = {'portfolio':'Portfólio','gusta-labs':'Gusta Labs','complementos':'Páginas completas'}
const heading = ['# Capturas do Ecossistema Saturno','','Capturas em Chromium. A sessão administrativa e o widget de contato usam a simulação local.','','## Visão geral','']
const index = []

for (const size of sizes) {
  index.push(`## ${size.replace('x',' × ')}`,'')
  for (const [folder,title] of Object.entries(sections)) {
    const directory = join(root,size,folder)
    const files = await readdir(directory).catch(error=>error.code==='ENOENT'?[]:Promise.reject(error))
    const screenshots = files.filter(file=>file.endsWith('.png')).sort()
    if (!screenshots.length) continue
    const board = `${size}-${folder}.jpg`
    const columns = 4
    const gutter = 12
    const columnWidth = 285
    const imageHeight = size==='390x844' ? 380 : size==='768x1024' ? 310 : 190
    const rowHeight = imageHeight + 36
    const composite = []
    for (const [position,filename] of screenshots.entries()) {
      const label = filename.replace(/\.png$/,'').replaceAll('-',' ')
      const x = gutter + (columnWidth + gutter) * (position % columns)
      const y = gutter + rowHeight * Math.floor(position / columns)
      const data = await sharp(join(directory,filename))
        .resize({width:columnWidth,height:imageHeight,fit:'inside'}).png().toBuffer()
      composite.push({input:data,left:x,top:y+26})
      composite.push({input:Buffer.from(`<svg width="${columnWidth}" height="25"><text x="1" y="18" font-family="Arial,sans-serif" font-size="14" fill="#f4efe3">${label}</text></svg>`),left:x,top:y})
    }
    await sharp({create:{width:gutter+(columnWidth+gutter)*columns,height:gutter+rowHeight*Math.ceil(screenshots.length/columns),channels:3,background:'#21231d'}})
      .composite(composite).jpeg({quality:87}).toFile(join(root,board))
    heading.push(`- [${size.replace('x',' × ')} · ${title}](${board})`)
    index.push(`### ${title}`,'',...screenshots.map(file=>`- [${file.replace(/\.png$/,'').replaceAll('-',' ')}](${size}/${folder}/${file})`),'')
  }
}
await writeFile(join(root,'Capturas.md'),[...heading,'',...index].join('\n'))
