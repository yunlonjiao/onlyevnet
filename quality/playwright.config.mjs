import {defineConfig} from '@playwright/test';

// Local test traffic must not go through an inherited HTTP proxy.
process.env.NO_PROXY=[process.env.NO_PROXY,'127.0.0.1','localhost'].filter(Boolean).join(',');

export default defineConfig({
  testDir:'./tests',
  testIgnore:['**/*.test.mjs',...(process.env.OE_SKIP_VISUAL==='1'?['**/visual-baseline.spec.mjs']:[])],
  timeout:45000,
  retries:process.env.CI?1:0,
  expect:{timeout:10000},
  workers:process.env.CI?2:undefined,
  use:{
    baseURL:'http://127.0.0.1:4173',
    headless:true
  },
  webServer:{
    command:'python -m http.server 4173 --directory ..',
    url:'http://127.0.0.1:4173/v8/',
    reuseExistingServer:false,
    timeout:15000
  }
});
