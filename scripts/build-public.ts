import {pathForEntry,canonicalForEntry} from '../src/domain/routes.ts';
import { verificationQueue } from '../src/domain/verificationQueue.ts';
import {execFileSync} from 'node:child_process';
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { catalog } from "../src/data/catalog.ts";
import { evidenceWarnings } from "../src/domain/evidence.ts";
const base = process.env.VITE_BASE_PATH ?? "/";
const origin =
  process.env.PUBLIC_SITE_URL ?? "https://chot-keo-wiki.motoyugi15.workers.dev";
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const route = (e: (typeof catalog)[number]) => pathForEntry(e);
const shell = await readFile("dist/index.html", "utf8");
const paths: string[] = [];
for (const e of catalog) {
  const path = route(e);
  paths.push(path);
  await mkdir("dist" + path, { recursive: true });
  const desc = e.summary.slice(0, 220);
  const canonical = canonicalForEntry(e,origin,base);
  const staticArticle = `<article><h1>${esc(e.title)}</h1><p>${esc(e.summary)}</p>${e.address ? `<p>Địa chỉ: ${esc(e.address)}. Giá/sức chứa chưa xác nhận.</p>` : ""}<h2>Cách tham gia</h2><ol>${e.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><h2>Nguồn tham khảo</h2><ul>${e.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noreferrer">${esc(s.label)}</a> — ${esc(s.scope)}. Đối chiếu ${esc(s.checked)}.</li>`).join("")}</ul><a href="${base}#/chi-tiet/${esc(e.id)}">Mở công cụ lên kèo</a></article>`;
  const html = shell
    .replace('<div id="root"></div>', `<div id="root">${staticArticle}</div>`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(e.title)} · Chốt Kèo</title>`)
    .replace(
      /<meta name="description"[^>]*>/,
      `<meta name="description" content="${esc(desc)}">`,
    )
    .replace(
      "</head>",
      `<link rel="canonical" href="${esc(canonical)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(e.title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}"></head>`,
    )
    .replaceAll('="./', '="' + base);
  await writeFile("dist" + path + "index.html", html);
}
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...paths].map((path) => `<url><loc>${esc(new URL(base.replace(/\/$/,'')+path,new URL(origin).origin).href)}</loc></url>`).join("")}</urlset>`,
);
await writeFile(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${new URL(base+"sitemap.xml",new URL(origin).origin).href}\n`,
);
const geoCandidates = JSON.parse(
  await readFile("src/data/geoReviewCandidates.json", "utf8"),
);
await writeFile(
  "dist/geo-review-candidates.json",
  JSON.stringify(geoCandidates, null, 2),
);
// Snapshot build dùng ngày commit để cùng mã nguồn tạo cùng artifact; kiểm tra runtime vẫn dùng ngày hiện tại.
const buildDate=new Date(process.env.SOURCE_DATE_EPOCH?Number(process.env.SOURCE_DATE_EPOCH)*1000:Number(execFileSync('git',['show','-s','--format=%ct',process.env.RELEASE_SHA??'HEAD'],{encoding:'utf8'}).trim())*1000).toISOString().slice(0,10);
const queue = verificationQueue(catalog, geoCandidates,buildDate);
await writeFile(
  "dist/verification-queue.json",
  JSON.stringify(
    {
      verifiedGeo: catalog.filter((e) => e.geoQuality === "verified").length,
      note: "Hàng đợi công khai, không phải xác nhận đã kiểm chứng.",
      venues: queue,
    },
    null,
    2,
  ),
);
console.log(`Public HTML: ${paths.length} pages; geo queue: ${queue.length}`);
