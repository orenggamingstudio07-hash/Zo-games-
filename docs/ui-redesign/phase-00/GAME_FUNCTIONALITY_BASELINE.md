# Phase 0 — Game Functionality Baseline (All 15 Games)

Verified in headless Chrome (`375×812`, authenticated as `demo1@playverse.local`) on `http://localhost:5173/play/<GAMECODE>`.

| # | `gameCode` | Engine | Launch | Iframe / Canvas | Practice Mode | Controls / Exit | Console / Net Errors | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `TIC_TAC_TOE` | React | `706ms` | Internal React | Rewards enabled on `/matches/complete` | Exit button present | `0` console errors | **WORKING** |
| 2 | `MEMORY_MATCH` | React | `669ms` | Internal React | Rewards enabled on `/matches/complete` | Exit button present | `0` console errors | **WORKING** |
| 3 | `SNAKES_AND_LADDERS` | React | `666ms` | Internal React | Rewards enabled on `/matches/complete` | Exit button present | `0` console errors | **WORKING** |
| 4 | `LUDO` | React | `672ms` | Internal React | Rewards enabled on `/matches/complete` | Exit button present | `0` console errors | **WORKING** |
| 5 | `BUBBLE_SHOOTER` | React | `682ms` | Internal React | Rewards enabled on `/matches/complete` | Exit button present | `0` console errors | **WORKING** |
| 6 | `SUBWAY_SURF` | Unity WebGL | `3075ms` | Iframe (`PVS-21C6...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 7 | `LUDO_ONLINE` | Unity WebGL | `3115ms` | Iframe (`PVS-2663...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 8 | `MONSTER_SURVIVAL` | Unity WebGL | `3079ms` | Iframe (`PVS-1BBC...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 9 | `FLY_FOR_FUN` | Unity WebGL | `3102ms` | Iframe (`PVS-21D9...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 10 | `ROAD_CROSS_ULTRA` | Unity WebGL | `3158ms` | Iframe (`PVS-29BD...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 11 | `CAREER_RUSH` | Unity WebGL | `3094ms` | Iframe (`PVS-847D...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 12 | `FRUIT_NINJA` | Unity WebGL | `3104ms` | Iframe (`PVS-9CDE...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` console errors (`1` aborted preflight on quick nav) | **WORKING (Standalone)** |
| 13 | `BALLOON_POPPING` | Unity WebGL | `3099ms` | Iframe (`PVS-59D4...`) | `Standalone Mode` (`practiceModeOnly: true`) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (Standalone)** |
| 14 | `ZODIAC_RUNNER` | Unity WebGL | `3125ms` | Blocked (`429`) | `Standalone Mode` | Back/Exit present | **`429 Too Many Requests`** (hit `MAX_STARTS_PER_MINUTE = 10` during rapid sequential test; static build `/games/zodiac-runner/index.html` exists) | **RATE-LIMITED IN BURST (Static Build Present)** |
| 15 | `LOTTERY_NUMBERS` | HTML5 | `3062ms` | Iframe (`PVS-A418...`) | `practiceModeOnly: true` (HTML5 bridge) | Sound, Fullscreen, Restart, Back/Exit | `0` errors | **WORKING (HTML5)** |

### Notes
- **Rate Limit Behavior**: `GameSessionService.java` enforces `MAX_STARTS_PER_MINUTE = 10` per user; launching >10 Unity/HTML5 games within 60 seconds returns HTTP `429 RATE_LIMITED` (observed on #14 `ZODIAC_RUNNER` during automated sequential launch).
- **Mobile Drawer Gap**: In `PlayGamePage.jsx`, the `Ranks` (Leaderboard/Instructions/History) drawer button has `hidden sm:inline-flex`, making it inaccessible on mobile phones (`< 640px`).
