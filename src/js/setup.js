/**
 * Hidden Scenario Setup Menu (3693690)
 * Full CRUD for Scenarios, Conversations, Messages, Image Uploads, Settings, and JSON Export/Import.
 */
(function (global) {
  let rootEl = null;
  let onExitCallback = null;
  let scenarios = [];
  let settings = {};
  let editingScenario = null;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không thể đọc file ảnh'));
      reader.readAsDataURL(file);
    });
  }

  async function refreshData() {
    [scenarios, settings] = await Promise.all([
      global.SMStorage.getAllScenarios(),
      global.SMStorage.getSettings()
    ]);
  }

  function renderMainList() {
    const itemsHtml = scenarios
      .map(
        (s) => `
      <div class="setup-scenario-item">
        <div style="min-width:0;">
          <div style="font-weight:700;font-size:14.5px;margin-bottom:3px;">${esc(s.name)}</div>
          <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-secondary);">
            <span class="setup-pill ${s.app === 'zalo' ? 'zalo' : ''}">${s.app === 'zalo' ? 'Zalo' : 'Messenger'}</span>
            <span>PIN: <strong>${esc(s.pin)}</strong></span>
            <span>· ${(s.conversations || []).length} chat</span>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button type="button" class="setup-btn secondary sm" data-edit-id="${esc(s.id)}">Sửa</button>
          <button type="button" class="setup-btn danger sm" data-del-id="${esc(s.id)}">Xoá</button>
        </div>
      </div>`
      )
      .join('');

    rootEl.innerHTML = `
      <div class="setup-header">
        <span class="setup-title">Cài đặt Kịch bản (3693690)</span>
        <button type="button" class="setup-btn secondary sm" id="setup-exit-btn">Khoá máy</button>
      </div>
      <div class="setup-body">
        <div class="setup-card">
          <div class="setup-row">
            <span class="setup-card-title">Danh sách kịch bản</span>
            <button type="button" class="setup-btn sm" id="setup-new-btn">+ Thêm mới</button>
          </div>
          ${itemsHtml || '<div style="font-size:13px;color:var(--text-muted);">Chưa có kịch bản nào.</div>'}
        </div>

        <div class="setup-card">
          <span class="setup-card-title">Giao diện & Thiết bị</span>
          <div class="setup-row">
            <span style="font-size:14px;">Chế độ hiển thị mặc định</span>
            <select id="set-theme" class="setup-select" style="width:auto;">
              <option value="dark" ${settings.defaultTheme === 'dark' ? 'selected' : ''}>Tối (Dark Mode)</option>
              <option value="light" ${settings.defaultTheme === 'light' ? 'selected' : ''}>Sáng (Light Mode)</option>
            </select>
          </div>
          <div class="setup-row">
            <span style="font-size:14px;">Pin dự phòng (%)</span>
            <input id="set-battery" class="setup-input" type="number" min="1" max="100" value="${Number(settings.fallbackBattery) || 78}" style="width:82px;">
          </div>
          <div class="setup-row">
            <label style="font-size:14px;display:flex;align-items:center;gap:8px;">
              <input id="set-sound" type="checkbox" ${settings.soundEnabled ? 'checked' : ''}> Âm thanh thông báo
            </label>
            <label style="font-size:14px;display:flex;align-items:center;gap:8px;">
              <input id="set-vibrate" type="checkbox" ${settings.vibrationEnabled ? 'checked' : ''}> Rung
            </label>
          </div>
        </div>

        <div class="setup-card">
          <span class="setup-card-title">Sao lưu & Khôi phục (JSON)</span>
          <div class="setup-row">
            <button type="button" class="setup-btn secondary" id="setup-export-btn" style="flex:1;">Xuất JSON</button>
            <button type="button" class="setup-btn secondary" id="setup-import-btn" style="flex:1;">Nhập JSON</button>
            <input type="file" id="setup-import-file" accept=".json,application/json" class="hidden">
          </div>
        </div>
      </div>
    `;

    document.getElementById('setup-exit-btn').addEventListener('click', () => {
      if (typeof onExitCallback === 'function') onExitCallback();
    });

    document.getElementById('setup-new-btn').addEventListener('click', () => {
      const filler = global.SMDefaults.generateFillerHistory(6);
      const bgConvs = global.SMDefaults.generateBackgroundConversations('messenger', 8);
      editingScenario = {
        id: 'sc-' + Date.now(),
        name: 'Kịch bản mới',
        pin: '',
        app: 'messenger',
        themeMode: 'system',
        conversations: [
          {
            id: 'conv-' + Date.now(),
            contactName: 'Người gửi chính',
            avatarDataUrl: '',
            isOnline: true,
            statusText: 'Đang hoạt động',
            unreadCount: 1,
            chatColorTheme: 'default',
            messages: filler.concat([
              {
                id: 'msg-' + Date.now(),
                type: 'text',
                direction: 'incoming',
                text: 'Alo về gấp nhé!',
                imageDataUrl: '',
                displayTime: 'auto',
                delaySeconds: 3
              }
            ])
          }
        ].concat(bgConvs)
      };
      renderEditor();
    });

    rootEl.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = scenarios.find((s) => s.id === btn.getAttribute('data-edit-id'));
        if (found) {
          editingScenario = JSON.parse(JSON.stringify(found));
          renderEditor();
        }
      });
    });

    rootEl.querySelectorAll('[data-del-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await global.SMStorage.deleteScenario(btn.getAttribute('data-del-id'));
        await refreshData();
        renderMainList();
        global.SMMain.showToast('Đã xoá kịch bản');
      });
    });

    const savePrefs = async () => {
      settings.defaultTheme = document.getElementById('set-theme').value;
      settings.fallbackBattery = Math.max(1, Math.min(100, Number(document.getElementById('set-battery').value) || 78));
      settings.soundEnabled = document.getElementById('set-sound').checked;
      settings.vibrationEnabled = document.getElementById('set-vibrate').checked;
      await global.SMStorage.saveSettings(settings);
      global.SMMain.applyTheme(settings.defaultTheme);
      global.SMTelemetry.setFallbackBattery(settings.fallbackBattery);
      global.SMAudio.setPreferences(settings.soundEnabled, settings.vibrationEnabled);
      global.SMMain.showToast('Đã lưu cài đặt');
    };

    document.getElementById('set-theme').addEventListener('change', savePrefs);
    document.getElementById('set-battery').addEventListener('change', savePrefs);
    document.getElementById('set-sound').addEventListener('change', savePrefs);
    document.getElementById('set-vibrate').addEventListener('change', savePrefs);

    document.getElementById('setup-export-btn').addEventListener('click', async () => {
      const bundle = await global.SMStorage.exportAll();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `supermessage-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      global.SMMain.showToast('Đã xuất file JSON');
    });

    const importFile = document.getElementById('setup-import-file');
    document.getElementById('setup-import-btn').addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        await global.SMStorage.importBundle(parsed);
        await refreshData();
        global.SMMain.applyTheme(settings.defaultTheme);
        renderMainList();
        global.SMMain.showToast('Nhập JSON thành công!');
      } catch (err) {
        global.SMMain.showToast(err.message || 'Lỗi đọc file JSON');
      }
      importFile.value = '';
    });
  }

  function renderEditor() {
    const sc = editingScenario;
    const convsHtml = (sc.conversations || [])
      .map(
        (c, ci) => `
      <div class="setup-card">
        <div class="setup-row">
          <span class="setup-card-title">Cuộc trò chuyện #${ci + 1}</span>
          <button type="button" class="setup-btn danger sm" data-del-conv="${ci}">Xoá chat</button>
        </div>
        <div class="setup-field">
          <label class="setup-label">Tên người gửi</label>
          <input class="setup-input" data-conv-field="contactName" data-ci="${ci}" value="${esc(c.contactName)}">
        </div>
        <div class="setup-row">
          <div class="setup-field" style="flex:1;">
            <label class="setup-label">Màu chủ đề chat</label>
            <select class="setup-select" data-conv-field="chatColorTheme" data-ci="${ci}">
              <option value="default" ${c.chatColorTheme === 'default' ? 'selected' : ''}>Mặc định</option>
              <option value="berry" ${c.chatColorTheme === 'berry' ? 'selected' : ''}>Tím Berry</option>
              <option value="emerald" ${c.chatColorTheme === 'emerald' ? 'selected' : ''}>Xanh Ngọc</option>
              <option value="sunset" ${c.chatColorTheme === 'sunset' ? 'selected' : ''}>Hoàng Hôn</option>
              <option value="ocean" ${c.chatColorTheme === 'ocean' ? 'selected' : ''}>Đại Dương</option>
              <option value="rose" ${c.chatColorTheme === 'rose' ? 'selected' : ''}>Hoa Hồng</option>
            </select>
          </div>
          <div class="setup-field" style="flex:1;">
            <label class="setup-label">Avatar (tuỳ chọn)</label>
            <input type="file" accept="image/*" class="setup-input" data-conv-avatar="${ci}" style="padding:6px;font-size:12px;">
          </div>
        </div>

        <div class="setup-row" style="margin-top:4px;">
          <span class="setup-label">Tin nhắn / Cuộc gọi nhỡ</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="setup-btn secondary sm" data-gen-history="${ci}">+ Gen lịch sử cũ</button>
            <button type="button" class="setup-btn secondary sm" data-add-msg="${ci}">+ Thêm tin</button>
          </div>
        </div>

        ${(c.messages || [])
          .map(
            (m, mi) => `
          <div class="setup-msg-item">
            <div class="setup-row">
              <select class="setup-select" data-msg-field="type" data-ci="${ci}" data-mi="${mi}" style="flex:1;">
                <option value="text" ${m.type === 'text' ? 'selected' : ''}>Tin nhắn chữ</option>
                <option value="image" ${m.type === 'image' ? 'selected' : ''}>Hình ảnh</option>
                <option value="missed_call" ${m.type === 'missed_call' ? 'selected' : ''}>Cuộc gọi nhỡ</option>
              </select>
              <select class="setup-select" data-msg-field="direction" data-ci="${ci}" data-mi="${mi}" style="flex:1;">
                <option value="incoming" ${m.direction === 'incoming' ? 'selected' : ''}>Người khác gửi</option>
                <option value="outgoing" ${m.direction === 'outgoing' ? 'selected' : ''}>Mình gửi</option>
              </select>
              <button type="button" class="setup-btn danger sm" data-del-msg="${ci}:${mi}">✕</button>
            </div>
            <input class="setup-input" placeholder="Nội dung tin nhắn" data-msg-field="text" data-ci="${ci}" data-mi="${mi}" value="${esc(m.text)}">
            ${
              m.type === 'image'
                ? `<input type="file" accept="image/*" class="setup-input" data-msg-img="${ci}:${mi}" style="padding:6px;font-size:12px;">`
                : ''
            }
            <div class="setup-row">
              <div class="setup-field" style="flex:1;">
                <label class="setup-label">Giờ hiển thị (hoặc auto)</label>
                <input class="setup-input" data-msg-field="displayTime" data-ci="${ci}" data-mi="${mi}" value="${esc(m.displayTime || 'auto')}">
              </div>
              <div class="setup-field" style="flex:1;">
                <label class="setup-label">Độ trễ đến (giây)</label>
                <input class="setup-input" type="number" min="0" max="600" data-msg-field="delaySeconds" data-ci="${ci}" data-mi="${mi}" value="${Number(m.delaySeconds) || 0}">
              </div>
            </div>
          </div>`
          )
          .join('')}
      </div>`
      )
      .join('');

    rootEl.innerHTML = `
      <div class="setup-header">
        <button type="button" class="setup-btn secondary sm" id="ed-cancel">← Quay lại</button>
        <span class="setup-title">Chỉnh sửa kịch bản</span>
        <button type="button" class="setup-btn sm" id="ed-save">Lưu</button>
      </div>
      <div class="setup-body">
        <div class="setup-card">
          <div class="setup-field">
            <label class="setup-label">Tên kịch bản</label>
            <input id="ed-name" class="setup-input" value="${esc(sc.name)}">
          </div>
          <div class="setup-row">
            <div class="setup-field" style="flex:1;">
              <label class="setup-label">Mã PIN mở khoá (4-8 số)</label>
              <input id="ed-pin" class="setup-input" type="tel" maxlength="8" value="${esc(sc.pin)}">
            </div>
            <div class="setup-field" style="flex:1;">
              <label class="setup-label">Ứng dụng</label>
              <select id="ed-app" class="setup-select">
                <option value="messenger" ${sc.app === 'messenger' ? 'selected' : ''}>Messenger</option>
                <option value="zalo" ${sc.app === 'zalo' ? 'selected' : ''}>Zalo</option>
              </select>
            </div>
          </div>
          <div class="setup-field">
            <label class="setup-label">Chế độ Sáng/Tối riêng cho kịch bản</label>
            <select id="ed-theme" class="setup-select">
              <option value="system" ${sc.themeMode === 'system' ? 'selected' : ''}>Theo cài đặt chung</option>
              <option value="dark" ${sc.themeMode === 'dark' ? 'selected' : ''}>Luôn Tối (Dark)</option>
              <option value="light" ${sc.themeMode === 'light' ? 'selected' : ''}>Luôn Sáng (Light)</option>
            </select>
          </div>
        </div>

        ${convsHtml}

        <div class="setup-row">
          <button type="button" class="setup-btn secondary" id="ed-add-conv" style="flex:1;">+ Thêm chat chính</button>
          <button type="button" class="setup-btn secondary" id="ed-gen-bg" style="flex:1;">+ Gen 5 chat nền</button>
        </div>
      </div>
    `;

    document.getElementById('ed-cancel').addEventListener('click', renderMainList);

    document.getElementById('ed-name').addEventListener('input', (e) => { sc.name = e.target.value; });
    document.getElementById('ed-pin').addEventListener('input', (e) => { sc.pin = e.target.value.replace(/\D/g, ''); });
    document.getElementById('ed-app').addEventListener('change', (e) => { sc.app = e.target.value; });
    document.getElementById('ed-theme').addEventListener('change', (e) => { sc.themeMode = e.target.value; });

    rootEl.querySelectorAll('[data-conv-field]').forEach((el) => {
      el.addEventListener('input', () => {
        const ci = Number(el.getAttribute('data-ci'));
        sc.conversations[ci][el.getAttribute('data-conv-field')] = el.value;
      });
    });

    rootEl.querySelectorAll('[data-conv-avatar]').forEach((el) => {
      el.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const ci = Number(el.getAttribute('data-conv-avatar'));
        sc.conversations[ci].avatarDataUrl = await readFileAsDataUrl(file);
        global.SMMain.showToast('Đã tải ảnh đại diện');
      });
    });

    rootEl.querySelectorAll('[data-msg-field]').forEach((el) => {
      const handler = () => {
        const ci = Number(el.getAttribute('data-ci'));
        const mi = Number(el.getAttribute('data-mi'));
        const field = el.getAttribute('data-msg-field');
        sc.conversations[ci].messages[mi][field] =
          field === 'delaySeconds' ? Math.max(0, Number(el.value) || 0) : el.value;
        if (field === 'type') renderEditor();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    rootEl.querySelectorAll('[data-msg-img]').forEach((el) => {
      el.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const [ci, mi] = el.getAttribute('data-msg-img').split(':').map(Number);
        sc.conversations[ci].messages[mi].imageDataUrl = await readFileAsDataUrl(file);
        global.SMMain.showToast('Đã đính kèm ảnh');
      });
    });

    rootEl.querySelectorAll('[data-del-conv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sc.conversations.splice(Number(btn.getAttribute('data-del-conv')), 1);
        renderEditor();
      });
    });

    rootEl.querySelectorAll('[data-gen-history]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ci = Number(btn.getAttribute('data-gen-history'));
        const extra = global.SMDefaults.generateFillerHistory(6);
        sc.conversations[ci].messages = extra.concat(sc.conversations[ci].messages || []);
        renderEditor();
        global.SMMain.showToast('Đã tự tạo thêm 6 tin nhắn cũ');
      });
    });

    rootEl.querySelectorAll('[data-add-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ci = Number(btn.getAttribute('data-add-msg'));
        sc.conversations[ci].messages.push({
          id: 'msg-' + Date.now(),
          type: 'text',
          direction: 'incoming',
          text: '',
          imageDataUrl: '',
          displayTime: 'auto',
          delaySeconds: 0
        });
        renderEditor();
      });
    });

    rootEl.querySelectorAll('[data-del-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [ci, mi] = btn.getAttribute('data-del-msg').split(':').map(Number);
        sc.conversations[ci].messages.splice(mi, 1);
        renderEditor();
      });
    });

    document.getElementById('ed-add-conv').addEventListener('click', () => {
      sc.conversations.unshift({
        id: 'conv-' + Date.now(),
        contactName: 'Liên hệ mới',
        avatarDataUrl: '',
        isOnline: true,
        statusText: 'Đang hoạt động',
        unreadCount: 0,
        chatColorTheme: 'default',
        messages: []
      });
      renderEditor();
    });

    document.getElementById('ed-gen-bg').addEventListener('click', () => {
      const extra = global.SMDefaults.generateBackgroundConversations(sc.app, 5);
      sc.conversations = sc.conversations.concat(extra);
      renderEditor();
      global.SMMain.showToast('Đã tự tạo thêm 5 cuộc trò chuyện nền');
    });

    document.getElementById('ed-save').addEventListener('click', async () => {
      if (!sc.name.trim()) {
        global.SMMain.showToast('Vui lòng nhập tên kịch bản');
        return;
      }
      if (!/^[0-9]{4,8}$/.test(sc.pin) || sc.pin === '3693690') {
        global.SMMain.showToast('Mã PIN phải gồm 4-8 chữ số và khác 3693690');
        return;
      }
      const dup = scenarios.find((x) => x.pin === sc.pin && x.id !== sc.id);
      if (dup) {
        global.SMMain.showToast(`PIN "${sc.pin}" đã được dùng bởi "${dup.name}"`);
        return;
      }
      await global.SMStorage.saveScenario(sc);
      await refreshData();
      renderMainList();
      global.SMMain.showToast('Đã lưu kịch bản!');
    });
  }

  async function mount(container, onExit) {
    rootEl = container;
    onExitCallback = onExit;
    await refreshData();
    renderMainList();
  }

  global.SMSetup = {
    mount
  };
})(window);
