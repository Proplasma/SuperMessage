/**
 * Pre-loaded Vietnamese Demo Scenarios (1111 Messenger, 2222 Zalo)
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
              {
                id: 'm1',
                type: 'text',
                direction: 'incoming',
                text: 'Anh ơi mấy giờ về thế? Con đang sốt nhẹ quấy quá nè',
                imageDataUrl: '',
                displayTime: '21:15',
                delaySeconds: 0
              },
              {
                id: 'm2',
                type: 'text',
                direction: 'outgoing',
                text: 'Anh sắp xong rồi, lát anh chạy về liền nha',
                imageDataUrl: '',
                displayTime: '21:18',
                delaySeconds: 0
              },
              {
                id: 'm3',
                type: 'missed_call',
                direction: 'incoming',
                text: 'Cuộc gọi nhỡ',
                imageDataUrl: '',
                displayTime: '21:25',
                delaySeconds: 0
              },
              {
                id: 'm4',
                type: 'text',
                direction: 'incoming',
                text: 'Về ngay đi anh ơi!! Em không tìm thấy hộp thuốc hạ sốt đâu cả 😭',
                imageDataUrl: '',
                displayTime: 'auto',
                delaySeconds: 3
              }
            ]
          },
          {
            id: 'conv-ban-msg',
            contactName: 'Minh Tuấn',
            avatarDataUrl: '',
            isOnline: false,
            statusText: 'Hoạt động 18 phút trước',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              {
                id: 'm5',
                type: 'outgoing',
                direction: 'outgoing',
                text: 'Mai gửi anh file báo cáo nhé',
                imageDataUrl: '',
                displayTime: '19:40',
                delaySeconds: 0
              },
              {
                id: 'm6',
                type: 'text',
                direction: 'incoming',
                text: 'Ok anh, sáng mai 9h em gửi ạ',
                imageDataUrl: '',
                displayTime: '19:42',
                delaySeconds: 0
              }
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
              {
                id: 'z1',
                type: 'text',
                direction: 'incoming',
                text: 'Em ơi kiểm tra lại giúp anh server khách hàng vừa báo lỗi',
                imageDataUrl: '',
                displayTime: '21:10',
                delaySeconds: 0
              },
              {
                id: 'z2',
                type: 'missed_call',
                direction: 'incoming',
                text: 'Cuộc gọi thoại nhỡ',
                imageDataUrl: '',
                displayTime: '21:20',
                delaySeconds: 0
              },
              {
                id: 'z3',
                type: 'text',
                direction: 'incoming',
                text: 'Gấp lắm rồi em mở máy xử lý ngay nhé, khách đang chờ!',
                imageDataUrl: '',
                displayTime: 'auto',
                delaySeconds: 3
              }
            ]
          },
          {
            id: 'conv-nhom-zalo',
            contactName: 'Team Kỹ Thuật',
            avatarDataUrl: '',
            isOnline: true,
            statusText: '8 thành viên',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              {
                id: 'z4',
                type: 'text',
                direction: 'incoming',
                text: 'Mọi người check mail phân công ca trực cuối tuần nha.',
                imageDataUrl: '',
                displayTime: '18:05',
                delaySeconds: 0
              }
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
    }
  }

  global.SMDefaults = {
    createDemoScenarios,
    ensureSeeded
  };
})(window);
