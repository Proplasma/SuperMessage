/**
 * Samsung One UI 8.0 PIN Lock Screen Controller
 */
(function (global) {
  const SECRET_SETUP_PIN = '3693690';
  let currentPin = '';
  let onUnlockScenario = null;
  let onOpenSetup = null;

  function renderDots() {
    const container = document.getElementById('pin-dots');
    if (!container) return;
    container.innerHTML = '';
    if (currentPin.length === 0) {
      for (let i = 0; i < 4; i++) {
        const dot = document.createElement('span');
        dot.className = 'pin-dot placeholder';
        container.appendChild(dot);
      }
      return;
    }
    for (let i = 0; i < currentPin.length; i++) {
      const dot = document.createElement('span');
      dot.className = 'pin-dot';
      container.appendChild(dot);
    }
  }

  function showError(msg) {
    const errEl = document.getElementById('lock-error');
    const dotsEl = document.getElementById('pin-dots');
    if (errEl) errEl.textContent = msg;
    if (dotsEl) {
      dotsEl.classList.remove('shake');
      void dotsEl.offsetWidth;
      dotsEl.classList.add('shake');
    }
    if (typeof navigator.vibrate === 'function') {
      try { navigator.vibrate([60, 40, 60]); } catch (_) {}
    }
    currentPin = '';
    renderDots();
  }

  function clearError() {
    const errEl = document.getElementById('lock-error');
    if (errEl) errEl.textContent = '';
  }

  async function submitPin() {
    if (!currentPin) return;
    const entered = currentPin;

    if (entered === SECRET_SETUP_PIN) {
      currentPin = '';
      clearError();
      renderDots();
      if (typeof onOpenSetup === 'function') onOpenSetup();
      return;
    }

    const scenario = await global.SMStorage.findScenarioByPin(entered);
    if (scenario) {
      currentPin = '';
      clearError();
      renderDots();
      if (typeof onUnlockScenario === 'function') onUnlockScenario(scenario);
      return;
    }

    showError('Sai mã PIN');
  }

  function pressDigit(digit) {
    global.SMAudio.unlock();
    clearError();
    if (currentPin.length >= 8) return;
    currentPin += digit;
    renderDots();
  }

  function pressBackspace() {
    global.SMAudio.unlock();
    clearError();
    if (currentPin.length > 0) {
      currentPin = currentPin.slice(0, -1);
      renderDots();
    }
  }

  function reset() {
    currentPin = '';
    clearError();
    renderDots();
  }

  function init(callbacks) {
    onUnlockScenario = callbacks.onUnlockScenario;
    onOpenSetup = callbacks.onOpenSetup;

    const keypad = document.querySelector('.pin-keypad');
    if (keypad) {
      keypad.addEventListener('click', (e) => {
        const btn = e.target.closest('.pin-key');
        if (!btn) return;
        const key = btn.getAttribute('data-key');
        const action = btn.getAttribute('data-action');
        if (key !== null) pressDigit(key);
        else if (action === 'backspace') pressBackspace();
        else if (action === 'ok') submitPin();
      });
    }

    // Desktop keyboard support for fast testing
    document.addEventListener('keydown', (e) => {
      const lockScreen = document.getElementById('screen-lock');
      if (!lockScreen || !lockScreen.classList.contains('active')) return;
      if (/^[0-9]$/.test(e.key)) {
        pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        pressBackspace();
      } else if (e.key === 'Enter') {
        submitPin();
      }
    });

    renderDots();
  }

  global.SMLockScreen = {
    init,
    reset
  };
})(window);
