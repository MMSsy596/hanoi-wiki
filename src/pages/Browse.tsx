import { CategorySelect } from "../components/CategorySelect";
import {
  categories,
  categoryGroups,
  matchesCategory,
  matchesTopic,
} from "../data/taxonomy";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  catalog,
  topics,
  areas,
  kindLabels,
  collections,
} from "../data/catalog";
import type { Entry, Kind } from "../domain/types";
import { Empty, EntryCard, href, SectionTitle } from "../components/ui";
import { searchEntries } from "../domain/engine";
export function Browse({
  kind,
  topic,
  collection,
  initialQuery = "",
  initialCategory = "all",
  saved,
  onSave,
  onAdd,
}: {
  kind?: Kind;
  topic?: string;
  collection?: string;
  initialQuery?: string;
  initialCategory?: string;
  saved: string[];
  onSave: (id: string) => void;
  onAdd: (e: Entry) => void;
}) {
  const [category, setCategory] = useState(
    categories.some(
      (c) =>
        c.id === initialCategory &&
        (!topic ||
          !categoryGroups.some((g) => g.id === topic) ||
          c.group === topic),
    )
      ? initialCategory
      : "all",
  );
  const [query, setQuery] = useState(initialQuery),
    [type, setType] = useState(kind ?? "all"),
    [people, setPeople] = useState(""),
    [space, setSpace] = useState("all"),
    [mood, setMood] = useState("all"),
    [era, setEra] = useState("all"),
    [mode, setMode] = useState("all"),
    [props, setProps] = useState(false),
    [area, setArea] = useState("all"),
    [minutes, setMinutes] = useState("all"),
    [budget, setBudget] = useState("all");
  const t = topics.find((t) => t.id === topic),
    c = collections.find((c) => c.id === collection);
  const reset = () => {
    setQuery("");
    setCategory("all");
    setType(kind ?? "all");
    setPeople("");
    setSpace("all");
    setMood("all");
    setEra("all");
    setMode("all");
    setProps(false);
    setArea("all");
    setMinutes("all");
    setBudget("all");
  };
  const entries = useMemo(
    () =>
      searchEntries(catalog, query).filter(
        (e) =>
          (type === "all" || e.kind === type) &&
          (!topic || matchesTopic(e, topic)) &&
          matchesCategory(e, category) &&
          (!c || c.ids.includes(e.id)) &&
          (!people || (+people >= e.people[0] && +people <= e.people[1])) &&
          (space === "all" || e.space === space || e.space === "either") &&
          (mood === "all" || e.tags.includes(mood)) &&
          (era === "all" || e.era === era) &&
          (mode === "all" || e.mode === mode) &&
          (!props || e.props?.length === 0) &&
          (area === "all" || e.area === area) &&
          (minutes === "all" || e.duration <= +minutes) &&
          (budget === "all" || (e.cost !== null && e.cost[1] <= +budget)),
      ),
    [
      query,
      category,
      type,
      topic,
      c,
      people,
      space,
      mood,
      era,
      mode,
      props,
      area,
      minutes,
      budget,
    ],
  );
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">WIKI CHO NHỮNG LẦN GẶP NHAU</div>
        <h1>
          {c?.title ??
            t?.name ??
            (kind
              ? {
                  song: "Bài nào cho đúng mood?",
                  game: "Chơi một trò, thân thêm chút.",
                  activity: "Hôm nay thử điều gì?",
                  venue: "Những chỗ hẹn ở Hà Nội",
                }[kind]
              : "Khám phá một kèo mới")}
        </h1>
        <p>
          {c?.subtitle ??
            t?.description ??
            "Tìm ý tưởng hợp với hội mình. Không cần đăng nhập, cứ thoải mái khám phá."}
        </p>
      </div>
      <div className="browse-layout">
        <aside className="filters">
          <h3>
            <SlidersHorizontal size={17} />
            Lọc cho đúng kèo<button onClick={reset}>Đặt lại</button>
          </h3>
          {(!kind || kind === "venue") && (
            <CategorySelect
              value={category}
              onChange={setCategory}
              group={
                categoryGroups.some((g) => g.id === topic) ? topic : undefined
              }
            />
          )}
          {!kind && (
            <label>
              Loại nội dung
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Kind)}
              >
                <option value="all">Tất cả nội dung</option>
                {Object.entries(kindLabels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Số người
            <input
              type="number"
              min="1"
              max="100"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              placeholder="Ví dụ: 4"
            />
          </label>
          <label>
            Không gian
            <select value={space} onChange={(e) => setSpace(e.target.value)}>
              <option value="all">Trong nhà & ngoài trời</option>
              <option value="indoor">Trong nhà</option>
              <option value="outdoor">Ngoài trời</option>
            </select>
          </label>
          <label>
            Mood của nhóm
            <select value={mood} onChange={(e) => setMood(e.target.value)}>
              <option value="all">Mood nào cũng được</option>
              {[
                "chill",
                "sôi động",
                "hẹn hò",
                "hoài niệm",
                "tâm sự",
                "sáng tạo",
                "tiết kiệm",
                "ngày mưa",
                "bạn mới",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {(kind === "song" || type === "song") && (
            <>
              <label>
                Quen thuộc với
                <select value={era} onChange={(e) => setEra(e.target.value)}>
                  <option value="all">Mọi thế hệ</option>
                  {["8x", "9x", "2k"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Cách hát
                <select value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="all">Tất cả</option>
                  {["solo", "song ca", "nhóm"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </>
          )}
          {(kind === "venue" || type === "venue") && (
            <label>
              Khu vực quen gọi
              <select value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="all">Cả nội thành</option>
                {areas.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            Thời lượng tối đa
            <select
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            >
              <option value="all">Không giới hạn</option>
              {[15, 30, 60, 90, 120, 180].map((v) => (
                <option key={v} value={v}>
                  {v} phút
                </option>
              ))}
            </select>
          </label>
          <label>
            Dự trù / người
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="all">Kể cả chưa rõ chi phí</option>
              <option value="0">Miễn phí</option>
              {[50000, 100000, 200000, 300000].map((v) => (
                <option key={v} value={v}>
                  Tối đa {v / 1000}k
                </option>
              ))}
            </select>
          </label>
          {(kind === "game" || type === "game") && (
            <label className="check">
              <input
                type="checkbox"
                checked={props}
                onChange={(e) => setProps(e.target.checked)}
              />
              Không cần đạo cụ
            </label>
          )}
          <p className="filter-note">
            Các điều kiện được kết hợp. Giá dự trù không thay cho giá vé hoặc
            báo giá của địa điểm.
          </p>
        </aside>
        <div>
          <div className="search-field">
            <Search size={20} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Tìm trong wiki"
              placeholder={
                kind === "song"
                  ? "Tên bài, nghệ sĩ, song ca…"
                  : "Tìm có dấu hoặc không dấu…"
              }
            />
            {query && (
              <button aria-label="Xóa tìm kiếm" onClick={() => setQuery("")}>
                <X size={16} />
              </button>
            )}
          </div>
          <div className="results-bar">
            <span>
              <strong>{entries.length}</strong> ý tưởng phù hợp
            </span>
            <span>Biên tập cho Hà Nội</span>
          </div>
          {entries.length ? (
            <div className="entry-grid browse-grid">
              {entries.map((e) => (
                <EntryCard
                  key={e.id}
                  entry={e}
                  saved={saved.includes(e.id)}
                  onSave={onSave}
                  onAdd={onAdd}
                />
              ))}
            </div>
          ) : (
            <Empty action={reset} />
          )}
        </div>
      </div>
    </>
  );
}
export function CollectionIndex() {
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">ĐÃ GOM SẴN CHO HỘI MÌNH</div>
        <h1>Mỗi dịp, một bộ ý tưởng.</h1>
        <p>
          Tuyển tập biên tập theo tình huống. Chọn một bộ và sửa thành kèo của
          bạn.
        </p>
      </div>
      <div className="collection-grid">
        {collections.map((c) => (
          <a
            key={c.id}
            className={`collection-card ${c.color}`}
            href={href(`bo-suu-tap/${c.id}`)}
          >
            <span className="collection-art">{c.emoji}</span>
            <div>
              <small>{c.ids.length} Ý TƯỞNG</small>
              <h3>{c.title}</h3>
              <p>{c.subtitle}</p>
            </div>
          </a>
        ))}
      </div>
      <SectionTitle title="Còn muốn tự khám phá?" link="kham-pha" />
    </>
  );
}
