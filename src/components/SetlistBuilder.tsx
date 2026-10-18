import { useState } from "react";
import { catalog } from "../data/catalog";
import { buildSetlist, type SongRecommendContext } from "../domain/setlist";
import { download } from "../domain/engine";
const phases = { "warm-up": "Khởi động", peak: "Cao trào", closer: "Kết buổi" };
export function SetlistBuilder({
  onSave,
}: {
  onSave: (ids: string[]) => void;
}) {
  const [context, setContext] = useState<SongRecommendContext>({
    eras: ["8x", "9x", "2k"],
    mode: "all",
    mood: "all",
    count: 12,
    maxMinutes: 90,
    maxPerArtist: 2,
  });
  const [result, setResult] = useState<ReturnType<typeof buildSetlist>>();
  const [saved, setSaved] = useState(false);
  const patch = (p: Partial<SongRecommendContext>) => {
    setContext({ ...context, ...p });
    setResult(undefined);
    setSaved(false);
  };
  return (
    <section className="panel setlist-builder" aria-label="Tạo setlist karaoke">
      <h2>Setlist cho đúng hội</h2>
      <p>
        Thế hệ do nhóm tự chọn, không phải giới hạn độ tuổi. Độ khó/âm vực chưa
        xác minh; chọn tông khi thử bài.
      </p>
      <fieldset>
        <legend>Thế hệ quen nghe</legend>
        <div className="mini-chips">
          {["8x", "9x", "2k"].map((era) => (
            <label key={era} className="check">
              <input
                type="checkbox"
                checked={context.eras.includes(era)}
                onChange={(e) =>
                  patch({
                    eras: e.target.checked
                      ? [...context.eras, era]
                      : context.eras.filter((v) => v !== era),
                  })
                }
              />
              {era}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-grid">
        <label>
          Kiểu hát
          <select
            value={context.mode}
            onChange={(e) => patch({ mode: e.target.value })}
          >
            {["all", "solo", "song ca", "nhóm"].map((v) => (
              <option key={v} value={v}>
                {v === "all" ? "Xen kẽ các kiểu hát" : v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mood setlist
          <select
            value={context.mood}
            onChange={(e) => patch({ mood: e.target.value })}
          >
            {["all", "chill", "sôi động", "hoài niệm", "tâm sự", "hẹn hò"].map(
              (v) => (
                <option key={v} value={v}>
                  {v === "all" ? "Mọi mood" : v}
                </option>
              ),
            )}
          </select>
        </label>
        <label>
          Số bài muốn hát
          <input
            type="number"
            min="3"
            max="50"
            value={context.count}
            onChange={(e) => patch({ count: +e.target.value })}
          />
        </label>
        <label>
          Quỹ thời gian hát (phút)
          <input
            type="number"
            min="15"
            max="300"
            value={context.maxMinutes}
            onChange={(e) => patch({ maxMinutes: +e.target.value })}
          />
        </label>
        <label>
          Tối đa bài mỗi ca sĩ
          <input
            type="number"
            min="1"
            max="5"
            value={context.maxPerArtist}
            onChange={(e) => patch({ maxPerArtist: +e.target.value })}
          />
        </label>
      </div>
      <button
        className="btn primary"
        onClick={() => {
          setResult(buildSetlist(catalog, context));
          setSaved(false);
        }}
      >
        Tạo setlist 3 pha
      </button>
      {result && (
        <>
          <ul>
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          <ol>
            {result.tracks.map((t) => (
              <li key={t.entry.id}>
                <strong>
                  {phases[t.phase]} · {t.entry.title}
                </strong>{" "}
                — {t.entry.artist}
                <p className="muted">{t.reasons.join(" · ")}</p>
              </li>
            ))}
          </ol>
          <div className="export-actions">
            <button
              className="btn secondary"
              disabled={!result.tracks.length}
              onClick={() => {
                onSave(result.tracks.map((t) => t.entry.id));
                setSaved(true);
              }}
            >
              Thêm setlist vào playlist
            </button>
            <button
              className="btn secondary"
              disabled={!result.tracks.length}
              onClick={() =>
                download(
                  "setlist-metadata.json",
                  JSON.stringify(
                    {
                      version: 1,
                      context,
                      tracks: result.tracks.map((t) => ({
                        id: t.entry.id,
                        title: t.entry.title,
                        artist: t.entry.artist,
                        phase: t.phase,
                        reasons: t.reasons,
                      })),
                      note: "Chỉ metadata; độ khó và thời lượng chưa xác minh.",
                    },
                    null,
                    2,
                  ),
                )
              }
            >
              Xuất metadata setlist
            </button>
          </div>
          {saved && (
            <p role="status">Đã lưu setlist vào playlist trên thiết bị.</p>
          )}
        </>
      )}
    </section>
  );
}
