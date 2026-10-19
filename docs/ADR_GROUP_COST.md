# ADR — giá theo đơn vị và sidecar dự trù nhóm

Stop.cost và totals(Plan v1) tiếp tục VND/người. Registry PriceQuote độc lập, approved_reference cần reviewer/date/branch; metadata hợp lệ chưa chứng minh sự thật. Unit phòng/sân/bàn cần block có nguồn, tài nguyên được chọn và xác nhận. Hạng phòng không thay verifiedCapacity.

BudgetDraft v1 gắn stop ID+entry ID, fingerprint danh sách stop sắp theo ID để reorder không mất dự trù. People/date/start/duration được lấy từ Plan hiện tại để recompute, không chép snapshot thành giá hiện hành. Các stop thay thế entry phải bỏ lựa chọn cũ. Envelope b1 cho plan + sidecar riêng; parser v1/z1 không đổi. Không lưu GPS/PII hoặc tự upload.

Hoàn chỉnh chỉ là các khoản đã chọn đủ điều kiện tham khảo, chưa phải giá toàn buổi/đặt chỗ. Giá stale ở ngày hiện tại hoặc ngày lên kèo, unit/branch chưa rõ, holiday calendar chưa xác nhận, eligibility chưa chọn và combo trùng đều HOLD. Vé thật 0đ có thể tính nếu đúng điều kiện. Manual là dự trù nhóm nhập, không phải giá đã xác minh. Exact VND chia phần dư theo thứ tự số người, không thu tên.

Chưa có reviewer độc lập ký packet nên registry production trống. UI vẫn dùng được với manual và legacy, không nới gate để đạt quota 7 venue.
