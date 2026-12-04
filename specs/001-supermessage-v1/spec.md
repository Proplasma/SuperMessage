# Feature Specification: SuperMessage v1 (Messenger & Zalo Excuse Simulator)

**Feature Branch**: `001-supermessage-v1`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Simulate Facebook Messenger and Zalo inside an Android Kiosk Mode Samsung One UI 8.0 interface, behind a One UI PIN lock screen where each PIN launches a pre-configured excuse scenario with delayed incoming messages/missed calls, sound/vibration, dark/light mode, chat color themes, interactive UI, JSON export/import, and secret PIN 3693690 for scenario setup."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - PIN Lock Screen & Scenario Branching (Priority: P1)

When the user opens SuperMessage in Android Kiosk Mode, the screen presents a realistic Samsung One UI 8.0 numeric PIN lock screen (digits 0–9, Delete, OK) beneath a live One UI 8.0 status bar showing real-time device clock (24h) and real-time device battery percentage. Entering a PIN assigned to a saved scenario immediately unlocks into that scenario's simulated app (Facebook Messenger or Zalo) at the chat list screen. Entering an unassigned PIN triggers a Samsung-style shake animation and displays "Sai mã PIN" without locking the user out. Entering the secret setup PIN `3693690` opens the hidden Scenario Setup Menu.

**Why this priority**: The PIN-to-scenario branching and believable lock screen are the core entry point and stealth mechanism of the entire product.

**Independent Test**: Open the app, verify live status bar time/battery, test an invalid PIN (shake + "Sai mã PIN"), test demo PIN `1111` (opens Messenger chat list), test demo PIN `2222` (opens Zalo chat list), and test `3693690` (opens Setup Menu).

**Acceptance Scenarios**:

1. **Given** the app is launched, **When** the PIN lock screen renders, **Then** a One UI 8.0 status bar displays the device's current 24-hour time, real-time battery level (or configured fallback if restricted), signal, and Wi-Fi indicators, above a 0–9 numeric keypad.
2. **Given** the user is on the PIN lock screen, **When** the user enters an unassigned PIN and confirms, **Then** the PIN dots shake horizontally, clear, and display "Sai mã PIN" with unlimited retry attempts.
3. **Given** a scenario is bound to PIN `1111` (Messenger), **When** the user enters `1111`, **Then** the screen transitions smoothly to the simulated Facebook Messenger chat list for that scenario.
4. **Given** the user enters the secret PIN `3693690`, **When** confirmed, **Then** the Scenario Setup Menu opens instead of any messaging app.

---

### User Story 2 - Authentic Messenger & Zalo Interactive Simulation with Delayed Events (Priority: P1)

Once unlocked into Facebook Messenger or Zalo, the user sees a realistic Vietnamese-localized chat list with avatars, online status dots, unread badges, timestamps, and a working search bar. Tapping a conversation opens the chat thread displaying pre-configured text messages, images, and missed-call cards, styled with the configured chat color theme and Dark/Light mode (defaulting to Dark mode). Pre-configured delayed events (incoming text messages, images, or missed calls) trigger after their configured delay (e.g., 3 seconds after unlock), showing a typing indicator (for messages) or a heads-up notification banner, accompanied by notification sound and subtle device vibration. The user can also type and send real-time replies inside the chat. Triple-tapping the status bar clock discreetly returns to the PIN lock screen.

**Why this priority**: Convincing real-time incoming messages/missed calls and authentic app interactivity are what make the excuse believable to onlookers.

**Independent Test**: Unlock demo scenario `1111` or `2222`, wait for the scheduled delayed message/missed call to arrive with sound/vibration/banner, search for a contact, open a thread, send a reply message, and triple-tap the status bar clock to return to the PIN screen.

**Acceptance Scenarios**:

1. **Given** the user unlocks a scenario with a delayed incoming message (e.g., 3 seconds), **When** the delay elapses, **Then** a typing indicator or heads-up notification banner appears, the new message/missed call is appended to the conversation and chat list, and notification audio + vibration play.
2. **Given** the user is in the Messenger or Zalo chat list, **When** the user types a contact name into the search bar, **Then** the displayed conversation list filters in real time to match the query.
3. **Given** the user is inside a conversation thread, **When** the user types a message and taps Send, **Then** the outgoing message appears immediately in the thread with the current timestamp and updates the chat list preview.
4. **Given** the user is anywhere inside Messenger or Zalo, **When** the user triple-taps the clock in the status bar, **Then** the app immediately returns to the PIN lock screen without visible transition artifacts.

---

### User Story 3 - Scenario Setup Menu, Appearance & JSON Backup (Priority: P2)

Inside the hidden Setup Menu (`3693690`), the user can create, edit, duplicate, and delete scenarios; bind each scenario to a unique numeric PIN and target app (Messenger or Zalo); manage multiple conversations per scenario (contact name, avatar image, online status, chat color theme); compose message timelines (incoming/outgoing text, uploaded images, missed call entries, and optional arrival delay in seconds); toggle Dark Mode / Light Mode (default Dark); configure fallback battery percentage; and Export or Import all scenarios as a portable JSON file. Two ready-to-use Vietnamese demo scenarios (`1111` for Messenger, `2222` for Zalo) are pre-loaded on first launch.

**Why this priority**: Users must be able to customize believable excuses for their specific contacts and situations, and back up or transfer scenarios across devices.

**Independent Test**: Open Setup via `3693690`, create a new scenario with PIN `5555`, add a contact with a custom chat theme and a 2-second delayed message, export scenarios to JSON, delete the scenario, re-import the JSON, and unlock with `5555`.

**Acceptance Scenarios**:

1. **Given** the app is opened for the first time with no saved data, **When** the user tests `1111` or `2222`, **Then** pre-loaded Vietnamese demo scenarios for Messenger and Zalo work immediately.
2. **Given** the user is in the Setup Menu, **When** the user creates or edits a scenario with a PIN, app type, conversations, messages/images/missed calls, delay timers, and chat color theme, **Then** all changes persist locally across reloads.
3. **Given** the user toggles between Dark Mode and Light Mode or changes a conversation's color theme, **When** that scenario is unlocked, **Then** the simulated Messenger or Zalo UI reflects the selected theme accurately.
4. **Given** the user has configured scenarios, **When** the user clicks Export JSON and later Imports that JSON file, **Then** all scenarios, contacts, messages, and embedded images are restored identically.

---

### Edge Cases

- What happens if a user tries to assign the secret setup PIN `3693690` or an already-used PIN to a scenario? The Setup Menu MUST reject `3693690` and warn about duplicate PINs before saving.
- What happens if the device/WebView blocks access to the battery status? The status bar MUST seamlessly display the user-configured fallback battery percentage (default 78%) instead of showing an error or blank icon.
- What happens if the user returns to the PIN screen (triple-tap clock) before a delayed event fires? Pending delayed timers for the previous session MUST be cancelled cleanly so they do not fire on the lock screen or bleed into another scenario.
- What happens if an imported JSON file is malformed or missing required fields? The system MUST display a clear Vietnamese validation error and preserve existing saved scenarios untouched.
- What happens if the user uploads large photos for avatars or message attachments? Images MUST be stored reliably in local persistent storage without hitting small storage quotas or slowing down the UI.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present a Samsung One UI 8.0-styled numeric PIN lock screen (0–9, Delete, OK) on launch, with no browser URL bar or web navigation controls visible in Kiosk Mode.
- **FR-002**: System MUST render a simulated One UI 8.0 status bar displaying real-time 24-hour device time, real-time device battery percentage (with configurable fallback when unavailable), signal, and Wi-Fi indicators.
- **FR-003**: System MUST authenticate entered PINs against saved scenarios: matching PINs launch the bound app's chat list; `3693690` opens the Setup Menu; unmatched PINs trigger a shake animation and display "Sai mã PIN".
- **FR-004**: System MUST simulate both Facebook Messenger and Zalo interfaces in Vietnamese, including chat list (search, unread counts, avatars, online indicators, timestamps) and conversation view (text bubbles, images, missed-call cards, interactive message composer).
- **FR-005**: System MUST support scheduled delayed events per scenario (incoming text, image, or missed call) that trigger after a configured delay in seconds, updating the UI with optional typing indicator/notification banner, notification sound, and device vibration.
- **FR-006**: System MUST support Dark Mode and Light Mode switching (defaulting to Dark Mode) and per-conversation chat color theme customization.
- **FR-007**: System MUST provide an inconspicuous exit gesture — triple-tapping the status bar clock — to return immediately from any simulated app or setup screen to the PIN lock screen and cancel pending timers.
- **FR-008**: System MUST provide a Setup Menu (accessible via `3693690`) to create, edit, delete, and preview scenarios, including PIN binding, contacts, message timelines, image attachments, and appearance settings.
- **FR-009**: System MUST persist all scenarios and uploaded media offline on the device and MUST support full Export and Import via JSON files.
- **FR-010**: System MUST ship with two pre-configured Vietnamese demo scenarios (`1111` for Messenger, `2222` for Zalo) on first launch and package the entire application as a single standalone HTML file in `product/`.

### Key Entities

- **Scenario**: Represents a complete excuse preset bound to a unique numeric PIN, target app (`messenger` or `zalo`), theme mode (`dark` or `light`), and a list of conversations.
- **Conversation**: Represents a chat thread within a scenario, containing contact name, avatar image, online status, unread count, custom chat color theme, and ordered messages/events.
- **MessageEvent**: Represents an item in a conversation: type (`text`, `image`, `missed_call`), direction (`incoming` or `outgoing`), content/media, display timestamp, and optional `delaySeconds` for real-time arrival after unlock.
- **SystemSettings**: Stores global preferences such as fallback battery percentage, sound/vibration toggles, and default theme mode.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Opening the single bundled HTML file directly from local storage launches the One UI 8.0 PIN lock screen in under 1 second with zero network requests.
- **SC-002**: Users can unlock a scenario, receive a scheduled delayed message/missed call with sound and vibration, and send a reply within 10 seconds of launch.
- **SC-003**: Triple-tapping the status bar clock returns to the PIN lock screen in under 200 milliseconds from any screen.
- **SC-004**: Exporting and re-importing a scenario pack with embedded images restores 100% of scenarios, conversations, and media without data loss.
- **SC-005**: In Android Kiosk Mode, 0 browser UI elements (URL bar, tab switcher, web scrollbars) are visible during normal operation.

## Assumptions

- Target device runs Android in a Kiosk Mode / fullscreen WebView wrapper that hides the native Android system status bar and navigation chrome.
- Vietnamese is the primary UI language for v1; multi-language UI switching is deferred.
- Stickers, voice messages, and live interactive voice/video call screens are deferred to v2+ and tracked in `ROADMAP.md`.
