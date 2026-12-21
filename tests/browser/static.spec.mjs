import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test.skip(process.env.PORTFOLIO_STATIC!=='1','Execute com PORTFOLIO_STATIC=1 após o build sem Supabase.')

const routes=['/','/sobre','/experiencia','/curriculo','/projetos','/projetos/api-estoque','/projetos/bookstore-manager-cli','/stack','/laboratorio','/laboratorio/base64','/contato']
for(const width of [320,1440])test(`Rotas públicas sem banco em ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const path of routes){
    expect((await page.goto(path)).status(),path).toBe(200)
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth),path).toBe(width)
    await expect(page.locator('a[href^="/estacao"]'),path).toHaveCount(0)
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    expect(violations.map(issue=>issue.id),path).toEqual([])
    if(process.env.PORTFOLIO_VISUAL_OUTPUT)await page.screenshot({path:`${process.env.PORTFOLIO_VISUAL_OUTPUT}/${width}${path.replaceAll('/','_')}.png`,fullPage:true})
  }
})
test('Experiência e currículo aparecem com dados reais',async({page})=>{
  await page.goto('/')
  await page.getByRole('navigation',{name:'Principal'}).getByRole('link',{name:'Experiência'}).click()
  await expect(page.locator('.timeline details')).toHaveCount(3)
  await expect(page.getByText('Machado Contabilidade')).toBeVisible()
  await page.goto('/curriculo')
  for(const name of ['Experiência profissional','Projetos selecionados','Competências técnicas','Formação','Certificações e cursos'])await expect(page.getByRole('heading',{name,exact:true})).toBeVisible()
  const pdf=await page.pdf({preferCSSPageSize:true,path:process.env.PORTFOLIO_VISUAL_OUTPUT?process.env.PORTFOLIO_VISUAL_OUTPUT+'/curriculo.pdf':undefined})
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
})
test('Sitemap publica as páginas e omite o painel',async({request})=>{
  const xml=await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain('/projetos/bookstore-manager-cli')
  expect(xml).toContain('/experiencia')
  expect(xml).toContain('/curriculo')
  expect(xml).not.toContain('/estacao')
  const panel=await request.get('/painel',{maxRedirects:0})
  expect(panel.status()).toBe(307)
})
test('Contato oferece canais diretos sem formulário indisponível',async({page})=>{
  await page.goto('/contato')
  await expect(page.locator('main a[href^="mailto:"]')).toBeVisible()
  await expect(page.locator('main').getByRole('link',{name:'GitHub'})).toBeVisible()
  await expect(page.getByText('indisponível')).toHaveCount(0)
})
test('Host www não é redirecionado pelo app',async({request})=>{
  const response=await request.get('/',{headers:{host:'www.gustavogomes.dev.br'},maxRedirects:0})
  expect(response.status()).toBe(200)
})
