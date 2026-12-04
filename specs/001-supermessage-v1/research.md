# Research & Technical Decisions: SuperMessage v1

**Feature**: `001-supermessage-v1` | **Date**: 2026-12-05

## 1. Single-File Bundling & `file://` Compatibility

- **Decision**: Author modular Vanilla HTML5, CSS3, and classic JavaScript (namespace/IIFE pattern, no `type="module"`) inside `src/`, and use a zero-dependency Node.js script (`scripts/build.js`) to inline all stylesheets, scripts, and inline SVG assets into `product/SuperMessage.html`.
- **Rationale**:
  - Browsers block `<script type="module">` over the `file://` protocol due to CORS restrictions. Using classic `<script defer>` files in `src/` allows developers to open `src/index.html` directly during development *and* lets `scripts/build.js` inline them cleanly into a single self-contained `product/SuperMessage.html`.
  - Zero external npm runtime dependencies guarantees 100% offline execution on any Android Kiosk browser or desktop browser.
- **Alternatives Considered**:
  - *Vite + `vite-plugin-singlefile`*: Adds `node_modules` overhead and build complexity for a project that needs no framework.
  - *Python bundler*: Also viable, but Node.js is natively suited for HTML/CSS/JS string/AST processing and both are available on the host.

## 2. Offline Persistence for Scenarios & Uploaded Images

- **Decision**: Use **IndexedDB** (`SuperMessageDB`, object stores `scenarios` and `settings`) as the primary persistence layer, with a thin async storage wrapper that falls back to `localStorage` if IndexedDB is unavailable.
- **Rationale**:
  - Users can upload custom avatars and photo attachments in the Setup Menu (`3693690`). `localStorage` is capped at ~5 MB and throws `QuotaExceededError` quickly with base64 images. IndexedDB supports large binary/data-URI payloads offline across `file://` and Kiosk WebViews.
  - Note on `file://` origin: Some Android WebViews isolate `localStorage`/`IndexedDB` per file path; keeping `product/SuperMessage.html` at a consistent path on the device preserves data, and JSON Export/Import provides portable backup.
- **Alternatives Considered**:
  - *`localStorage` only*: Rejected due to 5 MB quota limit when storing images.

## 3. Real-Time Device Telemetry (Clock & Battery)

- **Decision**: Read local 24-hour time via `new Date()` updated every second (aligned to minute/second boundaries), and read battery percentage + charging state via `navigator.getBattery()` with event listeners (`levelchange`, `chargingchange`). If `navigator.getBattery` is missing or rejects (e.g., restricted WebView context), fall back seamlessly to `settings.fallbackBattery` (default `78%`).
- **Rationale**: Satisfies Constitution Principle III (real-time device telemetry) while guaranteeing the status bar never displays `NaN%` or a broken icon on restrictive Android WebViews.

## 4. Notification Sound & Haptics Without External Media

- **Decision**: Synthesize distinct, realistic notification tones for Messenger and Zalo using the **Web Audio API** (`AudioContext` + `OscillatorNode` + `GainNode` envelopes), paired with `navigator.vibrate([80, 40, 80])` when supported.
- **Rationale**:
  - Mobile browsers/WebViews require a user gesture to unlock audio playback; entering the PIN on the lock screen naturally unlocks `AudioContext` before any delayed event fires.
  - Synthesizing chimes via Web Audio API avoids embedding large base64 `.mp3` files and keeps `product/SuperMessage.html` lightweight.

## 5. Android Kiosk Mode & One UI 8.0 Native Illusion

- **Decision**: Apply global Kiosk CSS rules: `100dvh` locked viewport, `overflow: hidden` on `body`, `overscroll-behavior: none`, `user-select: none`, `-webkit-tap-highlight-color: transparent`, custom thin/hidden scrollbars, and SVG-based One UI 8.0 status bar icons + navigation pill/gestures.
- **Rationale**: Eliminates pull-to-refresh, accidental text selection, and browser-like scrollbars so the HTML app is indistinguishable from a native Samsung One UI 8.0 app.
