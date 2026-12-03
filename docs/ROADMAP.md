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

## Phase 3 · Giao diện học từ vựng

- Thư viện có chế độ thẻ và danh sách, chi tiết mở rộng, tìm theo bốn trường và lọc theo danh mục, độ khó, ưu tiên, trạng thái và yêu thích.
- Trang Phòng ban hiển thị số từ và tiến độ theo danh mục. Thư viện và Thẻ ghi nhớ dùng cùng tùy chọn furigana. Phát âm thường và chậm dùng giọng tiếng Nhật của trình duyệt.
- Thẻ ghi nhớ và Ôn tập có hai chiều học, nhóm từ theo danh mục, yêu thích hoặc chưa thuộc, tùy chọn trộn, phím tắt, bốn mức đánh giá và tóm tắt phiên. Tiến độ theo ID được lưu bằng schema LocalStorage v1.

## Phase 4 · Từ cá nhân, lịch ôn và thống kê

- Tạo, sửa, xóa từ cá nhân, sửa và ẩn từ chuẩn theo ID, quản lý chủ đề tự tạo. Các màn hình học đọc cùng danh mục.
- Nhập JSON có xem trước và xử lý trùng, xuất theo phạm vi, sao lưu và khôi phục. LocalStorage v2 đọc tiếp dữ liệu v1.
- Lịch ôn lấy cảm hứng từ SM-2, hàng đợi theo hạn, mục tiêu hằng ngày, thống kê và lịch sử theo ngày địa phương.

## Phase 5 · Tích hợp AI thủ công

- Tạo prompt có cấu hình cho năm lựa chọn trợ lý và 11 nhiệm vụ. Hợp đồng JSON v1 và JSON Schema dùng chung định nghĩa Zod.
- Hộp chờ lưu lô, lỗi, mục trùng, bản sửa trước/sau và lịch sử duyệt trên thiết bị. Hỗ trợ gỡ mục nhập mới còn nguyên và chưa có tiến độ. Bản sao lưu v2 có thể chứa dữ liệu AI.
- Tài liệu có quy trình ChatGPT, Dot và đóng góp GitHub. Workflow kiểm tra pull request được chuẩn bị trong repository và có thể xác minh trên GitHub khi được cấp quyền.

## Phase 6 · Tích hợp được cấp quyền (đề xuất)

- Chốt phạm vi, cơ chế xác thực và quyền chia sẻ với chủ dữ liệu. Xác minh quy trình pull request trên GitHub khi được cấp quyền.
- Nếu được duyệt, thử nghiệm thao tác chỉ đọc trước. Đánh giá gửi đề xuất vào hộp chờ, nhật ký và thu hồi quyền. Xem [thiết kế API/MCP tương lai](FUTURE_API_MCP.md).
