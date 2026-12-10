/**
 * Real-Time Device Telemetry: 24h Clock, Battery API + Fallback, Triple-Tap Clock Stealth Exit
 */
(function (global) {
  const DAYS_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  let fallbackPct = 78;
  let batteryObj = null;
  let onTripleTapCallback = null;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getNowHHMM() {
    const d = new Date();
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function getNowDateVI() {
    const d = new Date();
    return `${DAYS_VI[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}`;
  }

  function updateClockDOM() {
    const timeStr = getNowHHMM();
    const sbClock = document.getElementById('sb-clock');
    const lockClock = document.getElementById('lock-big-clock');
    const lockDate = document.getElementById('lock-date');
    if (sbClock) sbClock.textContent = timeStr;
    if (lockClock) lockClock.textContent = timeStr;
    if (lockDate) lockDate.textContent = getNowDateVI();
  }

  function renderBattery(levelPct, isCharging) {
    const pct = Math.max(1, Math.min(100, Math.round(levelPct)));
    const pctEl = document.getElementById('sb-battery-pct');
    const fillEl = document.getElementById('sb-battery-fill');
    const boltEl = document.getElementById('sb-battery-bolt');
    if (pctEl) pctEl.textContent = `${pct}`;
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.style.background = pct <= 15 && !isCharging ? '#ff4d4f' : isCharging ? '#34d399' : 'currentColor';
    }
    if (boltEl) {
      boltEl.classList.toggle('hidden', !isCharging);
    }
  }

  async function initBattery() {
    if (typeof navigator.getBattery === 'function') {
      try {
        batteryObj = await navigator.getBattery();
        const sync = () => renderBattery(batteryObj.level * 100, batteryObj.charging);
        sync();
        batteryObj.addEventListener('levelchange', sync);
        batteryObj.addEventListener('chargingchange', sync);
        return;
      } catch (_) {
        // Blocked by WebView/Kiosk policy -> fallback
      }
    }
    renderBattery(fallbackPct, false);
  }

  function setFallbackBattery(pct) {
    fallbackPct = Number(pct) || 78;
    if (!batteryObj) {
      renderBattery(fallbackPct, false);
    }
  }

  function bindTripleTapClock(cb) {
    onTripleTapCallback = cb;
    const sbClock = document.getElementById('sb-clock');
    if (!sbClock) return;
    let tapCount = 0;
    let tapTimer = null;

    sbClock.addEventListener('click', () => {
      tapCount += 1;
      clearTimeout(tapTimer);
      if (tapCount >= 3) {
        tapCount = 0;
        if (typeof onTripleTapCallback === 'function') {
          onTripleTapCallback();
        }
        return;
      }
      tapTimer = setTimeout(() => {
        tapCount = 0;
      }, 550);
    });
  }

  function bindBatteryLongPress(cb) {
    const pill = document.querySelector('.sb-battery-pill');
    if (!pill) return;
    let holdTimer = null;
    const start = () => {
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (typeof cb === 'function') cb();
      }, 600);
    };
    const cancel = () => clearTimeout(holdTimer);

    pill.addEventListener('touchstart', start, { passive: true });
    ['touchend', 'touchcancel', 'touchmove'].forEach((ev) => pill.addEventListener(ev, cancel, { passive: true }));
    pill.addEventListener('mousedown', start);
    ['mouseup', 'mouseleave'].forEach((ev) => pill.addEventListener(ev, cancel));
  }

  function init(initialFallbackBattery, onTripleTap, onBatteryLongPress) {
    fallbackPct = Number(initialFallbackBattery) || 78;
    updateClockDOM();
    setInterval(updateClockDOM, 1000);
    initBattery();
    bindTripleTapClock(onTripleTap);
    bindBatteryLongPress(onBatteryLongPress);
  }

  global.SMTelemetry = {
    init,
    getNowHHMM,
    setFallbackBattery
  };
})(window);
