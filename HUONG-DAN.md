# Hướng dẫn đưa landing page Gamuda Central Park lên mạng

Mất khoảng 20 phút. Cần: tài khoản Google và tài khoản GitHub.

## Bước 1 – Tạo Google Sheet nhận lead (CRM)

1. Vào sheets.google.com, tạo bảng tính mới, đặt tên `CRM Gamuda Central Park`.
2. Menu **Tiện ích mở rộng → Apps Script**.
3. Xóa hết code có sẵn, dán toàn bộ nội dung file `apps-script/Code.gs`. Muốn nhận email báo lead mới thì điền email vào dòng `NOTIFY_EMAIL`.
4. Bấm **Triển khai → Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**:
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
5. Bấm Triển khai, cấp quyền khi Google hỏi, rồi copy **URL ứng dụng web** (có dạng `https://script.google.com/macros/s/.../exec`).

Sheet sẽ tự tạo tab `Leads` khi có đăng ký đầu tiên. Các cột Mức độ, Trạng thái, Sale phụ trách, Ghi chú chăm sóc để đội sale cập nhật tay.

## Bước 2 – Điền thông tin vào config.js

Mở file `config.js`, điền:

- `consultant`: tên tư vấn hoặc tên đơn vị
- `phone`: số hotline
- `zalo`: link Zalo, dạng `https://zalo.me/090...`
- `sheetUrl`: URL vừa copy ở bước 1

## Bước 3 – Đưa lên GitHub Pages (miễn phí)

1. Vào github.com, tạo repository mới, ví dụ `gamuda-central-park`, chế độ **Public**.
2. Bấm **Add file → Upload files**, kéo thả `index.html`, `config.js` và thư mục `img` vào, bấm **Commit**.
3. Vào **Settings → Pages**, mục Branch chọn `main` và `/ (root)`, bấm **Save**.
4. Sau 1–2 phút, trang chạy tại `https://<tên-tài-khoản>.github.io/gamuda-central-park/`.

## Bước 4 – Gắn link theo từng kênh

Thêm `?src=` vào cuối link để biết lead đến từ đâu (cột Nguồn trong Sheet):

| Kênh | Link gắn |
| --- | --- |
| Bio TikTok | `.../gamuda-central-park/?src=tiktok` |
| Fanpage | `.../?src=facebook` |
| YouTube | `.../?src=youtube` |
| Zalo OA | `.../?src=zalo` |
| Email | `.../?src=email` |

## Kiểm tra

Tự điền form một lần bằng số điện thoại thật của bạn, rồi mở Google Sheet xem có dòng mới chưa. Cùng một số điện thoại gửi lại trong 24 giờ sẽ không bị ghi trùng.

## Lưu ý

- Trang ghi rõ đây là trang của đơn vị tư vấn phân phối, không phải website chính thức của Gamuda Land. Giữ nguyên dòng này.
- Khi chủ đầu tư công bố giá và chính sách chính thức, sửa lại các con số trong `index.html` (tìm "92 triệu" và "567 triệu").
