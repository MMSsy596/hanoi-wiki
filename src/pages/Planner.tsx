import {GroupBudget} from '../components/GroupBudget';
import {BudgetTransfer} from '../components/BudgetTransfer';
import {useBudgetDraft} from '../domain/useBudgetDraft';
import type {BudgetDraft,PlannerBudgetRequest} from '../domain/budget';
import {cloneBudget} from '../domain/budgetStorage';
import {validBudgetDraft} from '../domain/budgetStorage';
import type {PriceSelection} from '../domain/pricing';
import {nextStopStart} from '../domain/planSafety';
import {unpackBudget} from '../domain/budgetShare';
import {emptyBudget,budgetSummary,budgetRevision} from '../domain/budget';
import {priceQuotes} from '../data/priceQuotes';
import {ScenarioProposals} from '../components/ScenarioProposals';
import {trustedGeo} from '../domain/evidence';
import { packPlan, unpackPlan } from "../domain/share";
import { recommendationGroups } from "../domain/discovery";
import { planWarnings, reorderStops } from "../domain/planSafety";
import { CategorySelect } from "../components/CategorySelect";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarPlus,
  Check,
  Download,
  MapPin,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { areas, catalog } from "../data/catalog";
import type { Context, Entry, Plan, Stop } from "../domain/types";
import {
  calendar,
  decodePlan,
  download,
  encodePlan,
  money,
  planErrors,
  recommend,
  time,
  totals,
  validPlan,
} from "../domain/engine";
import { Empty, href, Notice } from "../components/ui";
const inputInteger = (value: string, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(Number(value) || min)));
export function Planner({
  onAdd,
  onToast,
  onAppendOutline,
  plan,
  budget,
}: {
  plan:Plan;
  budget?:BudgetDraft;
  onAppendOutline?: (
    entries: Entry[],
    people: number,
    constraints: Plan["constraints"],
    selections?:Record<string,PriceSelection[]>,
    request?:PlannerBudgetRequest,
  ) => boolean;
  onAdd: (e: Entry, people?: number, constraints?: Plan["constraints"],request?:PlannerBudgetRequest) => void;
  onToast: (s: string) => void;
}) {
  const [context, setContext] = useState<Context>({
    people: 4,
    budget: 150000,
    minutes: 180,
    area: "all",
    space: "any",
    mood: "all",
    kind: "any",
    age: 18,
    strictBudget: true,
  });
  const [show, setShow] = useState(false);
  const [budgetView,setBudgetView]=useState<'group'|'per_person'>('per_person');
  const displayedGroupBudget=context.budget*(context.budgetMode==='group'?1:context.people);
  const [explore, setExplore] = useState(false);
  const [gps, setGps] = useState("");
  const patch = (v: Partial<Context>) => {
    setContext((c) => ({ ...c, ...v }));
    setShow(false);
    setExplore(false);
  };
  const groups = useMemo(
    () => recommendationGroups(catalog, context),
    [context],
  );
  const suggestions = groups.strict;
  const proposalPricing=useMemo(()=>{
    const draft=budget??emptyBudget(plan);
    return {quotes:priceQuotes,selectionsByVenue:Object.fromEntries(draft.stops.map(s=>[s.entryId,s.selections])),date:plan.date,start:nextStopStart(plan.stops,plan.constraints?.bufferMinutes??15),calendar:draft.calendar,ticketCounts:draft.ticketCounts,existing:{plan,draft}};
  },[plan,budget]);
  const budgetRequest:PlannerBudgetRequest={budgetValue:context.budget,budgetBasis:context.budgetMode??'per_person',strictBudget:context.strictBudget,revision:budgetRevision(plan,budget)};
  function locate() {
    if (!navigator.geolocation) {
      setGps("Trình duyệt chưa hỗ trợ vị trí. Chọn khu vực thủ công nhé.");
      return;
    }
    setGps("Đang lấy vị trí…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        patch({ origin: [p.coords.latitude, p.coords.longitude] });
        setGps("Đã lấy vị trí cho phiên này. Không lưu vào link hay thiết bị.");
      },
      () =>
        setGps("Không lấy được vị trí. Bạn vẫn có thể chọn khu vực bên dưới."),
      { timeout: 10000, maximumAge: 60000 },
    );
  }
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">TỪ “ĐI ĐÂU?” ĐẾN “GẶP NHAU NHÉ!”</div>
        <h1>Hội mình muốn một kèo thế nào?</h1>
        <p>Vài lựa chọn nhỏ để tìm được ý tưởng hợp cả nhóm.</p>
      </div>
      <div className="planner-layout">
        <form
          className="panel planner-form"
          onSubmit={(e) => {
            e.preventDefault();
            setShow(true);
            if (!context.strictBudget) setExplore(true);
          }}
        >
          <h2>
            <span className="step-dot">1</span>Cho tụi mình biết một chút
          </h2>
          <div className="form-grid">
            <label>
              Hội mình có mấy người?
              <input
                type="number"
                min="1"
                max="100"
                required
                value={context.people}
                onChange={(e) => patch({ people: +e.target.value })}
              />
            </label>
            <label>
              {budgetView==='group'?'Ngân sách cả nhóm (đ)':'Ngân sách mỗi người (đ)'}
              <input
                type="number"
                min="0"
                max="100000000"
                step="1"
                required
                value={budgetView==='group'?displayedGroupBudget:Math.floor(displayedGroupBudget/Math.max(1,context.people))}
                onChange={(e) => patch({ budget: +e.target.value,budgetMode:budgetView })}
              />
            </label>
            <label>Phạm vi ngân sách<select value={budgetView} onChange={e=>setBudgetView(e.target.value as 'group'|'per_person')}><option value="per_person">Đầu người</option><option value="group">Cả nhóm</option></select></label>
            {budgetView==='per_person'&&displayedGroupBudget%Math.max(1,context.people)!==0&&<small>Giữ nguyên quỹ nhóm {money(displayedGroupBudget)}; số bình quân hiển thị làm tròn xuống, chưa thay đổi ngân sách.</small>}
            <label>
              Có bao nhiêu thời gian?
              <select
                value={context.minutes}
                onChange={(e) => patch({ minutes: +e.target.value })}
              >
                {[30, 60, 90, 120, 180, 240, 480].map((n) => (
                  <option key={n} value={n}>
                    {n / 60 >= 1 ? `${n / 60} giờ` : `${n} phút`}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tuổi người nhỏ nhất
              <input
                type="number"
                min="1"
                max="100"
                value={context.age}
                onChange={(e) => patch({ age: +e.target.value })}
              />
            </label>
            <label>
              Khu vực quen gọi
              <select
                value={context.area}
                onChange={(e) => patch({ area: e.target.value })}
              >
                <option value="all">Cả nội thành Hà Nội</option>
                {areas.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <label>
              Thích làm gì?
              <select
                value={context.kind}
                onChange={(e) =>
                  patch({ kind: e.target.value as Context["kind"] })
                }
              >
                <option value="any">Gợi ý cho mình</option>
                <option value="activity">Hoạt động</option>
                <option value="game">Trò chơi</option>
                <option value="venue">Địa điểm</option>
              </select>
            </label>
          </div>
          <CategorySelect
            value={context.categoryId ?? "all"}
            onChange={(categoryId) => patch({ categoryId })}
          />
          <fieldset>
            <legend>Không gian</legend>
            <div className="segmented">
              {[
                ["any", "Linh hoạt"],
                ["indoor", "Trong nhà"],
                ["outdoor", "Ngoài trời"],
              ].map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  className={context.space === v ? "active" : ""}
                  onClick={() => patch({ space: v as Context["space"] })}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            Mood hôm nay
            <select
              value={context.mood}
              onChange={(e) => patch({ mood: e.target.value })}
            >
              <option value="all">Mood nào cũng được</option>
              {[
                "chill",
                "sôi động",
                "hẹn hò",
                "sáng tạo",
                "tiết kiệm",
                "ngày mưa",
                "bạn mới",
                "hoài niệm",
              ].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={context.strictBudget}
              onChange={(e) => {
                patch({ strictBudget: e.target.checked });
                setExplore(!e.target.checked);
              }}
            />
            Chỉ nhận ý tưởng có dự trù trong ngân sách
          </label>
          <p className="muted">
            Bỏ chọn để xem cả địa điểm chưa có giá. Mỗi ý tưởng được lọc riêng,
            tổng chi phí của cả buổi sẽ tính trong kèo.
          </p>
          <button type="button" className="text-link" onClick={locate}>
            <MapPin size={16} />
            Dùng vị trí trong phiên này
          </button>
          {gps && (
            <p className="muted" role="status">
              {gps}
            </p>
          )}
          {context.origin && (
            <label>
              Bán kính địa điểm
              <select
                value={context.radius ?? 0}
                disabled={!catalog.some(e=>trustedGeo(e))}
                onChange={(e) =>
                  patch({ radius: +e.target.value || undefined })
                }
              >
                <option value="0">Không lọc theo bán kính</option>
                {[2, 5, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} km · chỉ tọa độ đã kiểm chứng
                  </option>
                ))}
              </select>
              {!catalog.some(e=>trustedGeo(e)) && <small>Chưa có điểm đạt chuẩn tọa độ còn hạn. Tạm dùng khu vực; bán kính chính xác chưa khả dụng.</small>}
            </label>
          )}
          <button className="btn primary wide" type="submit">
            <Sparkles size={18} />
            Tìm kèo hợp hội
            <ArrowRight size={18} />
          </button>
        </form>
        <div className="suggestions">
          <h2>
            <span className="step-dot">2</span>Chọn ý tưởng, tạo kỷ niệm
          </h2>
          <p><a className="text-link" href={href('binh-chon')}>Cả hội chưa thống nhất? Bình chọn trên cùng thiết bị →</a></p>
          {(plan.stops.length>0||!!budget?.extras.length)&&<p className="warning">Giữ quỹ kèo hiện tại {money(budgetSummary(plan,budget??emptyBudget(plan),priceQuotes).budget)} khi thêm ý tưởng. Muốn thay quỹ, chỉnh tại Kèo của mình rồi tạo lại gợi ý.</p>}
          <ScenarioProposals key={JSON.stringify([context,explore,proposalPricing])} context={context} explore={explore} plan={plan} pricing={proposalPricing} budgetRequest={budgetRequest} onAppend={onAppendOutline}/>
          {!show ? (
            <div className="planner-wait">
              <span>✳</span>
              <h3>Một chiếc kèo sắp thành hình.</h3>
              <p>
                Điền vài điều bên cạnh, tụi mình sẽ ghép những ý tưởng có lý do
                phù hợp.
              </p>
              <div className="mini-chips">
                <span>Không ép uống</span>
                <span>Không cần tài khoản</span>
                <span>Tự do sửa kèo</span>
              </div>
            </div>
          ) : (
            <>
              <div className="results-bar">
                <span>
                  <strong>{suggestions.length}</strong> ý tưởng có dự trù trong
                  ngân sách · {groups.exploratory.length} lựa chọn cần xác nhận
                </span>
                <a href={href("keo")}>Xem kèo của mình →</a>
              </div>
              {!suggestions.length ? (
                <Empty text="Chưa có ý tưởng đáp ứng đủ ràng buộc đã biết. Quán chưa có giá hoặc sức chứa không nằm trong danh sách theo ngân sách. Bấm chế độ khám phá bên dưới để xem riêng, không tự nới điều kiện." />
              ) : (
                suggestions.slice(0, 12).map(({ entry: e, reasons }, i) => (
                  <article className="suggestion-card" key={e.id}>
                    <div className={`suggestion-emoji ${e.color}`}>
                      {e.emoji}
                    </div>
                    <div>
                      <small>
                        GỢI Ý {String(i + 1).padStart(2, "0")} · {e.duration}{" "}
                        PHÚT
                      </small>
                      <h3>
                        <a href={href(`chi-tiet/${e.id}`)}>{e.title}</a>
                      </h3>
                      <ul>
                        {reasons.map((r) => (
                          <li key={r}>
                            <Check size={13} />
                            {r}
                          </li>
                        ))}
                      </ul>
                      <button
                        className="text-link"
                        onClick={() => {
                          onAdd(e, context.people, {
                            budgetPerPerson: context.budgetMode==='group'?Math.floor(context.budget/context.people):context.budget,
                            minutes: context.minutes,
                            bufferMinutes: 15,
                          },budgetRequest);
                        }}
                      >
                        <Plus size={15} />
                        Thêm vào lịch trình
                      </button>
                    </div>
                  </article>
                ))
              )}
              {groups.exploratory.length > 0 && (
                <section className="panel" aria-label="Khám phá cần xác nhận">
                  <h3>
                    {groups.exploratory.length} lựa chọn chưa đủ giá / sức chứa
                  </h3>
                  {!explore ? (
                    <button
                      className="btn secondary"
                      onClick={() => setExplore(true)}
                    >
                      Xem địa điểm chưa xác nhận giá
                    </button>
                  ) : (
                    <>
                      <p className="warning">
                        Đây là lựa chọn để tìm hiểu. Chưa bảo đảm ngân sách hoặc
                        sức chứa; cần liên hệ trước khi chốt.
                      </p>
                      {groups.exploratory
                        .slice(0, 12)
                        .map(({ entry: e, reasons }) => (
                          <article className="suggestion-card" key={e.id}>
                            <div>
                              <h3>
                                <a href={href(`chi-tiet/${e.id}`)}>
                                  {e.emoji} {e.title}
                                </a>
                              </h3>
                              <ul>
                                {reasons.map((r) => (
                                  <li key={r}>{r}</li>
                                ))}
                              </ul>
                              <button
                                className="text-link"
                                onClick={() =>
                                  onAdd(e, context.people, {
                                    budgetPerPerson: context.budgetMode==='group'?Math.floor(context.budget/context.people):context.budget,
                                    minutes: context.minutes,
                                    bufferMinutes: 15,
                                  },{...budgetRequest,strictBudget:false})
                                }
                              >
                                Thêm vào lịch trình
                              </button>
                            </div>
                          </article>
                        ))}
                    </>
                  )}
                </section>
              )}
              {context.origin && context.radius && (
                <Notice>
                  Kho địa điểm ban đầu có pin xấp xỉ, chưa đủ điều kiện lọc bán
                  kính chính xác. Chọn khu vực hoặc bỏ bán kính để xem các điểm
                  tham khảo.
                </Notice>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
export function PlanPage({
  plan,
  setPlan,
  onToast,
  shared = false,
  initialBudget,
  onBudgetClone,
  onDraftChange,
}: {
  plan: Plan;
  setPlan: (p: Plan) => void;
  onToast: (s: string) => void;
  shared?: boolean;
  initialBudget?:BudgetDraft;
  onBudgetClone?:(p:Plan,d:BudgetDraft)=>void;
  onDraftChange?:(d:BudgetDraft)=>void;
}) {
  const [share, setShare] = useState(""),
    [expense, setExpense] = useState(""),
    [payers, setPayers] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const {draft:budgetDraft,setDraft:setBudgetDraft,storageError:budgetStorageError}=useBudgetDraft(plan,shared,initialBudget);
  useEffect(()=>{if(!shared&&validBudgetDraft(budgetDraft,plan))onDraftChange?.(budgetDraft);},[budgetDraft,plan,shared]);
  const detailed=budgetSummary(plan,budgetDraft,priceQuotes);
  const total = {min:detailed.min,max:detailed.max,unknown:detailed.unknown.length},
    errors = planErrors(plan),
    warnings = planWarnings(plan, catalog).filter(w=>!budgetDraft.stops.length||(!w.startsWith('Dự trù đã biết')&&!w.includes('điểm chưa rõ chi phí')));
  const patchStop = (id: string, p: Partial<Stop>) =>
    setPlan({
      ...plan,
      stops: plan.stops.map((s) => (s.id === id ? { ...s, ...p } : s)),
    });
  function move(i: number, delta: number) {
    const list = [...plan.stops];
    [list[i], list[i + delta]] = [list[i + delta], list[i]];
    setPlan({ ...plan, stops: reorderStops(plan.stops, i, delta) });
  }

  async function sharePlan() {
    if (errors.length) {
      onToast("Sửa các thời gian trùng trước khi chia sẻ nhé.");
      return;
    }
    const encoded = await packPlan(plan);
    if (encoded.length > 4000) {
      onToast("Kèo quá dài để chia sẻ bằng link. Hãy xuất JSON.");
      return;
    }
    const url = `${location.origin}${import.meta.env.BASE_URL}#/chia-se/${encoded}`;
    setShare(url);
    try {
      await navigator.clipboard.writeText(url);
      onToast("Đã sao chép link kèo!");
    } catch {
      onToast("Link đã tạo. Bạn có thể chọn và sao chép bên dưới.");
    }
  }
  async function importFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 100000) {
      onToast("Tệp quá lớn. Tối đa 100 KB.");
      return;
    }
    try {
      const p = JSON.parse(await file.text());
      if (!validPlan(p)) throw Error();
      setPlan(p);
      onToast("Đã nhập kèo hợp lệ.");
    } catch {
      onToast("Tệp không đúng cấu trúc kèo. Dữ liệu hiện tại được giữ lại.");
    }
  }
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">
          {shared
            ? "MỘT CHIẾC HẸN ĐƯỢC GỬI ĐẾN BẠN"
            : "TỪ Ý TƯỞNG ĐẾN LỊCH HẸN"}
        </div>
        <h1>{shared ? plan.title : "Kèo của hội mình"}</h1>
        <p>
          {shared
            ? "Đây là bản chụp tại lúc chia sẻ. Lưu một bản riêng để chỉnh theo ý bạn."
            : "Sắp xếp, sửa và gửi nhóm. Kế hoạch tự lưu trên thiết bị này."}
        </p>
      </div>
      {shared && (
        <Notice>
          Link này chỉ để đọc, không sửa kèo của người gửi. Ai có link đều xem
          được nội dung; bản tĩnh không hỗ trợ thu hồi link.
        </Notice>
      )}
      <div className="plan-layout">
        <div>
          <div className="panel">
            <div className="form-grid">
              <label>
                Tên kèo
                <input
                  maxLength={120}
                  value={plan.title}
                  readOnly={shared}
                  onChange={(e) => setPlan({ ...plan, title: e.target.value })}
                />
              </label>
              <label>
                Ngày hẹn
                <input
                  type="date"
                  value={plan.date}
                  readOnly={shared}
                  onChange={(e) => {
                    const next = { ...plan, date: e.target.value };
                    if (validPlan(next)) setPlan(next);
                  }}
                />
              </label>
              <label>
                Số người
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={plan.people}
                  readOnly={shared}
                  onChange={(e) =>
                    setPlan({
                      ...plan,
                      people: inputInteger(e.target.value, 1, 100),
                    })
                  }
                />
              </label>
            </div>
          </div>
          {!shared && (
            <div className="panel form-grid">
              <label>
                Ngân sách cả buổi / người (đ)
                <input
                  type="number"
                  min="0"
                  max="100000000"
                  value={plan.constraints?.budgetPerPerson ?? ""}
                  onChange={(e) =>
                    setPlan({
                      ...plan,
                      constraints: {
                        ...plan.constraints,
                        budgetPerPerson:
                          e.target.value === ""
                            ? undefined
                            : inputInteger(e.target.value, 0, 100000000),
                      },
                    })
                  }
                />
              </label>
              <label>
                Khoảng đệm tự nhập (phút, không phải ETA)
                <input
                  type="number"
                  min="0"
                  max="240"
                  value={plan.constraints?.bufferMinutes ?? 15}
                  onChange={(e) =>
                    setPlan({
                      ...plan,
                      constraints: {
                        ...plan.constraints,
                        bufferMinutes: inputInteger(e.target.value, 0, 240),
                      },
                    })
                  }
                />
              </label>
              <button
                className="btn secondary"
                onClick={() =>
                  setPlan({
                    ...plan,
                    stops: [...plan.stops].sort((a, b) => a.start - b.start),
                  })
                }
              >
                Sắp điểm dừng theo giờ
              </button>
            </div>
          )}
          {warnings.length > 0 && (
            <div className="warning" role="status">
              <strong>Cần kiểm tra trước khi chốt</strong>
              <ul>
                {warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="timeline">
            {plan.stops.map((s, i) => {
              const entry = catalog.find((e) => e.id === s.entryId);
              return (
                <article
                  className="stop-card"
                  key={s.id}
                  draggable={!shared}
                  onDragStart={() => setDragIndex(i)}
                  onDragOver={(e) => {
                    if (!shared) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (!shared && dragIndex !== null && dragIndex !== i) {
                      const list = [...plan.stops];
                      const [item] = list.splice(dragIndex, 1);
                      list.splice(i, 0, item);
                      setPlan({ ...plan, stops: list });
                    }
                    setDragIndex(null);
                  }}
                >
                  <div className="stop-index">{i + 1}</div>
                  <div className="stop-top">
                    <span>
                      {time(s.start)} — {time(s.start + s.duration)}
                    </span>
                    {!shared && (
                      <div>
                        <button
                          className="icon-btn"
                          aria-label={`Đưa ${s.title} lên`}
                          disabled={i === 0}
                          onClick={() => move(i, -1)}
                        >
                          <ArrowUp size={16} />
                        </button>
                        <button
                          className="icon-btn"
                          aria-label={`Đưa ${s.title} xuống`}
                          disabled={i === plan.stops.length - 1}
                          onClick={() => move(i, 1)}
                        >
                          <ArrowDown size={16} />
                        </button>
                        <button
                          className="icon-btn danger"
                          aria-label={`Xóa ${s.title}`}
                          onClick={() =>
                            setPlan({
                              ...plan,
                              stops: plan.stops.filter((x) => x.id !== s.id),
                            })
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                  <h3>
                    {entry?.emoji ?? "📍"} {s.title}
                  </h3>
                  {entry?.status !== "published" && (
                    <p className="warning">
                      Nội dung gốc không còn khả dụng; kiểm tra lại điểm hẹn
                      này.
                    </p>
                  )}
                  {!shared && (
                    <div className="form-grid compact">
                      <label>
                        Bắt đầu
                        <input
                          type="time"
                          value={time(s.start)}
                          onChange={(e) => {
                            if (e.target.value) {
                              const [h, m] = e.target.value
                                .split(":")
                                .map(Number);
                              patchStop(s.id, { start: h * 60 + m });
                            }
                          }}
                        />
                      </label>
                      <label>
                        Thời lượng (phút)
                        <input
                          type="number"
                          min="1"
                          max="720"
                          value={s.duration}
                          onChange={(e) =>
                            patchStop(s.id, {
                              duration: inputInteger(e.target.value, 1, 720),
                            })
                          }
                        />
                      </label>
                      {budgetDraft.stops.some(choice=>choice.stopId===s.id&&choice.entryId===s.entryId)?<p>Chi phí điểm này lấy từ bảng chi tiết theo đơn vị bên cạnh. Số v1/người được giữ để tương thích, không cộng lần nữa.</p>:<>
                      <label>
                        Dự trù thấp / người
                        <input
                          type="number"
                          min="0"
                          max="100000000"
                          placeholder="Chưa rõ"
                          value={s.cost?.[0] ?? ""}
                          onChange={(e) => {
                            const v = inputInteger(
                              e.target.value,
                              0,
                              100000000,
                            );
                            patchStop(s.id, {
                              cost:
                                e.target.value === ""
                                  ? null
                                  : [v, Math.max(v, s.cost?.[1] ?? v)],
                            });
                          }}
                        />
                      </label>
                      <label>
                        Dự trù cao / người
                        <input
                          type="number"
                          min="0"
                          max="100000000"
                          placeholder="Chưa rõ"
                          value={s.cost?.[1] ?? ""}
                          onChange={(e) => {
                            const v = inputInteger(
                              e.target.value,
                              0,
                              100000000,
                            );
                            patchStop(s.id, {
                              cost:
                                e.target.value === ""
                                  ? null
                                  : [Math.min(v, s.cost?.[0] ?? v), v],
                            });
                          }}
                        />
                      </label>
                      </>}
                    </div>
                  )}
                  <label>
                    Ghi chú
                    <textarea
                      maxLength={1000}
                      value={s.note}
                      readOnly={shared}
                      onChange={(e) =>
                        patchStop(s.id, { note: e.target.value })
                      }
                      placeholder="Điểm hẹn, ai mang gì, khoản cần hỏi lại…"
                    />
                  </label>
                  <small className="muted">
                    {budgetDraft.stops.some(choice=>choice.stopId===s.id)
                      ? "Chi phí được tính theo các khoản trong bảng dự trù chi tiết."
                      : s.cost
                      ? `${money(s.cost[0])}–${money(s.cost[1])}/người · dự trù`
                      : "Chi phí chưa rõ, không tính là 0đ."}
                  </small>
                </article>
              );
            })}
          </div>
          {!plan.stops.length && (
            <Empty
              title="Kèo đang chờ một ý tưởng"
              text="Ghé khám phá hoặc nhận gợi ý, rồi bấm dấu + để thêm vào đây."
            />
          )}
          {!shared && (
            <a href={href("kham-pha")} className="add-stop">
              <Plus size={19} />
              Thêm một ý tưởng vào kèo
            </a>
          )}
          {errors.length > 0 && (
            <div className="warning" role="alert">
              {errors.map((e) => (
                <p key={e}>{e}</p>
              ))}
              <p>
                Chừa thời gian di chuyển giữa các điểm. App chưa có dự báo thời
                gian đi đường.
              </p>
            </div>
          )}
        </div>
        <aside>
          <GroupBudget plan={plan} draft={budgetDraft} setDraft={setBudgetDraft} shared={shared}/>
          {!shared&&!validBudgetDraft(budgetDraft,plan)&&<p role="alert" className="warning">Dự trù đang có trường chưa hợp lệ. Sửa tên khoản, số nguyên, khoảng giá hoặc lịch trình để lưu tiếp; bản hợp lệ gần nhất vẫn được giữ.</p>}
          {budgetStorageError&&<p role="alert" className="warning">Không lưu được dự trù chi tiết. Xuất JSON chi tiết để giữ các khoản trong phiên.</p>}
          <BudgetTransfer plan={plan} draft={budgetDraft} shared={shared} onImport={(p,d)=>{setPlan(p);setBudgetDraft(d);}}/>
          <div className="panel budget-panel">
            <small>QUỸ DỰ TRÙ CỦA CẢ NHÓM</small>
            <strong>
              {money(total.min)}
              <br />
              <span>– {money(total.max)}</span>
            </strong>
            <p>
              {plan.people} người · {plan.stops.length} điểm dừng
            </p>
            {total.unknown > 0 && (
              <p className="warning">
                Còn {total.unknown} điểm chưa rõ chi phí. Tổng trên chỉ là phần
                đã biết.
              </p>
            )}
            <hr />
            <p className="muted">
              Đã cộng các khoản ngoài lịch trình mà nhóm nhập; chưa bao gồm khoản chưa được chọn hoặc chưa biết giá. Giá là dự trù; cần xác
              nhận trước khi đi.
            </p>
            {shared ? (
              <button
                className="btn primary wide"
                onClick={() => {
                  const copy={
                    ...plan,
                    stops: plan.stops.map((s) => ({
                      ...s,
                      id: crypto.randomUUID(),
                    })),
                  };
                  if(onBudgetClone)onBudgetClone(copy,cloneBudget(budgetDraft,plan,copy));
                  else setPlan(copy);
                  location.hash = "/keo";
                  onToast("Đã lưu bản riêng trên thiết bị này.");
                }}
              >
                Lưu thành kèo của mình
              </button>
            ) : (
              <button
                className="btn primary wide"
                disabled={!plan.stops.length || errors.length > 0}
                onClick={sharePlan}
              >
                <Share2 size={17} />
                Sao chép link gửi nhóm
              </button>
            )}
            {share && (
              <label className="share-link">
                Liên kết chỉ đọc
                <input
                  readOnly
                  value={share}
                  onFocus={(e) => e.target.select()}
                />
                <small>
                  Link chứa nội dung kèo. Không thêm thông tin riêng tư.
                </small>
              </label>
            )}
            <div className="export-actions">
              <button
                className="btn secondary"
                onClick={() =>
                  download("chot-keo.json", JSON.stringify(plan, null, 2))
                }
              >
                <Download size={16} />
                JSON
              </button>
              <button
                className="btn secondary"
                disabled={errors.length > 0 || !plan.stops.length}
                onClick={() =>
                  download("chot-keo.ics", calendar(plan), "text/calendar")
                }
              >
                <CalendarPlus size={16} />
                Lịch .ics
              </button>
            </div>
            {!shared && (
              <label className="file-button">
                <Upload size={15} />
                Nhập kèo từ tệp JSON
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => {
                    void importFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
          <button
            className="btn secondary"
            onClick={() =>
              download(
                "keo-chia-se.txt",
                `${plan.title} · ${plan.date} · ${plan.people} người\n` +
                  plan.stops
                    .map((s) => `${time(s.start)} ${s.title} — ${s.note}`)
                    .join("\n") +
                  "\n" +
                  warnings.join("\n"),
                "text/plain",
              )
            }
          >
            Xuất nội dung gửi nhóm
          </button>
          <div className="panel split-panel">
            <h3>Chia tiền nhanh</h3>
            <p className="muted">
              Nhập tổng chi thực tế, chia đều cho số người. Không chuyển tiền
              qua app.
            </p>
            <label>
              Tổng đã chi (đ)
              <input
                type="number"
                min="0"
                value={expense}
                onChange={(e) => setExpense(e.target.value)}
              />
            </label>
            <label>
              Số người chia (mặc định {plan.people})
              <input
                type="number"
                min="1"
                max="100"
                value={payers}
                onChange={(e) => setPayers(e.target.value)}
              />
            </label>
            {expense && Number(expense) >= 0 && (
              <p className="split-result">
                {money(
                  Math.ceil(
                    +expense /
                      Math.min(100, Math.max(1, +payers || plan.people)),
                  ),
                )}
                <span> / người · làm tròn lên</span>
              </p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
export function SharedPlan({
  token,
  setPlan,
  onToast,
  onBudgetClone,
}: {
  token: string;
  setPlan: (p: Plan) => void;
  onToast: (s: string) => void;
  onBudgetClone?:(p:Plan,d:BudgetDraft)=>void;
}) {
  const [p, setP] = useState<Plan | null | undefined>(undefined);
  const [budget,setBudget]=useState<BudgetDraft>();
  useEffect(() => {
    let active = true;
    setP(undefined);
    setBudget(undefined);
    void (token.startsWith('b1.')?unpackBudget(token):unpackPlan(token).then(plan=>plan?{plan,budget:undefined}:null)).then((next) => {
      if (active){setP(next?.plan??null);setBudget(next?.budget);}
    });
    return () => {
      active = false;
    };
  }, [token]);
  if (p === undefined) return <p role="status">Đang đọc lịch trình…</p>;
  return p ? (
    <PlanPage key={token} plan={p} setPlan={setPlan} onToast={onToast} shared initialBudget={budget} onBudgetClone={onBudgetClone}/>
  ) : (
    <Empty
      title="Link kèo chưa hợp lệ"
      text="Liên kết có thể bị cắt, quá dài hoặc chứa dữ liệu không hợp lệ. Nhờ bạn gửi lại link đầy đủ hoặc tệp JSON nhé."
    />
  );
}
