# Phase 2 — Regression Report

## 1. Automated Tests & Production Build
- **Vitest (`npm test`)**: **5 / 5 passed** (`src/components/PlayVerse.test.jsx`, `2.40s`).
- **Production Build (`npm run build`)**: **Passed** (`5.12s`, `2,047` modules).
- **Backend / Admin / Unity SDK**: Untouched (`0` changes).

## 2. All 15 Games Verification (Paced)

| # | `gameCode` | Type | Elapsed | Iframe / Internal | Error? | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `TIC_TAC_TOE` | REACT | `704ms` | Internal | No | **PASS** |
| 2 | `MEMORY_MATCH` | REACT | `671ms` | Internal | No | **PASS** |
| 3 | `SNAKES_AND_LADDERS` | REACT | `671ms` | Internal | No | **PASS** |
| 4 | `LUDO` | REACT | `679ms` | Internal | No | **PASS** |
| 5 | `BUBBLE_SHOOTER` | REACT | `668ms` | Internal | No | **PASS** |
| 6 | `SUBWAY_SURF` | UNITY_WEBGL | `1875ms` | Iframe | No | **PASS** |
| 7 | `LUDO_ONLINE` | UNITY_WEBGL | `1953ms` | Iframe | No | **PASS** |
| 8 | `MONSTER_SURVIVAL` | UNITY_WEBGL | `1936ms` | Iframe | No | **PASS** |
| 9 | `FLY_FOR_FUN` | UNITY_WEBGL | `2717ms` | Iframe | No | **PASS** |
| 10 | `ROAD_CROSS_ULTRA` | UNITY_WEBGL | `1952ms` | Iframe | No | **PASS** |
| 11 | `CAREER_RUSH` | UNITY_WEBGL | `2080ms` | Iframe | No | **PASS** |
| 12 | `FRUIT_NINJA` | UNITY_WEBGL | `2039ms` | Iframe | No | **PASS** |
| 13 | `BALLOON_POPPING` | UNITY_WEBGL | `2065ms` | Iframe | No | **PASS** |
| 14 | `ZODIAC_RUNNER` | UNITY_WEBGL | `1951ms` | Iframe | No | **PASS** |
| 15 | `LOTTERY_NUMBERS` | HTML5 | `1961ms` | Iframe | No | **PASS** |

## 3. Unresolved Baseline Issues (Assigned to Later Phases)
- Direct `GET /api/v1/banners` `500` -> Backend issue
- Hidden mobile `Ranks` control (`PlayGamePage.jsx`) -> Phase 5
- Light-mode `WalletPage` styling -> Phase 6
- Tournament `maxPlayers`/fee enforcement -> Future backend review
- Homepage image payload (`5,588 KB`) & CLS (`0.2275` mobile) -> Phases 3, 4 & 10
