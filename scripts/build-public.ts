import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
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
const route = (e: (typeof catalog)[number]) =>
  `/${({ venue: "dia-diem", song: "bai-hat", game: "tro-choi", activity: "hoat-dong" } as const)[e.kind]}/${e.id}/`;
const shell = await readFile("dist/index.html", "utf8");
const paths: string[] = [];
for (const e of catalog) {
  const path = route(e);
  paths.push(path);
  await mkdir("dist" + path, { recursive: true });
  const desc = e.summary.slice(0, 220);
  const canonical = origin + path;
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
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...paths].map((path) => `<url><loc>${esc(origin + path)}</loc></url>`).join("")}</urlset>`,
);
await writeFile(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
);
const geoCandidates = JSON.parse(
  await readFile("src/data/geoReviewCandidates.json", "utf8"),
);
await writeFile(
  "dist/geo-review-candidates.json",
  JSON.stringify(geoCandidates, null, 2),
);
const queue = catalog
  .filter(
    (e) =>
      e.kind === "venue" &&
      geoCandidates.candidates.some(
        (c: { venueId: string }) => c.venueId === e.id,
      ),
  )
  .slice(0, 20)
  .map((e) => ({
    mapCandidate: geoCandidates.candidates.find(
      (c: { venueId: string }) => c.venueId === e.id,
    ),
    id: e.id,
    title: e.title,
    address: e.address,
    point: e.point,
    pointQuality: e.pointQuality,
    geoQuality: e.geoQuality,
    precisionMeters: e.precisionMeters,
    sourceUrls: e.sources.map((s) => s.url),
    supportsFacts: [
      ...new Set(e.sources.flatMap((s) => s.evidence?.supportsFacts ?? [])),
    ],
    missingFacts: ["geo", "capacity", "price", "hours"],
    nextAction:
      "Đối chiếu pin địa chỉ/cửa vào bằng nguồn chính thức hoặc khảo sát. Không nâng trạng thái từ geocoding/HTTP 200.",
    warnings: evidenceWarnings(e),
  }));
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
const files = [
  "index.html",
  ...(await readdir("dist/assets")).map((s) => "assets/" + s),
];
const assets: Record<string, string> = {};
for (const f of files)
  assets[f] = createHash("sha256")
    .update(await readFile("dist/" + f))
    .digest("hex");
const sha =
  process.env.RELEASE_SHA ??
  execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
await writeFile(
  "dist/release.json",
  JSON.stringify(
    { sha, builtAt: new Date().toISOString(), assets, entries: catalog.length },
    null,
    2,
  ),
);
console.log(
  `Public HTML: ${paths.length} pages; geo queue: ${queue.length}; release ${sha}`,
);
