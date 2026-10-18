import {test,expect} from '@playwright/test';
test('J07 first visit offline is not claimed as installed PWA',async({browser})=>{
 const context=await browser.newContext();
 const page=await context.newPage();await context.setOffline(true);
 let failed=false;try{await page.goto('http://127.0.0.1:4176/',{timeout:5000});}catch{failed=true;}
 expect(failed).toBe(true);await context.close();
});
test('J07 cached shell stays usable offline after worker activation',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(async()=>{
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller) await new Promise<void>(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}));
 });
 await context.setOffline(true);await page.reload();
 await page.getByRole('link',{name:'Khám phá',exact:true}).first().click();
 await expect(page.locator('h1')).toBeVisible();
 await context.setOffline(false);
});
