# Mẫu prompt dùng thủ công

Trong **Cài đặt → Tích hợp AI**, chọn trợ lý, nhiệm vụ, phòng ban, chủ đề, trình độ, độ khó, ưu tiên và số mục tối đa. Mặc định dành cho kỹ sư AI nói tiếng Việt, trình độ N4 đến dưới N3, học để làm việc tại Nhật. Nút **Tạo prompt** chèn JSON Schema và ví dụ hợp lệ cho cấu hình. **Sao chép prompt** chỉ ghi clipboard. Bạn quyết định nội dung nào được dán sang trợ lý.

## ChatGPT, Claude hoặc trợ lý tương thích

1. Chọn một chủ đề hoặc đoạn Nhật được phép chia sẻ. Lược tên cá nhân, số liệu riêng, thông tin truy cập và đường dẫn nội bộ trước khi dán.
2. Sao chép prompt từ ứng dụng, dán vào phiên trò chuyện bạn chọn. Yêu cầu trả JSON thuần theo [hợp đồng](AI_INTEGRATION.md).
3. Dán hoặc tải JSON kết quả vào **Hộp chờ AI**. Kiểm tra chữ Nhật, âm đọc, nghĩa, danh mục và các dòng chưa chắc.
4. Sửa dữ liệu trong hộp chờ nếu cần, chọn cách xử lý mục trùng, rồi duyệt từng dòng hoặc một nhóm. Kiểm tra từ đã duyệt trong Thư viện.

## Trích xuất hoặc tạo từ

```text
Chọn tối đa 12 từ tiếng Nhật thực dụng từ chủ đề hoặc đoạn đã được phép chia sẻ bên dưới.
Người học nói tiếng Việt, làm kỹ sư AI tại Nhật, trình độ N4 đến dưới N3.
Ưu tiên cách dùng công sở, kỹ thuật, năng lượng và IT/AI. Thêm ví dụ Nhật–Việt tự soạn khi phù hợp.
Trả một đối tượng JSON schemaVersion 1 theo JSON Schema Shirokuma Tango đính kèm. Dùng entries cho từ mới.
Chỉ dùng các ID danh mục được chỉ định. Dùng null khi chưa chắc cách đọc hoặc âm Hán Việt.
Ghi ID chưa chắc vào batch.uncertainIds. Lược thông tin cá nhân, bí mật truy cập, số liệu và đường dẫn nội bộ.
```

## Rà soát và sửa mục hiện có

```text
Rà soát mục gốc do người dùng cung cấp. Kiểm tra riêng chữ Nhật, hiragana, âm Hán Việt và nghĩa tiếng Việt.
Trả JSON schemaVersion 1. Dùng entries: [] và corrections: [{ "targetId": "ID-goc", "changes": { ... } }].
Giữ targetId chính xác, chỉ đưa trường cần sửa và đánh dấu ID chưa chắc trong batch.uncertainIds.
Khi cần tạo nội dung ôn, dùng examples cho câu Nhật–Việt và usageNotes cho gợi ý ghi nhớ.
```

Thay các giá trị minh họa bằng dữ liệu thực và đính kèm [JSON Schema đã tạo](ai-vocabulary.schema.json). Các prompt có cấu hình sẵn trong ứng dụng thuận tiện hơn khi cần ID danh mục chính xác.
