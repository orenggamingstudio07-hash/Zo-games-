# 10 — Redesign Readiness Assessment

## 1. Preserve vs. Redesign vs. Refactor

| Category | Components / Modules | Rationale |
| :--- | :--- | :--- |
| **Preserve (Do Not Disturb)** | `services/api.js`, `redux/store.js`, `GameSessionManager.js`, `UnityBridge.js`, `HTML5GameBridge.js`, `GamePlayer.jsx`, `UnityGamePlayer.jsx`, `HTML5GamePlayer.jsx`, `GameFullscreen.jsx`, and all 5 games in `src/games/*` | Core auth/refresh, WebGL/HTML5 iframe bridging, session heartbeats, and playable game engines are already working and tested. |
| **Safe Visual Redesign** | `tailwind.config.js`, `index.css`, `index.html`, `MainLayout.jsx`, `NavIcons.jsx`, `HeroCarousel.jsx`, `HomePage.jsx`, `GamesAndDetailsPages.jsx`, `AuthPages.jsx`, `GameArtwork.jsx`, `GameControls.jsx`, `GameLoadingScreen.jsx`, `GameErrorScreen.jsx`, `GameResultModal.jsx` | Purely presentational or thin wrappers over working REST endpoints. |
| **Structural Refactoring Required** | `FeaturePages.jsx` (split into dedicated `WalletPage`, `RewardsPage`, `TournamentsPage`, `LeaderboardPage`, `FriendsPage`, `ChatPage`, `ProfilePage`, `SupportPage`), `PlayGamePage.jsx` (expose Ranks drawer on `< 640px` mobile), `App.jsx` (replace `SimpleInfoPage` placeholders) | Monolithic `FeaturePages.jsx` mixes unrelated features and uses `SimpleInfoPage` as a placeholder for 4 routes. |

---

## 2. Functional Dependencies & Regression Risks
- **Do Not Break**:
  - `GameSessionManager` `sessionId` query params and `postMessage` origin checks in `UnityGamePlayer` / `HTML5GamePlayer`.
  - `X-Idempotency-Key` / `idempotencyKey` on `/game-sessions/{id}/finish`, `/matches/complete`, and `/wallet/purchase`.
  - `requestAppFullscreen()` user-gesture call on `/play/:gameCode` links.
- **Regression Risks**:
  - Moving `WalletPage` back inside `MainLayout` must preserve the sticky bottom CTA and safe-area padding without colliding with mobile bottom nav.
  - Replacing `DevDataSeeder` game slugs or `gameCode` values would break `GameArtwork.jsx` and `/games/:slug` lookups.

---

## 3. Required New Visual Assets & Technical Blockers
- **New Assets Needed**:
  - SVG Studio Brand Logo + Favicon.
  - Consistent `3:4` or `16:9` raster cover art for the 5 built-in games (`TIC_TAC_TOE`, `MEMORY_MATCH`, `SNAKES_AND_LADDERS`, `LUDO`, `BUBBLE_SHOOTER`).
  - Compressed WebP hero banners (`< 150 KB` mobile) and trust/compliance badges (18+, Fair Play, Secure Wallet).
- **Technical Blockers**:
  1. **Chrome DevTools (`DevToolsActivePort`)** is unavailable on this host, blocking automated browser visual/screenshot verification until enabled.
  2. **Local MongoDB is Standalone** (not `rs0`), which blocks `@Transactional` multi-document writes if enabled; Docker Compose (`rs0`) or Atlas is required for transaction testing.
  3. **Real-Money Aesthetic vs. Backend Capability**: Backend currently has no payment gateway, no withdrawal endpoint, no KYC, and all 10 external Unity/HTML5 games are `practiceModeOnly: true`.

---

## 4. Recommended Implementation Phases
1. **Phase 1 — Design System & Mobile-First App Shell**: New studio color tokens, typography (`Space Grotesk`/`Oxanium` + `Inter` + `JetBrains Mono`), `viewport-fit=cover`, responsive `MainLayout` (mobile bottom nav + tablet/desktop sidebar/topbar).
2. **Phase 2 — Home, Catalogue & Game Details**: Cinematic Hero Showcase, uniform card aspect ratio with titles/badges/hover states, skeleton loaders, and custom cover art for all 15 playable games.
3. **Phase 3 — Competitive Hub & Wallet Unification**: Split `FeaturePages.jsx`, redesign dark-themed `WalletPage` + `RewardsPage` (wiring `GET /rewards/daily` & `POST /rewards/daily/claim`), proper `LeaderboardPage`, `TournamentsPage`, `ProfilePage`, and `SupportPage`.
4. **Phase 4 — Game Player HUD & Asset Cleanup**: Mobile-accessible Ranks drawer in `PlayGamePage.jsx`, studio HUD polish, and removal of the ~446 MB duplicate game folders.
