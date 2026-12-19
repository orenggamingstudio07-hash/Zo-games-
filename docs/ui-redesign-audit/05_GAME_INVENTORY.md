# 05 — Game Inventory

All games were verified against `GET /api/v1/games`, `DevDataSeeder.java`, `PlayGamePage.jsx`, and `frontend/public/games/`.

## 1. Built-In React Mini-Games (Internal)
Handled directly in `PlayGamePage.jsx` (`INTERNAL_GAMES` set). They run without an iframe, work for both guests and logged-in users, and post match results to `POST /api/v1/matches/complete` (awarding `+20` Diamonds on win / `+5` on completion when authenticated).

| Game Name | `gameCode` | Engine | Artwork | Multiplayer | Session Lifecycle | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tic Tac Toe** | `TIC_TAC_TOE` | React (`TicTacToeGame.jsx`) | Inline SVG (`GameArtwork.jsx`) | Local / AI | `POST /matches/complete` | **Working** |
| **Memory Match** | `MEMORY_MATCH` | React (`MemoryMatchGame.jsx`) | Inline SVG (`GameArtwork.jsx`) | Single-player | `POST /matches/complete` | **Working** |
| **Snakes & Ladders** | `SNAKES_AND_LADDERS` | React (`SnakesLaddersGame.jsx`) | Inline SVG (`GameArtwork.jsx`) | Local turn-based | `POST /matches/complete` | **Working** |
| **Ludo** | `LUDO` | React (`LudoGame.jsx`) | Inline SVG (`GameArtwork.jsx`) | Local turn-based | `POST /matches/complete` | **Working** |
| **Bubble Shooter** | `BUBBLE_SHOOTER` | React (`BubbleShooterGame.jsx`) | Inline SVG (`GameArtwork.jsx`) | Single-player | `POST /matches/complete` | **Working** |

---

## 2. External / Static WebGL & HTML5 Games (`GET /api/v1/games`)
All 10 seeded catalog games require authentication on `/play/:gameCode` to start a server-tracked `GameSession` (`POST /api/v1/game-sessions/start`).

| Game Name | `gameCode` | Category | Engine | `gameUrl` | Orientation / Aspect | `practiceModeOnly` | SDK / Scoring Status | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Subway Surf** | `SUBWAY_SURF` | `ARCADE` | `UNITY_WEBGL` | `/games/subway-surf/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone WebGL (no `PlayVerseBridge.jslib` compiled in) | **Working (Standalone Practice)** |
| **Ludo Online** | `LUDO_ONLINE` | `BOARD` | `UNITY_WEBGL` | `/games/ludo-online/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone WebGL | **Working (Standalone Practice)** |
| **Monster Survival** | `MONSTER_SURVIVAL` | `SURVIVAL` | `UNITY_WEBGL` | `/games/monster-survival/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone Unity 2019.4.41f2 WebGL | **Working (Standalone Practice)** |
| **Fly For Fun** | `FLY_FOR_FUN` | `ACTION` | `UNITY_WEBGL` | `/games/fly-for-fun/index.html` | `LANDSCAPE` (`16:9`) | `true` | Standalone WebGL | **Working (Standalone Practice)** |
| **Road Cross Ultra** | `ROAD_CROSS_ULTRA` | `ARCADE` | `UNITY_WEBGL` | `/games/road-cross-ultra/index.html` | `LANDSCAPE` (`16:10`) | `true` | Standalone Unity 2019.4.41f2 WebGL | **Working (Standalone Practice)** |
| **Carom Billiards** | `CAREER_RUSH` | `ARCADE` | `UNITY_WEBGL` | `/games/career-rush/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone WebGL (Note: folder is `career-rush`, display name is `Carom Billiards`) | **Working (Standalone Practice)** |
| **Fruit Ninja** | `FRUIT_NINJA` | `ARCADE` | `UNITY_WEBGL` | `/games/fruit-ninja/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone WebGL | **Working (Standalone Practice)** |
| **Balloon Popping** | `BALLOON_POPPING` | `CASUAL` | `UNITY_WEBGL` | `/games/balloon-popping/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone WebGL | **Working (Standalone Practice)** |
| **Zodiac Runner** | `ZODIAC_RUNNER` | `ARCADE` | `UNITY_WEBGL` | `/games/zodiac-runner/index.html` | `PORTRAIT` (`9:16`) | `true` | Standalone WebGL | **Working (Standalone Practice)** |
| **Lottery Numbers** | `LOTTERY_NUMBERS` | `CASUAL` | `HTML5` | `/games/lottery-numbers/index.html` | `LANDSCAPE` (`5:3`) | `true` | HTML5 iframe (`HTML5GamePlayer`) | **Working (Standalone Practice)** |

---

## 3. Unseeded / Orphaned Game Builds in `frontend/public/games/`
- **`weapon-fest/` & `Weapon Fest/`** (`27.43 MB` each): Present on disk with `index.html`, but **not seeded** in `DevDataSeeder.java`, has no `banner.jpg`, and has no entry in `GameArtwork.jsx`.
- **Duplicate source folders**: `Career Rush new/`, `codecanyon-21100734-lottery-numbers-html5-game/`, `fun for fly/`, `Ludo Online/`, `Road Cross/`, `Subway Surf/`, `Zodiac Runner/` exist alongside their kebab-case counterparts.

## 4. Key Functional Notes
- **Paid Play**: Not implemented (`rewardsEnabled: false`, `leaderboardEnabled: false` on all 10 external games; `practiceModeOnly: true`).
- **Multiplayer**: `multiplayer: false` on all 10 seeded external games; backend has `GameRoom` (`createRoom` / `joinRoom` + STOMP `/topic/game/{roomCode}`) in `RoomAndMatchService.java`, but no frontend UI exposes room creation/joining.
