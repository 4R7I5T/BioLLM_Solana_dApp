# Solana dApp Store — Required Assets

Place all image assets in `media/` and the signed APK in `files/`.

## Required Images

| File | Dimensions | Format | Notes |
|------|-----------|--------|-------|
| `media/icon_512.png` | 512 x 512 | PNG | App icon — must match your adaptive icon |
| `media/banner_1200x600.png` | 1200 x 600 | PNG/JPG | Store listing banner |
| `media/screenshot_chat.png` | 1920 x 1080 (or 1080 x 1920) | PNG | Chat screen with neural card visible |
| `media/screenshot_wallet.png` | 1920 x 1080 (or 1080 x 1920) | PNG | Wallet tab showing balances |
| `media/screenshot_neural.png` | 1920 x 1080 (or 1080 x 1920) | PNG | MEA grid / neural activity view |
| `media/screenshot_payment.png` | 1920 x 1080 (or 1080 x 1920) | PNG | Payment sheet with currency selector |

### Screenshot Rules
- Minimum 4 screenshots (or 3 screenshots + 1 video)
- All must be at least 1080px in BOTH width and height
- All must have **consistent orientation** (all landscape OR all portrait)
- Must show actual app functionality (no mockups)

## Optional

| File | Dimensions | Notes |
|------|-----------|-------|
| `media/feature_1200x1200.png` | 1200 x 1200 | Needed for Editor's Choice consideration |
| `media/demo.mp4` | 1080p | Demo video (counts toward 4 minimum) |

## APK

| File | Notes |
|------|-------|
| `files/app-release.apk` | Signed release APK from `eas build --profile dapp-store --platform android` |

The APK must be signed with a **dedicated keystore** (not the debug keystore, and not your Google Play keystore).
