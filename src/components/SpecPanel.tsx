import type { Dispatch, SetStateAction } from 'react';
import type { Config } from '../model/types';
import type { JlcReport, SpecFinding, SpecStatus } from '../model/jlcpcb';
import {
  JLC_THRESHOLDS,
  JLCPCB_SPEC_URL,
  applyJlcpcbRecommendations,
  formatMm,
} from '../model/jlcpcb';
import { issueFindings } from '../model/exportOptions';
import { Disclosure } from './Disclosure';
import { CheckboxField, SelectField } from './Fields';

const ICONS: Record<SpecStatus, string> = {
  pass: '✓',
  warn: '!',
  fail: '✕',
  note: 'i',
  na: '–',
};

const STATUS_TEXT: Record<JlcReport['status'], string> = {
  pass: 'Compliant',
  warn: 'Meets minimums',
  fail: 'Not compliant',
};

interface Props {
  config: Config;
  setConfig: Dispatch<SetStateAction<Config>>;
  report: JlcReport;
}

function FindingItem({ finding }: { finding: SpecFinding }) {
  return (
    <li className={`spec-item is-${finding.status}`}>
      <span className="spec-icon" aria-hidden="true">
        {ICONS[finding.status]}
      </span>
      <span className="spec-body">
        <span className="spec-line">
          <span className="spec-title">{finding.title}</span>
          {finding.valueText && <span className="spec-value">{finding.valueText}</span>}
        </span>
        {finding.limitText && <span className="spec-limit">Limit {finding.limitText}</span>}
        <span className="spec-detail">{finding.detail}</span>
        {finding.fix && finding.status !== 'pass' && finding.status !== 'na' && (
          <span className="spec-fix">{finding.fix}</span>
        )}
      </span>
    </li>
  );
}

export function SpecPanel({ config, setConfig, report }: Props) {
  const set = (patch: Partial<Config['spec']>) =>
    setConfig((c) => ({ ...c, spec: { ...c.spec, ...patch } }));
  const thresholds = JLC_THRESHOLDS[config.spec.profile];
  const issues = issueFindings(report);

  return (
    <section className="spec-panel" aria-label="JLCPCB compliance">
      <div className="spec-panel-head">
        <div className="spec-panel-title">
          <span>JLCPCB spec</span>
          <span className={`spec-pill is-${report.status}`}>
            {STATUS_TEXT[report.status]}
          </span>
        </div>
        <span className="spec-summary-text">{report.summary}</span>
      </div>
      <div className="spec-panel-body">
        {issues.length > 0 ? (
          <ul className="spec-list">
            {issues.map((finding) => (
              <FindingItem key={finding.id} finding={finding} />
            ))}
          </ul>
        ) : (
          <p className="hint spec-clean">
            No failing or warning checks for the {thresholds.label.toLowerCase()} profile.
          </p>
        )}

        <Disclosure summary="All checks">
          <ul className="spec-list">
            {report.findings.map((finding) => (
              <FindingItem key={finding.id} finding={finding} />
            ))}
          </ul>
        </Disclosure>

        <div className="spec-controls">
          <SelectField
            label="Process"
            value={config.spec.profile}
            onChange={(v) => set({ profile: v as Config['spec']['profile'] })}
            options={[
              { label: 'Standard silkscreen', value: 'standard' },
              { label: 'High-precision characters', value: 'highPrecision' },
            ]}
          />
          <button
            type="button"
            className="btn"
            onClick={() => setConfig((c) => applyJlcpcbRecommendations(c, c.spec.profile))}
          >
            Apply recommended values
          </button>
        </div>
        <CheckboxField
          label="Warn before exporting a failing design"
          value={config.spec.guardExport}
          onChange={(v) => set({ guardExport: v })}
        />
        <p className="hint">
          {thresholds.label}: height ≥ {formatMm(thresholds.minHeight)}, stroke ≥{' '}
          {formatMm(thresholds.minStroke)}, gaps ≥ {formatMm(thresholds.minGap)} (
          {formatMm(thresholds.recGap)} recommended). High-precision is a separate order
          option. These are silkscreen rules only. Checked against the{' '}
          <a href={JLCPCB_SPEC_URL} target="_blank" rel="noreferrer">
            JLCPCB character design specifications
          </a>
          . Pad clearance depends on your board: verify it with KiCad DRC.
        </p>
      </div>
    </section>
  );
}

export function SpecBadge({ report }: { report: JlcReport }) {
  return (
    <span className={`spec-pill is-${report.status}`} title={report.summary}>
      {STATUS_TEXT[report.status]}
    </span>
  );
}
