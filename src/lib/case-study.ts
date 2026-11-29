export function caseSections(body:string) {
  const sections: {title:string; text:string}[]=[]
  for (const [index,part] of body.split(/^## /m).entries()) {
    if (index===0) {
      if (part.trim()) sections.push({title:'Sobre o projeto',text:part.trim()})
      continue
    }
    const newline=part.indexOf('\n')
    if (newline===-1) continue
    const title=part.slice(0,newline).trim()
    const text=part.slice(newline+1).trim()
    if (title&&text) sections.push({title,text})
  }
  return sections
}
