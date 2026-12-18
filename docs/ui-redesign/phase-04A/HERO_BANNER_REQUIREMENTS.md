# Phase 4A — Hero Banner Requirements

## 1. Active Hero Slides (`GET /api/v1/home` — 6 Banners)

| ID | Title | Destination | Current Mobile / Desktop Art | Current Issues | Target Mobile (`1080×720`) & Desktop (`1920×800`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `6b2500c8e1b1b050adce6801` | Subway Surf | `/play/SUBWAY_SURF` | `subway-surf-mobile.jpg` (`1448×1086`, `432 KB`) / `subway-surf-desktop.jpg` (`2000×666`, `357 KB`) | Giant baked-in `"SUBWAY SURF"` logo; heavy file size; IP similarity | `/assets/zo-games/heroes/mobile/subway-surf-hero.webp` & `desktop/subway-surf-hero.webp` |
| `6b2500c8e1b1b050adce6802` | Balloon Popping | `/play/BALLOON_POPPING` | `balloon-popping-mobile.webp` (`78.6 KB`) / `balloon-popping-desktop.webp` (`56.1 KB`) | Baked-in text/cartoon style inconsistent with studio 3D | `/assets/zo-games/heroes/mobile/balloon-popping-hero.webp` & `desktop/...` |
| `6b2500c8e1b1b050adce6803` | Fruit Ninja | `/play/FRUIT_NINJA` | `fruit-ninja-mobile.jpg` (`1024×768`, `548 KB`) / `fruit-ninja-desktop.jpg` (`1024×341`, `122 KB`) | `548 KB` mobile JPG; baked-in title; trademark risk | `/assets/zo-games/heroes/mobile/fruit-ninja-hero.webp` & `desktop/...` |
| `6b2500c8e1b1b050adce6804` | Road Cross Ultra | `/play/ROAD_CROSS_ULTRA` | `road-cross-ultra-mobile.jpg` (`1024×768`, `476 KB`) / `road-cross-ultra-desktop.png` (`1024×341`, `102 KB`) | Duplicate `.jpg`/`.png` on disk; `476 KB` mobile JPG; baked-in text | `/assets/zo-games/heroes/mobile/road-cross-ultra-hero.webp` & `desktop/...` |
| `6b2500c8e1b1b050adce6805` | Monster Squid | `/play/MONSTER_SURVIVAL` | `monster-squid-mobile.jpg` (`1024×768`, `564 KB`) / `monster-squid-desktop.jpg` (`1024×341`, `118 KB`) | `564 KB` mobile JPG; title `"Monster Squid"` mismatches `"Monster Survival"` | `/assets/zo-games/heroes/mobile/monster-survival-hero.webp` & `desktop/...` |
| `6b2500c8e1b1b050adce6806` | Talk to Astrologer | `/astro` | `astrologer-mobile.jpg` (`1024×768`, `398 KB`) / `astrologer-desktop.jpg` (`1024×341`, `73 KB`) | Non-gaming astrology promo in primary gaming hero | Documented in Brand Audit: keep `/astro` route intact, optionally move lower or restyle as clean studio promo |

## 2. Container & Framing Specification
- **Master Dimensions**: Mobile `1080×720` (`3:2`), Desktop `1920×800` (`12:5`).
- **Subject Placement & Text-Safe Zone**: Place main character/focal action in the **right 55%** (desktop) or **upper-right 60%** (mobile) so the **bottom-left 40%** serves as a clean Midnight Navy gradient scrim text-safe zone (`title`, `subtitle`, `CTA`).
- **Container Note**: Once text-free `1080×720` / `1920×800` art is ready in Phase 4B, `HeroCarousel.jsx` can transition from the Phase 3.1 2-zone split card back to a single integrated cinematic `aspect-[3/2]` (`~240px` mobile) / `lg:h-[340px]` showcase without baked-in text collisions!
