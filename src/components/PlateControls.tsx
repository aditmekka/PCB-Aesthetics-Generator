import type { Config } from '../model/types';
import { Disclosure } from './Disclosure';
import { CheckboxField, NumberField, Section } from './Fields';

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
}

export function PlateControls({ config, setConfig }: Props) {
  const p = config.plate;
  const set = (patch: Partial<Config['plate']>) =>
    setConfig((c) => ({ ...c, plate: { ...c.plate, ...patch } }));

  return (
    <Section title="Plate">
      <CheckboxField
        label="Use one plate for all labels"
        value={p.showPlate}
        onChange={(v) => set({ showPlate: v })}
      />
      {p.showPlate ? (
        <>
          <CheckboxField
            label="Hide per-label boxes"
            value={p.disableBoxes}
            onChange={(v) => set({ disableBoxes: v })}
          />
          <NumberField
            label="Plate margin"
            suffix="mm"
            step={0.1}
            min={0}
            value={p.marginMm}
            onChange={(v) => set({ marginMm: v })}
          />
          <NumberField
            label="Plate corner radius"
            suffix="mm"
            step={0.1}
            min={0}
            value={p.cornerRadiusMm}
            onChange={(v) => set({ cornerRadiusMm: v })}
          />
          <Disclosure summary="Plate size and corners">
            <p className="hint">Set Width and Height to 0 to fit the plate around the labels.</p>
            <div className="field-grid">
              <NumberField
                label="Width"
                suffix="mm"
                step={0.5}
                min={0}
                value={p.widthMm}
                onChange={(v) => set({ widthMm: v })}
              />
              <NumberField
                label="Height"
                suffix="mm"
                step={0.5}
                min={0}
                value={p.heightMm}
                onChange={(v) => set({ heightMm: v })}
              />
            </div>
            <CheckboxField
              label="Round top-left"
              value={p.roundTL}
              onChange={(v) => set({ roundTL: v })}
            />
            <CheckboxField
              label="Round top-right"
              value={p.roundTR}
              onChange={(v) => set({ roundTR: v })}
            />
            <CheckboxField
              label="Round bottom-left"
              value={p.roundBL}
              onChange={(v) => set({ roundBL: v })}
            />
            <CheckboxField
              label="Round bottom-right"
              value={p.roundBR}
              onChange={(v) => set({ roundBR: v })}
            />
          </Disclosure>
        </>
      ) : (
        <p className="hint">Each label uses its own box, set in Shape above.</p>
      )}
    </Section>
  );
}
