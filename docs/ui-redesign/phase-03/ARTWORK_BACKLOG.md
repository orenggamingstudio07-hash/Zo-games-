# Phase 3 — Artwork Backlog (For Phase 4)

Existing verified artwork was preserved in Phase 3 without deleting or modifying any game build directories.

| Asset / Game | Current Path / Status | Issue | Phase 4 Requirement |
| :--- | :--- | :--- | :--- |
| **Built-in 5 React Games** (`TIC_TAC_TOE`, `MEMORY_MATCH`, `SNAKES_AND_LADDERS`, `LUDO`, `BUBBLE_SHOOTER`) | Inline SVG fallbacks in `GameArtwork.jsx` | Basic vector shapes compared to raster Unity covers | Create cohesive `4:3` (`800×600`) & `1:1` (`512×512`) WebP studio covers |
| **Hero Mobile Banners** (`fruit-ninja-mobile.jpg`, `monster-squid-mobile.jpg`, `road-cross-ultra-mobile.jpg`, `subway-surf-mobile.jpg`) | `frontend/public/banners/` (`398–564 KB` each) | Heavy JPG payload (`3,271 KB` total homepage image transfer) | Convert & resize to compressed WebP (`< 120 KB` each) |
| **Game Cover Banners** (`*/banner.jpg`) | `frontend/public/games/*/banner.jpg` (`246–541 KB` each) | Portrait `745×1024` / `1086×1448` cropped in `4:3` cards | Generate/optimize `4:3` (`800×600`) WebP thumbnails (`< 80 KB` each) |
| **Duplicate Banner** | `road-cross-ultra-desktop.png` (`102 KB`) | Exact duplicate of `.jpg` | Remove after dependency check in Phase 4 |
| **Duplicate Game Folders (~446 MB)** | 8 duplicate folders in `frontend/public/games/` | Bloated repository/image size | Map & clean in Phase 4 |
