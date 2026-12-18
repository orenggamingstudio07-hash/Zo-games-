# Phase 4A — Exact Game Asset Inventory (All 15 Verified Games)

## 1. External / Catalog Games (`GET /api/v1/games` — 10 Games)

| # | ID | `gameCode` | Name | Slug | Category | Engine | Practice Only | Existing Cover / Backend `thumbnail` & `banner` | Dimensions / Format / Size | Usage Locations | Usage Rights Concern |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `6b2500c8e1b1b050adce67f7` | `SUBWAY_SURF` | Subway Surf | `subway-surf` | `ARCADE` | `UNITY_WEBGL` | `true` | `/games/subway-surf/banner.jpg` (also hero `/banners/subway-surf-*.jpg`) | `1024×1536` JPG (`391.1 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | **High** — Title/art resembles Subway Surfers IP |
| 2 | `6b2500c8e1b1b050adce67ff` | `LUDO_ONLINE` | Ludo Online | `ludo-online` | `BOARD` | `UNITY_WEBGL` | `true` | `/games/ludo-online/banner.jpg` | `1086×1448` JPG (`246.6 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low (generic board game) |
| 3 | `6b2500c8e1b1b050adce67f8` | `MONSTER_SURVIVAL` | Monster Survival | `monster-survival` | `SURVIVAL` | `UNITY_WEBGL` | `true` | `/games/monster-survival/banner.jpg` (hero `/banners/monster-squid-*.jpg`) | `773×1024` JPG (`514.3 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low (original monster art) |
| 4 | `6b2500c8e1b1b050adce67fa` | `FLY_FOR_FUN` | Fly For Fun | `fly-for-fun` | `ACTION` | `UNITY_WEBGL` | `true` | `/games/fly-for-fun/banner.jpg` | `774×1024` JPG (`436.7 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low (generic jet art) |
| 5 | `6b2500c8e1b1b050adce67f9` | `ROAD_CROSS_ULTRA` | Road Cross Ultra | `road-cross-ultra` | `ARCADE` | `UNITY_WEBGL` | `true` | `/games/road-cross-ultra/banner.jpg` (hero `/banners/road-cross-ultra-*.jpg/png`) | `771×1024` JPG (`493.7 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low (generic runner art) |
| 6 | `6b2500c8e1b1b050adce67fb` | `CAREER_RUSH` | Carom Billiards | `career-rush` | `ARCADE` | `UNITY_WEBGL` | `true` | `/games/career-rush/banner.jpg` | `745×1024` JPG (`398.8 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low (`career-rush` slug mismatch with `Carom Billiards`) |
| 7 | `6b2500c8e1b1b050adce67fc` | `FRUIT_NINJA` | Fruit Ninja | `fruit-ninja` | `ARCADE` | `UNITY_WEBGL` | `true` | `/games/fruit-ninja/banner.jpg` (hero `/banners/fruit-ninja-*.jpg`) | `745×1024` JPG (`540.9 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | **High** — "Fruit Ninja" is a registered Halfbrick trademark |
| 8 | `6b2500c8e1b1b050adce67fd` | `BALLOON_POPPING` | Balloon Popping | `balloon-popping` | `CASUAL` | `UNITY_WEBGL` | `true` | `/games/balloon-popping/banner.jpg` (hero `/banners/balloon-popping-*.webp`) | `745×1024` JPG (`360.2 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low |
| 9 | `6b2500c8e1b1b050adce67fe` | `ZODIAC_RUNNER` | Zodiac Runner | `zodiac-runner` | `ARCADE` | `UNITY_WEBGL` | `true` | `/games/zodiac-runner/banner.jpg` | `835×1024` JPG (`333.7 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low |
| 10 | `6b2500c8e1b1b050adce6800` | `LOTTERY_NUMBERS` | Lottery Numbers | `lottery-numbers` | `CASUAL` | `HTML5` | `true` | `/games/lottery-numbers/banner.jpg` | `1086×1448` JPG (`277.2 KB`) | `HomePage`, `GamesPage`, `GameDetailsPage`, `ContinuePlaying` | Low (verify CodeCanyon license for `lottery-numbers`) |

## 2. Internal React Mini-Games (`PlayGamePage.jsx` — 5 Games)
*(Not seeded in `GET /api/v1/games`, launched directly via `/play/<GAMECODE>` and referenced by seeded Tournaments.)*

| # | ID | `gameCode` | Name | Slug | Category | Engine | Practice Only | Existing Cover | Usage Locations |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 11 | Internal | `TIC_TAC_TOE` | Tic Tac Toe | `tic-tac-toe` | `BOARD` / `PUZZLE` | `REACT` | `false` (Rewards via `/matches/complete`) | Inline SVG (`GameArtwork.jsx`) | `PlayGamePage`, `TournamentsPage` |
| 12 | Internal | `MEMORY_MATCH` | Memory Match | `memory-match` | `PUZZLE` | `REACT` | `false` | Inline SVG (`GameArtwork.jsx`) | `PlayGamePage`, `TournamentsPage` |
| 13 | Internal | `SNAKES_AND_LADDERS` | Snakes & Ladders | `snakes-and-ladders` | `BOARD` | `REACT` | `false` | Inline SVG (`GameArtwork.jsx`) | `PlayGamePage`, `TournamentsPage` |
| 14 | Internal | `LUDO` | Ludo | `ludo` | `BOARD` | `REACT` | `false` | Inline SVG (`GameArtwork.jsx`) | `PlayGamePage`, `TournamentsPage` |
| 15 | Internal | `BUBBLE_SHOOTER` | Bubble Shooter | `bubble-shooter` | `ARCADE` | `REACT` | `false` | Inline SVG (`GameArtwork.jsx`) | `PlayGamePage`, `TournamentsPage` |
