import { useEffect, useRef, useState } from 'react';
import type { Config } from '../model/types';
import type { JlcReport } from '../model/jlcpcb';
import type { FootprintLayer, FootprintResult } from '../model/footprint';
import { FootprintError } from '../model/footprint';
import { buildFootprint, downloadFootprint } from '../render/footprint';
import type { FootprintOrigin } from '../render/footprint';
import { clampSingleIndex } from '../model/exportOptions';
import { copyTextToClipboard } from '../render/clipboard';
import { Disclosure } from './Disclosure';
import { NumberField, Section, SelectField } from './Fields';

interface Props {
  config: Config;
  report: JlcReport;
}

type Status = { tone: 'ok' | 'error'; text: string };

export function FootprintControls({ config, report }: Props) {
  const [pixelSize, setPixelSize] = useState(0.025);
  const [layer, setLayer] = useState<FootprintLayer>('F.SilkS');
  const [origin, setOrigin] = useState<FootprintOrigin>('center');
  const [originLabelId, setOriginLabelId] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  const cache = useRef<{ key: string; result: FootprintResult } | null>(null);

  const capturedLabel =
    config.export.capture === 'single'
      ? config.labels[clampSingleIndex(config.export.singleIndex, config.labels.length)]
      : undefined;
  const originLabels = capturedLabel
    ? [capturedLabel]
    : config.labels.filter((label) => label.enabled);
  const effectiveOriginLabelId = originLabels.some((label) => label.id === originLabelId)
    ? originLabelId
    : (originLabels[0]?.id ?? '');

  // Any change invalidates the cached footprint (and its stats).
  useEffect(() => {
    setStatus(null);
    cache.current = null;
  }, [config, pixelSize, layer, origin, effectiveOriginLabelId]);

  const getResult = (): FootprintResult => {
    const key = JSON.stringify([
      config,
      pixelSize,
      layer,
      origin,
      effectiveOriginLabelId,
    ]);
    if (cache.current?.key === key) return cache.current.result;
    const result = buildFootprint(config, {
      pixelSizeMm: pixelSize,
      layer,
      origin,
      originLabelId: effectiveOriginLabelId,
    });
    cache.current = { key, result };
    return result;
  };

  const handleDownload = () => {
    try {
      const result = getResult();
      downloadFootprint(result);
      setStatus({
        tone: 'ok',
        text: `Downloaded ${result.name}.kicad_mod on ${layer}: ${stats(result)}.`,
      });
    } catch (error) {
      setStatus({ tone: 'error', text: errorMessage(error) });
    }
  };

  const handleCopy = async () => {
    try {
      const result = getResult();
      const copied = await copyTextToClipboard(result.text);
      setStatus(
        copied
          ? {
              tone: 'ok',
              text: `Copied ${stats(result)} on ${layer} to the clipboard.`,
            }
          : {
              tone: 'error',
              text: 'Clipboard access was blocked by the browser. Use Download instead.',
            }
      );
    } catch (error) {
      setStatus({ tone: 'error', text: errorMessage(error) });
    }
  };

  const dpi = Math.round(25.4 / pixelSize);

  return (
    <Section title="KiCad footprint">
      {layer !== 'F.Mask' && report.status === 'fail' && (
        <p className="hint error">
          {report.errorCount} JLCPCB limit{report.errorCount === 1 ? '' : 's'} exceeded. The
          footprint uses the same artwork, so fix {report.errorCount === 1 ? 'it' : 'them'} before
          ordering.
        </p>
      )}
      {layer === 'F.Mask' && (
        <p className="hint">
          F.Mask opens the filled areas in the solder mask and leaves the knocked-out text
          covered. Turn boxes and plate off to make solid text the opening. JLCPCB character
          checks above are for silkscreen only.
        </p>
      )}
      <SelectField
        label="Layer"
        value={layer}
        onChange={(value) => setLayer(value as FootprintLayer)}
        options={[
          { label: 'F.SilkS (front)', value: 'F.SilkS' },
          { label: 'B.SilkS (back)', value: 'B.SilkS' },
          { label: 'F.Mask (solder mask)', value: 'F.Mask' },
        ]}
      />
      <NumberField
        label="Pixel size"
        suffix="mm"
        step={0.005}
        min={0.005}
        max={0.2}
        value={pixelSize}
        onChange={setPixelSize}
      />
      <SelectField
        label="Origin"
        value={origin}
        onChange={(v) => setOrigin(v as FootprintOrigin)}
        options={[
          { label: 'Artwork centre', value: 'center' },
          { label: 'Chosen label centre', value: 'label' },
          { label: 'Artwork corner (0,0)', value: 'corner' },
        ]}
      />
      {origin === 'label' &&
        (originLabels.length > 0 ? (
          <SelectField
            label="Origin label"
            value={effectiveOriginLabelId}
            onChange={setOriginLabelId}
            options={originLabels.map((label, index) => ({
              label: label.text || `(blank label ${index + 1})`,
              value: label.id,
            }))}
          />
        ) : (
          <p className="hint">Enable a label in the Labels tab to pick one.</p>
        ))}
      <div className="export-actions">
        <button type="button" className="btn btn-primary" onClick={handleDownload}>
          Download .kicad_mod
        </button>
        <button type="button" className="btn" onClick={handleCopy}>
          Copy text
        </button>
      </div>
      {status && (
        <p className={`hint ${status.tone === 'error' ? 'error' : 'ok'}`}>{status.text}</p>
      )}
      <p className="hint">
        {pixelSize.toFixed(3)} mm per pixel, about {dpi} DPI. Tightly cropped, KiCad 6+ format,
        polygons on {layer}.
      </p>
      <Disclosure summary="About footprint export">
        <p className="hint">
          Writes a .kicad_mod directly, with no Image Converter step. Each ink pixel becomes a
          filled polygon on the selected layer and adjacent runs are merged to keep the file
          small. Smaller pixels give smoother edges and more polygons. The PNG margin is ignored.
        </p>
      </Disclosure>
    </Section>
  );
}

function stats(result: FootprintResult): string {
  return `${result.polygonCount.toLocaleString()} polygons, ${result.widthMm.toFixed(
    2
  )} × ${result.heightMm.toFixed(2)} mm, ${formatBytes(result.bytes)}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function errorMessage(error: unknown): string {
  if (error instanceof FootprintError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Could not generate the footprint.';
}
