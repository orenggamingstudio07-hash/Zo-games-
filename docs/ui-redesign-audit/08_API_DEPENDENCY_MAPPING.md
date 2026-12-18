# 08 — Backend and API Dependency Mapping

All endpoints are prefixed with `/api/v1` via `frontend/src/services/api.js`.

| UI Component / Page | API Endpoint | Method | Auth | Request / Response Shape | Redux / State Dependency | Backend Controller / Service |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `LoginPage` | `/auth/login` | `POST` | Public | `{ identifier, password }` -> `{ accessToken, refreshToken, user }` | `setAuth` | `AuthController` / `AuthService` |
| `RegisterPage` | `/auth/register` | `POST` | Public | `{ username, email, password }` -> `{ accessToken, refreshToken, user }` | `setAuth` | `AuthController` / `AuthService` |
| `api.js` interceptor | `/auth/refresh` | `POST` | Public (Refresh Token) | `{ refreshToken }` -> `{ accessToken, refreshToken, user }` | Updates `localStorage` | `AuthController` / `AuthService` |
| `HomePage` | `/home` | `GET` | Public | `-> { banners, topGames, trendingGames, categories, socialUsers, tournaments, leaderboard, dailyRewards }` | Local `home` state | `HomeAndGameController` |
| `HomePage` | `/games/category/{code}` | `GET` | Public | `-> List<Game>` | Local `catGames` state | `HomeAndGameController` |
| `HomePage` | `/game-sessions/history` | `GET` | JWT | `-> List<GameSession>` | Local `recentSessions` | `GameSessionController` / `GameSessionService` |
| `GamesPage` | `/games` / `/search?q=` | `GET` | Public | `-> List<Game>` / `{ games }` | Local `games` state | `HomeAndGameController` |
| `GamesPage`, `GameDetailsPage` | `/games/{gameCode}/favorite` | `POST` | JWT | `-> { gameCode, favorited, favoriteGameCodes }` | `setAuth` (updates `user.favoriteGameCodes`) | `HomeAndGameController` |
| `GameDetailsPage` | `/games/{slug}` | `GET` | Public | `-> Game` | Local `game` state | `HomeAndGameController` |
| `PlayGamePage` (Internal) | `/matches/complete` | `POST` | JWT | `{ gameCode, won, score, idempotencyKey }` -> `GameMatch` | Triggers `/wallet` refresh | `WalletAndRewardController` / `RoomAndMatchService` |
| `GameSessionManager` | `/unity/games/{gameCode}/config` | `GET` | Public | `-> { gameCode, engine, gameUrl, orientation, aspectRatio, unityLoaderType, practiceModeOnly, ... }` | `unityConfig` state | `GameSessionController` / `UnityGameConfigService` |
| `GameSessionManager` | `/game-sessions/start` | `POST` | JWT | `{ gameCode }` -> `GameSession` | `unitySession` state | `GameSessionController` / `GameSessionService` |
| `GameSessionManager` | `/game-sessions/{id}/heartbeat` | `POST` | JWT | `{ status, score, level }` -> `GameSession` | Background timer (`30s`) | `GameSessionController` / `GameSessionService` |
| `GameSessionManager` | `/game-sessions/{id}/finish` | `POST` | JWT | `{ score, level, durationSeconds, result, idempotencyKey }` -> Result payload | `unityResult` + `/wallet` refresh | `GameSessionController` / `GameResultService` |
| `GameSessionManager` | `/game-sessions/{id}/exit` | `POST` | JWT | `{ score, level }` -> `GameSession` | Unmount / Back | `GameSessionController` / `GameSessionService` |
| `PlayGamePage` | `/leaderboards/{gameCode}` | `GET` | Public | `-> { gameCode, practiceModeOnly, entries }` | `leaderboard` state | `HomeAndGameController` / `GameSessionService` |
| `WalletPage`, `LoginPage`, `PlayGamePage` | `/wallet` | `GET` | JWT | `-> Wallet { diamondBalance, totalEarned, totalSpent }` | `setDiamondBalance` | `WalletAndRewardController` / `WalletService` |
| `WalletPage` | `/wallet/bundles` | `GET` | Public | `-> List<DiamondBundle>` | Local `bundles` state | `WalletAndRewardController` |
| `WalletPage` | `/wallet/purchase` | `POST` | JWT | `{ bundleId, idempotencyKey }` -> `Wallet` | `setDiamondBalance` | `WalletAndRewardController` / `WalletService` |
| `WalletPage` | `/wallet/transactions` | `GET` | JWT | `-> Page<WalletTransaction>` | Local `txs` state | `WalletAndRewardController` / `WalletService` |
| `TournamentsPage` | `/tournaments` | `GET` | Public | `-> List<Tournament>` | Local `items` state | `WalletAndRewardController` |
| `TournamentsPage` | `/tournaments/{id}/join` | `POST` | JWT | `-> TournamentEntry` | Toast feedback | `WalletAndRewardController` |
| `ChatPage` | `/conversations` | `GET` | JWT | `-> List<Conversation>` | Local `convs` state | `SocialAndMediaController` |
| `ChatPage` | `/conversations/{id}/messages` | `GET` / `POST` | JWT | `{ content }` -> `Message` | Local `msgs` state | `SocialAndMediaController` |
| `AstroPage` / `LiveTvPage` | `/astro` / `/videos` | `GET` | Public | `-> List<AstroArticle>` / `List<Video>` | Local state | `SocialAndMediaController` |
| `SimpleInfoPage` | `/leaderboards/all-time`, `/friends`, `/notifications` | `GET` | Mixed | `-> List` | Local `items` state | `HomeAndGameController` / `SocialAndMediaController` |

### Safe Redesign Boundary
- **100% Safe for Visual-Only Redesign** (keep API calls & Redux actions intact): `MainLayout`, `HeroCarousel`, `HomePage`, `GamesPage`, `GameDetailsPage`, `LoginPage`, `RegisterPage`, `TournamentsPage`, `ProfilePage`, `GameArtwork`, `GameControls`, `GameLoadingScreen`, `GameErrorScreen`, `GameResultModal`.
- **Note on Broken Endpoint**: `GET /api/v1/banners` returns HTTP `500` when called directly (banners are served via `GET /api/v1/home`).
