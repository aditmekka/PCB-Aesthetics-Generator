import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from './defaults';
import { evaluateJlcpcb } from './jlcpcb';
import type { JlcReport, SpecFinding } from './jlcpcb';
import {
  DPI_PRESETS,
  clampDpi,
  clampSingleIndex,
  dpiPresetFor,
  issueFindings,
} from './exportOptions';

function makeReport(findings: SpecFinding[]): JlcReport {
  return {
    profile: 'standard',
    thresholds: evaluateJlcpcb(
      { labels: [], plateClearanceMm: null, plateClipped: false, plateShown: false },
      'standard',
      2400
    ).thresholds,
    status: 'warn',
    findings,
    errorCount: 0,
    warningCount: 0,
    passCount: 0,
    summary: 'test',
    minHeightMm: 0,
    minGapMm: null,
    minStrokeMm: null,
  };
}

function finding(status: SpecFinding['status']): SpecFinding {
  return { id: status, title: status, status, detail: 'x' };
}

describe('dpiPresetFor', () => {
  it('returns the matching preset for a preset value', () => {
    expect(dpiPresetFor(2400)).toBe(2400);
    expect(DPI_PRESETS).toEqual([600, 1200, 2400, 6000, 12000]);
  });

  it('returns custom for any other value', () => {
    expect(dpiPresetFor(300)).toBe('custom');
  });
});

describe('issueFindings', () => {
  it('keeps only fail and warn findings', () => {
    const report = makeReport([
      finding('pass'),
      finding('warn'),
      finding('fail'),
      finding('note'),
      finding('na'),
    ]);
    expect(issueFindings(report).map((f) => f.status)).toEqual(['warn', 'fail']);
  });

  it('returns an empty list for a clean default config report', () => {
    const report = evaluateJlcpcb(
      { labels: [], plateClearanceMm: null, plateClipped: false, plateShown: false },
      'standard',
      2400
    );
    expect(issueFindings(report)).toEqual([]);
  });
});

describe('clampSingleIndex', () => {
  it('clamps an index past the last label', () => {
    expect(clampSingleIndex(5, 3)).toBe(2);
  });

  it('clamps negative and non-finite indexes to 0', () => {
    expect(clampSingleIndex(-2, 3)).toBe(0);
    expect(clampSingleIndex(Number.NaN, 3)).toBe(0);
  });

  it('returns 0 when there are no labels', () => {
    expect(clampSingleIndex(4, 0)).toBe(0);
  });
});

describe('clampDpi', () => {
  it('keeps values in range', () => {
    expect(clampDpi(2400)).toBe(2400);
  });

  it('clamps below the minimum and above the maximum', () => {
    expect(clampDpi(0)).toBe(72);
    expect(clampDpi(50000)).toBe(20000);
  });

  it('treats non-finite input as the minimum', () => {
    expect(clampDpi(Number.NaN)).toBe(72);
  });
});

describe('default config DPI', () => {
  it('uses a preset DPI', () => {
    expect(dpiPresetFor(DEFAULT_CONFIG.export.dpi)).toBe(2400);
  });
});
