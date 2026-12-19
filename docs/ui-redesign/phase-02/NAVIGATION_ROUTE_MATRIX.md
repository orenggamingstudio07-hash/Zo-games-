# Phase 2 — Navigation Route Matrix

Every destination in `DesktopHeader`, `BottomNavigation`, and `NavigationDrawer` maps strictly to verified existing routes in [App.jsx](file:///e:/Zo-games-/frontend/src/App.jsx).

| Label | Route | Auth Guard | Shell Placement | Actual Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **Home** | `/` | Public | Mobile Bottom Nav, Desktop Header, Drawer | Working (Minimal Phase 2 shell + `WalletPreview` integration) |
| **Games / All Games** | `/games` | Public | Mobile Bottom Nav, Desktop Header, Drawer | Working (`GamesPage`, supports `?q=`) |
| **Events / Tournaments** | `/tournaments` | Public | Mobile Bottom Nav, Desktop Header, Drawer | Working (`TournamentsPage`) |
| **Wallet / Virtual Wallet** | `/wallet` | Protected | Mobile Bottom Nav, Desktop Header Pill, Drawer | Working (`WalletPage` — legacy light UI until Phase 6) |
| **Profile** | `/profile` | Protected | Mobile Bottom Nav, Mobile/Desktop Avatar, Drawer | Partial (`ProfilePage` read-only stats) |
| **Rewards** | `/rewards` | Protected | Drawer (`Legacy` badge) | Legacy route pointing to `WalletPage` |
| **Leaderboards / Ranks** | `/leaderboard` | Public | Desktop Header, Drawer (`Basic` badge) | Placeholder (`SimpleInfoPage`) |
| **Friends** | `/friends` | Protected | Drawer (`Basic` badge) | Placeholder (`SimpleInfoPage` raw JSON) |
| **Chat** | `/chat` | Protected | Desktop Header, Drawer | Partial (`ChatPage` REST) |
| **Notifications** | `/notifications` | Protected | Mobile/Desktop Bell (auth), Drawer | Partial (`SimpleInfoPage`) |
| **Help & Support** | `/support` | Public | Drawer (`Static` badge), Desktop Footer | Placeholder (`SimpleInfoPage` static text) |
