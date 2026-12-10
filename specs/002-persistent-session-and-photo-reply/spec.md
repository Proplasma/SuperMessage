# Feature Specification: Persistent Conversation State & Photo Reply

**Feature Branch**: `002-persistent-session-and-photo-reply`

**Created**: 2026-12-10

**Status**: Implemented (v1.2.2)

**Input**: User description: "Add a way to keep/persist the ongoing conversation state when reopening the HTML file (e.g. a button/toggle to freeze and keep the current conversation instead of resetting every time), and unlock selecting a photo to send as a reply in Messenger and Zalo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Persistent Conversation State ("Giữ hội thoại") (Priority: P1)

When a user is actively using a simulated Messenger or Zalo scenario — sending live replies, reacting to messages, opening unread threads, and receiving delayed messages — they can enable **"Giữ hội thoại"** (either via a per-scenario toggle in the hidden Setup Menu `3693690` or via an inconspicuous gesture such as long-pressing the battery pill in the status bar, which flashes a subtle confirmation). Once active for that scenario, every live message sent, photo reply, reaction, read status, and delivered delayed message is persisted locally on the device. Closing and reopening `product/SuperMessage.html` (or locking and re-entering the scenario PIN) restores the exact ongoing conversation state without resetting or re-triggering already-delivered delayed events. When the user wants to replay the original clean script from scratch, they can tap **"↻ Reset trạng thái"** in the Setup Menu.

**Why this priority**: Reopening the HTML file or switching apps currently wipes live replies and reactions, which breaks continuity if someone checks the phone again later.

**Independent Test**: Unlock scenario `1111`, enable "Giữ hội thoại" (via Setup toggle or discreet long-press on status bar battery), send a reply and add a reaction, reload/reopen `SuperMessage.html`, unlock `1111`, and verify the reply, reaction, and delivered delayed message are still present; then reset in Setup Menu and verify it returns to the original clean script.

**Acceptance Scenarios**:

1. **Given** "Giữ hội thoại" is enabled for a scenario, **When** the user sends messages, adds reactions, or receives delayed messages and then reopens the HTML file and unlocks the same PIN, **Then** all sent messages, reactions, read states, and delivered delayed messages are preserved exactly as left.
2. **Given** a delayed message has already been delivered while "Giữ hội thoại" is active, **When** the scenario is reopened later, **Then** that delayed message remains in the thread and does NOT re-trigger its delay timer or notification sound again.
3. **Given** a user wants to restore the original script, **When** they tap **"↻ Reset trạng thái"** on that scenario in Setup Menu (`3693690`), **Then** the saved session snapshot is cleared and the next unlock starts fresh from the base scenario.
4. **Given** the user is inside an active app and wants to start keeping the conversation discreetly without opening Setup, **When** they long-press (~600ms) the battery pill on the status bar, **Then** "Giữ hội thoại" toggles ON/OFF for the active scenario, saves or clears the session state, and (by default) displays a disguised Gmail heads-up notification (e.g., deadline reminder when ON, inbox sync when OFF) instead of a revealing toast.

---

### User Story 2 - Outgoing Photo Reply in Messenger & Zalo (Priority: P1)

Inside any Messenger or Zalo chat thread, tapping the **Photo/Gallery** icon in the bottom composer opens the device's image picker instead of showing a network-error dialog. Once the user selects an image from their phone or computer, it is immediately inserted into the conversation as an outgoing photo bubble (with current timestamp), updates the chat list preview (`"Bạn đã gửi một ảnh."` / `"Bạn: [Hình ảnh]"`), supports fullscreen lightbox viewing on tap and long-press reactions, and persists automatically if "Giữ hội thoại" is enabled.

**Why this priority**: Sending real photos (e.g., a quick photo of a receipt, street, or home) in reply makes the simulated conversation dramatically more convincing.

**Independent Test**: Open any Messenger or Zalo thread, tap the Gallery/Photo icon in the composer, select a local image file, verify it appears as an outgoing image bubble, tap it to open fullscreen lightbox, long-press it to add a reaction, and verify it persists across reopen when "Giữ hội thoại" is ON.

**Acceptance Scenarios**:

1. **Given** the user is inside a Messenger or Zalo chat thread, **When** the user taps the Photo/Gallery icon in the composer, **Then** the native image file picker opens.
2. **Given** the user selects an image, **When** the file is loaded, **Then** an outgoing image bubble renders in the thread immediately, scrolls into view, and updates the chat list preview.
3. **Given** an outgoing image bubble is in the thread, **When** the user taps it, **Then** the fullscreen lightbox opens; **When** the user long-presses it, **Then** the reaction picker opens.

---

### Edge Cases

- What happens if the user cancels the file picker without choosing an image? Nothing is sent and the composer remains intact.
- What happens if a user selects a large smartphone photo (e.g., 5–12 MB) for a reply while "Giữ hội thoại" is ON? The image MUST be resized/compressed cleanly before saving so local storage stays fast and does not bloat.
- What happens if the user edits the base scenario in Setup Menu while a saved session snapshot exists? Saving edits to the base scenario MUST clear or offer to reset the old snapshot so the new edits take effect cleanly.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support a per-scenario **"Giữ hội thoại"** (`keepSession`) mode that persists live conversation state (visible messages, user-sent text/photo replies, reactions, unread counts, and delivered delayed-message IDs) locally in IndexedDB/localStorage.
- **FR-002**: System MUST allow toggling **"Giữ hội thoại"** in the Setup Menu (`3693690`) AND discreetly during an active session by long-pressing the status bar battery pill (~600ms) with subtle haptic feedback. By default (`stealthKeepToast: true`), the status feedback MUST be disguised as a Gmail heads-up notification (configurable in Setup Menu).
- **FR-007**: System MUST NOT render a duplicate bottom navigation gesture bar inside the HTML shell, relying on the host Android device's native gesture bar.
- **FR-003**: When **"Giữ hội thoại"** is active for a scenario, reopening the HTML file or re-unlocking its PIN MUST restore the persisted conversation state and MUST NOT re-schedule delayed events that were already delivered.
- **FR-004**: System MUST provide a **"↻ Reset trạng thái"** action in the Setup Menu (`3693690`) to clear the persisted session snapshot and restore the scenario to its original base script.
- **FR-005**: System MUST unlock the Photo/Gallery button in both Messenger and Zalo composers to open a local image picker and send the selected photo as an outgoing image bubble.
- **FR-006**: Outgoing photo replies MUST be compressed/resized client-side to a reasonable web size before rendering/persisting, and MUST support fullscreen lightbox viewing and long-press reactions.

### Key Entities

- **SessionSnapshot**: Persisted runtime state for a scenario when `keepSession` is enabled, keyed by `scenarioId`, storing `conversations` (with live messages, reactions, unread counts) and `deliveredIds` (delayed message IDs already triggered).
- **Scenario (extended)**: Gains `keepSession` (`boolean`, default `false`) to control whether the scenario preserves ongoing conversation state across reloads.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With "Giữ hội thoại" enabled, closing and reopening `product/SuperMessage.html` restores 100% of sent text/photo replies, reactions, and delivered messages in under 1 second.
- **SC-002**: Tapping the Photo/Gallery icon in Messenger or Zalo sends a selected image as an outgoing bubble in under 1.5 seconds with zero network requests.
- **SC-003**: Resetting a scenario's state in Setup Menu restores the original clean script on the very next unlock.

## Assumptions

- Discreet long-press on the status bar battery pill (~600ms) is safe and invisible to onlookers, complementing the Setup Menu toggle without adding any non-native buttons inside Messenger or Zalo.
- Outgoing photo compression (e.g., max 1080px JPEG) preserves crisp visual quality on mobile screens while keeping IndexedDB fast.
