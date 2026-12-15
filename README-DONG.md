# Chuyển sang trang động (Cloudflare Pages + D1)

Không cần đăng nhập hay đăng ký ở bất cứ đâu, kể cả trang quản trị `/admin/`.

1. Đẩy toàn bộ thư mục này lên GitHub (có cả `functions/`, `admin/`, `assets/`).
2. Tạo cơ sở dữ liệu (chạy một lần trên máy có Node):
   `npx wrangler d1 create binec-posts` → copy `database_id`, dán vào `wrangler.toml` và bỏ dấu `#` ở 4 dòng D1.
3. Tạo bảng và bài mẫu: `npx wrangler d1 execute binec-posts --remote --file=schema.sql`
4. Đẩy lại lên GitHub để Cloudflare triển khai.
5. Vào `/admin/` và viết bài ngay, không cần đăng nhập. Mỗi bài bắt buộc có tiêu đề, mô tả, keywords, hashtags và nội dung.
6. Gửi `https://tienganhgiaotiepbienhoa.pages.dev/sitemap.xml` cho Google Search Console (sitemap tự cập nhật theo bài mới).

## Tùy chọn: khóa trang quản trị bằng link riêng (vẫn không đăng nhập)
Mặc định ai biết địa chỉ `/admin/` đều đăng và xóa được bài. Nếu muốn chặn người lạ mà không phải đăng nhập:
`npx wrangler pages secret put ADMIN_KEY --project-name tienganhgiaotiepbienhoa` (nhập một chuỗi dài ngẫu nhiên), đẩy lại lên GitHub, rồi mở **một lần** `/admin/?k=CHUỖI_ĐÓ`. Trình duyệt sẽ nhớ, những lần sau chỉ cần mở `/admin/`.
