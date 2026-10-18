import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
test('J07 first visit offline is not claimed as installed PWA',async({browser},info)=>{
 const context=await browser.newContext();
 const page=await context.newPage();await context.setOffline(true);
 let failed=false;try{await page.goto(String(info.project.use.baseURL),{timeout:5000});}catch{failed=true;}
 expect(failed).toBe(true);await context.close();
});
test('J07 a new worker replaces old cache and retains offline shell',async({browser})=>{
 const root=resolve('dist');let version='before';
 const server=createServer(async(req,res)=>{
  try {
   const pathname=decodeURIComponent(new URL(req.url!,'http://localhost').pathname);
   const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
   if(!file.startsWith(root+sep)) {res.writeHead(403).end();return;}
   let content=await readFile(file);
   if(pathname==='/sw.js') content=Buffer.from(content.toString().replace(/const CACHE='[^']+'/ ,`const CACHE='chotkeo-pilot-${version}'`));
   const type=({'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'} as Record<string,string>)[extname(file)]??'application/octet-stream';
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(content);
  }catch{res.writeHead(404).end();}
 });
 await new Promise<void>(done=>server.listen(0,'127.0.0.1',done));
 const address=server.address() as {port:number};const context=await browser.newContext();
 try {
  const page=await context.newPage();await page.goto(`http://127.0.0.1:${address.port}/`);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise<void>(done=>navigator.serviceWorker.addEventListener('controllerchange',()=>done(),{once:true}));});
  version='after';
  await page.evaluate(async()=>{
   const changed=new Promise<void>(done=>navigator.serviceWorker.addEventListener('controllerchange',()=>done(),{once:true}));
   const reg=await navigator.serviceWorker.ready;await reg.update();await changed;
  });
  await expect.poll(()=>page.evaluate(async()=>caches.keys())).toEqual(['chotkeo-pilot-after']);
  await context.setOffline(true);await page.reload();await expect(page.locator('h1')).toBeVisible();
 }finally{await context.close();await new Promise<void>(done=>server.close(()=>done()));}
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
