# UI Simplification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganise the app into three task tabs (Labels, Style, Export), move the JLCPCB report beside the preview, and restyle to a dark workshop identity while keeping every feature.

**Architecture:** `App.tsx` owns `activeTab` and renders the existing `Config` controls inside one of three tabs. Shared primitives (`Disclosure`, `SegmentedField`) and pure helpers (`exportOptions.ts`) support the panels. `SpecPanel` replaces `SpecControls` and lives under the preview.

**Tech Stack:** Vite, React 18, TypeScript, vitest.

**Spec:** `docs/superpowers/specs/2026-12-15-ui-simplification-design.md`

## Global Constraints

- No changes to `Config` fields, renderer, JLCPCB rules, or footprint output behaviour.
- No em dashes in UI text or code comments you write.
- No em dash character in any user-facing copy; use commas, periods, colons or parentheses.
- All colours meet WCAG AA: 4.5:1 normal text, 3:1 large text.
- Dark theme only (no light toggle). Accent is solder yellow; status colours semantic only.
- No external fonts, icon libraries, or new dependencies.

## Review Focus

- Empty state: all labels disabled, or no labels at all. Export and spec panel must not crash.
- Single-label capture with `singleIndex` pointing at a disabled or missing label.
- Custom DPI: the select shows Custom and a number field appears; switching back keeps the value.
- Colorized export hides the knockout-only background option; footprint format hides PNG options.
- Narrow viewport (360px): no horizontal overflow, controls remain tappable, tab order follows visual order.

---

### Task 1: Pure export/report helpers

**Files:**
- Create: `src/model/exportOptions.ts`
- Test: `src/model/exportOptions.test.ts`

**Interfaces:**
- Consumes: `JlcReport`, `SpecFinding` from `src/model/jlcpcb.ts`
- Produces:
  - `DPI_PRESETS: readonly number[]` = `[600, 1200, 2400, 6000, 12000]`
  - `dpiPresetFor(dpi: number): number | 'custom'` returns the matching preset or `'custom'`
  - `issueFindings(report: JlcReport): SpecFinding[]` returns findings with status `'fail'` or `'warn'`
  - `EXPORT_FORMATS` type `'png' | 'footprint'`

- [ ] **Step 1: Write failing tests** in `src/model/exportOptions.test.ts`
  - `dpiPresetFor(2400)` is `2400`; `dpiPresetFor(300)` is `'custom'`.
  - `issueFindings` with a report from `DEFAULT_CONFIG` via `evaluateJlcpcb` fixture returns only fail/warn items, never pass/note/na.
- [ ] **Step 2: Run `npx vitest run src/model/exportOptions.test.ts`** and confirm it fails to resolve the module.
- [ ] **Step 3: Implement `src/model/exportOptions.ts`** with the three functions above.
- [ ] **Step 4: Run the test and confirm PASS.**
- [ ] **Step 5: Commit** `feat: add export option helpers`

### Task 2: Theme tokens and base styles

**Files:**
- Modify: `src/index.css` (rewrite)

**Interfaces:**
- Produces CSS classes used by later tasks: `.tabs`, `.tab`, `.tab[aria-selected="true"]`, `.disclosure`, `.disclosure > summary`, `.segmented`, `.segmented button[aria-pressed="true"]`, `.btn-primary`, `.panel`, `.sidebar-tab`, `.spec-panel`, `.spec-list`, `.field-grid`, `.visually-hidden`.

- [ ] **Step 1: Replace tokens** in `:root`: `--bg:#0f1411; --panel:#171d19; --input:#0b100d; --border:#2b352e; --text:#e8ece6; --muted:#9ba79d; --accent:#e8c547; --accent-ink:#1b1600; --ok:#5bc08f; --warn:#e0a33a; --fail:#e2685f; --note:#7fa7d9;`. Verify contrast of `--muted` on `--panel` and `--bg` >= 4.5:1 (adjust lighter if needed).
- [ ] **Step 2: Base accessibility rules**: `button, select, input, summary, label[for] { cursor: pointer }`, disabled `not-allowed`, `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }` (never `outline: none` without replacement). Remove accent-blue focus hacks.
- [ ] **Step 3: Styles for tabs, disclosures, segmented controls, primary button, spec panel, `.field-grid`, `.visually-hidden`.** Border/radius system: 6px inputs, 8px panels/buttons, no pills except status text (no capsule styling). Minimal shadow, none by default.
- [ ] **Step 4: Responsive rules**: at `max-width: 860px`, `.app-body` becomes column, sidebar full width and not fixed, preview min-height 50vh; inputs/buttons min-height 44px on pointer-coarse/narrow screens; `prefers-reduced-motion` disables transitions.
- [ ] **Step 5: Run `npm run build`** and confirm type-check/build passes.
- [ ] **Step 6: Commit** `style: dark workshop theme and accessible base styles`

### Task 3: Shell, tabs, and JLCPCB panel

**Files:**
- Create: `src/components/Disclosure.tsx`
- Create: `src/components/SpecPanel.tsx`
- Modify: `src/components/Fields.tsx` (add `SegmentedField`)
- Modify: `src/App.tsx`
- Delete: `src/components/SpecControls.tsx`

**Interfaces:**
- `Disclosure({ summary: string; children: ReactNode; defaultOpen?: boolean })` renders `<details className="disclosure">` with `<summary>`.
- `SegmentedField<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { label: string; value: T }[] })` renders a labelled group of `<button type="button" aria-pressed={...}>`.
- `SpecPanel({ config, setConfig, report }: { config: Config; setConfig: Dispatch<SetStateAction<Config>>; report: JlcReport })` renders status summary, `Disclosure summary="All checks"` containing issue findings via `issueFindings(report)` and the full findings list, profile select, Apply recommended values, guard checkbox, JLCPCB link. Keeps `SpecBadge` export.

- [ ] **Step 1:** Add `Disclosure.tsx` and `SegmentedField` in `Fields.tsx`.
- [ ] **Step 2:** Create `SpecPanel.tsx` by moving logic from `SpecControls.tsx`. Issue findings are always visible; passing/note findings live inside the disclosure. Detail text for a finding uses existing fields, no new copy claims.
- [ ] **Step 3:** Rewrite `App.tsx`: `const [tab, setTab] = useState<'labels' | 'style' | 'export'>('labels')`. Sidebar has `role="tablist"` with three `<button role="tab" aria-selected>` and `aria-controls`; each panel `role="tabpanel"` with matching `id`. Render existing controls per tab (labels: LabelList + LayoutControls; style: TextControls + BoxControls + PlateControls + PreviewControls; export: ExportControls + FootprintControls for now). Main area: preview title with `SpecBadge`, canvas, then `<SpecPanel ... />`.
- [ ] **Step 4:** Remove unused header subtitle clutter: keep h1, one short line. Remove `SpecControls.tsx`.
- [ ] **Step 5:** `npm run build` and `npm test`.
- [ ] **Step 6:** Commit `feat: tabbed shell and preview compliance panel`

### Task 4: Labels tab polish

**Files:**
- Modify: `src/components/LabelList.tsx`
- Modify: `src/components/LayoutControls.tsx`

**Interfaces:**
- Consumes: `Disclosure`, `SegmentedField` from Task 3.

- [ ] **Step 1:** Give every label-row input an accessible name: text input `aria-label="Label text"`, checkboxes `aria-label="Show label"` / `aria-label="Individual box"` with visible column captions above the list ("On", "Box", "Text"). Move buttons use `aria-label="Move up"` / `"Move down"` / `"Remove label"` and 32px hit areas (44px on narrow).
- [ ] **Step 2:** Show empty state `<p className="hint">No labels yet. Add one to start.</p>` when `labels.length === 0`.
- [ ] **Step 3:** In `LayoutControls`, use `SegmentedField` for Arrangement (Row / Column) and Orientation (0 / 90 / 180 / 270). Move Origin X/Y into `<Disclosure summary="Advanced">`. Pitch stays visible.
- [ ] **Step 4:** `npm run build`; check the app in browser for tab Labels.
- [ ] **Step 5:** Commit `refactor: simplify labels and layout controls`

### Task 5: Style tab

**Files:**
- Modify: `src/components/TextControls.tsx`
- Modify: `src/components/BoxControls.tsx`
- Modify: `src/components/PlateControls.tsx`
- Modify: `src/components/PreviewControls.tsx`
- Create: `src/components/StyleTab.tsx`
- Modify: `src/App.tsx` (render `StyleTab`)

**Interfaces:**
- `StyleTab({ config, setConfig, customFonts, onUploadFont })` composes Text, Shape (box + plate), Colors sections.

- [ ] **Step 1:** Text: visible core fields = Font, Weight, Height, Stroke target. Move Width, Letter spacing, H. align, V. align into a `Disclosure summary="Advanced text"`. Replace upload button label with "Upload font file" (drop glyph), keep hidden file input with `aria-hidden`.
- [ ] **Step 2:** Shape: rename `Box` section title to `Shape`; box padding X/Y and corner radius visible. Plate section: `Show plate` checkbox; when false hide plate-only fields. When true show `Single box (hide per-label boxes)`, Margin, Corner radius, and `Disclosure summary="Plate size and corners"` containing Width, Height, four corner checkboxes. Hint text shortened.
- [ ] **Step 3:** Colors: replace separate Color + Alpha pairs with a labelled color input plus opacity slider per element (Box, Board, Text), keep `Show board background`. Add note: "Colors apply to the preview and to Colorized PNG export."
- [ ] **Step 4:** `StyleTab.tsx` renders the four controls. Render in App for `tab === 'style'`.
- [ ] **Step 5:** `npm run build`; inspect Style tab for conditional plate behavior.
- [ ] **Step 6:** Commit `refactor: group and disclose style controls`

### Task 6: Export tab

**Files:**
- Create: `src/components/ExportTab.tsx`
- Modify: `src/components/ExportControls.tsx`
- Modify: `src/components/FootprintControls.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- `ExportTab({ config, setConfig, report })` holds `const [format, setFormat] = useState<'png' | 'footprint'>('png')` using `SegmentedField` with label "Format". Renders `ExportControls` or `FootprintControls` only.
- `ExportControls` consumes `DPI_PRESETS`, `dpiPresetFor` from `src/model/exportOptions.ts`.

- [ ] **Step 1:** `ExportControls`: replace DPI number + preset row with a select (presets plus "Custom") and show the number input only when custom; keep min 72 max 20000. Style select (KiCad black / Colorized). Show Background only when style is knockout. Capture select (Whole strip / Single label) and when single show a select of label texts for `singleIndex`. Margin moves into `Disclosure summary="Advanced"`. Primary button `Download PNG` styled `.btn-primary`. Keep export guard confirmation.
- [ ] **Step 2:** `FootprintControls`: remove long intro hint (move into `Disclosure summary="About footprint export"`), keep layer, pixel size, center; make actions `.btn-primary` Download and secondary Copy. Keep error/success status and F.Mask note visible only when layer is F.Mask. Keep JLCPCB fail warning when layer is silkscreen.
- [ ] **Step 3:** `ExportTab.tsx` and wire into App.
- [ ] **Step 4:** `npm run build`; inspect Export tab conditional fields.
- [ ] **Step 5:** Commit `refactor: unify export panel with format switch`

### Task 7: Verification and Delivery Gate

**Files:** none unless defects found.

- [ ] **Step 1:** `npm test` and `npm run build` both pass.
- [ ] **Step 2:** Run `npm run dev`, open http://localhost:5173. Click through every control in all tabs:
  - Labels: add/remove/enable/box/move, row/column, orientation, pitch, advanced origin.
  - Style: text fields, advanced text, font upload, plate on/off reveals fields, corners, colors/opacity.
  - Export: PNG/Footprint switch, DPI preset and custom, style knockout/colorized hides background, capture single shows label select, download PNG, download/copy footprint, guard confirmation appears on failing design.
  - Spec panel: badge updates, All checks disclosure opens, Apply recommended values clamps, profile select switches.
  - Record results; console must have no errors.
- [ ] **Step 3:** Narrow viewport (360x800) check: no horizontal overflow, labels visible, targets >= 44px.
- [ ] **Step 4:** Keyboard check: Tab through sidebar/preview/spec; focus ring visible; disclosure and tabs operable with Enter/Space.
- [ ] **Step 5:** Contrast check: verify muted text on panel/bg and accent on dark meet AA.
- [ ] **Step 6:** Produce the antislop Delivery Gate PASS/FAIL report with evidence.
- [ ] **Step 7:** Commit any fixes from steps 2-5.
