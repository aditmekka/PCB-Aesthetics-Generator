# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Browser-only Vite + React + TypeScript tool that generates "knocked-out" PCB silkscreen labels in real millimetres. Outputs high-DPI PNGs (for KiCad's Image Converter) or `.kicad_mod` footprints directly (`F.SilkS`, `B.SilkS`, `F.Mask`), with a live JLCPCB character-compliance report. No backend, no persistence beyond custom fonts in `localStorage`.

## Commands

- `npm run dev` — Vite dev server (http://localhost:5173)
- `npm run build` — `tsc && vite build` (type-check is the compile gate; no separate lint script)
- `npm test` — run all unit tests once (vitest)
- `npx vitest run src/model/jlcpcb.test.ts` — run a single test file
- `npx vitest run -t "pattern"` — run tests matching a name
- `npm run preview` — preview production build

Tests are pure-function tests in `src/model/*.test.ts` and `src/render/*.test.ts` (node environment — no DOM/canvas). Code that needs `document.createElement('canvas')`, like `renderer.ts` and `textMetrics.ts`, is not unit-tested; keep pure logic in the `model/` or helper modules so it stays testable.

## Architecture

Single unidirectional pipeline, driven from `src/App.tsx`:

```
Config (model/types.ts, initialised by model/defaults.ts)
  └─ createScene(config, dpi, 'knockout' | 'colorized')   render/renderer.ts
       ├─ computeLabels()  — per-label pixel geometry, measuring real canvas fonts
       ├─ computeLayout()  — content/plate bounds, canvas size, ink clearances
       └─ draws plate + per-label boxes, then text
            • knockout: text punched out of boxes/plate via destination-out
            • colorized: text drawn on top in preview colours
```

Key consumers of `createScene` / measurement:

- **Preview** (`App.tsx`): `createScene(config, 600, 'colorized')` on every config change.
- **PNG export** (`render/exportPng.ts`): `exportPng` forces single-label capture by toggling `enabled`, renders at `config.export.dpi`, triggers download; filename from `makeFilename` (pure, tested).
- **Footprint export** (`render/footprint.ts` + `model/footprint.ts`): `buildFootprint` renders a tight transparent knockout at `dpi = 25.4 / pixelSizeMm`, thresholds the alpha channel into a 1-bit mask, then `binaryMaskToFootprint` (pure, tested) merges horizontal/vertical pixel runs into `fp_poly` rectangles. Guards: 4M raster pixels and 100k polygons (`FootprintError`).
- **JLCPCB report** (`render/specMeasure.ts` + `model/jlcpcb.ts`): `evaluateJlcpcbDesign` measures geometry at fixed 600 DPI (`measureSpecGeometry`) and runs the pure rule engine `evaluateJlcpcb(geometry, profile, exportDpi)`. `applyJlcpcbRecommendations(config, profile)` clamps height/stroke/padding/plate margin/DPI to recommended values.

### Measuring model (important)

- **Cap height**: `textMetrics.getCapHeightRatio(family, weight)` measures the real `H` ascent of the browser font (cached); `fontSizeFromHeight` uses it instead of a fixed 0.72 so "height mm" is true glyph cap height. Falls back to `CAP_HEIGHT_RATIO` when unmeasurable.
- **Graphics-based layout**: labels align and box-fit on actual glyph ink extents (`measureTextInk` / `actualBoundingBox*`), not advance widths. Alignment offsets the box+text unit so the ink edge sits on the pitch anchor.
- **Stroke boost**: `textMetrics.measureTextRendering` rasterises the text into an offscreen canvas, runs `analyzeInkMask` (`render/inkMetrics.ts`, pure) to estimate stem width and inter-character gaps, and adds a canvas outline stroke only when the font's stem is thinner than `text.thickness`. Results are cached; returns `boostMm`, `strokeMm`, `letterGapMm`.
- **Ink walls / gaps**: `measureSpecGeometry` derives wall thickness (plate edge or box padding to ink) and neighbour gap (box-to-box when separate boxes, ink-to-ink otherwise) for the rule engine. Fixed measurement DPI means the report does not change with export DPI.
- **Knockout semantics**: when `plate.showPlate` and `plate.disableBoxes` are set, per-label boxes are suppressed; without a box or plate, knockout mode draws text solid black because there is no filled region to punch through. An explicit `plate.widthMm`/`heightMm` defines the canvas exactly (no extra export margin) and `plateClipped` catches labels cut off by it.

### Layer semantics

- `F.SilkS`: knockout artwork normal use. `B.SilkS`: back side — footprint header uses `B.Cu`/`B.SilkS`/`B.Fab`.
- `F.Mask`: artwork written as solder-mask openings (filled areas opened). JLCPCB character checks apply only to silkscreen, not mask; the UI documents this rather than blocking it.
- Footprint format version `20211014` (KiCad 6+), polygons filled with 0.01 mm stroke to avoid seams.

## Conventions / gotchas

- All mm↔px conversion goes through `model/layout.ts` (`pxPerMmFromDpi = dpi / 25.4`); never hard-code DPI assumptions in a render path. Geometry is computed in pixels then reported in mm for the spec panel.
- `measureTextInk` relies on `CanvasRenderingContext2D.letterSpacing` (modern browsers only).
- `Config` is immutable-by-convention: components receive `config` and `setConfig`; update nested fields with spread copies. Defaults live only in `model/defaults.ts`.
- `LabelConfig.style` is a `Partial<TextStyle>` override merged via `resolveTextStyle`; when changing a global text setting, preserve per-label overrides (see `applyJlcpcbRecommendations` for the pattern).
- `render/clipboard.ts` handles clipboard copy fallback for footprint text.
- `img2mod/img2mod.py` is the GPLv2 reference implementation the TypeScript port follows — do not modify it as part of app features.
- Sidebar panels are one component per section in `src/components/`; `Fields.tsx` holds shared input primitives.
