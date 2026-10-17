# Chốt Kèo Wiki — thiết kế không database

Yêu cầu trực tiếp của chủ dự án ưu tiên hơn kiến trúc backend/PostGIS trong PRD đính kèm. Xây React + TypeScript + Vite, toàn bộ dữ liệu biên tập trong Git, hash routing để refresh và link sâu hoạt động trên GitHub Pages. Có thể dùng cùng dist trên Cloudflare Workers Static Assets. Không tài khoản, không secret ở client, không API trả phí.

Luồng: khám phá → tìm/lọc wiki → chi tiết → lưu hoặc thêm vào kèo → điều chỉnh thời gian/chi phí → sao chép liên kết, JSON, lịch ICS. GPS opt-in chỉ ở bộ nhớ phiên; không ghi vào link hoặc kho lưu. Link chứa snapshot lịch trình, ai giữ link đọc được; không có revoke hay đồng bộ nhiều người khi không có server. Muốn thu hồi phải dùng một backend ở tương lai.

Nội dung: karaoke metadata không chứa lời/âm thanh; trò chơi có luật, biến thể, an toàn; hoạt động có hướng dẫn tự tổ chức; địa điểm dẫn nguồn chính thức, nhãn độ tin cậy, tọa độ xấp xỉ nếu chưa đối chiếu thực địa, không suy đoán mở cửa. Giá hoạt động là ngân sách biên tập, giá quán không rõ phải ghi chưa xác nhận. Không dùng metadata giá ước lượng làm bằng chứng giá vé.

Các chủ đề mở rộng: photowalk, photobooth, workshop, cafe làm đồ thủ công, đi bảo tàng, pickleball cho người mới, digital detox, chạy bộ nhẹ, đổi sách, ở nhà ngày mưa, hẹn hò nhẹ nhàng. Đây là tuyển chọn biên tập; không coi là bảng xếp hạng xu hướng định lượng.

CMS thích hợp static: workbench biên tập nhập/xuất JSON, preview và validation; xuất dữ liệu để review qua GitHub PR, không giả lập auth. Bản nháp local không thể xuất bản trực tiếp tới trang công khai. Git history là revision/audit, CI kiểm tra schema và publish gate.

PWA cache app và asset cùng origin, không cache tiles/nguồn bên thứ ba. Search normalize tiếng Việt; recommendation lọc cứng trước chấm điểm, giải thích số kết quả thật; giá không rõ không lọt strict budget. Phân biệt tổng đã biết với khoản chưa rõ.
