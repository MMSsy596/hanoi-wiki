# Thực thi review 794e9bc

Đầu vào: HANOI_WIKI_REVIEW_AND_AGENT_BACKLOG_794e9bc.md, chủ dự án yêu cầu triển khai ngày 18/10/2026. Baseline 794e9bc. Giữ React/TS/Vite, không DB; giữ v1 plans/link cũ và quyền riêng tư.

## Các bước

- [x] A: chế độ khám phá riêng, sức chứa, cảnh báo lịch trình, evidence và ICS.
- [x] B: setlist ba pha, scenarios/quan hệ và outline nhiều điểm, mở rộng nội dung.
- [ ] C: hàng đợi geo/audit, bản đồ, HTML public/SEO, browser CI và release SHA.
- [ ] Regression, review độc lập, staging/live, commit và phát hành.

## Quyết định

- Ruling: làm trong nhánh riêng ở checkout sạch hiện tại — tái sử dụng môi trường đang chạy, tránh worktree không cần thiết; không thay main trước kiểm chứng.
- Ruling: các mục Later cần tài khoản/DB/booking chỉ là hướng tương lai, không triển khai ngoài ràng buộc của chủ dự án.
- Ruling: tọa độ/giá/sức chứa không được nâng thành verified từ cú pháp, HTTP 200 hoặc geocoding tự động. Hoàn thiện hạ tầng, audit nguồn và ghi rõ phần nào thiếu bằng chứng, không giả nghiệm thu 20 pin.
- Ruling: token CI chỉ được lấy từ secret do chủ tài khoản cung cấp; không sao chép OAuth cá nhân vào GitHub. Có thể phát hành có gate bằng phiên Cloudflare hiện được ủy quyền.

## Bằng chứng

Ghi bổ sung khi từng đợt hoàn tất; tài liệu này không phải xác nhận hiện trạng quán ngoài đời.

- Unit/content/type/build và browser regression đã qua trước release; review độc lập phát hiện stale outline, append giờ sau reorder, base Pages. Đã sửa và thêm regression; không đổi giờ thủ công.
- 50 metadata bài hát từ Apple API, 20 trò chơi mới. Canonical model có adapter v1, 227 HTML public. Tọa độ OSM ứng viên chỉ vào queue, chưa nâng pin production.
- C: phần code/queue/SEO/CI đã làm; nghiệm thu 20 pin verified và kích hoạt deploy CI chờ bằng chứng/secret riêng. Theo dõi đầy đủ tại REVIEW_BACKLOG_DELIVERY.md.

- Cài sạch npm ci thành công sau khi dừng preview cũ đang khóa esbuild trên Windows. 46 unit tests, 11 browser tests (gồm smoke cũ 29 tình huống) qua; đã xem ảnh setlist mobile, không tràn ngang. Pages build prefix/canonical/hash alias qua.
