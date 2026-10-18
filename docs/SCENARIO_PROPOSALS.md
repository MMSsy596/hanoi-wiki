# Ghép phương án lịch trình

Giữ Plan v1 ở biên. Proposal là mô hình riêng gồm leg có activityId và venueId tùy chọn; khi xác nhận chuyển thành một stop/leg. Tên stop giữ cả hoạt động/quán; entryId là venue nếu có để cảnh báo sức chứa vẫn hoạt động. Không nhân đôi thời lượng hoạt động và thời lượng gợi ý ghé quán.

Quan hệ activityVenue hiện theo danh mục biên tập, cần liên hệ để xác nhận dịch vụ thực sự. Không tuyên bố đó là bằng chứng cơ sở cung cấp dịch vụ. Chi phí hoạt động tại quán chỉ dùng giá quán khi hoạt động không có khoản riêng; nếu không biết bao gồm gì thì cả leg là unknown. Hoạt động tự tổ chức có dự trù biên tập và yêu cầu nhóm chọn nơi; chưa gồm thuê địa điểm.

Giữ kind/category/area/tuổi/không gian/capacity/radius; scenario mưa không ghi đè lựa chọn outdoor thành indoor mà trả empty state. Chỉ mở unknown sau opt-in. Tổng phần đã biết không vượt dự trù, tổng phút gồm buffer. Chưa có ETA hoặc giờ mở cửa xác nhận. Pin approximate không cho strict radius.

Tối đa ba phương án, ba leg/phương án; không lặp hoạt động hoặc cùng tòa nhà. Đổi điểm chỉ từ ứng viên cùng vai trò đã qua constraints và tính lại tổng. Chặn thêm lặp trong phiên của phương án, vượt 30 stop hoặc hết ngày. Thêm nguyên khối theo max end hiện tại; không đổi ngày/giờ người dùng nhập.

Giới hạn: có thể chỉ có một leg hoặc phương án tự tổ chức vì dữ liệu thật còn thiếu. Không biến thiếu bằng chứng thành một lịch trình đã đặt chỗ. Không lưu GPS vào proposal hoặc plan/share.
