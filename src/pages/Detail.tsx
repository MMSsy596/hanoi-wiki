import {CorrectionDownload} from '../components/CorrectionDownload';
import {PriceReference} from '../components/PriceReference';
import {priceQuotes} from '../data/priceQuotes';
import { timerRemaining } from "../domain/timer";
import { entryRelations } from "../domain/scenarios";
import { evidenceWarnings, sourceTypeLabels, geoLabel } from "../domain/evidence";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Clock3,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Users,
} from "lucide-react";
import { catalog, kindLabels } from "../data/catalog";
import type { Entry } from "../domain/types";
import { money } from "../domain/engine";
import {
  Empty,
  EntryCard,
  href,
  MapLink,
  Notice,
  SectionTitle,
} from "../components/ui";
export function Timer({ minutes }: { minutes: number }) {
  const [seconds, setSeconds] = useState(minutes * 60),
    [running, setRunning] = useState(false);
  const deadline = useRef(0);
  useEffect(() => {
    if (!running) return;
    const update = () => {
      const next = timerRemaining(deadline.current, performance.now());
      setSeconds(next);
      if (!next) setRunning(false);
    };
    const id = setInterval(update, 250);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, [running]);
  return (
    <div className="timer">
      <div>
        <small>ĐẾM GIỜ CHO VÒNG CHƠI</small>
        <strong role="timer" aria-label="Thời gian còn lại">
          {Math.floor(seconds / 60)
            .toString()
            .padStart(2, "0")}
          :{(seconds % 60).toString().padStart(2, "0")}
        </strong>
        {seconds === 0 && (
          <span role="status">Hết giờ! Nghỉ một chút nhé.</span>
        )}
      </div>
      <button
        className="btn secondary"
        onClick={() => {
          if (running)
            setSeconds(timerRemaining(deadline.current, performance.now()));
          else deadline.current = performance.now() + seconds * 1000;
          setRunning(!running);
        }}
        disabled={seconds === 0}
      >
        {running ? <Pause size={16} /> : <Play size={16} />}{" "}
        {running ? "Tạm dừng" : "Bắt đầu"}
      </button>
      <button
        className="icon-btn"
        aria-label="Đặt lại bộ đếm"
        onClick={() => {
          setRunning(false);
          setSeconds(minutes * 60);
        }}
      >
        <RotateCcw size={18} />
      </button>
    </div>
  );
}
export function Detail({
  id,
  saved,
  onSave,
  onAdd,
}: {
  id: string;
  saved: string[];
  onSave: (id: string) => void;
  onAdd: (e: Entry) => void;
}) {
  const e = catalog.find((e) => e.id === id && e.status === "published");
  if (!e)
    return (
      <Empty
        title="Chưa tìm thấy nội dung này"
        text="Nội dung có thể đã được chuyển hoặc chưa xuất bản."
      />
    );
  return (
    <>
      <a
        className="back-link"
        href={href(
          e.kind === "song"
            ? "bai-hat"
            : e.kind === "game"
              ? "tro-choi"
              : e.kind === "venue"
                ? "dia-diem"
                : "hoat-dong",
        )}
      >
        <ArrowLeft size={16} />
        Quay lại {kindLabels[e.kind].toLowerCase()}
      </a>
      <div className="detail-layout">
        <div>
          <div className="eyebrow">
            {kindLabels[e.kind]} · {e.tags.slice(0, 2).join(" · ")}
          </div>
          <h1>{e.title}</h1>
          <p className="lead">{e.summary}</p>
          {e.kind === "venue" && (
            <p className="muted">
              Có nguồn tham khảo · chưa xác nhận trực tiếp sức chứa/giá.{" "}
              {evidenceWarnings(e).join("; ")}
            </p>
          )}
          <div className="detail-stats">
            <span>
              <Users size={18} />
              {e.kind === "venue"
                ? e.verifiedCapacity == null
                  ? "Sức chứa chưa xác nhận"
                  : `Tối đa ${e.verifiedCapacity} người`
                : `${e.people[0]}–${e.people[1]} người`}
            </span>
            <span>
              <Clock3 size={18} />
              {e.duration} phút dự kiến
            </span>
            <span>
              {e.space === "indoor"
                ? "⌂ Trong nhà"
                : e.space === "outdoor"
                  ? "☀ Ngoài trời"
                  : "⌂ Linh hoạt"}
            </span>
          </div>
          <div className="chips">
            {e.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {e.kind==='venue'&&<section className="detail-section" aria-label="Giá công bố theo dịch vụ">
            <h2>Giá công bố theo dịch vụ</h2>
            {priceQuotes.some(q=>q.venueId===e.id&&q.publishState==='approved_reference')?priceQuotes.filter(q=>q.venueId===e.id).map(q=><PriceReference key={q.quoteId} quote={q}/>):<p>Chưa có giá công bố được duyệt cho chi nhánh này. Bạn có thể nhập dự trù riêng trong kèo và hỏi lại cơ sở trước khi đi.</p>}
          </section>}
          <section className="detail-section">
            <h2>
              {e.kind === "game"
                ? "Cách chơi & cách thắng"
                : e.kind === "venue"
                  ? "Trước khi ghé"
                  : e.kind === "song"
                    ? "Để bài hát vào đúng lúc"
                    : "Một buổi như thế nào?"}
            </h2>
            <ol className="steps">
              {e.steps.map((s, i) => (
                <li key={s}>
                  <span>{i + 1}</span>
                  <p>{s}</p>
                </li>
              ))}
            </ol>
          </section>
          {e.props && (
            <section className="detail-section">
              <h2>Chuẩn bị gì?</h2>
              <p>
                {e.props.length
                  ? e.props.join(" · ")
                  : "Không cần đạo cụ. Chỉ cần cả nhóm sẵn sàng tham gia."}
              </p>
            </section>
          )}
          <section className="detail-section">
            <h2>Một vài điều để kèo vui hơn</h2>
            <ul className="tip-list">
              {e.tips.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          {e.kind === "game" && <Timer minutes={Math.min(e.duration, 5)} />}
          <section className="source-section">
            <h3>Nội dung & nguồn tham khảo</h3>
            <p>
              Cập nhật biên tập: {e.updated}.{" "}
              {e.kind !== "venue" && e.kind !== "song"
                ? "Hướng dẫn do Chốt Kèo biên soạn, giá là ngân sách tự dự trù. Không phải báo giá dịch vụ."
                : ""}
            </p>
            {e.sources.map((s) => (
              <div key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                  <ExternalLink size={14} />
                </a>
                <small>
                  {s.scope} Đối chiếu website: {s.checked}.{" "}
                  {s.evidence
                    ? sourceTypeLabels[s.evidence.sourceType]
                    : "Chưa phân loại nguồn"}{" "}
                  ·{" "}
                  {s.evidence?.verification === "directly_confirmed"
                    ? "Xác nhận trực tiếp"
                    : "Có nguồn, chưa xác nhận trực tiếp"}
                  .
                </small>
              </div>
            ))}
            <CorrectionDownload entryId={e.id} title={e.title}/>
          </section>
        </div>
        <aside className="detail-aside">
          <div className={`detail-art ${e.color}`}>
            <span>{e.emoji}</span>
            <i>một chiếc hẹn đáng nhớ</i>
          </div>
          <div className="detail-action">
            <small>
              {e.kind === "venue"
                ? "CHI PHÍ ĐỊA ĐIỂM"
                : "NGÂN SÁCH DỰ TRÙ / NGƯỜI"}
            </small>
            <strong>
              {e.cost
                ? e.cost[1] === 0
                  ? "Không tốn phí"
                  : `${money(e.cost[0])}–${money(e.cost[1])}`
                : "Chưa xác nhận"}
            </strong>
            <button className="btn primary" onClick={() => onAdd(e)}>
              <Plus size={18} />
              {e.kind === "song"
                ? "Thêm vào playlist"
                : "Thêm vào kèo của mình"}
            </button>
            <button className="btn secondary" onClick={() => onSave(e.id)}>
              <Bookmark
                size={17}
                fill={saved.includes(e.id) ? "currentColor" : "none"}
              />
              {saved.includes(e.id) ? "Đã lưu ý tưởng" : "Lưu để dành sau"}
            </button>
            {e.address && (
              <>
                <hr />
                <h3>Hẹn ở đây</h3>
                {e.parentVenueId && (
                  <a
                    className="text-link"
                    href={href(`chi-tiet/${e.parentVenueId}`)}
                  >
                    Trong cùng tòa nhà:{" "}
                    {catalog.find((x) => x.id === e.parentVenueId)?.title}
                  </a>
                )}
                {catalog.some((x) => x.parentVenueId === e.id) && (
                  <div>
                    <h4>Trong cùng tòa nhà</h4>
                    <ul>
                      {catalog
                        .filter((x) => x.parentVenueId === e.id)
                        .map((x) => (
                          <li key={x.id}>
                            <a href={href(`chi-tiet/${x.id}`)}>{x.title}</a>
                          </li>
                        ))}
                    </ul>
                    <p className="muted">
                      Pin chung khu vực; tầng/cửa vào chưa xác minh.
                    </p>
                  </div>
                )}
                <p>{e.address}</p>
                <p className="muted">Khu vực quen gọi: {e.area}</p>
                <MapLink entry={e} />
                <p>{geoLabel(e)}</p>
                <Notice>
                  Đã đối chiếu tên/địa chỉ qua nguồn website. Pin xấp xỉ; chưa
                  khảo sát thực địa. Kiểm tra giá và lịch hoạt động trước khi
                  đi.
                </Notice>
              </>
            )}
          </div>
        </aside>
      </div>
      <section>
        <SectionTitle title="Có thể hội mình cũng thích" link="kham-pha" />
        <div className="entry-grid">
          {catalog
            .filter(
              (x) =>
                x.id !== e.id &&
                (entryRelations(catalog).some(
                  (r) => r.fromId === e.id && r.toId === x.id,
                ) ||
                  x.topic === e.topic),
            )
            .slice(0, 4)
            .map((x) => (
              <EntryCard
                key={x.id}
                entry={x}
                saved={saved.includes(x.id)}
                onSave={onSave}
                onAdd={onAdd}
              />
            ))}
        </div>
      </section>
    </>
  );
}
