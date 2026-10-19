# Sửa review PR13–19 tại baseline b97c209

Ngày 18/10/2026. Đầu vào: `HANOI_WIKI_PR13_19_REVIEW_B97C209.md`. Phạm vi là sửa P1-01, P1-02 và P2-03/04/05; giữ draft PR, không tự duyệt nguồn, merge hoặc deploy.

## Tái hiện trước khi sửa

- `npx vitest run tests/priced-proposals.test.ts tests/pricing.test.ts tests/quote-ingestion.test.ts`: 4 thất bại, 37 đạt. Proposal 100.000đ vẫn được nhận khi kèo đã có 250.000đ/quỹ 300.000đ; 50.000đ extras bị bỏ qua; rate phòng 100.000đ/block 30 phút không bị HOLD dù có rate cùng điều kiện/block 60 phút; feed tự nhận operator vẫn ra provenance operator_published.
- `npx playwright test e2e/group-budget.spec.ts --grep P1-01 --retries=0`: 1 thất bại. Chọn quỹ nhóm 1.000.001đ/3 người rồi thêm phác thảo, PlanPage chuyển thành per_person. Dữ liệu đi qua trường v1 làm tròn xuống, không mang theo quỹ chính xác.
- Các kiểm tra được viết trên code b97c209 trước khi thay implementation; không sửa assertion để chấp nhận hành vi lỗi. Regression hiện có không bị giảm tiêu chí; bỏ retry mặc định để kết quả không dựa vào lần chạy lại.

## Nguyên nhân và cách sửa

**P1-01:** callback chỉ truyền constraints v1 nên mất basis và phần dư. `PlannerBudgetRequest` mang số VND và basis riêng; `budgetForAppend` giữ quỹ chính xác trong sidecar, còn constraint v1 chỉ ghi bản xấp xỉ sau cùng. Kèo trống nhận quỹ đang chọn dù có draft trống cũ; kèo đã có stop/extras giữ nguyên quỹ hiện tại và có cảnh báo rõ. Khi đổi số người ở bước thêm, quỹ cũ được giữ bằng VND nhóm, không nhân lại. Biên group tối đa 100 tỷ VND chỉ để biểu diễn chính xác envelope vốn hợp lệ 1 tỷ/người × 100 người; giới hạn đơn giá không tăng. App lưu sidecar ngay tại Planner, không đợi người dùng ghé PlanPage.

**P1-02:** proposal chỉ so tổng điểm mới. `appendedBudgetGate` dùng cùng `budgetSummary`/`estimateStopCost` như kèo cuối cho existing, proposed và combined, bao gồm extras, số người, ngày và duration hiện tại. Strict chặn cả vượt quỹ lẫn unknown. Preview hiển thị đã có/thêm/tổng/quỹ/còn lại/số khoản chưa rõ. Thay plan/draft làm mất hiệu lực gợi ý cũ; snapshot revision và phép tính cuối được kiểm lại trong handler ghi state. Đổi điểm cũng chạy cùng gate. Chế độ khám phá là lựa chọn rõ ràng khi còn unknown, không biến unknown thành 0đ đã xác nhận.

**P2-03:** conflict signature thiếu block/tài nguyên/tier. Bổ sung so billingBlockMinutes, allowsMultipleResources và giới hạn nhóm tại các khoảng điều kiện giao nhau. Tier nhóm không giao nhau và điều kiện tách biệt vẫn dùng được; không đánh đồng chúng với xung đột.

**P2-04:** pipeline hard-code operator_published. Mọi feed nghiên cứu nay mặc định unknown, bỏ qua provenance/reviewer tự khai trong feed. CSV thêm cột nguồn cần reviewer phân loại, ngày duyệt và phạm vi áp dụng; registry production vẫn rỗng, 34 quote và 3 venue draft giữ HOLD.

**P2-05:** lời chú thích chưa theo phép tổng mới. Panel nói rõ đã cộng extras nhóm nhập, còn khoản chưa chọn/chưa rõ ngoài tổng. Browser kiểm cả một phí nhóm và extras, preview 300.000đ khớp tổng sau append/reload.

Không đổi Plan.version, parser v1/z1 hoặc cấu trúc envelope b1. Không thêm runtime dependency, database, service hoặc dữ liệu production. Reuse module budget/pricing/proposals, nextStopStart, validation, storage và pipeline hiện có; không tạo helper module riêng.

## Kiểm chứng cuối

Kết quả fresh và SHA được ghi trong PR19 sau khi cập nhật stack. Bộ mới kiểm quỹ 1.000.001đ qua cả onAdd/onAppend, draft trống cũ, reload ngay ở Planner, đổi trang, JSON export/import và clone b1; quỹ cũ có warning; 250k+100k bị chặn, 250k+50k đạt, extras/unknown được xét, phí nhóm cố định khi đổi người, date/duration mới và revision thay sau generate.

Các gate bắt buộc: npm ci; npm test; check:data; check:geo; review:content; stage:quotes; build; root browser; Chromium/Firefox/WebKit; Pages subpath; full artifact manifest qua HTTP. Browser automation không thay UAT thiết bị thật hoặc xác nhận nguồn giá.

Human review độc lập và quyền merge/phát hành vẫn cần maintainer. iPhone/Android thật, Zalo/Messenger, khảo sát giá/geo/capacity, staging và production cho SHA mới là HOLD/NOT_RUN. Không báo các mục này PASS từ kết quả CI.

## Post-fix review tại 8d51f4c — P1-03 và P2-06

Baseline refresh: HEAD/origin PR19 cùng 8d51f4c, working tree sạch; 119 unit tests đạt trước khi sửa. Phạm vi theo HANOI_WIKI_POST_FIX_REVIEW_8D51F4C.md, không mở lại các finding đã đóng nếu không có bằng chứng mới.

- P1-03 RED: 3 unit tests thất bại vì `unknownItems=[]` khi không có khoản active hoặc quantity 0, và mixed known+zero bị complete. Browser RED hiển thị 0 khoản chưa rõ thay vì 1. Fix: quantity 0 không cộng tiền và vẫn đánh dấu phạm vi chi phí chưa xác nhận; danh sách trống tạo unknown rõ ràng. Lớp tổng bảo vệ thêm nếu estimate chưa complete mà không có unknownItems. Strict preview/gate cuối cùng dùng cùng phép tổng nên không nhận venue chưa có giá như miễn phí. Mixed giữ phần tiền đã biết và trạng thái partial; quote miễn phí đã duyệt với quantity dương vẫn complete. Không thêm cờ xác nhận phạm vi hoặc đổi schema v1/b1.
- P2-06 RED: component thật nhận callback false nhưng vẫn khóa nút/hiện đã thêm. Callback nay trả boolean xuyên App → Planner → ScenarioProposals, gồm các nhánh giới hạn số stop/giờ/ngân sách/revision. Chỉ ghi trạng thái added khi true. Toast lý do từ App vẫn giữ; tạo lại gợi ý sau từ chối vẫn dùng được. Test fixture tách khỏi production bundle kiểm false/true mà không phụ thuộc việc App remount danh sách; luồng App thật tiếp tục kiểm không ghi kèo khi revision đổi.
- Ruling về hành vi: quantity 0 vẫn là bỏ khoản khỏi phép tính, nhưng không chứng nhận đã đủ chi phí tại venue. Muốn bỏ một khoản tùy chọn khỏi phạm vi, xóa dòng đó; quote 0đ active vẫn khác quantity 0. Giữ bảo thủ khi còn dòng không chọn, tránh tự giả định miễn phí.
- Advisory về fallback checkedAt: chưa thay đổi ngày nghiên cứu hoặc nâng bất kỳ candidate nào thành approved. Ngày packet không được dùng thay evidence per-offer để duyệt; registry trống và hàng chờ vẫn HUMAN_REVIEW_REQUIRED. E2E với quote thật đã duyệt là gate của đợt duyệt giá đầu tiên, chưa được báo PASS.

Kiểm tra bắt buộc của đợt này: npm ci, toàn bộ unit/browser, check:data/geo, content review, stage:quotes, root/Pages build, ba engine và full manifest qua HTTP. Số lượng và SHA fresh được ghi trong PR19; các kết quả cũ ở phần trên là lịch sử. Không merge/deploy hoặc tự duyệt giá/geo/settings/secrets.
