import { defineConfig } from '@playwright/test'
const visual = process.env.PORTFOLIO_VISUAL === '1'
const fixed = process.env.PORTFOLIO_STATIC === '1'
const offline = process.env.PORTFOLIO_OFFLINE === '1'
const offlineBase = 'http://127.0.0.1:3016'
const fixedBase = 'http://127.0.0.1:3015'
const visualBase = 'http://127.0.0.1:3014'
const fixtureBase = 'http://127.0.0.1:54372'
export default defineConfig({
  testDir:'./tests/browser',
  testMatch:offline?'offline.spec.mjs':fixed?'static.spec.mjs':'*.spec.mjs',
  outputDir:'./test-results/playwright',
  use:{
    baseURL:offline ? offlineBase : fixed ? fixedBase : visual ? visualBase : process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:3000',
    launchOptions:{
      executablePath:process.env.PORTFOLIO_CHROME_PATH,
      args:visual||process.env.PORTFOLIO_REQUIRE_WEBGL?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:undefined,
    },
  },
  webServer:offline?{
    command:'node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3016',url:offlineBase+'/saturno.webp',timeout:120000,
    env:{NEXT_PUBLIC_SITE_URL:offlineBase,NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:9',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'offline'},
  }:fixed?{
    command:'node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3015',url:fixedBase,
    env:{NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''},
  }:visual?[
    {command:'node tests/browser/saturno-fixture.mjs',url:fixtureBase+'/health'},
    {command:'node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3014',url:visualBase+'/saturno.webp',timeout:120000,env:{
      NEXT_PUBLIC_SITE_URL:visualBase, NEXT_PUBLIC_SUPABASE_URL:fixtureBase, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'local-fixture-public',
      SUPABASE_SECRET_KEY:'local-fixture-server',CONTACT_RATE_SECRET:'saturno-browser-visual-local-only',NEXT_PUBLIC_TURNSTILE_SITE_KEY:'local-fixture-turnstile',TURNSTILE_SECRET_KEY:'local-fixture-not-valid',
    }},
  ]:process.env.PORTFOLIO_TEST_URL?undefined:{
    command:'pnpm run dev --hostname 127.0.0.1',
    url:'http://127.0.0.1:3000',
    reuseExistingServer:true,
  },
})
