# Lộ trình Shirokuma Tango

Ứng dụng hỗ trợ người học tiếng Nhật nói tiếng Việt, khoảng N4 đến dưới N3, tra cứu từ dùng trong họp, đào tạo, giao tiếp công sở và kỹ thuật. Xem [kế hoạch sản phẩm](implementation-plan.md) để biết phạm vi MVP.

## Phase 1 · Nền tảng

- Duy trì React, TypeScript strict, Vite, Tailwind CSS, React Router, Lucide React, Zod và Vitest.
- Cung cấp tám mục điều hướng. Thư viện hiển thị thẻ mẫu, trang Phòng ban hiển thị danh mục, Cài đặt điều khiển chế độ màu và furigana.
- Định nghĩa schema phiên bản 1, chín phòng ban và năm chủ đề. Dùng bốn từ tự soạn để kiểm tra nhiều phòng ban, chú âm và âm Hán Việt có thể để trống.
- Đặt ranh giới riêng cho dữ liệu chuẩn, dữ liệu cá nhân, tiến độ và tùy chọn. Tạo lệnh kiểm tra dữ liệu và giữ tài liệu đào tạo trong thư mục cục bộ được loại trừ.

## Phase 2 · Nội dung đã duyệt và tra cứu theo danh mục

- Hoàn thành phân tích nguồn, trích xuất, QA và tích hợp mục đã duyệt. Bộ đóng gói có 335 từ, 9 phòng ban và 10 chủ đề. Mục chờ duyệt và tài liệu nội bộ được giữ cục bộ.
- Thư viện lọc kết hợp theo phòng ban và chủ đề, hiển thị số từ và mở thêm từng nhóm 24 thẻ. Trang Phòng ban dẫn trực tiếp đến danh sách tương ứng và hiển thị số từ chuẩn.
- Thẻ hiển thị chữ Nhật, hiragana theo tùy chọn furigana toàn cục, âm Hán Việt, nghĩa tiếng Việt và ví dụ nếu có. App xử lý trường hợp bộ chuẩn rỗng hoặc sai schema. ID cũ và schema LocalStorage được giữ.

## Phase 3 · Quản lý dữ liệu

- Kích hoạt thêm, sửa, xóa từ cá nhân và quản lý danh mục.
- Thêm xem trước khi nhập JSON, xuất, sao lưu, khôi phục và xử lý xung đột khi dữ liệu chuẩn thay đổi.
- Phần tra cứu còn trong phạm vi MVP gồm tìm theo chữ Nhật, hiragana, âm Hán Việt và nghĩa tiếng Việt, lọc nhãn, chi tiết thẻ và phát âm trên trình duyệt.

## Phase 4 · Ôn tập và nghiệm thu

- Hoàn thiện thẻ ghi nhớ, phiên ôn, yêu thích, trạng thái học, tổng quan và thống kê.
- Kiểm tra trình duyệt, tình huống lỗi lưu trữ, quy trình review dữ liệu và khả năng dùng trên điện thoại.
