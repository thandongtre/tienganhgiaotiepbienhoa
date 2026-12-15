# Triển khai website Tiếng Anh Giao Tiếp Biên Hòa

## Nguyên tắc hoạt động
- Người học truy cập miễn phí, không cần đăng nhập và không cần tạo tài khoản.
- Trang quản trị `/admin/` cũng không yêu cầu đăng nhập, mật khẩu hay mã truy cập.
- **Lưu ý quan trọng:** vì quản trị không có xác thực, bất kỳ ai biết `/admin/` đều có thể thêm, sửa hoặc xóa bài viết. Đây là đánh đổi bắt buộc của yêu cầu “quản trị viên không cần đăng nhập”; không phù hợp nếu cần bảo vệ nội dung quản trị.

## Triển khai Cloudflare Pages + D1
1. Đưa toàn bộ thư mục dự án lên GitHub, giữ nguyên `functions/`, `admin/`, `assets/`, `schema.sql`, `wrangler.toml`.
2. Trên Cloudflare, tạo D1 database tên `binec-posts`.
3. Chạy `npx wrangler d1 create binec-posts`, sao chép `database_id` vào `wrangler.toml`, sau đó bỏ dấu `#` ở phần cấu hình `[[d1_databases]]`.
4. Chạy `npx wrangler d1 execute binec-posts --remote --file=schema.sql` để tạo bảng và bài mẫu.
5. Cấu hình Cloudflare Pages kết nối GitHub. Build command để trống; output directory là `.` (dấu chấm).
6. Deploy lại. Kiểm tra trang chủ, `/bai-viet/`, `/sitemap.xml` và `/admin/`.

## Quản trị nội dung
Mở `https://tienganhgiaotiepbienhoa.pages.dev/admin/` để viết bài. Không cần đăng nhập. Bài viết xuất bản sẽ hiển thị công khai; bản nháp chỉ xuất hiện trong trang quản trị.

## Kiểm tra sau triển khai
- `https://tienganhgiaotiepbienhoa.pages.dev/`
- `https://tienganhgiaotiepbienhoa.pages.dev/admin/`
- `https://tienganhgiaotiepbienhoa.pages.dev/bai-viet/`
- `https://tienganhgiaotiepbienhoa.pages.dev/sitemap.xml`

Nếu API báo chưa kết nối D1, hãy kiểm tra binding `DB` trong Cloudflare Pages > Settings > Functions > D1 database bindings và chắc chắn binding trùng tên `DB`.
