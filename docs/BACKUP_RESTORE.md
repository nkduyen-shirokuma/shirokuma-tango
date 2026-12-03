# Sao lưu và khôi phục

Trong **Cài đặt → Sao lưu và khôi phục**, chọn **Tải bản sao lưu** để nhận một tệp JSON. Để khôi phục, chọn tệp, kiểm tra số mục, tiến độ và tùy chọn ở bản xem trước, rồi chọn **Khôi phục bản sao lưu** và xác nhận. Mỗi lần khôi phục thay toàn bộ dữ liệu cá nhân trong một lần ghi. Tệp xuất từ vựng dùng quy trình **Nhập từ vựng JSON**.

## Định dạng

Sao lưu v2 là đối tượng JSON có các khóa bắt buộc sau.

| Khóa | Giá trị |
| --- | --- |
| `kind` | `"shirokuma-tango-backup"` |
| `schemaVersion` | `2` |
| `bundledSchemaVersion` | `1` |
| `exportedAt` | Ngày giờ ISO 8601 UTC |
| `data` | Đối tượng dữ liệu bên dưới |

`data` có `personal` (mục tự tạo và nhập), `importedIds` (ID của mục đã nhập), `overrides` (theo ID, mỗi mục có `base` và `entry`), `hidden` (ID chuẩn đang ẩn), `topics` (chủ đề tự tạo), `progress` (trạng thái và yêu thích theo ID), `schedule` (lịch và bộ đếm theo ID), `history` (sự kiện đánh giá), `goals` (mục tiêu), `preferences` (furigana, giao diện và tốc độ phát âm). Các nhóm đều bắt buộc và có thể rỗng khi phù hợp. Xem [lược đồ dữ liệu](DATA_SCHEMA.md).

Từ Phase 5, `data.ai` tùy chọn mang cấu hình tạo prompt, đề xuất chờ, nhật ký lô và thông tin đối chiếu khi gỡ mục nhập. Bản sửa đã duyệt được lưu trong `overrides` hoặc `personal`. Bản v2 của Phase 4 thiếu `ai` vẫn đọc được. Văn bản nguồn nhập vào trình tạo prompt chỉ nằm trong bộ nhớ của màn hình và không đi vào bản sao lưu.

Định dạng chuyển tiếp v1 có `kind` như trên, `schemaVersion: 1`, `personalVocabulary` (mảng mục cá nhân), `learningProgress` (bản ghi theo ID), và `preferences` gồm `showFurigana` và `theme`. Khi đọc v1, lịch sử và lịch ôn bắt đầu rỗng, mục tiêu và tốc độ phát âm dùng mặc định.

## Bảo toàn dữ liệu

Ứng dụng xác thực toàn bộ bản sao lưu trước khi cho xem và chỉ ghi sau khi xác nhận. Bản ghi đang lưu được so lại với trạng thái lúc xem trước. Nếu tệp lỗi, phiên bản không phù hợp, dữ liệu thay đổi trong lúc xem hoặc trình duyệt hết dung lượng, thao tác không thay đổi dữ liệu đã lưu. Phiên bản cục bộ không đọc được bị chặn ghi để giữ nguyên bản ghi gốc. Dữ liệu chuẩn đi cùng bản build. Bản sao lưu mang thay đổi cá nhân và ID tham chiếu tới dữ liệu chuẩn; các tham chiếu lịch sử hoặc danh mục có thể được giữ khi bộ chuẩn thay đổi.
