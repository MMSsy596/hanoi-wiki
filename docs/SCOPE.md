# Đối chiếu PRD với ràng buộc không database

PRD đính kèm là đầu vào tham khảo. Yêu cầu mới nhất của chủ dự án là website miễn phí qua GitHub Pages hoặc Cloudflare, không database; do đó không triển khai ASP.NET/PostgreSQL/PostGIS từ tài liệu gốc.

- Wiki, taxonomy, browse/detail, filters, collections → dữ liệu typed trong Git + React, sẵn dùng.
- Karaoke/game/activity → metadata, hướng dẫn tự biên soạn, playlist local, timer.
- Geo → pin xấp xỉ biên tập, GPS tạm thời và khoảng cách tham khảo, OSM opt-in, chỉ đường theo địa chỉ. Chính xác theo bán kính chỉ nhận geo đã kiểm chứng; kho hiện chưa có pin đạt cấp đó.
- Recommendation → rule engine tại trình duyệt, hard constraints trước scoring. Không dự đoán giá chưa biết hoặc trạng thái mở cửa. Ngân sách từng ý tưởng khác tổng lịch trình.
- Plan → localStorage, edit timeline, cảnh báo overlap và qua ngày, partial cost, chia tiền, snapshot share, JSON backup và ICS.
- Admin/auth/CMS → workbench local + quyền GitHub/review PR/CI. Không mật khẩu hard-code; không giả lập RBAC client.
- Revisions/audit/backup/restore → Git history và revert; kế hoạch backup JSON + import. Không có DB để migration, transaction hoặc restore DB.
- Read/edit tokens/revoke/concurrency → thay bằng link immutable chứa snapshot chỉ đọc, copy-to-edit. Không thực hiện revoke, expiry hoặc realtime vì không server. Giới hạn này được hiển thị cho người dùng.
- Search backend → tiếng Việt normalize, truy vấn nhiều từ kết hợp; chưa có index toàn văn server hoặc semantic search.
- PWA → shell/nội dung public offline; map/provider links online. Không prefetch OSM tiles.
- Metrics → không gửi telemetry để giữ website riêng tư và free. Chưa có WUP/coverage theo người dùng thật hoặc beta nhiều tuần. Coverage bằng bộ test chỉ là test chức năng.
- Community, booking, AI cá nhân hóa, bản đồ routing, weather API, nhiều thành phố → chưa bật, không nằm trong runtime bản miễn phí không DB.

Hạng mục vận hành cần tiếp tục sau bàn giao: kiểm tra trực tiếp từng địa điểm, xác minh tọa độ/giá/giờ, tăng độ phủ quán độc lập và karaoke/boardgame, beta thực tế với người dùng, mở rộng nội dung theo phản hồi. Không tăng số lượng bằng dữ liệu bịa để đạt target.
