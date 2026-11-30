# Design System — M.F. Miller Supply Co.

## Visual Ethos

The interface sits at the intersection of a heritage American manufacturer, an independent technical journal, and a crisp native desktop utility. Every element favors legibility, measured hierarchy, and restraint.

## Semantic Palette

Defined centrally in `apps/web/src/styles/themes.css` and mapped via Tailwind CSS v4 `@theme inline`:

| Token | Light (Warm Paper) | Dark (Workshop) | Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#F4F1E8` | `#171C18` | Primary page canvas |
| `--surface` | `#FCFAF4` | `#202721` | Raised cards, panels, dialogs |
| `--ink` | `#222720` | `#EAE8DC` | Primary headings and strong text |
| `--ink-secondary` | `#535B50` | `#BCC4B8` | Body reading copy (WCAG AA+) |
| `--ink-muted` | `#5E655A` | `#A3ADA0` | Metadata, kickers, timestamps |
| `--accent` | `#314B3C` | `#9BB89E` | Industrial green / sage primary interactive accent |
| `--copper` | `#8C5630` | `#D19972` | Muted copper accent (contrast-tuned for text) |
| `--border` | `#D6D8CD` | `#37423A` | Hairline architectural rules |

Each product retains a distinct accent token (`--product-homeberry`, `--product-dispersion`, `--product-sentinel`) while harmonizing inside the studio's paper/ink system.

## Typography

All fonts are self-hosted via `@fontsource-variable/*` with zero runtime third-party font requests:

- **Editorial Serif**: `Newsreader Variable` — optical sizing for headlines, product titles, and essay headers.
- **Interface & Reading Sans**: `Geist Variable` — clean contemporary proportions for prose and controls.
- **Technical Monospace**: `Geist Mono Variable` — tabular numerals (`font-variant-numeric: tabular-nums`), metadata, code, and shortcut keycaps.

## Maker's Mark

`StudioMark` (`packages/ui/src/brand.tsx` and `apps/web/public/favicon.svg`) is constructed on a 32×32 geometric stamp grid with an industrial framed `M` and workshop plumb line. It renders cleanly in monochrome from 16px favicons to printed stationery and hardware plates.

## Accessibility & Preferences

- WCAG 2.2 AA color contrast across both themes.
- Full keyboard navigation, visible focus rings, skip link, semantic landmarks, and modal focus trapping via Radix Dialog.
- Persisted visitor controls for theme (`light`, `dark`, `system`), font scale (`100%`, `106%`, `112%`), reading measure (`standard`, `wide`), and reduced motion (`prefers-reduced-motion` + explicit toggle).
