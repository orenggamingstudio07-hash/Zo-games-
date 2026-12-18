# Phase 3 — Homepage Architecture

`HomePage.jsx` has been refactored into focused, maintainable **ZO Fusion — Competitive Edition** storefront sections using Phase 1 UI primitives and Phase 2 shell components.

## Section Order (Mobile-First)
1. **Compact Mobile Header** (`57px`, Phase 2 `MobileHeader`)
2. **Cinematic Hero Showcase** ([HeroCarousel.jsx](file:///e:/Zo-games-/frontend/src/components/home/HeroCarousel.jsx)) — Reserved height (`196px` at `320px`, `216px` at `360–430px`, `260px` tablet, `320px` desktop), Midnight Navy gradient scrim, `badgeText`, `title`, `subtitle`, single primary CTA, touch swipe (`touch-pan-y`), focus/hover pause, reduced-motion support.
3. **Compact Wallet Preview** ([WalletPreview.jsx](file:///e:/Zo-games-/frontend/src/components/layout/WalletPreview.jsx)) — Actual virtual diamond balance (`View Wallet`) or guest `Sign In`.
4. **Quick Access** ([QuickAccess.jsx](file:///e:/Zo-games-/frontend/src/components/home/QuickAccess.jsx)) — 4 evenly spaced destinations (`All Games`, `Events`, `Rewards`, `Ranks`).
5. **Continue Playing / Recently Played** ([ContinuePlaying.jsx](file:///e:/Zo-games-/frontend/src/components/home/ContinuePlaying.jsx)) — Shown only when authenticated with real session history (`GET /game-sessions/history`).
6. **Featured Games** ([FeaturedGamesSection.jsx](file:///e:/Zo-games-/frontend/src/components/home/FeaturedGamesSection.jsx)) — 2-column mobile grid (`4:3` `GameArtwork`, `Practice` badge, `Play` + `Info` actions).
7. **Competitive Events (Tournaments)** ([TournamentSection.jsx](file:///e:/Zo-games-/frontend/src/components/home/TournamentSection.jsx)) — `TournamentInfoCard` grid backed by `home.tournaments`.
8. **Category Filters & Discover Games** ([CategoryDiscoverSection.jsx](file:///e:/Zo-games-/frontend/src/components/home/CategoryDiscoverSection.jsx)) — `CategoryChip` strip + `GET /games/category/{code}` 2-column mobile grid.
9. **Fixed Bottom Navigation** (`BottomNavigation`) & Desktop Footer.
