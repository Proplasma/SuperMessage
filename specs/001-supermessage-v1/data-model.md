# Data Model: SuperMessage v1 (Updated for v1.1.0)

**Feature**: `001-supermessage-v1` | **Date**: 2026-12-06

## 1. Entities & Relationships

```text
SystemSettings (singleton)
Scenario (1) ──< Conversation (many) ──< MessageEvent (many)
```

### 1.1 `SystemSettings`

Stored in IndexedDB (`settings` store, key `"global"`).

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `id` | `string` | `"global"` | Singleton key |
| `defaultTheme` | `"dark" \| "light"` | `"dark"` | Global default theme mode |
| `fallbackBattery` | `number` (1–100) | `78` | Used if `navigator.getBattery()` is blocked |
| `soundEnabled` | `boolean` | `true` | Play synthesized chime on delayed events |
| `vibrationEnabled` | `boolean` | `true` | Trigger `navigator.vibrate()` on delayed events |
| `seededDemo` | `boolean` | `false` | Tracks whether first-launch demo scenarios (`1111`, `2222`) were initialized |

### 1.2 `Scenario`

Stored in IndexedDB (`scenarios` store, keyPath `"id"`).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | `string` | UUID / unique string | Primary identifier |
| `name` | `string` | Non-empty | Human-readable scenario label |
| `pin` | `string` | Digits only (`^[0-9]{4,8}$`), `!= "3693690"`, unique across scenarios | Unlock PIN on One UI 8.0 lock screen |
| `app` | `"messenger" \| "zalo"` | Required | Simulated app UI to launch |
| `themeMode` | `"dark" \| "light" \| "system"` | Default `"system"` | Override or inherit global Dark/Light mode |
| `demoRevision` | `number` (optional) | Integer | Used on built-in demo IDs (`demo-messenger-1111`, `demo-zalo-2222`) to upgrade demos non-destructively |
| `conversations` | `Conversation[]` | Ordered list | Chat threads shown in the app's chat list |
| `createdAt` | `number` | Epoch ms | Creation timestamp |
| `updatedAt` | `number` | Epoch ms | Last edit timestamp |

### 1.3 `Conversation`

Embedded inside `Scenario.conversations`.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | `string` | Unique within scenario | Thread identifier |
| `contactName` | `string` | Non-empty | Display name |
| `avatarDataUrl` | `string` | Data URI (`image/jpeg`, `image/png`, `image/svg+xml`) or empty string | Custom or offline lifestyle avatar; falls back to gradient initials if empty |
| `isOnline` | `boolean` | Default `true` | Shows green active dot |
| `statusText` | `string` | Optional | e.g., `"Đang hoạt động"`, `"Vừa mới truy cập"` |
| `unreadCount` | `number` | `>= 0` | Badge/unread dot count in chat list |
| `chatColorTheme` | `string` | `"default" \| "berry" \| "emerald" \| "sunset" \| "ocean" \| "rose"` | Bubble & accent color for this chat thread |
| `messages` | `MessageEvent[]` | Ordered chronologically | Initial + scheduled delayed events |

### 1.4 `MessageEvent`

Embedded inside `Conversation.messages`.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | `string` | Unique within conversation | Message identifier |
| `type` | `"text" \| "image" \| "missed_call"` | Required | Event rendering type |
| `direction` | `"incoming" \| "outgoing"` | Required | Left (contact) vs Right (user) bubble |
| `text` | `string` | Required for `"text"`, optional label for `"missed_call"` | Message text or missed call label |
| `imageDataUrl` | `string` | Required if `type === "image"` | Base64 Data URI of image |
| `displayTime` | `string` | e.g., `"T4, 18:10"`, `"21:30"`, or `"auto"` | Shown in chat list / bubble; `"auto"` resolves to current device time when triggered |
| `delaySeconds` | `number` | `>= 0` (`0` = already present on unlock) | If `> 0`, hidden on initial unlock and arrives after `delaySeconds` with typing/banner/sound/vibration |

## 2. State Transitions (Runtime Session)

1. **`LOCKED` (One UI 8.0 PIN Screen)**:
   - Active timers: **0** (all delayed timers cleared).
   - Input `"3693690"` + OK → **`SETUP_MENU`**.
   - Input matching `Scenario.pin` + OK → **`APP_ACTIVE`** (normal mode).
   - Unmatched PIN + OK → Shake animation + `"Sai mã PIN"` + stay **`LOCKED`**.
2. **`APP_ACTIVE` (Messenger or Zalo)**:
   - Sub-views: `CHAT_LIST` ↔ `CHAT_THREAD(conversationId)`.
   - Scheduled `MessageEvent` fires → optional 1.1s typing indicator → appends message, updates `chatList` preview + unread state, shows heads-up notification banner, plays chime + vibrates.
   - Secondary button tapped → `LAG_OVERLAY` (1.1–1.9s spinner → network/server error dialog).
   - Triple-tap on status bar clock → clears all pending timers → **`LOCKED`**.
3. **`SETUP_MENU`**:
   - Sub-views: `MAIN_LIST` ↔ `SCENARIO_EDITOR` / `LLM_STUDIO`.
   - Clicking `👁️ Thử` or `👁️ Xem trước` → **`PREVIEW_MODE`** (runs `APP_ACTIVE` with floating `#preview-bar` offering `↻ Chạy lại`, `✓ Lưu & Nạp`, and `✕ Đóng` back to `SETUP_MENU`).
   - Exit button or triple-tap on status bar clock → **`LOCKED`**.
