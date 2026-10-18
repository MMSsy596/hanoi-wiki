# Findings đã tái hiện bằng kiểm thử

## UX01 — MAJOR — menu mobile không đóng bằng Esc

J06/J08, Chrome 390×844, baseline d72410e. Mở menu rồi Esc: aria-expanded vẫn true. Expected: đóng và trả focus nút mở. Nguyên nhân: chỉ có click toggle, thiếu keyboard handler. Regression `pilot-ux.spec.ts` đã FAIL trước fix và PASS sau. Fix cục bộ trong App effect: chỉ lắng nghe khi menu mở, cleanup listener, Esc đóng và focus trigger. Không thêm focus trap vì menu là navigation disclosure, không modal.

## UX02 — MAJOR — kênh đính chính không truy cập được với khách

J01, trang canonical Cộng Trúc Bạch và Nguồn & đính chính. Baseline có href tới Issues private; khách không có quyền không thể dùng kênh đó. Regression kiểm link private FAIL trước fix. Thay bằng component tải mẫu text tại máy, ghi mã/tên entry và chỗ điền nguồn; nêu rõ chưa có kênh tiếp nhận công khai, gửi thủ công cho người giới thiệu app. Không tự bịa email, không upload. Test PASS sau fix. Owner cần xác nhận contact công khai để thay hướng dẫn thủ công.

## DATA01 — MAJOR trong reviewer tooling — record sai kiểu làm validator crash

Reviewer number / evidence null làm geoClaimErrors ném TypeError thay vì trả danh sách lỗi. Unit regression RED→GREEN; guard kiểu dữ liệu trước trim và trước đọc evidence. Không làm record giả hợp lệ. Không ảnh hưởng dữ liệu production hiện có vì registry thật rỗng.

## DATA02 — MINOR được xử lý trong scope label theo plan

Hồ sơ rejected/review_required/expired trước đây đều hiện cùng nhãn xấp xỉ chung. Bổ sung nhãn trạng thái rõ, strict trust vẫn fail-closed. Fixture test xác nhận chuyển trạng thái và hết hạn tự loại khỏi radius. Không có nghiệm thu địa điểm thật.

Các nhận xét dựa trên người thử thực: chưa có, DEFERRED tới UAT. Kiểm tra tự động không chứng nhận WCAG đầy đủ. Không có kết quả thiết bị iOS/Android hay preview Messenger/Zalo.

## UX03 — MAJOR — chọn bán kính dù chưa có điểm đạt chuẩn

J01/J08: sau opt-in GPS, bộ lọc radius vẫn bật khi 0 pin verified; mọi kết quả địa điểm bị loại nhưng tính năng trông như khả dụng. Regression bỏ gate disabled xác nhận FAIL, thêm gate PASS: giữ lựa chọn khu vực và giải thích “bán kính chính xác chưa khả dụng”. Vị trí không vào URL hoặc ck:plan. Không giả tăng verified để làm bộ lọc có kết quả.
