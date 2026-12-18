# Phase 4A — Homepage Visual Integration Backlog (For Phase 4B)

1. **Integrated Cinematic Hero**:
   - Once text-free `1080×720` (mobile) and `1920×800` (desktop) hero WebPs are placed in `frontend/public/assets/zo-games/heroes/`, transition `HeroCarousel.jsx` from the Phase 3.1 2-zone split card into a unified cinematic frame with bottom-left scrim typography.
2. **Compact Artwork-Focused Game Cards**:
   - Explore removing the full-width `Play` button row on `FeaturedGamesSection` / `CategoryDiscoverSection` in favor of a compact `44×44px` Play icon button beside the title/category row, giving `4:3` artwork more breathing room while keeping details (`/games/:slug`) and launch (`/play/:gameCode`) cleanly separated.
3. **Eliminate Homepage Section Duplication**:
   - Currently `FeaturedGamesSection` (`topGames.slice(0, 6)`) and `CategoryDiscoverSection` (`ALL` defaults to `topGames.slice(0, 8)`) render the same 6 games twice on initial load. Offset or filter `Discover Games` (e.g., show remaining catalog or category-first) while retaining `/games` access.
4. **Recently Played Eligibility Rule (`ContinuePlaying.jsx`)**:
   - **Observed**: `GameSessionService.startSession` creates sessions with `status = "CREATED"`. In `ContinuePlaying.jsx`, `CREATED` sessions appear in `Recently Played` even if the user closed the tab before playing.
   - **Recommendation (Frontend filter only, no backend change)**: Filter `recentSessions` in `HomePage.jsx` to prefer `status === "COMPLETED" || status === "PLAYING" || validatedScore > 0`, falling back cleanly or omitting if none.
5. **Tournament Card Artwork**:
   - Integrate the 5 `16:9` Midnight Navy / Royal Blue / Muted Gold tournament header illustrations into `TournamentInfoCard` / `TournamentSection.jsx`.
6. **Brand Migration Execution**:
   - Execute `BRAND_MIGRATION_MAP.md` user-facing string updates (`AuthPages.jsx`, `PlayGamePage.jsx`, `GameLoadingScreen.jsx`) once approved.
