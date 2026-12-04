# Lịch ôn Phase 4

Lịch ôn lấy cảm hứng từ SM-2. Thời điểm đánh giá là đầu vào của hàm thuần trong `src/domain/scheduling.ts`. Mỗi lần đánh giá thành công ghi ngay tiến độ, lịch của mục và một sự kiện lịch sử.

| Đánh giá | Hệ số dễ | Mục mới hoặc đang học lại | Mục đang ôn |
| --- | --- | --- | --- |
| Học lại | −0,20 | 10 phút | 10 phút và cộng một lần quên |
| Khó | −0,15 | 30 phút | Làm tròn lên khoảng cũ × 1,2 ngày |
| Tốt | Giữ nguyên | 1 ngày | Làm tròn lên khoảng cũ × hệ số dễ ngày |
| Dễ | +0,15 | 4 ngày | Làm tròn lên khoảng cũ × hệ số dễ mới × 1,3 ngày, tối thiểu 4 ngày |

Hệ số dễ ban đầu là 2,50, làm tròn tới hai chữ số thập phân và giới hạn trong 1,30–3,00. Khoảng theo ngày nằm trong 1–365 ngày. Lịch theo phút cộng phút thực tế. Lịch theo ngày tiến theo lịch địa phương, giữ giờ địa phương khi có thể. Thời điểm lưu bằng ISO 8601 UTC.

Học lại và Khó trong bước học ban đầu đưa mục vào trạng thái học lại theo phút. Đánh giá theo ngày đưa mục vào bước ôn. Trong ba nhãn thư viện, mục vừa được đánh giá Dễ hoặc có khoảng ôn ít nhất 21 ngày là **Đã thuộc**. Mục đã học còn lại là **Đang học**. Mục chưa có lần học là **Mới**. Thống kê chi tiết tách các mục đang học lại theo phút khỏi các mục đang ôn theo ngày.

## Hàng đợi và mục tiêu

- **Ôn tập** chọn các mục có hạn đến thời điểm hiện tại, xếp hạn cũ trước, sau đó thêm từ chưa học. Bộ lọc được áp dụng trước khi cắt theo mục tiêu.
- Hạn trong cùng ngày địa phương được tính là đến hạn hôm nay, kể cả mục sẽ đến hạn muộn hơn trong ngày. Hàng đợi chỉ đưa mục vào khi đã tới giờ. Hạn trước ngày hôm nay là quá hạn.
- Mặc định 10 từ mới và 30 lượt ôn. Hàng đợi dùng phần mục tiêu còn lại trong ngày. Chọn **Bỏ giới hạn mục tiêu cho phiên này** để tiếp tục học, hoặc mở **Thẻ ghi nhớ** để học tự do.
- Từ cũ có dấu hiệu đã học nhưng chưa có lịch lấy ngày đánh giá cũ làm hạn ban đầu. Với mục cũ thiếu cả ngày đánh giá, hàng đợi xem là đến hạn ngay. Sự kiện lịch sử chỉ phát sinh khi có lượt đánh giá mới.

## Cách đọc thống kê

Lần đánh giá đầu tiên của một mục được tính là một từ mới. Các lần sau là lượt ôn. Hai chỉ số này dùng ngày địa phương của trình duyệt. **Tỷ lệ nhớ lại** là tỷ lệ Tốt hoặc Dễ trên tất cả lượt ôn đã ghi, bỏ qua lần học đầu. **Điểm khó** cộng 2 cho Học lại và 1 cho Khó trong lượt ôn. **Chuỗi ngày học** đếm các ngày liên tiếp có đánh giá, bắt đầu từ hôm nay nếu đã học hôm nay, hoặc từ hôm qua. Lịch sử tuần bắt đầu vào thứ Hai.
