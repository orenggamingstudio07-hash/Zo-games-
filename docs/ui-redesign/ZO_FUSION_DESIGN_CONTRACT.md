# ZO Fusion — Competitive Edition: Approved Design Contract

This document locks the approved design direction for **ZO Games** (`E:\Zo-games-`). All Phase 1+ visual redesign work must adhere strictly to these tokens, layout rules, and functional boundaries.

---

## 1. Color Tokens

| Role | Token | Hex |
| :--- | :--- | :--- |
| Main Background | `bg-primary` | `#F4F6FA` |
| Card / Surface Background | `bg-surface` | `#FFFFFF` |
| Midnight Navy (Headers, Nav, Hero Contrast) | `navy` | `#0D192B` |
| Primary Action (CTAs, Active States) | `action-primary` | `#2454D6` |
| Emerald (Positive / Join / Verified / Success) | `emerald` | `#087D59` |
| Muted Gold (Restrained Accents, Ranks, Badges) | `gold-muted` | `#D4A64E` |
| Primary Text | `text-primary` | `#101828` |
| Secondary Text | `text-secondary` | `#667085` |
| Border / Divider | `border-subtle` | `#E2E8F0` |

---

## 2. Mobile-First Layout Contract

- **Architecture**: Mobile-first responsive architecture (`320px`–`430px` primary, `768px`–`1024px` tablet, `1280px`–`1920px` desktop).
- **Header**: `56px`–`64px` compact sticky header.
- **Page Padding**: `12px`–`16px` horizontal padding on mobile.
- **Primary Game Catalogue**: `2-column` grid on mobile with `12px` consistent card spacing (`gap-3`) and `12px`–`16px` card radius (`rounded-xl` / `rounded-2xl`).
- **Bottom Navigation**: Fixed bottom navigation bar with `env(safe-area-inset-bottom)` support (requires `viewport-fit=cover` in `index.html`).
- **Touch Targets**: Minimum `44×44px` interactive touch targets on all buttons, links, and controls.
- **Visual Restraint**:
  - No unnecessary heavy gradients, neon glows, or decorative borders.
  - Cinematic game artwork with uniform card aspect ratios.
  - Clear wallet and tournament information.
  - Accessible typography and contrast (WCAG AA).
  - Smooth, restrained animations.

---

## 3. Functional & Compliance Restrictions (Strict)

The current platform supports **virtual diamonds only**. Phase 1+ redesigns MUST:
1. Preserve existing wallet semantics (`diamondBalance`, `DiamondBundle`).
2. **Do NOT** represent diamonds as INR or real cash.
3. **Do NOT** introduce deposits, withdrawals, or payment gateway integrations.
4. **Do NOT** add fabricated KYC, SSL/certification, or regulatory badges.
5. **Do NOT** add fabricated prize pools, ratings, player counts, or security claims.
6. **Do NOT** enable monetary functionality.
7. Preserve existing backend API contracts (`/api/v1/**`) and game session logic (`GameSessionManager`, `UnityBridge`, `HTML5GameBridge`).

*Any future real-money feature requires a separate legal, compliance, and technical review.*
