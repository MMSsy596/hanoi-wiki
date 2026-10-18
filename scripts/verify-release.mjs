import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.argv[2];
if (!base) throw Error("Cần URL bản staging/live.");
const expected = JSON.parse(await readFile("dist/release.json", "utf8"));
const remote = await fetch(new URL("release.json", base), {
  cache: "no-store",
}).then((r) => {
  if (!r.ok) throw Error("Không đọc được release");
  return r.json();
});
if (remote.sha !== expected.sha) throw Error("SHA live không khớp bản dựng");
for (const [path, hash] of Object.entries(expected.assets)) {
  const response = await fetch(new URL(path, base), { cache: "no-store" });
  if (!response.ok) throw Error(`Không tải được ${path}`);
  const actual = createHash("sha256")
    .update(new Uint8Array(await response.arrayBuffer()))
    .digest("hex");
  if (actual !== hash) throw Error(`Hash live sai: ${path}`);
}
await mkdir("output", { recursive: true });
await writeFile(
  "output/release-verified.json",
  JSON.stringify(
    {
      url: base,
      sha: remote.sha,
      checkedAt: new Date().toISOString(),
      assetsVerified: Object.keys(expected.assets).length,
    },
    null,
    2,
  ),
);
console.log(
  `Release verified: ${remote.sha}, ${Object.keys(expected.assets).length} asset hashes, ${base}`,
);
