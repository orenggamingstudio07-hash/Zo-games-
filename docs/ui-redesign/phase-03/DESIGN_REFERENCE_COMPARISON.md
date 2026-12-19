# Phase 3 — Design Reference Comparison

| Element | ZO Fusion Design Contract / Reference | Implemented Phase 3 Behavior | Alignment |
| :--- | :--- | :--- | :--- |
| **Color Palette** | `#F4F6FA` bg, `#FFFFFF` surface, `#0D192B` navy, `#2454D6` royal blue, `#087D59` emerald, `#D4A64E` muted gold | Applied across all homepage sections; zero neon purple/pink/fluorescent green on new sections | **Aligned** |
| **Typography** | `Plus Jakarta Sans`, `tabular-nums`, `18–20px` section titles, `14–16px` card titles | Applied via Phase 1 typography classes | **Aligned** |
| **Hero Showcase** | `200–240px` mobile height, `16–20px` radius, cinematic scrim, 1 primary CTA | `196px` (`320px`) / `216px` (`360–430px`), `16–20px` radius, Midnight Navy scrim, single `Play` CTA | **Aligned** |
| **Game Cards** | 2-col mobile grid, `12px` gap, `4:3` artwork, no overlapping rank numbers | `grid-cols-2 gap-3` (`12px`), `preset="cover"` (`4:3`), clean `Play` + `Info` buttons | **Aligned** |
| **Virtual Currency Restriction** | Virtual diamonds only; no INR, deposits, withdrawals, or fake KYC/prize claims | Preserved strictly; `WalletPreview` displays virtual diamonds only | **Aligned** |
