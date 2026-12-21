import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test.beforeEach(async ({page})=>{
  if(process.env.PORTFOLIO_VISUAL==='1')await page.route('https://challenges.cloudflare.com/**',route=>route.abort())
})
test('Navegação, catálogo, busca e detalhes',async ({page},info)=>{
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading',{name:'Gustavo Gomes'})).toBeVisible()
  await expect(page.locator('.planet-image')).toHaveJSProperty('complete',true)
  if(process.env.PORTFOLIO_CAPTURE){
    await page.locator('.planet-image').evaluate(element=>Promise.all(element.getAnimations().map(animation=>animation.finished)))
    await page.screenshot({path:info.outputPath('home-desktop.png')})
  }
  await page.getByRole('button',{name:'Pausar animação'}).click()
  await expect(page.getByRole('button',{name:'Retomar animação'})).toBeVisible()
  await page.getByRole('link',{name:'Explorar projetos'}).click()
  await page.getByRole('searchbox',{name:'Buscar projetos'}).fill('estoque mysql')
  await expect(page.getByRole('status')).toHaveText('1 projeto')
  await page.getByRole('combobox',{name:'Categoria'}).selectOption('Front-end')
  await expect(page.getByRole('status')).toHaveText('0 projetos')
  await page.getByRole('combobox',{name:'Categoria'}).selectOption('Full Stack')
  await page.getByRole('link',{name:/Estoque Full Stack/}).click()
  await expect(page.getByRole('heading',{name:'Estoque Full Stack'})).toBeVisible()
  await expect(page.getByRole('link',{name:'Repositório'})).toHaveAttribute('href','https://github.com/zKILLAyt/estoque-api')
  expect(errors).toEqual([])
})
test('Mobile, teclado, movimento reduzido e sem overflow',async ({page},info)=>{
  await page.setViewportSize({width:320,height:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link',{name:'Pular para o conteúdo'})).toBeFocused()
  await expect(page.getByRole('button',{name:'Pausar animação'})).toBeHidden()
  await page.getByRole('button',{name:'Abrir menu'}).click()
  await expect(page.getByRole('navigation',{name:'Principal'})).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation',{name:'Principal'})).toBeHidden()
  if(process.env.PORTFOLIO_CAPTURE){
    await page.setViewportSize({width:390,height:844})
    await page.screenshot({path:info.outputPath('home-mobile.png')})
    await page.setViewportSize({width:320,height:900})
  }
  for(const path of ['/','/sobre','/projetos','/experiencia','/curriculo','/stack','/laboratorio','/contato','/estacao']){
    await page.goto(path)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
  }
})
test('Painel anônimo, metadados e rotas anteriores',async ({page,request})=>{
  await page.goto('/painel')
  await expect(page).toHaveURL(/\/estacao$/)
  const panel=await request.get('/painel',{maxRedirects:0})
  expect(panel.headers()['x-robots-tag']).toContain('noindex')
  await expect(page).toHaveTitle(/Estação de acesso/)
  await page.goto('/cybersecurity.html')
  await expect(page).toHaveURL(/\/projetos\/cybersecurity$/)
  const sitemap=await request.get('/sitemap.xml')
  expect(await sitemap.text()).toContain('/projetos/petcare')
  expect(await sitemap.text()).not.toContain('/painel')
  expect((await request.get('/arquivo/dddddddd-1111-4111-8111-111111111111')).status()).toBe(404)
})
test('Conteúdo indisponível retorna 404 mesmo para navegadores com streaming',async ({page,request})=>{
  for(const path of ['/projetos/saturno-conteudo-inexistente','/laboratorio/saturno-conteudo-inexistente']){
    const response=await page.goto(path)
    expect(response.status()).toBe(404)
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content',/noindex/)
    const responseWithoutJs=await request.get(path)
    expect(responseWithoutJs.status()).toBe(404)
  }
})
test('Login inválido e links incompletos não liberam rotas administrativas',async ({page,request})=>{
  await page.goto('/estacao')
  await page.getByLabel('E-mail').fill('saturno-homologacao-inexistente@example.test')
  await page.getByLabel('Senha',{exact:true}).fill('CredencialSinteticaDeTeste123')
  await page.getByRole('button',{name:'Entrar',exact:true}).click()
  await expect(page.getByRole('status')).toHaveText('E-mail ou senha inválidos.')
  await expect(page).toHaveURL(/\/estacao$/)
  await page.goto('/estacao/confirmar?type=invite')
  await expect(page.getByText('O link é inválido ou está incompleto.')).toBeVisible()
  for(const path of ['/painel/usuarios','/painel/atividade','/painel/conteudo/novo']){
    const response=await request.get(path,{maxRedirects:0})
    expect(response.status()).toBe(307)
    expect(response.headers().location).toBe('/estacao')
    expect(response.headers()['cache-control']).toContain('no-store')
  }
})
test('Ferramentas públicas processam texto no navegador',async ({page})=>{
  await page.goto('/laboratorio/base64')
  await page.getByLabel('Texto',{exact:true}).fill('Olá')
  await page.getByRole('button',{name:'Converter texto'}).click()
  await expect(page.getByLabel('Resultado')).toHaveValue('T2zDoQ==')
  await page.getByRole('combobox',{name:'Operação'}).selectOption('decode')
  await page.getByLabel('Texto',{exact:true}).fill('T2zDoQ==')
  await page.getByRole('button',{name:'Converter texto'}).click()
  await expect(page.getByLabel('Resultado')).toHaveValue('Olá')
  await page.goto('/laboratorio/sha256')
  await page.getByLabel('Texto',{exact:true}).fill('abc')
  await page.getByRole('button',{name:'Gerar hash'}).click()
  await expect(page.getByLabel('Resultado')).toHaveValue('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
})
test('Acessibilidade automatizada das rotas públicas',async ({page})=>{
  for(const path of ['/','/projetos','/projetos/petcare','/sobre','/experiencia','/curriculo','/stack','/laboratorio','/laboratorio/base64','/contato','/estacao','/estacao/recuperar']){
    await page.goto(path)
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    expect(violations.map(issue=>({id:issue.id,nodes:issue.nodes.map(node=>node.target)})),path).toEqual([])
  }
})

test('Currículo online, impressão e estudo de caso',async ({page})=>{
  await page.goto('/curriculo')
  await expect(page.getByRole('heading',{level:1,name:'Gustavo Gomes'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Assistente de Dados',exact:true})).toBeVisible()
  await expect(page.getByText(/Ago 2025 – Mar 2026/)).toBeVisible()
  await expect(page.getByRole('heading',{name:'Engenharia da Computação'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Trilha Dev Full Stack'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Desenvolvimento de Software',exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:'Imprimir currículo'})).toBeVisible()
  await page.emulateMedia({media:'print'})
  await expect(page.getByRole('navigation',{name:'Principal'})).toBeHidden()
  await expect(page.getByRole('button',{name:'Imprimir currículo'})).toBeHidden()
  await expect(page.getByRole('heading',{name:'Assistente de Dados',exact:true})).toBeVisible()
  await page.emulateMedia({media:'screen'})
  await page.goto('/projetos/petcare')
  await expect(page.getByRole('heading',{name:'Arquitetura'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Resultados documentados'})).toBeVisible()
  await expect(page.getByRole('link',{name:'Demonstração'})).toHaveAttribute('href','https://zkillayt.github.io/PetCare/')
  const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  expect(schema['@type']).toBe('CreativeWork')
  expect(schema.url).toBe('https://gustavogomes.dev.br/projetos/petcare')
  await page.goto('/projetos/ficha-rpg-semi-deuses')
  await expect(page.getByRole('heading',{name:'Ficha RPG Semi Deuses'})).toBeVisible()
  await expect(page.getByRole('link',{name:'Repositório'})).toHaveAttribute('href','https://github.com/zKILLAyt/Projetec-RPG---Semi-Deuses')
})

test('PDF publicado pode ser aberto ou baixado, e a versão anterior permanece privada',async ({page,request})=>{
  test.skip(process.env.PORTFOLIO_VISUAL!=='1','Usa PDFs sintéticos do ambiente de teste.')
  await page.goto('/curriculo')
  const download=await page.getByRole('link',{name:'Baixar currículo em PDF'}).getAttribute('href')
  const preview=await page.getByRole('link',{name:'Visualizar PDF'}).getAttribute('href')
  for(const [path,disposition] of [[download,'attachment'],[preview,'inline']]){
    const response=await request.get(path)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('application/pdf')
    expect(response.headers()['content-disposition']).toMatch(new RegExp('^'+disposition))
    expect(response.headers()['cache-control']).toContain('no-store')
    expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-')
  }
  expect((await request.get('/arquivo/c0c48df2-1111-4111-8111-111111111111')).status()).toBe(404)
})


test('Exploração 3D carrega sob demanda e preserva a ilustração como alternativa',async ({page})=>{
  await page.goto('/')
  await page.getByRole('button',{name:'Explorar em 3D'}).click()
  const model=page.getByRole('img',{name:'Modelo tridimensional de Saturno'})
  const fallback=page.getByText('Modelo 3D indisponível neste navegador.')
  await expect(process.env.PORTFOLIO_REQUIRE_WEBGL?model:model.or(fallback)).toBeVisible()
  if(await model.isVisible()){
    await page.getByRole('slider',{name:'Inclinação'}).focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('slider',{name:'Inclinação'})).toHaveValue('25')
    await page.getByRole('button',{name:'Voltar à ilustração'}).click()
  }
  await expect(page.getByRole('img',{name:/Ilustração de Saturno/})).toBeVisible()
})

