import type { Arrangement, HAlign, VAlign } from './types';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LabelDims {
  textWidthPx: number;
  textHeightPx: number;
  boxWidthPx: number;
  boxHeightPx: number;
}

/** Approximate ratio of a font's cap height to its font-size. */
export const CAP_HEIGHT_RATIO = 0.72;

export function mmToPx(mm: number, pxPerMm: number): number {
  return mm * pxPerMm;
}

export function pxToMm(px: number, pxPerMm: number): number {
  return px / pxPerMm;
}

export function pxPerMmFromDpi(dpi: number): number {
  return dpi / 25.4;
}

/**
 * Font-size (px) needed so the actual cap height equals `heightMm`.
 *
 * `capHeightRatio` is cap-height / font-size for the selected font. It is
 * measured from the real font at runtime (see `getCapHeightRatio`), because it
 * varies a lot: ~0.65 for Courier-metric monospace, ~0.72 for Arial. Assuming
 * 0.72 for every font makes "1 mm" text up to 10% too small, which would
 * silently violate JLCPCB's 1 mm minimum.
 */
export function fontSizeFromHeight(
  heightMm: number,
  pxPerMm: number,
  capHeightRatio: number = CAP_HEIGHT_RATIO
): number {
  const ratio = capHeightRatio > 0 ? capHeightRatio : CAP_HEIGHT_RATIO;
  return mmToPx(heightMm, pxPerMm) / ratio;
}

/** Horizontal glyph scale applied to match KiCad's width/height sizing. */
export function horizontalScale(widthMm: number, heightMm: number): number {
  if (heightMm <= 0) return 1;
  return widthMm / heightMm;
}

/** Uniform scale (0..1) that makes ink fit inside the available area without upscaling. */
export function fitScaleForBox(
  availW: number,
  availH: number,
  inkW: number,
  inkH: number
): number {
  if (inkW <= 0 && inkH <= 0) return 1;
  if (availW <= 0 || availH <= 0) return 0;
  const byWidth = inkW > 0 ? availW / inkW : Infinity;
  const byHeight = inkH > 0 ? availH / inkH : Infinity;
  const scale = Math.min(1, byWidth, byHeight);
  return Number.isFinite(scale) && scale > 0 ? scale : 0;
}

/** Ink centre offset (px) from the box centre after alignment, padding, and numeric offset. */
export function inkOffsetInBox(args: {
  boxW: number;
  boxH: number;
  inkW: number;
  inkH: number;
  padX: number;
  padY: number;
  hAlign: HAlign;
  vAlign: VAlign;
  offsetX: number;
  offsetY: number;
}): { x: number; y: number } {
  const { boxW, boxH, inkW, inkH, padX, padY, hAlign, vAlign, offsetX, offsetY } = args;
  let x: number;
  if (hAlign === 'left') x = -boxW / 2 + padX + offsetX + inkW / 2;
  else if (hAlign === 'right') x = boxW / 2 - padX + offsetX - inkW / 2;
  else x = offsetX;

  let y: number;
  if (vAlign === 'top') y = -boxH / 2 + padY + offsetY + inkH / 2;
  else if (vAlign === 'bottom') y = boxH / 2 - padY + offsetY - inkH / 2;
  else y = offsetY;

  return { x, y };
}

/** Width shared by every box when uniform sizing is enabled, or null with no labels. */
export function uniformBoxWidth(boxWidths: number[]): number | null {
  if (boxWidths.length === 0) return null;
  return Math.max(...boxWidths);
}

/** Compute a label's box dimensions (px) from text dimensions + padding. */
export function computeLabelDims(
  textWidthPx: number,
  textHeightPx: number,
  padXPx: number,
  padYPx: number
): LabelDims {
  return {
    textWidthPx,
    textHeightPx,
    boxWidthPx: textWidthPx + 2 * padXPx,
    boxHeightPx: textHeightPx + 2 * padYPx,
  };
}

/**
 * Center position of the i-th enabled label (mm from the origin),
 * once the strip is laid out along `arrangement` at `pitch`.
 */
export function labelCenter(
  i: number,
  pitchMm: number,
  arrangement: Arrangement
): { x: number; y: number } {
  if (arrangement === 'row') return { x: i * pitchMm, y: 0 };
  return { x: 0, y: i * pitchMm };
}
