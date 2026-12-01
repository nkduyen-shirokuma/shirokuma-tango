# Kế hoạch triển khai đã duyệt

Bản này ghi lại kế hoạch MVP ban đầu. Xem [lộ trình](ROADMAP.md) và [lược đồ](DATA_SCHEMA.md) để biết phạm vi Phase 1 đã cập nhật và hợp đồng dữ liệu đang dùng.

Shirokuma Tango là ứng dụng học tiếng Nhật cho người dùng nói tiếng Việt ở khoảng N4–N3, tập trung vào từ vựng dùng khi làm việc tại công ty Nhật.

## 1. Phạm vi MVP

- Tổng quan số từ theo trạng thái, số từ yêu thích và đường dẫn vào phiên ôn.
- Thư viện tìm theo chữ Nhật, hiragana, âm Hán Việt và nghĩa tiếng Việt. Lọc kết hợp theo danh mục, trạng thái và yêu thích.
- Thêm, sửa, xóa và nhập hàng loạt từ qua JSON. Quản lý danh mục phòng ban và chủ đề. Một từ thuộc được nhiều danh mục.
- Flashcard theo bộ lọc, cập nhật trạng thái Mới, Đang học hoặc Đã thuộc. Phát âm tiếng Nhật bằng Web Speech API.
- Tùy chọn furigana mặc định bật và giao diện sáng/tối. Xuất danh sách từ, sao lưu và khôi phục dữ liệu cá nhân bằng JSON.
- Đồng bộ thiết bị, lịch ôn lặp lại ngắt quãng và thao tác AI trực tiếp trong ứng dụng thuộc giai đoạn sau.

## 2. Kiến trúc

Ứng dụng React + TypeScript trên Vite, dùng Tailwind CSS, Lucide React và React Router. Hash routing hỗ trợ tải lại đường dẫn trên hosting tĩnh. Zod dùng chung cho dữ liệu chuẩn, biểu mẫu, tệp nhập và sao lưu. Vitest kiểm tra logic và các luồng có nguy cơ hồi quy.

`src/app/` quản lý bố cục và router. `src/features/` chứa các tính năng, `src/components/` chứa UI dùng chung, `src/styles/` chứa biến thiết kế và `src/storage/` phụ trách lưu trữ, nâng phiên bản và sao lưu. Khi có nghiệp vụ, đặt quy tắc và schema trong `src/domain/`, JSON chuẩn trong `data/vocabulary.json` và `data/categories.json`, script kiểm tra trong `scripts/validate-data.ts` và quy trình GitHub trong `docs/vocabulary-workflow.md`.

Thư viện, tổng quan và flashcard cùng đọc danh sách hiệu lực được tạo từ JSON chuẩn và thay đổi cục bộ.

## 3. Lược đồ dự kiến

| Bản ghi | Trường |
| --- | --- |
| Từ vựng | `id` ổn định, `term` nguyên văn, `reading` bằng hiragana hoặc `null`, `sinoVietnamese` hoặc `null`, `meaningVi` bắt buộc, `categoryIds`, `tags`, `partOfSpeech`, `usageNotes`, `examples`, `synonyms`, `antonyms`, `source` tùy chọn |
| Ví dụ | `ja` và `vi` đi thành cặp |
| Danh mục | `id` ổn định, `kind` thuộc `department` hoặc `topic`, `nameVi` và `nameJa` tùy chọn |
| Tiến độ | Theo `wordId`, có `status` thuộc `new`, `learning` hoặc `mastered`, `favorite` và `reviewedAt` nếu đã ôn |
| Tùy chọn | `showFurigana` mặc định `true`, `theme` thuộc `light` hoặc `dark` |
| Dữ liệu cục bộ | `schemaVersion`, mục tự tạo, bản sửa, dấu ẩn, tiến độ, tùy chọn. Bản sao lưu kèm phiên bản dữ liệu chuẩn |

Kiểm tra ID trùng, phiên bản và tham chiếu danh mục. Cho phép hai mục có cùng cách viết nếu khác nghĩa hoặc cách đọc và có ID riêng. Dùng `null` cho cách đọc còn thiếu hoặc âm Hán Việt không áp dụng.

## 4. Điều hướng và thẻ từ

Điều hướng chính gồm Tổng quan, Thư viện, Ôn tập và Cài đặt. Bộ lọc Yêu thích và Danh mục ở Thư viện. Quản lý danh mục, nhập/xuất và sao lưu ở Cài đặt. Dùng thanh điều hướng bên trên desktop và thanh dưới trên mobile. Màu chủ đạo là trắng lạnh, xanh băng và chữ trung tính.

Từ gốc có cỡ chữ lớn nhất. Furigana đã biết nằm phía trên và dùng `ruby`/`rt`. Âm Hán Việt và nghĩa tiếng Việt hiển thị ngay trong thẻ. Âm Hán Việt thiếu dữ liệu hiển thị dấu gạch. Tắt furigana giữ nguyên khả năng tìm theo cách đọc. Các điều khiển phát âm, yêu thích và cập nhật trạng thái có nhãn và dùng được bằng bàn phím. Phần mở rộng chứa ghi chú, ví dụ Nhật–Việt, đồng nghĩa, trái nghĩa, từ loại, danh mục, thẻ và nguồn.

Flashcard hiện từ gốc ở mặt trước cùng furigana theo tùy chọn. Mặt sau hiện âm Hán Việt, nghĩa và điều khiển học.

## 5. Dữ liệu cục bộ và xung đột

- Từ và danh mục tự tạo có ID riêng. Bản sửa mục chuẩn lưu giá trị chỉnh sửa và giá trị gốc của các trường thay đổi. Dấu ẩn giữ mục đã xóa khỏi danh sách sau khi dữ liệu chuẩn cập nhật. Xóa danh mục cập nhật liên kết của từ bị ảnh hưởng.
- Khi cập nhật dữ liệu chuẩn, đối chiếu bản gốc, bản cục bộ và bản chuẩn mới theo ID và trường. Hợp nhất các trường độc lập. Với xung đột cùng trường, giữ giá trị đang dùng đến khi người dùng chọn. Nếu mục chuẩn bị bỏ nhưng có bản sửa cục bộ, giữ bản sửa để người dùng quyết định lưu thành mục cá nhân.
- Xem trước bản nhập và báo mục mới, mục cập nhật, mục có khả năng trùng và lỗi theo bản ghi. Chỉ ghi sau khi tệp hợp lệ và người dùng xác nhận.
- Xuất từ vựng phục vụ tái sử dụng. Sao lưu đầy đủ chứa thông tin để khôi phục và hợp nhất tiến độ, tùy chọn và thay đổi cá nhân với dữ liệu chuẩn. Xem trước và xác nhận trước khi thay thế dữ liệu cá nhân.
- Khi triển khai toàn bộ lưu trữ, dùng một bản ghi có phiên bản, theo dõi sự kiện `storage` và đối chiếu phiên bản trước khi ghi. Giữ nội dung đang sửa và báo khi gặp lỗi ghi hoặc phát hiện phiên bản mới hơn.

## 6. Các giai đoạn

1. **Nền tảng dự án.** Thiết lập Node.js 24, npm, dự án frontend, router, giao diện responsive, sáng/tối, kiểm thử nền tảng và tài liệu. Yêu cầu triển khai giai đoạn 1 giới hạn ở phần nền tảng. Schema từ vựng, dữ liệu mẫu và nghiệp vụ được triển khai cùng các giai đoạn tiếp theo.
2. **Tra cứu.** Thêm schema, JSON mẫu dùng trong công việc và lệnh kiểm tra dữ liệu. Hoàn thiện dashboard, thẻ từ, tìm kiếm, bộ lọc, furigana và phát âm.
3. **Quản lý dữ liệu.** Biểu mẫu, danh mục, bản sửa cục bộ, nhập/xuất, sao lưu, khôi phục và giải quyết xung đột.
4. **Ôn tập và nghiệm thu.** Hoàn thiện flashcard, tiến độ, kiểm thử trình duyệt và tài liệu quy trình GitHub.

## 7. Kiểm thử và nghiệm thu

- Cài mới bằng Node.js 24 và chạy thành công lint, kiểm tra kiểu, Vitest, kiểm tra JSON khi có dữ liệu và build production.
- Kiểm tra UI từ 320 px đến desktop, hai chế độ màu, điều hướng bàn phím, tải lại đường dẫn con và thẻ có nội dung dài.
- Kiểm tra đầy đủ bốn trường trên thẻ, ngữ nghĩa ruby, dữ liệu thiếu và tùy chọn furigana sau tải lại.
- Tìm đúng theo bốn trường và tổ hợp bộ lọc. Hỗ trợ tiếng Việt có dấu, không dấu và biến thể độ rộng ký tự Nhật.
- Kiểm tra CRUD sau tải lại, bản nhập lỗi không làm thay đổi dữ liệu, xung đột cùng trường, xóa mục chuẩn, dấu ẩn và khôi phục trọn vẹn từ bản sao lưu.
- Tiến độ flashcard xuất hiện nhất quán trên các trang. Kiểm tra phát âm với giọng `ja-JP` và cách giao diện báo khi thiếu giọng Nhật.

## 8. Quy trình AI tương lai

Codex Cloud `nkduyen` hoặc ChatGPT Dot có thể chuẩn bị thay đổi JSON trong nhánh GitHub, tùy quyền kết nối. Giữ nguyên ID hiện có. Pull request chạy kiểm tra schema, ID và tham chiếu, sau đó người dùng duyệt nội dung tiếng Nhật và tiếng Việt trước khi merge. Cách đọc chưa xác minh để trống. Bản build mới phân phối JSON chuẩn đã cập nhật; tiến độ và tùy chọn cá nhân ở lại trong trình duyệt. Đây là quy trình qua GitHub, không tích hợp API AI hoặc MCP tùy chỉnh ở MVP.

## 9. Giới hạn và rủi ro

- Dữ liệu trình duyệt phụ thuộc vào thiết bị, hồ sơ và địa chỉ web. Sao lưu JSON cho phép chuyển hoặc khôi phục.
- `localStorage` có giới hạn dung lượng và không bảo đảm giao dịch nhiều tab. MVP ưu tiên cách dùng cá nhân trong một tab.
- Giọng Nhật và khả năng phát âm ngoại tuyến tùy thuộc trình duyệt và thiết bị.
- Tìm kiếm dùng đối sánh văn bản. Phân tích hình thái và tìm theo ngữ nghĩa nằm ngoài MVP.
- JSON chuẩn được phân phối cùng ứng dụng. Ví dụ từ công việc cần loại bỏ thông tin nội bộ trước khi đưa vào Git.
