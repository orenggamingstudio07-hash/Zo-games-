# Phase 0 — Regression Checklist

Every Phase 1+ PR/step must verify these non-negotiable functional invariants:

## 1. Authentication & Session
- [ ] `POST /api/v1/auth/login` stores `pv_access_token`, `pv_refresh_token`, `pv_user` and hydrates Redux `auth`.
- [ ] `POST /api/v1/auth/register` creates account and sets initial `100` diamond balance.
- [ ] Axios `401` single-flight refresh interceptor (`frontend/src/services/api.js`) retries failed requests cleanly.
- [ ] `<Protected>` routes (`/wallet`, `/rewards`, `/chat`, `/friends`, `/notifications`, `/profile`) redirect unauthenticated users to `/login`.

## 2. Game Launch & Session Lifecycle
- [ ] All 5 internal React games (`TIC_TAC_TOE`, `MEMORY_MATCH`, `SNAKES_AND_LADDERS`, `LUDO`, `BUBBLE_SHOOTER`) launch for guests and logged-in users and post results to `/matches/complete`.
- [ ] All 10 external Unity/HTML5 games fetch `/unity/games/{gameCode}/config`, require login on `/play/:gameCode`, start `/game-sessions/start`, send 30s `/heartbeat`, and call `/exit` or `/finish` with `idempotencyKey`.
- [ ] `UnityGamePlayer` and `HTML5GamePlayer` preserve `sessionId`, `gameCode`, `loader`, and `v` query params and `postMessage` origin checks.
- [ ] `requestAppFullscreen()` continues to fire on user click when launching `/play/:gameCode`.

## 3. Virtual Wallet & Tournaments
- [ ] Diamond balance in header updates immediately after `WalletPage` bundle purchase or internal game completion.
- [ ] `WalletPage` continues to use `idempotencyKey` on `POST /wallet/purchase`.
- [ ] No real-money deposits, withdrawals, INR cashout claims, or fabricated KYC/certification badges are introduced.
- [ ] `TournamentsPage` `Join Free` button calls `POST /tournaments/{id}/join`.

## 4. Build & Test Gates
- [ ] `.\mvnw.cmd test` in `backend/` passes (`11/11`+).
- [ ] `npm test` in `frontend/` passes (`5/5`+).
- [ ] `npm run build` in `frontend/` and `admin-panel/` succeed with zero errors.
