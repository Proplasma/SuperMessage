# Tasks: Persistent Conversation State & Photo Reply

**Input**: Design documents from `/specs/002-persistent-session-and-photo-reply/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

## Phase 1: Foundational (Storage & Scheduler Extensions)

**Purpose**: Upgrade IndexedDB schema for `SessionSnapshot` and teach scheduler to skip already-delivered delayed events

- [X] T001 Upgrade `DB_VERSION = 2` with `sessions` object store (`keyPath: "scenarioId"`) and implement `getSession`, `saveSession`, `deleteSession` (with `localStorage` fallback) in `src/js/storage.js`
- [X] T002 [P] Update `scheduleScenario(scenario, handlers, deliveredIds)` to skip any `MessageEvent.id` already present in `deliveredIds` in `src/js/scheduler.js`

---

## Phase 2: User Story 1 - Persistent Conversation State ("Giá»¯ há»™i thoáº¡i") (Priority: P1)

**Goal**: Keep ongoing conversation state across file reopens via Setup Menu toggle or discreet 600ms long-press on the status bar battery pill, with a Reset button in Setup Menu

**Independent Test**: Enable "Giá»¯ há»™i thoáº¡i" (Setup or long-press battery pill), send replies/reactions, wait for delayed message, reopen `product/SuperMessage.html`, unlock PIN, verify state persists and delayed message does not re-fire; then click `â†» Reset` in Setup.

- [X] T003 [P] [US1] Add discreet 600ms long-press listener on `#sb-battery-pill` (`bindBatteryLongPress`) in `src/js/telemetry.js`
- [X] T004 [US1] Wire `SessionSnapshot` restore on `launchScenario`, persist on `onSessionChange`, and toggle/save `keepSession` on battery-pill long-press in `src/js/main.js`
- [X] T005 [US1] Add `keepSession` checkbox in Scenario Editor, `ðŸ”’ Äang giá»¯` badge, and `â†» Reset` button (`deleteSession`) in Scenario List (and clear snapshot when saving edited base scenario) in `src/js/setup.js`

---

## Phase 3: User Story 2 - Outgoing Photo Reply in Messenger & Zalo (Priority: P1)

**Goal**: Unlock the Photo/Gallery composer button in both Messenger and Zalo to pick, compress, and send local images as outgoing bubbles

**Independent Test**: Open any Messenger or Zalo thread, tap the Photo/Gallery icon, choose an image, verify it renders as an outgoing photo bubble, opens in Lightbox on tap, and supports long-press reactions.

- [X] T006 [P] [US2] Implement `compressImageFile(file, maxDim, quality)` canvas helper in `src/js/main.js`
- [X] T007 [P] [US2] Unlock Photo/Gallery composer button (hidden file input + compress + outgoing image bubble + `onSessionChange` hook on replies/reactions/open) in `src/js/app-messenger.js`
- [X] T008 [P] [US2] Unlock Photo/Gallery composer button (hidden file input + compress + outgoing image bubble + `onSessionChange` hook on replies/reactions/open) in `src/js/app-zalo.js`

---

## Phase 4: Polish & Release (v1.2.0)

**Purpose**: Bundle standalone `product/SuperMessage.html`, verify syntax, update `README.md`, and push to GitHub

- [X] T009 Update `README.md` to v1.2.0, run `node scripts/build.js` and `node --check` on all `src/js/*.js`, and verify `quickstart.md`
