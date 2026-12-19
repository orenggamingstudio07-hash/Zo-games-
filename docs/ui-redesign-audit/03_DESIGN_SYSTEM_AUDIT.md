# 03 — Existing Design System Audit

## 1. Color Palette & Design Tokens (`frontend/tailwind.config.js`)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `pv.bg` | `#100019` | Primary page background (`<body class="bg-pv-bg">`) |
| `pv.surface` | `#190525` | Cards, modals, footer, drawers |
| `pv.headerStart` / `pv.headerEnd` | `#581A83` / `#28033E` | Desktop header horizontal gradient |
| `pv.card` | `#310C49` | Game cards, inputs, secondary buttons |
| `pv.cardHover` | `#531483` | Button hover state |
| `pv.active` | `#7515C4` | Active category/filter pills |
| `pv.purple` | `#8B20E8` | Focus rings, glow shadows |
| `pv.pink` | `#FF1688` | Notification dot, badges, favorite heart |
| `pv.red` | `#FF1838` | Section heading vertical bar, `LIVE` badge |
| `pv.diamond` | `#00BFFF` | Diamond icons |
| `pv.green` | `#65DC00` | Primary CTA buttons (`LOGIN`, `Play Now`, `Sign In`) |
| `pv.gold` | `#FFD700` | Brand wordmark, headings, level/rank highlights |
| `pv.muted` | `#C9B8D8` | Secondary text |
| `pv.border` | `#63238C` | 1px card and input borders |

### Hardcoded Off-Palette Colors (Inconsistencies)
- **`WalletPage` (`FeaturePages.jsx`)**: Switches abruptly to a **light theme** (`bg-[#f4f1f8]`, `bg-white`, `text-slate-900`, `bg-[#dceaf7]`, `from-[#45d100] to-[#1a9c00]`) completely disconnected from `pv.*` dark tokens.
- **`MainLayout.jsx`**: Hardcodes `#6a1bb8`, `#34065e`, `#54189b`, `#3d0a69`, `#240342`, `#1a0829`.
- **`PlayGamePage.jsx`**: Hardcodes `bg-[#080010]` and `bg-[#140024]/95`.
- **`HomePage.jsx`**: Hardcodes `#3d0e63`, `#23063c`, `#6c28a8`, `#180429`, and cyan/orange gradients for the Random `PLAY` button.

---

## 2. Typography (`frontend/index.html` & `tailwind.config.js`)
- **Display Font (`font-gaming`)**: `Rajdhani` (`600`, `700`, `800`) — used for brand logo, section headings, page titles, scores, and CTAs.
- **Body Font (`font-sans`)**: `Poppins` (`400`, `500`, `600`, `700`), fallback `Inter, sans-serif`.
- **Custom CSS (`frontend/src/index.css`)**:
  - `.rank-outline`: `-webkit-text-stroke: 2px rgba(255, 255, 255, 0.72); color: rgba(16, 0, 25, 0.45);` for `TOP GAMES` rank numbers.
  - `.no-scrollbar`: Hides scrollbars on horizontal carousels/category strips.

---

## 3. Buttons, Cards, Radius & Shadows
- **Buttons**:
  - Primary CTA: `rounded-xl` or `rounded-2xl`, `bg-pv-green text-pv-bg font-extrabold uppercase` (`#65DC00` on `#100019`), sometimes with 3D bottom border shadow (`shadow-[0_4px_0_#368200]`).
  - Secondary CTA: `bg-pv-card border border-pv-border text-white hover:bg-pv-cardHover`.
- **Cards**: `rounded-2xl` or `rounded-3xl`, `bg-pv-surface` or `bg-pv-card`, `border border-pv-border`. Hover states on game cards use `shadow-[0_0_24px_rgba(139,32,232,0.65)]`.
- **Card Aspect Ratios**:
  - `TOP GAMES`: `aspect-[4/5]`
  - `GAME CATEGORIES`: `aspect-[3/4]`
  - `GamesPage` catalogue: `aspect-[4/3]`
  - Random `PLAY` grid: `aspect-square`
  - **Inconsistency**: 4 different aspect ratios across the same game assets (`745x1024` / `1086x1448` portrait covers), causing cropping on `4:3` and `1:1` cards.

---

## 4. Icons, Images & Animations
- **Icons**: `lucide-react` (`^0.468.0`) across UI + custom multi-color inline SVGs in `NavIcons.jsx` and `FeaturePages.jsx` (`BundleArt`).
- **Game Artwork**: `GameArtwork.jsx` maps `gameCode` to `/games/<slug>/banner.jpg` for 10 external games, and falls back to inline SVG vector illustrations for the 5 built-in React games.
- **Animations**: `framer-motion` (`^11.15.0`) is installed, but only used on `HomePage.jsx` (`whileHover={{ scale: 1.04, y: -3 }}` on `TOP GAMES` cards). All other transitions use CSS `transition` / `animate-pulse`.

---

## 5. Layout, Breakpoints & Navigation
- **Container**: `mx-auto w-[92%] max-w-[1800px]` in `MainLayout.jsx`.
- **Breakpoints**: Standard Tailwind (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- **Desktop Header (`lg:block`)**: `84px` sticky top bar with logo, 5 nav links (`HOME`, `Astro`, `Chat`, `Games`, `Live TV`), search input (`w-56`), diamond pill, sound toggle, notification bell, avatar dropdown.
- **Mobile Header (`lg:hidden`)**: Two-tier sticky header (top row: `PV PASS` badge, diamond pill, bell, avatar; second row: horizontal scrollable 5-icon nav + white search button).
- **Mobile Bottom Navigation (`lg:hidden`)**: Fixed floating pill (`inset-x-3 bottom-3 rounded-[26px]`) with 5 links (`Astro`, `Events`, `Home`, `Games`, `Account`). Note: `MainLayout` uses `pb-24` on `<main>` to clear it, while `WalletPage` bypasses `MainLayout` and uses its own sticky bottom `BUY` bar with `pb-[max(12px,env(safe-area-inset-bottom))]`.
