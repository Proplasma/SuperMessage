# Implementation Plan: Persistent Conversation State & Photo Reply

**Branch**: `002-persistent-session-and-photo-reply` | **Date**: 2026-12-10 | **Spec**: [spec.md](file:///d:/Super-Tool/SuperMessage/specs/002-persistent-session-and-photo-reply/spec.md)

**Input**: Feature specification from `/specs/002-persistent-session-and-photo-reply/spec.md`

## Summary

Extend SuperMessage (v1.2.0) with two capabilities: (1) per-scenario persistent conversation state (`keepSession` + IndexedDB `sessions` store) so live replies, photo replies, reactions, and already-delivered delayed messages survive closing/reopening `product/SuperMessage.html`, controllable via Setup Menu (`3693690`) or a discreet 600ms long-press on the status bar battery pill; and (2) outgoing photo replies in both Messenger and Zalo composers with client-side canvas image compression.

## Technical Context

**Language/Version**: HTML5, CSS3, Vanilla JavaScript (ES6+, classic script loading); Node.js (`scripts/build.js`)

**Primary Dependencies**: Zero runtime dependencies (IndexedDB v2, Canvas API, FileReader, Vibration API)

**Storage**: IndexedDB (`SuperMessageDB` v2: `scenarios`, `settings`, `sessions` stores) + `localStorage` fallback

**Testing**: Node.js syntax check (`node --check`), bundle check, and end-to-end validation per `quickstart.md`

**Target Platform**: Android Kiosk Mode & Desktop browsers via `file://`

**Project Type**: Single-file offline web application (`src/` → `product/SuperMessage.html`)

**Performance Goals**: Photo compression & send <1.5s; snapshot restore <100ms on scenario unlock

**Constraints**: 100% offline, zero external requests, zero non-native UI clutter inside Messenger/Zalo

**Scale/Scope**: Updates 7 existing modules (`storage.js`, `scheduler.js`, `telemetry.js`, `app-messenger.js`, `app-zalo.js`, `setup.js`, `main.js`) + `scripts/build.js`

## Constitution Check

| Principle | Pre-Design | Post-Design | Verification |
|-----------|------------|-------------|--------------|
| **I. Dual-Directory Separation** | PASS | PASS | All edits in `src/`; bundled to single `product/SuperMessage.html`. |
| **II. Android Kiosk Mode & Native Illusion** | PASS | PASS | Freeze shortcut uses invisible long-press on status bar battery pill; zero web buttons added to chat UI. |
| **III. Real-Time Device Telemetry** | PASS | PASS | Status bar telemetry unchanged; battery pill gains discreet long-press listener only during active app. |
| **IV. Offline-First & Local Persistence** | PASS | PASS | `sessions` store in IndexedDB + client-side canvas compression; 100% offline. |
| **V. Authentic Interactive Simulation** | PASS | PASS | Unlocks real outgoing photo replies in Messenger & Zalo while preserving stealth. |

## Project Structure

### Documentation (this feature)

```text
specs/002-persistent-session-and-photo-reply/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── checklists/
    └── requirements.md
```

### Modified Source Files

```text
src/js/
├── storage.js         # Upgrade DB_VERSION=2 with `sessions` store (getSession, saveSession, deleteSession)
├── scheduler.js       # Skip delayed events whose IDs are in `deliveredIds`
├── telemetry.js       # Add discreet 600ms long-press handler on battery pill
├── app-messenger.js   # Unlock Photo button (hidden file input + compress + send), call onSessionChange on mutations
├── app-zalo.js        # Unlock Photo button (hidden file input + compress + send), call onSessionChange on mutations
├── setup.js           # Add `keepSession` toggle, `🔒 Đang giữ` badge, and `↻ Reset` button
└── main.js            # Restore/persist SessionSnapshot, wire battery-pill freeze toggle, add compressImageFile()
```

## Complexity Tracking

No Constitution violations.
