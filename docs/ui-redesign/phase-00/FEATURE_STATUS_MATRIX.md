# Phase 0 — Existing Feature Status Matrix

| Feature | Classification | Evidence & Actual Behavior |
| :--- | :--- | :--- |
| **Authentication (Email/Username)** | **WORKING** | Verified live login (`demo1@playverse.local`) via `POST /api/v1/auth/login`; JWT stored in `localStorage` & Redux. OTP backend endpoints exist (`/send-otp`, `/verify-otp`), but frontend has no OTP UI and no SMS provider is wired. |
| **Session Refresh** | **WORKING** | Single-flight `/auth/refresh` interceptor in `frontend/src/services/api.js` rotates SHA-256 hashed refresh tokens. |
| **Wallet Balance** | **WORKING** | `GET /api/v1/wallet` returns `diamondBalance` (`125` for `demo1`); synced across `MainLayout` and `WalletPage`. |
| **Virtual Diamond Transactions** | **WORKING** | `GET /api/v1/wallet/bundles`, `POST /api/v1/wallet/purchase` (mock instant credit with `idempotencyKey`), and `GET /api/v1/wallet/transactions` all work. **No real-money deposits, withdrawals, or payment gateway.** |
| **Tournament Discovery** | **WORKING** | `GET /api/v1/tournaments` returns 5 seeded `REGISTRATION_OPEN` tournaments rendered on `TournamentsPage`. |
| **Tournament Registration** | **PARTIAL** | `POST /api/v1/tournaments/{id}/join` creates `TournamentEntry` and increments `registeredPlayers`, but does not enforce `maxPlayers`, tournament status, or entry fees. No bracket/details UI. |
| **Rewards (Daily Claim)** | **PARTIAL** | Backend `RewardService` (`GET /rewards/daily`, `POST /rewards/daily/claim`) is complete, but frontend `/rewards` routes to `WalletPage` with **no daily reward UI**. |
| **Game History** | **WORKING** | `GET /api/v1/game-sessions/history` populates `RECENTLY PLAYED` on `HomePage` and `Recent Results` in `PlayGamePage` drawer. |
| **Game Sessions** | **WORKING** | `start` -> `heartbeat` (30s) -> `finish` / `exit` verified; enforces `MAX_STARTS_PER_MINUTE = 10` (`429` on burst). |
| **User Profile** | **PARTIAL** | `ProfilePage` displays read-only Redux `user` stats (`playerId`, `level`, `xp`, `totalGames`, `totalWins`); no edit profile, avatar upload, or settings UI. |
| **Leaderboards** | **PLACEHOLDER** | `/leaderboard` uses `SimpleInfoPage` rendering raw `GET /leaderboards/all-time` rows without rank numbers or score/XP columns. Per-game drawer leaderboard works but is empty for `practiceModeOnly` games. |
| **Friends** | **PLACEHOLDER** | `/friends` uses `SimpleInfoPage` rendering `JSON.stringify(it)` for `Friendship` records; no user search or friend request UI. |
| **Support** | **PLACEHOLDER** | `/support` uses `SimpleInfoPage` with no `endpoint` prop, showing static `"Everything is up to date."` (`SupportTicket` backend unused). |
| **Direct `/api/v1/banners`** | **BROKEN** | Permitted in `SecurityConfig.java:68`, but unmapped in controllers; returns HTTP `500` (`INTERNAL_ERROR`). Banners work inside `GET /api/v1/home`. |
| **KYC / Age Gate / Cashout** | **NOT IMPLEMENTED** | Zero KYC, 18+ age verification, responsible gaming limits, or fiat deposit/withdrawal functionality. |
