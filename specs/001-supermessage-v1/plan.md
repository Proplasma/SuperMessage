# Implementation Plan: SuperMessage v1 (Messenger & Zalo Excuse Simulator)

**Branch**: `001-supermessage-v1` | **Date**: 2026-12-05 | **Spec**: [spec.md](file:///d:/Super-Tool/SuperMessage/specs/001-supermessage-v1/spec.md)

**Input**: Feature specification from `/specs/001-supermessage-v1/spec.md`

## Summary

SuperMessage v1 is a zero-dependency, offline-first single-file HTML application designed for Android Kiosk Mode, simulating a Samsung One UI 8.0 PIN lock screen that branches into interactive Vietnamese Facebook Messenger or Zalo UIs based on the entered PIN (`1111`/`2222` demo presets or user-defined PINs), with `3693690` opening a hidden Scenario Setup Menu. Source files are modularized inside `src/` (HTML, CSS, JS) and bundled by `scripts/build.js` into a standalone `product/SuperMessage.html`.

## Technical Context

**Language/Version**: HTML5, CSS3 (Custom Properties), Vanilla JavaScript (ES6+, classic script loading for `file://` compatibility); Node.js (build script only)

**Primary Dependencies**: Zero runtime dependencies (Web Audio API, IndexedDB, Battery Status API, Vibration API built into browser/WebView)

**Storage**: IndexedDB (`SuperMessageDB` for scenarios, media Data URIs, and settings) with `localStorage` fallback; JSON Export/Import

**Testing**: Manual Kiosk/Browser verification checklist (`quickstart.md`) + Node.js build & schema validation script

**Target Platform**: Android Kiosk Mode (Fullscreen WebView / Kiosk Browser) & Desktop modern browsers via `file://`

**Project Type**: Single-file offline web application (`src/` → `product/SuperMessage.html`)

**Performance Goals**: Lock screen interactive in <1s from `file://`; 60fps animations (PIN shake, drawer/thread transitions, heads-up banners); <200ms lock-return on clock triple-tap

**Constraints**: 100% offline, zero external CDNs/fonts/images, single standalone HTML output in `product/`, Vietnamese default UI, 24h clock, Dark mode default

**Scale/Scope**: v1 supports 2 simulated apps (Messenger, Zalo), unlimited scenarios/conversations/messages within IndexedDB quota, 4 core views (Status Bar, One UI 8.0 PIN Lock, Messenger/Zalo App, Setup Menu)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Pre-Design | Post-Design | Verification |
|-----------|------------|-------------|--------------|
| **I. Dual-Directory Separation (`src/` & `product/`)** | PASS | PASS | Editable HTML/CSS/JS modules live in `src/`; `scripts/build.js` outputs single `product/SuperMessage.html`. |
| **II. Android Kiosk Mode & Native Illusion** | PASS | PASS | Viewport locked (`100dvh`), scrollbars/selection disabled, One UI 8.0 status bar & PIN pad, zero browser chrome assumptions. |
| **III. Real-Time Device Telemetry** | PASS | PASS | Status bar reads `Date` (24h) and `navigator.getBattery()` with graceful fallback to configured `fallbackBattery`. |
| **IV. Offline-First & Local Persistence** | PASS | PASS | Zero external requests; IndexedDB stores scenarios + images; JSON Export/Import follows `contracts/scenario-export.schema.json`. |
| **V. Authentic Interactive Simulation & Stealth UX** | PASS | PASS | Live search, interactive composer, Dark/Light mode (Dark default), per-chat color themes, `3693690` Setup PIN, triple-tap clock exit. |

## Project Structure

### Documentation (this feature)

```text
specs/001-supermessage-v1/
├── plan.md              # This file
├── research.md          # Phase 0 architectural decisions
├── data-model.md        # Phase 1 entity & state transition design
├── quickstart.md        # Phase 1 validation & build guide
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── contracts/
    └── scenario-export.schema.json
```

### Source Code (repository root)

```text
src/
├── index.html                   # App shell (Status Bar, Lock Screen, App Viewport, Setup Modal/View, Toast/Banner)
├── css/
│   ├── base.css                 # Kiosk resets, CSS variables (Dark/Light tokens), typography, animations
│   ├── oneui.css                # One UI 8.0 Status Bar, PIN lock screen, shake animation, heads-up banner
│   ├── messenger.css            # Facebook Messenger chat list, thread, composer, color themes
│   ├── zalo.css                 # Zalo chat list, thread, composer, color themes
│   └── setup.css                # Hidden Scenario Setup Menu (3693690) UI
└── js/
    ├── storage.js               # IndexedDB wrapper + localStorage fallback + JSON Export/Import validation
    ├── defaults.js              # Pre-loaded Vietnamese demo scenarios (PIN 1111 Messenger, PIN 2222 Zalo)
    ├── telemetry.js             # Real-time 24h clock, navigator.getBattery() + fallback, triple-tap clock detector
    ├── audio.js                 # Web Audio API notification chimes (Messenger/Zalo) + navigator.vibrate()
    ├── scheduler.js             # Delayed message/missed-call timer manager + clean cancellation on lock
    ├── lockscreen.js            # One UI 8.0 PIN keypad logic, shake error, scenario lookup, 3693690 trigger
    ├── app-messenger.js         # Messenger chat list, search, thread rendering, live reply, chat theme colors
    ├── app-zalo.js              # Zalo chat list, search, thread rendering, live reply, chat theme colors
    ├── setup.js                 # Scenario CRUD, image upload (FileReader -> Data URL), settings, JSON backup UI
    └── main.js                  # App bootstrap, theme controller (Dark/Light), screen router

scripts/
└── build.js                     # Zero-dependency Node.js bundler: inlines src/css/* and src/js/* -> product/SuperMessage.html

product/
└── SuperMessage.html            # Single standalone double-click-ready HTML output
```

**Structure Decision**: Modular `src/` with classic `<script defer>` tags and CSS files so `src/index.html` is directly testable in a browser during development, paired with `scripts/build.js` to inline all CSS/JS into `product/SuperMessage.html` for distribution and Android Kiosk deployment.

## Complexity Tracking

No Constitution violations. All design choices adhere strictly to zero-dependency single-file bundling and offline Kiosk requirements.
