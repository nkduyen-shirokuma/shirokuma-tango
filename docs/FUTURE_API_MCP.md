# Hợp đồng API và MCP dự kiến

Đây là kiến trúc tương lai. Phase 5 chạy trình duyệt và trao đổi JSON thủ công. Các tên sau mô tả thao tác dự kiến, chưa có endpoint, máy chủ MCP hay cơ chế cấp token trong ứng dụng.

| Thao tác | Quyền dự kiến | Đầu vào | Đầu ra |
| --- | --- | --- | --- |
| `getVocabularySchema` | `schema:read` | Phiên bản trao đổi yêu cầu | JSON Schema và phiên bản sẵn có |
| `listCategories` | `vocabulary:read` | Phạm vi chuẩn hoặc danh mục cá nhân đã cấp | ID và tên phòng ban, chủ đề thuộc phạm vi |
| `searchVocabulary` | `vocabulary:read` | Truy vấn, bộ lọc, con trỏ, số mục mỗi trang | Mục có ID ổn định và con trỏ tiếp theo trong phạm vi |
| `checkDuplicates` | `vocabulary:read` | Các bộ `id?`, `term`, `reading`, `meaningVi` | Kết quả dò, ID ứng viên và loại trùng |
| `listPendingProposals` | `proposals:read` | Trạng thái, ID lô, con trỏ | Siêu dữ liệu và những đề xuất được phép xem |
| `getApprovedVocabulary` | `vocabulary:read` | ID lô hoặc con trỏ, phạm vi được cấp | Gói trao đổi v1 gồm các mục đã duyệt |
| `getLearningStatistics` | `statistics:read` riêng | Khoảng ngày, múi giờ và độ chi tiết | Thống kê tổng hợp đã được người học cho phép |
| `submitVocabularyProposal` | `proposals:write` | Gói trao đổi v1, mã chống gửi lặp | ID biên nhận, trạng thái chờ, lỗi theo dòng |

Chỉ thao tác cuối ghi dữ liệu và chỉ ghi vào vùng chờ. Duyệt bản sửa, xóa, gỡ lô, xuất dữ liệu cá nhân hoặc khôi phục là thao tác có ảnh hưởng và cần xác nhận riêng của người dùng. Phạm vi từ chuẩn, dữ liệu cá nhân và thống kê được cấp riêng.

Nếu triển khai, dùng quyền theo người dùng, phạm vi hẹp, token ngắn hạn có thể thu hồi, xác thực và kiểm tra quyền tại nơi thực hiện thao tác. Với MCP, ràng buộc phiên với danh tính được ủy quyền tương ứng. Tránh cho tác nhân mượn quyền truy cập bảng học khác. Giới hạn kích thước, tốc độ, số mục, thời gian chờ và chống gửi lại bằng khóa bất biến. Nhật ký ghi ID và kết quả thao tác để kiểm tra, tránh giữ văn bản nhạy cảm.

Lỗi dự kiến có `code`, `message`, `requestId` và `issues?` (đường dẫn trường hoặc chỉ số dòng). Dùng các nhóm `UNAUTHENTICATED`, `FORBIDDEN`, `INVALID_PAYLOAD`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL`. Mã HTTP tương ứng 401, 403, 422, 404, 409, 429, 500. Từ chối thao tác không có quyền trước khi trả dữ liệu và tránh đưa bí mật hoặc chi tiết kho cục bộ vào lỗi.
