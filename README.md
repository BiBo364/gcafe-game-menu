# 🎮 GameMenu Launcher (Gcafe Style + Custom Wallpaper)

Menu quản lý và khởi chạy Game / Ứng dụng lấy cảm hứng từ giao diện **Gcafe GameMenu**, giúp dọn sạch toàn bộ shortcut ngoài màn hình Desktop Windows và cho phép **đặt hình ảnh bất kỳ làm hình nền (Background)**.

## ⚡ Tải về & Chạy ngay (1 File `GameMenu.exe` duy nhất - Không cần cài đặt)

👉 **[Tải `GameMenu.exe` tại mục Releases](../../releases/latest)** (hoặc tải trực tiếp file [`GameMenu.exe`](./GameMenu.exe) trong repo):

- **Không cần cài Python, Node.js hay bất kỳ phần mềm phụ trợ nào.**
- Toàn bộ giao diện (`index.html`, `style.css`, `app.js`) và bộ xử lý Windows đã được đóng gói gọn bên trong **1 file `GameMenu.exe` duy nhất (~75 KB)**.
- Chỉ cần tải `GameMenu.exe` về bất kỳ máy Windows 10/11 nào và **click đúp vào `GameMenu.exe`** để sử dụng ngay (có sẵn biểu tượng dưới khay hệ thống System Tray góc phải màn hình).

## ✨ Tính năng chính

- **Giao diện Gcafe nâng cấp:** Thanh tiêu đề đỏ đặc trưng, Banner trượt phía trên, các tab phân loại (`Tất cả`, `Games`, `Web`, `Office`, `Chat`), ô tìm kiếm nhanh `Tìm game...` và lưới icon tự động co giãn.
- **Đổi hình nền (Background) bất kỳ:**
  - Tải ảnh trực tiếp từ máy tính, dán URL ảnh hoặc chọn từ bộ hình nền mẫu.
  - Thanh trượt tuỳ chỉnh **Độ tối lớp phủ (Overlay Opacity)**, **Độ mờ kính (Glass Blur)**, chuyển đổi chữ Sáng/Tối và tuỳ chọn Ẩn/Hiện Banner phía trên để khoe trọn hình nền.
- **Tích hợp trực tiếp với Windows (`GameMenu.exe`):**
  - **Nhập Desktop (1-Click):** Tự động quét các shortcut (`.lnk`, `.url`, `.exe`) ngoài màn hình Desktop, tự động trích xuất icon gốc từ file `.exe` và phân loại vào menu.
  - **Ẩn / Hiện Icon Desktop (1-Click):** Gửi lệnh Win32 trực tiếp tới `SHELLDLL_DefView` để ẩn toàn bộ shortcut ngoài màn hình Desktop Windows ngay lập tức (không xoá file).
  - **Mở trực tiếp Game / App:** Click vào icon để chạy `.exe`, `.lnk`, `steam://`, hoặc trang web; chuột phải để chỉnh sửa, đổi icon, mở thư mục chứa file hoặc xoá.

## 🛠️ Tự Build lại file `GameMenu.exe` từ mã nguồn (Tuỳ chọn)

Trên mọi máy Windows có sẵn trình biên dịch `.NET Framework`:
```powershell
C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /target:winexe /out:GameMenu.exe /win32icon:app.ico /r:System.Web.Extensions.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /resource:index.html,index.html /resource:style.css,style.css /resource:app.js,app.js GameMenu.cs
```
