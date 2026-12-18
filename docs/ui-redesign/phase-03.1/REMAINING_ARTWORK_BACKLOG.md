# Phase 3.1 — Remaining Artwork Backlog (For Phase 4)

1. **Text-Free Cinematic Hero Key Art (`frontend/public/banners/`)**:
   - Existing mobile/desktop banners have large baked-in game logos (`Subway Surf`, `Road Cross`, `Monster Squid`) at the bottom. Phase 4 should supply clean key art without baked-in typography, compressed to WebP (`< 120 KB`).
2. **Built-In 5 Game Covers (`GameArtwork.jsx`)**:
   - `TIC_TAC_TOE`, `MEMORY_MATCH`, `SNAKES_AND_LADDERS`, `LUDO`, `BUBBLE_SHOOTER` still use inline SVG fallbacks and need cohesive `4:3` WebP covers.
3. **Game Cover Optimization (`frontend/public/games/*/banner.jpg`)**:
   - Current JPGs are `246–541 KB` each (`3,271 KB` total on homepage); convert to `4:3` WebP (`< 80 KB` each) to hit `< 1.5 MB` homepage image payload.
4. **ZO Games Brand SVG Logo & Favicon**:
   - Add dedicated vector logo SVG and `frontend/public/favicon.ico` (currently 404).
5. **Duplicate Game Folders (`~446 MB`)**:
   - Clean up the 8 duplicate folders in `frontend/public/games/` after dependency verification.
