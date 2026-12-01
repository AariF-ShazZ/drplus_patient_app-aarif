# DrPlus Design System (`src/theme`)

The single source of truth for colors, typography, spacing, radii, shadows and layout in the DrPlus Patient app.
It matches the visual language of the DrPlus patient website.

> For full token tables, Do's & Don'ts, and font/rebranding instructions, see [`docs/DESIGN_SYSTEM.md`](../../docs/DESIGN_SYSTEM.md).

## Files

| File | Responsibility |
| --- | --- |
| `colors.ts` | `palette` (raw brand hex values) and `colors` (semantic roles such as `primary`, `textPrimary`, `border`). |
| `typography.ts` | Font families, sizes, weights, line heights, letter spacing, and semantic `textVariants`. |
| `spacing.ts` | Spacing scale for padding, margin and gap. |
| `radius.ts` | Corner radius tokens. |
| `shadows.ts` | Cross-platform elevation presets (iOS `shadow*` + Android `elevation`). |
| `layout.ts` | Shared layout constants (screen padding, control heights, icon/avatar sizes). |
| `theme.ts` | Puts all tokens together in one typed `theme` object. |
| `index.ts` | Public entry point. Always import from `@/theme`. |

Imports only go in one direction (`colors`/`spacing` → `typography`/`shadows`/`layout` → `theme` → `index`), so there are no circular imports.

## Usage

```tsx
import { StyleSheet } from 'react-native';
import { theme } from '@/theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    gap: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    padding: theme.layout.cardPadding,
    ...theme.shadows.card,
  },
  title: {
    ...theme.typography.variants.screenTitle,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
  },
});
```

You can also use named imports: `import { colors, spacing, textVariants } from '@/theme';`

### Text variants

`display`, `screenTitle`, `sectionTitle`, `cardTitle`, `body`, `bodySecondary`, `caption`, `label`, `button`

Spread a variant into a style (`...theme.typography.variants.body`), then override only what you need, such as `color`.

### Shadows

`none`, `sm`, `card`, `floating`, `modal`. On Android, a view with a shadow must have a `backgroundColor`.

## Rules

1. **No hardcoded colors** in screens or components. Hex values may only appear in `palette` in `colors.ts`.
2. **No arbitrary spacing.** Use `theme.spacing.*` or `theme.layout.*`.
3. **No repeated typography.** Use `theme.typography.variants.*`. Add a new variant here instead of copying styles around.
4. Use semantic tokens (`colors.primary`) instead of palette values (`palette.teal600`) in UI code.
5. All reusable components must take their values from the theme.
6. Add a new token here before using a new value anywhere else.
7. Keep it simple: plain `StyleSheet` + tokens, with no extra styling framework.

## Changing the brand color

Edit `palette` in `colors.ts`:

```ts
teal600: '#0E7C74', // → colors.primary, colors.borderFocus
teal700: '#09665F', // → colors.primaryDark
teal100: '#E6F4F2', // → colors.primaryLight
teal50:  '#F0F9F8', // → colors.primarySoft
```

Every component that uses `theme.colors.primary` (and the related tokens) updates automatically.
