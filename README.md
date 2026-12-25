# Website nhiều trang
- Sửa SEO: `seo.json` (tabs: [đường dẫn, id section, nhãn, title, H1, mô tả tùy chọn]). Sau đó push, Actions tự build. Chạy tay: `npm install && npm run build`.
- Sửa nội dung, giao diện: `template.html` và `app1–4.js`. KHÔNG sửa các tệp .html đã sinh ra (sẽ bị ghi đè).
- Đuôi đường dẫn: `urlSuffix` trong `seo.json`. Trong `seo.json` và mã vẫn ghi đường dẫn ngắn; build tự thêm đuôi và tạo chuyển hướng 301 từ link ngắn.
- Workflow tự động: `.github/workflows/build.yml` (bắt buộc đúng thư mục này).
- Thêm tab: thêm `<section id="...">` vào `template.html`, thêm một dòng vào `tabs`.
- Thêm khóa học: thêm vào `courseInfo` (app1.js). Thêm chuyên mục: `topics` (app1.js). Thêm bài: thêm vào `items` (app4.js, giữ trên một dòng, id `lesson-NN` không trùng).
