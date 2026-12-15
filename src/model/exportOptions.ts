import type { JlcReport, SpecFinding } from './jlcpcb';

export const DPI_PRESETS = [600, 1200, 2400, 6000, 12000] as const;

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
