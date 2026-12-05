# Feature Specification: SuperMessage v1 (Messenger & Zalo Excuse Simulator)

**Feature Branch**: `001-supermessage-v1`

**Created**: 2026-12-05

**Last Updated**: 2026-12-06

**Status**: Implemented (v1.1.0)

**Input**: User description: "Simulate Facebook Messenger and Zalo inside an Android Kiosk Mode Samsung One UI 8.0 interface, behind a One UI PIN lock screen where each PIN launches a pre-configured excuse scenario with delayed incoming messages/missed calls, sound/vibration, dark/light mode, chat color themes, interactive UI, pull-to-refresh protection, lag/error simulation for secondary buttons, rich multi-day histories, LLM quick-import with live preview, JSON export/import, and secret PIN 3693690 for scenario setup."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - PIN Lock Screen & Scenario Branching (Priority: P1)

When the user opens SuperMessage in Android Kiosk Mode, the screen presents a realistic Samsung One UI 8.0 numeric PIN lock screen (digits 0–9, Delete, OK) beneath a live One UI 8.0 status bar showing real-time device clock (24h) and a pill-shaped real-time device battery percentage badge. Entering a PIN assigned to a saved scenario immediately unlocks into that scenario's simulated app (Facebook Messenger or Zalo) at the chat list screen. Entering an unassigned PIN triggers a Samsung-style shake animation and displays "Sai mã PIN" without locking the user out. Entering the secret setup PIN `3693690` opens the hidden Scenario Setup Menu. Tapping "Cuộc gọi khẩn cấp" simulates a brief connection spinner and network/server error dialog.

**Why this priority**: The PIN-to-scenario branching and believable lock screen are the core entry point and stealth mechanism of the entire product.

**Independent Test**: Open the app, verify live status bar time and One UI 8.0 pill battery, test an invalid PIN (shake + "Sai mã PIN"), test demo PIN `1111` (opens Messenger chat list), test demo PIN `2222` (opens Zalo chat list), and test `3693690` (opens Setup Menu).

**Acceptance Scenarios**:

1. **Given** the app is launched, **When** the PIN lock screen renders, **Then** a One UI 8.0 status bar displays the device's current 24-hour time, pill-shaped real-time battery level (or configured fallback if restricted), `5G`, signal, and Wi-Fi indicators, above a 0–9 numeric keypad.
2. **Given** the user is on the PIN lock screen, **When** the user enters an unassigned PIN and confirms, **Then** the PIN dots shake horizontally, clear, and display "Sai mã PIN" with unlimited retry attempts.
3. **Given** a scenario is bound to PIN `1111` (Messenger), **When** the user enters `1111`, **Then** the screen transitions smoothly to the simulated Facebook Messenger chat list for that scenario.
4. **Given** the user enters the secret PIN `3693690`, **When** confirmed, **Then** the Scenario Setup Menu opens instead of any messaging app.

---

### User Story 2 - Authentic Messenger & Zalo Interactive Simulation with Delayed Events (Priority: P1)

Once unlocked into Facebook Messenger or Zalo, the user sees a realistic Vietnamese-localized chat list matching real Samsung One UI 8.0 screenshots:
- **Messenger**: lowercase `messenger` wordmark, Meta AI search bar with QR icon, `"Đăng ghi chú..."` / `"Tạo tin"` stories row, 14+ diverse conversations with offline lifestyle/group avatars, floating Meta AI FAB, and 4 icon-only bottom tabs.
- **Zalo**: clean borderless search header with QR and `+` icons, 14+ diverse conversations with offline lifestyle/group avatars, 5-tab bottom bar (`Tin nhắn` labeled, remaining 4 icon-only with `N` badge on Nhật ký), and in-thread incoming sender avatars, date pills, timestamps inside bubbles, `♡` reaction buttons, and `"Gọi lại"` missed-call cards.

Tapping a conversation opens the chat thread displaying deep multi-day past histories (text messages, images, and missed-call cards), styled with the configured chat color theme and Dark/Light mode (defaulting to Dark mode). Pre-configured delayed events trigger after their configured delay (e.g., 3 seconds after unlock), showing a typing indicator or heads-up notification banner, accompanied by synthesized notification sound and subtle device vibration. Secondary/non-implemented buttons (tabs, call/video, QR, camera, gallery, etc.) display a realistic loading spinner followed by a believable network/server-busy dialog instead of appearing dead. Pull-to-refresh and reload shortcuts are blocked so accidental downward swipes never reset the app to the lock screen. Triple-tapping the status bar clock discreetly returns to the PIN lock screen.

**Why this priority**: Convincing visual fidelity, deep chat histories, real-time delayed arrivals, and responsive error/lag simulation on every button make the excuse believable to onlookers.

**Independent Test**: Unlock demo scenario `1111` or `2222`, verify 14+ conversations and deep multi-day histories, wait for the 3s delayed message with sound/vibration/banner, tap secondary buttons to verify lag spinner + network error dialog, swipe down at top of list to verify pull-to-refresh is blocked, send a live reply, and triple-tap the status bar clock to lock.

**Acceptance Scenarios**:

1. **Given** the user unlocks a scenario with a delayed incoming message (e.g., 3 seconds), **When** the delay elapses, **Then** a typing indicator or heads-up notification banner appears, the new message/missed call is appended to the conversation and chat list, and notification audio + vibration play.
2. **Given** the user is in the Messenger or Zalo chat list, **When** the user types a contact name into the search bar, **Then** the displayed conversation list filters in real time to match the query.
3. **Given** the user taps any secondary control (call, video, tabs, QR, etc.), **When** activated, **Then** a loading spinner runs for ~1.1–1.9s followed by a native-styled network/server-busy error dialog.
4. **Given** the user swipes down from the top of the screen or presses `F5`/`Ctrl+R`, **When** triggered, **Then** the page does not reload and remains in the active session.
5. **Given** the user is anywhere inside Messenger or Zalo, **When** the user triple-taps the clock in the status bar, **Then** the app immediately returns to the PIN lock screen and cancels pending timers.

---

### User Story 3 - Scenario Setup Menu, Random Background Generators, LLM Studio & Live Preview (Priority: P2)

Inside the hidden Setup Menu (`3693690`), the user can:
- Create, edit, preview (`👁️ Thử`), and delete scenarios; bind each scenario to a unique numeric PIN and target app (`messenger` or `zalo`).
- Automatically populate 8 random background conversations when creating a new scenario, or click **`+ Gen lịch sử cũ`** / **`+ Gen 5 chat nền`** inside the editor so manual entries focus only on the primary excuse while the system generates realistic surrounding context.
- Open **`🤖 Nạp LLM`** to generate a tailored Vietnamese prompt for external LLMs (ChatGPT / Gemini / Claude), paste the resulting JSON (with automatic markdown fence stripping and optional auto-enrichment of 10 background chats), run a pre-flight validation check (`🔍 Kiểm tra`), and launch **Live Interactive Preview (`👁️ Xem trước`)** with a floating control bar (`↻ Chạy lại` | `✓ Lưu & Nạp` | `✕ Đóng`) to rehearse the exact timing and UI before saving.
- Toggle Dark Mode / Light Mode (default Dark), configure fallback battery percentage, sound/vibration toggles, and Export or Import all scenarios as a portable JSON file.
- Start immediately with two pre-loaded Vietnamese demo scenarios (`1111` for Messenger, `2222` for Zalo) containing 14+ conversations each, offline lifestyle/group avatars, and multi-day histories (with `Gia Đình ❤️` featuring Mẹ and relatives only).

**Why this priority**: Rapid LLM-assisted scenario authoring, automatic background chat generation, and Live Preview eliminate manual setup friction and prevent on-the-spot mistakes.

**Independent Test**: Open Setup via `3693690`, open `🤖 Nạp LLM`, copy prompt, paste a valid Scenario JSON, run `🔍 Kiểm tra`, launch `👁️ Xem trước`, replay the delayed timer, click `✓ Lưu & Nạp`, and unlock with the new PIN.

**Acceptance Scenarios**:

1. **Given** the app is opened for the first time (or upgraded from an older demo revision), **When** the user tests `1111` or `2222`, **Then** pre-loaded Vietnamese demo scenarios with 14+ conversations, offline lifestyle avatars, and multi-day histories work immediately.
2. **Given** the user creates a new scenario (`+ Thêm mới`) or clicks `+ Gen lịch sử cũ` / `+ Gen 5 chat nền`, **When** opened, **Then** realistic past messages and surrounding background conversations are generated automatically.
3. **Given** the user pastes LLM-generated JSON in `🤖 Nạp LLM`, **When** clicking `🔍 Kiểm tra` and `👁️ Xem trước`, **Then** the system validates structure/PIN/history depth, optionally enriches with 10 background chats, and runs a live interactive preview with Replay, Save & Load, and Close controls.
4. **Given** the user exports or imports JSON, **When** re-imported, **Then** all scenarios, conversations, and embedded images are restored identically.

---

### Edge Cases

- What happens if a user tries to assign the secret setup PIN `3693690` or an already-used PIN to a scenario? The Setup Menu MUST reject `3693690` and warn about duplicate PINs before saving.
- What happens if the device/WebView blocks access to the battery status? The status bar MUST seamlessly display the user-configured fallback battery percentage (default 78) inside the One UI 8.0 pill badge.
- What happens if the user returns to the PIN screen (triple-tap clock) or exits Live Preview before a delayed event fires? Pending delayed timers MUST be cancelled cleanly so they do not fire on the lock screen or bleed into another screen.
- What happens if an LLM wraps JSON output in markdown code fences (```` ```json ... ``` ````) or omits background conversations? The LLM Quick-Import parser MUST strip fences automatically and optionally append 10 background conversations.
- What happens if an imported JSON file is malformed or missing required fields? The system MUST display a clear Vietnamese validation error and preserve existing saved scenarios untouched.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present a Samsung One UI 8.0-styled numeric PIN lock screen (0–9, Delete, OK) on launch, with no browser URL bar or web navigation controls visible in Kiosk Mode.
- **FR-002**: System MUST render a simulated One UI 8.0 status bar displaying real-time 24-hour device time, pill-shaped real-time device battery percentage (with configurable fallback when unavailable), `5G`, signal, and Wi-Fi indicators.
- **FR-003**: System MUST authenticate entered PINs against saved scenarios: matching PINs launch the bound app's chat list; `3693690` opens the Setup Menu; unmatched PINs trigger a shake animation and display "Sai mã PIN".
- **FR-004**: System MUST simulate both Facebook Messenger and Zalo interfaces in Vietnamese matching One UI 8.0 visual layouts, including chat list (search, unread dots, avatars, online indicators, timestamps) and conversation view (text bubbles, images, missed-call cards with `"Gọi lại"`, interactive message composer).
- **FR-005**: System MUST support scheduled delayed events per scenario (incoming text, image, or missed call) that trigger after a configured delay in seconds, updating the UI with optional typing indicator/notification banner, synthesized notification sound, and device vibration.
- **FR-006**: System MUST support Dark Mode and Light Mode switching (defaulting to Dark Mode) and per-conversation chat color theme customization.
- **FR-007**: System MUST provide an inconspicuous exit gesture — triple-tapping the status bar clock — to return immediately from any simulated app or setup screen to the PIN lock screen and cancel pending timers.
- **FR-008**: System MUST provide a Setup Menu (accessible via `3693690`) to create, edit, preview, delete scenarios, auto-generate random background chats and past message histories, and configure appearance/telemetry settings.
- **FR-009**: System MUST persist all scenarios and uploaded media offline on the device and MUST support full Export and Import via JSON files.
- **FR-010**: System MUST ship with two pre-configured Vietnamese demo scenarios (`1111` for Messenger, `2222` for Zalo) featuring 14+ conversations each, offline lifestyle/group avatars, and deep multi-day histories, packaged as a single standalone HTML file in `product/SuperMessage.html`.
- **FR-011**: System MUST block pull-to-refresh touch gestures and browser reload shortcuts (`F5`, `Ctrl+R`, `Cmd+R`) to prevent accidental resets during active sessions.
- **FR-012**: System MUST handle secondary/non-implemented UI buttons with a realistic loading spinner (~1.1–1.9s) followed by a believable network/server error dialog.
- **FR-013**: System MUST provide an LLM Quick-Import Studio (`🤖 Nạp LLM`) with prompt generation, JSON validation/enrichment, and a Live Interactive Preview mode (`👁️ Xem trước`) with Replay, Save & Load, and Close controls.

### Key Entities

- **Scenario**: Represents a complete excuse preset bound to a unique numeric PIN, target app (`messenger` or `zalo`), theme mode (`dark`, `light`, or `system`), optional `demoRevision` (for non-destructive built-in demo upgrades), and a list of conversations.
- **Conversation**: Represents a chat thread within a scenario, containing contact name, avatar image (Data URI), online status, unread count, custom chat color theme, and ordered messages/events.
- **MessageEvent**: Represents an item in a conversation: type (`text`, `image`, `missed_call`), direction (`incoming` or `outgoing`), content/media, display timestamp, and optional `delaySeconds` for real-time arrival after unlock.
- **SystemSettings**: Stores global preferences such as fallback battery percentage, sound/vibration toggles, default theme mode, and demo seeding flag.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Opening `product/SuperMessage.html` directly from local storage launches the One UI 8.0 PIN lock screen in under 1 second with zero network requests.
- **SC-002**: Users can unlock a scenario, receive a scheduled delayed message/missed call with sound and vibration, and send a reply within 10 seconds of launch.
- **SC-003**: Triple-tapping the status bar clock returns to the PIN lock screen in under 200 milliseconds from any screen.
- **SC-004**: Exporting and re-importing a scenario pack with embedded images restores 100% of scenarios, conversations, and media without data loss.
- **SC-005**: In Android Kiosk Mode, 0 browser UI elements (URL bar, tab switcher, web scrollbars) are visible and pull-to-refresh gestures do not reload the page.
- **SC-006**: Users can generate an LLM prompt, paste JSON, preview the live simulation, and save a new scenario in under 60 seconds.

## Assumptions

- Target device runs Android in a Kiosk Mode / fullscreen WebView wrapper that hides the native Android system status bar and navigation chrome.
- Vietnamese is the primary UI language for v1; multi-language UI switching is deferred.
- Stickers, voice messages, clock-time-scheduled messages, and timed fullscreen fake incoming calls are deferred to v2+ and tracked in `ROADMAP.md`.
