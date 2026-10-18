# Kiểm thử thiết bị — chưa nghiệm thu thực tế

Tách kết quả SIMULATOR_PASS khỏi MANUAL_PASS. Playwright WebKit không phải Safari iPhone vật lý. Mỗi dòng điền ngày, reviewer tự chọn mã, thiết bị/OS/browser, URL/SHA, expected/actual, trạng thái NOT_RUN/PASS/FAIL và bằng chứng đã ẩn thông tin riêng tư. Không đưa tên thật, tin nhắn, vị trí hoặc lịch cá nhân vào repo.

## Ma trận bắt buộc — trạng thái hiện tại NOT_RUN / HOLD_EXTERNAL

- iPhone Safari: mở canonical, browse, back/forward/reload; Add to Home Screen; restart; xác nhận playlist/kèo còn; sau tải đầu thử offline.
- Android Chrome: cùng bộ thao tác; cài PWA; cập nhật phiên bản SW và quay lại sau khi tab ngủ.
- Cả hai: từ chối GPS, nhập khu vực; private browsing hoặc storage bị giới hạn phải có cảnh báo và JSON backup.
- Chia sẻ canonical địa điểm và link kế hoạch v1/z1 qua Zalo hoặc Messenger; người nhận mở được bản chỉ đọc; lưu bản riêng không sửa bản gốc. Ghi preview thực tế, không suy ra từ OG HTML.
- Xuất/nhập JSON, ICS Unicode qua calendar thật; thứ tự playlist sau restart. Không dùng lịch thật để thử.
- Offline lần đầu chưa cài: trang không thể tải là giới hạn browser, không hứa dùng offline từ lần đầu. Sau cài: shell/browse hoạt động; bản đồ/nguồn/nghe nhạc cần mạng.

Mỗi lỗi ghi Journey J01–J10, BLOCKER/MAJOR/MINOR, thao tác tái hiện, mong đợi/thực tế, số lần tái hiện/số lần thử. Chỉ ký MANUAL_PASS sau khi thực sự thao tác; không ký theo báo cáo agent. Trước public pilot cần iPhone + Android và một kênh nhắn tin đã nghiệm thu.
