# ZO Games — Phase 0: Redesign Baseline & Browser Verification Report

**Status**: **PASS**
**Date**: 2026-12-18
**Project Path**: `E:\Zo-games-`
**Design Direction**: ZO Fusion — Competitive Edition ([ZO_FUSION_DESIGN_CONTRACT.md](file:///e:/Zo-games-/docs/ui-redesign/ZO_FUSION_DESIGN_CONTRACT.md))

---

## 1. Git Baseline & Source Integrity
- **Branch**: `main`
- **Commit Hash**: `e5f821b364f25aebab0c6b02fdc599919bcbf4cd`
- **Baseline Tag Created**: `baseline/phase-0-pre-redesign`
- **Preserved Working Tree**: `admin-panel/package-lock.json`, `frontend/package-lock.json`, `docs/ui-redesign-audit/`
- **Source Code Changes**: **None** (`backend/src`, `frontend/src`, `admin-panel/src`, `unity-sdk` completely untouched).

## 2. Browser Verification & Artifacts
- **Isolated Browser**: Google Chrome `159.0.8154.59` via `playwright-core` in an isolated scratch workspace (`pw-audit`), leaving the user's personal Chrome profile and `E:\Zo-games-` dependencies untouched.
- **Screenshots Captured**: **48 PNGs** across `screenshots/mobile/` (`25`), `screenshots/tablet/` (`3`), `screenshots/desktop/` (`20`).
- **Walkthrough Videos Recorded**: **4 `.webm` recordings** in `docs/ui-redesign/phase-00/recordings/`:
  - `mobile-homepage-walkthrough.webm`
  - `mobile-game-discovery-launch.webm`
  - `mobile-wallet-tournament.webm`
  - `desktop-homepage-walkthrough.webm`

## 3. Summary of Key Baseline Findings
1. **Responsive**: `1024×768` exhibits `+68px` horizontal overflow (`scrollWidth: 1092px`). Mobile header is `150px` tall on `320–375px` screens, and `22/63` interactive controls are `< 44px`.
2. **Performance**: Homepage loads `~5.5 MB` of images and exhibits high CLS (`0.2093` mobile, `0.3242` desktop). `~446 MB` of duplicate game folders sit in `frontend/public/games/`.
3. **Games**: All 5 React games and 9/10 Unity/HTML5 games launched cleanly in sequential testing; the 10th (`ZODIAC_RUNNER`) hit `429 RATE_LIMITED` (`MAX_STARTS_PER_MINUTE = 10`).
4. **Bugs & Placeholders**: `GET /api/v1/banners` returns HTTP `500` (`INTERNAL_ERROR`); `/leaderboard`, `/friends`, `/support` use `SimpleInfoPage` placeholders; `/rewards` routes to `WalletPage`.

## 4. Phase 0 Reports
- [BROWSER_SETUP.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/BROWSER_SETUP.md)
- [RESPONSIVE_BASELINE.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/RESPONSIVE_BASELINE.md)
- [GAME_FUNCTIONALITY_BASELINE.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/GAME_FUNCTIONALITY_BASELINE.md)
- [FEATURE_STATUS_MATRIX.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/FEATURE_STATUS_MATRIX.md)
- [PERFORMANCE_BASELINE.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/PERFORMANCE_BASELINE.md)
- [API_BASELINE.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/API_BASELINE.md)
- [REGRESSION_CHECKLIST.md](file:///e:/Zo-games-/docs/ui-redesign/phase-00/REGRESSION_CHECKLIST.md)
