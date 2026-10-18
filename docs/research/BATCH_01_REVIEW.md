# Batch 01 — HUMAN_REVIEW_REQUIRED

Packet gốc được giữ nguyên trong seed-candidates-2026-10-18.json. 14 venue, 34 quote, 2 promo, 1 brand-only candidate; 3 venue mới chỉ là draft, không có pin hoặc giá production. CSV review để trống reviewer/decision; không coi agent là human approver. APPROVABLE_REFERENCE chỉ có nghĩa có thể trình người duyệt, không phải approved_reference.

Đối chiếu web hữu hạn ngày 18/10/2026: [Văn Miếu](https://www.vanmieu.gov.vn/vi/introduction/visitor-information) hiển thị vé phổ thông 70.000đ, ưu tiên 35.000đ và điều kiện miễn phí; [Hỏa Lò](https://hoalo.vn/Home/Ve) hiển thị vé 50.000đ và đối tượng giảm giá. Hai trang chưa được human reviewer ký thành quote production.

[VinWonders](https://vinwonders.com/vi/vinke-vinpearl-aquarium-price-and-regulations/) có bảng giá theo chiều cao, weekday/weekend/holiday và combo. Chiều cao không đồng nghĩa tuổi hoặc giới tính; cần chọn cohort và xác nhận điều kiện, không suy ra từ Plan.people. Promo hoặc combo không tự áp cho cả nhóm.

[LOTTE Hanoi Sky](https://www.lottecenter.com.vn/vn/hanoi-sky/) mở được nhưng còn cần reviewer xác nhận scope từng giá. Trang ticket Lotte World Aquarium không đủ số liệu chắc chắn từ lượt đọc; không lấy bài giá 2023 làm hiện hành. Các lượt đọc Playik, Dân tộc học và trang Nhật Phụ nữ lỗi/thiếu nội dung; không gắn ngày mới cho quote chỉ vì HTTP. Mỹ thuật trả trang không có nội dung trích xuất hữu ích, draft giữ HOLD.

Giữ HOLD_UNIT/HOLD_BRANCH cho Playik, Cộng và KOMBO như packet. Không gán giá món phụ thành giá bữa. Giá từ trang hãng không chứng minh branch áp dụng, đã hỏi trực tiếp hoặc còn đủ chỗ. Không có geo/capacity/hours được promote. 0 giá được human reviewer duyệt; mục tiêu 7 venue còn HOLD_EXTERNAL.

Review từng dòng CSV: định danh cơ sở, đúng chi nhánh, đơn vị/block, cohort, hiệu lực, phạm vi combo, loại ngày, source/checkedAt, reviewer và quyết định. Sau đó tạo data PR riêng vào priceQuotes.ts; giữ các HOLD ngoài registry. Không merge content candidate chỉ vì unit test xanh.

Sau review b97c209: pipeline gắn `provenance: unknown` cho mọi feed nghiên cứu, kể cả feed tự nhận nguồn operator hoặc reviewer. Người duyệt phải chủ động xác định loại nguồn, chi nhánh, ngày duyệt và phạm vi áp dụng trong data PR; 34 quote và 3 venue draft tiếp tục HOLD. URL mở được hoặc ngày nghiên cứu mới không làm nguồn trở thành công bố của cơ sở.
