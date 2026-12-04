/**
 * Interactive Zalo Android Simulator (Vietnamese)
 */
(function (global) {
  const AVATAR_PALETTES = [
    'linear-gradient(135deg, #0068ff, #00a8ff)',
    'linear-gradient(135deg, #059669, #34d399)',
    'linear-gradient(135deg, #e11d48, #fb7185)',
    'linear-gradient(135deg, #7c3aed, #a78bfa)',
    'linear-gradient(135deg, #ea580c, #fb923c)',
    'linear-gradient(135deg, #0284c7, #38bdf8)',
    'linear-gradient(135deg, #db2777, #f472b6)'
  ];

  let rootEl = null;
  let sessionConvs = [];
  let activeConvId = null;
  let searchQuery = '';
  let typingConvIds = new Set();

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function colorFor(name) {
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) | 0;
    }
    return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
  }

  function avatarHtml(conv, sizeClass) {
    const initial = (conv.contactName || '?').trim().charAt(0).toUpperCase();
    const bg = colorFor(conv.contactName);
    const img = conv.avatarDataUrl
      ? `<img class="zalo-avatar" src="${esc(conv.avatarDataUrl)}" alt="">`
      : `<div class="zalo-avatar" style="background:${bg};">${esc(initial)}</div>`;
    const dot = conv.isOnline && !sizeClass ? `<span class="zalo-online-dot"></span>` : '';
    return `<div class="zalo-avatar-wrap ${sizeClass || ''}">${img}${dot}</div>`;
  }

  function lastPreview(conv) {
    if (!conv.visibleMessages.length) return { text: 'Chưa có tin nhắn', time: '' };
    const last = conv.visibleMessages[conv.visibleMessages.length - 1];
    let text = last.text || '';
    if (last.type === 'image') text = last.direction === 'outgoing' ? 'Bạn: [Hình ảnh]' : '[Hình ảnh]';
    else if (last.type === 'missed_call') text = last.text || 'Cuộc gọi thoại nhỡ';
    else if (last.direction === 'outgoing') text = `Bạn: ${text}`;
    return { text, time: last.displayTime || '' };
  }

  function renderChatList() {
    const filtered = sessionConvs.filter((c) =>
      c.contactName.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
    const totalUnread = sessionConvs.reduce((sum, c) => sum + (Number(c.unreadCount) || 0), 0);

    const rowsHtml = filtered
      .map((c) => {
        const prev = lastPreview(c);
        const unreadClass = c.unreadCount > 0 ? 'unread' : '';
        const isTyping = typingConvIds.has(c.id);
        return `
        <div class="zalo-chat-row ${unreadClass}" data-open-conv="${esc(c.id)}">
          ${avatarHtml(c)}
          <div class="zalo-chat-meta">
            <div class="zalo-chat-top">
              <span class="zalo-chat-name">${esc(c.contactName)}</span>
              <span class="zalo-chat-time">${esc(prev.time)}</span>
            </div>
            <div class="zalo-chat-bottom">
              <span class="zalo-chat-preview">${isTyping ? 'Đang soạn tin...' : esc(prev.text)}</span>
              ${c.unreadCount > 0 ? `<span class="zalo-badge">${c.unreadCount}</span>` : ''}
            </div>
          </div>
        </div>`;
      })
      .join('');

    rootEl.innerHTML = `
      <div class="zalo-app">
        <div class="zalo-header">
          <div class="zalo-search-box">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="zalo-search-input" class="zalo-search-input" type="search" placeholder="Tìm kiếm" value="${esc(searchQuery)}">
          </div>
          <button type="button" class="zalo-header-btn" aria-label="Quét QR" data-lag-action="Đang mở máy quét QR...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM19 19h2v2h-2z"/></svg>
          </button>
          <button type="button" class="zalo-header-btn" id="zalo-theme-toggle" title="Đổi Sáng/Tối">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>

        <div class="zalo-sub-tabs">
          <div class="zalo-sub-tab-group">
            <span class="zalo-sub-tab active">Ưu tiên</span>
            <span class="zalo-sub-tab" data-lag-action="Đang tải hộp thư khác...">Khác</span>
          </div>
          <svg data-lag-action="Đang tải bộ lọc..." style="cursor:pointer;" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></svg>
        </div>

        <div class="zalo-chat-list">${rowsHtml || '<div style="text-align:center;padding:24px;color:var(--zalo-sub);font-size:13px;">Không có kết quả</div>'}</div>

        <div class="zalo-tab-bar">
          <button type="button" class="zalo-tab active">
            ${totalUnread > 0 ? `<span class="zalo-tab-badge">${totalUnread > 9 ? '9+' : totalUnread}</span>` : ''}
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/></svg>
            <span>Tin nhắn</span>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang đồng bộ danh bạ...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            <span>Danh bạ</span>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang tải Khám phá...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            <span>Khám phá</span>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang tải Nhật ký...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
            <span>Nhật ký</span>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang tải thông tin cá nhân...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
            <span>Cá nhân</span>
          </button>
        </div>
      </div>
    `;

    const searchInput = document.getElementById('zalo-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderChatList();
        const nextInput = document.getElementById('zalo-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      });
    }

    rootEl.querySelectorAll('[data-open-conv]').forEach((el) => {
      el.addEventListener('click', () => {
        openConversation(el.getAttribute('data-open-conv'));
      });
    });

    const themeBtn = document.getElementById('zalo-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const appEl = document.getElementById('app');
        const next = appEl && appEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        global.SMMain.applyTheme(next);
      });
    }
  }

  function renderThread(conv) {
    const themeClass = `zalo-theme-${conv.chatColorTheme || 'default'}`;
    const isTyping = typingConvIds.has(conv.id);

    const bubblesHtml = conv.visibleMessages
      .map((m, idx) => {
        const dirClass = m.direction === 'outgoing' ? 'outgoing' : 'incoming';
        const prev = idx > 0 ? conv.visibleMessages[idx - 1] : null;
        const isFirstInGroup = !prev || prev.direction !== m.direction;
        const smallAvatar =
          m.direction === 'incoming'
            ? isFirstInGroup
              ? avatarHtml(conv, 'xs')
              : '<div style="width:34px;flex-shrink:0;"></div>'
            : '';

        if (m.type === 'missed_call') {
          return `
            <div class="zalo-row ${dirClass}">
              ${smallAvatar}
              <div class="zalo-missed-card" data-lag-action="Đang thực hiện cuộc gọi..." style="cursor:pointer;">
                <div class="zalo-missed-icon">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.17-1.17a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.83.68a2 2 0 0 1 1.8 2V20a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.98.35 1.93.68 2.83a2 2 0 0 1-.45 2.11l-1.27 1.27"/><line x1="22" y1="2" x2="15" y2="9"/><polyline points="15 2 15 9 22 9"/></svg>
                </div>
                <div>
                  <div style="font-size:13.5px;font-weight:600;">${esc(m.text || 'Cuộc gọi thoại nhỡ')}</div>
                  <div style="font-size:11px;color:var(--zalo-sub);">${esc(m.displayTime || '')} · Chạm để gọi lại</div>
                </div>
              </div>
            </div>`;
        }

        if (m.type === 'image' && m.imageDataUrl) {
          return `
            <div class="zalo-row ${dirClass}">
              ${smallAvatar}
              <div class="zalo-img-bubble" data-lightbox="${esc(m.imageDataUrl)}">
                <img src="${esc(m.imageDataUrl)}" alt="">
              </div>
            </div>`;
        }

        return `
          <div class="zalo-row ${dirClass}">
            ${smallAvatar}
            <div class="zalo-bubble">
              ${esc(m.text)}
              ${m.displayTime ? `<span class="zalo-bubble-time">${esc(m.displayTime)}</span>` : ''}
            </div>
          </div>`;
      })
      .join('');

    const lastMsg = conv.visibleMessages[conv.visibleMessages.length - 1];
    const statusPill = lastMsg && lastMsg.direction === 'outgoing' ? '<div class="zalo-status-pill">✓ Đã xem</div>' : '';

    const typingHtml = isTyping
      ? `<div class="zalo-row incoming"><div class="zalo-bubble" style="font-style:italic;color:var(--zalo-sub);">Đang soạn tin...</div></div>`
      : '';

    rootEl.innerHTML = `
      <div class="zalo-app ${themeClass}">
        <div class="zalo-thread-header">
          <div class="zalo-thread-left">
            <button type="button" class="zalo-back-btn" id="zalo-back-btn" aria-label="Quay lại">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style="min-width:0;">
              <div class="zalo-thread-title">${esc(conv.contactName)}</div>
              <div class="zalo-thread-sub">${esc(conv.statusText || (conv.isOnline ? 'Vừa mới truy cập' : 'Ngoại tuyến'))}</div>
            </div>
          </div>
          <div class="zalo-thread-actions">
            <svg data-lag-action="Đang kết nối cuộc gọi thoại..." style="cursor:pointer;" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.98.35 1.93.68 2.83a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.83.68A2 2 0 0 1 22 16.92z"/></svg>
            <svg data-lag-action="Đang kết nối cuộc gọi video..." style="cursor:pointer;" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
            <svg data-lag-action="Đang tải tuỳ chọn..." style="cursor:pointer;" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
          </div>
        </div>

        <div class="zalo-messages" id="zalo-messages-scroll">
          ${bubblesHtml}
          ${statusPill}
          ${typingHtml}
        </div>

        <form class="zalo-composer" id="zalo-composer-form">
          <button type="button" class="zalo-composer-icon" aria-label="Emoji" data-lag-action="Đang tải bộ biểu cảm...">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/></svg>
          </button>
          <input id="zalo-composer-input" class="zalo-composer-input" type="text" placeholder="Tin nhắn" autocomplete="off">
          <button type="button" class="zalo-composer-icon" aria-label="Ảnh" data-lag-action="Đang tải thư viện ảnh...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </button>
          <button type="submit" id="zalo-send-btn" class="zalo-send-btn">👍</button>
        </form>
      </div>
    `;

    const scrollEl = document.getElementById('zalo-messages-scroll');
    if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

    document.getElementById('zalo-back-btn').addEventListener('click', () => {
      activeConvId = null;
      renderChatList();
    });

    rootEl.querySelectorAll('[data-lightbox]').forEach((el) => {
      el.addEventListener('click', () => {
        global.SMMain.openLightbox(el.getAttribute('data-lightbox'));
      });
    });

    const form = document.getElementById('zalo-composer-form');
    const input = document.getElementById('zalo-composer-input');
    const sendBtn = document.getElementById('zalo-send-btn');

    input.addEventListener('input', () => {
      sendBtn.textContent = input.value.trim().length > 0 ? 'GỬI' : '👍';
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = (input.value || '').trim();
      conv.visibleMessages.push({
        id: 'live-' + Date.now(),
        type: 'text',
        direction: 'outgoing',
        text: text || '👍',
        imageDataUrl: '',
        displayTime: global.SMTelemetry.getNowHHMM()
      });
      renderThread(conv);
    });
  }

  function openConversation(convId) {
    const conv = sessionConvs.find((c) => c.id === convId);
    if (!conv) return;
    conv.unreadCount = 0;
    activeConvId = convId;
    renderThread(conv);
  }

  function mount(container, scenario) {
    rootEl = container;
    activeConvId = null;
    searchQuery = '';
    typingConvIds.clear();
    sessionConvs = (scenario.conversations || []).map((c) =>
      Object.assign({}, c, {
        visibleMessages: (c.messages || []).filter((m) => !(Number(m.delaySeconds) > 0))
      })
    );
    renderChatList();
  }

  function setTyping(convId, isTyping) {
    if (isTyping) typingConvIds.add(convId);
    else typingConvIds.delete(convId);

    if (activeConvId === convId) {
      const conv = sessionConvs.find((c) => c.id === convId);
      if (conv) renderThread(conv);
    } else if (!activeConvId) {
      renderChatList();
    }
  }

  function deliverMessage(convId, msg) {
    const conv = sessionConvs.find((c) => c.id === convId);
    if (!conv) return;
    conv.visibleMessages.push(msg);

    if (activeConvId === convId) {
      renderThread(conv);
    } else {
      conv.unreadCount = (conv.unreadCount || 0) + 1;
      if (!activeConvId) renderChatList();
      const body =
        msg.type === 'image'
          ? '[Hình ảnh]'
          : msg.type === 'missed_call'
          ? msg.text || 'Cuộc gọi thoại nhỡ'
          : msg.text;
      global.SMMain.showHeadsUp('zalo', conv.contactName, body, conv.avatarDataUrl, () => {
        openConversation(conv.id);
      });
    }
  }

  global.SMZalo = {
    mount,
    setTyping,
    deliverMessage
  };
})(window);
