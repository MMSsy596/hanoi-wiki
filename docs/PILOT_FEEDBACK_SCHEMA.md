# Phiếu tối thiểu, lưu tại máy điều phối

Không có parser/form/upload mới trong app. Dùng Markdown dưới đây, tối đa 20 findings/buổi; không ghi tên/email/điện thoại/GPS/lịch/chat thật. Dùng mã P01… do điều phối viên cấp; tự đối chiếu PII thủ công trước khi gửi. Không đưa phiếu thô vào Git/artifact CI.

```text
Session code: S01 (không định danh)
Ngày:
Thiết bị/OS/browser:
Release SHA:
Journey: J01..J10
Task: completed_independently | assisted | incomplete | not_run
Finding ID: S01-F01
Severity: BLOCKER | MAJOR | MINOR
Steps (tối đa 10 bước):
Expected:
Actual (chỉ mô tả lỗi, không dữ liệu người thử):
Reproduced: số lần tái hiện / số lần thử
Evidence: ảnh đã làm sạch hoặc NONE
Unknown questions: đúng / sai / không trả lời cho từng câu
Consent to share sanitized finding: YES | NO
Owner action / status:
```

Không xuất định danh session thành URL hay analytics. Người điều phối rà lại từng câu tự do và ảnh; nếu còn PII thì thay bằng mô tả tổng quát hoặc loại bỏ. Không khẳng định có công cụ tự động xóa mọi PII. Chỉ chuyển findings đã có consent, không gửi tự động tới webhook/email/issue.
