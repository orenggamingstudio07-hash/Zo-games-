# Phase 0 — Responsive UI Baseline

Measured via isolated headless Chrome (`159.0.8154.59`) on `http://localhost:5173/`.

## 1. Viewport Matrix (Homepage `/`)

| Viewport | Group | `scrollWidth` / `innerWidth` | Overflow? | `scrollHeight` | Header Height | Bottom Nav | Interactive Elements `< 44px` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `320×568` | Mobile | `320 / 320` | No | `2453px` | `150px` | `59px` | `22 / 63` |
| `360×800` | Mobile | `360 / 360` | No | `2625px` | `150px` | `59px` | `22 / 63` |
| `375×812` | Mobile | `375 / 375` | No | `2696px` | `150px` | `59px` | `22 / 63` |
| `390×844` | Mobile | `390 / 390` | No | `2753px` | `136px` | `59px` | `22 / 63` |
| `393×852` | Mobile | `393 / 393` | No | `2767px` | `136px` | `59px` | `22 / 63` |
| `412×915` | Mobile | `412 / 412` | No | `2856px` | `136px` | `59px` | `22 / 63` |
| `430×932` | Mobile | `430 / 430` | No | `2942px` | `136px` | `59px` | `22 / 63` |
| `768×1024` | Tablet | `768 / 768` | No | `3199px` | `136px` | `59px` | `30 / 71` |
| `1024×768` | Tablet | **`1092 / 1024`** | **YES (+68px)** | `2701px` | `84px` (desktop) | `0px` | `36 / 71` |
| `1440×900` | Desktop | `1440 / 1440` | No | `2668px` | `84px` | `0px` | `36 / 71` |
| `1920×1080` | Desktop | `1920 / 1920` | No | `3140px` | `84px` | `0px` | `36 / 71` |

## 2. Key Responsive Findings
1. **Horizontal Overflow at `1024×768`**: Switching to the desktop header at `lg:` (`1024px`) causes `scrollWidth = 1092px` (`+68px` horizontal overflow) because the desktop header nav items + search bar (`w-56`) + diamond pill + icons exceed `92%` of `1024px`.
2. **Oversized Mobile Chrome (`320×568`–`375×812`)**: The 2-row mobile header is **`150px`** tall and the floating bottom nav is **`59px`** tall (`209px` fixed UI, ~`37%` of a `320×568` screen).
3. **Touch Target Failures**: `22/63` interactive controls on mobile and `30/71` on `768×1024` tablet are below `44×44px`.
4. **Secondary Pages Checked (`375×812` & `1440×900`)**: Zero horizontal overflow on `/login`, `/register`, `/games`, `/games/monster-survival`, `/tournaments`, `/leaderboard`, `/astro`, `/live-tv`, `/support`, `/wallet`, `/rewards`, `/profile`, `/chat`, `/friends`, `/notifications`.
5. **Safe-Area**: `frontend/index.html` lacks `viewport-fit=cover`, and `MainLayout.jsx` floating bottom nav lacks `env(safe-area-inset-bottom)`.

## 3. Screenshot Inventory (`48` total)
- `docs/ui-redesign/phase-00/screenshots/mobile/`: 25 screenshots (7 viewport home shots, `375×812` full-page home, 15 page full shots, 2 game player shots)
- `docs/ui-redesign/phase-00/screenshots/tablet/`: 3 screenshots (`768×1024` viewport + full, `1024×768` viewport)
- `docs/ui-redesign/phase-00/screenshots/desktop/`: 20 screenshots (`1440×900` viewport + full, `1920×1080` viewport, 15 page full shots, 2 game player shots)
