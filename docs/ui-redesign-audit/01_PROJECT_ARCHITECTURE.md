# 01 — Project Architecture Audit

## 1. Technology Stack & Versions

### Frontend (`frontend/package.json`)
- **Framework**: React `^18.3.1`, React DOM `^18.3.1`
- **Build Tool**: Vite `^6.0.3` (`@vitejs/plugin-react` `^4.3.4`)
- **Routing**: React Router DOM `^6.28.0`
- **State Management**: Redux Toolkit `^2.5.0`, React Redux `^9.2.0`
- **Styling**: Tailwind CSS `^3.4.16`, PostCSS `^8.4.49`, Autoprefixer `^10.4.20`
- **HTTP Client**: Axios `^1.7.9`
- **Real-time / WebSocket**: `@stomp/stompjs` `^7.0.0`, `sockjs-client` `^1.6.1`
- **Animation & Icons**: Framer Motion `^11.15.0`, Lucide React `^0.468.0`, React Hot Toast `^2.4.1`
- **Testing**: Vitest `^2.1.8`, `@testing-library/react` `^16.1.0`, `@testing-library/jest-dom` `^6.6.3`, `jsdom` `^25.0.1`

### Admin Panel (`admin-panel/package.json`)
- **Framework**: React `^18.3.1`, React DOM `^18.3.1`, React Router DOM `^6.28.0`
- **Build Tool**: Vite `^6.0.3`
- **Styling**: Tailwind CSS `^3.4.16`
- **Charts & Icons**: Recharts `^2.15.0`, Lucide React `^0.468.0`
- **HTTP Client**: Axios `^1.7.9`

### Backend (`backend/pom.xml`)
- **Runtime & Framework**: Java 21, Spring Boot `3.4.1`
- **Modules**: Spring Web, Spring Security, Spring Data MongoDB, Spring Data Redis, Spring WebSocket (STOMP + SockJS), Spring Validation, Spring Actuator
- **Auth / JWT**: `io.jsonwebtoken:jjwt-api/impl/jackson` `0.12.6`
- **API Docs**: `springdoc-openapi-starter-webmvc-ui` `2.7.0`
- **Database & Cache**: MongoDB 7 (`rs0` in Docker Compose; standalone `localhost:27017` in local dev), Redis 7 (`redis:7-alpine`)
- **Reverse Proxy**: Nginx (`infrastructure/nginx/nginx.conf`)

---

## 2. Complete Frontend Folder Structure

```text
frontend/
├── .env.example
├── Dockerfile
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── public/
│   ├── banners/                 # 13 banner images (desktop + mobile)
│   └── games/
│       ├── playverse-sdk.js     # HTML5 postMessage SDK
│       └── <19 game folders>    # Unity WebGL & HTML5 static builds
└── src/
    ├── App.jsx                  # Route definitions & Protected wrapper
    ├── index.css                # Tailwind directives + .rank-outline + .no-scrollbar
    ├── main.jsx                 # Redux Provider + React root
    ├── components/
    │   ├── PlayVerse.test.jsx   # Vitest suite (5 tests)
    │   ├── game/
    │   │   └── GameArtwork.jsx  # Image + SVG fallback artwork mapper
    │   ├── home/
    │   │   └── HeroCarousel.jsx # Swipeable stacked hero card carousel
    │   ├── layout/
    │   │   ├── MainLayout.jsx   # Desktop header, mobile header, footer, mobile bottom nav
    │   │   └── NavIcons.jsx     # Custom inline SVG nav icons & PV PASS badge
    │   └── unity/
    │       ├── GameControls.jsx
    │       ├── GameErrorScreen.jsx
    │       ├── GameFullscreen.jsx
    │       ├── GameLoadingScreen.jsx
    │       ├── GamePlayer.jsx       # Dispatches UNITY_WEBGL vs HTML5
    │       ├── GameResultModal.jsx
    │       ├── GameSessionManager.js
    │       ├── HTML5GameBridge.js
    │       ├── HTML5GamePlayer.jsx
    │       ├── UnityBridge.js
    │       └── UnityGamePlayer.jsx
    ├── games/                   # 5 built-in React mini-games
    │   ├── bubble-shooter/BubbleShooterGame.jsx
    │   ├── ludo/LudoGame.jsx
    │   ├── memory-match/MemoryMatchGame.jsx
    │   ├── snakes-and-ladders/SnakesLaddersGame.jsx
    │   └── tic-tac-toe/TicTacToeGame.jsx
    ├── pages/
    │   ├── AuthPages.jsx        # LoginPage, RegisterPage
    │   ├── FeaturePages.jsx     # WalletPage, ChatPage, TournamentsPage, AstroPage, LiveTvPage, SimpleInfoPage, ProfilePage
    │   ├── GamesAndDetailsPages.jsx # GamesPage, GameDetailsPage
    │   ├── HomePage.jsx         # HomePage
    │   └── PlayGamePage.jsx     # Unified game runner (internal React + Unity/HTML5)
    ├── redux/
    │   └── store.js             # authSlice (token, user, diamondBalance, soundEnabled)
    ├── services/
    │   └── api.js               # Axios instance + JWT refresh interceptor
    ├── test/
    │   └── setup.js
    └── utils/
        └── sound.js
```

---

## 3. Routing Architecture (`frontend/src/App.jsx`)

| Route | Component | Auth Guard | Notes |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | Public | Main lobby |
| `/login` | `LoginPage` | Public | Username/email + password |
| `/register` | `RegisterPage` | Public | Account creation |
| `/games` | `GamesPage` | Public | Supports `?q=` search query |
| `/games/:slug` | `GameDetailsPage` | Public | Game details & launch |
| `/play/:gameCode` | `PlayGamePage` | Public for internal React games; inline login prompt for Unity/HTML5 | Full-viewport `100dvh` player for Unity/HTML5 |
| `/tournaments` | `TournamentsPage` | Public view; join requires auth | Free tournament listing |
| `/leaderboard` | `SimpleInfoPage` | Public | Fetches `/leaderboards/all-time` |
| `/astro` | `AstroPage` | Public | Fetches `/astro` |
| `/live-tv` | `LiveTvPage` | Public | Fetches `/videos` |
| `/support` | `SimpleInfoPage` | Public | No `endpoint` prop — renders static `"Everything is up to date."` |
| `/wallet` | `WalletPage` | `<Protected>` | Redirects to `/login` if no token |
| `/rewards` | `WalletPage` | `<Protected>` | Shares `WalletPage` (no dedicated daily rewards claim UI) |
| `/chat` | `ChatPage` | `<Protected>` | Conversations & messages |
| `/friends` | `SimpleInfoPage` | `<Protected>` | Fetches `/friends` |
| `/notifications` | `SimpleInfoPage` | `<Protected>` | Fetches `/notifications` |
| `/profile` | `ProfilePage` | `<Protected>` | Basic stats card |
| `*` | `<Navigate to="/" replace />` | Public | Catch-all redirect |

---

## 4. State Management & API Integration

- **Redux Store (`frontend/src/redux/store.js`)**: Single `auth` slice holding `token`, `user`, `diamondBalance` (default `100` from `localStorage`), and `soundEnabled` (`true`). Persists `pv_access_token`, `pv_refresh_token`, `pv_user`, and `pv_diamonds` in `localStorage`.
- **API Client (`frontend/src/services/api.js`)**:
  - Resolves `API_URL`: if on a non-localhost host and `VITE_API_URL` is unset or points to `localhost`, falls back to `/api/v1` (relies on Vite proxy `/api` -> `http://localhost:5008`).
  - Attaches `Authorization: Bearer <token>` on every request.
  - **Single-flight 401 Refresh Interceptor**: Deduplicates concurrent `/auth/refresh` calls via `refreshPromise`, updates `localStorage`, and retries failed requests. On refresh failure, clears `localStorage` tokens.
- **Session Lifecycle (`GameSessionManager.js`)**: Manages `/unity/games/{gameCode}/config`, `/game-sessions/start`, 30-second `/heartbeat`, `/finish` (with idempotency key), and `/exit`.

---

## 5. Authentication & Environment Configuration

- **Backend Security (`SecurityConfig.java`)**: Stateless JWT (`JwtAuthenticationFilter`), BCrypt (`12` rounds), CORS allowing `localhost:*`, `127.0.0.1:*`, `192.168.*:*`, `10.*:*`.
- **WebSocket (`WebSocketConfig.java`)**: STOMP over `/ws` with SockJS; `setAllowedOrigins(frontendUrl, adminUrl)` (does **not** include LAN wildcard patterns unlike HTTP CORS).
- **Environment Files**: `.env.example` exists at root, `backend/`, `frontend/`, and `admin-panel/`. Local `.env` files are not committed; `backend/src/main/resources/application.yml` provides dev defaults.
