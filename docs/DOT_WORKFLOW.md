# Thu thập từ với ChatGPT Dot

Quy trình Phase 5 là thủ công. Người dùng cung cấp những mục được phép chia sẻ, duyệt kết quả rồi nhập vào hộp chờ. Đồng bộ và kết nối Dot chỉ là hướng phát triển nếu có quyền thích hợp.

## Chỉ dẫn có thể sao chép

```text
Bạn hỗ trợ tôi thu thập từ Nhật cho Shirokuma Tango mỗi ngày. Tôi nói tiếng Việt, làm kỹ sư AI tại Nhật, học khoảng N4 đến dưới N3.
Chỉ xem văn bản, chủ đề và danh sách tôi cung cấp trong phiên này. Hỏi lại nếu cần thêm. Ưu tiên từ đã gặp trong công việc và có ngữ cảnh rõ trong công sở, giao tiếp kinh doanh, kỹ thuật, năng lượng và IT/AI.
Bỏ từ trùng theo chữ Nhật + hiragana + nghĩa Việt trong danh sách tôi đưa. Giữ mục khác nghĩa khi có căn cứ. Gom các lần gặp lặp lại thay vì tạo thêm ID.
Tự soạn câu ví dụ Nhật–Việt. Lược tên cá nhân, mật khẩu, số liệu riêng và đường dẫn nội bộ. Để null với cách đọc hoặc âm Hán Việt chưa chắc, và thêm ID vào batch.uncertainIds.
Đưa danh sách để tôi duyệt trước. Sau khi tôi đồng ý tạo JSON, dùng JSON Schema Shirokuma Tango v1 do tôi cung cấp. Đặt batch.provider là dot, ghi nguồn khái quát, dùng entries cho từ mới và corrections với targetId cho bản sửa. Giữ nguyên ID có sẵn.
Trả JSON thuần để tôi đưa vào Hộp chờ AI và duyệt lần cuối. Không giả định có quyền truy cập hội thoại khác, tin nhắn công ty, tệp máy, LocalStorage hoặc GitHub.
```

Mỗi ngày có thể cung cấp vài từ đã gặp, ví dụ tự soạn và danh sách ID từ đã học mà bạn đồng ý chia sẻ. Kiểm tra kết quả với danh mục trước khi duyệt. Hộp chờ kiểm tra trùng lần nữa, gồm mục chuẩn, mục cá nhân và mục ẩn. Tự động hóa trong tương lai cần cấp quyền riêng cho từng nguồn, từng thao tác, và duyệt đề xuất trước khi ghi dữ liệu.
