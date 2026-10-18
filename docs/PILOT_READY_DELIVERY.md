# Pilot execution — baseline d72410e

- PR-08 #8: SOFTWARE_COMPLETE, merged ffb4994; 61 unit, root build/content và 15 browser PASS; governance external HOLD.
- PR-09 #9: SOFTWARE_COMPLETE, merged 8147bb6; 18 matrix checks PASS hai lượt, CI 3 engines PASS; physical NOT_RUN.
- PR-10 #10: SOFTWARE_COMPLETE, merged 6dc8d4a; kit manual Markdown, không form/upload/PII mới; CI PASS.
- PR-11 #11: SOFTWARE_COMPLETE, merged 68b3312; 64 unit PASS, coverage 0 verified/20 candidate/71 unreviewed; CI và 3 engines PASS.
- PR-12: SOFTWARE_COMPLETE_CANDIDATE; UX01/02/03 regression RED→GREEN, 64 unit + 18 root browser PASS, Pages subpath 4/4 PASS; final CI/release pending.
- Exit: SOFTWARE_COMPLETE_CANDIDATE / HOLD_EXTERNAL, chưa PILOT_READY.

External: protected=false; ruleset GET 403, không suy ra platform support. Owner quản lý settings/secrets. 0 real verified pins, physical iPhone/Android và human pilot NOT_RUN; cron event=schedule 0 runs. Không tự bật auto-deploy. Không giả thống kê UAT.

Execution decisions: giữ feature branch trong checkout hiện tại và mỗi phạm vi PR riêng; không thêm feedback UI trước UAT đầu tiên. Kit Markdown đủ cho điều phối, tránh PII parser và surface không cần thiết. Các thao tác merge/manual release theo ủy quyền triển khai đã có; Settings và auto-deploy vẫn cần owner thao tác độc lập.


Root causes và cách khắc phục: menu thiếu Esc handler → listener cục bộ khi mở, trả focus; khách bị đưa tới Issues private → tải mẫu đính chính tại thiết bị, không tự gửi; 0 trusted pin nhưng radius enabled → disable + giải thích chọn khu vực; reviewer sai kiểu làm crash → validator trả lỗi có cấu trúc. Xem PILOT_UX_FINDINGS.md và tests.

Tái sử dụng: release manifest hashing và Git SHA cho preflight; geo registry/evidenceWarnings/trustedGeo cho coverage; download helper cho mẫu góp ý; Playwright hiện có cho matrix, không thêm runtime dependency. Test service worker update dùng server fixture tạm chỉ trong test. Mọi fixture evidence chỉ trong tests.

External: NEEDS_OWNER_ACTION settings/secrets, NOT_AUTHORIZED auto-deploy, PENDING_SCHEDULED_RUN, 0 REAL VERIFIED, physical/UAT NOT_RUN. Không yêu cầu token trong chat. Không cấu hình protection tự động hoặc dùng phiên OAuth làm CI secret. Kênh góp ý công khai chờ owner cung cấp.

Kiểm tra tự động không tương đương WCAG audit, thiết bị thật, messenger preview hoặc khảo sát venue. Các tính năng UX giả định chưa có UAT DEFERRED. Không tạo analytics, backend/database/auth, không đổi Plan v1/share/storage.


Verification evidence: npm ci sạch (0 vulnerabilities reported), npm test 64/64, check:data/build/type PASS; root browser 18/18, subpath 4/4; matrix 21 checks gồm update-worker/cache thay thế. Các run phải đọc độc lập; lượt chạy bị thay build root sang subpath giữa test bị loại khỏi acceptance và đã chạy lại tuần tự trên artifact cố định. Không nới expectation hay bật retry để che lỗi.

CI release gates: check-build và reusable pilot-quality đều bắt buộc trước Pages/Cloudflare; check-build chạy thêm check:geo/review:content offline. Preflight staging/production không deploy, chỉ kiểm sạch/SHA/dist/target. No physical pass, no telemetry. Final self-review kiểm scope/compat/negative paths; không thay peer approval của owner.
