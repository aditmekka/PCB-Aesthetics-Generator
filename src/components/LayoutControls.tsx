import type { Config } from '../model/types';
import { Disclosure } from './Disclosure';
import { NumberField, Section, SegmentedField } from './Fields';

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
}

export function LayoutControls({ config, setConfig }: Props) {
  const l = config.layout;
  const set = (patch: Partial<Config['layout']>) =>
    setConfig((c) => ({ ...c, layout: { ...c.layout, ...patch } }));

  return (
    <Section title="Layout">
      <SegmentedField
        label="Arrangement"
        value={l.arrangement}
        onChange={(v) => set({ arrangement: v })}
        options={[
          { label: 'Row', value: 'row' },
          { label: 'Column', value: 'column' },
        ]}
      />
      <NumberField
        label="Pitch"
        suffix="mm"
        step={0.01}
        min={0}
        value={l.pitch}
        onChange={(v) => set({ pitch: v })}
      />
      <SegmentedField
        label="Orientation"
        value={String(l.orientation)}
        onChange={(v) => set({ orientation: Number(v) })}
        options={[
          { label: '0°', value: '0' },
          { label: '90°', value: '90' },
          { label: '180°', value: '180' },
          { label: '270°', value: '270' },
        ]}
      />
      <Disclosure summary="Advanced">
        <NumberField
          label="Origin X"
          suffix="mm"
          step={0.1}
          value={l.originX}
          onChange={(v) => set({ originX: v })}
        />
        <NumberField
          label="Origin Y"
          suffix="mm"
          step={0.1}
          value={l.originY}
          onChange={(v) => set({ originY: v })}
        />
      </Disclosure>
    </Section>
  );
}
