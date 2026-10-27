# Nghiệm thu thiết bị và pilot — chưa chạy

Mọi dòng dưới đây là NOT_RUN. Dùng cùng `DEVICE_UAT_CHECKLIST.md`, `PILOT_TEST_SCRIPT.md`, `PILOT_RESULTS_TEMPLATE.md`; không cần thêm form, upload hoặc analytics.

- iPhone Safari thật: mở kèo, chọn 3 và 6 người, nhập quỹ 1.000.001đ; vé + phòng/block + gửi xe, đổi cách hiển thị, reload, xuất/nhập JSON. Ghi số tiền trước/sau, nguồn/ngày/điều kiện có đọc rõ không.
- Android Chrome thật: cùng hành trình; chặn storage, chặn clipboard, nhập JSON sai, mở b1 read-only rồi clone. Xác nhận lỗi rõ ràng và dữ liệu kèo cũ được giữ.
- Zalo và Messenger: gửi link bằng tài khoản người thử sau khi họ đồng ý, ghi preview/mở link/clone thực tế. Không dùng kết quả Playwright thay bằng chứng này; không gửi tự động từ agent.
- Kích thước 320–1440px, bàn phím, zoom, offline và nâng phiên bản SW: giá đã cũ phải báo cần đối chiếu, không tự cập nhật checkedAt. Kiểm mixed cohort và vé miễn phí đủ điều kiện khác quantity=0.
- 5–8 người thử ẩn danh: chốt một kèo trong ngân sách; giải thích khoản đã biết/chưa biết; tìm cơ sở và đường đi khi chưa có pin verified; chỉ ra nguồn giá và phần tự nhập. Ghi trở ngại, thao tác, kết quả và ý kiến, không lưu tên/số điện thoại/GPS.

Mỗi evidence cần: mã ca, thiết bị/OS/browser, ngày, build SHA, bước thực hiện, kỳ vọng, kết quả thực tế, PASS/FAIL/NOT_RUN, người điều phối (nếu tự nguyện), đường dẫn ảnh cục bộ không chứa dữ liệu riêng. Tất cả đang NOT_RUN; người điều phối ký sau khi thử thật.
