import { useState } from 'react';
import type { Config } from '../model/types';
import type { JlcReport } from '../model/jlcpcb';
import { Disclosure } from './Disclosure';
import { NumberField, Section, SelectField } from './Fields';
import { DPI_PRESETS, dpiPresetFor } from '../model/exportOptions';
import { measureContent } from '../render/renderer';
import { exportPng } from '../render/exportPng';

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  report: JlcReport;
}

export function ExportControls({ config, setConfig, report }: Props) {
  const e = config.export;
  const set = (patch: Partial<Config['export']>) =>
    setConfig((c) => ({ ...c, export: { ...c.export, ...patch } }));

  const content = measureContent(config, e.dpi);
  const [customDpi, setCustomDpi] = useState(false);
  const preset = customDpi ? 'custom' : dpiPresetFor(e.dpi);
  const singleIndex =
    config.labels.length > 0
      ? Math.min(Math.max(e.singleIndex, 0), config.labels.length - 1)
      : 0;

  const handleExport = () => {
    if (config.spec.guardExport && e.style === 'knockout' && report.status === 'fail') {
      const details = report.findings
        .filter((finding) => finding.status === 'fail')
        .map((finding) => `- ${finding.title}: ${finding.detail}`)
        .join('\n');
      const proceed = window.confirm(
        `This design exceeds ${report.errorCount} JLCPCB limit${
          report.errorCount === 1 ? '' : 's'
        }:\n\n${details}\n\nJLCPCB may widen or remove silkscreen features. Export anyway?`
      );
      if (!proceed) return;
    }
    exportPng(config);
  };

  return (
    <Section title="PNG image">
      <SelectField
        label="Resolution"
        value={preset === 'custom' ? 'custom' : String(preset)}
        onChange={(v) => {
          if (v === 'custom') {
            setCustomDpi(true);
          } else {
            setCustomDpi(false);
            set({ dpi: Number(v) });
          }
        }}
        options={[
          ...DPI_PRESETS.map((d) => ({ label: `${d} DPI`, value: String(d) })),
          { label: 'Custom', value: 'custom' },
        ]}
      />
      {preset === 'custom' && (
        <NumberField
          label="Custom DPI"
          step={100}
          min={72}
          max={20000}
          value={e.dpi}
          onChange={(v) => set({ dpi: v })}
        />
      )}
      <SelectField
        label="Style"
        value={e.style}
        onChange={(v) => set({ style: v as Config['export']['style'] })}
        options={[
          { label: 'KiCad black (knockout)', value: 'knockout' },
          { label: 'Colorized', value: 'colorized' },
        ]}
      />
      {e.style === 'knockout' && (
        <SelectField
          label="Background"
          value={e.background}
          onChange={(v) => set({ background: v as Config['export']['background'] })}
          options={[
            { label: 'Transparent', value: 'transparent' },
            { label: 'White', value: 'white' },
          ]}
        />
      )}
      <SelectField
        label="Capture"
        value={e.capture}
        onChange={(v) => set({ capture: v as Config['export']['capture'] })}
        options={[
          { label: 'Whole strip', value: 'strip' },
          { label: 'Single label', value: 'single' },
        ]}
      />
      {e.capture === 'single' &&
        (config.labels.length > 0 ? (
          <SelectField
            label="Label"
            value={String(singleIndex)}
            onChange={(v) => set({ singleIndex: Number(v) })}
            options={config.labels.map((label, index) => ({
              label: label.text || `(blank label ${index + 1})`,
              value: String(index),
            }))}
          />
        ) : (
          <p className="hint">Add a label in the Labels tab to pick one.</p>
        ))}

      <div className="export-info">
        <p>
          Canvas <strong>{content.boxWidthMm.toFixed(2)} × {content.boxHeightMm.toFixed(2)} mm</strong>
        </p>
        <p>
          {content.widthPx} × {content.heightPx} px at {e.dpi} DPI
        </p>
      </div>

      <Disclosure summary="Advanced export">
        <NumberField
          label="Margin"
          suffix="mm"
          step={0.1}
          min={0}
          value={e.margin}
          onChange={(v) => set({ margin: v })}
        />
      </Disclosure>

      <button type="button" className="btn btn-primary btn-full" onClick={handleExport}>
        Download PNG
      </button>
    </Section>
  );
}
