import {readdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const assetDigest=assets=>hash(JSON.stringify(Object.fromEntries(Object.entries(assets).sort(([a],[b])=>a<b?-1:1))));
export function validateManifest(m) {
 if(!m || m.schemaVersion!==2 || !/^[a-f0-9]{40}$/.test(m.sha) || !m.assets || typeof m.assets!=='object' || Array.isArray(m.assets)) throw Error('Manifest không hợp lệ');
 for(const [path,value] of Object.entries(m.assets)) if(!path || path==='release.json' || path.startsWith('/') || path.includes('\\') || path.split('/').some(p=>!p || p==='.' || p==='..') || /[?#:%]/.test(path) || !/^[a-f0-9]{64}$/.test(value)) throw Error('Asset path/hash không hợp lệ');
 for(const required of ['index.html','sw.js','sitemap.xml','robots.txt','manifest.webmanifest','icon.svg']) if(!m.assets[required]) throw Error('Thiếu asset bắt buộc: '+required);
 if(assetDigest(m.assets)!==m.contentDigest) throw Error('Digest manifest không khớp');
}
export async function createManifest(dir,sha,builtAt,entries) {
 const assets={};
 async function walk(prefix='') {
  for(const item of (await readdir(join(dir,prefix),{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:1)) {
   const path=prefix+item.name;
   if(item.isDirectory()) await walk(path+'/');
   else if(item.isFile() && path!=='release.json') assets[path]=hash(await readFile(join(dir,path)));
   else if(!item.isFile()) throw Error('Không chấp nhận symlink trong release');
  }
 }
 await walk();
 const manifest={schemaVersion:2,sha,builtAt,entries,contentDigest:assetDigest(assets),assets};
 validateManifest(manifest); return manifest;
}
export async function verifyRelease(expected,base,fetcher=fetch) {
 validateManifest(expected);
 const root=new URL(base.endsWith('/')?base:base+'/');
 async function get(path) {
  for(let attempt=0;attempt<3;attempt++) {
   try {
    const r=await fetcher(new URL(path,root),{cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!r.ok) {if((r.status===429 || r.status>=500) && attempt<2) {await new Promise(r=>setTimeout(r,300*(attempt+1)));continue;} throw Error(`HTTP ${r.status}: ${path}`);}
    return r;
   } catch(error) {if(attempt<2 && (error.name==='TimeoutError' || error.name==='TypeError')) {await new Promise(r=>setTimeout(r,300*(attempt+1)));continue;}throw error;}
  }
 }
 const remote=await (await get('release.json')).json(); validateManifest(remote);
 if(remote.sha!==expected.sha) throw Error('SHA live không khớp');
 if(remote.contentDigest!==expected.contentDigest || JSON.stringify(Object.entries(remote.assets).sort())!==JSON.stringify(Object.entries(expected.assets).sort())) throw Error('Manifest live không khớp toàn bộ assets');
 const items=Object.entries(expected.assets);let cursor=0;
 await Promise.all(Array.from({length:4},async()=>{
  while(cursor<items.length) {const [path,value]=items[cursor++];const r=await get(path);if(hash(new Uint8Array(await r.arrayBuffer()))!==value) throw Error('Hash live sai: '+path);}
 }));
 return items.length;
}
