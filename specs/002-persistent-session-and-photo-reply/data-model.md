# Data Model: Feature 002 (Persistent Session & Photo Reply)

**Feature**: `002-persistent-session-and-photo-reply` | **Date**: 2026-12-10

## 1. Extended `Scenario` & `SystemSettings` Fields

| Entity / Field | Type | Default | Description |
|----------------|------|---------|-------------|
| `Scenario.keepSession` | `boolean` | `false` | When `true`, runtime conversation state is persisted in `sessions` store across locks and file reopens |
| `SystemSettings.stealthKeepToast` | `boolean` | `true` | When `true`, battery-pill freeze toggle shows a disguised Gmail heads-up notification instead of a plain toast |

## 2. New Entity: `SessionSnapshot`

Stored in IndexedDB (`sessions` store, `keyPath: "scenarioId"`).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `scenarioId` | `string` | Primary key (`Scenario.id`) | Links snapshot to its base scenario |
| `conversations` | `ConversationSnapshot[]` | Array | Cloned conversations with `visibleMessages` (including live text/photo replies and reactions) and `unreadCount` |
| `deliveredIds` | `string[]` | Unique message IDs | Delayed `MessageEvent.id` values already delivered in this session |
| `updatedAt` | `number` | Epoch ms | Last snapshot save timestamp |

## 3. Lifecycle & State Rules

- **Launch (`keepSession === true` & snapshot exists)**: Restore `snapshot.conversations` into active app view; schedule only delayed messages whose `id` is NOT in `snapshot.deliveredIds`.
- **Mutation (`sendText`, `sendPhoto`, `react`, `openConversation`, `deliverDelayed`)**: If `keepSession === true` and `!isPreview`, persist updated `SessionSnapshot` immediately.
- **Reset (`↻ Reset trạng thái` in Setup Menu or editing base scenario)**: Call `SMStorage.deleteSession(scenarioId)` so next unlock starts fresh from base `Scenario`.
