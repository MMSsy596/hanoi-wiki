import {expect,it} from 'vitest';
import {createManifest,verifyRelease} from '../scripts/release-lib.mjs';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
it('hashes complete public artifacts and detects partial, altered and other releases',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'ck-release-'));
 try {
  const files={'index.html':'shell','sw.js':'worker','sitemap.xml':'map','robots.txt':'robots','manifest.webmanifest':'{}','icon.svg':'icon','dia-diem/a/index.html':'article','assets/a.js':'bundle'};
  for(const [path,value] of Object.entries(files)){await mkdir(join(dir,path,'..'),{recursive:true});await writeFile(join(dir,path),value);}
  const manifest=await createManifest(dir,'a'.repeat(40),'2026-10-18T00:00:00Z',1);
  expect(Object.keys(manifest.assets)).toHaveLength(8);
  const probe=(mutate?:string,status=200)=>async(url:URL)=>new Response(url.pathname.endsWith('release.json')?JSON.stringify(manifest):url.pathname.endsWith(mutate??'---')?'changed':files[url.pathname.slice(1) as keyof typeof files],{status});
  await expect(verifyRelease(manifest,'https://example.org/',probe())).resolves.toBe(8);
  for(const path of ['sw.js','sitemap.xml','dia-diem/a/index.html']) await expect(verifyRelease(manifest,'https://example.org/',probe(path))).rejects.toThrow(/Hash/);
  await expect(verifyRelease(manifest,'https://example.org/',probe(undefined,404))).rejects.toThrow();
  const partial=async(url:URL)=>url.pathname.endsWith('/sw.js')?new Response('',{status:404}):probe()(url);
  await expect(verifyRelease(manifest,'https://example.org/',partial)).rejects.toThrow(/HTTP 404: sw.js/);
  await expect(verifyRelease({...manifest,sha:'b'.repeat(40)},'https://example.org/',probe())).rejects.toThrow(/SHA/);
  await rm(join(dir,'sw.js')); await expect(createManifest(dir,'a'.repeat(40),'2026-10-18T00:00:00Z',1)).rejects.toThrow();
 } finally {await rm(dir,{recursive:true,force:true});}
});
