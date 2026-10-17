import { readdir, writeFile, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const assets = (await readdir("dist/assets")).map((n) => "assets/" + n);
const shell = [
  "./",
  "index.html",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  ...assets,
];
const version = createHash("sha256")
  .update(await readFile("dist/index.html"))
  .digest("hex")
  .slice(0, 12);
const worker = `const CACHE='chotkeo-${version}';const ROOT=self.registration.scope;const FILES=${JSON.stringify(shell)};
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(p=>new URL(p,ROOT).href))));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('chotkeo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Chỉ cache gói công khai cùng origin. Không lưu bản đồ, nguồn ngoài, GPS hay link có thông tin riêng.
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||url.search||!url.href.startsWith(ROOT))return;if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match(new URL('index.html',ROOT).href)));return}if(FILES.some(p=>new URL(p,ROOT).href===url.href))event.respondWith(caches.match(event.request,{ignoreVary:true}).then(cached=>cached||fetch(event.request)))})`;
await writeFile("dist/sw.js", worker);
console.log(
  `Offline shell generated: ${shell.length} files, version ${version}`,
);
