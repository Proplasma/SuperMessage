# Quickstart & Validation Guide: SuperMessage v1 (v1.1.0)

**Feature**: `001-supermessage-v1` | **Reference**: [data-model.md](file:///d:/Super-Tool/SuperMessage/specs/001-supermessage-v1/data-model.md) | [scenario-export.schema.json](file:///d:/Super-Tool/SuperMessage/specs/001-supermessage-v1/contracts/scenario-export.schema.json)

## 1. Prerequisites

- **Node.js** (v18+ recommended) for running `scripts/build.js`
- A modern browser (Chrome / Edge) or an Android Kiosk Browser / WebView app for testing `product/SuperMessage.html`

## 2. Build Single-File Product

From repository root (`d:\Super-Tool\SuperMessage`):

```powershell
node scripts/build.js
```

**Expected Result**:
- Generates `product/SuperMessage.html` as a single self-contained file with zero external `<link>` or `<script src>` references.

## 3. End-to-End Validation Scenarios

Open `product/SuperMessage.html` directly via double-click (`file://`):

1. **One UI 8.0 Lock Screen & Telemetry**:
   - Verify the status bar displays current 24-hour device time and One UI 8.0 pill-shaped battery percentage.
   - Enter an unassigned PIN (e.g., `9999`) → verify shake animation + `"Sai mã PIN"` message.
2. **Messenger Demo Scenario (`1111`), Lag Simulator & Reload Guard**:
   - Enter `1111` → verify Messenger chat list opens with 14+ conversations, offline lifestyle avatars, Meta AI search bar, and Dark Mode (default).
   - Swipe down at the top of the list or press `F5` → verify pull-to-refresh / reload is blocked.
   - Tap any secondary button (e.g., `Danh bạ` tab, call icon, `Gọi lại`) → verify loading spinner (~1.1–1.9s) followed by network/server error dialog.
   - Wait for the 3-second delayed message → verify typing indicator, heads-up banner, notification chime, and vibration.
3. **Hidden Exit Gesture**:
   - Triple-tap the clock in the status bar → verify immediate return to the PIN lock screen and cancellation of any pending timers.
4. **Zalo Demo Scenario (`2222`)**:
   - Enter `2222` → verify Zalo chat list opens with 14+ conversations, `Gia Đình ❤️` (Mẹ + relatives only), in-thread incoming avatars, date pills, `♡` reactions, and `"Gọi lại"` missed-call card.
5. **Setup Menu (`3693690`), LLM Studio, Live Preview & JSON Export/Import**:
   - Enter `3693690` → verify Setup Menu opens.
   - Open `🤖 Nạp LLM` → generate/copy prompt, paste a valid Scenario JSON, click `🔍 Kiểm tra`, then `👁️ Xem trước` → verify floating preview bar (`↻ Chạy lại`, `✓ Lưu & Nạp`, `✕ Đóng`).
   - Test `+ Thêm mới` (auto-populates 8 background chats), `+ Gen lịch sử cũ`, `+ Gen 5 chat nền`, and JSON Export/Import.
