# Phase 1 — Reusable Component Inventory

All new UI primitives live in `frontend/src/components/ui/` and are exported from [index.js](file:///e:/Zo-games-/frontend/src/components/ui/index.js).

| Component | File | Variants / Props | Min Touch Target |
| :--- | :--- | :--- | :--- |
| `Button` | [Button.jsx](file:///e:/Zo-games-/frontend/src/components/ui/Button.jsx) | `primary`, `secondary`, `outline`, `ghost`, `emerald`, `destructive`, `size` (`sm`, `md`, `lg`, `icon`), `loading`, `disabled`, `fullWidth` | `44×44px` (`48px` on `lg`) |
| `Card`, `GameCardFoundation`, `WalletSummaryCard`, `TournamentInfoCard`, `ListItem`, `StatCard` | [Card.jsx](file:///e:/Zo-games-/frontend/src/components/ui/Card.jsx) | `elevated`, `padding`, `tone` (`default`, `emerald`, `gold`, `primary`) | `44px` min height on interactive `ListItem` & card CTAs |
| `FieldLabel`, `FieldError`, `Input`, `SearchInput`, `PasswordInput`, `Select`, `Checkbox`, `Radio` | [FormControls.jsx](file:///e:/Zo-games-/frontend/src/components/ui/FormControls.jsx) | Labels, `required` asterisk, `aria-invalid`, `aria-describedby`, clear button, password toggle | `44px` min height on all inputs/toggles |
| `NavItem`, `IconContainer`, `CategoryChip`, `TabItem`, `SectionHeading` | [NavigationPrimitives.jsx](file:///e:/Zo-games-/frontend/src/components/ui/NavigationPrimitives.jsx) | `active`, `aria-current="page"`, `aria-pressed`, `role="tab"`, `aria-selected`, `viewAllTo` | `44px` min height |
| `Badge`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`, `StatusBanner`, `Dialog` | [Feedback.jsx](file:///e:/Zo-games-/frontend/src/components/ui/Feedback.jsx) | `neutral`, `primary`, `emerald`, `gold`, `error`, `navy`; Escape-key close on `Dialog`; `role="alert"` / `role="status"` | `44×44px` dialog close & action buttons |
| `GameArtwork` + `ARTWORK_PRESETS` | [GameArtwork.jsx](file:///e:/Zo-games-/frontend/src/components/game/GameArtwork.jsx) | `preset`: `hero` (`16:9`/`21:9`), `cover` (`4:3`), `thumb` (`1:1`), `promo` (`16:9`); `objectPosition`, `loading="lazy"`, `onError` fallback | Preserves 100% backward compatibility with existing callers |
