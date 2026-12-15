import type { Config } from '../model/types';
import { CheckboxField, Section } from './Fields';

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
}

interface ColorRowProps {
  name: string;
  color: string;
  alpha: number;
  onColor: (value: string) => void;
  onAlpha: (value: number) => void;
}

function ColorRow({ name, color, alpha, onColor, onAlpha }: ColorRowProps) {
  return (
    <div className="color-row">
      <span className="field-label">{name}</span>
      <div className="color-controls">
        <input
          type="color"
          value={color}
          aria-label={`${name} color`}
          onChange={(e) => onColor(e.target.value)}
        />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={alpha}
          aria-label={`${name} opacity`}
          onChange={(e) => onAlpha(Number(e.target.value))}
        />
        <span className="field-suffix">{Math.round(alpha * 100)}%</span>
      </div>
    </div>
  );
}

export function PreviewControls({ config, setConfig }: Props) {
  const p = config.preview;
  const set = (patch: Partial<Config['preview']>) =>
    setConfig((c) => ({ ...c, preview: { ...c.preview, ...patch } }));

  return (
    <Section title="Colors">
      <CheckboxField
        label="Show board background"
        value={p.showPreviewBg}
        onChange={(v) => set({ showPreviewBg: v })}
      />
      <ColorRow
        name="Box"
        color={p.boxColor}
        alpha={p.boxAlpha}
        onColor={(v) => set({ boxColor: v })}
        onAlpha={(v) => set({ boxAlpha: v })}
      />
      <ColorRow
        name="Board"
        color={p.boardColor}
        alpha={p.boardAlpha}
        onColor={(v) => set({ boardColor: v })}
        onAlpha={(v) => set({ boardAlpha: v })}
      />
      <ColorRow
        name="Text"
        color={p.textColor}
        alpha={p.textAlpha}
        onColor={(v) => set({ textColor: v })}
        onAlpha={(v) => set({ textAlpha: v })}
      />
      <p className="hint">
        Colors apply to the preview and to Colorized PNG export. In Outline box mode, text uses
        the Box color.
      </p>
    </Section>
  );
}
