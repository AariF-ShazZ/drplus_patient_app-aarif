# DrPlus Design System & Global Theme Guide

All visual styling in the DrPlus Patient Mobile App is powered by `src/theme` (imported via `@/theme`). It translates the DrPlus web brand identity into scalable, mobile-first tokens for iOS and Android.

---

## 1. Quick Import

```tsx
import { StyleSheet } from 'react-native';
import { theme } from '@/theme';
// Or import individual token groups:
// import { colors, spacing, radius, shadows, textVariants, layout } from '@/theme';
```

---

## 2. Color System (`src/theme/colors.ts`)

`colors.ts` separates raw hex codes (`palette`) from semantic UI roles (`colors`).
**Rule:** Components and screens must ONLY use `theme.colors.*` — never raw hex strings or `palette.*` directly.

### Primary Brand Colors
| Token | Hex | Usage |
| --- | --- | --- |
| `colors.primary` | `#0E7C74` | Primary buttons, active states, links, key icons |
| `colors.primaryDark` | `#09665F` | Pressed states on primary buttons/controls |
| `colors.primaryLight` | `#E6F4F2` | Selected chips, subtle brand badges, icon containers |
| `colors.primarySoft` | `#F0F9F8` | Tinted section backgrounds, highlighted cards |

### Background & Surface Colors
| Token | Hex | Usage |
| --- | --- | --- |
| `colors.background` | `#F7FAFA` | Default screen background |
| `colors.surface` | `#FFFFFF` | Cards, inputs, modals, sheets, headers |
| `colors.surfaceSecondary` | `#F3F7F6` | Secondary containers, subtle list groupings |

### Text Colors
| Token | Hex | Usage |
| --- | --- | --- |
| `colors.textPrimary` | `#183331` | Headings, primary body copy |
| `colors.textSecondary` | `#6B8180` | Subtitles, descriptions, metadata |
| `colors.textMuted` | `#96A6A5` | Placeholders, captions, disabled labels |
| `colors.textInverse` | `#FFFFFF` | Text on `primary` or dark backgrounds |

### Border & Semantic Colors
| Token | Hex | Usage |
| --- | --- | --- |
| `colors.border` | `#E2EBE9` | Default card & input borders |
| `colors.borderLight` | `#EDF2F1` | Subtle dividers & soft card borders |
| `colors.borderFocus` | `#0E7C74` | Focused text input border |
| `colors.success` / `successLight` | `#16A34A` / `#EAF8EF` | Available status, confirmations |
| `colors.warning` / `warningLight` | `#F59E0B` / `#FFF7E6` | Pending states, cautions |
| `colors.error` / `errorLight` | `#DC2626` / `#FEF2F2` | Validation errors, destructive actions |
| `colors.info` / `infoLight` | `#0284C7` / `#EFF8FF` | Informational banners & tips |
| `colors.overlay` | `rgba(24, 51, 49, 0.45)` | Modal & bottom-sheet backdrop |

### How to Change the Brand Color Globally
Update `palette.teal600` (and companion shades `teal700`, `teal100`, `teal50`) in `src/theme/colors.ts`. Every screen and component using `theme.colors.primary` updates automatically.

---

## 3. Typography (`src/theme/typography.ts`)

Uses native platform system fonts (`System` on iOS, `sans-serif` / `sans-serif-medium` on Android) for crisp rendering and zero bundle overhead.

### Semantic Text Variants (`theme.typography.variants`)

Always spread a variant first, then override `color` or `textAlign` only if needed:

| Variant | Size / LineHeight | Weight | Default Color | Typical Usage |
| --- | --- | --- | --- | --- |
| `display` | 32 / 40 | `700` | `textPrimary` | Hero / onboarding headlines |
| `screenTitle` | 24 / 32 | `700` | `textPrimary` | Top-level screen titles |
| `sectionTitle` | 20 / 28 | `600` | `textPrimary` | Home & detail section headers |
| `cardTitle` | 17 / 24 | `600` | `textPrimary` | Doctor name, card headers |
| `body` | 15 / 22 | `400` | `textPrimary` | Standard body paragraphs |
| `bodySecondary` | 13 / 18 | `400` | `textSecondary` | Specialty, clinic address, subtext |
| `label` | 13 / 18 | `500` | `textPrimary` | Input labels, badges, filter chips |
| `caption` | 12 / 16 | `400` | `textMuted` | Timestamps, helper/footnote text |
| `button` | 15 / 22 | `600` | `textInverse` | Primary CTA button text |

### Adding Custom Brand Fonts Later
1. Load font files in `src/app/_layout.tsx` using `useFonts` from `expo-font` while holding the splash screen.
2. Update `fontFamily` in `src/theme/typography.ts`. No screen files need to change.

---

## 4. Spacing, Radius, Shadows & Layout

### Spacing (`theme.spacing`)
`none: 0` · `xxs: 2` · `xs: 4` · `sm: 8` · `md: 12` · `lg: 16` · `xl: 20` · `xxl: 24` · `xxxl: 32` · `section: 40`

### Border Radius (`theme.radius`)
`none: 0` · `sm: 6` (tags/chips) · `md: 10` (buttons/inputs) · `lg: 14` (cards) · `xl: 18` (large cards) · `xxl: 24` (sheets/modals) · `pill: 999` (pills/avatars)

### Shadows (`theme.shadows`)
Cross-platform presets combining iOS `shadow*` props and Android `elevation`:
- `none` · `sm` (inputs/chips) · `card` (doctor/info cards) · `floating` (sticky bars/FABs) · `modal` (sheets/dialogs)
- **Android note:** Any view using a shadow preset **must** also set `backgroundColor` (usually `theme.colors.surface`), otherwise Android `elevation` will not render properly.

### Layout Constants (`theme.layout`)
- `screenPaddingHorizontal` (`16`), `screenPaddingVertical` (`16`), `sectionGap` (`24`), `cardPadding` (`16`), `listItemGap` (`12`)
- `minTouchTarget` (`44`), `buttonHeight` (`48`), `buttonHeightSm` (`36`), `inputHeight` (`48`), `headerHeight` (`56`)
- `iconSize` (`sm: 16`, `md: 20`, `lg: 24`, `xl: 32`)
- `avatarSize` (`sm: 32`, `md: 48`, `lg: 64`, `xl: 96`)

---

## 5. Do's & Don'ts

```tsx
// ❌ DON'T: Hardcode hex colors, arbitrary numbers, or raw font definitions
const badStyles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#183331',
  },
});

// ✅ DO: Consume centralized tokens from @/theme
const goodStyles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    padding: theme.layout.cardPadding,
    borderRadius: theme.radius.lg,
    ...theme.shadows.card,
  },
  title: {
    ...theme.typography.variants.cardTitle,
  },
});
```
