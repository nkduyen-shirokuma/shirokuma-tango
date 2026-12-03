# Shirokuma Tango — しろくま単語帳

Shirokuma Tango (`shirokuma-tango`) là sổ tay học từ vựng tiếng Nhật cho công việc, dành cho người học nói tiếng Việt. Dự án hướng đến các tình huống như họp, đào tạo, kỹ thuật phần mềm và giao tiếp hằng ngày tại công ty.

Ứng dụng có **335 từ vựng chuẩn, 9 phòng ban và 10 chủ đề**. Thư viện hiển thị chữ Nhật, cách đọc hiragana, âm Hán Việt và nghĩa tiếng Việt. Ứng dụng tải bộ từ khi mở các màn hình danh mục và học. Thư viện hiển thị 24 mục đầu tiên trong mỗi bộ và hiện thêm mục theo yêu cầu.

## Học từ vựng

- **Thư viện.** Tìm theo chữ Nhật, hiragana, Hán Việt hoặc nghĩa tiếng Việt. Ví dụ, `doi ung` khớp với «Đối ứng». Kết hợp bộ lọc phòng ban, chủ đề, độ khó, ưu tiên, trạng thái và yêu thích. Đổi giữa Thẻ và Danh sách, mở chi tiết khi cần hoặc bấm biểu tượng trái tim để thêm từ yêu thích.
- **Phòng ban.** Xem số từ chuẩn, số đang học và số đã thuộc của từng phòng ban hoặc chủ đề. Bấm danh mục để mở Thư viện với bộ lọc tương ứng.
- **Thẻ ghi nhớ.** Chọn chiều Nhật → Việt hoặc Việt → Nhật, rồi chọn phòng ban, chủ đề và nhóm từ. Có thể trộn thẻ trước khi bắt đầu. Mục **Ôn tập** xếp từ quá hạn và đến hạn trước từ mới. Có thể học vượt mục tiêu trong phiên.
- **Trong phiên.** Phím Cách hiện đáp án, ← và → đổi thẻ, còn 1–4 tương ứng Học lại, Khó, Tốt và Dễ. Có thể dùng các nút trên màn hình. Mỗi lần đánh giá lưu ngay. Phiên kết thúc khi đã đánh giá hết từ hoặc khi bạn chọn **Kết thúc phiên**.
- **Cách đọc và phát âm.** Đổi tùy chọn hiragana ở **Cài đặt** để áp dụng cho Thư viện và Thẻ ghi nhớ. Chọn **Nghe phát âm** hoặc **Nghe chậm** khi trình duyệt có giọng tiếng Nhật.

- **Thêm từ.** Tạo và sửa từ cá nhân, thêm chủ đề. Dùng **Sửa mục từ** trong chi tiết thẻ để chỉnh hoặc ẩn từ chuẩn cục bộ.
- **Thống kê.** Xem tiến độ theo danh mục, lượt học theo ngày và tuần, chuỗi ngày học, tỷ lệ nhớ lại và từ khó nhớ.
- **Tích hợp AI.** Mở từ Cài đặt để tạo prompt theo schema, nhập JSON vào hộp chờ, so sánh bản sửa và duyệt trước khi từ xuất hiện trong các màn hình học.
- **Cài đặt.** Đặt mục tiêu và tốc độ phát âm, xem trước và nhập JSON, xuất từ vựng hoặc tải bản sao lưu. Khôi phục cần xác nhận sau khi xem trước.

Tiến độ, lịch ôn và tùy chọn lưu trên trình duyệt. Xem [quy tắc lịch ôn](docs/SPACED_REPETITION.md) và [sao lưu, khôi phục](docs/BACKUP_RESTORE.md).

## Chạy tại máy

Cần Node.js 24 và npm. Nếu dùng nvm, chọn phiên bản trong `.nvmrc`.

```bash
nvm install
nvm use
npm ci
npm run dev
```

Mở [localhost:5173](http://localhost:5173). Nếu cổng đang được sử dụng, mở địa chỉ Vite in ra trong terminal.

## Kiểm tra và xem bản build

| Lệnh | Công dụng |
| --- | --- |
| `npm run lint` | Kiểm tra ESLint và báo lỗi khi có cảnh báo |
| `npm run typecheck` | Kiểm tra kiểu TypeScript ở chế độ strict |
| `npm run validate:data` | Kiểm tra JSON đóng gói, mục trùng, tham chiếu, schema AI và JSON mẫu |
| `npm run schema:ai` | Tạo lại JSON Schema AI từ định nghĩa Zod |
| `npm test` | Chạy kiểm thử Vitest |
| `npm run build` | Kiểm tra kiểu và JSON rồi tạo bản build tĩnh vào `dist/` |
| `npm run preview` | Xem bản build đã tạo tại [localhost:4173](http://localhost:4173) |

Ứng dụng dùng hash routing, nên có thể tải lại đường dẫn như `/#/cai-dat` trên hosting tĩnh. Có thể chạy và kiểm thử toàn bộ dự án mà không cần backend, tài khoản hay API key.

## Dữ liệu và tài liệu

JSON đóng gói nằm trong `data/` và chỉ chứa mục đã duyệt hoặc tự soạn. Cả bốn ID Phase 1 được giữ để duy trì liên kết với tiến độ học. Từ cá nhân, tiến độ và tùy chọn nằm trong một bản ghi LocalStorage v2. Lần lưu đầu tiên chuyển tiếp dữ liệu v1. Khi bộ từ chuẩn rỗng hoặc sai schema, Thư viện báo trạng thái và vẫn hiển thị từ cá nhân hợp lệ nếu có.

Giữ `tango/` làm nguồn cục bộ chỉ đọc. Mục chờ duyệt và chứng cứ đối chiếu nằm trong `private-data/`. Git và Vite loại trừ cả hai thư mục.

- [Lộ trình](docs/ROADMAP.md) và [kế hoạch đã duyệt](docs/implementation-plan.md)
- [Lược đồ dữ liệu](docs/DATA_SCHEMA.md) và [hợp đồng và quy trình AI](docs/AI_INTEGRATION.md)
- [Prompt mẫu](docs/AI_PROMPTS.md), [hướng dẫn Dot](docs/DOT_WORKFLOW.md) và [quy trình GitHub](docs/GITHUB_WORKFLOW.md)
- [Hướng dẫn làm việc trong repository](AGENTS.md)
