# 07 — Asset Inventory

## 1. Brand Logos, Fonts & SVGs
- **Brand Logo**: No image/SVG logo file; rendered as CSS text badge `PV` + `PLAYVERSE` gradient wordmark in `MainLayout.jsx`.
- **Fonts**: Loaded from Google Fonts CDN in `frontend/index.html` (`Rajdhani:wght@600;700;800`, `Poppins:wght@400;500;600;700`).
- **Inline SVGs**:
  - `frontend/src/components/layout/NavIcons.jsx`: 6 custom multi-color icons (`NavHomeIcon`, `NavAstroIcon`, `NavChatIcon`, `NavGamesIcon`, `NavTvIcon`, `NavDiamondIcon`) + `NavPassBadge`.
  - `frontend/src/pages/FeaturePages.jsx`: `BundleArt` (`GEMS` and `BAG` SVG illustrations).
  - `frontend/src/components/game/GameArtwork.jsx`: 5 vector fallback SVGs (`TIC_TAC_TOE`, `MEMORY_MATCH`, `SNAKES_AND_LADDERS`, `LUDO`, `BUBBLE_SHOOTER`).

---

## 2. Hero Banners (`frontend/public/banners/`)

| File | Dimensions | Format | Size | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `astrologer-desktop.jpg` | `1024×341` | JPG | `73.4 KB` | Used for Astro promo banner |
| `astrologer-mobile.jpg` | `1024×768` | JPG | `398.4 KB` | Mobile 4:3 crop |
| `balloon-popping-desktop.webp` | WebP | WEBP | `56.1 KB` | Format inconsistent with JPG banners |
| `balloon-popping-mobile.webp` | WebP | WEBP | `78.6 KB` | Format inconsistent with JPG banners |
| `fruit-ninja-desktop.jpg` | `1024×341` | JPG | `122.4 KB` | — |
| `fruit-ninja-mobile.jpg` | `1024×768` | JPG | `548.2 KB` | Heavy file size for mobile (`548 KB`) |
| `monster-squid-desktop.jpg` | `1024×341` | JPG | `117.6 KB` | — |
| `monster-squid-mobile.jpg` | `1024×768` | JPG | `563.8 KB` | Heavy file size for mobile (`563.8 KB`) |
| `road-cross-ultra-desktop.jpg` | `1024×341` | JPG | `102.0 KB` | **Duplicate** of `.png` below |
| `road-cross-ultra-desktop.png` | `1024×341` | PNG | `102.0 KB` | **Duplicate** of `.jpg` above |
| `road-cross-ultra-mobile.jpg` | `1024×768` | JPG | `476.0 KB` | Heavy file size for mobile |
| `subway-surf-desktop.jpg` | `2000×666` | JPG | `357.2 KB` | High-res 3:1 desktop banner |
| `subway-surf-mobile.jpg` | `1448×1086` | JPG | `432.0 KB` | 4:3 mobile banner |

---

## 3. Game Cover Banners (`frontend/public/games/*/banner.jpg`)

| Game Folder | Dimensions | Size | Usage |
| :--- | :--- | :--- | :--- |
| `balloon-popping/banner.jpg` | `745×1024` | `360.2 KB` | `GameArtwork.jsx` (`BALLOON_POPPING`) |
| `career-rush/banner.jpg` | `745×1024` | `398.8 KB` | `GameArtwork.jsx` (`CAREER_RUSH` / Carom Billiards) |
| `fly-for-fun/banner.jpg` | `774×1024` | `436.7 KB` | `GameArtwork.jsx` (`FLY_FOR_FUN`) |
| `fruit-ninja/banner.jpg` | `745×1024` | `540.9 KB` | `GameArtwork.jsx` (`FRUIT_NINJA`) |
| `lottery-numbers/banner.jpg` | `1086×1448` | `277.2 KB` | `GameArtwork.jsx` (`LOTTERY_NUMBERS`) |
| `ludo-online/banner.jpg` | `1086×1448` | `246.6 KB` | `GameArtwork.jsx` (`LUDO_ONLINE`) |
| `monster-survival/banner.jpg` | `773×1024` | `514.3 KB` | `GameArtwork.jsx` (`MONSTER_SURVIVAL`) |
| `road-cross-ultra/banner.jpg` | `771×1024` | `493.7 KB` | `GameArtwork.jsx` (`ROAD_CROSS_ULTRA`) |
| `subway-surf/banner.jpg` | `1024×1536` | `391.1 KB` | `GameArtwork.jsx` (`SUBWAY_SURF`) |
| `zodiac-runner/banner.jpg` | `835×1024` | `333.7 KB` | `GameArtwork.jsx` (`ZODIAC_RUNNER`) |

---

## 4. Missing, Duplicated & Unsuitable Assets
1. **Duplicate Game Build Directories (~446 MB wasted)**:
   - `Career Rush new` (`111.26 MB`), `codecanyon-21100734-lottery-numbers-html5-game` (`47.12 MB`), `fun for fly` (`30.16 MB`), `Ludo Online` (`47.10 MB`), `Road Cross` (`53.44 MB`), `Subway Surf` (`48.71 MB`), `Weapon Fest` (`27.43 MB`), `Zodiac Runner` (`100.18 MB`).
2. **Missing Cover Art**:
   - All 5 built-in React games (`TIC_TAC_TOE`, `MEMORY_MATCH`, `SNAKES_AND_LADDERS`, `LUDO`, `BUBBLE_SHOOTER`) lack raster cover art and rely on basic SVGs.
   - `weapon-fest` has no `banner.jpg` and is not seeded.
3. **Unoptimized Mobile Banners**: Several mobile JPGs are `400–564 KB` each; converting to compressed WebP/AVIF would cut hero payload by ~60–75%.
4. **Missing Brand & Trust Assets**: No SVG brand logo mark, no favicon in `frontend/public/`, and no trust/certification/payment badges for a competitive real-money aesthetic.
