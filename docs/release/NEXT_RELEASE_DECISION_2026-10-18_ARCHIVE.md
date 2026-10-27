# Quyết định lịch sử sau 18c04b9 (18/10/2026)

> Trạng thái snapshot trước khi merge PR #13–#19. Không dùng làm trạng thái release hiện tại.

Ngày kiểm: 18/10/2026. Kết quả: **HOLD_CONTENT / HOLD_EXTERNAL; chưa RELEASED, chưa PILOT_READY**.

## Phần mềm

- A0 PASS ở mức source audit: review độc lập PR13–19 không phát hiện blocker mới; owner review/merge vẫn HOLD. Xem `release/PR13_19_FINAL_REVIEW.md` để lấy base/head/CI từng PR. Main và HTTP staging/live vẫn `90099e008b2868980468a0e8cadb486d33d23491`.
- Code tích hợp trên `nanbao/next-phase-evidence-local`, base `18c04b973f428e9a479aa8f669f311ebc7df9a0f`, commit code `dd5750c`, HEAD đã kiểm `1882772535af726063c5ab36129ec8fc2e365d35`. Không mở code PR chồng lên stack chưa merge. Owner port code sau khi main chứa13–19; không dùng research PR làm đường vòng merge code.
- Kiểm mới trên HEAD1882772: `npm ci` PASS (91 packages, 0 vulnerability báo cáo); `npm test`137/137; `check:data`, `check:geo`, `review:content`, stage Batch01 và Batch02 PASS; type/build PASS; root browser29/29; pilot54/54 (18/engine Chromium, Firefox, WebKit); Pages `/hanoi-wiki/`15/15. Retries0. Trên root và Pages, bài kiểm HTTP full manifest đo239 artifacts,227 article HTML; không hardcode số artifact trong gate.
- [CI39138937450](https://github.com/MMSsy596/hanoi-wiki/actions/runs/39138937450) SUCCESS đúng1882772: check-build và ba browser engines PASS, release-status PASS. Cloudflare/Pages/deploy SKIPPED, không phải release. Event là workflow_dispatch, không dùng làm bằng chứng schedule.
- Local preflight staging và production PASS ở1882772, checkout sạch, SHA/build/digest khớp. Chỉ chuẩn bị; không có deployment hay staging rollback rehearsal.
- Review phần mới tìm hai P2 báo cáo: coverage branch sai và mất observations Batch01. Cả hai có tái hiện RED rồi GREEN; field coverage dùng đúng điều kiện branch, report đọc riêng observations Batch01 và inline Batch02. Không còn finding này mở trong bản đã kiểm. Reviewer chỉ đọc source, không thay chứng cứ runtime bên trên.

## Nội dung và nguồn

- Batch01:14 venue,34 quote,2 promo,1 brand-only,3 venue draft. Audit đủ34 dòng,19 URL observations (có NOT_RECHECKED). 34 HOLD,0 approved,0 rejected; reviewer trống. Packet gốc không bị sửa; fact checkedAt thiếu được giữ rỗng, không lấy ngày tạo packet thay.
- Batch02:25 venue candidates,34 offer candidates; gaming7,workshop2,văn hóa2,mall5,café5,cinema4. Dedupe sơ bộ10 cơ sở đã có,14 lead mới cần người đối chiếu,1 dịch vụ trong tòa nhà đã có; không phải25 địa điểm mới được xuất bản.31 giá gaming chưa rõ đơn vị;3 giá vé bảo tàng cùng quyền lợi hai cơ sở cần chống tính trùng.34 HOLD,0 approved.
- Mỗi candidate có URL, ngày truy cập, phạm vi/lý do HOLD; hash chỉ của tóm tắt, không giả snapshot bytes. HTTP readable, nội dung đọc được, fact trích được, loại nguồn và human review là các tầng riêng. 68 decision records hợp lệ về cấu trúc không đồng nghĩa được con người duyệt.
- Registry production `priceQuotes=[]` và `geoVerifications=[]` giữ nguyên.20 geo candidates,71 chưa review;0 verified. Không thêm giả giá, pin, giờ mở cửa hoặc sức chứa. Giá test approved chỉ trong fixture Playwright/SSR, không vào bundle production.
- Research branch `nanbao/research-batches-01-02` xuất phát trực tiếp từ main90099e0, chỉ docs/JSON/CSV. Không chứa ingestion/UI mới, không có runtime import. CI của nhánh nghiên cứu được xem độc lập trên PR; không dùng137/29/54 như kết quả của baseline main.

## Ngoại vi và hành động cụ thể

- Governance HOLD:13–19 còn Draft/Open,0 review người dùng tại snapshot; main protected=false. API ruleset403 trong snapshot cũ không chứng minh gói hỗ trợ hay không hỗ trợ. Owner quyết định settings và merge; agent không sửa secrets/rulesets.
- Cron HOLD: truy vấn event=schedule trả0 run cho content-review và pilot-matrix. Cần một schedule run thật thành công trên default branch; không thay bằng dispatch.
- Staging release / rollback rehearsal / production release NOT_RUN cho candidate1882772. Owner cho phép từng bước theo `release/NEXT_PHASE_RELEASE_RUNBOOK.md`; release SHA cuối phải là main sau merge, không mặc định1882772 hoặc18c04b9.
- Source approval HOLD: người duyệt kiểm đúng branch/unit/cohort/ngày/quyền lợi và ký quyết định những quote đủ chứng cứ. Chỉ sau đó mới tạo data PR approved riêng, chạy lại gates; không buộc duyệt toàn bộ68 dòng cùng lúc.
- Geo HOLD: khảo sát/đối chiếu entrance thật trước khi nâng verified; không suy từ điểm tòa nhà hoặc OSM.
- Physical UAT NOT_RUN: iPhone Safari, Android Chrome, Zalo/Messenger, offline/SW update, storage/clipboard denied và pilot5–8 người. Dùng `NEXT_PHASE_DEVICE_UAT.md` cùng kit hiện có; người điều phối điền kết quả thật. Browser automation không thay thiết bị thật.

Giữ Plan v1, stop.cost VND/người, sidecar `ck:budget:v1`, b1/v1/z1 và routes. Tái sử dụng pricing/budget/evidence helpers, GroupBudget, Detail và Playwright; không thêm DB/backend/auth/tracking hoặc dependency runtime.
