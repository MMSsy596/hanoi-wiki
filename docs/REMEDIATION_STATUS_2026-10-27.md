# Hanoi Wiki — trạng thái kiểm tra 27/10/2026

Baseline đang dùng để đối chiếu: `0a404519d723c1da4bdd91751609d7c31cb04c07` trên `main`. Không đánh đồng CI đạt với website production đã chạy cùng SHA.

## Kết luận
- Software CI trên main: check-build, Chromium, Firefox, WebKit đạt ở GitHub run 39188698112 (19/10/2026); Cloudflare và Pages deployment jobs SKIPPED.
- Content review schedule có các lượt thành công ngày 19/10 và 26/10/2026; báo cáo là read-only, không duyệt nguồn.
- `priceQuotes` và `geoVerifications` production vẫn rỗng. 34 quote của Batch 01, 34 offer candidates của Batch 02 và 25 địa điểm ứng viên tiếp tục HUMAN_REVIEW_REQUIRED; không lấy nghiên cứu làm giá niêm yết đã xác nhận.
- Physical-device UAT, người thử độc lập, Zalo/Messenger và kiểm chứng thực địa chưa có kết quả để công bố PASS.
- PR #20 dùng base cũ và conflict với main; bộ hồ sơ còn thiếu được khôi phục bằng nhánh đồng bộ độc lập này, không cherry-pick đè các file production.
- Bảo vệ main chưa bật; chỉ owner quyết định quy tắc và quyền deploy.

## Điều kiện phát hành cần hoàn thành
1. Review thay đổi, xác nhận CI đúng SHA, không có lỗi nghiêm trọng.
2. Kiểm `dist/release.json`, preflight trên checkout sạch, deploy staging và verify-release HTTP toàn bộ artifact.
3. Kiểm trên thiết bị thật; với nhóm nhỏ thử luồng 3–6 người, giá có điều kiện, quỹ 1.000.001 VND, JSON/link b1, clipboard/storage bị chặn, chia sẻ qua Zalo/Messenger. Lưu số ca thực, KHÔNG tự suy nghiệm thu.
4. Kiểm chứng tối thiểu 15–20 địa điểm ưu tiên bằng nguồn trực tiếp và review có chữ ký; giá chỉ đi vào registry bằng PR duyệt riêng, gắn nguồn/branch/đơn vị/cohort/checkedAt/hạn.
5. Deploy production cùng artifact staging sau khi được phép; verify SHA/hash và hành trình người dùng trên URL thực.
6. Giữ lịch sử báo cáo nghiên cứu riêng khỏi các CSV đầu vào hiện tại trên main, tránh xung đột schema và vô tình phê duyệt.

## Những gì nhánh này không làm
Không sửa `main` trực tiếp, không ghi đè CSV hiện hành, không thêm giá/geo chưa duyệt, không đổi GitHub ruleset/secrets, không deploy, không khẳng định UAT đã hoàn tất.
