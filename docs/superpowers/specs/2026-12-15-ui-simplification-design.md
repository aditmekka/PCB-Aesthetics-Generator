# UI simplification and antislop rework

Date: 2026-12-15

## Intent

The sidebar asks the user to parse nine stacked sections with overlapping settings. The
typical session is labels, layout, then export. Reorganise the UI around that flow and
apply the antislop rules while keeping every feature.

## Direction

Dark workshop EDA tool: near-black green-tinted neutrals, solder-yellow accent, UI sans
for controls, tabular numerals for measurements. Dial: ENERGY 2 / RHYTHM 1 / MOTION 1.
Dark default is justified because PCB tools (KiCad) are dark and the silkscreen artwork
needs a calm contrast field.

Palette tokens: background, panel, input, border, text, muted, accent, plus pass, warn,
fail, note. Only the accent is a colour gesture; status colours are semantic only.

## Approach (chosen)

Task tabs with progressive disclosure:

1. **Labels tab** - label rows (enable, individual box, text, move, remove) + Layout
   (arrangement, pitch, orientation). Origin X/Y moves into an Advanced disclosure.
2. **Style tab** - Text (font, weight, height, stroke target; width, letter spacing,
   alignment in Advanced), Shape (box padding/corner radius; plate toggle reveals plate
   margin, radius, corner flags, fixed size), Colors (box/board/text, preview bg).
3. **Export tab** - format switch PNG | KiCad footprint. PNG: DPI preset select
   (including Custom), export style, background when knockout, capture + label when
   single, margin in Advanced, primary Download PNG. Footprint: layer, pixel size,
   center, Download / Copy, status line and layer notes.
4. **JLCPCB compliance** - moves out of the sidebar to a compact panel under the
   preview header: status badge plus failing and warning findings only, expandable to
   all checks, with profile, Apply recommended values and the export guard.

Redundancies removed:

- DPI number field and preset buttons become one preset select.
- Plate-only controls hide when the plate is off; box-vs-plate precedence is only shown
  where it applies.
- Export controls are conditional on the chosen format and style.
- Three "margin" concepts get distinct labels and live in their owning groups.
- Passing JLCPCB checks collapse by default; hints move into disclosures.

No `Config` field or export behaviour changes.

## Accessibility and resilience

- Native buttons, inputs, selects and disclosure `<details>` (or equivalent button with
  `aria-expanded`); visible labels on every field; visible focus ring; cursor pointer.
- Empty state when no labels are enabled; single-label capture select handles missing
  index; export buttons remain enabled and validate as today.
- Responsive: below 860px the sidebar stacks above the preview with no horizontal
  overflow; tap targets >= 44px on narrow screens.

## Out of scope

Model/renderer logic, JLCPCB rules, footprint generation, README example assets, and a
light theme toggle (dark default is the product's chosen identity).
