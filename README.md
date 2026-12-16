# 🎮 GameMenu Launcher (Gcafe Style + Custom Wallpaper)

Menu quản lý và khởi chạy Game / Ứng dụng lấy cảm hứng từ giao diện **Gcafe GameMenu**, giúp dọn sạch toàn bộ shortcut ngoài màn hình Desktop Windows và cho phép **đặt hình ảnh bất kỳ làm hình nền (Background)**.

## ✨ Tính năng chính

- **Giao diện Gcafe nâng cấp:** Thanh tiêu đề đỏ đặc trưng, Banner trượt phía trên, các tab phân loại (`Tất cả`, `Games`, `Web`, `Office`, `Chat`), ô tìm kiếm nhanh `Tìm game...` và lưới icon tự động co giãn.
- **Đổi hình nền (Background) bất kỳ:**
  - Tải ảnh trực tiếp từ máy tính, dán URL ảnh hoặc chọn từ bộ hình nền mẫu.
  - Thanh trượt tuỳ chỉnh **Độ tối lớp phủ (Overlay Opacity)**, **Độ mờ kính (Glass Blur)**, chuyển đổi chữ Sáng/Tối và tuỳ chọn Ẩn/Hiện Banner phía trên để khoe trọn hình nền.
- **Tích hợp sâu với Windows (khi chạy qua `Start-GameMenu.bat`):**
  - **Nhập Desktop (1-Click):** Tự động quét các shortcut (`.lnk`, `.url`, `.exe`) ngoài màn hình Desktop, tự động trích xuất icon gốc từ file `.exe` và phân loại vào menu.
  - **Ẩn / Hiện Icon Desktop (1-Click):** Gửi lệnh Win32 trực tiếp tới `SHELLDLL_DefView` để ẩn toàn bộ shortcut ngoài màn hình Desktop Windows ngay lập tức (không xoá file).
  - **Mở trực tiếp Game / App:** Click vào icon để chạy `.exe`, `.lnk`, `steam://`, hoặc trang web; chuột phải để chỉnh sửa, đổi icon, mở thư mục chứa file hoặc xoá.

## 🚀 Cách sử dụng

### 1. Chạy trên máy tính Windows (Đầy đủ tính năng mở file `.exe` & ẩn icon Desktop)
Double-click vào file:
```bat
Start-GameMenu.bat
```
Hoặc chạy bằng dòng lệnh:
```powershell
python server.py
```
Ứng dụng sẽ tự động mở dưới dạng cửa sổ App độc lập (không có thanh địa chỉ trình duyệt).

### 2. Xem trực tiếp trên Web (GitHub Pages)
Mở trực tiếp file `index.html` hoặc truy cập đường dẫn GitHub Pages của repository.
