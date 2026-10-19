import {parseRoute,pathForEntry} from './domain/routes';
import type {BudgetDraft,PlannerBudgetRequest} from './domain/budget';
import {validBudgetDraft} from './domain/budgetStorage';
import {budgetStorageKey} from './domain/budgetStorage';
import {budgetForAppend,appendedBudgetGate,budgetRevision} from './domain/budget';
import {priceQuotes} from './data/priceQuotes';
import type {PriceSelection} from './domain/pricing';
import { Poll } from "./pages/Poll";
import { useEffect, useState } from "react";
import { nextStopStart } from "./domain/planSafety";
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  ChevronDown,
  Compass,
  Menu,
  Music2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { Entry, Plan } from "./domain/types";
import { makeStop, validPlan } from "./domain/engine";
import { catalog } from "./data/catalog";
import { href, Empty } from "./components/ui";
import { Home } from "./pages/Home";
import { Browse, CollectionIndex } from "./pages/Browse";
import { Detail } from "./pages/Detail";
import { Planner, PlanPage, SharedPlan } from "./pages/Planner";
import { Places } from "./pages/Places";
import { Saved, Playlist } from "./pages/Library";
import { Editorial, Policy } from "./pages/Editorial";
const routeFromLocation=()=>parseRoute(location.pathname,location.hash,import.meta.env.BASE_URL);
function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const emptyPlan: Plan = {
  version: 1,
  title: "Một chiếc hẹn ở Hà Nội",
  date: localDate(),
  people: 4,
  stops: [],
};
function load<T>(
  key: string,
  fallback: T,
  validate: (v: unknown) => v is T,
): T {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? "null");
    return validate(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}
const stringArray = (v: unknown): v is string[] =>
  Array.isArray(v) &&
  v.length <= 1000 &&
  v.every((s) => typeof s === "string" && s.length < 100);
export default function App() {
  const [route, setRoute] = useState(routeFromLocation()),
    [menu, setMenu] = useState(false),
    [toast, setToast] = useState(""),
    [storageWarning, setStorageWarning] = useState(false),
    [saved, setSaved] = useState(() => load("ck:saved", [], stringArray)),
    [playlist, setPlaylist] = useState(() =>
      load("ck:playlist", [], stringArray),
    ),
    [plan, setPlan] = useState(() => load("ck:plan", emptyPlan, validPlan));
  const [importedBudget,setImportedBudget]=useState<BudgetDraft>();
  useEffect(() => {
    const handler = () => {
      setRoute(routeFromLocation());
      setMenu(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("ck:saved", JSON.stringify(saved));
      localStorage.setItem("ck:playlist", JSON.stringify(playlist));
      // Giữ bản hợp lệ gần nhất nếu một trường nhập đang ở trạng thái chưa hoàn chỉnh.
      if (validPlan(plan)) {
        localStorage.setItem("ck:plan", JSON.stringify(plan));
      }
    } catch {
      setStorageWarning(true);
    }
  }, [saved, playlist, plan]);
  useEffect(()=>{
    // Đổi dự trù chỉ ghi sidecar, không ghi lại một Plan cũ khi storage vừa được nhập từ nơi khác.
    if(importedBudget&&validBudgetDraft(importedBudget,plan))try{localStorage.setItem(budgetStorageKey,JSON.stringify(importedBudget));}catch{setStorageWarning(true);}
  },[plan,importedBudget]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(()=>{
    if(!menu) return;
    const close=(event:KeyboardEvent)=>{
      if(event.key==='Escape') {
        setMenu(false);
        document.querySelector<HTMLButtonElement>('.mobile-menu')?.focus();
      }
    };
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[menu]);
  const [path, query = ""] = route.split("?"),
    [page = "", id = ""] = path.split("/");
  useEffect(() => {
    const title =
      page === "chi-tiet"
        ? catalog.find((e) => e.id === id)?.title
        : (
            {
              kham: "Khám phá",
              "kham-pha": "Khám phá",
              "bai-hat": "Bài hát karaoke",
              "tro-choi": "Trò chơi nhóm",
              "hoat-dong": "Hoạt động",
              "dia-diem": "Địa điểm Hà Nội",
              "chot-keo": "Tìm kèo hợp hội",
              keo: "Kèo của mình",
              playlist: "Playlist",
              "da-luu": "Đã lưu",
              "bien-tap": "Góc biên tập",
            } as Record<string, string>
          )[page];
    const entry=page==='chi-tiet'?catalog.find(e=>e.id===id):undefined;
    if(entry) {
      const canonical=new URL(pathForEntry(entry,import.meta.env.BASE_URL),location.origin).href;
      if(location.pathname===import.meta.env.BASE_URL && location.hash.startsWith('#/chi-tiet/')) history.replaceState(null,'',canonical);
      for(const [selector,attr,value] of [
        ['link[rel="canonical"]','href',canonical],
        ['meta[property="og:url"]','content',canonical],
        ['meta[property="og:title"]','content',entry.title],
        ['meta[property="og:description"]','content',entry.summary.slice(0,220)],
        ['meta[name="description"]','content',entry.summary.slice(0,220)]]) {
        let element=document.querySelector(selector);
        if(!element) { element=document.createElement(selector.startsWith('link')?'link':'meta');
          if(selector.startsWith('link')) element.setAttribute('rel','canonical');
          else element.setAttribute(selector.includes('property')?'property':'name',selector.split('"')[1]);
          document.head.append(element);
        }
        element.setAttribute(attr,value);
      }
    }
    document.title = title
      ? `${title} · Chốt Kèo`
      : "Chốt Kèo — Hà Nội, mình đi đâu?";
  }, [page, id]);
  function onSave(id: string) {
    setSaved((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
    setToast(
      saved.includes(id) ? "Đã bỏ lưu ý tưởng." : "Đã cất vào túi ý tưởng!",
    );
  }
  function currentBudget() {
    let draft=importedBudget&&validBudgetDraft(importedBudget,plan)?importedBudget:undefined;
    if(!draft)try{const stored=JSON.parse(localStorage.getItem(budgetStorageKey)??'null');if(validBudgetDraft(stored,plan))draft=stored;}catch{/* Không đọc được storage; dùng bản trong phiên nếu có. */}
    return draft;
  }
  const activeBudget=currentBudget();
  function commitAppend(next:Plan,selections?:Record<string,PriceSelection[]>,request?:PlannerBudgetRequest) {
    const draft=currentBudget();
    if(request?.revision!==undefined&&request.revision!==budgetRevision(plan,draft)) {
      setToast('Kèo đã thay đổi. Tạo lại gợi ý để kiểm tra quỹ hiện tại.');return false;
    }
    try {
      const {budget,warning}=budgetForAppend(plan,draft,next,selections,request);
      const gate=appendedBudgetGate(plan,draft,next,budget,priceQuotes,request?.strictBudget??false,warning);
      // Kiểm lại cả kèo ngay khi ghi, dùng cùng selections và bộ tính như màn hình xem trước.
      if(!gate.allowed){setToast(gate.unknown?'Kèo còn khoản chưa rõ. Chủ động mở khám phá hoặc hoàn thiện dự trù rồi tạo lại gợi ý.':'Tổng cả kèo vượt quỹ. Chỉnh quỹ hoặc lựa chọn rồi tạo lại gợi ý.');return false;}
      // Chỉ làm tròn bản tương thích v1 sau khi đã chốt quỹ chính xác trong sidecar.
      const committed=request?{...next,constraints:{...next.constraints,budgetPerPerson:Math.min(100000000,Math.floor(gate.budget/next.people))}}:next;
      if(!validBudgetDraft(budget,committed)){setToast('Dự trù hoặc lịch trình không hợp lệ; kèo hiện tại được giữ lại.');return false;}
      setImportedBudget(budget);setPlan(committed);setToast(warning??'Đã thêm vào kèo của mình!');return true;
    }catch{setToast('Không tính được dự trù hợp lệ; kèo hiện tại được giữ lại.');return false;}
  }
  function onAdd(
    e: Entry,
    people = plan.people,
    constraints?: Plan["constraints"],
    request?:PlannerBudgetRequest,
  ) {
    if (e.kind === "song") {
      if (playlist.includes(e.id)) {
        setToast("Bài này đã có trong playlist.");
        return;
      }
      setPlaylist((v) => [...v, e.id]);
      setToast("Đã thêm bài vào playlist!");
      return;
    }
    if (plan.stops.length >= 30) {
      setToast("Mỗi kèo tối đa 30 điểm dừng.");
      return;
    }
    const start = nextStopStart(
      plan.stops,
      constraints?.bufferMinutes ?? plan.constraints?.bufferMinutes ?? 15,
    );
    if (start + e.duration > 1440) {
      setToast("Kèo đã kín ngày. Hãy chỉnh thời gian trước khi thêm.");
      return;
    }
    const addedPlan={
      ...plan,
      people,
      constraints: constraints ?? plan.constraints,
      stops: [...plan.stops, makeStop(e, start)],
    };
    commitAppend(addedPlan,undefined,request);
  }
  function onAppendOutline(
    entries: Entry[],
    people: number,
    constraints: Plan["constraints"],
    selections?:Record<string,PriceSelection[]>,
    request?:PlannerBudgetRequest,
  ):boolean {
    if (plan.stops.length + entries.length > 30) {
      setToast("Mỗi kèo tối đa 30 điểm dừng.");
      return false;
    }
    let start = nextStopStart(plan.stops, constraints?.bufferMinutes ?? 15);
    const next = entries.map((e) => {
      const stop = makeStop(e, start);
      start += e.duration + (constraints?.bufferMinutes ?? 15);
      return stop;
    });
    if (next.some((s) => s.start + s.duration > 1440)) {
      setToast("Không đủ thời gian trong ngày để thêm cả phác thảo.");
      return false;
    }
    const combined={...plan,people,constraints,stops:[...plan.stops,...next]};
    return commitAppend(combined,selections,request);
  }
  const props = { saved, onSave, onAdd };
  const initialCategory = new URLSearchParams(query).get("category") ?? "all";
  let content: React.ReactNode;
  switch (page) {
    case "":
      content = <Home {...props} />;
      break;
    case "kham-pha":
    case "tim-kiem":
      content = (
        <Browse
          key={route}
          {...props}
          initialCategory={initialCategory}
          initialQuery={new URLSearchParams(query).get("q") ?? ""}
        />
      );
      break;
    case "chu-de":
      content = (
        <Browse
          key={route}
          {...props}
          topic={id}
          initialCategory={initialCategory}
        />
      );
      break;
    case "bo-suu-tap":
      content = id ? (
        <Browse key={route} {...props} collection={id} />
      ) : (
        <CollectionIndex />
      );
      break;
    case "bai-hat":
      content = <Browse key={page} {...props} kind="song" />;
      break;
    case "tro-choi":
      content = <Browse key={page} {...props} kind="game" />;
      break;
    case "hoat-dong":
      content = <Browse key={page} {...props} kind="activity" />;
      break;
    case "dia-diem":
      content = (
        <Places key={route} onAdd={onAdd} initialCategory={initialCategory} />
      );
      break;
    case "chi-tiet":
      content = <Detail key={id} id={id} {...props} />;
      break;
    case "chot-keo":
      content = (
        <Planner
          plan={plan}
          budget={activeBudget}
          onAdd={onAdd}
          onAppendOutline={onAppendOutline}
          onToast={setToast}
        />
      );
      break;
    case "keo":
      content = <PlanPage plan={plan} setPlan={setPlan} onToast={setToast} initialBudget={importedBudget&&validBudgetDraft(importedBudget,plan)?importedBudget:undefined} onDraftChange={setImportedBudget}/>;
      break;
    case "chia-se":
    case "chia-se-du-tru":
      content = <SharedPlan token={id} setPlan={setPlan} onToast={setToast} onBudgetClone={(p,d)=>{setPlan(p);setImportedBudget(d);}}/>;
      break;
    case "da-luu":
      content = <Saved ids={saved} onSave={onSave} onAdd={onAdd} />;
      break;
    case "binh-chon":
      content = <Poll key={id} token={id || undefined} />;
      break;
    case "playlist":
      content = <Playlist ids={playlist} setIds={setPlaylist} />;
      break;
    case "bien-tap":
    case "admin":
      content = <Editorial />;
      break;
    case "quyen-rieng-tu":
      content = <Policy privacy />;
      break;
    case "nguon-va-dinh-chinh":
      content = <Policy />;
      break;
    default:
      content = (
        <Empty
          title="Lạc một chút cũng không sao"
          text="Trang này chưa có. Bấm Khám phá để tìm một ý tưởng mới nhé."
        />
      );
  }
  return (
    <>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Đến nội dung chính
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a href={href("")} className="brand" aria-label="Chốt Kèo trang chủ">
            <span className="brand-mark">✳</span>
            <div>
              chốt kèo<span>GẶP NHAU LÀ VUI</span>
            </div>
            <b className="beta">wiki</b>
          </a>
          <nav
            className={menu ? "main-nav open" : "main-nav"}
            aria-label="Điều hướng chính"
          >
            <a
              className={
                ["", "kham-pha", "chu-de", "tim-kiem"].includes(page)
                  ? "active"
                  : ""
              }
              href={href("kham-pha")}
            >
              Khám phá
            </a>
            <a
              className={page === "dia-diem" ? "active" : ""}
              href={href("dia-diem")}
            >
              Địa điểm
            </a>
            <a
              className={page === "tro-choi" ? "active" : ""}
              href={href("tro-choi")}
            >
              Trò chơi
            </a>
            <a
              className={page === "bai-hat" ? "active" : ""}
              href={href("bai-hat")}
            >
              Karaoke
            </a>
          </nav>
          <div className="header-actions">
            <a className="header-location" href={href("dia-diem")}>
              Hà Nội
              <ChevronDown size={14} />
            </a>
            <a
              className="icon-btn"
              href={href("tim-kiem")}
              aria-label="Tìm kiếm"
            >
              <Search size={19} />
            </a>
            <a
              className="icon-btn saved-header"
              href={href("da-luu")}
              aria-label={`Đã lưu ${saved.length} ý tưởng`}
            >
              <Bookmark size={19} />
              {saved.length > 0 && <span>{saved.length}</span>}
            </a>
            <a className="btn primary header-cta" href={href("chot-keo")}>
              <Sparkles size={16} />
              Chốt kèo
            </a>
            <button
              className="mobile-menu icon-btn"
              onClick={() => setMenu(!menu)}
              aria-label="Mở menu"
              aria-expanded={menu}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <div className="utility-nav">
        <span>
          HÀ NỘI EDITION <span className="small-star">✳</span> NHỮNG CUỘC HẸN
          ĐÁNG NHỚ
        </span>
        <div>
          <a href={href("playlist")}>
            <Music2 size={13} />
            Playlist{playlist.length > 0 ? ` (${playlist.length})` : ""}
          </a>
          <a href={href("keo")}>
            <CalendarDays size={13} />
            Kèo của mình{plan.stops.length ? ` (${plan.stops.length})` : ""}
          </a>
        </div>
      </div>
      {storageWarning && (
        <div role="alert" className="warning">
          Trình duyệt không cho lưu dữ liệu. Các thay đổi chỉ giữ trong phiên;
          hãy xuất JSON kèo để sao lưu.
        </div>
      )}
      <main
        id="main"
        tabIndex={-1}
        className={page === "" ? "container home" : "container"}
      >
        {content}
      </main>
      <footer>
        <div className="footer-inner">
          <div>
            <a href={href("")} className="brand">
              <span className="brand-mark">✳</span>
              <div>
                chốt kèo<span>GẶP NHAU LÀ VUI</span>
              </div>
            </a>
            <p>
              Một wiki nhỏ cho những lần tụ họp thật vui.
              <br />
              Bắt đầu từ Hà Nội, từ những điều gần gũi.
            </p>
          </div>
          <div>
            <h3>Đi đâu cùng nhau?</h3>
            <a href={href("hoat-dong")}>Hoạt động</a>
            <a href={href("bo-suu-tap")}>Bộ sưu tập</a>
            <a href={href("bai-hat")}>Bài hát karaoke</a>
          </div>
          <div>
            <h3>Góc của chúng mình</h3>
            <a href={href("binh-chon")}>Bình chọn kèo</a>
            <a
              href={import.meta.env.BASE_URL + "release.json"}
              target="_blank"
              rel="noreferrer"
            >
              Phiên bản đang chạy
            </a>
            <a href={href("nguon-va-dinh-chinh")}>Nguồn & đính chính</a>
            <a href={href("quyen-rieng-tu")}>Quyền riêng tư</a>
            <a href={href("bien-tap")}>
              Góc biên tập
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Chốt Kèo Wiki · Làm để gặp nhau nhiều
            hơn.
          </span>
          <span>Miễn phí. Không cần đăng nhập. ♡</span>
        </div>
      </footer>
      <nav className="mobile-bottom" aria-label="Truy cập nhanh">
        <a href={href("kham-pha")}>
          <Compass size={20} />
          Khám phá
        </a>
        <a href={href("chot-keo")}>
          <Sparkles size={20} />
          Chốt kèo
        </a>
        <a href={href("keo")}>
          <CalendarDays size={20} />
          Kèo ({plan.stops.length})
        </a>
        <a href={href("da-luu")}>
          <Bookmark size={20} />
          Đã lưu
        </a>
      </nav>
      {toast && (
        <div className="toast" role="status">
          ✳ {toast}
        </div>
      )}
    </>
  );
}
