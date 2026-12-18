# Phase 4A — Asset Directory & Optimization Plan

## 1. Proposed Organized Asset Directory (Separate from Game Builds)

```text
frontend/public/assets/zo-games/
├── brand/               # zo-mark.svg, zo-wordmark.svg, favicon.ico
├── heroes/
│   ├── mobile/          # 1080×720 WebP (100–180 KB)
│   └── desktop/         # 1920×800 WebP (180–300 KB)
├── game-covers/         # 15 × 800×600 (4:3) WebP (40–90 KB)
├── game-thumbnails/     # 15 × 256×256 (1:1) WebP (10–25 KB)
├── tournaments/         # 5 × 800×450 (16:9) WebP (60–120 KB)
├── categories/          # Optional category icons
└── fallbacks/           # Generic WebP fallback cover & thumb
```

## 2. Optimization Pipeline & Budget Targets

| Asset Role | Target Dimensions | Format | Size Budget | Loading Strategy |
| :--- | :--- | :--- | :--- | :--- |
| Mobile Hero | `1080×720` (`3:2`) | WebP (q=82) | `100–180 KB` | `loading="eager"`, active slide only |
| Desktop Hero | `1920×800` (`12:5`) | WebP (q=82) | `180–300 KB` | `loading="eager"`, active slide only |
| Game Covers (`15`) | `800×600` (`4:3`) | WebP (q=80) | `40–90 KB` | `loading="lazy"` below fold, reserved `aspect-[4/3]` |
| Game Thumbnails (`15`) | `256×256` (`1:1`) | WebP (q=80) | `10–25 KB` | `loading="lazy"`, reserved `aspect-square` |
| Tournament Artwork (`5`) | `800×450` (`16:9`) | WebP (q=80) | `60–120 KB` | `loading="lazy"` |
| **Initial Homepage Transfer** | `1` hero + `6–8` covers | WebP | **`<= 1.5 MB`** (down from `3,271 KB`) | `srcset` / responsive `<picture>` |

## 3. Dependency Analysis Before Cleanup (`~446 MB` Duplicate Folders)
- **Active paths referenced by DB / `GameArtwork.jsx`**: `balloon-popping/`, `career-rush/`, `fly-for-fun/`, `fruit-ninja/`, `lottery-numbers/`, `ludo-online/`, `monster-survival/`, `road-cross-ultra/`, `subway-surf/`, `zodiac-runner/`.
- **Unreferenced duplicates on disk (`~446 MB`)**: `Career Rush new/`, `codecanyon-21100734-lottery-numbers-html5-game/`, `fun for fly/`, `Ludo Online/`, `Road Cross/`, `Subway Surf/`, `Weapon Fest/`, `weapon-fest/`, `Zodiac Runner/`.
- **Rule**: Keep all existing folders untouched during Phase 4A; archive/remove duplicates only after explicit sign-off in Phase 4B+.
