import {expect,it} from 'vitest';
import {preflight} from '../scripts/release-preflight.mjs';
import {assetDigest} from '../scripts/release-lib.mjs';
it('preflight is read only and rejects dirty, wrong identity and missing staging',()=>{
 const assets=Object.fromEntries(['index.html','sw.js','sitemap.xml','robots.txt','manifest.webmanifest','icon.svg'].map(p=>[p,'1'.repeat(64)]));
 const manifest={schemaVersion:2,sha:'a'.repeat(40),assets,contentDigest:assetDigest(assets)};
 const input={manifest,head:'a'.repeat(40),expectedSha:'a'.repeat(40),dirty:false,target:'staging',stagingUrl:'https://chot-keo-wiki-staging.motoyugi15.workers.dev/',productionUrl:'https://chot-keo-wiki.motoyugi15.workers.dev/'};
 expect(preflight(input)).toEqual([]);
 for(const patch of [{dirty:true},{expectedSha:'b'.repeat(40)},{manifest:null},{stagingUrl:''},{target:'unknown'},{stagingUrl:input.productionUrl}]) expect(preflight({...input,...patch})).not.toEqual([]);
 expect(preflight({...input,manifest:{...manifest,assets:{...manifest.assets,'sw.js':'0'.repeat(64)}}})).not.toEqual([]);
});
