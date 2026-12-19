# Phase 1 — Regression Report

## 1. Automated Build & Unit Tests
- **Frontend Vitest (`npm test`)**: **5 / 5 passed** (`src/components/PlayVerse.test.jsx`, `2.42s`).
- **Frontend Production Build (`npm run build`)**: **Passed** (`5.08s`, `2,037` modules).
- **Production Exclusion Check**: `Select-String -Path dist\assets\*.js -Pattern "ZO Fusion Design System" -Quiet` returned **`False`**, confirming `/dev/design-system` (`DesignSystemPreview.jsx`) is excluded from production bundles.
- **Backend / Admin / Unity SDK**: Untouched (`0` changes).

## 2. Functional Smoke Tests (Playwright)
- **Authentication (`POST /api/v1/auth/login`)**: **PASS** (`demo1@playverse.local` logged in and redirected to `/`).
- **Virtual Wallet (`GET /api/v1/wallet`, `/wallet`)**: **PASS** (`BUY DIAMONDS` and virtual diamond balance rendered).
- **Game Discovery (`/games`)**: **PASS** (rendered cleanly with zero overflow).

## 3. All 15 Games Verification (Paced to Respect `10/min` Rate Limit)

| # | `gameCode` | Type | Elapsed | Iframe / Internal | Error? | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `TIC_TAC_TOE` | REACT | `747ms` | Internal | No | **PASS** |
| 2 | `MEMORY_MATCH` | REACT | `688ms` | Internal | No | **PASS** |
| 3 | `SNAKES_AND_LADDERS` | REACT | `684ms` | Internal | No | **PASS** |
| 4 | `LUDO` | REACT | `687ms` | Internal | No | **PASS** |
| 5 | `BUBBLE_SHOOTER` | REACT | `674ms` | Internal | No | **PASS** |
| 6 | `SUBWAY_SURF` | UNITY_WEBGL | `1897ms` | Iframe | No | **PASS** |
| 7 | `LUDO_ONLINE` | UNITY_WEBGL | `1980ms` | Iframe | No | **PASS** |
| 8 | `MONSTER_SURVIVAL` | UNITY_WEBGL | `1931ms` | Iframe | No | **PASS** |
| 9 | `FLY_FOR_FUN` | UNITY_WEBGL | `2849ms` | Iframe | No | **PASS** |
| 10 | `ROAD_CROSS_ULTRA` | UNITY_WEBGL | `1931ms` | Iframe | No | **PASS** |
| 11 | `CAREER_RUSH` | UNITY_WEBGL | `1983ms` | Iframe | No | **PASS** |
| 12 | `FRUIT_NINJA` | UNITY_WEBGL | `1978ms` | Iframe | No | **PASS** |
| 13 | `BALLOON_POPPING` | UNITY_WEBGL | `2002ms` | Iframe | No | **PASS** |
| 14 | `ZODIAC_RUNNER` | UNITY_WEBGL | `2037ms` | Iframe | No | **PASS** (Retested cleanly with pacing!) |
| 15 | `LOTTERY_NUMBERS` | HTML5 | `1925ms` | Iframe | No | **PASS** |

## 4. Known Unresolved Baseline Bugs (Assigned to Later Phases)
- `GET /api/v1/banners` HTTP `500` -> **Backend/API cleanup phase**
- `1024×768` desktop header overflow (`+68px`) -> **Phase 2 (App Shell)**
- Mobile header height `150px` -> **Phase 2 (App Shell)**
- Hidden mobile `Ranks` control (`< 640px`) -> **Phase 3 (Player HUD)**
- Light-mode `WalletPage` background -> **Phase 3 (Wallet & Competitive)**
- Tournament `maxPlayers`/entry-fee enforcement -> **Future Backend / Phase 3**
