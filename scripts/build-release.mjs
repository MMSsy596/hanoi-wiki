import {writeFile,readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createManifest} from './release-lib.mjs';
const sha=process.env.RELEASE_SHA ?? execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const builtAt=process.env.SOURCE_DATE_EPOCH?new Date(Number(process.env.SOURCE_DATE_EPOCH)*1000).toISOString():execFileSync('git',['show','-s','--format=%cI',sha],{encoding:'utf8'}).trim();
const entries=(await readFile('dist/sitemap.xml','utf8')).match(/<loc>/g).length-1;
const manifest=await createManifest('dist',sha,builtAt,entries);
await writeFile('dist/release.json',JSON.stringify(manifest,null,2));
console.log(`Full release: ${sha}, ${Object.keys(manifest.assets).length} artifacts, digest ${manifest.contentDigest}`);
