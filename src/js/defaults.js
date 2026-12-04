/**
 * Pre-loaded Vietnamese Demo Scenarios (1111 Messenger, 2222 Zalo)
 * v1.0.4: Offline SVG portrait/group avatars + rich multi-day conversation history.
 */
(function (global) {
  function svgUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function makePortrait(bg1, bg2, hair, skin, shirt, isFemale, glasses) {
    const hairBack = isFemale
      ? `<path d="M18 46c0-18 11-30 26-30s26 12 26 30v18H18V46z" fill="${hair}"/>`
      : '';
    const hairTop = isFemale
      ? `<path d="M22 36c2-12 11-18 22-18s20 6 22 18c-5-6-13-9-22-9s-17 3-22 9z" fill="${hair}"/>`
      : `<path d="M23 36c0-12 9-20 21-20s21 8 21 20c-3-7-10-10-21-10s-18 3-21 10z" fill="${hair}"/>`;
    const glassSvg = glasses
      ? `<rect x="30" y="38" width="11" height="7" rx="2.5" fill="none" stroke="#222" stroke-width="1.8"/>
         <rect x="47" y="38" width="11" height="7" rx="2.5" fill="none" stroke="#222" stroke-width="1.8"/>
         <line x1="41" y1="41" x2="47" y2="41" stroke="#222" stroke-width="1.6"/>`
      : '';
    return svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
        <rect width="88" height="88" fill="url(#g)"/>
        ${hairBack}
        <path d="M14 88c2-16 14-24 30-24s28 8 30 24z" fill="${shirt}"/>
        <rect x="37" y="54" width="14" height="14" rx="5" fill="${skin}"/>
        <circle cx="44" cy="41" r="17" fill="${skin}"/>
        ${hairTop}
        <circle cx="36" cy="42" r="2.1" fill="#1e1e24"/>
        <circle cx="52" cy="42" r="2.1" fill="#1e1e24"/>
        <path d="M39 49c3 2.8 7 2.8 10 0" fill="none" stroke="#9e5b4e" stroke-width="2" stroke-linecap="round"/>
        ${glassSvg}
      </svg>
    `);
  }

  function makeBadge(bg1, bg2, label, subIcon) {
    return svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
        <rect width="88" height="88" fill="url(#g)"/>
        ${subIcon || ''}
        <text x="44" y="52" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="24" fill="#ffffff">${label}</text>
      </svg>
    `);
  }

  const AVATARS = {
    vo: makePortrait('#ff758c', '#ff7eb3', '#2c1b18', '#f7cbb8', '#ec4899', true, false),
    me: makePortrait('#f6d365', '#fda085', '#4b5563', '#f2c1a9', '#7c3aed', true, true),
    tuan: makePortrait('#4facfe', '#00f2fe', '#1f2937', '#ebc0a6', '#2563eb', false, true),
    nam: makePortrait('#43e97b', '#38f9d7', '#111827', '#e3b293', '#0f766e', false, false),
    vy: makePortrait('#fa709a', '#fee140', '#3b2314', '#f8d2be', '#db2777', true, false),
    duc: makePortrait('#30cfd0', '#330867', '#1e293b', '#e7b99e', '#374151', false, true),
    bao: makePortrait('#ff9a9e', '#fecfef', '#18181b', '#eab89c', '#ea580c', false, false),
    sep: makePortrait('#1e3c72', '#2a5298', '#374151', '#e8ba9d', '#1e293b', false, true),
    lan: makePortrait('#a18cd1', '#fbc2eb', '#2b1b17', '#f6cab5', '#0284c7', true, true),
    tung: makePortrait('#11998e', '#38ef7d', '#1f2937', '#dfae90', '#047857', false, false),
    bongda: makeBadge('#15803d', '#22c55e', '⚽'),
    giadinh: makeBadge('#be123c', '#f43f5e', '❤️'),
    kythuat: makeBadge('#1d4ed8', '#38bdf8', 'IT'),
    kinhdoanh: makeBadge('#7c2d12', '#f97316', 'KD'),
    donghuong: makeBadge('#6d28d9', '#a855f7', 'ĐH'),
    shop: makeBadge('#111827', '#374151', '247'),
    zalopay: makeBadge('#0068ff', '#00b4ff', 'ZPay'),
    vtp: makeBadge('#dc2626', '#ef4444', 'VTP')
  };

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
            avatarDataUrl: AVATARS.vo,
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 1,
            chatColorTheme: 'berry',
            messages: [
              { id: 'm-old-1', type: 'text', direction: 'incoming', text: 'Chồng ơi mai nhớ ghé siêu thị mua sữa cho Bông nha, hết sạch rồi', imageDataUrl: '', displayTime: 'Hôm qua, 20:14', delaySeconds: 0 },
              { id: 'm-old-2', type: 'text', direction: 'outgoing', text: 'Ok vợ yêu, mai đi làm về anh ghé mua liền', imageDataUrl: '', displayTime: 'Hôm qua, 20:16', delaySeconds: 0 },
              { id: 'm-old-3', type: 'text', direction: 'incoming', text: 'Nhớ lấy loại ít đường nha anh, hôm trước anh lấy nhầm loại có đường đó', imageDataUrl: '', displayTime: 'Hôm qua, 20:18', delaySeconds: 0 },
              { id: 'm-old-4', type: 'text', direction: 'outgoing', text: 'Haha nhớ rồi mà, yên tâm đi', imageDataUrl: '', displayTime: 'Hôm qua, 20:20', delaySeconds: 0 },
              { id: 'm-old-5', type: 'text', direction: 'incoming', text: 'Anh tới công ty chưa? Sáng nay trời mát quá ha', imageDataUrl: '', displayTime: '08:15', delaySeconds: 0 },
              { id: 'm-old-6', type: 'text', direction: 'outgoing', text: 'Anh tới rồi, nay hơi kẹt xe xíu. Ở nhà hai mẹ con ăn sáng chưa?', imageDataUrl: '', displayTime: '08:22', delaySeconds: 0 },
              { id: 'm-old-7', type: 'text', direction: 'incoming', text: 'Ăn rồi anh, chiều tối có về ăn cơm không để em nấu?', imageDataUrl: '', displayTime: '17:05', delaySeconds: 0 },
              { id: 'm-old-8', type: 'text', direction: 'outgoing', text: 'Tối anh tiếp khách với mấy anh em bên dự án xíu, chắc tầm 9h anh về', imageDataUrl: '', displayTime: '17:10', delaySeconds: 0 },
              { id: 'm1', type: 'text', direction: 'incoming', text: 'Anh ơi mấy giờ về thế? Con đang sốt nhẹ quấy quá nè', imageDataUrl: '', displayTime: '21:15', delaySeconds: 0 },
              { id: 'm2', type: 'text', direction: 'outgoing', text: 'Anh sắp xong rồi, lát anh chạy về liền nha', imageDataUrl: '', displayTime: '21:18', delaySeconds: 0 },
              { id: 'm3', type: 'missed_call', direction: 'incoming', text: 'Cuộc gọi nhỡ', imageDataUrl: '', displayTime: '21:25', delaySeconds: 0 },
              { id: 'm4', type: 'text', direction: 'incoming', text: 'Về ngay đi anh ơi!! Em không tìm thấy hộp thuốc hạ sốt đâu cả 😭', imageDataUrl: '', displayTime: 'auto', delaySeconds: 3 }
            ]
          },
          {
            id: 'conv-me-msg',
            contactName: 'Mẹ',
            avatarDataUrl: AVATARS.me,
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 1,
            chatColorTheme: 'default',
            messages: [
              { id: 'm-me-0', type: 'text', direction: 'outgoing', text: 'Mẹ dạo này chân còn đau không ạ?', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 },
              { id: 'm-me-0b', type: 'text', direction: 'incoming', text: 'Đỡ nhiều rồi con, uống thuốc đều là ổn', imageDataUrl: '', displayTime: 'Hôm qua', delaySeconds: 0 },
              { id: 'm-me-1', type: 'text', direction: 'incoming', text: 'Cuối tuần nhớ đưa cháu về ăn cơm nha con, mẹ mua sẵn cua rồi', imageDataUrl: '', displayTime: '20:40', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-tuan-msg',
            contactName: 'Minh Tuấn',
            avatarDataUrl: AVATARS.tuan,
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 0,
            chatColorTheme: 'default',
            messages: [
              { id: 'm5a', type: 'text', direction: 'incoming', text: 'Anh ơi bản vẽ mới bên thiết kế gửi rồi đó', imageDataUrl: '', displayTime: '14:10', delaySeconds: 0 },
              { id: 'm5', type: 'text', direction: 'outgoing', text: 'Mai gửi anh file báo cáo nhé', imageDataUrl: '', displayTime: '19:40', delaySeconds: 0 },
              { id: 'm6', type: 'text', direction: 'incoming', text: 'Ok anh, sáng mai 9h em gửi ạ', imageDataUrl: '', displayTime: '19:42', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-bongda-msg',
            contactName: 'Hội Bóng Đá Thứ 7',
            avatarDataUrl: AVATARS.bongda,
            isOnline: true,
            statusText: '8 người đang hoạt động',
            unreadCount: 0,
            chatColorTheme: 'emerald',
            messages: [
              { id: 'm-bd-0', type: 'text', direction: 'outgoing', text: 'Tuần này đá sân nào thế ae?', imageDataUrl: '', displayTime: '18:02', delaySeconds: 0 },
              { id: 'm-bd-1', type: 'text', direction: 'incoming', text: 'Tuấn Anh: Tối thứ 7 19h sân Chảo Lửa nhé ae, thiếu 1 chân thủ môn', imageDataUrl: '', displayTime: '18:15', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-nam-msg',
            contactName: 'Nguyễn Hoàng Nam',
            avatarDataUrl: AVATARS.nam,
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
            avatarDataUrl: AVATARS.shop,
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
            avatarDataUrl: AVATARS.vy,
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
            avatarDataUrl: AVATARS.duc,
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
            avatarDataUrl: AVATARS.bao,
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
            avatarDataUrl: AVATARS.sep,
            isOnline: true,
            statusText: 'Vừa mới truy cập',
            unreadCount: 2,
            chatColorTheme: 'ocean',
            messages: [
              { id: 'z-old-1', type: 'text', direction: 'incoming', text: 'Chiều nay em bàn giao xong phần API thanh toán chưa?', imageDataUrl: '', displayTime: 'Hôm qua 16:20', delaySeconds: 0 },
              { id: 'z-old-2', type: 'text', direction: 'outgoing', text: 'Dạ em deploy lên môi trường test rồi ạ, đang chạy ổn định anh', imageDataUrl: '', displayTime: 'Hôm qua 16:35', delaySeconds: 0 },
              { id: 'z-old-3', type: 'text', direction: 'incoming', text: 'Ok tốt, mai theo dõi log giúp anh nhé, khách hàng sắp nghiệm thu', imageDataUrl: '', displayTime: 'Hôm qua 16:40', delaySeconds: 0 },
              { id: 'z-old-4', type: 'text', direction: 'outgoing', text: 'Dạ vâng anh, sáng mai em check sớm ạ', imageDataUrl: '', displayTime: 'Hôm qua 16:42', delaySeconds: 0 },
              { id: 'z-old-5', type: 'text', direction: 'incoming', text: 'Sáng nay có bản cập nhật bảo mật mới, em nhớ kéo về build lại trước 5h chiều nha', imageDataUrl: '', displayTime: '09:15', delaySeconds: 0 },
              { id: 'z-old-6', type: 'text', direction: 'outgoing', text: 'Dạ em đã cập nhật xong lúc 4h chiều rồi ạ', imageDataUrl: '', displayTime: '16:10', delaySeconds: 0 },
              { id: 'z1', type: 'text', direction: 'incoming', text: 'Em ơi kiểm tra lại giúp anh server khách hàng vừa báo lỗi', imageDataUrl: '', displayTime: '21:10', delaySeconds: 0 },
              { id: 'z2', type: 'missed_call', direction: 'incoming', text: 'Cuộc gọi thoại nhỡ', imageDataUrl: '', displayTime: '21:20', delaySeconds: 0 },
              { id: 'z3', type: 'text', direction: 'incoming', text: 'Gấp lắm rồi em mở máy xử lý ngay nhé, khách đang chờ!', imageDataUrl: '', displayTime: 'auto', delaySeconds: 3 }
            ]
          },
          {
            id: 'conv-giadinh-zalo',
            contactName: 'Gia Đình ❤️',
            avatarDataUrl: AVATARS.giadinh,
            isOnline: true,
            statusText: '5 thành viên',
            unreadCount: 3,
            chatColorTheme: 'rose',
            messages: [
              { id: 'z-gd-0', type: 'text', direction: 'outgoing', text: 'Cuối tuần cả nhà mình đi ăn lẩu nha', imageDataUrl: '', displayTime: '19:10', delaySeconds: 0 },
              { id: 'z-gd-1', type: 'text', direction: 'incoming', text: 'Bố: Đêm nay trời trở lạnh rồi mọi người nhớ mặc ấm nha', imageDataUrl: '', displayTime: '20:35', delaySeconds: 0 }
            ]
          },
          {
            id: 'conv-nhom-zalo',
            contactName: 'Team Kỹ Thuật',
            avatarDataUrl: AVATARS.kythuat,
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
            avatarDataUrl: AVATARS.lan,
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
            avatarDataUrl: AVATARS.kinhdoanh,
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
            avatarDataUrl: AVATARS.zalopay,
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
            avatarDataUrl: AVATARS.tung,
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
            avatarDataUrl: AVATARS.donghuong,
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
            avatarDataUrl: AVATARS.vtp,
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

    // Upgrade built-in v1.0.x demos to v1.0.4 (avatars + rich multi-day history) without touching custom scenarios
    const demos = createDemoScenarios();
    for (const demo of demos) {
      const match = existing.find((s) => s.id === demo.id);
      if (
        match &&
        Array.isArray(match.conversations) &&
        match.conversations[0] &&
        (!match.conversations[0].avatarDataUrl || (match.conversations[0].messages || []).length < 8)
      ) {
        await global.SMStorage.saveScenario(demo);
      }
    }
  }

  global.SMDefaults = {
    createDemoScenarios,
    ensureSeeded
  };
})(window);
