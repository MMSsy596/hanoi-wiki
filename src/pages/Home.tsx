import { CategoryDirectory } from "../components/CategoryDirectory";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { catalog, collections, topics } from "../data/catalog";
import type { Entry } from "../domain/types";
import { EntryCard, href, SectionTitle } from "../components/ui";
import { Scene } from "../components/Scene";
export function Home({
  saved,
  onSave,
  onAdd,
}: {
  saved: string[];
  onSave: (id: string) => void;
  onAdd: (e: Entry) => void;
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="location-pill">
            <span />
            HÀ NỘI, HÔM NAY MÌNH ĐI ĐÂU?
          </span>
          <h1>
            Bớt hỏi “đi đâu?”
            <br />
            Thêm lần <em>gặp nhau.</em>
          </h1>
          <p>
            Từ một buổi cà phê đến kèo đi chơi cả hội.
            <br className="desktop-break" /> Có ý tưởng, có địa điểm, có cả
            những điều để cùng làm.
          </p>
          <div className="hero-actions">
            <a className="btn primary" href={href("chot-keo")}>
              <Sparkles size={18} />
              Chốt một kèo
              <ArrowRight size={18} />
            </a>
            <a className="btn plain" href={href("kham-pha")}>
              Khám phá trước
              <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="hero-foot">
            <span className="mini-avatars">
              ☺ <i>☺</i> <b>☺</b>
            </span>
            <span>Đi ít hay đông, luôn có kèo hợp hội.</span>
          </div>
        </div>
        <div className="hero-art">
          <Scene />
          <div className="floating-tag">
            <span>✦</span> Gặp nhau là vui rồi!
          </div>
          <div className="art-caption">
            MỘT CHIẾC HẸN Ở HÀ NỘI <span>↗</span>
          </div>
        </div>
      </section>
      <form
        className="home-search"
        action="#/tim-kiem"
        onSubmit={(e) => {
          e.preventDefault();
          const q = new FormData(e.currentTarget).get("q");
          location.hash = `/tim-kiem?q=${encodeURIComponent(String(q))}`;
        }}
      >
        <Search size={21} />
        <input
          name="q"
          aria-label="Tìm ý tưởng đi chơi"
          placeholder="Tìm một trò chơi, bài hát, hay chỗ hẹn…"
        />
        <span>
          <MapPin size={16} />
          Nội thành Hà Nội
        </span>
        <button className="btn primary" type="submit">
          Tìm ý tưởng
          <ArrowRight size={16} />
        </button>
      </form>
      <SectionTitle
        title="Ăn gì, uống gì, đi đâu?"
        description="Chọn danh mục cụ thể, xem các địa điểm có nguồn tham khảo."
      />
      <CategoryDirectory />
      <section>
        <SectionTitle
          eyebrow="MỖI CUỘC HẸN, MỘT MÀU SẮC"
          title="Hôm nay hội mình thích gì?"
          description="Chọn một mood, phần còn lại để tụi mình gợi ý."
        />
        <div className="topic-grid">
          {topics.map((t) => (
            <a key={t.id} href={href(`chu-de/${t.id}`)} className="topic-card">
              <span className={`topic-emoji ${t.color}`}>{t.emoji}</span>
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
      </section>
      <section>
        <SectionTitle
          eyebrow="BỎ TÚI CHO LẦN HẸN TỚI"
          title="Một chút cảm hứng cuối tuần"
          description="Những bộ ý tưởng tụi mình gom sẵn. Cứ chọn kèo hợp bạn."
          link="bo-suu-tap"
        />
        <div className="collection-grid">
          {collections.slice(0, 3).map((c, i) => (
            <a
              className={`collection-card ${c.color}`}
              key={c.id}
              href={href(`bo-suu-tap/${c.id}`)}
            >
              <span className="collection-number">0{i + 1} / TUYỂN TẬP</span>
              <span className="collection-art">{c.emoji}</span>
              <div>
                <small>{c.ids.length} Ý TƯỞNG CHỌN SẴN</small>
                <h3>{c.title}</h3>
                <p>{c.subtitle}</p>
              </div>
              <span className="collection-arrow">
                <ArrowUpRight size={22} />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section>
        <SectionTitle
          eyebrow="HẸN NHAU THẬT DỄ"
          title="Kèo nhỏ, niềm vui to"
          description="Bắt đầu từ những điều đơn giản, chẳng cần chuẩn bị quá nhiều."
          link="hoat-dong"
        />
        <div className="entry-grid">
          {["photowalk", "cafe-talk", "clay-home", "two-truths"].map((id) => {
            const entry = catalog.find((e) => e.id === id)!;
            return (
              <EntryCard
                key={id}
                entry={entry}
                saved={saved.includes(id)}
                onSave={onSave}
                onAdd={onAdd}
              />
            );
          })}
        </div>
      </section>
      <section className="planner-banner">
        <span className="banner-doodle">✳</span>
        <div>
          <div className="eyebrow">“GÌ CŨNG ĐƯỢC” THÌ ĐỂ CHỐT KÈO LO</div>
          <h2>Cả hội chưa biết đi đâu?</h2>
          <p>
            Cho tụi mình biết số người, ngân sách và mood.
            <br />
            Nhận gợi ý có lý do, rồi sửa thành kèo của riêng bạn.
          </p>
        </div>
        <a href={href("chot-keo")} className="btn light">
          Lên kèo trong 1 phút
          <ArrowRight size={18} />
        </a>
      </section>
      <div className="trust-strip">
        <span>✳ Miễn phí, không cần tài khoản</span>
        <span>⌖ Ưu tiên nội thành Hà Nội</span>
        <span>♡ Lưu kèo ngay trên thiết bị</span>
      </div>
    </>
  );
}
