import type { Dispatch, SetStateAction } from 'react';
import type { Config } from '../model/types';
import type { FontEntry } from '../fonts';
import { TextControls } from './TextControls';
import { BoxControls } from './BoxControls';
import { PlateControls } from './PlateControls';
import { PreviewControls } from './PreviewControls';

interface Props {
  config: Config;
  setConfig: Dispatch<SetStateAction<Config>>;
  customFonts: FontEntry[];
  onUploadFont: (file: File) => Promise<void>;
}

export function StyleTab({ config, setConfig, customFonts, onUploadFont }: Props) {
  return (
    <>
      <TextControls
        config={config}
        setConfig={setConfig}
        customFonts={customFonts}
        onUploadFont={onUploadFont}
      />
      <BoxControls config={config} setConfig={setConfig} />
      <PlateControls config={config} setConfig={setConfig} />
      <PreviewControls config={config} setConfig={setConfig} />
    </>
  );
}
