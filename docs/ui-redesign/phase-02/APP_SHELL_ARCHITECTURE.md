# Phase 2 — App Shell Architecture

`MainLayout.jsx` has been refactored into a modular, mobile-first **ZO Fusion — Competitive Edition** application shell while preserving the `{ MainLayout }` export contract for all existing pages.

## Component Structure (`frontend/src/components/layout/`)

| Component | File | Responsibility |
| :--- | :--- | :--- |
| `MainLayout` | [MainLayout.jsx](file:///e:/Zo-games-/frontend/src/components/layout/MainLayout.jsx) | Top-level shell coordinator: manages `drawerOpen` state, `menuBtnRef` focus return, `#F4F6FA` page container (`max-w-[1280px]`), desktop footer (with `PLAYVERSE` reference preserved), and renders `MobileHeader`, `DesktopHeader`, `NavigationDrawer`, and `BottomNavigation`. |
| `MobileHeader` | [MobileHeader.jsx](file:///e:/Zo-games-/frontend/src/components/layout/MobileHeader.jsx) | Single-row `57px` (`h-14` + 1px border) sticky header on `< 1024px` (`lg:hidden`): menu trigger, `ZO Games` brand mark, expandable `SearchInput`, Notifications link (auth), and Profile avatar / `Sign In` CTA. Zero duplicate wallet rows. |
| `DesktopHeader` | [DesktopHeader.jsx](file:///e:/Zo-games-/frontend/src/components/layout/DesktopHeader.jsx) | Compact `64px` (`h-16`) sticky header on `>= 1024px`: `ZO Games` brand, 5 primary `NavLink`s (`Home`, `Games`, `Tournaments`, `Ranks`, `Chat`), responsive `SearchInput` (`w-40 xl:w-56`), virtual diamond pill, sound toggle, notifications, drawer button, and account dropdown / `Sign In`. |
| `BottomNavigation` | [BottomNavigation.jsx](file:///e:/Zo-games-/frontend/src/components/layout/BottomNavigation.jsx) | Fixed 5-column mobile bottom bar (`Home`, `Games`, `Events`, `Wallet`, `Profile`) on `< 1024px` with `zo-safe-bottom` (`env(safe-area-inset-bottom)`), Royal Blue active state (`text-zo-primary`), and Slate inactive state (`text-zo-textMuted`). |
| `NavigationDrawer` | [NavigationDrawer.jsx](file:///e:/Zo-games-/frontend/src/components/layout/NavigationDrawer.jsx) | Slide-over drawer with `bg-zo-navy` user identity header, scrollable primary & secondary route lists (explicitly badging `Legacy`/`Basic`/`Static` placeholders), sticky `Sign Out` / `Sign In` footer, `Escape`/backdrop dismissal, focus return, and `body` scroll lock. |
| `WalletPreview` | [WalletPreview.jsx](file:///e:/Zo-games-/frontend/src/components/layout/WalletPreview.jsx) | Compact virtual diamond summary card supporting `authenticated`, `unauthenticated`, `loading`, `error`, `zero`, and `large balance` states with `tabular-nums` (`.zo-numeric`). |
