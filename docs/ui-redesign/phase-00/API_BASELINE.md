# Phase 0 — API Baseline

All endpoints verified against the running Spring Boot backend at `http://localhost:5008/api/v1` (with MongoDB at `mongodb://localhost:27017/playverse`).

## 1. Public & Catalog Endpoints
| Endpoint | Method | Observed Status | Notes |
| :--- | :--- | :--- | :--- |
| `/api/v1/home` | `GET` | `200 OK` (`success: true`) | Returns `banners`, `topGames` (10), `trendingGames`, `categories`, `socialUsers`, `tournaments`, `leaderboard`, `dailyRewards`. |
| `/api/v1/games` | `GET` | `200 OK` | Returns 10 seeded external Unity/HTML5 games. |
| `/api/v1/games/category/{cat}` | `GET` | `200 OK` | Filters enabled games by category or `ALL`. |
| `/api/v1/games/{slug}` | `GET` | `200 OK` | Resolves by `slug` or `gameCode` (uppercase). |
| `/api/v1/search?q=` | `GET` | `200 OK` | Case-insensitive `name` search. |
| `/api/v1/banners` | `GET` | **`500 Internal Server Error`** | **Known Bug**: Permitted in `SecurityConfig.java:68`, but no controller maps `GET /api/v1/banners` (`GlobalExceptionHandler` returns `INTERNAL_ERROR`). |
| `/api/v1/tournaments` | `GET` | `200 OK` | Returns 5 seeded `REGISTRATION_OPEN` tournaments. |
| `/api/v1/wallet/bundles` | `GET` | `200 OK` | Returns 6 active virtual diamond bundles. |
| `/api/v1/leaderboards/{code}` | `GET` | `200 OK` | Returns top 10 XP users for `all-time`/`daily`/`weekly`/`monthly`, or verified session scores for a `gameCode`. |
| `/api/v1/unity/games/{code}/config` | `GET` | `200 OK` | Returns runtime config (`engine`, `gameUrl`, `orientation`, `aspectRatio`, `unityLoaderType`, `practiceModeOnly`). |

## 2. Authenticated Endpoints (JWT Bearer)
| Endpoint | Method | Contract Preserved? | Notes |
| :--- | :--- | :--- | :--- |
| `/api/v1/auth/login` | `POST` | Yes | Returns `accessToken`, `refreshToken`, `user`. |
| `/api/v1/auth/register` | `POST` | Yes | Creates `USER` + `100` diamond wallet. |
| `/api/v1/auth/refresh` | `POST` | Yes | Rotates SHA-256 hashed refresh token. |
| `/api/v1/wallet` | `GET` | Yes | Returns `diamondBalance`, `totalEarned`, `totalSpent`. |
| `/api/v1/wallet/purchase` | `POST` | Yes | Mock virtual diamond bundle credit with `idempotencyKey`. |
| `/api/v1/wallet/transactions` | `GET` | Yes | Paginated `WalletTransaction` ledger. |
| `/api/v1/rewards/daily` & `/claim` | `GET` / `POST` | Yes | Backend complete; frontend `/rewards` currently routes to `WalletPage`. |
| `/api/v1/game-sessions/start` | `POST` | Yes | Rate-limited (`10/min`); returns `GameSession`. |
| `/api/v1/game-sessions/{id}/heartbeat` | `POST` | Yes | 30s keep-alive + progress update. |
| `/api/v1/game-sessions/{id}/finish` | `POST` | Yes | Validates score rate & `practiceModeOnly` flag. |
| `/api/v1/game-sessions/{id}/exit` | `POST` | Yes | Marks session `ABANDONED`. |
| `/api/v1/matches/complete` | `POST` | Yes | Used by the 5 internal React games. |
| `/api/v1/tournaments/{id}/join` | `POST` | Yes | Registers user without `maxPlayers`/fee checks. |
| `/api/v1/games/{code}/favorite` | `POST` | Yes | Toggles `favoriteGameCodes` on `User`. |
