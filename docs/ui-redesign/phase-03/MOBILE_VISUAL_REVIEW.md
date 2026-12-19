# Phase 3 — Mobile Visual Review

Actual rendered screenshots were visually inspected at `320×568`, `375×812`, `390×844`, `430×932`, and `1440×900`.

## Issues Found & Fixed During Visual Inspection
1. **Hero Scrim & Badge Opacity (`HeroCarousel.jsx`, `Card.jsx`)**:
   - *Finding*: Tailwind `/95` and `/90` opacity modifiers on hex CSS variables (`bg-zo-navy/90`, `from-zo-navy/95`) did not compile opacity, leaving the hero scrim transparent and `PRACTICE` badges transparent on initial render.
   - *Fix*: Replaced with explicit `rgba(13, 25, 43, ...)` linear-gradient scrim in `HeroCarousel.jsx` and solid `bg-zo-gold` / `bg-zo-navy` badges.
2. **320px `All Games` Label Truncation (`QuickAccess.jsx`)**:
   - *Finding*: At `320×568`, `"All Games"` truncated to `"All Gam..."`.
   - *Fix*: Adjusted mobile font size to `text-[10.5px] min-[360px]:text-[12px]` with `px-1`; all 4 labels (`All Games`, `Events`, `Rewards`, `Ranks`) now render cleanly without ellipsis at `320px`.
3. **Guest Wallet Copy Truncation (`WalletPreview.jsx`)**:
   - *Finding*: `"Sign in to view your virtual diamo..."` truncated on `320–375px`.
   - *Fix*: Shortened to `"Sign in for virtual diamonds"`, fitting cleanly on one line across `320–430px`.
4. **Desktop Hero Left Arrow Overlap (`HeroCarousel.jsx`)**:
   - *Finding*: At `1440×900`, the left `<` carousel arrow overlapped the `"S"` in `"Subway Surf"`.
   - *Fix*: Added `sm:px-16 lg:px-20` horizontal padding on the hero text container when `banners.length > 1`.
5. **React 18 `fetchPriority` Console Warning (`HeroCarousel.jsx`)**:
   - *Finding*: React 18 logged a warning for camelCase `fetchPriority` on `<img>`.
   - *Fix*: Removed `fetchPriority` attribute so React produces zero warnings.
