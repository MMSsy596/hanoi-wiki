# Mở rộng catalog ăn uống, đồ uống và đi chơi

Yêu cầu: nhiều danh mục cụ thể và nhiều quán trong mỗi danh mục, tiếp tục nội thành Hà Nội và không database. Thực thi trong cấu trúc hiện tại; chủ dự án đã cho phép tự hoàn thiện, không chờ confirm từng bước.

Thiết kế: 3 nhóm mới và 21 danh mục con. Entry thêm trường tùy chọn `categoryIds`, tương thích nội dung cũ. Một nhà hàng được gắn cả nướng và Hàn nhưng vẫn chỉ có một mã, một địa chỉ. Dùng cấu hình chung cho nhãn, bộ lọc, mô tả và dữ liệu seed; tách batch seed khỏi catalog chính để file hiện tại không tiếp tục phình to.

Giao diện: danh mục có số mục thực tế trên trang chủ; lọc danh mục theo nhóm trên trang địa điểm và khám phá; link sâu giữ lựa chọn. Thêm lựa chọn danh mục cho gợi ý để chọn được kiểu ăn/đi chơi cụ thể. Không tự đưa địa điểm chưa có giá vào ràng buộc ngân sách nghiêm ngặt.

Thứ tự thực hiện: kiểm tra coverage thất bại → taxonomy/seed dùng mapper sẵn có → UI/filter/gợi ý → kiểm tra dữ liệu và nguồn → unit/build/browser → push/deploy/xác minh live. Mỗi danh mục mới cần tối thiểu ba địa điểm có nguồn; số đếm theo thực thể, không tạo bản sao để tăng số lượng. Giá và tọa độ vẫn thể hiện đúng mức chưa xác nhận/xấp xỉ. Chợ hoa theo mùa phải ghi rõ lịch mùa, không biến thành hoạt động quanh năm.
