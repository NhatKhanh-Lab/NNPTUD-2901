# BÀI TẬP JAVASCRIPT – NNPTUD C5

## Mô tả
Ứng dụng hiển thị **bảng quản lý sản phẩm** (Bootstrap) bằng cách đọc dữ liệu từ `db.json` qua **Fetch API**.

## Chức năng (theo yêu cầu giảng viên)
- **Tìm kiếm theo tên**: ô tìm kiếm trigger bằng hàm `onChanged(event)` (lọc theo `title` khi gõ).
- **Sắp xếp**:
  - **Tên tăng/giảm**
  - **Giá tăng/giảm**
- **Giao diện Bootstrap**: trình bày dạng **bảng quản lý** (table + toolbar).
- **Phân trang + page size**: chọn hiển thị **5 / 10 / 15** sản phẩm mỗi trang.
- **Ảnh sản phẩm**: tự fallback sang placeholder nếu link ảnh bị lỗi/403.

## Dữ liệu
- `db.json` là một mảng object
- Mỗi object gồm: `id`, `title`, `price`, `description`, `category`, `images`

## Công nghệ sử dụng
- HTML
- Bootstrap 5 (CDN) + Bootstrap Icons (CDN)
- JavaScript (Fetch API)

## Cách chạy
### Cách 1: Live Server (khuyến nghị)
1. Mở thư mục dự án bằng VS Code
2. Click phải `index.html` → **Open with Live Server**

### Cách 2: Python HTTP server
Tại thư mục dự án, chạy:

```bash
python -m http.server 5500
```

Sau đó mở `http://localhost:5500`.

## Cấu trúc thư mục
- `index.html`: UI Bootstrap (toolbar + table + pagination)
- `script.js`: logic fetch + filter/sort/pagination + render
- `db.json`: dữ liệu mẫu

## Sinh viên thực hiện
- Họ tên: Võ Nhật Khánh
- MSSV: 2280601481
- Lớp: NNPTUD-C5
