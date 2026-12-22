import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const enabled = process.env.PORTFOLIO_VISUAL === '1'
const output = process.env.PORTFOLIO_VISUAL_OUTPUT || 'test-results/saturno-visual'
const entries = JSON.parse(readFileSync(new URL('../../src/lib/initial.json',import.meta.url),'utf8'))
const projects = entries.filter(entry=>entry.kind==='projeto')
const publicRoutes = [
  ['inicio','/'],['sobre','/sobre'],['projetos','/projetos'],['experiencia','/experiencia'],
  ['curriculo','/curriculo'],['stack','/stack'],['laboratorio','/laboratorio'],['contato','/contato'],
  ...projects.map(entry=>[entry.slug,'/projetos/'+entry.slug]),
  ...entries.filter(entry=>entry.kind==='ferramenta').map(entry=>[entry.slug,'/laboratorio/'+entry.slug]),
]
const stations = [['entrar','/estacao'],['recuperar','/estacao/recuperar'],['confirmar','/estacao/confirmar?type=recovery&token_hash=token-visual-local-sem-valor-000000000000']]
const panels = [
  ['acervo','/painel'],['preferencias','/painel/conta'],['usuarios','/painel/usuarios'],['atividade','/painel/atividade'],
  ['novo','/painel/conteudo/novo'],['editar-projeto','/painel/conteudo/'+projects[0].id],
  ['editar-ferramenta','/painel/conteudo/'+entries.find(entry=>entry.slug==='base64').id],
  ['gerenciar-curriculo','/painel/conteudo/'+entries.find(entry=>entry.slug==='curriculo').id],
  ['novo-recurso','/painel/conteudo/novo?tipo=labs'],
  ['senha','/estacao/senha'],
]

async function capture(page,size,section,name,fullPage=false) {
  await page.evaluate(()=>document.fonts.ready)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),name).toBe(size.width)
  await page.screenshot({path:join(output,`${size.width}x${size.height}`,section,name+'.png'),animations:'disabled',caret:'initial',fullPage})
}
async function visit(page,path) {
  const response=await page.goto(path)
  expect(response.status(),path).toBe(200)
  await expect(page.getByRole('heading',{level:1})).toBeVisible()
}
async function signIn(page,name) {
  await visit(page,'/estacao')
  await page.getByLabel('E-mail').fill(name+'@example.test')
  await page.getByLabel('Senha',{exact:true}).fill('Saturno-visual-local-000')
  await page.getByRole('button',{name:'Entrar',exact:true}).click()
  const destination={owner:'/painel',unlisted:'/estacao/conta',mfa:'/estacao/mfa'}[name]
  await expect(page).toHaveURL(new RegExp(destination+'$'))
}
async function accessibility(page) {
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()
  expect(results.violations.map(issue=>({id:issue.id,nodes:issue.nodes.map(node=>node.target)})),page.url()).toEqual([])
}
test.skip(!enabled,'Execute com PORTFOLIO_VISUAL=1 para iniciar o ambiente isolado.')

for(const [width,height] of [[1920,1080],[1440,900],[768,1024],[390,844]]) {
  const size={width,height}
  test.describe(`${width} × ${height}`,()=>{
    test.use({viewport:size})
    test('Portfólio, projeto expandido e Saturno 3D',async({page})=>{
      test.setTimeout(180_000)
      await page.route('https://challenges.cloudflare.com/**',route=>route.fulfill({
        contentType:'application/javascript',
        body:`window.turnstile={render(host){host.innerHTML='<p class="notice">Verificação do formulário · simulação local</p>';return 'fixture';},remove(){},reset(){}};`,
      }))
      for(const [name,path] of publicRoutes) {
        await visit(page,path)
        const expected=new URL(path,'https://gustavogomes.dev.br').href
        await expect(page.locator('link[rel=canonical]')).toHaveJSProperty('href',expected)
        await expect.poll(async()=>{
          const value=await page.locator('meta[property="og:url"]').getAttribute('content')
          return value ? new URL(value).href : null
        }).toBe(expected)
        if(name==='cybersecurity')expect(await page.getByRole('heading',{level:1}).evaluate(heading=>{
          const text=document.createRange()
          text.selectNodeContents(heading)
          return text.getClientRects().length
        })).toBe(1)
        await capture(page,size,'portfolio',name)
      }
      const missing=await page.goto('/projetos/saturno-conteudo-inexistente')
      expect(missing.status()).toBe(404)
      await expect(page.locator('main#conteudo')).toHaveCount(1)
      await capture(page,size,'portfolio','pagina-indisponivel')
      await visit(page,'/')
      if(width<=780){
        await page.getByRole('button',{name:'Abrir menu'}).click()
        await capture(page,size,'portfolio','menu')
        await page.keyboard.press('Escape')
      }
      await page.getByRole('button',{name:'Explorar em 3D'}).click()
      const model=page.getByRole('img',{name:'Modelo tridimensional de Saturno'})
      await expect(model).toBeVisible()
      await capture(page,size,'portfolio','saturno-3d')
      if(width===390)await expect(page.getByRole('button',{name:'Voltar à ilustração'})).toBeInViewport({ratio:1})
      const canvas=await model.boundingBox()
      expect(canvas).not.toBeNull()
      await page.mouse.move(canvas.x+canvas.width/2,canvas.y+canvas.height/2)
      await page.mouse.down()
      await page.mouse.move(canvas.x+canvas.width/2+24,canvas.y+canvas.height/2,{steps:4})
      await page.mouse.up()
      await expect(page.getByRole('slider',{name:'Rotação'})).toHaveValue('24')
      await visit(page,'/projetos')
      const preview=page.locator('.project-preview').first()
      await preview.locator('summary').click()
      await expect(preview.locator('.project-preview-content')).toBeVisible()
      await preview.scrollIntoViewIfNeeded()
      await capture(page,size,'portfolio','projeto-expandido')
      if(width===390||width===1440){
        await visit(page,'/')
        await capture(page,size,'complementos','inicio-pagina-inteira',true)
        await visit(page,'/sobre')
        await capture(page,size,'complementos','sobre-pagina-inteira',true)
        await visit(page,'/stack')
        await capture(page,size,'complementos','stack-pagina-inteira',true)
        await visit(page,'/curriculo')
        await capture(page,size,'complementos','curriculo-pagina-inteira',true)
        if(width===1440)await page.pdf({path:join(output,'curriculo-impressao.pdf'),format:'A4',margin:{top:'14mm',bottom:'14mm',left:'16mm',right:'16mm'}})
      }
    })
    test('Estação e painel com sessão isolada',async({browser,page})=>{
      test.setTimeout(180_000)
      for(const [name,path] of stations){await visit(page,path);await capture(page,size,'gusta-labs',name)}
      await signIn(page,'owner')
      for(const [name,path] of panels){
        await visit(page,path)
        if(name==='novo-recurso'){
          await expect(page.getByRole('combobox',{name:'Tipo',exact:true})).toHaveValue('ferramenta')
          await expect(page.getByRole('combobox',{name:'Visibilidade'})).toHaveValue('privado')
          const categories=await page.locator('#categories option').evaluateAll(options=>options.map(option=>option.value))
          expect(categories).toEqual(expect.arrayContaining(['Projetos pessoais','Automações','Aplicações web','Executáveis','Documentações','Ideias futuras']))
        }
        await capture(page,size,'gusta-labs',name)
        if(width===390&&['acervo','editar-projeto'].includes(name))await capture(page,size,'complementos',name+'-pagina-inteira',true)
      }
      await visit(page,'/painel')
      if(width===390){
        await page.getByRole('button',{name:'Expandir menu'}).click()
        await capture(page,size,'gusta-labs','menu-expandido')
        await page.getByRole('button',{name:'Recolher menu'}).click()
      }
      await page.getByRole('button',{name:'Ferramentas',exact:true}).click()
      await expect(page.getByRole('status')).toHaveText('2 registros')
      await page.getByRole('button',{name:'Grade',exact:true}).click()
      await expect(page.locator('.library.grade > li')).toHaveCount(2)
      await page.locator('.library-section').scrollIntoViewIfNeeded()
      await capture(page,size,'gusta-labs','biblioteca-ferramentas')
      await page.keyboard.press('Control+k')
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.getByRole('searchbox',{name:'Buscar no painel'}).fill('PetCare')
      await expect(page.getByRole('link',{name:/PetCare/}).last()).toBeVisible()
      await capture(page,size,'gusta-labs','busca-global')
      if(width===390||width===1440)await accessibility(page)
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()
      if(width===390||width===1440)await accessibility(page)
      for(const [name,view] of [['unlisted','conta-sem-acesso'],['mfa','mfa']]){
        const state=await browser.newPage({viewport:size,baseURL:new URL(page.url()).origin})
        try {await signIn(state,name);await capture(state,size,'gusta-labs',view)}
        finally {await state.close()}
      }
    })
  })
}

test('Formulário do painel mantém os valores enviados',async({page})=>{
  await signIn(page,'owner')
  await visit(page,'/painel/conteudo/'+projects[0].id)
  const title=page.getByLabel('Título',{exact:true}), visibility=page.getByRole('combobox',{name:'Visibilidade'})
  const save=page.getByRole('button',{name:'Salvar conteúdo'}), feedback=page.locator('main').getByRole('status')
  await expect(visibility).toHaveValue('publico')
  await visibility.selectOption('privado')
  await title.fill('Título editado')
  await save.click()
  await expect(feedback).toHaveText('Conteúdo salvo.')
  await expect(visibility).toHaveValue('privado')
  await expect(title).toHaveValue('Título editado')
  await title.fill('   ')
  await page.getByRole('textbox',{name:'Resumo'}).fill('Texto que não pode se perder')
  await save.click()
  await expect(feedback).toContainText('Revise os campos')
  await expect(page.getByRole('textbox',{name:'Resumo'})).toHaveValue('Texto que não pode se perder')
  await expect(visibility).toHaveValue('privado')
})

test('Domínio de publicação e prévia social',async({request})=>{
  const sitemap=await request.get('/sitemap.xml')
  const xml=await sitemap.text()
  for(const [,path] of publicRoutes)expect(xml).toContain('<loc>'+new URL(path,'https://gustavogomes.dev.br').href+'</loc>')
  expect(xml).not.toMatch(/127\.0\.0\.1|\/painel|\/estacao/)
  const robots=await request.get('/robots.txt')
  expect(await robots.text()).toContain('Sitemap: https://gustavogomes.dev.br/sitemap.xml')
  const image=await request.get('/saturno-og.png')
  expect(image.headers()['content-type']).toContain('image/png')
})

test('Transição de rota compartilha a arte do projeto em Chromium',async({page})=>{
  await page.addInitScript(()=>{
    window.saturnoTransitions=[]
    const native=document.startViewTransition?.bind(document)
    if(!native)return
    document.startViewTransition=(options)=>{
      const transition=native(options)
      transition.ready.then(()=>{
        const animations=document.getAnimations()
        window.saturnoTransitions.push(...animations.map(animation=>animation.effect?.pseudoElement||''))
      }).catch(()=>{})
      return transition
    }
  })
  await visit(page,'/projetos')
  await page.getByRole('link',{name:/PetCare/}).first().click()
  await expect(page.getByRole('heading',{name:'PetCare'})).toBeVisible()
  await expect.poll(()=>page.evaluate(()=>window.saturnoTransitions.join(' '))).toContain('project-petcare')
})
