# Phase 3 — Homepage Data Mapping & Preserved Features

## 1. Data Sources (`GET /api/v1/home` + Authenticated Endpoints)
- **Hero Banners**: `home.banners` (avoids broken direct `GET /api/v1/banners`).
- **Featured Games**: `home.topGames` (real `name`, `category`, `slug`, `gameCode`, `practiceModeOnly`, `badge`).
- **Recently Played**: `GET /api/v1/game-sessions/history` (authenticated only; omitted for guests).
- **Tournaments**: `home.tournaments` (real `name`, `gameCode`, `status`, `startDate`, `rewardPoolDiamonds`, `registeredPlayers`, `maxPlayers`).
- **Categories & Discover**: `home.categories` + `GET /api/v1/games/category/{code}`.

## 2. Replaced Legacy Homepage Sections (Preservation Audit)
- **`LET'S SOCIALIZE` purple avatar strip**: Replaced on homepage to prioritize game discovery. User social/friends functionality remains accessible via `/friends` and `/chat` in `NavigationDrawer` and `DesktopHeader`.
- **Random `PLAY` 3D orange arcade button + 8-icon grid**: Replaced by `FeaturedGamesSection` and `CategoryDiscoverSection` with direct `Play` / `Play Now` CTAs on every game card. All 15 games remain directly launchable.
- **`rank-outline` decorative numbers (`1..10`)**: Removed because they were display-order indices rather than competitive player rankings and hurt cover readability.
