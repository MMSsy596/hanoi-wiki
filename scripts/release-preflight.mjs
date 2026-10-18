import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {validateManifest,createManifest} from './release-lib.mjs';
export function preflight({manifest,head,expectedSha,dirty,target,stagingUrl,productionUrl}) {
 const errors=[];
 if(dirty) errors.push('Working tree chưa sạch');
 if(!/^[a-f0-9]{40}$/.test(expectedSha??'') || head!==expectedSha || manifest?.sha!==expectedSha) errors.push('SHA commit/build/expected không khớp');
 try {validateManifest(manifest);}catch {errors.push('Manifest thiếu hoặc sai schema/digest');}
 if(!['staging','production'].includes(target)) errors.push('Target không hợp lệ');
 try {
  const staging=new URL(stagingUrl),production=new URL(productionUrl);
  if([staging,production].some(u=>u.protocol!=='https:' || u.username || u.password || u.search || u.hash || u.pathname!=='/') || staging.origin===production.origin || !staging.hostname.includes('-staging.')) throw Error();
 }catch {errors.push('Cần URL HTTPS staging riêng và production hợp lệ');}
 return errors;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
 const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const dirty=!!execFileSync('git',['status','--porcelain','--untracked-files=normal'],{encoding:'utf8'}).trim();
 let manifest;try {manifest=JSON.parse(await readFile('dist/release.json','utf8'));}catch{/* Báo thiếu manifest qua preflight. */}
 const errors=preflight({manifest,head,expectedSha:process.env.EXPECTED_SHA??head,dirty,target:process.argv[2],stagingUrl:process.env.STAGING_URL,productionUrl:process.env.PRODUCTION_URL});
 if(!errors.length) {
  try {const actual=await createManifest('dist',head,manifest.builtAt,manifest.entries);if(actual.contentDigest!==manifest.contentDigest) errors.push('Nội dung dist không khớp manifest');}catch {errors.push('File dist thiếu/sai hoặc không thể đọc');}
 }
 if(errors.length) {console.error(errors.join('\n'));process.exitCode=1;}
 else console.log(`Preflight PASS (read-only): ${head}, target=${process.argv[2]}, ${Object.keys(manifest.assets).length} artifacts. Không tạo deployment.`);
}
