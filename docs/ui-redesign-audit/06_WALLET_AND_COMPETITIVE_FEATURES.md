# 06 — Wallet and Competitive Gaming Functionality Audit

## 1. Virtual Economy & Wallet Status

| Feature | Backend Status | Frontend Status | Real-Money / Gateway? | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Wallet Balance** | **Complete** (`WalletService.getOrCreateWallet`, `GET /api/v1/wallet`) | **Complete** (`MainLayout` pill, `WalletPage`, Redux `diamondBalance`) | Virtual Diamonds only (100 initial grant) | Uses `@Transactional` in `WalletService.java` (requires MongoDB replica set `rs0` for multi-doc ACID). |
| **Diamond Bundles Purchase** | **Complete (Mock Credit)** (`GET /wallet/bundles`, `POST /wallet/purchase`) | **Complete** (`WalletPage` in `FeaturePages.jsx`) | **No payment gateway** | `POST /wallet/purchase` immediately credits `bundle.getDiamonds()` using `idempotencyKey` without payment verification. |
| **Deposit (INR / Fiat)** | **Missing** | **Missing** | None | No Razorpay, Stripe, UPI, or Cashfree integration exists. |
| **Withdrawal (Cashout)** | **Missing** | **Missing** | None | Footer explicitly states: *"Virtual diamonds have no cash value."* |
| **Transaction History** | **Complete** (`GET /api/v1/wallet/transactions`, paginated) | **Complete** (Collapsible list in `WalletPage`) | Virtual ledger | Records `transactionId`, `transactionType`, `balanceBefore`, `balanceAfter`, `idempotencyKey`. |
| **Daily Login Rewards** | **Complete** (`RewardService`, `GET /rewards/daily`, `POST /rewards/daily/claim`) | **Missing** | Virtual Diamonds | `/rewards` route in `App.jsx` renders `WalletPage` instead of a daily reward claim UI. |

---

## 2. Competitive Gaming & Tournament Status

| Feature | Backend Status | Frontend Status | Notes / Gaps |
| :--- | :--- | :--- | :--- |
| **Tournaments Listing** | **Complete** (`GET /api/v1/tournaments`) | **Partial** (`TournamentsPage`) | Lists 5 seeded `REGISTRATION_OPEN` tournaments for the 5 internal games. |
| **Tournament Registration** | **Partial** (`POST /api/v1/tournaments/{id}/join`) | **Partial** (`Join Free` button) | **Gap**: `WalletAndRewardController.joinTournament` increments `registeredPlayers` without checking `maxPlayers`, tournament `status`, or deducting any entry fee. |
| **Entry Fees & Prize Pools** | **Model fields only** (`Tournament.rewardPoolDiamonds`) | **Display only** (`Pool: X Diamonds`) | `Tournament.java` does **not** have an `entryFeeDiamonds` field; no prize settlement/payout job exists. |
| **Match History** | **Complete** (`GET /api/v1/matches/history`, `GET /api/v1/game-sessions/history`) | **Partial** (`HomePage` Recently Played, `PlayGamePage` drawer) | Internal games use `/matches/complete`; Unity/HTML5 games use `/game-sessions/*`. |
| **Leaderboards** | **Complete** (`GET /api/v1/leaderboards/{periodOrGameCode}`) | **Partial / Placeholder** (`SimpleInfoPage` on `/leaderboard`; drawer on `PlayGamePage`) | Global `/leaderboard` renders raw `SimpleInfoPage` without rank/XP columns. Per-game leaderboard requires `VERIFIED` sessions (currently empty for `practiceModeOnly` games). |
| **Reward Settlement** | **Complete (Internal/Verified)** (`GameResultService` / `RoomAndMatchService`) | **Complete** | Awards `+20` Diamonds (win) or `+5` Diamonds (completion) + XP (`+50` / `+15`). |

---

## 3. Compliance, Trust & Responsible Gaming Controls

| Control | Status | Details |
| :--- | :--- | :--- |
| **KYC Verification** | **Missing** | `User.java` has `emailVerified` and `mobileVerified` booleans only; no PAN/Aadhaar/ID verification fields, endpoints, or UI. |
| **Age Verification (18+)** | **Missing** | `RegisterPage` asks only for `username`, `email`, `password`; no DOB or age gate. |
| **Geo / State Restrictions** | **Missing** | No IP geolocation or restricted-state check. |
| **Responsible Gaming Controls** | **Missing** | No deposit limits, daily spend caps, self-exclusion, or cool-off timers. |
| **Payment Gateway & Webhooks** | **Missing** | No payment order creation, signature verification, or webhook handlers. |
| **Error Handling & Idempotency** | **Complete (Backend)** | `WalletService` and `GameSessionService` enforce `idempotencyKey` uniqueness and return `ApiException` JSON codes (`INSUFFICIENT_DIAMONDS`, `DUPLICATE_FINISH`, `RATE_LIMITED`). |
