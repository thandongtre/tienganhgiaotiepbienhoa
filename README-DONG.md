# Chuyển sang trang động (Cloudflare Pages + D1)

Học liệu vẫn mở hoàn toàn: không đăng nhập, không phí. Chỉ trang quản trị `/admin/` cần mật khẩu.

1. Đẩy toàn bộ thư mục này lên GitHub (có cả `functions/`, `admin/`, `assets/`).
2. Tạo cơ sở dữ liệu (chạy một lần trên máy có Node):
   `npx wrangler d1 create binec-posts` → copy `database_id`, dán vào `wrangler.toml` và bỏ dấu `#` ở 4 dòng D1.
3. Tạo bảng và bài mẫu: `npx wrangler d1 execute binec-posts --remote --file=schema.sql`
4. Đặt mật khẩu quản trị: `npx wrangler pages secret put ADMIN_TOKEN --project-name tienganhgiaotiepbienhoa` (dùng mật khẩu dài, khó đoán).
5. Đẩy lại lên GitHub để Cloudflare triển khai.
6. Vào `/admin/`, đăng nhập và viết bài. Mỗi bài bắt buộc có tiêu đề, mô tả, keywords, hashtags và nội dung.
7. Gửi `https://tienganhgiaotiepbienhoa.pages.dev/sitemap.xml` cho Google Search Console (sitemap tự cập nhật theo bài mới).
