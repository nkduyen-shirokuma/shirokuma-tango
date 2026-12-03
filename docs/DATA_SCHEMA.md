# Lược đồ dữ liệu

Định nghĩa cần thực thi nằm trong [src/domain/vocabulary.ts](../src/domain/vocabulary.ts). Chạy `npm run validate:data` để xác thực hai tệp JSON đóng gói, bao gồm tham chiếu chéo. Lệnh build luôn chạy kiểm tra này.

## JSON đóng gói và định dạng mục từ v1

- `data/vocabulary.json` có dạng `{ "schemaVersion": 1, "entries": [...] }`.
- `data/categories.json` có `schemaVersion: 1`, mảng `departments` và mảng `topics`. Mỗi mục có `id`, `nameVi` và `nameJa` tùy chọn.
- ID dùng chữ thường ASCII, số và dấu gạch ngang. Giữ nguyên ID khi sửa nội dung. Tiền tố `user-` dành cho mục cá nhân. Các mục cùng cách viết, khác nghĩa hoặc cách đọc có thể dùng ID riêng.
- `departmentIds` và `topicIds` tham chiếu các mảng tương ứng. Một mục từ có thể có nhiều phòng ban và chủ đề.

| Trường | Kiểu và ý nghĩa |
| --- | --- |
| `id`, `term` | ID ổn định và chữ hoặc cụm từ nguyên văn tiếng Nhật |
| `reading` | Hiragana hoặc `null` khi chưa xác minh. Cho phép dấu kéo dài và dấu câu tiếng Nhật trong cụm từ |
| `sinoVietnamese` | Âm Hán Việt hoặc `null` khi thiếu hay không áp dụng. Từ thuần kana và từ mượn không có âm Hán Việt dùng `null` |
| `meaningVi`, `additionalMeaningsVi` | Nghĩa chính tiếng Việt bắt buộc. Danh sách nghĩa phụ tùy chọn |
| `partOfSpeech`, `usageNotes`, `personalNotes`, `tags` | Từ loại, ghi chú sử dụng, ghi chú cá nhân và danh sách nhãn tùy chọn |
| `examples` | Danh sách tùy chọn gồm các cặp `ja` và `vi` |
| `synonyms`, `antonyms`, `relatedExpressions` | Danh sách từ đồng nghĩa, trái nghĩa và cách diễn đạt liên quan tùy chọn |
| `departmentIds`, `topicIds` | Mảng ID tùy chọn, không lặp trong cùng trường |
| `difficulty`, `priority` | Tùy chọn. Độ khó dùng `basic`, `intermediate`, `advanced`. Mức ưu tiên dùng `low`, `normal`, `high` |
| `sourceRefs` | Danh sách tùy chọn, mỗi mục có `kind`, `label` và `locator` tùy chọn. Loại `personal` chỉ dành cho bộ từ cục bộ. JSON đóng gói dùng `sample` hoặc `public` |

Độ khó mô tả mức tương đối trong ứng dụng. Chỉ điền cách đọc và âm Hán Việt có căn cứ. Trình kiểm tra tự động loại âm Hán Việt ở mục không có chữ Hán, còn mức độ phù hợp của mục có chữ Hán cần kiểm tra nội dung.

## LocalStorage v2

`shirokuma-tango:workspace` dùng đối tượng `{ "schemaVersion": 2, "data": ... }`. Các nhóm trong bảng được xác thực và ghi cùng nhau sau khi thao tác thành công.

| Nhóm | Dữ liệu |
| --- | --- |
| `personal`, `importedIds` | Mục tự tạo và nhập có ID `user-`. `importedIds` chỉ chứa ID đã có trong `personal`. |
| `overrides`, `hidden` | Bản sửa chứa `base` và `entry` với cùng ID. Khi dữ liệu chuẩn đổi, dùng bản mới cho trường người dùng chưa sửa và giá trị cục bộ cho trường đã sửa. `hidden` chứa ID chuẩn ẩn khỏi các màn hình học. |
| `topics` | Chủ đề tự tạo có ID `user-topic-`, tên tiếng Việt và tên tiếng Nhật nếu có. |
| `progress` | Theo ID, `status` là `new`, `learning` hoặc `mastered`, có thể có `favorite` và `reviewedAt` ISO UTC. |
| `schedule` | Theo ID, gồm `phase` là `learning` hoặc `review`, `reviewCount`, `lapseCount`, `lastReviewedAt`, `dueAt`, `intervalMinutes`, `ease`. |
| `history` | Mảng sự kiện `{ id, at, grade, first }`. `grade` thuộc `again`, `hard`, `good`, `easy`. `first` chỉ lần học đầu. |
| `goals` | `newWords`, `reviews` là số nguyên không âm, mặc định 10 và 30. |
| `ai` (tùy chọn) | Cấu hình tạo prompt và các lô AI. Lô có đề xuất đang chờ, lỗi kiểm tra, kết quả duyệt và dữ liệu đối chiếu cho thao tác gỡ an toàn. |
| `preferences` | `showFurigana` mặc định bật, `theme` là `light` hoặc `dark`, `pronunciationSpeed` là `normal` hoặc `slow`. |

Khi chưa có khóa v2, ứng dụng đọc các khóa `personal-vocabulary`, `learning-progress` và `preferences` có phong bì v1 cùng khóa `theme` cũ. Lần ghi thành công đầu tiên tạo bản v2 và giữ các khóa cũ. ID, trạng thái, yêu thích, ngày ôn và tùy chọn hợp lệ được chuyển tiếp. Các thao tác có bản xem trước kiểm tra dữ liệu hiện tại một lần nữa trước khi ghi. LocalStorage không bảo đảm giao dịch đồng thời giữa nhiều tab.

Xem [JSON nhập và xuất](AI_INTEGRATION.md), [lịch ôn](SPACED_REPETITION.md) và [bản sao lưu](BACKUP_RESTORE.md).

## Hợp đồng AI v1

Hợp đồng dùng lại schema mục từ v1 cùng metadata lô, chủ đề và bản sửa tùy chọn. Tạo lại [JSON Schema](ai-vocabulary.schema.json) bằng `npm run schema:ai`. Lược đồ lưu trữ AI nằm trong [aiInboxSchema.ts](../src/domain/aiInboxSchema.ts). Khóa tùy chọn `ai` giữ khả năng đọc dữ liệu Phase 4. Xem [định dạng, giới hạn và quy trình duyệt](AI_INTEGRATION.md).
