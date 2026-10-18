# Group budget execution — baseline 90099e0

Input: HANOI_WIKI_CODEX_SEED_PACK_90099E0.zip; plan/candidates/report giải nén an toàn tại output/seed-pack-90099e0, chưa tin làm nguồn production.

13 domain → 14 UI → 15 sidecar/share → 16 staging ingestion → 17 content review candidates → 18 proposals → 19 hardening.

Design: giữ Stop.cost VND/người và Plan.version=1. BudgetDraft v1 sidecar gắn fingerprint stop ID/entry ID, envelope b1 riêng; không sửa parser v1/z1. Quotes registry riêng; approved_reference đòi quyết định reviewer, nguồn/đơn vị/branch/date. Không có human approval trong packet. Code có thể hoàn tất; content còn HOLD, không tự merge PR thiếu review hoặc deploy bản mới theo plan này.

Baseline live/main 90099e0, clean. Chính sách geo/content/governance/proposals đã đọc. Không thay settings/secrets/auto-deploy. Kiểm tra web hữu hạn hỗ trợ reviewer, không giả nghiệm thu giá/geo/sức chứa.

## Kết quả triển khai

- PR-13: bộ tính thuần với 8 đơn vị, loại vé, điều kiện, chi nhánh, ngày/khung giờ, block làm tròn lên, combo trùng, xung đột giá, giới hạn nhóm, số nguyên VND và chia phần dư. Không tự chọn quote hoặc tự chia phòng.
- PR-14: ngân sách đầu người/cả nhóm giữ nguyên quỹ khi chuyển cách hiển thị; nhập từng khoản tại điểm dừng và khoản ngoài lịch trình. Thay đổi số người/giờ tự tính lại. Giá chưa rõ, phần tiền tính được và dự trù nhóm nhập có nhãn riêng.
- PR-15: sidecar `ck:budget:v1` gắn stop ID/entry ID, JSON chi tiết, link b1 tối đa 4.000 ký tự và fallback JSON tối đa 100 KB. Link chỉ đọc, lưu bản sao đổi stop ID; không ghi đè kèo khi mở link hoặc nhập tệp lỗi. Từ chối field lạ/GPS, số sai kiểu, số vượt giới hạn, khoản trùng và stop không khớp.
- PR-16: pipeline offline nhập research-only, report HOLD và audit registry trong check:data/content-review. Candidate không được đưa vào calculator. Không tăng checkedAt chỉ vì URL mở được.
- PR-17: giữ nguyên packet 14 venue/34 quote/2 promo/1 brand-only; CSV từng quote và 3 venue draft không pin. Production registry vẫn 0 quote. Không đạt quota 7 venue bằng cách tự ký duyệt.
- PR-18: proposals nhận các lựa chọn giá rõ ràng; so quỹ nhóm bằng tổng thật, không lấy bình quân làm tròn để kiểm ngân sách. Cùng kiểm lại khi swap hoặc append; chuyển lựa chọn sang sidecar thay vì ép phí nhóm vào Stop.cost.
- PR-19: hồi quy root, ba engine, Pages subpath, offline/PWA, full artifact manifest; cho phép venue draft thiếu pin và bỏ qua pin rỗng an toàn. Giới hạn số khoản tại UI khớp schema. Link tạo trước được xóa khi sửa kèo, tránh sao chép bản dự trù cũ.

## Nguyên nhân và cách xử lý

Plan v1 chỉ mô tả chi phí/người nên tiền thuê phòng hoặc phí đoàn sẽ sai nếu ép vào cùng trường rồi nhân số người. Giữ nguyên hợp đồng v1, thêm PriceQuote và sidecar với đơn vị/số lượng/điều kiện rõ ràng; reuse parser chia sẻ cũ bên trong envelope b1, helpers ngày/tiền, validation plan, routing và release pipeline hiện có. Không thêm runtime dependency, server hoặc database.

Các bộ kiểm tra cũ dùng selector chung cho mọi tệp nhập/cảnh báo. Khi thêm dự trù chi tiết, có hai ô nhập và hai cảnh báo storage; cập nhật selector theo nhãn/nguyên nhân để tiếp tục kiểm đúng luồng cũ. Bổ sung hành trình kiểm tra trực tiếp import lỗi, readonly, clone, đổi số người và quỹ lẻ, không hạ tiêu chí tương thích.

## Kiểm chứng và phần cần người dùng

Chi tiết kết quả chạy cuối được ghi trong PR hardening. Unit tests gồm fixtures tách khỏi production. Browser automation không thay khảo sát giá hoặc kiểm tra trên thiết bị thật.

Local ngày 18/10/2026: 107/107 unit tests; 20/20 browser root; 27/27 lượt Chromium/Firefox/WebKit; 6/6 Pages subpath. Build, check:data, check:geo và content-review đạt. Full manifest được kiểm qua HTTP: 239 artifact hiện tại, không hardcode số lượng trong gate; 227 bài public. Không dùng kết quả local làm bằng chứng deploy hoặc UAT. CI từng PR có trạng thái riêng trên GitHub.

PR đã mở dưới dạng draft để human review theo thứ tự: [13](https://github.com/MMSsy596/hanoi-wiki/pull/13), [14](https://github.com/MMSsy596/hanoi-wiki/pull/14), [15](https://github.com/MMSsy596/hanoi-wiki/pull/15), [16](https://github.com/MMSsy596/hanoi-wiki/pull/16), [17](https://github.com/MMSsy596/hanoi-wiki/pull/17), [18](https://github.com/MMSsy596/hanoi-wiki/pull/18), [19](https://github.com/MMSsy596/hanoi-wiki/pull/19). Mỗi PR lấy nhánh trước làm base, không merge độc lập bỏ qua dependency.

HOLD_EXTERNAL: source/branch/đơn vị/cohort/hiệu lực/điều kiện từng dòng CSV cần reviewer; venue draft còn thiếu geo/capacity/hours và review phân loại. Không tự phát hành giá, promo, pin hoặc sức chứa.

NOT_RUN: iPhone Safari thật, Android Chrome thật, chia sẻ qua Zalo/Messenger, UAT người dùng và pilot nhiều tuần. Staging preflight/rollback rehearsal/production release cho SHA mới chưa chạy vì chưa merge và chưa có ủy quyền phát hành riêng. Live hiện giữ baseline 90099e0. CF auto-deploy và governance giữ trạng thái trước đợt này, không tạo secrets hoặc đổi settings.

Thứ tự human review/merge là 13 → 19 theo stack. Sau merge mới chạy preflight/full verify/browser staging, rehearsal rollback rồi production theo quyền maintainer. Bộ test pass không thay quyền duyệt nội dung hoặc quyền deploy.

## Sau review b97c209

Các kết quả ở trên là lịch sử baseline b97c209. Đợt sửa tiếp theo xử lý P1-01/02 và P2-03/04/05, có regression RED trước implementation; xem [báo cáo sửa review](PR13_19_REVIEW_FIXES.md) và kết quả fresh trên PR19. Registry giá tiếp tục trống; draft PR và quyền phát hành giữ nguyên.
