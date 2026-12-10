/**
 * SuperMessage Storage Layer
 * IndexedDB primary persistence with localStorage fallback + JSON Export/Import validation.
 */
(function (global) {
  const DB_NAME = 'SuperMessageDB';
  const DB_VERSION = 2;
  const STORE_SCENARIOS = 'scenarios';
  const STORE_SETTINGS = 'settings';
  const STORE_SESSIONS = 'sessions';
  const LS_KEY = 'supermessage_fallback_v1';

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!global.indexedDB) {
        resolve(null);
        return;
      }
      try {
        const req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_SCENARIOS)) {
            db.createObjectStore(STORE_SCENARIOS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
            db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
            db.createObjectStore(STORE_SESSIONS, { keyPath: 'scenarioId' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  function readLS() {
    try {
      const raw = global.localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : { scenarios: [], settings: null };
    } catch (_) {
      return { scenarios: [], settings: null };
    }
  }

  function writeLS(data) {
    try {
      global.localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  async function getSettings() {
    const defaults = {
      id: 'global',
      defaultTheme: 'dark',
      fallbackBattery: 78,
      soundEnabled: true,
      vibrationEnabled: true,
      stealthKeepToast: true,
      seededDemo: false
    };
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      return Object.assign({}, defaults, ls.settings || {});
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SETTINGS, 'readonly');
      const req = tx.objectStore(STORE_SETTINGS).get('global');
      req.onsuccess = () => resolve(Object.assign({}, defaults, req.result || {}));
      req.onerror = () => resolve(defaults);
    });
  }

  async function saveSettings(settings) {
    const payload = Object.assign({ id: 'global' }, settings);
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      ls.settings = payload;
      writeLS(ls);
      return payload;
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SETTINGS, 'readwrite');
      tx.objectStore(STORE_SETTINGS).put(payload);
      tx.oncomplete = () => resolve(payload);
      tx.onerror = () => resolve(payload);
    });
  }

  async function getAllScenarios() {
    const db = await openDB();
    if (!db) {
      return readLS().scenarios || [];
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SCENARIOS, 'readonly');
      const req = tx.objectStore(STORE_SCENARIOS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  async function saveScenario(scenario) {
    const item = Object.assign({}, scenario, { updatedAt: Date.now() });
    if (!item.createdAt) item.createdAt = item.updatedAt;
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      const idx = ls.scenarios.findIndex((s) => s.id === item.id);
      if (idx >= 0) ls.scenarios[idx] = item;
      else ls.scenarios.push(item);
      writeLS(ls);
      return item;
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SCENARIOS, 'readwrite');
      tx.objectStore(STORE_SCENARIOS).put(item);
      tx.oncomplete = () => resolve(item);
      tx.onerror = () => resolve(item);
    });
  }

  async function deleteScenario(id) {
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      ls.scenarios = ls.scenarios.filter((s) => s.id !== id);
      writeLS(ls);
      return;
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SCENARIOS, 'readwrite');
      tx.objectStore(STORE_SCENARIOS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async function findScenarioByPin(pin) {
    const all = await getAllScenarios();
    return all.find((s) => s.pin === pin) || null;
  }

  function validateExportBundle(bundle) {
    if (!bundle || typeof bundle !== 'object') {
      return 'File JSON không hợp lệ.';
    }
    if (bundle.version !== 1) {
      return 'Phiên bản JSON không được hỗ trợ (cần version: 1).';
    }
    if (!Array.isArray(bundle.scenarios)) {
      return 'Thiếu danh sách kịch bản (scenarios).';
    }
    const seenPins = new Set();
    for (const s of bundle.scenarios) {
      if (!s || typeof s.id !== 'string' || typeof s.name !== 'string' || !s.name.trim()) {
        return 'Có kịch bản thiếu tên hoặc ID hợp lệ.';
      }
      if (!/^[0-9]{4,8}$/.test(String(s.pin || '')) || s.pin === '3693690') {
        return `Mã PIN "${s.pin}" không hợp lệ (chỉ 4-8 chữ số và khác 3693690).`;
      }
      if (seenPins.has(s.pin)) {
        return `Trùng lặp mã PIN "${s.pin}" trong file JSON.`;
      }
      seenPins.add(s.pin);
      if (s.app !== 'messenger' && s.app !== 'zalo') {
        return `Ứng dụng "${s.app}" không hợp lệ (chỉ hỗ trợ messenger hoặc zalo).`;
      }
      if (!Array.isArray(s.conversations)) {
        return `Kịch bản "${s.name}" thiếu danh sách cuộc trò chuyện.`;
      }
    }
    return null;
  }

  async function exportAll() {
    const [scenarios, settings] = await Promise.all([getAllScenarios(), getSettings()]);
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: {
        defaultTheme: settings.defaultTheme,
        fallbackBattery: settings.fallbackBattery,
        soundEnabled: settings.soundEnabled,
        vibrationEnabled: settings.vibrationEnabled
      },
      scenarios
    };
  }

  async function importBundle(bundle) {
    const err = validateExportBundle(bundle);
    if (err) throw new Error(err);

    const db = await openDB();
    if (!db) {
      const ls = readLS();
      ls.scenarios = bundle.scenarios;
      if (bundle.settings) {
        ls.settings = Object.assign({}, ls.settings || {}, bundle.settings, { id: 'global', seededDemo: true });
      }
      writeLS(ls);
      return;
    }

    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SCENARIOS, 'readwrite');
      const store = tx.objectStore(STORE_SCENARIOS);
      store.clear();
      for (const s of bundle.scenarios) {
        store.put(s);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new Error('Lỗi khi ghi dữ liệu vào IndexedDB.'));
    });

    if (bundle.settings) {
      const current = await getSettings();
      await saveSettings(Object.assign({}, current, bundle.settings, { seededDemo: true }));
    }
  }

  async function getSession(scenarioId) {
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      return (ls.sessions && ls.sessions[scenarioId]) || null;
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SESSIONS, 'readonly');
      const req = tx.objectStore(STORE_SESSIONS).get(scenarioId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function saveSession(snapshot) {
    if (!snapshot || !snapshot.scenarioId) return null;
    const item = Object.assign({}, snapshot, { updatedAt: Date.now() });
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      ls.sessions = ls.sessions || {};
      ls.sessions[item.scenarioId] = item;
      writeLS(ls);
      return item;
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      tx.objectStore(STORE_SESSIONS).put(item);
      tx.oncomplete = () => resolve(item);
      tx.onerror = () => resolve(item);
    });
  }

  async function deleteSession(scenarioId) {
    const db = await openDB();
    if (!db) {
      const ls = readLS();
      if (ls.sessions) {
        delete ls.sessions[scenarioId];
        writeLS(ls);
      }
      return;
    }
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      tx.objectStore(STORE_SESSIONS).delete(scenarioId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  global.SMStorage = {
    getSettings,
    saveSettings,
    getAllScenarios,
    saveScenario,
    deleteScenario,
    findScenarioByPin,
    getSession,
    saveSession,
    deleteSession,
    exportAll,
    importBundle,
    validateExportBundle
  };
})(window);
