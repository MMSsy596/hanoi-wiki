import { SetlistBuilder } from "../components/SetlistBuilder";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  ExternalLink,
  Music2,
  Trash2,
} from "lucide-react";
import { catalog } from "../data/catalog";
import type { Entry } from "../domain/types";
import { download } from "../domain/engine";
import { Empty, EntryCard, href } from "../components/ui";
export function Saved({
  ids,
  onSave,
  onAdd,
}: {
  ids: string[];
  onSave: (id: string) => void;
  onAdd: (e: Entry) => void;
}) {
  const entries = catalog.filter((e) => ids.includes(e.id));
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">ĐỂ DÀNH CHO LẦN HẸN TỚI</div>
        <h1>Túi ý tưởng của mình.</h1>
        <p>
          {entries.length} ý tưởng lưu trên thiết bị này. Không đồng bộ sang
          thiết bị khác.
        </p>
      </div>
      {entries.length ? (
        <div className="entry-grid">
          {entries.map((e) => (
            <EntryCard
              key={e.id}
              entry={e}
              saved
              onSave={onSave}
              onAdd={onAdd}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="Túi còn trống, tha hồ khám phá"
          text="Bấm biểu tượng đánh dấu trên những ý tưởng bạn thích để tìm lại ở đây."
        />
      )}
    </>
  );
}
export function Playlist({
  ids,
  setIds,
}: {
  ids: string[];
  setIds: (ids: string[]) => void;
}) {
  const [share, setShare] = useState("");
  const songs = ids
    .map((id) => catalog.find((e) => e.id === id && e.kind === "song"))
    .filter((e): e is Entry => !!e);
  function move(i: number, d: number) {
    const next = [...ids];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setIds(next);
  }
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">MIC ĐÃ SẴN SÀNG</div>
        <h1>Playlist của hội mình.</h1>
        <p>
          Luân phiên người hát, xen kẽ solo và song ca. {songs.length} bài ·
          khoảng {songs.length * 5} phút dự trù.
        </p>
      </div>
      <SetlistBuilder
        onSave={(next) => setIds([...new Set([...ids, ...next])])}
      />
      <div className="playlist-toolbar">
        <a href={href("bai-hat")} className="btn primary">
          <Music2 size={17} />
          Chọn thêm bài
        </a>
        <button
          className="btn secondary"
          disabled={!songs.length}
          onClick={() =>
            download(
              "playlist-chot-keo.txt",
              songs
                .map(
                  (e, i) =>
                    `${i + 1}. ${e.title} — ${e.artist}\n${e.sources[0]?.url ?? ""}`,
                )
                .join("\n\n"),
              "text/plain",
            )
          }
        >
          <Download size={17} />
          Xuất danh sách
        </button>
      </div>
      <button
        className="btn secondary"
        disabled={!songs.length}
        onClick={() =>
          setShare(
            songs
              .map(
                (e, i) =>
                  `${i + 1}. ${e.title} — ${e.artist} · ${e.mode}\nĐộ khó/âm vực chưa xác minh\n${e.sources[0]?.url ?? ""}`,
              )
              .join("\n\n"),
          )
        }
      >
        Tạo nội dung chia sẻ playlist
      </button>
      {share && (
        <label>
          Metadata playlist để gửi nhóm
          <textarea readOnly value={share} rows={6} />
        </label>
      )}
      <div className="playlist">
        {songs.map((e, i) => (
          <article className="song-row" key={e.id}>
            <span className="song-number">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="song-disc">♫</span>
            <div>
              <h3>
                <a href={href(`chi-tiet/${e.id}`)}>{e.title}</a>
              </h3>
              <p>
                {e.artist} · {e.era} · {e.mode}
              </p>
            </div>
            <a
              className="icon-btn"
              href={e.sources[0].url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Tìm nghe ${e.title}`}
            >
              <ExternalLink size={17} />
            </a>
            <button
              className="icon-btn"
              disabled={i === 0}
              onClick={() => move(i, -1)}
              aria-label={`Đưa ${e.title} lên`}
            >
              <ArrowUp size={17} />
            </button>
            <button
              className="icon-btn"
              disabled={i === songs.length - 1}
              onClick={() => move(i, 1)}
              aria-label={`Đưa ${e.title} xuống`}
            >
              <ArrowDown size={17} />
            </button>
            <button
              className="icon-btn danger"
              onClick={() => setIds(ids.filter((id) => id !== e.id))}
              aria-label={`Xóa ${e.title}`}
            >
              <Trash2 size={17} />
            </button>
          </article>
        ))}
      </div>
      {!songs.length && (
        <Empty
          title="Bắt đầu bằng một bài ai cũng biết"
          text="Vào kho bài hát, lọc thế hệ/mood rồi bấm + để tạo playlist của nhóm."
        />
      )}
      <div className="notice">
        Chỉ lưu metadata và link tìm nghe. Chưa kiểm chứng tông/âm vực/độ khó;
        không lưu nhạc hoặc toàn bộ lời bài hát.
      </div>
    </>
  );
}
