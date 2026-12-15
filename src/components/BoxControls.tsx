import type { Config } from '../model/types';
import { CheckboxField, NumberField, Section } from './Fields';

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
}

export function BoxControls({ config, setConfig }: Props) {
  const b = config.box;
  const set = (patch: Partial<Config['box']>) =>
    setConfig((c) => ({ ...c, box: { ...c.box, ...patch } }));

  return (
    <Section title="Shape">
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
      <CheckboxField
        label="Same box length for all labels"
        value={b.uniformWidth}
        onChange={(v) => set({ uniformWidth: v })}
      />
    </Section>
  );
}
