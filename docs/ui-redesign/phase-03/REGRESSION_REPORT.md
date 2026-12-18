# Phase 3 — Regression Report

## 1. Automated Tests & Production Build
- **Vitest (`npm test`)**: **7 / 7 passed** (`5` existing + `2` new Phase 3 homepage component tests in [PlayVerse.test.jsx](file:///e:/Zo-games-/frontend/src/components/PlayVerse.test.jsx), `2.52s`).
- **Production Build (`npm run build`)**: **Passed** (`8.49s`, `1,696` modules).
- **Backend / Admin / Unity SDK**: Untouched (`0` changes).

## 2. All 15 Games Verification (Paced)

| # | `gameCode` | Type | Elapsed | Iframe / Internal | Error? | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `TIC_TAC_TOE` | REACT | `670–750ms` | Internal | No | **PASS** |
| 2 | `MEMORY_MATCH` | REACT | `~680ms` | Internal | No | **PASS** |
| 3 | `SNAKES_AND_LADDERS` | REACT | `~680ms` | Internal | No | **PASS** |
| 4 | `LUDO` | REACT | `~680ms` | Internal | No | **PASS** |
| 5 | `BUBBLE_SHOOTER` | REACT | `~680ms` | Internal | No | **PASS** |
| 6 | `SUBWAY_SURF` | UNITY_WEBGL | `~1900ms` | Iframe | No | **PASS** |
| 7 | `LUDO_ONLINE` | UNITY_WEBGL | `~1950ms` | Iframe | No | **PASS** |
| 8 | `MONSTER_SURVIVAL` | UNITY_WEBGL | `~1950ms` | Iframe | No | **PASS** |
| 9 | `FLY_FOR_FUN` | UNITY_WEBGL | `~2700ms` | Iframe | No | **PASS** |
| 10 | `ROAD_CROSS_ULTRA` | UNITY_WEBGL | `~1950ms` | Iframe | No | **PASS** |
| 11 | `CAREER_RUSH` | UNITY_WEBGL | `~2000ms` | Iframe | No | **PASS** |
| 12 | `FRUIT_NINJA` | UNITY_WEBGL | `~2000ms` | Iframe | No | **PASS** |
| 13 | `BALLOON_POPPING` | UNITY_WEBGL | `~2000ms` | Iframe | No | **PASS** |
| 14 | `ZODIAC_RUNNER` | UNITY_WEBGL | `~2000ms` | Iframe | No | **PASS** |
| 15 | `LOTTERY_NUMBERS` | HTML5 | `~1950ms` | Iframe | No | **PASS** |

- **Interactive Homepage Checks**: Hero carousel switching (`heroChanged: true`), Category filtering (`ARCADE_FILTERED: true`), Large balance (`9,876,543,210`) with `0` overflow, and `/home` `500` `ErrorState` verified (`errorStateVisible: true`).
