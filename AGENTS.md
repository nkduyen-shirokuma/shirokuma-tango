# Shirokuma Tango

Đọc [kế hoạch triển khai đã duyệt](docs/implementation-plan.md) trước khi thay đổi phạm vi hoặc mô hình dữ liệu.

## Kiến trúc

- `src/app/` chứa router, bố cục toàn cục, cấu hình điều hướng và trạng thái giao diện dùng chung.
- `src/features/` chia theo màn hình. Giữ trạng thái riêng trong tính năng sở hữu nó.
- `src/components/` chứa thành phần giao diện dùng chung. `src/styles/` chứa Tailwind và biến thiết kế sáng/tối. `src/assets/` chứa tài nguyên được đóng gói khi build.
- `src/storage/` phụ trách ranh giới lưu trữ trình duyệt. Kiểm tra dữ liệu đọc từ bên ngoài bằng Zod và xử lý lỗi truy cập bộ nhớ cục bộ.
- Đặt JSON chuẩn trong `data/` và schema trong `src/domain/`. Từ cá nhân và tiến độ nằm ở các nhóm riêng trong bản ghi cục bộ có phiên bản. Xem [lược đồ dữ liệu](docs/DATA_SCHEMA.md).

## Quy ước

- Dùng React, TypeScript strict, Vite, Tailwind CSS, React Router, Lucide React, Zod và Vitest. Ưu tiên API trình duyệt và thành phần có sẵn khi đáp ứng yêu cầu.
- JSX dùng HTML ngữ nghĩa, nhãn tiếng Việt, điều khiển có thể dùng bằng bàn phím, trạng thái focus rõ ràng và `lang="ja"` cho nội dung tiếng Nhật. Giữ giao diện dùng được trên desktop và mobile.
- Giữ một cấu hình điều hướng dùng chung và duy trì hash routing để hỗ trợ hosting tĩnh.
- Tách schema và logic thuần khỏi thành phần trình bày. Đặt kiểm thử Vitest cạnh mô-đun cần kiểm tra.
- Giữ nguyên ID từ vựng khi cập nhật dữ liệu chuẩn. Trường đọc chưa xác minh để trống, kể cả âm Hán Việt khi không áp dụng.

## Lệnh

- `nvm use` chọn Node.js 24. `npm ci` cài phiên bản được khóa.
- `npm run dev` chạy Vite tại máy. `npm run build` tạo `dist/`. `npm run preview` xem bản build.
- Chạy `npm run lint`, `npm run typecheck`, `npm run validate:data`, `npm test` và `npm run build` trước khi bàn giao.

## Ràng buộc

MVP là ứng dụng frontend tĩnh, dùng JSON chuẩn và `localStorage`. Tích hợp AI hiện dùng prompt và hộp chờ JSON cục bộ. Đề xuất cho bộ chuẩn đi qua pull request đã kiểm tra khi được cấp quyền. Backend, cơ sở dữ liệu máy chủ, xác thực, API trả phí, API key phía trình duyệt và MCP tùy chỉnh nằm ngoài phạm vi. Chỉ commit, push hoặc triển khai khi người dùng cho phép.

Giữ `tango/Giới thiệu các team/` chỉ đọc. Không đưa cây `tango/` vào Git, import nó vào ứng dụng hoặc đặt bản sao trong thư mục tài nguyên đóng gói. Dùng mục từ đã duyệt hoặc tự soạn khi chỉnh sửa `data/`.

## Mốc Phase 2

- Bộ đóng gói có 335 mục chuẩn, 9 phòng ban và 10 chủ đề. Mỗi mục được đếm một lần trong từng danh mục được gắn. Giữ số đếm theo dữ liệu thực tế.
- Thư viện dùng tham số `department` và `topic` trong đường dẫn hash. Giữ chức năng vào Thư viện từ trang Phòng ban, giới hạn số thẻ hiển thị ban đầu và trạng thái khi dữ liệu rỗng hoặc sai schema.
- Giữ ID Phase 1, schema LocalStorage và tùy chọn furigana toàn cục. Các mục chờ duyệt và chứng cứ nguồn nằm trong `private-data/`.


## Mốc Phase 4

- Các màn hình học dùng danh mục hợp nhất. Giữ JSON chuẩn bất biến. Bản sửa cục bộ lưu cả giá trị gốc và bản đang dùng.
- Ghi dữ liệu học vào `shirokuma-tango:workspace` v2 sau khi xác thực. Đọc dữ liệu v1 khi chưa có v2. Giữ cơ chế xem trước và xác nhận cho thao tác thay dữ liệu.
- Truyền thời điểm vào hàm lịch ôn và dùng ngày địa phương cho mục tiêu, hàng đợi và thống kê. Xem [lịch ôn](docs/SPACED_REPETITION.md).

## Mốc Phase 5

- Đặt hợp đồng trao đổi AI v1 cạnh schema Zod từ vựng. Khi cập nhật hợp đồng, chạy `npm run schema:ai` và xác thực mẫu JSON bằng `npm run validate:data`.
- AI Inbox lưu ở `workspace.ai` tùy chọn trong LocalStorage v2 và bản sao lưu. Duyệt tường minh trước khi ghi danh mục. Bản sửa từ chuẩn dùng override theo ID hiện có.
- Xem [quy trình AI](docs/AI_INTEGRATION.md), [quy trình GitHub](docs/GITHUB_WORKFLOW.md) và [thiết kế API/MCP tương lai](docs/FUTURE_API_MCP.md).
