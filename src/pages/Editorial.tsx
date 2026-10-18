import { evidenceWarnings } from "../domain/evidence";
import { useState } from "react";
import { Check, Download, ExternalLink, FileJson, Upload } from "lucide-react";
import { catalog } from "../data/catalog";
import { download, validateEntry } from "../domain/engine";
import type { Entry } from "../domain/types";
import { Notice } from "../components/ui";
export function Editorial() {
  const [value, setValue] = useState(""),
    [result, setResult] = useState<string[]>([]),
    [ok, setOk] = useState(false);
  function validate() {
    setOk(false);
    try {
      const raw: unknown = JSON.parse(value);
      if (!Array.isArray(raw) || raw.length > 500)
        throw Error("Cần mảng tối đa 500 nội dung.");
      const errors: string[] = [];
      const ids = new Set<string>();
      raw.forEach((x: unknown, i: number) => {
        try {
          const e = x as Entry;
          if (!["activity", "game", "song", "venue"].includes(e.kind))
            errors.push(`Dòng ${i + 1}: loại nội dung không hợp lệ`);
          if (!["draft", "published", "closed"].includes(e.status))
            errors.push(`Dòng ${i + 1}: trạng thái không hợp lệ`);
          if (ids.has(e.id)) errors.push(`Dòng ${i + 1}: trùng mã ${e.id}`);
          ids.add(e.id);
          errors.push(
            ...validateEntry(e).map((err) => `Dòng ${i + 1}: ${err}`),
          );
        } catch {
          errors.push(`Dòng ${i + 1}: thiếu cấu trúc bắt buộc`);
        }
      });
      setResult(
        errors.length
          ? errors
          : [
              `Hợp lệ: ${raw.length} nội dung. Cần review nguồn trước khi đưa vào Git.`,
            ],
      );
      setOk(errors.length === 0);
    } catch (e) {
      setResult([e instanceof Error ? e.message : "JSON không hợp lệ"]);
    }
  }
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">GÓC BIÊN TẬP · GIT LÀ NGUỒN CHÍNH</div>
        <h1>Nội dung tốt, những kèo vui.</h1>
        <p>
          Kiểm tra bản nháp, xuất JSON và gửi thay đổi qua GitHub. Không phải
          trang quản trị có quyền xuất bản trực tiếp.
        </p>
      </div>
      <div className="editor-stats">
        {[
          ["Nội dung", catalog.length],
          [
            "Địa điểm có nguồn tham khảo",
            catalog.filter((e) => e.kind === "venue").length,
          ],
          [
            "Pin có bằng chứng địa chỉ",
            catalog.filter((e) => e.geoQuality === "verified").length,
          ],
          [
            "Giá địa điểm xác nhận",
            catalog.filter((e) => e.kind === "venue" && e.cost).length,
          ],
        ].map(([l, n]) => (
          <div className="panel" key={l}>
            <strong>{n}</strong>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <section className="panel">
        <h2>Chất lượng dữ liệu và lịch đối chiếu</h2>
        <p>
          {
            catalog.filter(
              (e) =>
                e.kind === "venue" &&
                e.sources.some(
                  (s) => s.evidence?.verification === "directly_confirmed",
                ),
            ).length
          }{" "}
          địa điểm xác nhận trực tiếp;{" "}
          {
            catalog.filter(
              (e) => e.kind === "venue" && evidenceWarnings(e).length,
            ).length
          }{" "}
          địa điểm tới hạn/chưa phân loại nguồn. Có nguồn khác với đã xác nhận
          giá, giờ hoặc còn mở.
        </p>
        <a
          className="text-link"
          href={import.meta.env.BASE_URL + "verification-queue.json"}
          target="_blank"
          rel="noreferrer"
        >
          Mở hàng đợi kiểm chứng 20 địa điểm
        </a>
      </section>
      <div className="editor-layout">
        <section className="panel">
          <h2>
            <FileJson size={23} /> Kiểm tra bản nháp JSON
          </h2>
          <p>
            Dữ liệu nhập chỉ nằm trong bộ nhớ phiên. Không sửa kho công khai
            hoặc gửi tới server.
          </p>
          <div className="export-actions">
            <button
              className="btn secondary"
              onClick={() =>
                setValue(
                  JSON.stringify(
                    catalog.slice(0, 2).map((e) => ({ ...e, status: "draft" })),
                    null,
                    2,
                  ),
                )
              }
            >
              Lấy mẫu cấu trúc
            </button>
            <label className="file-button">
              <Upload size={16} />
              Mở tệp
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f && f.size <= 1000000) setValue(await f.text());
                  else setResult(["Tệp tối đa 1 MB."]);
                }}
              />
            </label>
          </div>
          <label>
            JSON bản nháp
            <textarea
              className="json-editor"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setOk(false);
              }}
              spellCheck={false}
              placeholder="Dán mảng nội dung JSON…"
            />
          </label>
          <div className="export-actions">
            <button className="btn primary" onClick={validate}>
              <Check size={16} />
              Kiểm tra dữ liệu
            </button>
            <button
              className="btn secondary"
              disabled={!ok}
              onClick={() => download("chot-keo-draft.json", value)}
            >
              <Download size={16} />
              Xuất bản nháp
            </button>
          </div>
          {result.length > 0 && (
            <div className={ok ? "notice" : "warning"} role="status">
              <ul>
                {result.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <aside className="panel">
          <h2>Quy trình xuất bản</h2>
          <ol className="editor-flow">
            <li>Soạn bản nháp theo mẫu.</li>
            <li>Ghi nguồn, ngày đối chiếu và phạm vi bằng chứng.</li>
            <li>Kiểm tra tên trùng, giá và chất lượng tọa độ.</li>
            <li>Tạo pull request cập nhật catalog trong repo.</li>
            <li>Review nội dung và chạy CI trước khi hợp nhất.</li>
            <li>
              CI kiểm tra/bản dựng; Cloudflare có gate phát hành và đối chiếu
              SHA riêng.
            </li>
          </ol>
          <a
            className="btn secondary"
            target="_blank"
            rel="noreferrer"
            href="https://github.com/MMSsy596/hanoi-wiki"
          >
            <ExternalLink size={16} />
            Mở repository
          </a>
          <Notice>
            Không có mật khẩu admin đặt trong trình duyệt. Quyền xuất bản do
            quyền repo và quy tắc review trên GitHub quản lý.
          </Notice>
          <button
            className="text-link"
            onClick={() =>
              download(
                "catalog-chot-keo.json",
                JSON.stringify(catalog, null, 2),
              )
            }
          >
            <Download size={15} />
            Xuất catalog để kiểm tra
          </button>
        </aside>
      </div>
    </>
  );
}
export function Policy({ privacy = false }: { privacy?: boolean }) {
  return (
    <article className="prose">
      <div className="eyebrow">RÕ RÀNG ĐỂ YÊN TÂM GẶP NHAU</div>
      <h1>{privacy ? "Dữ liệu của bạn, bạn giữ." : "Nguồn & đính chính"}</h1>
      {privacy ? (
        <>
          <p>
            Chốt Kèo không yêu cầu tài khoản, không có database và không dùng
            công cụ theo dõi hay quảng cáo trong bản này.
          </p>
          <h2>Những gì lưu trên thiết bị</h2>
          <p>
            Ý tưởng đã lưu, playlist, bình chọn cục bộ và lịch trình nằm trong
            localStorage của trình duyệt. Xóa dữ liệu trang sẽ xóa chúng. Bạn có
            thể xuất JSON lịch trình để sao lưu trước. Không có đồng bộ giữa
            thiết bị.
          </p>
          <h2>Vị trí là lựa chọn của bạn</h2>
          <p>
            Chỉ hỏi GPS khi bạn bấm “Gần mình” hoặc “Dùng vị trí”. Tọa độ nằm
            trong bộ nhớ phiên để tính khoảng cách, không nằm trong link chia sẻ
            hay localStorage. Bạn luôn có thể chọn khu vực thủ công.
          </p>
          <h2>Liên kết chia sẻ</h2>
          <p>
            Link chứa bản chụp lịch trình dưới dạng mã hóa vận chuyển base64,
            không phải mã hóa bảo mật. Ai giữ link đều đọc được. Không có server
            nên không thể thu hồi, đặt mật khẩu hay đồng bộ sửa đổi. Tránh ghi
            địa chỉ nhà, số điện thoại hoặc thông tin nhạy cảm.
          </p>
          <h2>Dịch vụ bên ngoài</h2>
          <p>
            Phông chữ tải từ Google Fonts khi có mạng; dịch vụ này nhận yêu cầu
            tải phông của trình duyệt. Khi không có mạng, giao diện dùng phông
            hệ thống.
          </p>
          <p>
            GitHub/Cloudflare có thể xử lý log truy cập theo chính sách riêng.
            Khi bạn chủ động mở bản đồ OpenStreetMap, tìm nhạc YouTube hoặc chỉ
            đường Google Maps, dịch vụ tương ứng nhận yêu cầu mạng và áp dụng
            chính sách của họ. App không tự tải bản đồ khi mới mở trang.
          </p>
          <h2>Offline</h2>
          <p>
            App cache nội dung và giao diện cùng website sau lần tải đầu. Bản
            đồ, nguồn và nghe nhạc vẫn cần mạng. Không lưu GPS trong cache.
          </p>
        </>
      ) : (
        <>
          <p>
            Chốt Kèo là wiki biên tập cho các cuộc hẹn tại Hà Nội. Các gợi ý là
            điểm bắt đầu để tự lên kế hoạch, không phải dịch vụ đặt chỗ.
          </p>
          <h2>Chúng mình kiểm tra điều gì?</h2>
          <p>
            Mỗi địa điểm có nguồn tham khảo (cơ sở, danh bạ hoặc bài biên tập)
            và ngày đối chiếu tên/địa chỉ. Nhãn “nguồn website” không có nghĩa
            đã khảo sát tại chỗ hay xác nhận còn mở. Tọa độ ban đầu được gắn
            nhãn xấp xỉ, không dùng cho bán kính chính xác. Tên khu vực là tên
            quen gọi, không khẳng định địa giới hành chính hiện hành.
          </p>
          <h2>Giá và thời gian</h2>
          <p>
            Ngân sách hoạt động là dự trù biên tập cho mỗi người, chưa bao gồm
            mọi phụ phí. Giá địa điểm chưa xác nhận sẽ luôn hiển thị “chưa xác
            nhận”. Thời lượng là thời gian cho hoạt động, không phải thời gian
            di chuyển. Không tự hiển thị trạng thái đang mở cửa.
          </p>
          <h2>Nội dung, bản quyền & tuyển tập</h2>
          <p>
            Hướng dẫn trò chơi và ý tưởng do dự án biên soạn. Bài hát chỉ chứa
            metadata và link tìm bản phát hợp pháp; không sao chép lời hay
            rehost âm thanh. Gợi ý thế hệ/mood là nhận định biên tập. Minh họa
            giao diện được tạo bằng đồ họa trong dự án. Không sử dụng ảnh quán
            từ nguồn không có quyền.
          </p>
          <h2>Chủ đề dành cho nhóm bạn trẻ</h2>
          <p>
            Photobooth, trải nghiệm thủ công, vận động nhẹ, cafe, đi bảo tàng và
            những buổi tụ họp tiết kiệm được đưa vào như lựa chọn đa dạng. Dự án
            không tuyên bố đây là xếp hạng xu hướng hay số liệu đại diện toàn bộ
            Gen Z.
          </p>
          <h2>Góp ý hoặc báo sai</h2>
          <p>
            Gửi mã nội dung, thông tin cần sửa và nguồn đối chiếu qua GitHub
            Issues. Không gửi thông tin cá nhân trong issue công khai.
          </p>
          <a
            className="btn primary"
            href="https://github.com/MMSsy596/hanoi-wiki/issues/new"
            target="_blank"
            rel="noreferrer"
          >
            Gửi đính chính
            <ExternalLink size={16} />
          </a>
        </>
      )}
    </article>
  );
}
