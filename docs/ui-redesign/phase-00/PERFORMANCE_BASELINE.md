# Phase 0 — Performance Baseline

Measured in headless Chrome (`159.0.8154.59`) against the local Vite dev server (`http://localhost:5173/`) and Spring Boot backend (`http://localhost:5008`). *(Note: Dev server serves unbundled ES modules; production `vite build` bundle sizes will be smaller.)*

## 1. Page Load, Web Vitals & Network Payload (Homepage `/`)

| Metric | Mobile (`375×812`) | Desktop (`1440×900`) | Assessment |
| :--- | :--- | :--- | :--- |
| **Navigation Load Time** | `815 ms` | `884 ms` | Good (local) |
| **DOMContentLoaded** | `168 ms` | `187 ms` | Good |
| **Largest Contentful Paint (LCP)** | `484 ms` | `908 ms` | Good (local) |
| **Cumulative Layout Shift (CLS)** | **`0.2093`** | **`0.3242`** | **Needs Improvement / Poor** (`> 0.1` / `> 0.25` due to loading skeleton -> dynamic content height shift) |
| **JS Requests / Payload (Vite Dev)** | `48` scripts / `3,957 KB` | `48` scripts / `3,957 KB` | Dev unbundled modules |
| **Image Requests / Payload** | `16` images / **`5,588 KB` (~5.5 MB)** | `16` images / **`5,588 KB` (~5.5 MB)** | **Heavy** (`400–564 KB` mobile JPGs + unoptimized `745×1024` game covers) |
| **Console Errors** | `0` | `0` | Clean |
| **Failed Network Requests** | `0` | `0` | Clean |

## 2. Game Launch Timing
- **5 Built-in React Games**: `666 ms` – `706 ms` initial render.
- **Unity WebGL / HTML5 Games**: `3,062 ms` – `3,158 ms` initial iframe mount & session creation (full WASM download varies per game, `2.78 MB` to `111.65 MB`).

## 3. Asset Bloat Inspection (`frontend/public/games/` — ~913 MB total)
8 duplicate/uncleaned directories totaling **~446 MB** were identified for future cleanup (NOT deleted in Phase 0):
- `Career Rush new/` (`111.26 MB` — duplicate of `career-rush/`)
- `Zodiac Runner/` (`100.18 MB` — duplicate of `zodiac-runner/`)
- `Road Cross/` (`53.44 MB` — duplicate of `road-cross-ultra/`)
- `Subway Surf/` (`48.71 MB` — duplicate of `subway-surf/`)
- `codecanyon-21100734-lottery-numbers-html5-game/` (`47.12 MB` — source archive of `lottery-numbers/`)
- `Ludo Online/` (`47.10 MB` — duplicate of `ludo-online/`)
- `fun for fly/` (`30.16 MB` — duplicate of `fly-for-fun/`)
- `Weapon Fest/` (`27.43 MB` — duplicate of `weapon-fest/`, both unseeded)
- Plus duplicate banner: `frontend/public/banners/road-cross-ultra-desktop.png` (`102 KB`) duplicates `.jpg`.
