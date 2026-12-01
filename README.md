# Shirokuma Tango — しろくま単語帳

Shirokuma Tango (`shirokuma-tango`) là sổ tay học từ vựng tiếng Nhật cho công việc, dành cho người học nói tiếng Việt. Dự án hướng đến các tình huống như họp, đào tạo, kỹ thuật phần mềm và giao tiếp hằng ngày tại công ty.

Hết Phase 2, ứng dụng có **335 từ vựng chuẩn, 9 phòng ban và 10 chủ đề**. Thư viện hiển thị chữ Nhật, cách đọc hiragana, âm Hán Việt và nghĩa tiếng Việt. Có thể kết hợp bộ lọc phòng ban và chủ đề hoặc mở thẳng bộ từ từ trang Phòng ban. Ứng dụng tải bộ từ khi mở Thư viện hoặc Phòng ban. Thư viện hiển thị 24 thẻ đầu tiên trong mỗi bộ và hiện thêm thẻ theo yêu cầu.

Ứng dụng giữ tám mục điều hướng và lưu tùy chọn sáng/tối, furigana trong trình duyệt. Các trang Thẻ ghi nhớ, Ôn tập, Thêm từ và Thống kê đang ở mức khung.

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
| `npm run validate:data` | Kiểm tra phiên bản, ID và tham chiếu trong JSON đóng gói |
| `npm test` | Chạy kiểm thử Vitest |
| `npm run build` | Kiểm tra kiểu và JSON rồi tạo bản build tĩnh vào `dist/` |
| `npm run preview` | Xem bản build đã tạo tại [localhost:4173](http://localhost:4173) |

Ứng dụng dùng hash routing, nên có thể tải lại đường dẫn như `/#/cai-dat` trên hosting tĩnh. Có thể chạy và kiểm thử toàn bộ dự án mà không cần backend, tài khoản hay API key.

## Dữ liệu và tài liệu

JSON đóng gói nằm trong `data/` và chỉ chứa mục đã duyệt hoặc tự soạn. Cả bốn ID Phase 1 được giữ để duy trì liên kết với tiến độ học. Từ cá nhân, tiến độ và tùy chọn có vùng lưu riêng trong trình duyệt. Khi bộ từ chuẩn rỗng hoặc sai schema, Thư viện báo trạng thái và vẫn hiển thị từ cá nhân hợp lệ nếu có.

Giữ `tango/` làm nguồn cục bộ chỉ đọc. Mục chờ duyệt và chứng cứ đối chiếu nằm trong `private-data/`. Git và Vite loại trừ cả hai thư mục.

- [Lộ trình](docs/ROADMAP.md) và [kế hoạch đã duyệt](docs/implementation-plan.md)
- [Lược đồ dữ liệu](docs/DATA_SCHEMA.md) và [quy trình AI qua GitHub](docs/AI_INTEGRATION.md)
- [Hướng dẫn làm việc trong repository](AGENTS.md)
