import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e/pilot',timeout:45000,workers:1,retries:0,
 outputDir:'output/pilot-results',reporter:[['list'],['html',{outputFolder:'output/pilot-report',open:'never'}]],
 use:{baseURL:process.env.E2E_BASE_URL??'http://127.0.0.1:4176',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium',use:{browserName:'chromium'}},{name:'firefox',use:{browserName:'firefox'}},{name:'webkit',use:{browserName:'webkit'}}],
 webServer:process.env.E2E_BASE_URL?undefined:{command:'npm run preview -- --port 4176',url:'http://127.0.0.1:4176',reuseExistingServer:!process.env.CI},
});
