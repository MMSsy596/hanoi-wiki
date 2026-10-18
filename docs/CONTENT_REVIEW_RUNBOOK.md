# Đối chiếu định kỳ

`npm run review:content` tạo output/content-review.json và .md hoàn toàn offline. REVIEW_DATE=YYYY-MM-DD để tái lập ngày; cùng catalog/ngày sẽ có cùng fingerprint. Queue ưu tiên theo hạn nguồn và fact thiếu, chọn 20 nơi đa dạng khu vực/danh mục. Không có dữ liệu độ phổ biến nên không xếp theo lượt xem giả.

`npm run review:content -- --probe` bật kiểm tra URL tùy chọn: hai request đồng thời, timeout 8s, tối đa hai lần, cache 24h local. 403 là blocked; 429 rate_limited; 404/410 not_found; 5xx server_error; timeout/network_error tách riêng. Không suy ra quán đóng/mở từ HTTP. Nguồn lỗi không làm PR/build phụ thuộc mạng ngoài.

Workflow hàng tuần chỉ xuất báo cáo offline, quyền contents:read, lưu artifact 14 ngày. Chạy thủ công có thể bật probe. Không tự mở issue hoặc gửi thông báo; fingerprint giúp maintainer tránh báo cáo trùng khi quyết định tạo issue. Không sửa checkedAt, giá, sức chứa hay geo từ report/probe.

Reviewer phải mở đúng nguồn chi nhánh, kiểm fact cụ thể và chỉ sửa claim cùng ngày của nguồn thực sự đã xem. Nguồn danh bạ đủ gợi ý, chưa đủ nghiệm thu price/capacity/geo. Missing_claim là mâu thuẫn field và evidence; không cố diễn giải tự động mọi câu văn thành claim. Đối chiếu thêm nội dung mô tả thủ công. Trùng địa chỉ/tòa nhà chỉ gợi ý; không tự gộp/xóa cơ sở.

Geo theo GEO_VERIFICATION_PROTOCOL.md. Không chép GPS, secrets, ảnh riêng tư vào artifact. Queue không phải đầu vào auto-publish. Rollback workflow bằng disable trên Actions hoặc revert commit; dữ liệu nội dung chưa bị script sửa nên không cần migration.
