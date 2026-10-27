# Batch 01 — hồ sơ kiểm tra ngày 18/10/2026 (lưu lịch sử)

> Đây là hồ sơ nghiên cứu; không thay thế quy trình review đang có trên main. Không áp giá hoặc pin từ tài liệu này.

## Cập nhật đợt 18c04b9 ngày 18/10/2026

Đây là lượt kiểm lại mới, độc lập với ghi chép cũ bên dưới. Đã audit đủ 34 dòng giá, 14 venue, 3 venue draft, 2 promo và 1 brand-only. `batch-01-source-observations.json` ghi 19 URL (có cả NOT_RECHECKED), hash tóm tắt và giới hạn công cụ. CSV hiện tách `packet_researchedOn` khỏi `fact_checkedAt`; toàn bộ fact-date gốc còn thiếu, không tự điền ngày mới. 34 quyết định HOLD, reviewer trống, 0 approved, 0 rejected. Không thay packet gốc.

Văn Miếu và LOTTE Sky đọc được một phần giá/điều kiện. Trang Hỏa Lò mở được nhưng lượt trích mới chưa đọc được giá số; không dùng nhận định giá từ lượt cũ làm chứng cứ fresh. Mỹ thuật không trích được nội dung giá; Dân tộc học/Playik lỗi công cụ; Phụ nữ bị công cụ báo 403. VinWonders đọc không ổn định. Cộng có hai lần trích tên sản phẩm khác nhau tại cùng URL, cần người duyệt kiểm lại, đồng thời chưa chứng minh áp dụng Trúc Bạch. KOMBO vẫn chỉ là thực đơn thương hiệu.

Promo LOTTE đọc được ngày 20/10 và điều kiện vé nữ, nhưng văn bản trích không ghi rõ năm; năm 2026 trong packet còn chờ xác nhận. Promo Playik thiếu ngày/phạm vi nên HOLD_EVIDENCE, không áp tự động. Các quyết định máy chỉ chuẩn bị hồ sơ, không thay chữ ký người duyệt.

Các đoạn dưới là lịch sử đợt trước; ưu tiên observations và CSV cập nhật khi đánh giá tình trạng hiện tại.

Packet gốc được giữ nguyên trong seed-candidates-2026-10-18.json. 14 venue, 34 quote, 2 promo, 1 brand-only candidate; 3 venue mới chỉ là draft, không có pin hoặc giá production. CSV review để trống reviewer/decision; không coi agent là human approver. APPROVABLE_REFERENCE chỉ có nghĩa có thể trình người duyệt, không phải approved_reference.

Đối chiếu web hữu hạn ngày 18/10/2026: [Văn Miếu](https://www.vanmieu.gov.vn/vi/introduction/visitor-information) hiển thị vé phổ thông 70.000đ, ưu tiên 35.000đ và điều kiện miễn phí; [Hỏa Lò](https://hoalo.vn/Home/Ve) hiển thị vé 50.000đ và đối tượng giảm giá. Hai trang chưa được human reviewer ký thành quote production.

[VinWonders](https://vinwonders.com/vi/vinke-vinpearl-aquarium-price-and-regulations/) có bảng giá theo chiều cao, weekday/weekend/holiday và combo. Chiều cao không đồng nghĩa tuổi hoặc giới tính; cần chọn cohort và xác nhận điều kiện, không suy ra từ Plan.people. Promo hoặc combo không tự áp cho cả nhóm.

[LOTTE Hanoi Sky](https://www.lottecenter.com.vn/vn/hanoi-sky/) mở được nhưng còn cần reviewer xác nhận scope từng giá. Trang ticket Lotte World Aquarium không đủ số liệu chắc chắn từ lượt đọc; không lấy bài giá 2023 làm hiện hành. Các lượt đọc Playik, Dân tộc học và trang Nhật Phụ nữ lỗi/thiếu nội dung; không gắn ngày mới cho quote chỉ vì HTTP. Mỹ thuật trả trang không có nội dung trích xuất hữu ích, draft giữ HOLD.

Giữ HOLD_UNIT/HOLD_BRANCH cho Playik, Cộng và KOMBO như packet. Không gán giá món phụ thành giá bữa. Giá từ trang hãng không chứng minh branch áp dụng, đã hỏi trực tiếp hoặc còn đủ chỗ. Không có geo/capacity/hours được promote. 0 giá được human reviewer duyệt; mục tiêu 7 venue còn HOLD_EXTERNAL.

Review từng dòng CSV: định danh cơ sở, đúng chi nhánh, đơn vị/block, cohort, hiệu lực, phạm vi combo, loại ngày, source/checkedAt, reviewer và quyết định. Sau đó tạo data PR riêng vào priceQuotes.ts; giữ các HOLD ngoài registry. Không merge content candidate chỉ vì unit test xanh.

Sau review b97c209: pipeline gắn `provenance: unknown` cho mọi feed nghiên cứu, kể cả feed tự nhận nguồn operator hoặc reviewer. Người duyệt phải chủ động xác định loại nguồn, chi nhánh, ngày duyệt và phạm vi áp dụng trong data PR; 34 quote và 3 venue draft tiếp tục HOLD. URL mở được hoặc ngày nghiên cứu mới không làm nguồn trở thành công bố của cơ sở.
