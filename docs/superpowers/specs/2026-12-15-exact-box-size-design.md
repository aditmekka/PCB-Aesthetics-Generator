# Exact box size with text fit, and outline mode

Date: 2026-12-15

## Intent

Let a label box be an exact physical size (for example 1.6 mm x 1.6 mm to match a pad), with the text shrinking uniformly to fit inside it. Also add an inverted rendering mode where the filled knockout box becomes an outline and the text becomes solid ink.

## Exact box behaviour

- New `box.exactSize` toggle with `exactWidthMm` and `exactHeightMm` fields in Style > Shape. Defaults: off, 1.6 mm x 1.6 mm.
- When on, every enabled label's box is exactly that width and height. It overrides the hug size and the uniform box length option, which is hidden while exact size is active.
- Text fit: available ink area is the exact box minus the current Pad X / Pad Y on each side (in outline mode each margin is at least the outline width so text clears the outline). If the rendered ink (including stroke boost) is larger, scale the label's text uniformly: height, width, stroke target, and letter spacing are all multiplied by the same factor, capped at 1. Text stays centred; padding is preserved.
- If padding leaves no available area, the text is not drawn and the box stays exact.
- JLCPCB measurement continues to use real ink extents. The box-to-ink wall becomes the actual minimum distance from ink to box edge, which matters for exact and uniform boxes. Shrunk text is reported honestly by the existing checks.
- Exact boxes flow through preview, PNG export, footprint export, plate clearance, and the spec panel automatically.

## Outline (inverted) mode

- New `box.mode: 'knockout' | 'outline'` with a "Box rendering" segmented control in Shape, default `'knockout'`. New `box.outlineWidthMm` field (default 0.2 mm) shown as "Outline stroke" when outline mode is active.
- In outline mode, per-label boxes and a shown plate are no longer filled; they draw as stroked outlines in the box colour. Text draws as solid ink (box colour in colorized preview/export so it matches the outline, black in KiCad-black export).
- Outlines are drawn inside the box bounds (inset by half the stroke) so an exact box keeps its outer physical size. The line width is clamped to the smaller box dimension.
- Labels with no box and no plate already draw solid text; unchanged. Plate corner flags and `disableBoxes` apply as before.
- Spec measurement: in outline mode the text is solid ink, wall distance subtracts the outline width from the ink-to-edge distance, and plate clearance subtracts it too. Gap logic and export resolution checks stay.
- Preview, PNG export, footprint export, and spec panel all follow because rendering goes through `createScene`.

## Out of scope

Per-label sizes, changing alignment semantics, auto-choosing stroke or padding, separate outline colours.
