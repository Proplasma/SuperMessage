# Hướng dẫn Tạo nhanh Kịch bản bằng LLM (ChatGPT / Gemini / Claude)

Bạn có thể tạo trực tiếp ngay trong điện thoại bằng cách mở **`3693690` → `🤖 Nạp LLM`**, hoặc copy mẫu prompt dưới đây trên máy tính để nhờ LLM sinh ra JSON kịch bản chuẩn cho **SuperMessage**.

## Mẫu Prompt chuẩn

```text
Hãy đóng vai chuyên gia viết kịch bản hội thoại tiếng Việt tự nhiên cho ứng dụng SuperMessage.
TÌNH HUỐNG CẦN TẠO: "[MÔ TẢ TÌNH HUỐNG CỦA BẠN - VD: Đang đi nhậu, muốn vợ nhắn giục về vì con sốt trên Messenger]"

YÊU CẦU BẮT BUỘC:
1. Trả về DUY NHẤT 1 khối JSON hợp lệ (không giải thích thêm bên ngoài).
2. Cuộc trò chuyện chính phải có ít nhất 10-14 tin nhắn quá khứ tự nhiên (từ T2, T3, Hôm qua, Sáng nay...) để nhìn như đã nhắn tin từ lâu, KHÔNG được chỉ có 1-2 tin.
3. Có 1-2 tin nhắn (hoặc cuộc gọi nhỡ type="missed_call") quan trọng đến sau khi mở app với "delaySeconds": 3 và "displayTime": "auto".
4. Dùng đúng cấu trúc JSON sau:
{
  "id": "sc-custom-1",
  "name": "Tên ngắn gọn cho kịch bản",
  "pin": "4444",
  "app": "messenger",
  "themeMode": "system",
  "conversations": [
    {
      "id": "conv-main-1",
      "contactName": "Tên người gửi (VD: Vợ yêu ❤️ / Sếp Hùng)",
      "avatarDataUrl": "",
      "isOnline": true,
      "statusText": "Đang hoạt động",
      "unreadCount": 1,
      "chatColorTheme": "default",
      "messages": [
        { "id": "m1", "type": "text", "direction": "incoming", "text": "Tin cũ...", "imageDataUrl": "", "displayTime": "T3, 19:10", "delaySeconds": 0 },
        { "id": "m2", "type": "text", "direction": "outgoing", "text": "Trả lời cũ...", "imageDataUrl": "", "displayTime": "T3, 19:15", "delaySeconds": 0 },
        { "id": "m-main", "type": "text", "direction": "incoming", "text": "Tin nhắn chính cần trốn về...", "imageDataUrl": "", "displayTime": "auto", "delaySeconds": 3 }
      ]
    }
  ]
}
```

## Quy trình Nạp & Xem trước an toàn

1. Dán kết quả JSON vào mục **`3693690` → `🤖 Nạp LLM`**.
2. Bật tuỳ chọn **"Tự động thêm 10 cuộc trò chuyện nền nếu thiếu"** để hệ thống tự điền các đoạn chat phụ xung quanh.
3. Bấm **`🔍 Kiểm tra`** để xem báo cáo số tin nhắn quá khứ, số tin nhắn trễ và cảnh báo trùng PIN (nếu có).
4. Bấm **`👁️ Xem trước`** để chạy thử trực tiếp giao diện Messenger/Zalo cùng bộ đếm thời gian trễ — kiểm tra kỹ lịch sử, giờ giấc, giọng văn trước khi bấm **`✓ Lưu & Nạp`**.
