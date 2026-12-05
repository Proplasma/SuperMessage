# Tasks: SuperMessage v1 (Messenger & Zalo Excuse Simulator)

**Input**: Design documents from `/specs/001-supermessage-v1/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/scenario-export.schema.json`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize `src/`, `scripts/`, `product/` structure and single-file build bundler

- [X] T001 Create project directories (`src/css`, `src/js`, `scripts`, `product`) and verify `.gitignore`
- [X] T002 Create zero-dependency Node.js single-file bundler in `scripts/build.js` that inlines all CSS and JS from `src/` into `product/SuperMessage.html`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Kiosk shell, offline persistence, demo seeding, real-time telemetry, and synthesized audio

- [X] T003 Create Kiosk-ready HTML shell with Status Bar, Lock Screen, App Viewport, Heads-Up Banner, and Setup containers in `src/index.html`
- [X] T004 [P] Implement Kiosk Mode CSS resets, Dark/Light theme tokens (Dark default), and shared animations in `src/css/base.css`
- [X] T005 [P] Implement IndexedDB (`SuperMessageDB`) + `localStorage` fallback + JSON Export/Import schema validator in `src/js/storage.js`
- [X] T006 [P] Implement pre-loaded Vietnamese demo scenarios (`1111` Messenger, `2222` Zalo) with delayed events in `src/js/defaults.js`
- [X] T007 [P] Implement real-time 24h clock, `navigator.getBattery()` with `fallbackBattery` support, and triple-tap clock detector in `src/js/telemetry.js`
- [X] T008 [P] Implement Web Audio API synthesized Messenger/Zalo notification chimes and `navigator.vibrate()` wrapper in `src/js/audio.js`

**Checkpoint**: Foundation ready â€” user story modules can now be implemented.

---

## Phase 3: User Story 1 - PIN Lock Screen & Scenario Branching (Priority: P1) ðŸŽ¯ MVP

**Goal**: Samsung One UI 8.0 PIN lock screen that routes to bound scenarios, shakes on wrong PIN, and opens Setup on `3693690`

**Independent Test**: Open `src/index.html`, verify live status bar time/battery, test invalid PIN (shake + `"Sai mÃ£ PIN"`), test `1111` / `2222`, and test `3693690`.

- [X] T009 [P] [US1] Implement Samsung One UI 8.0 Status Bar, PIN dots, 0-9 keypad, shake animation, and heads-up notification banner styles in `src/css/oneui.css`
- [X] T010 [US1] Implement One UI 8.0 PIN keypad input, shake error (`"Sai mÃ£ PIN"`), scenario lookup, and `3693690` setup trigger in `src/js/lockscreen.js`

---

## Phase 4: User Story 2 - Authentic Messenger & Zalo Interactive Simulation with Delayed Events (Priority: P1)

**Goal**: Interactive Vietnamese Messenger & Zalo UIs with chat list search, live replies, chat color themes, Dark/Light mode, and delayed incoming messages/missed calls

**Independent Test**: Unlock `1111` or `2222`, wait for delayed event with sound/vibration/banner, search contacts, send a reply, and triple-tap status bar clock to lock.

- [X] T011 [P] [US2] Implement delayed `MessageEvent` timer scheduler and clean cancellation on lock in `src/js/scheduler.js`
- [X] T012 [P] [US2] Implement Facebook Messenger UI styles (chat list, thread, composer, missed call card, color themes, Dark/Light) in `src/css/messenger.css`
- [X] T013 [P] [US2] Implement Zalo UI styles (chat list, thread, composer, missed call card, color themes, Dark/Light) in `src/css/zalo.css`
- [X] T014 [US2] Implement interactive Messenger controller (chat list, live search, thread view, live reply, incoming delayed events) in `src/js/app-messenger.js`
- [X] T015 [US2] Implement interactive Zalo controller (chat list, live search, thread view, live reply, incoming delayed events) in `src/js/app-zalo.js`

---

## Phase 5: User Story 3 - Scenario Setup Menu, Appearance & JSON Backup (Priority: P2)

**Goal**: Hidden Setup Menu (`3693690`) for full Scenario/Conversation/Message CRUD, image uploads, theme/battery settings, and JSON Export/Import

**Independent Test**: Enter `3693690`, create scenario `5555` with image and delay, export JSON, delete scenario, import JSON, and unlock `5555`.

- [X] T016 [P] [US3] Implement Setup Menu (`3693690`) styles for scenario cards, timeline editor, theme/color pickers, and JSON controls in `src/css/setup.css`
- [X] T017 [US3] Implement Setup Menu controller (Scenario/Conversation/Message CRUD, duplicate/reserved PIN validation, FileReader image upload, Dark/Light & battery settings, JSON Export/Import) in `src/js/setup.js`

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Bootstrap wiring, single-file production build, and end-to-end validation

- [X] T018 Wire app bootstrap, theme controller, and screen router in `src/js/main.js`
- [X] T019 Run `node scripts/build.js` to generate standalone `product/SuperMessage.html` and verify zero external dependencies
- [X] T020 Validate `product/SuperMessage.html` against `quickstart.md` scenarios in headless/real browser and verify all checks pass
- [X] T021 Implement pull-to-refresh touch guard, `F5`/`Ctrl+R` block, and realistic lag spinner + network error overlay in `src/index.html`, `src/css/base.css`, `src/js/main.js`
- [X] T022 Update One UI 8.0 status bar to pill-shaped battery indicator in `src/index.html`, `src/css/oneui.css`, `src/js/telemetry.js`
- [X] T023 Refine Messenger and Zalo UIs to match real One UI 8.0 screenshots (`exampleUI/`, gitignored) in `src/css/messenger.css`, `src/js/app-messenger.js`, `src/css/zalo.css`, `src/js/app-zalo.js`
- [X] T024 Expand built-in demos to 14+ contacts each with offline lifestyle avatars, deep multi-day histories, and random background/history generators in `src/js/defaults.js`
- [X] T025 Add LLM Quick-Import Studio (`🤖 Nạp LLM`), background generators, and Live Interactive Preview (`👁️ Xem trước`) in `src/js/setup.js`, `src/css/setup.css`, `src/js/main.js`, and `LLM_PROMPT_GUIDE.md`
- [X] T026 Document v2+ scheduled clock-time messages and timed fake incoming calls in `ROADMAP.md` and rebuild `product/SuperMessage.html`
