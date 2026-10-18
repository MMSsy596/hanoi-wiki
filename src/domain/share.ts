import type { Plan } from "./types";
import { decodePlan, encodePlan, validPlan } from "./engine.ts";
const b64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
export async function packPlan(p: Plan) {
  if (!validPlan(p)) throw Error("Lịch trình không hợp lệ");
  if (typeof CompressionStream === "undefined") return encodePlan(p);
  const compact = [
    p.title,
    p.date,
    p.people,
    p.stops.map((s) => [
      s.id,
      s.entryId,
      s.title,
      s.start,
      s.duration,
      s.cost,
      s.note,
    ]),
    p.constraints ?? null,
  ];
  const stream = new Blob([JSON.stringify(compact)])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return "z1." + b64(new Uint8Array(await new Response(stream).arrayBuffer()));
}
export async function unpackPlan(token: string): Promise<Plan | null> {
  if (!token.startsWith("z1.")) return decodePlan(token);
  try {
    if (token.length > 24000 || typeof DecompressionStream === "undefined")
      return null;
    const bytes = Uint8Array.from(
      atob(token.slice(3).replace(/-/g, "+").replace(/_/g, "/")),
      (c) => c.charCodeAt(0),
    );
    const reader = new Blob([bytes])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"))
      .getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const r = await reader.read();
      if (r.done) break;
      size += r.value.length;
      if (size > 100000) {
        await reader.cancel();
        return null;
      }
      chunks.push(r.value);
    }
    const all = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      all.set(chunk, offset);
      offset += chunk.length;
    }
    const a = JSON.parse(new TextDecoder().decode(all));
    if (
      !Array.isArray(a) ||
      a.length !== 5 ||
      !Array.isArray(a[3]) ||
      a[3].some((s: unknown) => !Array.isArray(s) || s.length !== 7)
    )
      return null;
    const p = {
      version: 1,
      title: a[0],
      date: a[1],
      people: a[2],
      stops: a[3].map((s: unknown[]) => ({
        id: s[0],
        entryId: s[1],
        title: s[2],
        start: s[3],
        duration: s[4],
        cost: s[5],
        note: s[6],
      })),
      ...(a[4] ? { constraints: a[4] } : {}),
    };
    return validPlan(p) ? p : null;
  } catch {
    return null;
  }
}
