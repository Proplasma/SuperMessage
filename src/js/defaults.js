/**
 * Pre-loaded Vietnamese Demo Scenarios (1111 Messenger, 2222 Zalo)
 * Includes realistic secondary chats so the inbox looks authentic.
 */
(function (global) {
  function createDemoScenarios() {
    const now = Date.now();
    return [
      {
        id: 'demo-messenger-1111',
        name: 'Vợ giục về (Messenger)',
        pin: '1111',
        app: 'messenger',
        themeMode: 'system',
        createdAt: now,
        updatedAt: now,
        conversations: [
          {
            id: 'conv-vo-msg',
            contactName: 'Vợ yêu ❤️',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 1,
            chatColorTheme: 'berry',
            messages: [
              { id: 'm1', type: 'text', direction: 'incoming', text: 'Anh ơi mấy giờ về thế? Con đang sốt nhẹ quấy quá nè', imageDataUrl: '', displayTime: '21:15', delaySeconds: 0 },
              { id: 'm2', type: 'text', direction: 'outgoing', text: 'Anh sắp xong rồi, lát anh chạy về liền nha', imageDataUrl: '', displayTime: '21:18', delaySeconds: 0 },
              { id: 'm3', type: 'missed_call', direction: 'incoming', text: 'Cuộc gọi nhỡ', imageDataUrl: '', displayTime: '21:25', delaySeconds: 0 },
              { id: 'm4', type: 'text', direction: 'incoming', text: 'Về ngay đi anh ơi!! Em không tìm thấy hộp thuốc hạ sốt đâu cả 😭', imageDataUrl: '', displayTime: 'auto', delaySeconds: 3 }
            ]
          },
          {
            id: 'conv-me-msg',
            contactName: 'Mẹ',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 1,
            chatColorTheme: 'default',
            messages: [
              { id: 'm-me-1', type: 'text', direction: 'incoming', text: 'Cuối tuần nhớ đưa cháu về ăn cơm nha con, mẹ mua sẵn cua rồi', imageDataUrl: '', displayTime: '20:40', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-tuan-msg',
            contactName: 'Minh Tuấn',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'm5', type: 'text', direction: 'outgoing', text: 'Mai gửi anh file báo cáo nhé', imageDataUrl: '', displayTime: '19:40', delaySeconds: 0 },
              { id: 'm6', type: 'text', direction: 'incoming', text: 'Ok anh, sáng mai 9h em gửi ạ', imageDataUrl: '', displayTime: '19:42', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-bongda-msg',
            contactName: 'Hội Bóng Đá Thứ 7',
            avatarDataUrl: '',
            isOnline: true,
            statusText: '8 người đang hoạt động',
            unreadCount: 0,
            chatColorTheme: 'emerald',
            messages: [
              { id: 'm-bd-1', type: 'text', direction: 'incoming', text: 'Tuấn Anh: Tối thứ 7 19h sân Chảo Lửa nhé ae, thiếu 1 chân thủ môn', imageDataUrl: '', displayTime: '18:15', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-nam-msg',
            contactName: 'Nguyễn Hoàng Nam',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Hoạt động 25 phút trước',
            unreadCount: 0,
            chatColorTheme: 'ocean',
            messages: [
              { id: 'm-nam-1', type: 'text', direction: 'incoming', text: 'Ê tối nay có đi không?', imageDataUrl: '', displayTime: '17:05', delaySeconds: 0 },
              { id: 'm-nam-2', type: 'text', direction: 'outgoing', text: 'Để tao check lại lịch rồi báo mày nhé', imageDataUrl: '', displayTime: '17:12', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-shop-msg',
            contactName: 'Sneaker Authentic 247',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Thường trả lời trong vài phút',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'm-sh-1', type: 'text', direction: 'incoming', text: 'Đơn hàng #4821 của bạn đã bàn giao cho đơn vị vận chuyển ạ.', imageDataUrl: '', displayTime: '15:30', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-vy-msg',
            contactName: 'Trần Thảo Vy',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 0,
            chatColorTheme: 'rose',
            messages: [
              { id: 'm-vy-1', type: 'text', direction: 'outgoing', text: 'Cảm ơn Vy nhiều nha!', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 },
              { id: 'm-vy-2', type: 'text', direction: 'incoming', text: 'Haha không có gì đâu bạn êi 😆', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-duc-msg',
            contactName: 'Anh Đức (IT)',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Hoạt động 2 giờ trước',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'm-duc-1', type: 'text', direction: 'outgoing', text: 'Em gửi anh cấu hình VPN mới rồi đó ạ', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-bao-msg',
            contactName: 'Lê Quốc Bảo',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Hoạt động 5 giờ trước',
            unreadCount: 0,
            chatColorTheme: 'sunset',
            messages: [
              { id: 'm-bao-1', type: 'text', direction: 'incoming', text: 'Sáng mai cf không ông ơi?', imageDataUrl: '', displayTime: 'T4', delaySeconds: 0 }
            ]
          }
        ]
      },
      {
        id: 'demo-zalo-2222',
        name: 'Sếp gọi gấp (Zalo)',
        pin: '2222',
        app: 'zalo',
        themeMode: 'system',
        createdAt: now,
        updatedAt: now,
        conversations: [
          {
            id: 'conv-sep-zalo',
            contactName: 'Sếp Hùng (Trưởng phòng)',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Vừa mới truy cập',
            unreadCount: 2,
            chatColorTheme: 'ocean',
            messages: [
              { id: 'z1', type: 'text', direction: 'incoming', text: 'Em ơi kiểm tra lại giúp anh server khách hàng vừa báo lỗi', imageDataUrl: '', displayTime: '21:10', delaySeconds: 0 },
              { id: 'z2', type: 'missed_call', direction: 'incoming', text: 'Cuộc gọi thoại nhỡ', imageDataUrl: '', displayTime: '21:20', delaySeconds: 0 },
              { id: 'z3', type: 'text', direction: 'incoming', text: 'Gấp lắm rồi em mở máy xử lý ngay nhé, khách đang chờ!', imageDataUrl: '', displayTime: 'auto', delaySeconds: 3 }
            ]
          },
          {
            id: 'conv-giadinh-zalo',
            contactName: 'Gia Đình ❤️',
            avatarDataUrl: '',
            isOnline: true,
            statusText: '5 thành viên',
            unreadCount: 3,
            chatColorTheme: 'rose',
            messages: [
              { id: 'z-gd-1', type: 'text', direction: 'incoming', text: 'Bố: Đêm nay trời trở lạnh rồi mọi người nhớ mặc ấm nha', imageDataUrl: '', displayTime: '20:35', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-nhom-zalo',
            contactName: 'Team Kỹ Thuật',
            avatarDataUrl: '',
            isOnline: true,
            statusText: '12 thành viên',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'z4', type: 'text', direction: 'incoming', text: 'Mọi người check mail phân công ca trực cuối tuần nha.', imageDataUrl: '', displayTime: '18:05', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-lan-zalo',
            contactName: 'Chị Lan Kế Toán',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Truy cập 1 giờ trước',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'z-lan-1', type: 'text', direction: 'outgoing', text: 'Em gửi lại chị hoá đơn tháng 11 rồi ạ', imageDataUrl: '', displayTime: '16:45', delaySeconds: 0 },
              { id: 'z-lan-2', type: 'text', direction: 'incoming', text: 'Ok em, chị nhận được rồi nhé', imageDataUrl: '', displayTime: '16:50', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-kd-zalo',
            contactName: 'Phòng Kinh Doanh',
            avatarDataUrl: '',
            isOnline: true,
            statusText: '18 thành viên',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'z-kd-1', type: 'text', direction: 'incoming', text: 'Đã chốt lịch họp 8h30 sáng mai ở phòng B2 nha mọi người.', imageDataUrl: '', displayTime: '14:20', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-zalopay-zalo',
            contactName: 'ZaloPay',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Tài khoản chính thức',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'z-zp-1', type: 'text', direction: 'incoming', text: 'Thanh toán thành công 85.000đ tại Highlands Coffee.', imageDataUrl: '', displayTime: '12:30', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-tung-zalo',
            contactName: 'Anh Tùng Bảo Trì',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Truy cập 3 giờ trước',
            unreadCount: 0,
            chatColorTheme: 'emerald',
            messages: [
              { id: 'z-tung-1', type: 'text', direction: 'outgoing', text: 'Ok anh lát em xuống mở cửa phòng máy', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-dh-zalo',
            contactName: 'Hội Đồng Hương',
            avatarDataUrl: '',
            isOnline: false,
            statusText: '24 thành viên',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'z-dh-1', type: 'text', direction: 'incoming', text: 'Cuối tháng này họp mặt tất niên nhé cả nhà!', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-vtp-zalo',
            contactName: 'Viettel Post',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Tài khoản chính thức',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'z-vtp-1', type: 'text', direction: 'incoming', text: 'Bưu gửi VTP982341 đang trên đường giao đến bạn.', imageDataUrl: '', displayTime: 'T4', delaySeconds: 0 }
            ]
          }
        ]
      }
    ];
  }

  async function ensureSeeded() {
    const settings = await global.SMStorage.getSettings();
    const existing = await global.SMStorage.getAllScenarios();
    if (!settings.seededDemo && existing.length === 0) {
      const demos = createDemoScenarios();
      for (const s of demos) {
        await global.SMStorage.saveScenario(s);
      }
      settings.seededDemo = true;
      await global.SMStorage.saveSettings(settings);
      return;
    }

    // Upgrade built-in v1 demos (2 chats -> 9 chats) without touching user-created scenarios
    const demos = createDemoScenarios();
    for (const demo of demos) {
      const match = existing.find((s) => s.id === demo.id);
      if (match && Array.isArray(match.conversations) && match.conversations.length <= 2) {
        await global.SMStorage.saveScenario(demo);
      }
    }
  }

  global.SMDefaults = {
    createDemoScenarios,
    ensureSeeded
  };
})(window);
