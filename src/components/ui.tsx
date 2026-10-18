import {appHref,pathForEntry} from '../domain/routes';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Clock3,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import type { Entry } from "../domain/types";
import { catalog, kindLabels } from "../data/catalog";
import { money } from "../domain/engine";
export const href = (path: string) => {
 const id=path.startsWith('chi-tiet/')?path.slice('chi-tiet/'.length):undefined;
 const entry=id?catalog.find(e=>e.id===id):undefined;
 return entry?pathForEntry(entry,import.meta.env.BASE_URL):appHref(path,import.meta.env.BASE_URL);
};
export function EntryCard({
  entry: e,
  saved,
  onSave,
  onAdd,
}: {
  entry: Entry;
  saved: boolean;
  onSave: (id: string) => void;
  onAdd: (e: Entry) => void;
}) {
  return (
    <article className="entry-card">
      <a
        href={href(`chi-tiet/${e.id}`)}
        className={`card-art ${e.color}`}
        aria-label={`Xem ${e.title}`}
      >
        <span className="art-ring" />
        <span className="art-emoji">{e.emoji}</span>
        <span className="art-spark">✳</span>
        <span className="type-label">{kindLabels[e.kind]}</span>
      </a>
      <button
        className={`save-icon ${saved ? "is-saved" : ""}`}
        aria-label={`${saved ? "Bỏ lưu" : "Lưu"} ${e.title}`}
        onClick={() => onSave(e.id)}
      >
        <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
      </button>
      <div className="card-body">
        <div className="eyebrow">
          {e.area ?? e.tags.slice(0, 2).join(" · ")}
        </div>
        <h3>
          <a href={href(`chi-tiet/${e.id}`)}>{e.title}</a>
        </h3>
        <p>{e.summary}</p>
        <div className="card-meta">
          <span>
            <Users size={14} />
            {e.kind === "venue"
              ? e.verifiedCapacity == null
                ? "Sức chứa chưa xác nhận"
                : `Tối đa ${e.verifiedCapacity} người`
              : `${e.people[0]}–${e.people[1]} người`}
          </span>
          <span>
            <Clock3 size={14} />
            {e.duration} phút
          </span>
        </div>
        <div className="card-bottom">
          <span>
            {e.kind === "song"
              ? e.mode
              : e.cost
                ? e.cost[1] === 0
                  ? "Không tốn phí"
                  : `${money(e.cost[0])}–${money(e.cost[1])}`
                : "Giá chưa xác nhận"}
            {e.cost && e.cost[1] > 0 && <small> /người · dự trù</small>}
          </span>
          <button
            className="round-add"
            onClick={() => onAdd(e)}
            aria-label={`Thêm ${e.title} vào ${e.kind === "song" ? "playlist" : "kèo"}`}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  description,
  link,
  label = "Xem tất cả",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  link?: string;
  label?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && (
        <a className="text-link" href={href(link)}>
          {label}
          <ArrowUpRight size={17} />
        </a>
      )}
    </div>
  );
}
export function Empty({
  title = "Chưa có kết quả phù hợp",
  text = "Thử bỏ bớt một bộ lọc hoặc chọn chủ đề khác nhé.",
  action,
}: {
  title?: string;
  text?: string;
  action?: () => void;
}) {
  return (
    <div className="empty">
      <span>🍃</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="btn secondary" onClick={action}>
          Bỏ bộ lọc
        </button>
      )}
    </div>
  );
}
export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="notice">
      <Check size={17} />
      <div>{children}</div>
    </div>
  );
}
export function MapLink({ entry: e }: { entry: Entry }) {
  return (
    <a
      className="btn secondary"
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.title + " " + e.address)}`}
      target="_blank"
      rel="noreferrer"
    >
      <MapPin size={17} />
      Chỉ đường theo địa chỉ
      <ArrowUpRight size={15} />
    </a>
  );
}
