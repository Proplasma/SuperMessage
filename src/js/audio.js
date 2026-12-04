/**
 * Synthesized Notification Audio (Web Audio API) & Haptic Vibration
 */
(function (global) {
  let audioCtx = null;
  let soundEnabled = true;
  let vibrationEnabled = true;

  function unlock() {
    try {
      if (!audioCtx) {
        const Ctx = global.AudioContext || global.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    } catch (_) {}
  }

  function setPreferences(sound, vibration) {
    soundEnabled = Boolean(sound);
    vibrationEnabled = Boolean(vibration);
  }

  function playTone(freq, startOffset, duration, peakGain) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function notify(app) {
    if (soundEnabled) {
      unlock();
      if (audioCtx) {
        if (app === 'zalo') {
          // Zalo-style bright two-note chime
          playTone(880, 0, 0.14, 0.18);
          playTone(1174.66, 0.11, 0.22, 0.2);
        } else {
          // Messenger-style crisp "pop-ting"
          playTone(698.46, 0, 0.09, 0.16);
          playTone(1046.5, 0.07, 0.22, 0.22);
        }
      }
    }
    if (vibrationEnabled && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([85, 45, 85]);
      } catch (_) {}
    }
  }

  global.SMAudio = {
    unlock,
    setPreferences,
    notify
  };
})(window);
