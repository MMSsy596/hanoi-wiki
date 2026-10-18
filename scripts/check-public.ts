import {readFile} from 'node:fs/promises';
import {catalog} from '../src/data/catalog.ts';
import {pathForEntry,canonicalForEntry,normalizeBase} from '../src/domain/routes.ts';
const base=normalizeBase(process.env.VITE_BASE_PATH??'/');
const site=process.env.PUBLIC_SITE_URL??'https://chot-keo-wiki.motoyugi15.workers.dev';
const sitemap=await readFile('dist/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const expected=[new URL(base,new URL(site).origin).href,...catalog.map(e=>canonicalForEntry(e,site,base))];
if(urls.length!==expected.length || new Set(urls).size!==expected.length || expected.some(u=>!urls.includes(u))) throw Error('Sitemap không khớp catalog');
for(const e of catalog) {
 const html=await readFile('dist'+pathForEntry(e)+'index.html','utf8');
 for(const marker of ['<h1>','<title>','Nguồn tham khảo',`rel="canonical" href="${canonicalForEntry(e,site,base)}"`,`property="og:url" content="${canonicalForEntry(e,site,base)}"`]) if(!html.includes(marker)) throw Error('HTML public thiếu metadata/nội dung: '+e.id);
}
console.log(`Public parity passed: ${catalog.length} articles, ${base}`);
