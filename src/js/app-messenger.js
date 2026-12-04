/**
 * Interactive Facebook Messenger Simulator (Vietnamese)
 */
(function (global) {
  const AVATAR_PALETTES = [
    'linear-gradient(135deg, #0084ff, #00c6ff)',
    'linear-gradient(135deg, #8e2de2, #e94057)',
    'linear-gradient(135deg, #11998e, #38ef7d)',
    'linear-gradient(135deg, #f953c6, #b91d73)',
    'linear-gradient(135deg, #fc4a1a, #f7b733)',
    'linear-gradient(135deg, #396afc, #2948ff)',
    'linear-gradient(135deg, #00b4db, #0083b0)'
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
      ? `<img class="msg-avatar" src="${esc(conv.avatarDataUrl)}" alt="">`
      : `<div class="msg-avatar" style="background:${bg};">${esc(initial)}</div>`;
    const dot = conv.isOnline ? `<span class="msg-online-dot"></span>` : '';
    return `<div class="msg-avatar-wrap ${sizeClass || ''}">${img}${dot}</div>`;
  }

  function seenMiniHtml(conv) {
    const initial = (conv.contactName || '?').trim().charAt(0).toUpperCase();
    const bg = colorFor(conv.contactName);
    if (conv.avatarDataUrl) {
      return `<span class="msg-seen-mini"><img src="${esc(conv.avatarDataUrl)}" alt=""></span>`;
    }
    return `<span class="msg-seen-mini" style="background:${bg};">${esc(initial)}</span>`;
  }

  function lastPreview(conv) {
    if (!conv.visibleMessages.length) return { text: 'Chưa có tin nhắn', time: '', isOutgoing: false };
    const last = conv.visibleMessages[conv.visibleMessages.length - 1];
    let text = last.text || '';
    if (last.type === 'image') text = last.direction === 'outgoing' ? 'Bạn đã gửi 1 ảnh' : 'Đã gửi 1 ảnh';
    else if (last.type === 'missed_call') text = last.text || 'Cuộc gọi nhỡ';
    else if (last.direction === 'outgoing') text = `Bạn: ${text}`;
    return { text, time: last.displayTime || '', isOutgoing: last.direction === 'outgoing' };
  }

  function renderChatList() {
    const filtered = sessionConvs.filter((c) =>
      c.contactName.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
    const totalUnread = sessionConvs.reduce((sum, c) => sum + (c.unreadCount > 0 ? 1 : 0), 0);

    const storiesHtml =
      `
      <div class="msg-story-item" data-lag-action="Đang tải ghi chú...">
        <span class="msg-note-pill">Ghi chú...</span>
        <div class="msg-avatar-wrap">
          <div class="msg-avatar" style="background:linear-gradient(135deg,#333842,#4e5666);">+</div>
        </div>
        <span class="msg-story-name">Ghi chú của bạn</span>
      </div>` +
      sessionConvs
        .slice(0, 6)
        .map(
          (c) => `
        <div class="msg-story-item" data-open-conv="${esc(c.id)}">
          ${avatarHtml(c)}
          <span class="msg-story-name">${esc(c.contactName)}</span>
        </div>`
        )
        .join('');

    const rowsHtml = filtered
      .map((c) => {
        const prev = lastPreview(c);
        const unreadClass = c.unreadCount > 0 ? 'unread' : '';
        const isTyping = typingConvIds.has(c.id);
        const rightStatus =
          c.unreadCount > 0
            ? '<span class="msg-unread-dot"></span>'
            : prev.isOutgoing
            ? seenMiniHtml(c)
            : '';

        return `
        <div class="msg-chat-row ${unreadClass}" data-open-conv="${esc(c.id)}">
          ${avatarHtml(c)}
          <div class="msg-chat-meta">
            <div class="msg-chat-name">${esc(c.contactName)}</div>
            <div class="msg-chat-preview">
              <span class="msg-preview-text">${isTyping ? 'Đang soạn tin...' : esc(prev.text)}</span>
              ${prev.time ? `<span>· ${esc(prev.time)}</span>` : ''}
            </div>
          </div>
          ${rightStatus}
        </div>`;
      })
      .join('');

    rootEl.innerHTML = `
      <div class="msg-app">
        <div class="msg-header">
          <div class="msg-header-left">
            <button type="button" class="msg-menu-btn" aria-label="Menu" data-lag-action="Đang tải menu...">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
            </button>
            <span class="msg-title">Đoạn chat</span>
          </div>
          <div class="msg-header-actions">
            <button type="button" class="msg-icon-btn" id="msg-theme-toggle" title="Đổi chế độ Sáng/Tối">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </button>
          </div>
        </div>

        <div class="msg-search-wrap">
          <div class="msg-search-box">
            <span class="msg-meta-ai-ring" aria-hidden="true"></span>
            <input id="msg-search-input" class="msg-search-input" type="search" placeholder="Hỏi Meta AI hoặc tìm kiếm" value="${esc(searchQuery)}">
          </div>
        </div>

        <div class="msg-stories">${storiesHtml}</div>

        <div class="msg-chat-list">${rowsHtml || '<div style="text-align:center;padding:24px;color:var(--msg-sub);font-size:13px;">Không tìm thấy cuộc trò chuyện</div>'}</div>

        <div class="msg-tab-bar">
          <button type="button" class="msg-tab active">
            ${totalUnread > 0 ? `<span class="msg-tab-badge">${totalUnread}</span>` : ''}
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2C6.48 2 2 6.04 2 11.02c0 2.84 1.46 5.37 3.74 7.03V22l3.43-1.88c.9.25 1.85.38 2.83.38 5.52 0 10-4.04 10-9.02S17.52 2 12 2z"/></svg>
            <span>Đoạn chat</span>
          </button>
          <button type="button" class="msg-tab" data-lag-action="Đang tải Tin...">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            <span>Tin</span>
          </button>
          <button type="button" class="msg-tab" data-lag-action="Đang đồng bộ danh bạ...">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span>Danh bạ</span>
          </button>
          <button type="button" class="msg-tab" data-lag-action="Đang tải dữ liệu...">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
            <span>Menu</span>
          </button>
        </div>
      </div>
    `;

    const searchInput = document.getElementById('msg-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderChatList();
        const nextInput = document.getElementById('msg-search-input');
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

    const themeBtn = document.getElementById('msg-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const appEl = document.getElementById('app');
        const next = appEl && appEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        global.SMMain.applyTheme(next);
      });
    }
  }

  function renderThread(conv) {
    const themeClass = `msg-theme-${conv.chatColorTheme || 'default'}`;
    const isTyping = typingConvIds.has(conv.id);

    const bubblesHtml = conv.visibleMessages
      .map((m, idx) => {
        const dirClass = m.direction === 'outgoing' ? 'outgoing' : 'incoming';
        const prev = idx > 0 ? conv.visibleMessages[idx - 1] : null;
        const showTime = m.displayTime && (!prev || prev.displayTime !== m.displayTime);
        const timeDiv = showTime ? `<div class="msg-time-divider">${esc(m.displayTime)}</div>` : '';
        const next = idx < conv.visibleMessages.length - 1 ? conv.visibleMessages[idx + 1] : null;
        const isLastInGroup = !next || next.direction !== m.direction;
        const smallAvatar =
          m.direction === 'incoming'
            ? isLastInGroup
              ? avatarHtml(conv, 'xs')
              : '<div style="width:32px;flex-shrink:0;"></div>'
            : '';

        if (m.type === 'missed_call') {
          return `
            ${timeDiv}
            <div class="msg-row ${dirClass}">
              ${smallAvatar}
              <div class="msg-missed-card" data-lag-action="Đang thực hiện cuộc gọi..." style="cursor:pointer;">
                <div class="msg-missed-icon">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.17-1.17a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.83.68a2 2 0 0 1 1.8 2V20a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.98.35 1.93.68 2.83a2 2 0 0 1-.45 2.11l-1.27 1.27"/><line x1="22" y1="2" x2="15" y2="9"/><polyline points="15 2 15 9 22 9"/></svg>
                </div>
                <div>
                  <div class="msg-missed-title">${esc(m.text || 'Cuộc gọi nhỡ')}</div>
                  <div class="msg-missed-time">${esc(m.displayTime || '')} · Nhấn để gọi lại</div>
                </div>
              </div>
            </div>`;
        }

        if (m.type === 'image' && m.imageDataUrl) {
          return `
            ${timeDiv}
            <div class="msg-row ${dirClass}">
              ${smallAvatar}
              <div class="msg-img-bubble" data-lightbox="${esc(m.imageDataUrl)}">
                <img src="${esc(m.imageDataUrl)}" alt="">
              </div>
            </div>`;
        }

        return `
          ${timeDiv}
          <div class="msg-row ${dirClass}">
            ${smallAvatar}
            <div class="msg-bubble">${esc(m.text)}</div>
          </div>`;
      })
      .join('');

    const lastMsg = conv.visibleMessages[conv.visibleMessages.length - 1];
    const seenHtml = lastMsg && lastMsg.direction === 'outgoing' ? '<div class="msg-seen-label">Đã xem</div>' : '';

    const typingHtml = isTyping
      ? `<div class="msg-row incoming">${avatarHtml(conv, 'xs')}<div class="msg-typing"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div></div>`
      : '';

    rootEl.innerHTML = `
      <div class="msg-app ${themeClass}">
        <div class="msg-thread-header">
          <div class="msg-thread-left">
            <button type="button" class="msg-back-btn" id="msg-back-btn" aria-label="Quay lại">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            ${avatarHtml(conv, 'sm')}
            <div style="min-width:0;">
              <div class="msg-thread-title">${esc(conv.contactName)}</div>
              <div class="msg-thread-sub">${esc(conv.statusText || (conv.isOnline ? 'Đang hoạt động' : 'Ngoại tuyến'))}</div>
            </div>
          </div>
          <div class="msg-thread-actions">
            <svg data-lag-action="Đang kết nối cuộc gọi thoại..." style="cursor:pointer;" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
            <svg data-lag-action="Đang kết nối cuộc gọi video..." style="cursor:pointer;" viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z"/></svg>
            <svg data-lag-action="Đang tải thông tin..." style="cursor:pointer;" viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          </div>
        </div>

        <div class="msg-messages" id="msg-messages-scroll">
          ${bubblesHtml}
          ${seenHtml}
          ${typingHtml}
        </div>

        <form class="msg-composer" id="msg-composer-form">
          <button type="button" class="msg-composer-btn" aria-label="Thêm" data-lag-action="Đang tải tiện ích...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
          </button>
          <button type="button" class="msg-composer-btn" aria-label="Ảnh" data-lag-action="Đang tải thư viện ảnh...">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </button>
          <input id="msg-composer-input" class="msg-composer-input" type="text" placeholder="Nhắn tin" autocomplete="off">
          <button type="submit" id="msg-send-btn" class="msg-composer-btn" aria-label="Gửi">
            <span style="font-size:18px;">👍</span>
          </button>
        </form>
      </div>
    `;

    const scrollEl = document.getElementById('msg-messages-scroll');
    if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

    document.getElementById('msg-back-btn').addEventListener('click', () => {
      activeConvId = null;
      renderChatList();
    });

    rootEl.querySelectorAll('[data-lightbox]').forEach((el) => {
      el.addEventListener('click', () => {
        global.SMMain.openLightbox(el.getAttribute('data-lightbox'));
      });
    });

    const form = document.getElementById('msg-composer-form');
    const input = document.getElementById('msg-composer-input');
    const sendBtn = document.getElementById('msg-send-btn');

    input.addEventListener('input', () => {
      const hasText = input.value.trim().length > 0;
      sendBtn.innerHTML = hasText
        ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
        : '<span style="font-size:18px;">👍</span>';
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = (input.value || '').trim();
      const outgoing = {
        id: 'live-' + Date.now(),
        type: 'text',
        direction: 'outgoing',
        text: text || '👍',
        imageDataUrl: '',
        displayTime: global.SMTelemetry.getNowHHMM()
      };
      conv.visibleMessages.push(outgoing);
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
          ? 'Đã gửi một ảnh'
          : msg.type === 'missed_call'
          ? msg.text || 'Cuộc gọi nhỡ'
          : msg.text;
      global.SMMain.showHeadsUp('messenger', conv.contactName, body, conv.avatarDataUrl, () => {
        openConversation(conv.id);
      });
    }
  }

  global.SMMessenger = {
    mount,
    setTyping,
    deliverMessage
  };
})(window);
