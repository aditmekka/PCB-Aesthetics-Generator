# Uniform box width

Date: 2026-12-15

## Intent

Some strips look uneven when label boxes hug their text. Add an option so every
per-label box has the same width as the widest enabled label's box. Height is
not changed and text stays centred in each widened box.

## Design

- Add `box.uniformWidth: boolean` to `Config`; default `false` so existing
  designs and exports do not change.
- Toggle in Style > Shape: "Same box length for all labels".
- `computeLabels` keeps each label's real ink extents (`inkW`, `inkH`) and,
  when the option is on, sets every `boxW` to the maximum hug width.
- `computeLayout` and `measureSpecGeometry` use stored ink extents instead of
  deriving them from `boxW - 2 * pad`, so JLCPCB checks, plate clearance, and
  footprint export see the true glyph area.
- No enabled labels: no-op. Labels with their box off still draw only text.

## Out of scope

Height matching, alignment changes, new plate behaviour.
