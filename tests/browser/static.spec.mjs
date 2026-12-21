import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test.skip(process.env.PORTFOLIO_STATIC!=='1','Execute com PORTFOLIO_STATIC=1 após o build sem Supabase.')

const routes=['/','/sobre','/projetos','/projetos/api-estoque','/projetos/bookstore-manager-cli','/stack','/laboratorio','/laboratorio/base64','/contato']
for(const width of [320,1440])test(`Rotas públicas sem banco em ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const path of routes){
    expect((await page.goto(path)).status(),path).toBe(200)
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth),path).toBe(width)
    await expect(page.locator('a[href^="/estacao"],a[href="/experiencia"],a[href="/curriculo"]'),path).toHaveCount(0)
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    expect(violations.map(issue=>issue.id),path).toEqual([])
    if(process.env.PORTFOLIO_VISUAL_OUTPUT)await page.screenshot({path:`${process.env.PORTFOLIO_VISUAL_OUTPUT}/${width}${path.replaceAll('/','_')}.png`,fullPage:true})
  }
})
test('Páginas sem conteúdo ficam indisponíveis e fora do sitemap',async({request})=>{
  for(const path of ['/experiencia','/curriculo'])expect((await request.get(path)).status(),path).toBe(404)
  const xml=await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain('/projetos/bookstore-manager-cli')
  expect(xml).not.toMatch(/\/experiencia|\/curriculo|\/estacao/)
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
