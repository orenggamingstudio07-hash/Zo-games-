# Phase 4A — Brand Migration Map

## 1. User-Facing Brand Audit (`PlayVerse` -> `ZO Games`)

| Location | Current String | Classification | Safe Phase 4B+ Action |
| :--- | :--- | :--- | :--- |
| `frontend/index.html:6` | `ZO Games — Competitive Gaming Platform` | Already ZO Games | Add `favicon.ico` / `zo-mark.svg` in `/assets/zo-games/brand/` |
| `frontend/src/pages/AuthPages.jsx:23` | `toast.success('Welcome back to PlayVerse!')` | User-facing copy | Update to `'Welcome back to ZO Games!'` |
| `frontend/src/pages/AuthPages.jsx:35` | `PLAYVERSE LOGIN` | User-facing heading | Update to `ZO Games Sign In` |
| `frontend/src/pages/AuthPages.jsx:44` | `New to PlayVerse?` | User-facing copy | Update to `New to ZO Games?` |
| `frontend/src/pages/AuthPages.jsx:78` | `JOIN PLAYVERSE` | User-facing heading | Update to `Join ZO Games` |
| `frontend/src/pages/PlayGamePage.jsx:255` | `Sign in to your PlayVerse account...` | User-facing copy | Update to `Sign in to your ZO Games account...` |
| `frontend/src/pages/FeaturePages.jsx:158` | `PLAYVERSE CHAMPIONSHIP` | Legacy Wallet banner | Migrate in Phase 6 (`WalletPage` redesign) |
| `frontend/src/components/unity/GameLoadingScreen.jsx:7` | `PV` emblem | User-facing player UI | Update to `ZO` emblem in Phase 5 |
| `frontend/src/components/layout/MainLayout.jsx:48` | `PLAYVERSE` footer span | Test dependency (`PlayVerse.test.jsx:26`) | Update test assertion alongside footer in Phase 4B/9 |
| `DevDataSeeder.java` (`PlayVerse LUDO Open #1`, etc.) | Database seeded tournament names | **Backend / DB data** | **Do NOT blind-replace**; preserve DB contracts |
| `com.playverse.*`, `PlayVerseBridge.jslib`, `PlayVerseSDK` | Internal Java packages & Unity/HTML5 SDK | **Internal namespaces** | **NEVER rename** (breaks SDK & backend) |

## 2. "Talk to Astrologer" (`/astro`) Feature Audit
- **Finding**: `AstroArticle` + `AstroPage` (`/astro`) + Banner `6b2500c8e1b1b050adce6806` (`Talk to Astrologer`) are legacy entertainment content carried over from the original portal template.
- **Recommendation**: Keep `/astro` route and `NavigationDrawer` link operational so nothing breaks, but **deprioritize** it out of the primary Hero Carousel in favor of competitive gaming banners (or place it in secondary discovery).
