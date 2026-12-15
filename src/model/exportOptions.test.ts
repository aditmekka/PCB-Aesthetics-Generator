import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from './defaults';
import { evaluateJlcpcb } from './jlcpcb';
import type { JlcReport, SpecFinding } from './jlcpcb';
import { DPI_PRESETS, dpiPresetFor, issueFindings } from './exportOptions';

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

describe('default config DPI', () => {
  it('uses a preset DPI', () => {
    expect(dpiPresetFor(DEFAULT_CONFIG.export.dpi)).toBe(2400);
  });
});
