import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
const base=process.env.E2E_BASE_PATH??'/';
test('P2-06 rejected append never displays success and accepted append commits only once',async({page})=>{
 // Bundle component thật trong fixture riêng, không đưa harness hoặc quote test vào production.
 const fixture=await build({entryPoints:['e2e/fixtures/append-feedback.tsx'],bundle:true,write:false,format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
 await page.route('**/__append-feedback*',route=>route.fulfill({contentType:'text/html',body:`<div id="root"></div><script>${fixture.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script>`}));
 for(const accepted of [false,true]){
  await page.goto(base+'__append-feedback?accepted='+accepted);
  await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
  const add=page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first();await add.click();
  if(accepted){await expect(add).toBeDisabled();await expect(page.getByLabel('Số lần ghi')).toHaveText('1');}
  else{
   await expect(page.getByRole('status').filter({hasText:'Không đủ quỹ'})).toBeVisible();
   await expect(add).toBeEnabled();await expect(page.getByText('Đã thêm phương án này',{exact:true})).toHaveCount(0);
   await expect(page.getByLabel('Số lần ghi')).toHaveText('0');
   await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();await expect(add).toBeEnabled();
  }
 }
});
