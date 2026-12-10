/**
 * Delayed Event Scheduler
 * Fires scheduled incoming messages / missed calls after delaySeconds and cancels cleanly on lock.
 */
(function (global) {
  let timers = [];

  function clearAll() {
    for (const id of timers) {
      clearTimeout(id);
    }
    timers = [];
  }

  function scheduleScenario(scenario, handlers, deliveredIds) {
    clearAll();
    if (!scenario || !Array.isArray(scenario.conversations)) return;
    const deliveredSet = new Set(Array.isArray(deliveredIds) ? deliveredIds : []);

    for (const conv of scenario.conversations) {
      if (!Array.isArray(conv.messages)) continue;
      for (const msg of conv.messages) {
        const delaySec = Number(msg.delaySeconds) || 0;
        if (delaySec <= 0 || deliveredSet.has(msg.id)) continue;

        const delayMs = delaySec * 1000;
        // Show typing indicator 1.1s before arrival for text/image if delay >= 2s
        if (msg.type !== 'missed_call' && msg.direction === 'incoming' && delayMs >= 2000) {
          const typingId = setTimeout(() => {
            if (typeof handlers.onTyping === 'function') {
              handlers.onTyping(conv.id, true);
            }
          }, delayMs - 1100);
          timers.push(typingId);
        }

        const deliverId = setTimeout(() => {
          if (typeof handlers.onTyping === 'function') {
            handlers.onTyping(conv.id, false);
          }
          const delivered = Object.assign({}, msg, {
            displayTime: msg.displayTime === 'auto' || !msg.displayTime
              ? global.SMTelemetry.getNowHHMM()
              : msg.displayTime
          });
          if (typeof handlers.onDeliver === 'function') {
            handlers.onDeliver(conv.id, delivered);
          }
        }, delayMs);

        timers.push(deliverId);
      }
    }
  }

  global.SMScheduler = {
    scheduleScenario,
    clearAll
  };
})(window);
