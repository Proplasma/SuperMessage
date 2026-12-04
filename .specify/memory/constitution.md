<!--
Sync Impact Report:
- Version change: N/A (initial ratification) -> 1.0.0
- Modified principles: None (initial creation)
- Added sections:
  - Core Principles (I-V)
  - Architecture & Build Constraints
  - Development Workflow & Quality Gates
  - Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# SuperMessage Constitution

## Core Principles

### I. Dual-Directory Separation (src/ & product/)
The project MUST be structured into two primary directories: `src/` and `product/`.
All editable source code MUST reside in `src/` with cleanly separated HTML, CSS,
JavaScript, and asset files to maximize maintainability and UI design iteration.
The `product/` directory MUST contain the final bundled output as a single,
self-contained `.html` file so any user can launch the application immediately by
double-clicking it without a local server or build toolchain.

### II. Android Kiosk Mode & Native Illusion
The application MUST be designed primarily for Android Kiosk Mode (WebView /
Kiosk Browser fullscreen), hiding all browser indicators such as URL bars,
browser navigation controls, text-selection highlights, and default web
scrollbars. All screens MUST faithfully simulate a native Android experience
themed after Samsung One UI 8.0, ensuring zero visual giveaways that the
interface is an HTML document.

### III. Real-Time Device Telemetry
The simulated Samsung One UI 8.0 status bar MUST display essential system
indicators (time, battery level, signal, Wi-Fi, notification icons). Time (24-hour
format) and battery percentage MUST be retrieved in real time directly from the
host device (`Date` and `navigator.getBattery()`). When a WebView or browser
security policy restricts `getBattery()`, the system MUST gracefully fall back to
a user-configured or sensible default battery level without breaking the UI.

### IV. Offline-First & Local Persistence
The bundled production file MUST operate 100% offline with zero runtime reliance
on external CDNs, remote fonts, or backend APIs. All scenarios, uploaded images,
avatars, and app preferences MUST persist locally on the device (via IndexedDB /
localStorage) and MUST support full backup and transfer via JSON Export/Import.

### V. Authentic Interactive Simulation & Stealth UX
Simulated messaging apps MUST function interactively like real apps (including
live message sending, chat search, dark/light theme switching defaulting to dark
mode, and per-chat color themes). Access to scenario configuration MUST remain
concealed behind a secret numeric PIN (`3693690`) on a One UI 8.0 PIN lock
screen, and returning to the lock screen MUST use an inconspicuous gesture
(triple-tapping the status bar clock).

## Architecture & Build Constraints

- **Source Layout**: `src/` separates markup, stylesheets, scripts, and media.
- **Single-File Bundling**: A reproducible build script (Node.js or Python) MUST
  inline all CSS, JS, SVG icons, and embedded assets from `src/` into a single
  standalone `product/SuperMessage.html` file.
- **Default Localization**: Simulated UI copy MUST default to Vietnamese with
  24-hour time formatting, matching standard Vietnamese Samsung Android devices.

## Development Workflow & Quality Gates

- **Spec-Driven Development**: Features MUST be specified under `specs/` before
  planning and implementation using the Spec Kit workflow.
- **Future Scope Tracking**: Deferred enhancements (e.g., sticker packs in
  v2+) MUST be documented in `ROADMAP.md` rather than cluttering active v1 specs.
- **Bundle Verification**: Every release change MUST regenerate
  `product/SuperMessage.html` and verify that it runs standalone from `file://`
  with no console errors or missing assets.

## Governance

This Constitution supersedes all ad-hoc implementation choices. Any change to
directory structure, single-file bundling, or core stealth/Kiosk principles
requires an explicit Constitution amendment with semantic versioning:
- **MAJOR**: Removal or incompatible redefinition of core principles or layout.
- **MINOR**: Addition of new principles, target platforms, or workflow gates.
- **PATCH**: Clarifications, wording improvements, or non-semantic refinements.

Compliance MUST be verified during specification review (`/speckit-plan` and
`/speckit-analyze`) and before finalizing any `product/` bundle.

**Version**: 1.0.0 | **Ratified**: 2026-12-05 | **Last Amended**: 2026-12-05
