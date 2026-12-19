# 04 — Mobile UI/UX Audit (Highest Priority)

## 1. Live Browser Inspection Status & Blocker
- **Status**: **Blocked (Chrome DevTools Remote Debugging Unavailable on Host)**
- **Exact Error Observed**:
  `Could not connect to Chrome. Check if Chrome is running and remote debugging is enabled by going to chrome://inspect/#remote-debugging.`
  `Cause: Could not find DevToolsActivePort for chrome at C:\Users\Roshan\AppData\Local\Google\Chrome\User Data\DevToolsActivePort (ENOENT)`
- **Impact**: Live viewport screenshots (`320×568`, `360×800`, `375×812`, `390×844`, `393×852`, `412×915`, `430×932`, `768×1024`, `1440×900`) and video walkthrough recordings could not be captured on this host. The `screenshots/mobile/`, `screenshots/tablet/`, and `screenshots/desktop/` directories are prepared for capture once Chrome remote debugging is enabled.
- **Mitigation**: All mobile/tablet/desktop responsive rules, CSS classes, fixed headers, bottom bars, touch targets, and overflow risks were audited directly from the live-served React/Tailwind source code (`http://localhost:5173` confirmed HTTP `200`).

---

## 2. Static Responsive & Mobile Code Audit

### A. Mobile Header & Navigation (`frontend/src/components/layout/MainLayout.jsx`)
- **Two-tier Sticky Header (`< 1024px`)**:
  - Row 1: `PV PASS` badge, Diamond Balance pill, Notification bell, Profile avatar / `LOGIN` pill.
  - Row 2: Horizontal scrolling nav (`HOME`, `Astro`, `Chat`, `Games`, `Live TV`) + pinned `40×40px` (`h-10 w-10`) white Search icon button.
  - **Issue (320px–375px)**: At `320×568` and `360×800`, 5 nav items with `h-7 w-7` icons + `px-3.5` padding plus the `w-10` search button exceed `320px` width, forcing horizontal scrolling inside the header strip.
  - **Touch Targets**: `LOGIN` pill (`px-2.5 py-1 text-[10px]`) and Notification Bell (`p-1` around `h-5 w-5`) are under the `44×44px` minimum touch target guideline (~`28×28px`).
- **Floating Bottom Navigation (`lg:hidden fixed inset-x-3 bottom-3`)**:
  - 5-column grid (`Astro`, `Events`, `Home`, `Games`, `Account`) with `py-1.5` (~`42px` height).
  - **Safe-area Handling**: `MainLayout` applies `pb-24` to `<main>`, which clears the bottom bar on standard screens, **but** the bottom nav itself lacks `env(safe-area-inset-bottom)` padding, risking overlap with the iOS home indicator on `375×812`, `390×844`, `393×852`, and `430×932`.

### B. Hero Carousel (`frontend/src/components/home/HeroCarousel.jsx`)
- **Banner Cropping**: Uses `mobileImageUrl` (`1024×768` / `1448×1086`, `4:3` ratio) on `< 1024px` (`lg:hidden w-full h-auto object-cover`), which preserves aspect ratio without vertical clipping.
- **Stacked Peek Edge (`pr-4 sm:pr-5`)**: Background cards peek `10px`–`20px` on the right; outer wrapper uses `overflow-x-clip` to prevent page-level horizontal overflow during swipe (`activeTranslateX` up to `-420px`).
- **Desktop / Tablet (`768×1024`)**: At `768px` (`md`, `< lg`), the **mobile** header, **mobile** bottom nav, and **mobile** `4:3` banner are still active because the breakpoint switch is at `lg:` (`1024px`). On a `768×1024` tablet, `4:3` mobile banners stretch to `~706px` wide (`~530px` tall), consuming over half the viewport height.

### C. Home Page Grids & Cards (`frontend/src/pages/HomePage.jsx`)
- **`TOP GAMES`**: `w-[44%] sm:w-[30%] lg:w-auto` horizontal flex strip on mobile/tablet (`aspect-[4/5]`). At `320px`, `44%` is `~130px` wide; the `.rank-outline` `text-5xl` (`48px`) number overlaps the bottom-left corner of the cover image.
- **`LET'S SOCIALIZE`**: `w-[32%] sm:w-[24%] lg:w-auto` cards. At `320px`, `32%` is `~94px` wide, making the `h-14 w-14` (`56px`) avatar + padding tight and hiding the chat button (`hidden sm:flex`) on all phones `< 640px`.
- **`GAME CATEGORIES`**: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-6` with `aspect-[3/4]`. Posters show **zero text** (no game title or genre), hurting discoverability on mobile.
- **Random `PLAY` Section**: `grid-cols-4` on mobile (`~68px` square icons at `320px`) with no labels.

### D. Wallet Page (`frontend/src/pages/FeaturePages.jsx`)
- **Theme Break**: Renders outside `MainLayout` in a light `#f4f1f8` theme.
- **Safe-area**: Sticky bottom `BUY FOR ₹...` bar properly uses `pb-[max(12px,env(safe-area-inset-bottom))]` and `main` uses `pb-28`.
- **Touch Targets**: Back button is `h-8 w-8` (`32×32px`, below `44px`).

### E. Unity & HTML5 Game Player (`frontend/src/pages/PlayGamePage.jsx`, `UnityGamePlayer.jsx`)
- **Full-Viewport (`100dvh`)**: Fixed `h-[100dvh] w-screen` prevents mobile browser address-bar jump.
- **Ranks Drawer**: `hidden sm:inline-flex` on the `Ranks` button means **mobile phones (`< 640px`) cannot open the Leaderboard / Instructions / Recent Results drawer** at all.
- **Header Controls**: Compact icon-only buttons (`p-2` around `h-4 w-4` = `32×32px` touch targets) fit cleanly on `320px`+ without wrapping, though slightly below `44px` tap target guidelines.

### F. Other Pages (`AuthPages.jsx`, `GamesAndDetailsPages.jsx`, `FeaturePages.jsx`)
- **`GamesPage`**: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` with `aspect-[4/3]` cards — portrait `745×1024` banners are cropped vertically in `4:3`.
- **`ChatPage`**: `grid lg:grid-cols-3` stacks conversations above the message box on `< 1024px`, which works without horizontal overflow, but `max-h-80` message pane + keyboard on mobile can feel cramped.
- **Viewport Meta (`index.html`)**: Uses `width=device-width, initial-scale=1.0` without `viewport-fit=cover`, so `env(safe-area-inset-bottom)` in `WalletPage` has no effect on notched devices unless `viewport-fit=cover` is added.
