import { useAtomValue } from 'jotai';
import { ScanLine } from 'lucide-react';
import { Button, Tooltip } from '@pika-lab/react';
import { cx } from '../../../app/utils/classNames';
import { appStore } from '../../../app/store';
import { DIP_SWITCH_INFO, getDipMode, getDipModeShortLabel, setDipMode, type DipMode } from '../model/dip';
import {
  cancelDipCalibration,
  dipAtom,
  dipAutoAtom,
  dipCalibrationAtom,
  dipMismatchAtom,
  startDipCalibration,
  submitDipSample,
  toggleDipSwitch,
} from '../model/keyboardStore';

const CALIBRATION_PROMPTS = ['按左下最外侧键', '按左下内侧 ◇ 位置', '按 Enter 上方删除键'];

export function DipBank() {
  const dip = useAtomValue(dipAtom);
  const dipAuto = useAtomValue(dipAutoAtom);
  const mismatch = useAtomValue(dipMismatchAtom);

  const cycleMode = () => {
    const order: Exclude<DipMode, 'invalid'>[] = ['hhk', 'win', 'mac'];
    const current = getDipMode(dip) as Exclude<DipMode, 'invalid'>;
    const next = order[(order.indexOf(current) + 1) % order.length];
    appStore.set(dipAtom, setDipMode(dip, next));
    appStore.set(dipAutoAtom, false);
  };

  return (
    <div className={`dip-unit ${dipAuto ? 'is-auto' : 'is-manual'}`}>
      <Tooltip content="点击切换 HHK / Win / Mac 模式（SW1 / SW2）">
        <button className={`dip-mode-badge mode-${getDipMode(dip)}`} onClick={cycleMode} type="button">
          {getDipModeShortLabel(dip)}
        </button>
      </Tooltip>

      <div className="dip-bank" role="group" aria-label="DIP 拨码开关">
        <span className="dip-on-mark" aria-hidden="true">
          ON
        </span>
        {DIP_SWITCH_INFO.map(item => {
          const bypassed = item.index === 2 && getDipMode(dip) === 'mac';
          const tip = dip[item.index] ? item.onTip : item.offTip;
          return (
            <DipSwitchButton
              key={item.label}
              index={item.index}
              label={item.label}
              on={dip[item.index]}
              bypassed={bypassed}
              title={buildDipSwitchTitle(item.label, bypassed, tip)}
            />
          );
        })}
      </div>

      <Tooltip content="按键识别 DIP 开关档位">
        <button
          aria-label="自动识别 DIP 开关"
          className={cx('dip-detect-btn', mismatch && 'has-mismatch')}
          onClick={() => startDipCalibration()}
          type="button"
        >
          <ScanLine size={14} aria-hidden="true" />
          <span>识别</span>
          {mismatch && <i className="dip-notice-dot" />}
        </button>
      </Tooltip>
    </div>
  );
}

interface DipSwitchProps {
  index: number;
  label: string;
  on: boolean;
  bypassed: boolean;
  title: string;
}

function buildDipSwitchClass(on: boolean, bypassed: boolean): string {
  const state = on ? 'is-on' : 'is-off';
  return cx('dip-switch', state, bypassed && 'is-bypassed');
}

function buildDipSwitchTitle(label: string, bypassed: boolean, tip: string): string {
  const detail = bypassed ? 'Mac 模式下忽略 SW3' : tip;
  return `${label} · ${detail}`;
}

function DipSwitchButton(props: DipSwitchProps) {
  const handleClick = () => toggleDipSwitch(props.index);
  return (
    <button
      aria-checked={props.on}
      aria-label={props.label}
      className={buildDipSwitchClass(props.on, props.bypassed)}
      onClick={handleClick}
      role="switch"
      title={props.title}
      type="button"
    >
      <span className="dip-slot" aria-hidden="true">
        <span className="dip-lever" />
      </span>
      <span className="dip-num" aria-hidden="true">
        {props.index + 1}
      </span>
    </button>
  );
}

export function DipCalibrationPrompt() {
  const calibration = useAtomValue(dipCalibrationAtom);
  if (!calibration) return null;

  const step = calibration.step;
  return (
    <div className="calibration-bar">
      <span className="cal-step">{step + 1}/3</span>
      <strong>{CALIBRATION_PROMPTS[step]}</strong>
      <Button onClick={() => submitDipSample(null)} size="tiny" text>
        无反应
      </Button>
      <Button onClick={() => cancelDipCalibration()} size="tiny" text>
        取消
      </Button>
    </div>
  );
}

export function getCalibrationTargetKeyId(calibrationStep: number | undefined): string | null {
  if (calibrationStep === undefined) return null;
  const ids = ['AltLeft', 'MetaLeft', 'Backspace'];
  return ids[calibrationStep] ?? null;
}
