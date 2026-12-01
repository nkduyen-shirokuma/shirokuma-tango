# Lược đồ dữ liệu · phiên bản 1

Định nghĩa cần thực thi nằm trong [src/domain/vocabulary.ts](../src/domain/vocabulary.ts). Chạy `npm run validate:data` để xác thực hai tệp JSON đóng gói, bao gồm tham chiếu chéo. Lệnh build luôn chạy kiểm tra này.

## JSON đóng gói

- `data/vocabulary.json` có dạng `{ "schemaVersion": 1, "entries": [...] }`.
- `data/categories.json` có `schemaVersion: 1`, mảng `departments` và mảng `topics`. Mỗi mục có `id`, `nameVi` và `nameJa` tùy chọn.
- ID dùng chữ thường ASCII, số và dấu gạch ngang. Giữ nguyên ID khi sửa nội dung. Tiền tố `user-` dành cho mục cá nhân. Các mục cùng cách viết, khác nghĩa hoặc cách đọc có thể dùng ID riêng.
- `departmentIds` và `topicIds` tham chiếu các mảng tương ứng. Một mục từ có thể có nhiều phòng ban và chủ đề. Dữ liệu mẫu gắn phòng ban để minh họa cấu trúc.

| Trường | Kiểu và ý nghĩa |
| --- | --- |
| `id`, `term` | ID ổn định và chữ hoặc cụm từ nguyên văn tiếng Nhật |
| `reading` | Hiragana hoặc `null` khi chưa xác minh. Cho phép dấu kéo dài và dấu câu tiếng Nhật trong cụm từ |
| `sinoVietnamese` | Âm Hán Việt hoặc `null` khi thiếu hay không áp dụng. Từ thuần kana và từ mượn không có âm Hán Việt dùng `null` |
| `meaningVi`, `additionalMeaningsVi` | Nghĩa chính tiếng Việt bắt buộc. Danh sách nghĩa phụ tùy chọn |
| `partOfSpeech`, `usageNotes`, `tags` | Từ loại, ghi chú sử dụng và danh sách nhãn tùy chọn |
| `examples` | Danh sách tùy chọn gồm các cặp `ja` và `vi` |
| `synonyms`, `antonyms` | Danh sách từ đồng nghĩa và trái nghĩa tùy chọn |
| `departmentIds`, `topicIds` | Mảng ID tùy chọn, không lặp trong cùng trường |
| `difficulty`, `priority` | Tùy chọn. Độ khó dùng `basic`, `intermediate`, `advanced`. Mức ưu tiên dùng `low`, `normal`, `high` |
| `sourceRefs` | Danh sách tùy chọn, mỗi mục có `kind`, `label` và `locator` tùy chọn. Loại `personal` chỉ dành cho bộ từ cục bộ. JSON đóng gói dùng `sample` hoặc `public` |

Độ khó mô tả mức tương đối trong ứng dụng. Chỉ điền cách đọc và âm Hán Việt có căn cứ. Trình kiểm tra tự động loại âm Hán Việt ở mục không có chữ Hán, còn mức độ phù hợp của mục có chữ Hán cần kiểm tra nội dung.

## LocalStorage

Các khóa mới có vùng tên `shirokuma-tango:` và dạng `{ "schemaVersion": 1, "data": ... }`.

| Khóa | Nội dung |
| --- | --- |
| `personal-vocabulary` | Mảng mục cá nhân có tiền tố `user-` |
| `learning-progress` | Bản ghi theo ID từ, có `status` là `new`, `learning` hoặc `mastered`. Có thể thêm `favorite` và `reviewedAt` theo ISO 8601 UTC |
| `preferences` | `showFurigana`, mặc định bật khi chưa có thiết lập hợp lệ |

Mô hình đọc có thể ghép mục từ và tiến độ thành `VocabularyLearningRecord` với `reviewStatus` tùy chọn. Trạng thái học chỉ được ghi vào bộ tiến độ. Khóa `shirokuma-tango:theme` tiếp tục lưu `light` hoặc `dark` để giữ tùy chọn đã có. Dịch vụ báo lỗi khi đọc/ghi thất bại và giữ nguyên dữ liệu có phiên bản chưa hỗ trợ hoặc nội dung không hợp lệ.

Nhập/xuất và sao lưu sẽ dùng bộ chuyển đổi riêng tại ranh giới dữ liệu. Kiểm tra tham chiếu và xem trước thay đổi trước khi cho phép ghi. Schema dữ liệu đóng gói và khóa tiến độ có mục đích riêng.
