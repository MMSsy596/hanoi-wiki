import { CategorySelect } from "../components/CategorySelect";
import { geoLabel, trustedGeo } from '../domain/evidence';
import { categories, matchesCategory } from "../data/taxonomy";
import { useMemo, useState } from "react";
import { ArrowUpRight, LocateFixed, MapPin, Plus } from "lucide-react";
import { areas, catalog } from "../data/catalog";
import type { Entry } from "../domain/types";
import { distanceKm, searchEntries } from "../domain/engine";
import { Empty, href, MapLink, Notice } from "../components/ui";
export function Places({
  onAdd,
  initialCategory = "all",
}: {
  onAdd: (e: Entry) => void;
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(
    categories.some((c) => c.id === initialCategory) ? initialCategory : "all",
  );
  const [area, setArea] = useState("all"),
    [query, setQuery] = useState(""),
    [origin, setOrigin] = useState<[number, number]>(),
    [gps, setGps] = useState(""),
    [selected, setSelected] = useState("cong-truc-bach"),
    [live, setLive] = useState(false);
  const entries = useMemo(
    () =>
      searchEntries(
        catalog.filter((e) => e.kind === "venue"),
        query,
      )
        .filter(
          (e) =>
            (area === "all" || e.area === area) && matchesCategory(e, category),
        )
        .sort((a, b) =>
          origin && a.point && b.point
            ? distanceKm(origin, a.point) - distanceKm(origin, b.point)
            : a.title.localeCompare(b.title),
        ),
    [query, area, origin, category],
  );
  const clusters = Array.from(
    entries
      .reduce((map, e) => {
        const point=e.buildingPoint??e.point;
        if(!point)return map;
        const key = point.join(",");
        map.set(key, [...(map.get(key) ?? []), e]);
        return map;
      }, new Map<string, Entry[]>())
      .values(),
  );
  const current = entries.find((e) => e.id === selected) ?? entries[0];
  const currentPoint=current?.buildingPoint??current?.point;
  function locate() {
    if (!navigator.geolocation) {
      setGps("Chưa hỗ trợ vị trí; chọn khu vực thủ công.");
      return;
    }
    setGps("Đang lấy vị trí…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setOrigin([p.coords.latitude, p.coords.longitude]);
        setGps("Đã xếp gần trước theo pin xấp xỉ. Vị trí chỉ giữ trong phiên.");
      },
      () => setGps("Không lấy được vị trí. Bạn vẫn có thể lọc khu vực."),
      { timeout: 10000 },
    );
  }
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">ĐI GẦN THÔI, VUI NHIỀU HƠN</div>
        <h1>Hẹn nhau ở Hà Nội.</h1>
        <p>
          Các địa điểm có nguồn tham khảo để bắt đầu tìm hiểu. Kiểm tra giá và
          giờ hoạt động trước khi đi.
        </p>
      </div>
      <div className="places-toolbar">
        <p>{entries.filter(e=>trustedGeo(e)).length} điểm đạt chuẩn bán kính chính xác. Các điểm khác vẫn khám phá theo khu vực.</p>
        <CategorySelect value={category} onChange={setCategory} />
        <label className="sr-only" htmlFor="place-search">
          Tìm địa điểm
        </label>
        <input
          id="place-search"
          placeholder="Tìm quán, địa chỉ…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label className="sr-only" htmlFor="area">
          Khu vực
        </label>
        <select
          id="area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        >
          <option value="all">Cả nội thành Hà Nội</option>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button className="btn secondary" onClick={locate}>
          <LocateFixed size={17} />
          Gần mình
        </button>
      </div>
      {gps && (
        <p role="status" className="notice">
          {gps}
        </p>
      )}
      <div className="places-layout">
        <div className="places-list">
          <div className="results-bar">
            <span>{entries.length} địa điểm tham khảo</span>
            <span>Pin xấp xỉ</span>
          </div>
          {entries.map((e, i) => (
            <article
              className={`place-row ${current?.id === e.id ? "selected" : ""}`}
              key={e.id}
            >
              <button
                className={`place-thumb ${e.color}`}
                onClick={() => setSelected(e.id)}
                aria-label={`Chọn ${e.title} trên sơ đồ`}
              >
                <span>{e.emoji}</span>
                <small>{i + 1}</small>
              </button>
              <div>
                <div className="eyebrow">
                  {e.area}
                  {origin && e.point
                    ? ` · ~${distanceKm(origin, e.point).toFixed(1)} km*`
                    : ""}
                </div>
                <h3>
                  <a href={href(`chi-tiet/${e.id}`)}>{e.title}</a>
                </h3>
                <p>{e.address}</p>
                <small>{geoLabel(e)}</small>
                <small>
                  {e.availability === "seasonal"
                    ? "Theo mùa / dịp Tết · Xem lịch trước khi đi"
                    : "Giá chưa xác nhận · Nguồn website"}
                </small>
                <div className="place-row-actions">
                  <button
                    onClick={() => setSelected(e.id)}
                    className="text-link"
                  >
                    <MapPin size={13} />
                    Xem trên sơ đồ
                  </button>
                  <button onClick={() => onAdd(e)} className="text-link">
                    <Plus size={14} />
                    Vào kèo
                  </button>
                </div>
              </div>
            </article>
          ))}
          {!entries.length && (
            <Empty text="Khu vực này chưa có điểm đủ nguồn trong kho ban đầu. Thử xem cả nội thành hoặc chọn hoạt động tự tổ chức." />
          )}
        </div>
        <aside className="map-panel">
          <div className="map-canvas">
            <svg
              viewBox="0 0 560 500"
              role="img"
              aria-label="Sơ đồ định hướng tương đối các địa điểm Hà Nội, không dùng để dẫn đường"
            >
              <defs>
                <pattern
                  id="blocks"
                  width="55"
                  height="55"
                  patternUnits="userSpaceOnUse"
                >
                  <rect
                    x="5"
                    y="5"
                    width="40"
                    height="40"
                    rx="5"
                    fill="#e0e2cf"
                  />
                </pattern>
              </defs>
              <rect width="560" height="500" fill="#edeede" />
              <rect width="560" height="500" fill="url(#blocks)" opacity=".7" />
              <path
                d="M345-20q-80 70-10 150t50 160q-60 130 50 230h60q-85-100-36-210t-20-180q-58-85 10-150Z"
                fill="#c4dad1"
              />
              <ellipse
                cx="269"
                cy="80"
                rx="74"
                ry="65"
                fill="#b7d2c5"
                transform="rotate(-25 269 80)"
              />
              <ellipse cx="307" cy="229" rx="7" ry="18" fill="#a7cbb9" />
              <path
                d="M0 160L560 355M0 380L390 0M100 500L430 0M0 260L560 150M0 420L560 250"
                stroke="#fffdf2"
                strokeWidth="10"
              />
              <path
                d="M0 160L560 355M0 380L390 0"
                stroke="#dbc995"
                strokeWidth="3"
              />
              <text x="224" y="81" fill="#50776a" fontSize="14">
                Hồ Tây
              </text>
              <text x="330" y="214" fill="#738878" fontSize="11">
                Hoàn Kiếm
              </text>
              <text x="82" y="352" fill="#738878" fontSize="12">
                Thanh Xuân
              </text>
              <text x="47" y="445" fill="#738878" fontSize="12">
                Hà Đông
              </text>
              <text x="55" y="150" fill="#738878" fontSize="12">
                Cầu Giấy
              </text>
              {clusters.map((cluster, i) => {
                const e =
                  cluster.find((e) => e.id === current?.id) ?? cluster[0];
                const activate = () =>
                  setSelected(
                    cluster[
                      (cluster.findIndex((x) => x.id === current?.id) + 1) %
                        cluster.length
                    ].id,
                  );
                const point=e.buildingPoint??e.point!;
                const x = ((point[1] - 105.75) / 0.15) * 480 + 20,
                  y = ((21.09 - point[0]) / 0.13) * 430 + 25;
                return (
                  <g
                    key={e.id}
                    transform={`translate(${x},${y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Chọn cụm ${cluster.length} địa điểm gần ${e.title}`}
                    onClick={activate}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        activate();
                      }
                    }}
                  >
                    <circle
                      r={current?.id === e.id ? 22 : 17}
                      fill={current?.id === e.id ? "#d87951" : "#205947"}
                      stroke="#fffdf4"
                      strokeWidth="4"
                    />
                    <text
                      textAnchor="middle"
                      dy="5"
                      fill="white"
                      fontSize="13"
                      fontWeight="bold"
                    >
                      {cluster.length > 1 ? `${cluster.length}+` : i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
            <span className="map-label">
              SƠ ĐỒ MINH HỌA · KHÔNG DÙNG DẪN ĐƯỜNG
            </span>
          </div>
          {current && (
            <div className="map-selection">
              <div className="eyebrow">ĐỊA ĐIỂM ĐANG CHỌN</div>
              <h3>
                {current.emoji} {current.title}
              </h3>
              <p>{current.address}</p>
              <p>{geoLabel(current)}</p>
              <MapLink entry={current} />
              {!currentPoint&&<p>Chưa có pin để vẽ bản đồ. Bạn vẫn có thể tìm theo địa chỉ và khu vực.</p>}
              {currentPoint&&<button className="text-link" onClick={() => setLive(!live)}>
                {live ? "Ẩn bản đồ OSM" : "Mở bản đồ nền OpenStreetMap"}
                <ArrowUpRight size={15} />
              </button>}
              {live && currentPoint && (
                <>
                  <iframe
                    title={`Bản đồ OSM gần ${current.title}`}
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${currentPoint![1] - 0.015}%2C${currentPoint![0] - 0.01}%2C${currentPoint![1] + 0.015}%2C${currentPoint![0] + 0.01}&layer=mapnik&marker=${currentPoint![0]}%2C${currentPoint![1]}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <small>
                    © OpenStreetMap contributors · Pin xấp xỉ do biên tập,
                    không phải tọa độ đã kiểm chứng.
                  </small>
                </>
              )}
            </div>
          )}
          <Notice>
            * Khoảng cách ước tính đường chim bay tới pin xấp xỉ, không phải
            quãng đường hay thời gian đi xe. Không dùng để lọc bán kính chính
            xác.
          </Notice>
        </aside>
      </div>
    </>
  );
}
