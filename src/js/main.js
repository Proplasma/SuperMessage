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
    applyTheme(globalSettings ? globalSettings.defaultTheme : 'dark');
    global.SMLockScreen.reset();
    showScreen('screen-lock');
  }

  function launchScenario(scenario) {
    const theme =
      scenario.themeMode && scenario.themeMode !== 'system'
        ? scenario.themeMode
        : globalSettings.defaultTheme;
    applyTheme(theme);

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

    lockDevice();
  }

  global.SMMain = {
    applyTheme,
    showHeadsUp,
    openLightbox,
    showToast,
    lockDevice
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
