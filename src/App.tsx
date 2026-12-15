import { useEffect, useMemo, useRef, useState } from 'react';
import type { Config } from './model/types';
import { DEFAULT_CONFIG } from './model/defaults';
import { createScene } from './render/renderer';
import { evaluateJlcpcbDesign } from './render/specMeasure';
import { getStoredFonts, loadFontFromBase64, loadFontFromFile, saveFonts } from './fonts';
import type { FontEntry } from './fonts';
import { LabelList } from './components/LabelList';
import { TextControls } from './components/TextControls';
import { BoxControls } from './components/BoxControls';
import { PlateControls } from './components/PlateControls';
import { LayoutControls } from './components/LayoutControls';
import { PreviewControls } from './components/PreviewControls';
import { ExportControls } from './components/ExportControls';
import { FootprintControls } from './components/FootprintControls';
import { SpecBadge, SpecPanel } from './components/SpecPanel';

const PREVIEW_DPI = 600;

const TABS = [
  { id: 'labels', label: 'Labels' },
  { id: 'style', label: 'Style' },
  { id: 'export', label: 'Export' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function App() {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [customFonts, setCustomFonts] = useState<FontEntry[]>([]);
  const [tab, setTab] = useState<TabId>('labels');
  const previewRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const report = useMemo(() => evaluateJlcpcbDesign(config), [config]);

  // Restore any custom fonts stored from a previous session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded: FontEntry[] = [];
      for (const stored of getStoredFonts()) {
        const ok = await loadFontFromBase64(stored.base64, stored.family);
        if (ok) loaded.push(stored);
      }
      if (!cancelled) setCustomFonts(loaded);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUploadFont = async (file: File) => {
    const entry = await loadFontFromFile(file);
    setCustomFonts((prev) => {
      const next = [...prev, entry];
      saveFonts(next);
      return next;
    });
    // Auto-select the newly uploaded font.
    setConfig((c) => ({ ...c, text: { ...c.text, font: entry.family } }));
  };

  useEffect(() => {
    const container = previewRef.current;
    if (!container) return;
    container.innerHTML = '';
    const scene = createScene(config, PREVIEW_DPI, 'colorized');
    scene.canvas.className = 'preview-canvas';
    container.appendChild(scene.canvas);
  }, [config]);

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TABS.length - 1;
    else return;
    event.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>PCB Silkscreen Knockout Generator</h1>
        <p>Boxed silkscreen labels in real millimetres, for KiCad.</p>
      </header>
      <div className="app-body">
        <aside className="sidebar">
          <div className="sidebar-tabs">
            <div className="tabs" role="tablist" aria-label="Design steps">
              {TABS.map((t, index) => (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={tab === t.id ? 0 : -1}
                  className="tab"
                  onClick={() => setTab(t.id)}
                  onKeyDown={(e) => onTabKeyDown(e, index)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div
            role="tabpanel"
            id="panel-labels"
            aria-labelledby="tab-labels"
            className="tab-panel"
            hidden={tab !== 'labels'}
          >
            <LabelList config={config} setConfig={setConfig} />
            <LayoutControls config={config} setConfig={setConfig} />
          </div>

          <div
            role="tabpanel"
            id="panel-style"
            aria-labelledby="tab-style"
            className="tab-panel"
            hidden={tab !== 'style'}
          >
            <TextControls
              config={config}
              setConfig={setConfig}
              customFonts={customFonts}
              onUploadFont={handleUploadFont}
            />
            <BoxControls config={config} setConfig={setConfig} />
            <PlateControls config={config} setConfig={setConfig} />
            <PreviewControls config={config} setConfig={setConfig} />
          </div>

          <div
            role="tabpanel"
            id="panel-export"
            aria-labelledby="tab-export"
            className="tab-panel"
            hidden={tab !== 'export'}
          >
            <ExportControls config={config} setConfig={setConfig} report={report} />
            <FootprintControls config={config} report={report} />
          </div>
        </aside>
        <main className="preview">
          <div className="preview-header">
            <h2 className="preview-title">Preview</h2>
            <SpecBadge report={report} />
          </div>
          <div ref={previewRef} className="preview-canvas-wrap" />
          <SpecPanel config={config} setConfig={setConfig} report={report} />
        </main>
      </div>
    </div>
  );
}
