import { cx } from '../../../app/utils/classNames';
import type { LegendMode } from '../../../app/store';
import type { KeySpec } from './keyboard';
import type { DipState } from './dip';
import { getEffectivePrintedLegend, getTopRightAction } from './dip';
import { getKeyTooltip } from './keyboard';

export type MainLegendVM =
  | { mode: 'none' }
  | { mode: 'pair'; shift: string; base: string; className: string }
  | { mode: 'opt'; opt: string; base: string; className: string }
  | { mode: 'single'; text: string; className: string };

export interface SideLabelVM {
  id: string;
  text: string;
  className: string;
}

export interface KeycapVM {
  key: KeySpec;
  ariaLabel: string;
  title: string;
  buttonClassName: string;
  frontClassName: string;
  main: MainLegendVM;
  cornerChar: string;
  showCorner: boolean;
  sideLabels: SideLabelVM[];
  showBump: boolean;
}

export interface KeycapViewInput {
  key: KeySpec;
  legendMode: LegendMode;
  fnPreview: boolean;
  isPressed: boolean;
  isMapped: boolean;
  isTarget: boolean;
  isError: boolean;
  isCalibrationTarget: boolean;
  isFnMaster: boolean;
  dip: DipState;
}

export function buildKeycapView(input: KeycapViewInput): KeycapVM {
  const { key, legendMode, fnPreview, dip } = input;
  const isBackspace = key.id === 'Backspace';
  const topRightAction = getTopRightAction(dip);
  const printed = getEffectivePrintedLegend(key.id, key.legend, key.sub, dip);

  const buttonClassName = cx(
    'keycap',
    `kind-${key.kind}`,
    input.isPressed && 'is-pressed',
    input.isMapped && !input.isPressed && 'is-mapped',
    input.isTarget && !input.isPressed && 'is-target',
    input.isError && 'is-error',
    fnPreview && input.isFnMaster && 'is-fn-master',
    input.isCalibrationTarget && 'is-calibration-target',
  );

  const main = buildMainLegend(key, printed.legend, legendMode);
  const showSideLabels = fnPreview || legendMode === 'full';
  const fnBackspaceActive = topRightAction === 'backspace' ? 'Clear' : 'BS';

  let sideLabels: SideLabelVM[] = [];
  if (isBackspace) {
    sideLabels = [
      { id: 'bs', text: 'BS', activeFn: fnBackspaceActive === 'BS' },
      { id: 'clear', text: 'Clear', activeFn: fnBackspaceActive === 'Clear' },
    ].map(item => ({
      id: item.id,
      text: item.text,
      className: cx('side-label', showSideLabels ? '' : 'is-hidden', fnPreview && item.activeFn && 'is-pill'),
    }));
  } else if (key.fn) {
    sideLabels = [
      {
        id: 'fn',
        text: key.fn.label,
        className: cx('side-label', showSideLabels ? '' : 'is-hidden', fnPreview && 'is-pill'),
      },
    ];
  }

  const showBump = Boolean(key.homeBump) && !showSideLabels;

  return {
    key,
    ariaLabel: printed.legend || key.legend || key.code,
    title: buildSlotTooltip(key, topRightAction, isBackspace),
    buttonClassName,
    frontClassName: cx('keycap-front', isBackspace && 'is-dual'),
    main,
    cornerChar: key.corner ?? '',
    showCorner: Boolean(key.corner) && legendMode === 'full',
    sideLabels,
    showBump,
  };
}

function buildMainLegend(key: KeySpec, printedLegend: string, legendMode: LegendMode): MainLegendVM {
  if (legendMode === 'blank' || !printedLegend) return { mode: 'none' };
  const subtle = legendMode === 'subtle';

  if (key.kind === 'num' || key.kind === 'punct') {
    const className = cx('legend-base', subtle && 'is-subtle-ink');
    return subtle || !key.shift
      ? { mode: 'single', text: key.legend, className }
      : { mode: 'pair', shift: key.shift, base: key.legend, className };
  }

  if (legendMode === 'full' && key.sub && key.kind === 'mod') {
    return { mode: 'opt', opt: key.sub, base: printedLegend, className: 'legend-base is-mod' };
  }

  const isMod = key.kind !== 'alpha';
  const className = cx(
    'legend-base',
    isMod && 'is-mod',
    printedLegend.length > 5 && 'is-long',
    subtle && 'is-subtle-ink',
  );
  return { mode: 'single', text: printedLegend, className };
}

function buildSlotTooltip(key: KeySpec, topRightAction: string, isBackspace: boolean): string {
  if (isBackspace) {
    return topRightAction === 'backspace'
      ? `${key.code} · 当前 DIP 主层为 Backspace（退格）`
      : `${key.code} · 当前 DIP 主层为 Delete（前向删除）`;
  }
  return getKeyTooltip(key);
}

export function slotWidthStyle(widthUnits: number): { width: string } {
  return { width: `${(widthUnits / 15) * 100}%` };
}

export function isLeftFnSlotRole(keyId: string, outerRole: string, innerRole: string): boolean {
  if (keyId === 'AltLeft') return outerRole === 'fn';
  if (keyId === 'MetaLeft') return innerRole === 'fn';
  return false;
}
