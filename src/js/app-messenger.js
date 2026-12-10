/**
 * Interactive Facebook Messenger Simulator (Matched to real One UI 8.0 screenshots)
 */
(function (global) {
  const AVATAR_PALETTES = [
    'linear-gradient(135deg, #0084ff, #00c6ff)',
    'linear-gradient(135deg, #8e2de2, #e94057)',
    'linear-gradient(135deg, #11998e, #38ef7d)',
    'linear-gradient(135deg, #f953c6, #b91d73)',
    'linear-gradient(135deg, #fc4a1a, #f7b733)',
    'linear-gradient(135deg, #396afc, #2948ff)'
  ];

  let rootEl = null;
  let sessionConvs = [];
  let activeConvId = null;
  let searchQuery = '';
  let typingConvIds = new Set();
  let onSessionChange = null;

  function notifyChange() {
    if (typeof onSessionChange === 'function') {
      onSessionChange(sessionConvs);
    }
  }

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

  function avatarHtml(conv, sizeClass, hasRing) {
    const initial = (conv.contactName || '?').trim().charAt(0).toUpperCase();
    const bg = colorFor(conv.contactName);
    const img = conv.avatarDataUrl
      ? `<img class="msg-avatar" src="${esc(conv.avatarDataUrl)}" alt="">`
      : `<div class="msg-avatar" style="background:${bg};">${esc(initial)}</div>`;
    const dot = conv.isOnline && !sizeClass ? `<span class="msg-online-dot"></span>` : '';
    return `<div class="msg-avatar-wrap ${sizeClass || ''} ${hasRing ? 'ring' : ''}">${img}${dot}</div>`;
  }

  function lastPreview(conv) {
    if (!conv.visibleMessages.length) return { text: 'Chưa có tin nhắn', time: '', isMissed: false };
    const last = conv.visibleMessages[conv.visibleMessages.length - 1];
    let text = last.text || '';
    const isMissed = last.type === 'missed_call';
    if (last.type === 'image') text = last.direction === 'outgoing' ? 'Bạn đã gửi một ảnh.' : 'Đã gửi 1 ảnh.';
    else if (isMissed) text = last.text || 'Cuộc gọi nhỡ';
    else if (last.direction === 'outgoing') text = `Bạn: ${text}`;
    return { text, time: (last.displayTime || '').split(',')[0], isMissed };
  }

  function renderChatList() {
    const filtered = sessionConvs.filter((c) =>
      c.contactName.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    const storiesHtml =
      `
      <div class="msg-story-item" data-lag-action="Đang tải ghi chú...">
        <span class="msg-note-pill">Đăng ghi chú...</span>
        <div class="msg-avatar-wrap">
          <div class="msg-avatar" style="background:linear-gradient(135deg,#2a2f3a,#424a59);">Tôi</div>
          <span class="msg-story-plus">+</span>
        </div>
        <span class="msg-story-name">Tạo tin</span>
      </div>` +
      sessionConvs
        .slice(0, 6)
        .map((c, idx) => {
          const note = idx === 0 ? '<span class="msg-note-pill">Đang bận...</span>' : '';
          return `
          <div class="msg-story-item" data-open-conv="${esc(c.id)}">
            ${note}
            ${avatarHtml(c, '', idx === 1 || idx === 3)}
            <span class="msg-story-name">${esc(c.contactName)}</span>
          </div>`;
        })
        .join('');

    const rowsHtml = filtered
      .map((c) => {
        const prev = lastPreview(c);
        const unreadClass = c.unreadCount > 0 ? 'unread' : '';
        const isTyping = typingConvIds.has(c.id);
        const previewHtml = isTyping
          ? '<span>Đang soạn tin...</span>'
          : prev.isMissed
          ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M19.59 7L12 14.59 6.41 9H11V7H3v8h2v-4.59l7 7 9-9L19.59 7z"/></svg><span class="msg-preview-text">${esc(prev.text)}</span>`
          : `<span class="msg-preview-text">${esc(prev.text)}</span>`;

        const rightAction = prev.isMissed
          ? `<div class="msg-callback-circle" data-lag-action="Đang gọi lại..."><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg></div>`
          : c.unreadCount > 0
          ? '<span class="msg-unread-dot"></span>'
          : '';

        return `
        <div class="msg-chat-row ${unreadClass}" data-open-conv="${esc(c.id)}">
          ${avatarHtml(c)}
          <div class="msg-chat-meta">
            <div class="msg-chat-top">
              <span class="msg-chat-name">${esc(c.contactName)}</span>
              <span class="msg-chat-time">${esc(prev.time)}</span>
            </div>
            <div class="msg-chat-preview ${prev.isMissed ? 'missed' : ''}">
              ${previewHtml}
            </div>
          </div>
          ${rightAction}
        </div>`;
      })
      .join('');

    rootEl.innerHTML = `
      <div class="msg-app">
        <div class="msg-header">
          <span class="msg-wordmark">messenger</span>
          <div class="msg-header-actions">
            <button type="button" class="msg-clean-btn" id="msg-theme-toggle" title="Đổi chế độ Sáng/Tối">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button type="button" class="msg-clean-btn" data-lag-action="Đang mở Facebook..." aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z"/></svg>
            </button>
          </div>
        </div>

        <div class="msg-search-wrap">
          <div class="msg-search-box">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="msg-search-input" class="msg-search-input" type="search" placeholder="Hỏi Meta AI hoặc tìm kiếm" value="${esc(searchQuery)}">
            <svg data-lag-action="Đang mở mã QR..." style="cursor:pointer;" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>
          </div>
        </div>

        <div class="msg-stories">${storiesHtml}</div>

        <div class="msg-chat-list">${rowsHtml || '<div style="text-align:center;padding:24px;color:var(--msg-sub);font-size:13px;">Không tìm thấy cuộc trò chuyện</div>'}</div>

        <button type="button" class="msg-meta-fab" data-lag-action="Đang kết nối Meta AI..." aria-label="Meta AI">
          <svg viewBox="0 0 24 24" width="26" height="26"><defs><linearGradient id="mai" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0084ff"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><circle cx="12" cy="12" r="8.5" fill="none" stroke="url(#mai)" stroke-width="4" stroke-dasharray="10 4"/></svg>
        </button>

        <div class="msg-tab-bar">
          <button type="button" class="msg-tab active" aria-label="Đoạn chat">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2C6.48 2 2 6.04 2 11.02c0 2.84 1.46 5.37 3.74 7.03V22l3.43-1.88c.9.25 1.85.38 2.83.38 5.52 0 10-4.04 10-9.02S17.52 2 12 2z"/></svg>
          </button>
          <button type="button" class="msg-tab" data-lag-action="Đang đồng bộ danh bạ..." aria-label="Danh bạ">
            <span class="msg-tab-dot"></span>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
          </button>
          <button type="button" class="msg-tab" data-lag-action="Đang tải thông báo..." aria-label="Thông báo">
            <span class="msg-tab-dot"></span>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
          </button>
          <button type="button" class="msg-tab" data-lag-action="Đang tải menu..." aria-label="Menu">
            <span class="msg-tab-dot"></span>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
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
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-lag-action]')) return;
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
              <div class="msg-missed-card">
                <div class="msg-missed-top">
                  <div class="msg-missed-icon">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.17-1.17a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.83.68a2 2 0 0 1 1.8 2V20a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.98.35 1.93.68 2.83a2 2 0 0 1-.45 2.11l-1.27 1.27"/><line x1="22" y1="2" x2="15" y2="9"/><polyline points="15 2 15 9 22 9"/></svg>
                  </div>
                  <div>
                    <div class="msg-missed-title">Đã nhỡ cuộc gọi thoại</div>
                    <div class="msg-missed-time">${esc(m.displayTime || '')}</div>
                  </div>
                </div>
                <button type="button" class="msg-missed-btn" data-lag-action="Đang thực hiện cuộc gọi...">Gọi lại</button>
              </div>
            </div>`;
        }

        if (m.type === 'image' && m.imageDataUrl) {
          return `
            ${timeDiv}
            <div class="msg-row ${dirClass}" style="${m.reaction ? 'margin-bottom:12px;' : ''}">
              ${smallAvatar}
              <div class="msg-bubble-wrap" data-react-msg="${esc(m.id)}">
                <div class="msg-img-bubble" data-lightbox="${esc(m.imageDataUrl)}">
                  <img src="${esc(m.imageDataUrl)}" alt="">
                </div>
                ${m.reaction ? `<span class="msg-reaction-pill">${esc(m.reaction)}</span>` : ''}
              </div>
            </div>`;
        }

        return `
          ${timeDiv}
          <div class="msg-row ${dirClass}" style="${m.reaction ? 'margin-bottom:12px;' : ''}">
            ${smallAvatar}
            <div class="msg-bubble-wrap" data-react-msg="${esc(m.id)}">
              <div class="msg-bubble">${esc(m.text)}</div>
              ${m.reaction ? `<span class="msg-reaction-pill">${esc(m.reaction)}</span>` : ''}
            </div>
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
            <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
          </button>
          <button type="button" class="msg-composer-btn" aria-label="Camera" data-lag-action="Đang mở máy ảnh...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>
          </button>
          <button type="button" id="msg-photo-btn" class="msg-composer-btn" aria-label="Ảnh">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </button>
          <input type="file" id="msg-photo-input" accept="image/*" class="hidden">
          <button type="button" class="msg-composer-btn" aria-label="Mic" data-lag-action="Đang kiểm tra micro...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>
          </button>
          <div class="msg-composer-pill">
            <input id="msg-composer-input" class="msg-composer-input" type="text" placeholder="Nhắn tin" autocomplete="off">
            <span data-lag-action="Đang tải sticker..." style="cursor:pointer;color:var(--msg-accent,#0084ff);font-size:17px;">☺</span>
          </div>
          <button type="submit" id="msg-send-btn" class="msg-composer-btn" aria-label="Gửi">
            <span style="font-size:19px;">👍</span>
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

    rootEl.querySelectorAll('[data-react-msg]').forEach((el) => {
      const msgId = el.getAttribute('data-react-msg');
      const targetMsg = conv.visibleMessages.find((x) => x.id === msgId);
      if (!targetMsg) return;

      const openPicker = () => {
        global.SMMain.openReactionPicker(
          el,
          ['❤️', '😆', '😮', '😢', '😡', '👍'],
          targetMsg.reaction || '',
          (chosen) => {
            targetMsg.reaction = chosen;
            notifyChange();
            renderThread(conv);
          }
        );
      };

      let holdTimer = null;
      el.addEventListener('touchstart', () => {
        holdTimer = setTimeout(openPicker, 380);
      }, { passive: true });
      ['touchend', 'touchcancel', 'touchmove'].forEach((ev) => {
        el.addEventListener(ev, () => clearTimeout(holdTimer), { passive: true });
      });
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openPicker();
      });
    });

    const form = document.getElementById('msg-composer-form');
    const input = document.getElementById('msg-composer-input');
    const sendBtn = document.getElementById('msg-send-btn');

    input.addEventListener('input', () => {
      const hasText = input.value.trim().length > 0;
      sendBtn.innerHTML = hasText
        ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
        : '<span style="font-size:19px;">👍</span>';
    });

    const photoBtn = document.getElementById('msg-photo-btn');
    const photoInput = document.getElementById('msg-photo-input');
    if (photoBtn && photoInput) {
      photoBtn.addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await global.SMMain.compressImageFile(file);
          conv.visibleMessages.push({
            id: 'live-img-' + Date.now(),
            type: 'image',
            direction: 'outgoing',
            text: '',
            imageDataUrl: dataUrl,
            displayTime: global.SMTelemetry.getNowHHMM()
          });
          notifyChange();
          renderThread(conv);
        } catch (err) {
          global.SMMain.showToast(err.message || 'Không thể gửi ảnh');
        }
      });
    }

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
      notifyChange();
      renderThread(conv);
    });
  }

  function openConversation(convId) {
    const conv = sessionConvs.find((c) => c.id === convId);
    if (!conv) return;
    conv.unreadCount = 0;
    activeConvId = convId;
    notifyChange();
    renderThread(conv);
  }

  function mount(container, scenario, restoredConvs, sessionChangeCb) {
    rootEl = container;
    activeConvId = null;
    searchQuery = '';
    typingConvIds.clear();
    onSessionChange = sessionChangeCb || null;
    if (Array.isArray(restoredConvs)) {
      sessionConvs = JSON.parse(JSON.stringify(restoredConvs));
    } else {
      sessionConvs = (scenario.conversations || []).map((c) =>
        Object.assign({}, c, {
          visibleMessages: (c.messages || []).filter((m) => !(Number(m.delaySeconds) > 0))
        })
      );
    }
    renderChatList();
    return sessionConvs;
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
      notifyChange();
      renderThread(conv);
    } else {
      conv.unreadCount = (conv.unreadCount || 0) + 1;
      notifyChange();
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
