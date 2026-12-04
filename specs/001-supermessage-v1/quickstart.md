# Quickstart & Validation Guide: SuperMessage v1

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
   - Verify the status bar displays current 24-hour device time and battery percentage.
   - Enter an unassigned PIN (e.g., `9999`) → verify shake animation + `"Sai mã PIN"` message.
2. **Messenger Demo Scenario (`1111`) & Delayed Event**:
   - Enter `1111` → verify Messenger chat list opens in Dark Mode (default).
   - Wait for the configured delayed message/missed call → verify typing/heads-up banner, notification chime, and vibration (on supported devices).
   - Search for a contact, open a thread, and send a reply → verify immediate message rendering and chat list preview update.
3. **Hidden Exit Gesture**:
   - Triple-tap the clock in the top-left/status bar → verify immediate return to the PIN lock screen and cancellation of any pending timers.
4. **Zalo Demo Scenario (`2222`)**:
   - Enter `2222` → verify Zalo chat list opens with Vietnamese UI, interactive search, chat theme colors, and delayed event.
5. **Setup Menu (`3693690`) & JSON Export/Import**:
   - Enter `3693690` → verify Setup Menu opens.
   - Create a custom scenario (e.g., PIN `5555`), toggle Light/Dark mode, change a chat color theme, and save.
   - Export JSON → verify downloaded `.json` matches `contracts/scenario-export.schema.json`.
   - Delete the custom scenario, Import the JSON → verify full restoration and unlock with `5555`.
