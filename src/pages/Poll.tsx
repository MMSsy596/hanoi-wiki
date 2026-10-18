import { useEffect, useState } from "react";
import {
  decodePoll,
  encodePoll,
  pollCounts,
  validPoll,
  type Poll as PollData,
} from "../domain/poll";
import { Empty, href } from "../components/ui";
const initial: PollData = {
  version: 1,
  question: "Hội mình thích kèo nào?",
  options: ["Cà phê & trò chuyện", "Bida / music box", "Đi dạo & ăn vặt"],
  votes: [],
};
function loadPoll() {
  try {
    const p = JSON.parse(localStorage.getItem("ck:poll") ?? "null");
    return validPoll(p) ? p : initial;
  } catch {
    return initial;
  }
}
export function Poll({ token }: { token?: string }) {
  const [local, setLocal] = useState<PollData>(loadPoll),
    [choice, setChoice] = useState(0),
    [share, setShare] = useState(""),
    [warning, setWarning] = useState("");
  const shared = token ? decodePoll(token) : null;
  const p = token ? shared : local;
  useEffect(() => {
    if (!token && validPoll(local))
      try {
        localStorage.setItem("ck:poll", JSON.stringify(local));
      } catch {
        setWarning("Trình duyệt không cho lưu; hãy sao chép link kết quả.");
      }
  }, [local, token]);
  if (!p)
    return (
      <Empty
        title="Link bình chọn chưa hợp lệ"
        text="Link có thể bị cắt hoặc dữ liệu không đúng cấu trúc."
      />
    );
  return (
    <>
      <div className="page-intro">
        <h1>Bình chọn kèo của hội</h1>
        <p>
          Bỏ phiếu trên cùng một thiết bị; link gửi nhóm là bản chụp chỉ đọc.
          Không tự gom phiếu từ các máy khác, không lưu tên hoặc tài khoản. Ai
          có link đều đọc được; tránh nhập thông tin riêng tư.
        </p>
      </div>
      <section className="panel poll-panel">
        <label>
          Câu hỏi bình chọn
          <input
            value={p.question}
            maxLength={120}
            readOnly={!!token || p.votes.length > 0}
            onChange={(e) => setLocal({ ...p, question: e.target.value })}
          />
        </label>
        {!token && !p.votes.length && (
          <label>
            Mỗi lựa chọn một dòng (2–6 lựa chọn)
            <textarea
              rows={4}
              maxLength={480}
              value={p.options.join("\n")}
              onChange={(e) =>
                setLocal({ ...p, options: e.target.value.split("\n") })
              }
            />
          </label>
        )}
        <ul>
          {p.options.map((option, i) => (
            <li key={i}>
              {option} — <strong>{pollCounts(p)[i]} phiếu</strong>
            </li>
          ))}
        </ul>
        {!token && (
          <>
            <label>
              Lựa chọn của người tiếp theo
              <select
                value={choice}
                onChange={(e) => setChoice(+e.target.value)}
              >
                {p.options.map((s, i) => (
                  <option key={i} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn primary"
              disabled={
                !validPoll(p) ||
                p.votes.length >= 100 ||
                choice >= p.options.length
              }
              onClick={() => (
                setLocal({ ...p, votes: [...p.votes, choice] }),
                setShare("")
              )}
            >
              Thêm một phiếu
            </button>
            <p className="muted">
              Mỗi lần bấm thêm một phiếu, tối đa 100; đây không phải bỏ phiếu có
              xác thực danh tính. Có phiếu rồi thì khóa câu hỏi/lựa chọn để
              tránh đổi nghĩa kết quả.
            </p>
            <button
              className="btn secondary"
              onClick={() => {
                setLocal(initial);
                setChoice(0);
                setShare("");
              }}
            >
              Tạo bình chọn mới
            </button>
          </>
        )}
        {!!token && (
          <button
            className="btn primary"
            onClick={() => {
              try {
                localStorage.setItem("ck:poll", JSON.stringify(p));
                location.hash = "/binh-chon";
              } catch {
                setWarning(
                  "Không lưu được bản riêng; dữ liệu hiện tại được giữ.",
                );
              }
            }}
          >
            Lưu bản riêng trên thiết bị
          </button>
        )}
        <button
          className="btn secondary"
          disabled={!validPoll(p)}
          onClick={() =>
            setShare(
              `${location.origin}${import.meta.env.BASE_URL}#/binh-chon/${encodePoll(p)}`,
            )
          }
        >
          Tạo link kết quả chỉ đọc
        </button>
        {share && (
          <label>
            Link bình chọn chỉ đọc
            <input readOnly value={share} />
          </label>
        )}
        {warning && <p role="status">{warning}</p>}
        <p>
          <a href={href("chot-keo")}>Mang lựa chọn sang bước chốt kèo →</a>
        </p>
      </section>
    </>
  );
}
