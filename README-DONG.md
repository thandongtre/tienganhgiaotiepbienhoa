# Triển khai website Tiếng Anh Giao Tiếp Biên Hòa

## Cấu trúc thư mục
Các tệp giao diện được đặt trực tiếp tại thư mục gốc repository để giống cách hiển thị trong ảnh GitHub: `index.html`, `styles.css`, `app1.js` đến `app4.js`, `img1.jpg`, `img2.jpg`, `favicon.svg`, v.v.

Hai thư mục `admin/` và `functions/` được giữ nguyên vì cần thiết cho URL quản trị và Cloudflare Pages Functions. Không kéo các tệp trong `functions/` ra thư mục gốc: Cloudflare cần thư mục này để nhận diện API và route động.

## Triển khai
1. Đưa toàn bộ nội dung ZIP vào thư mục gốc repository GitHub, không tạo thư mục lồng.
2. Cloudflare Pages: Root directory để trống hoặc `/`; Build command để trống; Build output directory là `.`.
3. Nếu dùng chức năng bài viết, tạo D1 database và cấu hình binding `DB` theo `wrangler.toml` và `schema.sql`.
4. Commit/Push và đợi deploy hoàn tất.

## Chính sách truy cập
Người học không cần đăng nhập, không cần đăng ký và được học miễn phí. Trang `/admin/` không yêu cầu đăng nhập theo yêu cầu. Lưu ý: bất kỳ ai biết địa chỉ `/admin/` đều có thể thêm, sửa hoặc xóa bài viết; đây là hệ quả của việc bỏ xác thực quản trị.

Xem `HUONG-DAN-SUA-LOI-HIEN-THI.txt` để biết cách kiểm tra file CSS và ảnh sau khi deploy.
