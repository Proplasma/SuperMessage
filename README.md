# SuperMessage

Ứng dụng giả lập giao diện **Facebook Messenger** và **Zalo** chạy trên **Android Kiosk Mode** (mô phỏng Samsung One UI 8.0), giúp bạn tạo các kịch bản tin nhắn / cuộc gọi nhỡ đến theo thời gian trễ để xử lý các tình huống cần rời đi tế nhị.

## Tính năng chính (v1.1.0)

- **Màn hình khoá PIN Samsung One UI 8.0**: Thanh trạng thái hiển thị giờ (24h) và % pin realtime từ thiết bị (kèm fallback).
- **Phân nhánh kịch bản theo mã PIN**:
  - `1111` (mẫu): Mở **Messenger** (hẹn giờ tin nhắn mới đến sau 3 giây kèm âm thanh & rung).
  - `2222` (mẫu): Mở **Zalo** (hẹn giờ tin nhắn mới đến sau 3 giây kèm âm thanh & rung).
  - `3693690`: Mở **Menu Setup** bí mật để tuỳ chỉnh kịch bản, ảnh đại diện, ảnh đính kèm, Dark/Light mode, màu chủ đề chat, và Xuất/Nhập JSON.
- **Lối tắt ẩn**: Chạm nhanh **3 lần vào đồng hồ** trên thanh trạng thái để khoá máy ngay lập tức.
- **Đóng gói 1 file duy nhất**: Chạy `node scripts/build.js` để xuất ra `product/SuperMessage.html` (100% offline, mở trực tiếp bằng double-click).
