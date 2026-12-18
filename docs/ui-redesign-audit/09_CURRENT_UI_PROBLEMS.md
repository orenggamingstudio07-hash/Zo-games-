# 09 — Current UI/UX Problems

## Critical Priority
1. **Non-Gaming-Studio / Betting-App Visual Identity (`tailwind.config.js`, `MainLayout.jsx`, `HomePage.jsx`)**:
   - Oversaturated purple (`#100019`, `#310C49`) + neon pink/green/gold + "Astro" / "Live TV" tabs + 3D toy `PLAY` button create a casual lottery/betting feel rather than a trustworthy competitive gaming studio.
2. **Broken / Placeholder Core Competitive Screens (`App.jsx`, `FeaturePages.jsx`)**:
   - `/leaderboard`, `/friends`, and `/support` all share `SimpleInfoPage`, rendering raw `JSON.stringify` on `/friends` and static `"Everything is up to date."` on `/support`.
   - `/rewards` routes to `WalletPage`, leaving the backend's 7-day daily reward claim API (`RewardService`) completely inaccessible in UI.
3. **Abrupt Light-Theme Break on Wallet (`FeaturePages.jsx` `WalletPage`)**:
   - Clicking the diamond balance opens a bright `#f4f1f8` white page outside `MainLayout`, breaking brand continuity and trust during financial/virtual-currency actions.
4. **Missing Real-Money & Trust Foundations (`User.java`, `WalletPage`, `AuthPages.jsx`)**:
   - No KYC, no 18+ age gate, no responsible gaming limits, no real payment gateway, and no trust/security indicators.

## High Priority
5. **Mobile Ranks/Leaderboard Drawer Hidden on Phones (`PlayGamePage.jsx:318`)**:
   - `hidden sm:inline-flex` on the `Ranks` button prevents `< 640px` mobile users from viewing game instructions, leaderboards, or recent results inside the player.
6. **Poor Game Discoverability on Home (`HomePage.jsx:178-193`)**:
   - `GAME CATEGORIES` grid renders bare `3:4` posters with zero text (no game title, genre, rating, or `Unity`/`HTML5` badge).
7. **Inconsistent Card Aspect Ratios & Cropping (`HomePage.jsx`, `GamesAndDetailsPages.jsx`)**:
   - Uses 4 different aspect ratios (`4:5`, `3:4`, `4:3`, `1:1`) for the same portrait game banners (`745×1024`), causing vertical cropping on `GamesPage` (`4:3`) and Random `PLAY` (`1:1`).
8. **Missing `viewport-fit=cover` & Bottom Nav Safe-Area (`index.html`, `MainLayout.jsx:203`)**:
   - Mobile floating bottom nav lacks `env(safe-area-inset-bottom)` padding, and `index.html` lacks `viewport-fit=cover`.
9. **Touch Targets Below `44×44px` (`MainLayout.jsx`, `WalletPage`, `GameControls.jsx`)**:
   - Mobile `LOGIN` pill, notification bell, wallet back button (`h-8 w-8`), and player icon buttons (`p-2`) are smaller than `44×44px`.

## Medium Priority
10. **Tablet (`768×1024`) Layout Uses Mobile Chrome (`MainLayout.jsx`, `HeroCarousel.jsx`)**:
    - Breakpoint switch is `lg:` (`1024px`), so `768×1024` tablets receive the 2-row mobile header, floating bottom nav, and oversized `4:3` mobile hero banner.
11. **Missing Loading & Error States on Secondary Pages (`GamesPage`, `TournamentsPage`, `WalletPage`)**:
    - No skeleton loaders or retry states; failed requests silently show empty lists.
12. **446 MB Duplicate Game Folders & Unoptimized Mobile Banners (`frontend/public/`)**:
    - 8 duplicate game folders and `400–564 KB` mobile JPG banners inflate build/deploy size and slow mobile first-paint.
13. **WebSocket CORS Mismatch (`WebSocketConfig.java:35`)**:
    - Exact origin matching blocks LAN IP SockJS connections (`192.168.*`), unlike `SecurityConfig.java`.

## Low Priority
14. **Underutilized `framer-motion` (`HomePage.jsx`)**:
    - Installed as a dependency but only used for one `whileHover` scale on `TOP GAMES`.
15. **Generic Chat & Profile UX (`FeaturePages.jsx`)**:
    - `ChatPage` labels every conversation `"Chat Room"` with no STOMP live subscription; `ProfilePage` is read-only.
16. **Missing Raster Cover Art for 5 Built-in Games (`GameArtwork.jsx`)**:
    - Built-in React games show basic vector SVGs next to high-res raster covers of Unity games.
