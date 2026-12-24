import { useMemo } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Kbd, ScrollArea, SegmentedControl, Switch, Tooltip } from '@pika-lab/react';
import {
  activeModalAtom,
  patchSettings,
  settingsAtom,
  type Colorway,
  type PracticeSettings,
  type LegendMode,
} from '../../../app/store';
import { cx } from '../../../app/utils/classNames';
import { triggerVirtualKey } from '../../../app/actions';
import { getLeftSlotRoles, type DipState, type SlotRole } from '../model/dip';
import { HHKB_ROWS, getTargetPhysicalCodes, type BlockSlot, type KeySpec } from '../model/keyboard';
import { getCharMapForHints, getEffectiveOverrides } from '../model/mapping';
import {
  activeHighlightAtom,
  dipAtom,
  dipCalibrationAtom,
  lastErrorKeyAtom,
  lastKeyAtom,
  mappingProfileAtom,
} from '../model/keyboardStore';
import { sessionAtom } from '../../practice/model/practiceStore';
import {
  buildKeycapView,
  isLeftFnSlotRole,
  slotWidthStyle,
  type MainLegendVM,
} from '../model/keycapViewModel';
import { PALETTES, paletteToCssVars } from '../../../app/theme/keycapPalette';
import { DipBank, DipCalibrationPrompt, getCalibrationTargetKeyId } from './DipBank';

const LEGEND_OPTIONS: { label: string; value: LegendMode }[] = [
  { label: '无刻', value: 'blank' },
  { label: '微刻', value: 'subtle' },
  { label: '全刻', value: 'full' },
];

export function HhkbKeyboard() {
  const settings = useAtomValue(settingsAtom);
  return (
    <section className="kb-section" aria-label="HHKB 键盘">
      <KeyboardToolbar settings={settings} />
      <KeyboardMetaBar />
      <KeyboardStage settings={settings} />
      <div className="kb-bottom">
        <KeyboardLegendDots />
        <div className="kb-shortcuts">
          <span>
            <Kbd size="small">Tab</Kbd> 重练
          </span>
          <span>
            <Kbd size="small">Esc</Kbd> 重置
          </span>
        </div>
        <DipBank />
      </div>
    </section>
  );
}

function KeyboardToolbar({ settings }: { settings: PracticeSettings }) {
  return (
    <div className="kb-header">
      <h2>HHKB 键盘</h2>
      <div className="kb-controls">
        <SegmentedControl
          aria-label="键帽刻字"
          itemWidth="content"
          options={LEGEND_OPTIONS}
          size="small"
          value={settings.legendMode}
          onUpdateValue={handleLegendChange}
        />

        <Tooltip content="方向键：Fn+[ 上 · Fn+; 左 · Fn+' 右 · Fn+/ 下">
          <span className="switch-inline">
            <Switch
              aria-label="Fn 层预览"
              size="small"
              value={settings.fnPreview}
              onUpdateValue={value => patchSettings({ fnPreview: Boolean(value) })}
            />
            <span>Fn 层</span>
          </span>
        </Tooltip>

        <span className="switch-inline" title="提示下一个目标字符的位置">
          <Switch
            aria-label="下一键提示"
            size="small"
            value={settings.targetHint}
            onUpdateValue={value => patchSettings({ targetHint: Boolean(value) })}
          />
          <span>提示</span>
        </span>

        <div className="colorway-switch" role="group" aria-label="外壳配色">
          <ColorwaySwatch
            colorway="charcoal"
            label="墨灰"
            current={settings.colorway}
            swatchClass="swatch-charcoal"
          />
          <ColorwaySwatch
            colorway="ivory"
            label="经典白"
            current={settings.colorway}
            swatchClass="swatch-ivory"
          />
          <ColorwaySwatch
            colorway="snow"
            label="雪白"
            current={settings.colorway}
            swatchClass="swatch-snow"
          />
        </div>
      </div>
    </div>
  );
}

function handleLegendChange(value: string) {
  patchSettings({ legendMode: value as LegendMode });
  blurActive();
}

function ColorwaySwatch(props: {
  colorway: Colorway;
  label: string;
  current: Colorway;
  swatchClass: string;
}) {
  const handleClick = () => patchSettings({ colorway: props.colorway });
  return (
    <Tooltip content={props.label}>
      <button
        aria-label={`${props.label}配色`}
        aria-pressed={props.current === props.colorway}
        className={cx('swatch', props.swatchClass, props.current === props.colorway && 'is-active')}
        onClick={handleClick}
        type="button"
      />
    </Tooltip>
  );
}

function KeyboardMetaBar() {
  const calibration = useAtomValue(dipCalibrationAtom);
  const lastKey = useAtomValue(lastKeyAtom);
  const profile = useAtomValue(mappingProfileAtom);
  const overrides = getEffectiveOverrides(profile);
  const setModal = useSetAtom(activeModalAtom);

  return (
    <div className="kb-meta">
      <MetaLeft
        calibrating={Boolean(calibration)}
        layoutName={profile.layoutName}
        remapCount={Object.keys(overrides).length}
        onOpenMapping={() => setModal('mapping')}
      />
      {lastKey && (
        <div className="live-key" aria-live="off">
          <span className="live-code">{lastKey.code}</span>
          <span className="live-arrow">→</span>
          <Kbd size="small">{lastKey.key}</Kbd>
        </div>
      )}
    </div>
  );
}

function MetaLeft(props: {
  calibrating: boolean;
  layoutName: string;
  remapCount: number;
  onOpenMapping: () => void;
}) {
  if (props.calibrating) return <DipCalibrationPrompt />;

  const dotClass = cx('status-dot', props.remapCount > 0 ? 'is-amber' : 'is-green');
  return (
    <button
      className="mapping-link"
      onClick={props.onOpenMapping}
      title="查看字符布局与系统改键映射"
      type="button"
    >
      <span className={dotClass} />
      <span>{props.layoutName}</span>
      {props.remapCount > 0 && <span className="remap-count">+{props.remapCount} 映射</span>}
    </button>
  );
}

function KeyboardStage({ settings }: { settings: PracticeSettings }) {
  const activeHighlight = useAtomValue(activeHighlightAtom);
  const lastError = useAtomValue(lastErrorKeyAtom);
  const session = useAtomValue(sessionAtom);
  const profile = useAtomValue(mappingProfileAtom);
  const dip = useAtomValue(dipAtom);
  const calibration = useAtomValue(dipCalibrationAtom);

  const overrides = useMemo(() => getEffectiveOverrides(profile), [profile]);
  const charMap = useMemo(() => getCharMapForHints(profile), [profile]);

  const targetCodes = useMemo(() => {
    if (!settings.targetHint || calibration) return [];
    const targetChars = Array.from(session.target);
    const nextChar = targetChars[session.typed.length];
    if (!nextChar || session.status === 'finished') return [];
    return getTargetPhysicalCodes(nextChar, charMap, overrides);
  }, [settings.targetHint, session.target, session.typed, session.status, charMap, overrides, calibration]);

  const leftRoles = getLeftSlotRoles(dip);

  const ctx: StageContext = {
    legendMode: settings.legendMode,
    fnPreview: settings.fnPreview,
    pressed: new Set(activeHighlight.primaryCodes),
    mapped: new Set(activeHighlight.mappedCodes),
    targets: new Set(targetCodes),
    lastErrorCode: lastError ? lastError.code : null,
    calibrationTargetId: getCalibrationTargetKeyId(calibration?.step),
    dip,
    leftRoles,
    activeFn: activeHighlight.fnActive,
  };

  return (
    <ScrollArea
      className="kb-case-scroll"
      contentClassName="kb-case-scroll-content"
      orientation="horizontal"
      size="small"
    >
      <div
        className={`hhkb-case colorway-${settings.colorway}`}
        style={paletteToCssVars(PALETTES[settings.colorway])}
      >
        <div className="kb-well">
          <div className="kb-rows">
            {HHKB_ROWS.map((row, rowIndex) => (
              <div className="kb-row" key={rowIndex}>
                {row.map(item => (
                  <RowItemView item={item} ctx={ctx} key={item.id} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

interface StageContext {
  legendMode: LegendMode;
  fnPreview: boolean;
  pressed: Set<string>;
  mapped: Set<string>;
  targets: Set<string>;
  lastErrorCode: string | null;
  calibrationTargetId: string | null;
  dip: DipState;
  leftRoles: { outer: SlotRole; inner: SlotRole };
  activeFn: boolean;
}

function RowItemView({ item, ctx }: { item: KeySpec | BlockSlot; ctx: StageContext }) {
  if ('block' in item) {
    if (item.block === 'shoulder') {
      return (
        <div className="kb-shoulder-slot" style={slotWidthStyle(item.w)} aria-hidden="true">
          <span className="kb-shoulder" />
        </div>
      );
    }
    return (
      <div className="kb-logo-slot" style={slotWidthStyle(item.w)} aria-hidden="true">
        <div className="kb-logo">
          <span className="kb-logo-mark">HHKB</span>
          <span className="kb-logo-model">Professional 2</span>
        </div>
      </div>
    );
  }
  return <KeycapItem spec={item} ctx={ctx} />;
}

function KeycapItem({ spec, ctx }: { spec: KeySpec; ctx: StageContext }) {
  const isLeftFnSlot = isLeftFnSlotRole(spec.id, ctx.leftRoles.outer, ctx.leftRoles.inner);
  const isFnMaster = spec.id === 'HHKB_Fn' || isLeftFnSlot;
  const isPressed = computePressed(spec.code, isFnMaster, ctx);

  const view = buildKeycapView({
    key: spec,
    legendMode: ctx.legendMode,
    fnPreview: ctx.fnPreview,
    isPressed,
    isMapped: ctx.mapped.has(spec.code),
    isTarget: ctx.targets.has(spec.code),
    isError: ctx.lastErrorCode === spec.code,
    isCalibrationTarget: ctx.calibrationTargetId === spec.id,
    isFnMaster,
    dip: ctx.dip,
  });

  const handleClick = () => {
    triggerVirtualKey(spec);
    blurActive();
  };

  return (
    <div className="key-slot" style={slotWidthStyle(spec.w)}>
      <button
        aria-label={view.ariaLabel}
        className={view.buttonClassName}
        onClick={handleClick}
        title={view.title}
        type="button"
      >
        <MainLegend main={view.main} />
        {view.showCorner && <span className="legend-corner">{view.cornerChar}</span>}
        <span className={view.frontClassName}>
          {view.sideLabels.map(label => (
            <span key={label.id} className={label.className}>
              {label.text}
            </span>
          ))}
          {view.showBump && <span className="home-bump" aria-hidden="true" />}
        </span>
      </button>
    </div>
  );
}

function computePressed(code: string, isFnMaster: boolean, ctx: StageContext): boolean {
  if (ctx.pressed.has(code)) return true;
  return isFnMaster && ctx.activeFn;
}

function MainLegend({ main }: { main: MainLegendVM }) {
  switch (main.mode) {
    case 'none':
      return null;
    case 'pair':
      return (
        <span className="legend-main">
          <span className="legend-shift">{main.shift}</span>
          <span className={main.className}>{main.base}</span>
        </span>
      );
    case 'opt':
      return (
        <span className="legend-main">
          <span className="legend-opt">{main.opt}</span>
          <span className={main.className}>{main.base}</span>
        </span>
      );
    case 'single':
      return (
        <span className="legend-main">
          <span className={main.className}>{main.text}</span>
        </span>
      );
  }
}

function KeyboardLegendDots() {
  const dots = [
    { cls: 'dot dot-pressed', text: '按下' },
    { cls: 'dot dot-target', text: '提示' },
    { cls: 'dot dot-mapped', text: '映射' },
    { cls: 'dot dot-error', text: '错误' },
  ];
  return (
    <div className="legend-dots">
      {dots.map(d => (
        <span key={d.text}>
          <i className={d.cls} />
          {d.text}
        </span>
      ))}
    </div>
  );
}

function blurActive() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
