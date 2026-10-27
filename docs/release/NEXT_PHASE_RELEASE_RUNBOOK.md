# Chuẩn bị phát hành sau 18c04b9

> **Hồ sơ lịch sử 18/10/2026.** Các PR #13–#19 đã merge vào main ngày 19/10/2026; bước merge bên dưới không còn áp dụng. Sử dụng `docs/REMEDIATION_STATUS_2026-10-27.md` và `docs/REPOSITORY_GOVERNANCE.md` để quyết định phát hành hiện tại. Không suy ra production đã deploy.

Trạng thái: HOLD_EXTERNAL. Tài liệu không cấp quyền merge, chuyển Ready, deploy, rollback live hoặc sửa Settings/Secrets.

1. Owner đọc `PR13_19_FINAL_REVIEW.md`, cho phép chuyển Draft → Ready và merge từng PR #13 đến #19. Trước mỗi bước kiểm lại base/head SHA, CI đúng HEAD và unresolved review. Ưu tiên merge commit để giữ ancestry. Nếu squash: dừng, restack và so tree/patch; không force-push mặc định.
2. Sau mỗi merge fetch main, kiểm ancestry, tree, diff của PR tiếp theo; retarget chỉ theo quyết định owner. Không merge dựa vào base cũ. Sau #19 chạy đầy đủ gates trên SHA main mới và working tree sạch. `18c04b9` không tự trở thành release SHA nếu có merge commit.
3. Port các commit code `nanbao/next-phase-evidence-local` sau khi main chứa stack, mở PR nhỏ: ingestion/report trước, UI/E2E sau. Research PR độc lập không có runtime imports. Rebuild và kiểm CI trên từng HEAD mới.
4. Local preflight chỉ đọc: `EXPECTED_SHA` = SHA đầy đủ của checkout/build; `STAGING_URL` và `PRODUCTION_URL` phải là hai origin HTTPS khác nhau. `npm run preflight -- staging` rồi `production`. Không lưu secrets. Manifest số artifact được đo lại, không hardcode 239.
5. Chỉ sau quyền deploy staging: phát hành đúng SHA, dùng `node scripts/verify-release.mjs <staging-url>` kiểm HTTP toàn bộ manifest, thực hiện smoke source/giá/unknown/share/clone/offline. Ghi URL, SHA, digest, số file, giờ và người thực hiện.
6. Chỉ sau quyền rollback staging: đưa staging về baseline `90099e008b2868980468a0e8cadb486d33d23491`, kiểm HTTP toàn bộ manifest baseline, rồi restore candidate và verify lại. Đây là rehearsal bắt buộc; không gọi PASS khi chỉ kiểm local.
7. Production cần quyết định riêng sau staging/rehearsal. Sau deploy verify đầy đủ HTTP, smoke và SW update; nếu fail, dừng và xin quyết định rollback đã chuẩn bị. Chỉ tạo `RELEASE_RECORD_<sha>` sau deployment thực; không tạo record giả cho local build.

Ngay cả khi software đã RELEASED, content/geo/manual UAT còn HOLD thì PILOT_READY vẫn HOLD. Lịch `schedule` cần run thật, không thay bằng workflow_dispatch.
