import type { Config, LabelConfig } from '../model/types';
import { clampSingleIndex } from '../model/exportOptions';

let nextId = 1;
function makeId(): string {
  return `label-${Date.now()}-${nextId++}`;
}

interface Props {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
}

export function LabelList({ config, setConfig }: Props) {
  const labels = config.labels;

  const updateLabel = (id: string, patch: Partial<LabelConfig>) => {
    setConfig((c) => ({
      ...c,
      labels: c.labels.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const removeLabel = (id: string) => {
    setConfig((c) => {
      const labels = c.labels.filter((l) => l.id !== id);
      return {
        ...c,
        labels,
        export: {
          ...c.export,
          singleIndex: clampSingleIndex(c.export.singleIndex, labels.length),
        },
      };
    });
  };

  const moveLabel = (index: number, dir: -1 | 1) => {
    setConfig((c) => {
      const next = [...c.labels];
      const target = index + dir;
      if (target < 0 || target >= next.length) return c;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...c, labels: next };
    });
  };

  const addLabel = () => {
    setConfig((c) => ({
      ...c,
      labels: [...c.labels, { id: makeId(), text: '', enabled: true, showBox: true }],
    }));
  };

  return (
    <div className="label-list">
      {labels.length === 0 ? (
        <p className="hint label-empty">No labels yet. Add one to start.</p>
      ) : (
        <>
          <div className="label-head" aria-hidden="true">
            <span className="head-on">On</span>
            <span className="head-box">Box</span>
            <span className="head-text">Text</span>
            <span className="head-actions">Order</span>
          </div>
          {labels.map((l, idx) => (
            <div key={l.id} className="label-row">
              <label className="check-hit">
                <input
                  type="checkbox"
                  checked={l.enabled}
                  onChange={(e) => updateLabel(l.id, { enabled: e.target.checked })}
                  aria-label={`Show label ${l.text || idx + 1}`}
                  title="Show label"
                />
              </label>
              <label className="check-hit">
                <input
                  type="checkbox"
                  checked={l.showBox}
                  onChange={(e) => updateLabel(l.id, { showBox: e.target.checked })}
                  aria-label={`Individual box for ${l.text || `label ${idx + 1}`}`}
                  title="Individual box"
                />
              </label>
              <input
                className="label-text"
                type="text"
                value={l.text}
                placeholder="Label"
                aria-label={`Label ${idx + 1} text`}
                onChange={(e) => updateLabel(l.id, { text: e.target.value })}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => moveLabel(idx, -1)}
                disabled={idx === 0}
                aria-label={`Move ${l.text || `label ${idx + 1}`} up`}
                title="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => moveLabel(idx, 1)}
                disabled={idx === labels.length - 1}
                aria-label={`Move ${l.text || `label ${idx + 1}`} down`}
                title="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className="icon-btn danger"
                onClick={() => removeLabel(l.id)}
                aria-label={`Remove ${l.text || `label ${idx + 1}`}`}
                title="Remove"
              >
                ×
              </button>
            </div>
          ))}
        </>
      )}
      <button type="button" className="btn add-label" onClick={addLabel}>
        Add label
      </button>
    </div>
  );
}
