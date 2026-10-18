# Quy trình duyệt tọa độ

Nguồn sự thật là `src/data/geoVerifications.ts`; adapter một chiều sinh trường legacy. Không tự điền verified trong seed. OSM/geocoder chỉ là candidate, © OpenStreetMap contributors, ODbL 1.0; giữ URL/license trong queue và JSON phân phối.

Reviewer phải đối chiếu đúng chi nhánh, địa chỉ và tọa độ cụ thể trên sơ đồ/nguồn chính thức hoặc khảo sát được phép; trang giới thiệu thương hiệu không đủ. Ghi URL, phạm vi exact_point, ngày, mô tả cách so khớp, reviewer, reviewNotes và reviewedAt trong PR. Schema chỉ kiểm quy trình, không xác nhận sự thật thay người duyệt.

Sai số 1–100m phải có lý do từ tỷ lệ sơ đồ/phương pháp đo và giới hạn thực tế; không mặc định 20m. Chỉ entrance/specific_poi/address_point có thể dùng strict radius. Building/area_centroid không đại diện cửa vào gian hàng. Không chép điểm tòa nhà vào từng cửa hàng; dùng quan hệ tòa nhà để mô tả.

Hồ sơ hết hạn review mất quyền strict radius cho tới khi đối chiếu lại; không tăng ngày hàng loạt. Hạ pin sai bằng rejected/review_required trong registry và dựng/phát hành lại. Không lưu GPS người dùng, ảnh người/biển số hay thông tin riêng tư vào hồ sơ public. Hiện 0 pin thật được duyệt; fixtures chỉ ở tests.
