/**
 * SuperMessage Bootstrap, Theme Controller, Screen Router & Notification Banner
 */
(function (global) {
  let headsUpTimer = null;
  let toastTimer = null;
  let globalSettings = null;

  function applyTheme(theme) {
    const appEl = document.getElementById('app');
    if (appEl) {
      appEl.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    }
  }

  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => {
      el.classList.toggle('active', el.id === screenId);
    });
    const sb = document.getElementById('status-bar');
    if (sb) {
      sb.classList.toggle('on-lock', screenId === 'screen-lock');
    }
  }

  function lockDevice() {
    global.SMScheduler.clearAll();
    hideHeadsUp();
    const pvBar = document.getElementById('preview-bar');
    if (pvBar) pvBar.classList.add('hidden');
    applyTheme(globalSettings ? globalSettings.defaultTheme : 'dark');
    global.SMLockScreen.reset();
    showScreen('screen-lock');
  }

  function launchScenario(scenario, isPreview) {
    const theme =
      scenario.themeMode && scenario.themeMode !== 'system'
        ? scenario.themeMode
        : globalSettings.defaultTheme;
    applyTheme(theme);

    const pvBar = document.getElementById('preview-bar');
    if (pvBar) pvBar.classList.toggle('hidden', !isPreview);

    const msgRoot = document.getElementById('messenger-root');
    const zaloRoot = document.getElementById('zalo-root');
    const isZalo = scenario.app === 'zalo';

    msgRoot.classList.toggle('hidden', isZalo);
    zaloRoot.classList.toggle('hidden', !isZalo);

    const controller = isZalo ? global.SMZalo : global.SMMessenger;
    controller.mount(isZalo ? zaloRoot : msgRoot, scenario);
    showScreen('screen-app');

    global.SMScheduler.scheduleScenario(scenario, {
      onTyping: (convId, isTyping) => controller.setTyping(convId, isTyping),
      onDeliver: (convId, msg) => {
        global.SMAudio.notify(scenario.app);
        controller.deliverMessage(convId, msg);
      }
    });
  }

  function previewScenario(scenario, onConfirmSave, onClosePreview) {
    const pvSave = document.getElementById('pv-save-btn');
    const pvReplay = document.getElementById('pv-replay-btn');
    const pvExit = document.getElementById('pv-exit-btn');

    if (pvSave) {
      pvSave.classList.toggle('hidden', typeof onConfirmSave !== 'function');
      pvSave.onclick = async () => {
        global.SMScheduler.clearAll();
        hideHeadsUp();
        if (typeof onConfirmSave === 'function') {
          await onConfirmSave();
        }
      };
    }

    if (pvReplay) {
      pvReplay.onclick = () => {
        hideHeadsUp();
        launchScenario(scenario, true);
        showToast('Đang chạy lại kịch bản xem trước...');
      };
    }

    if (pvExit) {
      pvExit.onclick = () => {
        global.SMScheduler.clearAll();
        hideHeadsUp();
        const pvBar = document.getElementById('preview-bar');
        if (pvBar) pvBar.classList.add('hidden');
        applyTheme(globalSettings ? globalSettings.defaultTheme : 'dark');
        showScreen('screen-setup');
        if (typeof onClosePreview === 'function') onClosePreview();
      };
    }

    launchScenario(scenario, true);
  }

  async function openSetup() {
    global.SMScheduler.clearAll();
    hideHeadsUp();
    applyTheme(globalSettings ? globalSettings.defaultTheme : 'dark');
    showScreen('screen-setup');
    await global.SMSetup.mount(document.getElementById('setup-root'), async () => {
      globalSettings = await global.SMStorage.getSettings();
      lockDevice();
    });
  }

  function showHeadsUp(app, title, body, avatarUrl, onClick) {
    const banner = document.getElementById('heads-up-banner');
    const badge = document.getElementById('hu-app-badge');
    const avatar = document.getElementById('hu-avatar');
    const titleEl = document.getElementById('hu-title');
    const bodyEl = document.getElementById('hu-body');
    if (!banner) return;

    badge.textContent = app === 'zalo' ? 'Z' : 'M';
    badge.style.background = app === 'zalo' ? '#0068ff' : '#0084ff';
    if (avatarUrl) {
      avatar.src = avatarUrl;
      avatar.classList.remove('hidden');
    } else {
      avatar.removeAttribute('src');
      avatar.classList.add('hidden');
    }
    titleEl.textContent = title;
    bodyEl.textContent = body;

    banner.onclick = () => {
      hideHeadsUp();
      if (typeof onClick === 'function') onClick();
    };

    banner.classList.remove('hidden');
    clearTimeout(headsUpTimer);
    headsUpTimer = setTimeout(hideHeadsUp, 4200);
  }

  function hideHeadsUp() {
    const banner = document.getElementById('heads-up-banner');
    if (banner) banner.classList.add('hidden');
  }

  const LAG_MESSAGES = [
    'Kết nối mạng không ổn định. Vui lòng kiểm tra lại Wi-Fi hoặc dữ liệu di động.',
    'Không thể kết nối đến máy chủ. Hệ thống đang bận, vui lòng thử lại sau.',
    'Mạng yếu hoặc quá thời gian chờ phản hồi từ máy chủ.',
    'Tạm thời không thể tải dữ liệu. Vui lòng thử lại sau ít phút.'
  ];
  let lagTimer = null;
  let lastLagLabel = 'Đang kết nối...';

  function simulateNetworkLag(loadingText) {
    const overlay = document.getElementById('lag-overlay');
    const loadBox = document.getElementById('lag-loading-box');
    const errBox = document.getElementById('lag-error-box');
    const loadTextEl = document.getElementById('lag-loading-text');
    const errTextEl = document.getElementById('lag-error-text');
    if (!overlay || !loadBox || !errBox) return;

    lastLagLabel = loadingText || 'Đang kết nối...';
    loadTextEl.textContent = lastLagLabel;
    loadBox.classList.remove('hidden');
    errBox.classList.add('hidden');
    overlay.classList.remove('hidden');

    clearTimeout(lagTimer);
    const delay = 1100 + Math.floor(Math.random() * 800);
    lagTimer = setTimeout(() => {
      loadBox.classList.add('hidden');
      errTextEl.textContent = LAG_MESSAGES[Math.floor(Math.random() * LAG_MESSAGES.length)];
      errBox.classList.remove('hidden');
    }, delay);
  }

  function hideLagOverlay() {
    clearTimeout(lagTimer);
    const overlay = document.getElementById('lag-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function installReloadGuard() {
    let startY = 0;
    document.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches && e.touches.length === 1) {
          startY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'touchmove',
      (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const deltaY = e.touches[0].clientY - startY;
        if (deltaY <= 0) return;

        // Walk up to find a scrollable ancestor
        let el = e.target;
        let canScrollUp = false;
        while (el && el !== document.body) {
          if (el.scrollHeight > el.clientHeight && el.scrollTop > 0) {
            canScrollUp = true;
            break;
          }
          el = el.parentElement;
        }
        if (!canScrollUp) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    document.addEventListener('keydown', (e) => {
      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r')) {
        e.preventDefault();
      }
    });
  }

  function openLightbox(src) {
    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    if (lb && img && src) {
      img.src = src;
      lb.classList.remove('hidden');
    }
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
  }

  async function bootstrap() {
    await global.SMDefaults.ensureSeeded();
    globalSettings = await global.SMStorage.getSettings();

    applyTheme(globalSettings.defaultTheme || 'dark');
    global.SMAudio.setPreferences(globalSettings.soundEnabled, globalSettings.vibrationEnabled);
    global.SMTelemetry.init(globalSettings.fallbackBattery, () => {
      const lockScreen = document.getElementById('screen-lock');
      if (lockScreen && !lockScreen.classList.contains('active')) {
        lockDevice();
      }
    });

    global.SMLockScreen.init({
      onUnlockScenario: launchScenario,
      onOpenSetup: openSetup
    });

    const lbClose = document.getElementById('lightbox-close');
    const lb = document.getElementById('lightbox');
    if (lbClose && lb) {
      lbClose.addEventListener('click', () => lb.classList.add('hidden'));
      lb.addEventListener('click', (e) => {
        if (e.target === lb) lb.classList.add('hidden');
      });
    }

    const lagRetry = document.getElementById('lag-retry-btn');
    const lagClose = document.getElementById('lag-close-btn');
    if (lagRetry) lagRetry.addEventListener('click', () => simulateNetworkLag(lastLagLabel));
    if (lagClose) lagClose.addEventListener('click', hideLagOverlay);

    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-lag-action]');
      if (target) {
        simulateNetworkLag(target.getAttribute('data-lag-action') || 'Đang tải...');
      }
    });

    installReloadGuard();
    lockDevice();
  }

  global.SMMain = {
    applyTheme,
    showHeadsUp,
    openLightbox,
    showToast,
    lockDevice,
    simulateNetworkLag,
    previewScenario
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
