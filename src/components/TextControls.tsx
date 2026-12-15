import { useRef, useState } from 'react';
import type { Config } from '../model/types';
import type { FontEntry } from '../fonts';
import { Disclosure } from './Disclosure';
import { NumberField, Section, SelectField } from './Fields';

const FONTS = [
  { label: 'Monospace (KiCad-like)', value: 'monospace' },
  { label: 'Courier New', value: "'Courier New', monospace" },
  { label: 'Consolas', value: 'Consolas, monospace' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
];

const WEIGHTS = [
  { label: 'Regular (400)', value: '400' },
  { label: 'Medium (500)', value: '500' },
  { label: 'Bold (700)', value: '700' },
  { label: 'Black (900)', value: '900' },
];

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  customFonts: FontEntry[];
  onUploadFont: (file: File) => Promise<void>;
}

export function TextControls({ config, setConfig, customFonts, onUploadFont }: Props) {
  const t = config.text;
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const set = (patch: Partial<Config['text']>) =>
    setConfig((c) => ({ ...c, text: { ...c.text, ...patch } }));

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      await onUploadFont(file);
    } catch {
      setError('Could not load that font file.');
    }
  };

  const fontOptions = [
    ...FONTS,
    ...customFonts.map((f) => ({ label: f.label, value: f.family })),
  ];

  return (
    <Section title="Text">
      <SelectField
        label="Font"
        value={t.font}
        onChange={(v) => set({ font: v })}
        options={fontOptions}
      />
      <SelectField
        label="Weight"
        value={String(t.weight)}
        onChange={(v) => set({ weight: Number(v) })}
        options={WEIGHTS}
      />
      <NumberField
        label="Height"
        suffix="mm"
        step={0.1}
        min={0.1}
        value={t.height}
        onChange={(v) => set({ height: v })}
      />
      <NumberField
        label="Stroke"
        suffix="mm"
        step={0.05}
        min={0.05}
        value={t.thickness}
        onChange={(v) => set({ thickness: v })}
      />

      <div className="field-grid">
        <SelectField
          label="H. align"
          value={t.hAlign}
          onChange={(v) => set({ hAlign: v as Config['text']['hAlign'] })}
          options={[
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
            { label: 'Right', value: 'right' },
          ]}
        />
        <SelectField
          label="V. align"
          value={t.vAlign}
          onChange={(v) => set({ vAlign: v as Config['text']['vAlign'] })}
          options={[
            { label: 'Top', value: 'top' },
            { label: 'Middle', value: 'middle' },
            { label: 'Bottom', value: 'bottom' },
          ]}
        />
      </div>
      <div className="field-grid">
        <NumberField
          label="Offset X"
          suffix="mm"
          step={0.1}
          value={t.offsetX}
          onChange={(v) => set({ offsetX: v })}
        />
        <NumberField
          label="Offset Y"
          suffix="mm"
          step={0.1}
          value={t.offsetY}
          onChange={(v) => set({ offsetY: v })}
        />
      </div>
      <p className="hint">
        Alignment positions text inside its box. Offsets nudge it after alignment; positive X
        moves right, positive Y moves down.
      </p>

      <Disclosure summary="Advanced text">
        <NumberField
          label="Width"
          suffix="mm"
          step={0.1}
          min={0.1}
          value={t.width}
          onChange={(v) => set({ width: v })}
        />
        <NumberField
          label="Letter spacing"
          suffix="mm"
          step={0.01}
          min={0}
          value={t.letterSpacing}
          onChange={(v) => set({ letterSpacing: v })}
        />
        <p className="hint">
          Height is the real cap height. Stroke is a minimum; heavier fonts render wider. Width
          scales the glyphs horizontally.
        </p>
      </Disclosure>

      <div>
        <input
          ref={fileRef}
          type="file"
          accept=".ttf,.otf,.woff,.woff2"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFile}
        />
        <button type="button" className="btn btn-full" onClick={() => fileRef.current?.click()}>
          Upload font file
          {customFonts.length > 0 ? ` (${customFonts.length} custom)` : ''}
        </button>
      </div>
      {error && <p className="hint error">{error}</p>}
    </Section>
  );
}
