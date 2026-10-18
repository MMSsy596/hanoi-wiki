export interface Poll {
  version: 1;
  question: string;
  options: string[];
  votes: number[];
}
export function validPoll(value: unknown): value is Poll {
  if (!value || typeof value !== "object") return false;
  const p = value as Poll;
  return (
    Object.keys(p).every((k) =>
      ["version", "question", "options", "votes"].includes(k),
    ) &&
    p.version === 1 &&
    typeof p.question === "string" &&
    p.question.trim().length > 0 &&
    p.question.length <= 120 &&
    Array.isArray(p.options) &&
    p.options.length >= 2 &&
    p.options.length <= 6 &&
    p.options.every(
      (s) => typeof s === "string" && s.trim().length > 0 && s.length <= 80,
    ) &&
    new Set(p.options.map((s) => s.trim().toLowerCase())).size ===
      p.options.length &&
    Array.isArray(p.votes) &&
    p.votes.length <= 100 &&
    p.votes.every((n) => Number.isInteger(n) && n >= 0 && n < p.options.length)
  );
}
export const pollCounts = (p: Poll) =>
  p.options.map((_, i) => p.votes.filter((n) => n === i).length);
export function encodePoll(p: Poll) {
  if (!validPoll(p)) throw Error("Bình chọn không hợp lệ");
  return btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(p)), (b) =>
      String.fromCharCode(b),
    ).join(""),
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
export function decodePoll(token: string): Poll | null {
  try {
    if (token.length > 4000) return null;
    const p = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(
          atob(token.replace(/-/g, "+").replace(/_/g, "/")),
          (c) => c.charCodeAt(0),
        ),
      ),
    );
    return validPoll(p) ? p : null;
  } catch {
    return null;
  }
}
