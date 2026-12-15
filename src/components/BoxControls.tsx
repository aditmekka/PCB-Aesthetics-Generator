import type { BoxMode, Config } from '../model/types';
import { CheckboxField, NumberField, Section, SegmentedField } from './Fields';

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
}

function clampPositive(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.max(0.05, value) : fallback;
}

export function BoxControls({ config, setConfig }: Props) {
  const b = config.box;
  const set = (patch: Partial<Config['box']>) =>
    setConfig((c) => ({ ...c, box: { ...c.box, ...patch } }));

  return (
    <Section title="Shape">
      <SegmentedField<BoxMode>
        label="Box rendering"
        value={b.mode}
        onChange={(v) => set({ mode: v })}
        options={[
          { label: 'Knockout', value: 'knockout' },
          { label: 'Outline', value: 'outline' },
        ]}
      />
      {b.mode === 'outline' && (
        <NumberField
          label="Outline stroke"
          suffix="mm"
          step={0.05}
          min={0.05}
          value={b.outlineWidthMm}
          onChange={(v) => set({ outlineWidthMm: clampPositive(v, 0.2) })}
        />
      )}
      <div className="field-grid">
        <NumberField
          label="Pad X"
          suffix="mm"
          step={0.1}
          min={0}
          value={b.padX}
          onChange={(v) => set({ padX: v })}
        />
        <NumberField
          label="Pad Y"
          suffix="mm"
          step={0.1}
          min={0}
          value={b.padY}
          onChange={(v) => set({ padY: v })}
        />
      </div>
      <NumberField
        label="Box corner radius"
        suffix="mm"
        step={0.1}
        min={0}
        value={b.cornerRadius}
        onChange={(v) => set({ cornerRadius: v })}
      />
      {!b.exactSize && (
        <CheckboxField
          label="Same box length for all labels"
          value={b.uniformWidth}
          onChange={(v) => set({ uniformWidth: v })}
        />
      )}
      <CheckboxField
        label="Exact box size"
        value={b.exactSize}
        onChange={(v) => set({ exactSize: v })}
      />
      {b.exactSize && (
        <>
          <div className="field-grid">
            <NumberField
              label="Width"
              suffix="mm"
              step={0.05}
              min={0.05}
              value={b.exactWidthMm}
              onChange={(v) => set({ exactWidthMm: clampPositive(v, 1.6) })}
            />
            <NumberField
              label="Height"
              suffix="mm"
              step={0.05}
              min={0.05}
              value={b.exactHeightMm}
              onChange={(v) => set({ exactHeightMm: clampPositive(v, 1.6) })}
            />
          </div>
          <p className="hint">Text shrinks uniformly to fit inside the box and padding.</p>
        </>
      )}
    </Section>
  );
}
