import { test,expect } from '@playwright/test'
test.skip(process.env.PORTFOLIO_OFFLINE!=='1','Requer PORTFOLIO_OFFLINE=1.')
for(const path of ['/','/sobre','/projetos','/projetos/petcare','/experiencia','/curriculo','/stack','/laboratorio','/contato']){
  test(`Página ${path} continua no ar com o banco fora do ar`,async({page})=>{
    test.setTimeout(60000)
    expect((await page.goto(path))?.status()).toBe(200)
    if(path==='/experiencia')await expect(page.getByText('Machado Contabilidade')).toBeVisible()
  })
}
test('Projeto inexistente retorna 404 com o banco fora do ar',async({page})=>{
  test.setTimeout(60000)
  expect((await page.goto('/projetos/inexistente'))?.status()).toBe(404)
})
