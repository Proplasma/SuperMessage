/**
 * Interactive Zalo Android Simulator (Matched to real One UI 8.0 screenshots)
 */
(function (global) {
  const AVATAR_PALETTES = [
    'linear-gradient(135deg, #0068ff, #00a8ff)',
    'linear-gradient(135deg, #059669, #34d399)',
    'linear-gradient(135deg, #e11d48, #fb7185)',
    'linear-gradient(135deg, #7c3aed, #a78bfa)',
    'linear-gradient(135deg, #ea580c, #fb923c)',
    'linear-gradient(135deg, #0284c7, #38bdf8)'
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
    if (!conv.visibleMessages.length) return { text: 'Chưa có tin nhắn', time: '', isMissed: false };
    const last = conv.visibleMessages[conv.visibleMessages.length - 1];
    let text = last.text || '';
    const isMissed = last.type === 'missed_call';
    if (last.type === 'image') text = last.direction === 'outgoing' ? 'Bạn: [Hình ảnh]' : '[Hình ảnh]';
    else if (isMissed) text = last.text || 'Cuộc gọi thoại nhỡ';
    else if (last.direction === 'outgoing') text = `Bạn: ${text}`;
    return { text, time: (last.displayTime || '').split(' ')[0], isMissed };
  }

  function renderChatList() {
    const filtered = sessionConvs.filter((c) =>
      c.contactName.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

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
              <span class="zalo-chat-preview ${prev.isMissed ? 'missed' : ''}">${isTyping ? 'Đang soạn tin...' : prev.isMissed ? `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.17-1.17a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.83.68a2 2 0 0 1 1.8 2V20a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.98.35 1.93.68 2.83a2 2 0 0 1-.45 2.11l-1.27 1.27"/><line x1="22" y1="2" x2="15" y2="9"/></svg> ${esc(prev.text)}` : esc(prev.text)}</span>
              ${c.unreadCount > 0 ? '<span class="zalo-unread-dot"></span>' : ''}
            </div>
          </div>
        </div>`;
      })
      .join('');

    rootEl.innerHTML = `
      <div class="zalo-app">
        <div class="zalo-header">
          <div class="zalo-search-box">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="zalo-search-input" class="zalo-search-input" type="search" placeholder="Tìm kiếm" value="${esc(searchQuery)}">
          </div>
          <button type="button" class="zalo-header-btn" aria-label="Quét QR" data-lag-action="Đang mở máy quét QR...">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="4" height="4"/><rect x="13" y="7" width="4" height="4"/><rect x="7" y="13" width="4" height="4"/><path d="M13 13h4v4h-4z"/></svg>
          </button>
          <button type="button" class="zalo-header-btn" id="zalo-theme-toggle" title="Đổi Sáng/Tối">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>

        <div class="zalo-chat-list">${rowsHtml || '<div style="text-align:center;padding:24px;color:var(--zalo-sub);font-size:13px;">Không có kết quả</div>'}</div>

        <div class="zalo-tab-bar">
          <button type="button" class="zalo-tab active">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M12 2C6.48 2 2 5.92 2 10.75c0 2.75 1.45 5.2 3.74 6.81L4.5 21.5l4.15-2.06c1.05.3 2.18.46 3.35.46 5.52 0 10-3.92 10-8.75S17.52 2 12 2z"/></svg>
            <span>Tin nhắn</span>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang đồng bộ danh bạ..." aria-label="Danh bạ">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 16.5c0-1.8 1.8-3 4-3s4 1.2 4 3"/></svg>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang tải Khám phá..." aria-label="Khám phá">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="14" width="5.5" height="5.5" rx="1" transform="rotate(45 16.75 16.75)"/></svg>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang tải Nhật ký..." aria-label="Nhật ký">
            <span class="zalo-tab-n-badge">N</span>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="14" height="16" rx="2"/><line x1="7" y1="9" x2="13" y2="9"/><line x1="7" y1="13" x2="11" y2="13"/><circle cx="17.5" cy="17.5" r="3.5" fill="var(--zalo-bg)"/></svg>
          </button>
          <button type="button" class="zalo-tab" data-lag-action="Đang tải thông tin cá nhân..." aria-label="Cá nhân">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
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
        const next = idx < conv.visibleMessages.length - 1 ? conv.visibleMessages[idx + 1] : null;
        const isLastInGroup = !next || next.direction !== m.direction;

        const prevDay = prev && prev.displayTime ? prev.displayTime.split(' ')[0] : '';
        const curDay = m.displayTime ? m.displayTime.split(' ')[0] : '';
        const datePill =
          idx === 0 || (curDay && prevDay && curDay !== prevDay && /^(T[2-7]|Hôm)/.test(curDay))
            ? `<div class="zalo-date-pill">${esc(m.displayTime)}</div>`
            : '';

        const smallAvatar =
          m.direction === 'incoming'
            ? isFirstInGroup
              ? avatarHtml(conv, 'xs')
              : '<div style="width:30px;flex-shrink:0;"></div>'
            : '';

        if (m.type === 'missed_call') {
          return `
            ${datePill}
            <div class="zalo-row ${dirClass}">
              ${smallAvatar}
              <div class="zalo-missed-card" data-lag-action="Đang thực hiện cuộc gọi...">
                <div class="zalo-missed-top">
                  <div class="zalo-missed-icon">
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.17-1.17a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.83.68a2 2 0 0 1 1.8 2V20a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.98.35 1.93.68 2.83a2 2 0 0 1-.45 2.11l-1.27 1.27"/><line x1="22" y1="2" x2="15" y2="9"/><polyline points="15 2 15 9 22 9"/></svg>
                  </div>
                  <div>
                    <div style="font-size:14px;font-weight:600;">${esc(m.text || 'Cuộc gọi thoại nhỡ')}</div>
                    <div style="font-size:11.5px;color:var(--zalo-sub);">${esc(m.displayTime || '')}</div>
                  </div>
                </div>
                <div class="zalo-missed-footer">Gọi lại</div>
              </div>
            </div>`;
        }

        if (m.type === 'image' && m.imageDataUrl) {
          return `
            ${datePill}
            <div class="zalo-row ${dirClass}" style="margin-bottom:${m.reaction ? '14px' : '4px'};">
              ${smallAvatar}
              <div class="zalo-bubble-wrap" data-react-msg="${esc(m.id)}">
                <div class="zalo-img-bubble" data-lightbox="${esc(m.imageDataUrl)}">
                  <img src="${esc(m.imageDataUrl)}" alt="">
                </div>
                ${m.reaction ? `<span class="zalo-heart-react" data-quick-react="${esc(m.id)}" style="color:inherit;font-size:12px;">${esc(m.reaction)}</span>` : ''}
              </div>
            </div>`;
        }

        const timeOnly = (m.displayTime || '').split(' ').pop();
        return `
          ${datePill}
          <div class="zalo-row ${dirClass}" style="margin-bottom:${isLastInGroup || m.reaction ? '12px' : '2px'};">
            ${smallAvatar}
            <div class="zalo-bubble-wrap" data-react-msg="${esc(m.id)}">
              <div class="zalo-bubble">
                ${esc(m.text)}
                ${isLastInGroup && timeOnly ? `<span class="zalo-bubble-time">${esc(timeOnly)}</span>` : ''}
              </div>
              ${
                m.reaction
                  ? `<span class="zalo-heart-react" data-quick-react="${esc(m.id)}" style="color:inherit;font-size:12px;cursor:pointer;">${esc(m.reaction)}</span>`
                  : isLastInGroup
                  ? `<span class="zalo-heart-react" data-quick-react="${esc(m.id)}" style="cursor:pointer;">♡</span>`
                  : ''
              }
            </div>
          </div>`;
      })
      .join('');

    const typingHtml = isTyping
      ? `<div class="zalo-row incoming">${avatarHtml(conv, 'xs')}<div class="zalo-bubble" style="font-style:italic;color:var(--zalo-sub);">Đang soạn tin...</div></div>`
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
          ${typingHtml}
        </div>

        <form class="zalo-composer" id="zalo-composer-form">
          <button type="button" class="zalo-composer-icon" aria-label="Sticker" data-lag-action="Đang tải bộ nhãn dán...">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/></svg>
          </button>
          <input id="zalo-composer-input" class="zalo-composer-input" type="text" placeholder="Tin nhắn" autocomplete="off">
          <button type="button" class="zalo-composer-icon" aria-label="Thêm" data-lag-action="Đang tải tiện ích...">•••</button>
          <button type="button" class="zalo-composer-icon" aria-label="Micro" data-lag-action="Đang kiểm tra micro...">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
          </button>
          <button type="submit" id="zalo-send-btn" class="zalo-send-btn" aria-label="Ảnh / Gửi">
            <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="#f59e0b" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5" fill="#f59e0b"/><path d="M21 15l-5-5L5 21"/></svg>
          </button>
          <input type="file" id="zalo-photo-input" accept="image/*" class="hidden">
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

    rootEl.querySelectorAll('[data-react-msg]').forEach((el) => {
      const msgId = el.getAttribute('data-react-msg');
      const targetMsg = conv.visibleMessages.find((x) => x.id === msgId);
      if (!targetMsg) return;

      const openPicker = () => {
        global.SMMain.openReactionPicker(
          el,
          ['❤️', '👍', '😆', '😮', '😭', '😡'],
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

      const quickBtn = el.querySelector('[data-quick-react]');
      if (quickBtn) {
        quickBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openPicker();
        });
      }
    });

    const form = document.getElementById('zalo-composer-form');
    const input = document.getElementById('zalo-composer-input');
    const sendBtn = document.getElementById('zalo-send-btn');

    input.addEventListener('input', () => {
      if (input.value.trim().length > 0) {
        sendBtn.textContent = 'GỬI';
      } else {
        sendBtn.innerHTML = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="#f59e0b" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5" fill="#f59e0b"/><path d="M21 15l-5-5L5 21"/></svg>';
      }
    });

    const photoInput = document.getElementById('zalo-photo-input');
    if (photoInput) {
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
      if (!text) {
        if (photoInput) photoInput.click();
        return;
      }
      conv.visibleMessages.push({
        id: 'live-' + Date.now(),
        type: 'text',
        direction: 'outgoing',
        text,
        imageDataUrl: '',
        displayTime: global.SMTelemetry.getNowHHMM()
      });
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
