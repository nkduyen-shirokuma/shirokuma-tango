# Tích hợp AI qua GitHub

ChatGPT, Codex hoặc tác nhân được cấp quyền có thể đề xuất bổ sung từ vựng qua pull request. Schema dùng chung trong [DATA_SCHEMA.md](DATA_SCHEMA.md) là hợp đồng đầu vào. Ứng dụng Phase 1 chạy độc lập trong trình duyệt.

1. Chuẩn bị các mục được phép chia sẻ. Tách dữ liệu học cá nhân khỏi nội dung đề xuất đưa vào Git.
2. Sửa `data/vocabulary.json` và, nếu cần, `data/categories.json`. Giữ nguyên ID hiện có và để `null` cho cách đọc hoặc âm Hán Việt chưa xác minh, khi thích hợp.
3. Chạy `npm run validate:data` và `npm test`. Validator kiểm tra phiên bản, trường bắt buộc, ID, loại nguồn và tham chiếu.
4. Kiểm tra thủ công chữ Nhật, cách đọc, âm Hán Việt, nghĩa, ví dụ và quyền chia sẻ trước khi merge. Giữ đề xuất nhỏ để dễ đối chiếu từng mục.
5. Build sau khi merge để đưa bộ JSON đã duyệt vào ứng dụng. Tiến độ học, từ cá nhân và tùy chọn tiếp tục lưu trong trình duyệt.

`tango/Giới thiệu các team/` là nguồn nội bộ chỉ đọc. Giữ HTML, ảnh slide, dữ liệu tìm kiếm và tham chiếu đường dẫn tệp nội bộ ngoài Git, bản build và nội dung gửi cho dịch vụ bên ngoài. Schema không thể tự xác định liệu một câu hoặc ví dụ có chứa thông tin nội bộ, nên phần này cần người duyệt.

Tích hợp hiện được chuẩn bị qua JSON và lệnh xác thực. API AI từ xa, đồng bộ tự động, backend và MCP tùy chỉnh nằm ngoài Phase 1.
