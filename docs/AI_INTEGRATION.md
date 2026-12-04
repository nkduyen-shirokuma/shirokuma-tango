# Hợp đồng JSON và quy trình AI

Mở **Cài đặt → Mở Tích hợp AI** để tạo prompt, đưa JSON do trợ lý trả về vào hộp chờ và duyệt trên thiết bị. Dùng **Cài đặt → Nhập từ vựng JSON** cho tệp từ vựng cá nhân đã rà soát theo luồng Phase 4.

## JSON nhập và xuất từ vựng

Đối tượng gốc có `schemaVersion: 1`, `entries` là mảng mục từ và `topics` tùy chọn. Mỗi mục có năm khóa bắt buộc `id`, `term`, `reading`, `sinoVietnamese`, `meaningVi`. ID dùng chữ thường ASCII, số và dấu gạch ngang. Chữ Nhật và nghĩa chính phải có nội dung. Hai khóa cách đọc và âm Hán Việt dùng `null` khi chưa xác minh hoặc không áp dụng. Cách đọc có giá trị phải viết bằng hiragana.

```json
{
  "schemaVersion": 1,
  "entries": [
    {
      "id": "user-kakunin-meeting",
      "term": "確認事項",
      "reading": "かくにんじこう",
      "sinoVietnamese": "Xác nhận sự hạng",
      "meaningVi": "Những điểm cần xác nhận",
      "topicIds": ["meetings"],
      "difficulty": "intermediate",
      "priority": "high",
      "examples": [
        {
          "ja": "会議の前に確認事項をまとめます。",
          "vi": "Tôi tổng hợp những điểm cần xác nhận trước cuộc họp."
        }
      ],
      "sourceRefs": [{ "kind": "personal", "label": "Ví dụ tự soạn" }]
    }
  ]
}
```

- Các trường tùy chọn dùng [schema mục từ](DATA_SCHEMA.md). Các khóa chưa định nghĩa bị từ chối. Ví dụ luôn là cặp `ja` và `vi`.
- `departmentIds` và `topicIds` tham chiếu danh mục đã tồn tại. Chủ đề riêng có thể đi cùng tệp dưới dạng `topics: [{ "id": "user-topic-nhom-hoc", "nameVi": "Nhóm học" }]`. Mỗi chủ đề có thể thêm `nameJa`.
- Ứng dụng đối chiếu ID trước, rồi chữ Nhật và hiragana đã chuẩn hóa. Các ứng viên cùng dạng được ưu tiên theo nghĩa tiếng Việt đã bỏ dấu. Dòng không hợp lệ chặn cả giao dịch.
- Bỏ qua là mặc định cho dòng trùng. **Hợp nhất** giữ ID và nghĩa chính của đích, thêm nghĩa phụ hoặc thông tin còn thiếu. Với từ chuẩn, hợp nhất tạo bản sửa cục bộ. **Thay nội dung** chỉ áp dụng cho từ cá nhân và giữ ID đích. **Giữ như nghĩa riêng** yêu cầu khác bộ chữ, cách đọc hoặc nghĩa. Mục mới giữ ID `user-` nếu còn trống và chưa có lịch sử, hoặc nhận ID cá nhân mới.
- Xuất từ cá nhân, từ được chọn, yêu thích hoặc toàn bộ dùng cùng định dạng. Toàn bộ gồm cả mục ẩn. Định dạng từ vựng mang nội dung và chủ đề liên quan. Dùng [bản sao lưu](BACKUP_RESTORE.md) để chuyển cả tiến độ, yêu thích và dấu ẩn.

## Định dạng trao đổi AI v1

AI dùng lại `schemaVersion: 1`, `entries` và `topics`. Dùng [mẫu JSON đã được kiểm thử](ai-example.json) và [JSON Schema do Zod sinh](ai-vocabulary.schema.json). Sau mỗi lần đổi schema, chạy `npm run schema:ai` và `npm run validate:data`.

| Khóa | Nội dung |
| --- | --- |
| `batch` (tùy chọn) | `id` do bên tạo đặt, `createdAt` ISO UTC, `provider` thuộc `chatgpt`, `claude`, `dot`, `codex`, `other`. `sourceType` thuộc `public`, `authorized`, `synthetic`, `topic`. Có thể thêm `sourceDescription` đã lược thông tin và `uncertainIds`. Hộp chờ có ID nội bộ riêng. |
| `entries` (bắt buộc) | Mục theo schema v1. Dùng `user-` và tên ổn định theo dạng từ, nghĩa hoặc ngữ cảnh. Có thể để mảng rỗng khi lô chỉ có bản sửa. |
| `topics` (tùy chọn) | Chủ đề cục bộ hợp lệ được thêm cùng mục đã duyệt có tham chiếu đến chủ đề đó. |
| `corrections` (tùy chọn) | Mảng `{ targetId, changes }`. Giữ ID gốc. `changes` gồm ít nhất một trường được phép sửa. |

Các trường nhận bản sửa gồm `term`, `reading`, `sinoVietnamese`, `meaningVi`, `examples`, `usageNotes`, `synonyms`, `antonyms`, `departmentIds`, `topicIds`. Với từ chuẩn, bản sửa tạo override cục bộ. Với từ cá nhân, bản sửa cập nhật nội dung theo ID hiện có. Cả hai giữ lịch sử học.

Ứng dụng kiểm tra các quy tắc ngữ nghĩa khi nhận và khi duyệt, gồm tham chiếu danh mục, mục trùng, âm Hán Việt cho từ không có chữ Hán, giới hạn tổng 200 mục mới và bản sửa, và việc nội dung mục gốc có đổi từ lúc xem trước hay không. Mỗi lô có ít nhất một đề xuất và giới hạn 1 MiB. Khi thiếu metadata, hộp chờ tạo ID và dùng lựa chọn trợ lý hiện tại. Các trường `batch` và `corrections` chuyển người nhập sang hộp chờ nếu dùng luồng Phase 4.

## Duyệt và lưu trữ

Dán hoặc tải JSON rồi bấm **Đưa vào hộp chờ**. Xem bốn trường học, đối chiếu bản sửa, kiểm tra dòng đánh dấu chưa chắc và chọn cách xử lý xung đột khi cần. Có thể sửa JSON từng dòng, chọn nhiều dòng để duyệt hoặc từ chối từng dòng. **Bỏ lô đang chờ** từ chối tất cả dòng còn chờ. Lô giữ ngày nhận, ngày duyệt đầu tiên, kết quả kiểm tra lúc nhận và số dòng theo trạng thái.

**Gỡ từ mới chưa học** chỉ áp dụng cho mục mới còn nguyên, chưa có lịch, tiến độ hoặc lịch sử học. Nhật ký lô được giữ. Bản sửa, hợp nhất và thay thế có thể được điều chỉnh trong **Thêm từ**. [Sao lưu và khôi phục](BACKUP_RESTORE.md) bao gồm hộp chờ và cấu hình AI.

Trình tạo prompt yêu cầu xác nhận quyền chia sẻ văn bản, chủ đề tự nhập, chủ đề riêng và mục gốc được chọn. Chỉ đưa nội dung đã lược thông tin nhận dạng, bí mật và số liệu nội bộ vào trợ lý. Bộ lọc nhận diện một số mẫu kỹ thuật. Người duyệt kiểm tra ngữ cảnh, tính chính xác ngôn ngữ và quyền chia sẻ.

- [Prompt và quy trình ChatGPT](AI_PROMPTS.md)
- [Hướng dẫn Dot có thể sao chép](DOT_WORKFLOW.md)
- [Quy trình đóng góp GitHub](GITHUB_WORKFLOW.md)
- [Kiến trúc API/MCP tương lai](FUTURE_API_MCP.md)
