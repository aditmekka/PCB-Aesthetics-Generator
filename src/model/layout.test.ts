import { describe, expect, it } from 'vitest';
import {
  computeLabelDims,
  fitScaleForBox,
  fontSizeFromHeight,
  inkOffsetInBox,
  mmToPx,
  pxPerMmFromDpi,
  pxToMm,
  uniformBoxWidth,
} from './layout';

const DPI = 600;
const pxPerMm = pxPerMmFromDpi(DPI);

describe('layout math', () => {
  it('converts mm to px at the given DPI', () => {
    // 2.54 mm at 600 DPI = 2.54 * 600 / 25.4 = 60 px
    expect(mmToPx(2.54, pxPerMm)).toBeCloseTo(60, 1);
  });

  it('converts px back to mm', () => {
    expect(pxToMm(60, pxPerMm)).toBeCloseTo(2.54, 2);
  });

  it('computes box dimensions from text + padding', () => {
    const dims = computeLabelDims(50, 20, 10, 5);
    expect(dims.boxWidthPx).toBe(70);
    expect(dims.boxHeightPx).toBe(30);
  });

  it('derives font-size so cap height matches the requested mm height', () => {
    const fs = fontSizeFromHeight(1, 100);
    expect(fs).toBeCloseTo(100 / 0.72, 1);
  });

  it('uses the measured cap-height ratio for the selected font', () => {
    // Courier-metric monospace has a much lower cap height than Arial.
    expect(fontSizeFromHeight(1, 100, 0.65)).toBeCloseTo(100 / 0.65, 5);
  });

  it('falls back to the default ratio when the measured ratio is invalid', () => {
    expect(fontSizeFromHeight(1, 100, 0)).toBeCloseTo(100 / 0.72, 5);
  });

  it('maps 2.54mm to exactly 60px at 600 DPI', () => {
    expect(pxPerMm).toBeCloseTo(600 / 25.4, 5);
  });
});

describe('uniformBoxWidth', () => {
  it('returns the widest box width', () => {
    expect(uniformBoxWidth([40, 72, 55])).toBe(72);
  });

  it('returns null when there are no labels', () => {
    expect(uniformBoxWidth([])).toBeNull();
  });
});

describe('fitScaleForBox', () => {
  it('returns 1 when the ink already fits', () => {
    expect(fitScaleForBox(100, 50, 80, 40)).toBe(1);
  });

  it('scales down by the width limit', () => {
    expect(fitScaleForBox(50, 100, 100, 20)).toBeCloseTo(0.5, 5);
  });

  it('scales down by the height limit', () => {
    expect(fitScaleForBox(100, 25, 20, 50)).toBeCloseTo(0.5, 5);
  });

  it('returns 0 when there is no available area', () => {
    expect(fitScaleForBox(0, 25, 20, 50)).toBe(0);
    expect(fitScaleForBox(100, -1, 20, 50)).toBe(0);
  });

  it('returns 1 for empty ink', () => {
    expect(fitScaleForBox(0, 0, 0, 0)).toBe(1);
  });
});

describe('inkOffsetInBox', () => {
  const base = {
    boxW: 100,
    boxH: 50,
    inkW: 20,
    inkH: 10,
    padX: 10,
    padY: 5,
    offsetX: 0,
    offsetY: 0,
  };

  it('centres ink with centre alignment', () => {
    expect(inkOffsetInBox({ ...base, hAlign: 'center', vAlign: 'middle' })).toEqual({
      x: 0,
      y: 0,
    });
  });

  it('places ink at the left and right padding', () => {
    expect(inkOffsetInBox({ ...base, hAlign: 'left', vAlign: 'middle' }).x).toBe(-30);
    expect(inkOffsetInBox({ ...base, hAlign: 'right', vAlign: 'middle' }).x).toBe(30);
  });

  it('places ink at the top and bottom padding', () => {
    expect(inkOffsetInBox({ ...base, hAlign: 'center', vAlign: 'top' }).y).toBe(-15);
    expect(inkOffsetInBox({ ...base, hAlign: 'center', vAlign: 'bottom' }).y).toBe(15);
  });

  it('adds the numeric offset after alignment', () => {
    expect(
      inkOffsetInBox({ ...base, hAlign: 'left', vAlign: 'top', offsetX: 5, offsetY: 3 })
    ).toEqual({ x: -25, y: -12 });
  });
});
