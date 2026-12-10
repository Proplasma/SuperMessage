# Quickstart & Validation Guide: Feature 002 (v1.2.0)

**Feature**: `002-persistent-session-and-photo-reply` | **Reference**: [data-model.md](file:///d:/Super-Tool/SuperMessage/specs/002-persistent-session-and-photo-reply/data-model.md)

## 1. Build

```powershell
node scripts/build.js
```

## 2. Validation Scenarios

1. **Photo Reply (Messenger & Zalo)**:
   - Unlock `1111` (Messenger) → open any chat → tap the **Photo/Gallery** icon in the composer → choose a local image.
   - Verify the image sends as an outgoing bubble, tap it to open fullscreen lightbox, long-press it to add a reaction.
   - Repeat in `2222` (Zalo) by tapping the orange **Photo** icon when the text input is empty.
2. **Discreet Freeze ("Giữ hội thoại"), Gmail Disguise & Persistence Across Reopen**:
   - While in Messenger (`1111`), long-press (~600ms) the **battery pill** on the status bar → verify subtle vibration + disguised **Gmail · Sếp Hùng** heads-up notification (default `stealthKeepToast: true`).
   - Verify no duplicate bottom gesture bar is rendered over the Android system gesture bar.
   - Wait for the 3s delayed message, send a text/photo reply, and add a reaction.
   - Reload or close & reopen `product/SuperMessage.html`, enter `1111` → verify all sent replies, photo, reaction, and delivered delayed message are preserved and the 3s timer does NOT re-fire.
3. **Reset to Base Script**:
   - Enter `3693690` → tap **`↻ Reset`** on that scenario → unlock `1111` again → verify it starts fresh from the original clean script.
