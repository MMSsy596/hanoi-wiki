# Phiếu review venue — TEMPLATE / chưa duyệt

- venueId chính xác trong catalog:
- Tên chi nhánh/đơn vị vận hành/địa chỉ hiện công bố:
- Quan hệ tòa nhà cha, tầng/cửa vào (unknown nếu chưa đủ nguồn):
- Điểm WGS84 [lat,lng], pointType entrance/specific_poi/address_point/building/area_centroid:
- method on_site/operator_location/official_map/osm_candidate/geocoded_address:
- precisionMeters và **cách ước lượng sai số thực tế**:
- URL evidence cụ thể của đúng tọa độ/cơ sở (trang thương hiệu chung chưa đủ):
- checkedAt, supports exact_point/address/entrance/building, note giải thích cách so khớp:
- reviewer (mã biên tập/Git username, không PII), reviewedAt, reviewAfterDays:
- reviewNotes và quyết định candidate/review_required/verified/rejected:
- Price: unknown hoặc giá + đơn vị/người/giờ/phòng/sân + phạm vi bao gồm + nguồn riêng:
- Capacity: unknown hoặc số và nguồn riêng:
- Hours: unknown hoặc lịch áp dụng + nguồn/ngày đối chiếu riêng; không suy ra đang mở:
- Hạn chế/mâu thuẫn nguồn:
- Maintainer PR/review decision:

Không dùng OSM candidate/centroid làm entrance verified. Cùng mall không chứng minh cửa vào mỗi quán. Không ghi GPS người dùng/người khảo sát, ảnh người/biển số hay địa chỉ nhà vào repo. `npm run check:geo` kiểm cấu trúc và coverage, không ký duyệt thay reviewer. Chỉ cập nhật đúng venue đã xem; không tăng checkedAt hàng loạt.
