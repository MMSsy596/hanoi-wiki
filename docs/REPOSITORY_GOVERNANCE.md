# Chính sách repository và phát hành

Kiểm tra API ngày 18/10/2026: repo private; main=d72410e; protected=false. GET rulesets trả HTTP 403. Vì vậy **UNENFORCED / NEEDS_OWNER_ACTION**; chưa kết luận gói tài khoản không hỗ trợ chỉ từ 403. Agent không thay Settings hay quyền owner.

Desired policy: mỗi thay đổi trên feature branch từ main mới nhất, PR có reviewer và check-build + pilot-matrix green. Hạn chế direct push/force-push/xóa main, kể cả bypass admin khi owner chọn enforce. CODEOWNERS chỉ hỗ trợ phân công, không thay protection. Owner kiểm tra Settings → Rulesets/Branches; nếu gói private không hỗ trợ, ghi UNENFORCED_PLATFORM_LIMIT và áp checklist thủ công, không gọi là enforce.

Matrix được gọi từ workflow chính qua reusable pilot-quality (Chromium/Firefox/WebKit); cả Pages và Cloudflare cần check-build **và** pilot-quality thành công. Owner chọn đúng các check names GitHub trả về sau CI khi cấu hình required checks; không dùng tên cũ giả định. Workflow matrix riêng chỉ nhận workflow_call, schedule và manual để tránh chạy trùng mỗi PR.

Trước merge: đọc diff, bằng chứng unit/data/build/browser, compatibility và known risks; chưa merge khi critical/major fail. Trước release: working tree sạch, pin SHA, build từ commit, `npm run preflight -- staging` với EXPECTED_SHA, STAGING_URL và PRODUCTION_URL; script chỉ đọc Git/dist, không gọi Wrangler, không đọc/in secret. Script kiểm manifest/digest và file local, target và staging riêng. Rerun target production trước deploy. Tự đọc script không chứng minh remote CI green; kiểm GitHub run riêng.

Auto-deploy đang NOT_CONFIGURED / NOT_AUTHORIZED. Chỉ owner tạo dedicated token scope tối thiểu cho Workers Static Assets của đúng account/Worker, đặt token/account ID trong GitHub Secrets và environment cloudflare-production. Không dùng OAuth cá nhân làm CI secret. Owner bật approver nếu gói hỗ trợ; chỉ sau explicit approval mới bật ENABLE_CLOUDFLARE=true. Chạy staging deployment, full attestation và browser trước production; lưu cả ba trạng thái code_ci/deployment/attestation. Job skip không chứng minh release thành công.

Rollback: pin commit đã có full attestation, checkout sạch trên recovery branch, npm ci/build/tests, preflight, deploy staging và verify toàn manifest trước. Chỉ rollback production khi có nhu cầu/ủy quyền; không xóa dữ liệu ck:* của người dùng. Giữ backup JSON và recovery bundle local. Không chỉnh dist/release.json bằng tay.

Content-review cron 02:17 UTC thứ Hai, khoảng 09:17 giờ Hà Nội; GitHub có thể trễ. API hiện 0 run event=schedule; workflow_dispatch thành công không thay chứng cứ scheduler. Trạng thái PENDING_SCHEDULED_RUN.
