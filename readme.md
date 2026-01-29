# BÀI TẬP JAVASCRIPT – NNPTUD C5

## Mô tả
Ứng dụng bài tập học phần **NNPTUD-C5** gồm:
- **Bài 1**: Bảng quản lý sản phẩm (đọc từ `db.json`).
- **Bài 2**: Quản lý Post & Comment (localStorage).

## Chức năng (theo yêu cầu giảng viên)
### Bài 1 – Quản lý sản phẩm (`index.html` + `script.js`)
- **Tìm kiếm theo tên**: ô tìm kiếm trigger bằng hàm `onChanged(event)` (lọc theo `title` khi gõ).
- **Sắp xếp**:
  - **Tên tăng/giảm**
  - **Giá tăng/giảm**
- **Giao diện Bootstrap**: trình bày dạng **bảng quản lý** (table + toolbar).
- **Phân trang + page size**: chọn hiển thị **5 / 10 / 15** sản phẩm mỗi trang.
- **Ảnh sản phẩm**: tự fallback sang placeholder nếu link ảnh bị lỗi/403.

### Bài 2 – Quản lý Post & Comment (`page2-bai2.html` + `main-bai2.js`)
- **Xoá mềm Post**: không xoá cứng, chỉ set `isDeleted: true` trong đối tượng.
- **Hiển thị Post xoá mềm**: dùng gạch ngang + giảm opacity, badge “Đã xoá mềm”.
- **ID tự tăng & lưu dạng chuỗi**:
  - Khi tạo mới **để trống ID**, code tự tính `maxId + 1` rồi ép kiểu sang chuỗi (`String(max + 1)`).
  - Áp dụng cho cả **Post** và **Comment**.
- **CRUD đầy đủ cho Comment**:
  - Thêm / sửa / xoá comment theo `postId`.
  - Dữ liệu Post & Comment được lưu trong **localStorage** (coi như CSDL phía client).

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
- `page2-bai2.html`: giao diện Bài 2 – quản lý Post & Comment
- `main-bai2.js`: logic Bài 2 – soft delete, ID tự tăng, CRUD comments (localStorage)

## Sinh viên thực hiện
- Họ tên: Võ Nhật Khánh
- MSSV: 2280601481
- Lớp: NNPTUD-C5
