# Đề xuất từ vựng qua GitHub

1. Dùng Hộp chờ AI để kiểm tra schema, danh mục, mục trùng và ngôn ngữ của một lô được phép chia sẻ. Giữ tệp lô và tài liệu nguồn trong môi trường cục bộ.
2. Sau khi người phụ trách duyệt nội dung để đưa vào bộ chuẩn, chuẩn bị một diff nhỏ trong `data/vocabulary.json` hoặc `data/categories.json`. Giữ ID hiện có. Dùng ID chuẩn cho mục chuẩn mới, nguồn `sample` hoặc `public`, và bỏ ghi chú cá nhân.
3. Chạy `npm run validate:data` và `npm test`. Lệnh kiểm tra schema, tham chiếu, ID, mục trùng sau chuẩn hóa, dấu hiệu dữ liệu riêng tư, ví dụ AI và bản JSON Schema sinh tự động.
4. Khi có ủy quyền, người dùng hoặc tác nhân được giao quyền mở PR với lý do sửa, phạm vi và các điểm cần người duyệt kiểm tra. Kiểm tra lại diff để loại bản sao tài liệu gốc, đường dẫn nội bộ và nội dung chưa duyệt.
5. Chờ kiểm tra **Validate vocabulary** cùng phê duyệt của người có quyền rồi mới hợp nhất. Cấu hình bảo vệ nhánh hay yêu cầu phê duyệt bắt buộc là việc của chủ repository.

Workflow `.github/workflows/vocabulary-validation.yml` chạy từ sự kiện pull request liên quan, đọc nội dung repository, kiểm tra cây nguồn cục bộ nằm ngoài Git, cài phụ thuộc theo lockfile, và chạy validator cùng Vitest. Nó có quyền `contents: read`. Phiên triển khai này chỉ chuẩn bị file workflow và kiểm tra lệnh ở máy cục bộ. GitHub Actions chưa chạy trên repository từ phiên này.

Tài liệu chính thức cho các action được sử dụng. [Checkout](https://github.com/actions/checkout) · [Setup Node](https://github.com/actions/setup-node)
