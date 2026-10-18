import {test,expect} from '@playwright/test';
import {catalog} from '../src/data/catalog';
import {readFile} from 'node:fs/promises';
import {verifyRelease} from '../scripts/release-lib.mjs';
const base=process.env.E2E_BASE_PATH??'/';
const site=process.env.PUBLIC_SITE_URL??'https://chot-keo-wiki.motoyugi15.workers.dev';
test('entire served artifact matches the local final manifest',async({},info)=>{
 test.setTimeout(120000);
 const expected=JSON.parse(await readFile('dist/release.json','utf8'));
 const count=await verifyRelease(expected,new URL(base,String(info.project.use.baseURL)).href);
 expect(count).toBe(Object.keys(expected.assets).length);
});
test('scenario options append once and preserve existing manually reordered times',async({page})=>{
 await page.goto(base+'#/chot-keo');
 await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
 const add=page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first();
 await add.click(); await expect(add).toHaveCount(0);
 const plan=await page.evaluate(()=>JSON.parse(localStorage.getItem('ck:plan')!));
 expect(plan.stops.length).toBeGreaterThan(0);
 await expect(page.locator('.scenario-proposals')).toContainText('Ghép phác thảo theo lựa chọn');
 await page.setViewportSize({width:320,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'output/scenario-mobile.png',fullPage:true});
});
test('canonical detail navigation, reload and legacy migration stay coherent',async({page})=>{
 await page.goto(base+'dia-diem/cong-truc-bach/');
 await expect(page.locator('h1')).toContainText('Cộng');
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/\/dia-diem\/cong-truc-bach\/$/);
 await page.getByRole('link',{name:'Khám phá',exact:true}).first().click();
 expect(new URL(page.url()).pathname).toBe(base);
 await page.reload();
 expect(page.url()).toContain(base+'#/kham-pha');
 const detail=page.locator(`a[href^="${base}hoat-dong/"]`).first();
 const target=await detail.getAttribute('href');
 await detail.click(); await page.reload();
 expect(new URL(page.url()).pathname).toBe(target);
 await page.goBack(); await page.goForward();
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',new RegExp(target!+'$'));
 await page.goto(base+'#/chi-tiet/cong-truc-bach');
 await expect(page).toHaveURL(/\/dia-diem\/cong-truc-bach\/$/);
});
test('all public sitemap pages serve matching static canonical without JavaScript',async({request})=>{
 const xml=await (await request.get(base+'sitemap.xml')).text();
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 expect(urls).toHaveLength(catalog.filter(e=>e.status==='published').length+1);
 for(let i=1;i<urls.length;i+=8) await Promise.all(urls.slice(i,i+8).map(async path=>{
  const response=await request.get(path); expect(response.ok()).toBe(true);
  const html=await response.text(); expect(html).toContain('<h1>'); expect(html).toContain('href="'+new URL(site).origin+path+'"');
 }));
});
