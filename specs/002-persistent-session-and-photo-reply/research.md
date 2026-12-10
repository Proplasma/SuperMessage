# Research & Technical Decisions: Feature 002 (Persistent Session & Photo Reply)

**Feature**: `002-persistent-session-and-photo-reply` | **Date**: 2026-12-10

## 1. IndexedDB Schema Upgrade (`DB_VERSION = 2`)

- **Decision**: Upgrade `SuperMessageDB` in `src/js/storage.js` from version `1` to `2`, adding a `sessions` object store (`keyPath: "scenarioId"`), with matching `localStorage` fallback.
- **Rationale**: Keeping runtime `SessionSnapshot` objects in a separate `sessions` store keeps the base `Scenario` template clean and makes `Reset trạng thái` an instant `deleteSession(scenarioId)` without risking accidental corruption of the user's base script.

## 2. Avoiding Re-Trigger of Already-Delivered Delayed Events

- **Decision**: Store `deliveredIds: string[]` inside `SessionSnapshot`. On scenario launch (`main.js` + `scheduler.js`), pass `deliveredIds` to `SMScheduler.scheduleScenario()` so any delayed message already delivered in a prior session is skipped.
- **Rationale**: Prevents the jarring UX bug where a 3-second delayed message fires a second time with sound/vibration after reopening the HTML file.

## 3. Client-Side Photo Compression for Outgoing Replies

- **Decision**: Add a shared `SMMain.compressImageFile(file, maxDim = 1080, quality = 0.82)` helper using `Image` + `<canvas>.toDataURL('image/jpeg', quality)` (falling back to `FileReader.readAsDataURL` if canvas fails).
- **Rationale**: Smartphone photos are often 4–12 MB. Resizing to max `1080px` JPEG (~100 KB) preserves crisp mobile display quality while keeping IndexedDB writes instantaneous.

## 4. Stealth Session-Freeze Trigger

- **Decision**: Support toggling `keepSession` both in the Setup Menu (`3693690`) and discreetly during an active app session by long-pressing (`600ms`) the status bar battery pill (`#sb-battery-pill`), with subtle `navigator.vibrate(35)` feedback.
- **Rationale**: Preserves 100% native Messenger/Zalo UI fidelity (zero non-native buttons inside the chat UI) while giving the user an instant one-press way to freeze the ongoing conversation.
