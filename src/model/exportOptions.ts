import type { JlcReport, SpecFinding } from './jlcpcb';

export const DPI_PRESETS = [600, 1200, 2400, 6000, 12000] as const;
export const MIN_DPI = 72;
export const MAX_DPI = 20000;

export function clampDpi(dpi: number): number {
  if (!Number.isFinite(dpi)) return MIN_DPI;
  return Math.min(MAX_DPI, Math.max(MIN_DPI, Math.round(dpi)));
}

export function clampSingleIndex(index: number, labelCount: number): number {
  if (labelCount <= 0 || !Number.isFinite(index)) return 0;
  return Math.min(Math.max(Math.trunc(index), 0), labelCount - 1);
}

export function dpiPresetFor(dpi: number): number | 'custom' {
  return DPI_PRESETS.includes(dpi as (typeof DPI_PRESETS)[number]) ? dpi : 'custom';
}

export function issueFindings(report: JlcReport): SpecFinding[] {
  return report.findings.filter(
    (finding) => finding.status === 'fail' || finding.status === 'warn'
  );
}

export type ExportFormat = 'png' | 'footprint';

export const EXPORT_FORMATS: readonly ExportFormat[] = ['png', 'footprint'];
