import {defineConfig} from '@playwright/test';

// Local test traffic must not go through an inherited HTTP proxy.
process.env.NO_PROXY=[process.env.NO_PROXY,'127.0.0.1','localhost'].filter(Boolean).join(',');

const baseURL = 'http://127.0.0.1:' + (process.env.PORT || '4173');

export default defineConfig({
  testDir:'./tests',
  testIgnore:['**/*.test.mjs',...(process.env.OE_SKIP_VISUAL==='1'?['**/visual-baseline.spec.mjs']:[])],
  timeout:60000,
  retries:2,
  expect:{timeout:15000},
  workers:process.env.CI?2:undefined,
  use:{
    baseURL,
    headless:true
  },
  globalSetup:'./scripts/static-server.mjs'
});
