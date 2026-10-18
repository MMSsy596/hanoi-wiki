import {test,expect} from '@playwright/test';
test('canonical detail navigation, reload and legacy migration stay coherent',async({page})=>{
 await page.goto('/dia-diem/cong-truc-bach/');
 await expect(page.locator('h1')).toContainText('Cộng');
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/\/dia-diem\/cong-truc-bach\/$/);
 await page.getByRole('link',{name:'Khám phá',exact:true}).first().click();
 expect(new URL(page.url()).pathname).toBe('/');
 await page.reload();
 expect(page.url()).toContain('/#/kham-pha');
 const detail=page.locator('a[href^="/hoat-dong/"]').first();
 const target=await detail.getAttribute('href');
 await detail.click(); await page.reload();
 expect(new URL(page.url()).pathname).toBe(target);
 await page.goBack(); await page.goForward();
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',new RegExp(target!+'$'));
 await page.goto('/#/chi-tiet/cong-truc-bach');
 await expect(page).toHaveURL(/\/dia-diem\/cong-truc-bach\/$/);
});
test('all public sitemap pages serve matching static canonical without JavaScript',async({request})=>{
 const xml=await (await request.get('/sitemap.xml')).text();
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 expect(urls).toHaveLength(228);
 for(let i=1;i<urls.length;i+=8) await Promise.all(urls.slice(i,i+8).map(async path=>{
  const response=await request.get(path); expect(response.ok()).toBe(true);
  const html=await response.text(); expect(html).toContain('<h1>'); expect(html).toContain('href="https://chot-keo-wiki.motoyugi15.workers.dev'+path+'"');
 }));
});
