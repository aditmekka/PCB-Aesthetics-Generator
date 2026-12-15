import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Config } from '../model/types';
import type { JlcReport } from '../model/jlcpcb';
import type { ExportFormat } from '../model/exportOptions';
import { ExportControls } from './ExportControls';
import { FootprintControls } from './FootprintControls';
import { SegmentedField } from './Fields';

interface Props {
  config: Config;
  setConfig: Dispatch<SetStateAction<Config>>;
  report: JlcReport;
}

export function ExportTab({ config, setConfig, report }: Props) {
  const [format, setFormat] = useState<ExportFormat>('png');

  return (
    <>
      <SegmentedField
        label="Format"
        value={format}
        onChange={setFormat}
        options={[
          { label: 'PNG image', value: 'png' },
          { label: 'KiCad footprint', value: 'footprint' },
        ]}
      />
      {format === 'png' ? (
        <ExportControls config={config} setConfig={setConfig} report={report} />
      ) : (
        <FootprintControls config={config} report={report} />
      )}
    </>
  );
}
