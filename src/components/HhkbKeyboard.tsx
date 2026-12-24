import { useMemo } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { ScanLine } from 'lucide-react';
import { Button, Kbd, ScrollArea, SegmentedControl, Switch, Tooltip } from '@pika-lab/react';
import { HHKB_ROWS, getKeyTooltip, getTargetPhysicalCodes, type KeySpec } from '../lib/keyboard';
import { PALETTES, paletteToCssVars } from '../theme/keycapPalette';
import { getCharMapForHints, getEffectiveOverrides } from '../lib/mapping';
import {
  DIP_SWITCH_INFO,
  getDipMode,
  getDipModeShortLabel,
  getEffectivePrintedLegend,
  getLeftSlotRoles,
  getTopRightAction,
  setDipMode,
  type DipMode,
  type DipState,
} from '../lib/dip';
import {
  activeHighlightAtom,
  activeModalAtom,
  appStore,
  cancelDipCalibration,
  dipAtom,
  dipAutoAtom,
  dipCalibrationAtom,
  dipMismatchAtom,
  lastErrorKeyAtom,
  lastKeyAtom,
  mappingProfileAtom,
  sessionAtom,
  settingsAtom,
  patchSettings,
  startDipCalibration,
  submitDipSample,
  toggleDipSwitch,
  type Colorway,
  type LegendMode,
} from '../state/store';
import { triggerVirtualKey } from '../hooks/usePracticeKeyboard';

const LEGEND_OPTIONS: { label: string; value: LegendMode }[] = [
  { label: '无刻', value: 'blank' },
  { label: '微刻', value: 'subtle' },
  { label: '全刻', value: 'full' },
];

const CALIBRATION_STEPS = [
  { keyId: 'AltLeft', prompt: '按左下最外侧键' },
  { keyId: 'MetaLeft', prompt: '按左下内侧 ◇ 位置' },
  { keyId: 'Backspace', prompt: '按 Enter 上方删除键' },
];

export function HhkbKeyboard() {
  const settings = useAtomValue(settingsAtom);
  const activeHighlight = useAtomValue(activeHighlightAtom);
  const lastError = useAtomValue(lastErrorKeyAtom);
  const lastKey = useAtomValue(lastKeyAtom);
  const profile = useAtomValue(mappingProfileAtom);
  const session = useAtomValue(sessionAtom);
  const dip = useAtomValue(dipAtom);
  const dipAuto = useAtomValue(dipAutoAtom);
  const dipMismatch = useAtomValue(dipMismatchAtom);
  const calibration = useAtomValue(dipCalibrationAtom);
  const setModal = useSetAtom(activeModalAtom);

  const overrides = useMemo(() => getEffectiveOverrides(profile), [profile]);
  const charMap = useMemo(() => getCharMapForHints(profile), [profile]);
  const targetChars = useMemo(() => Array.from(session.target), [session.target]);
  const nextChar = session.status !== 'finished' ? targetChars[session.typed.length] : undefined;
  const targetCodes = useMemo(
    () =>
      settings.targetHint && nextChar && !calibration
        ? getTargetPhysicalCodes(nextChar, charMap, overrides)
        : [],
    [settings.targetHint, nextChar, charMap, overrides, calibration],
  );

  const primarySet = useMemo(() => new Set(activeHighlight.primaryCodes), [activeHighlight.primaryCodes]);
  const mappedSet = useMemo(() => new Set(activeHighlight.mappedCodes), [activeHighlight.mappedCodes]);
  const targetSet = useMemo(() => new Set(targetCodes), [targetCodes]);
  const fnModeActive = settings.fnPreview || activeHighlight.fnActive;
  const leftRoles = getLeftSlotRoles(dip);
  const topRightAction = getTopRightAction(dip);

  const cycleDipMode = () => {
    const order: Exclude<DipMode, 'invalid'>[] = ['hhk', 'win', 'mac'];
    const current = getDipMode(dip);
    const next = order[(order.indexOf(current as Exclude<DipMode, 'invalid'>) + 1) % order.length] ?? 'hhk';
    appStore.set(dipAtom, setDipMode(dip, next));
    appStore.set(dipAutoAtom, false);
  };

  return (
    <section className={`kb-section ${fnModeActive ? 'is-fn-preview' : ''}`} aria-label="HHKB 键盘">
      <div className="kb-header">
        <h2>HHKB 键盘</h2>
        <div className="kb-controls">
          <SegmentedControl
            aria-label="键帽刻字"
            itemWidth="content"
            options={LEGEND_OPTIONS}
            size="small"
            value={settings.legendMode}
            onUpdateValue={value => {
              patchSettings({ legendMode: value as LegendMode });
              if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
            }}
          />
          <label className="switch-inline" title="预览右下 Fn 组合功能层">
            <Switch
              aria-label="Fn 层预览"
              size="small"
              value={settings.fnPreview}
              onUpdateValue={value => patchSettings({ fnPreview: Boolean(value) })}
            />
            <span>Fn 层</span>
          </label>
          <label className="switch-inline" title="提示下一个目标字符的位置">
            <Switch
              aria-label="下一键提示"
              size="small"
              value={settings.targetHint}
              onUpdateValue={value => patchSettings({ targetHint: Boolean(value) })}
            />
            <span>提示</span>
          </label>
          <div className="colorway-switch" role="group" aria-label="外壳配色">
            <Tooltip content="墨灰">
              <button
                aria-label="墨灰配色"
                aria-pressed={settings.colorway === 'charcoal'}
                className={`swatch swatch-charcoal ${settings.colorway === 'charcoal' ? 'is-active' : ''}`}
                onClick={() => patchSettings({ colorway: 'charcoal' as Colorway })}
                type="button"
              />
            </Tooltip>
            <Tooltip content="象牙白">
              <button
                aria-label="象牙白配色"
                aria-pressed={settings.colorway === 'ivory'}
                className={`swatch swatch-ivory ${settings.colorway === 'ivory' ? 'is-active' : ''}`}
                onClick={() => patchSettings({ colorway: 'ivory' as Colorway })}
                type="button"
              />
            </Tooltip>
          </div>
        </div>
      </div>

      <div className="kb-meta">
        {calibration ? (
          <div className="calibration-bar">
            <span className="cal-step">{calibration.step + 1}/3</span>
            <strong>{CALIBRATION_STEPS[calibration.step].prompt}</strong>
            <Button onClick={() => submitDipSample(null)} size="tiny" text>
              无反应
            </Button>
            <Button onClick={() => cancelDipCalibration()} size="tiny" text>
              取消
            </Button>
          </div>
        ) : (
          <button
            className="mapping-link"
            onClick={() => setModal('mapping')}
            title="查看字符布局与系统改键映射"
            type="button"
          >
            <span className={`status-dot ${Object.keys(overrides).length > 0 ? 'is-amber' : 'is-green'}`} />
            <span>{profile.layoutName}</span>
            {Object.keys(overrides).length > 0 && (
              <span className="remap-count">+{Object.keys(overrides).length} 映射</span>
            )}
          </button>
        )}

        <div className="live-key" aria-live="off">
          {lastKey && (
            <>
              <span className="live-code">{lastKey.code}</span>
              <span className="live-arrow">→</span>
              <Kbd size="small">{lastKey.key}</Kbd>
            </>
          )}
        </div>
      </div>

      {fnModeActive && (
        <div className="fn-quickbar" aria-label="Fn 常用组合">
          <span className="fn-combo">
            <Kbd keys={['Fn', '[']} size="small" /> 上
          </span>
          <span className="fn-combo">
            <Kbd keys={['Fn', ';']} size="small" /> 左
          </span>
          <span className="fn-combo">
            <Kbd keys={['Fn', "'"]} size="small" /> 右
          </span>
          <span className="fn-combo">
            <Kbd keys={['Fn', '/']} size="small" /> 下
          </span>
        </div>
      )}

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
                  {row.map(item => {
                    if ('block' in item) {
                      if (item.block === 'shoulder') {
                        return (
                          <div
                            className="kb-shoulder-slot"
                            key={item.id}
                            style={{ width: `${(item.w / 15) * 100}%` }}
                            aria-hidden="true"
                          >
                            <span className="kb-shoulder" />
                          </div>
                        );
                      }
                      return (
                        <div
                          className="kb-logo-slot"
                          key={item.id}
                          style={{ width: `${(item.w / 15) * 100}%` }}
                          aria-hidden="true"
                        >
                          <div className="kb-logo">
                            <span className="kb-logo-mark">HHKB</span>
                            <span className="kb-logo-model">Professional 2</span>
                          </div>
                        </div>
                      );
                    }

                    const key = item;
                    const isLeftFnSlot =
                      (key.id === 'AltLeft' && leftRoles.outer === 'fn') ||
                      (key.id === 'MetaLeft' && leftRoles.inner === 'fn');
                    const isFnMaster = key.id === 'HHKB_Fn' || isLeftFnSlot;
                    const isPressed =
                      primarySet.has(key.code) || (fnModeActive && isFnMaster && activeHighlight.fnActive);
                    const isMapped = mappedSet.has(key.code) && !isPressed;
                    const isTarget = targetSet.has(key.code);
                    const isError = lastError?.code === key.code;
                    const printed = getEffectivePrintedLegend(key.id, key.legend, key.sub, dip);
                    const calibrationKeyId = calibration ? CALIBRATION_STEPS[calibration.step].keyId : null;
                    const isCalibrationTarget = calibrationKeyId === key.id;

                    const classes = [
                      'keycap',
                      `kind-${key.kind}`,
                      isPressed ? 'is-pressed' : '',
                      isMapped ? 'is-mapped' : '',
                      isTarget && !isPressed ? 'is-target' : '',
                      isError ? 'is-error' : '',
                      fnModeActive
                        ? isFnMaster
                          ? 'is-fn-master'
                          : key.fn
                            ? `is-fn-active-key fn-${key.fn.group}`
                            : 'is-fn-inactive'
                        : '',
                      isCalibrationTarget ? 'is-calibration-target' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    const isBackspace = key.id === 'Backspace';
                    const isFnBackspaceActive = topRightAction === 'backspace' ? 'Clear' : 'BS';

                    return (
                      <div className="key-slot" key={key.id} style={{ width: `${(key.w / 15) * 100}%` }}>
                        <button
                          aria-label={printed.legend || key.legend || key.code}
                          className={classes}
                          onClick={() => {
                            triggerVirtualKey(key);
                            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
                          }}
                          title={getTooltipForSlot(key, printed.legend, dip, topRightAction)}
                          type="button"
                        >
                          <span
                            className={`keycap-face ${settings.legendMode === 'subtle' ? 'is-subtle' : ''}`}
                          >
                            {settings.legendMode !== 'blank' && printed.legend && (
                              <span
                                className={`legend-main ${
                                  key.kind === 'num' || key.kind === 'punct' ? 'is-two-line' : ''
                                }`}
                              >
                                {key.kind === 'num' || key.kind === 'punct' ? (
                                  <>
                                    {settings.legendMode === 'full' && key.shift && (
                                      <span className="legend-shift">{key.shift}</span>
                                    )}
                                    <span className="legend-base">{key.legend}</span>
                                  </>
                                ) : key.sub && key.kind === 'mod' ? (
                                  <>
                                    <span className="legend-opt">{printed.sub}</span>
                                    <span className={`legend-base is-mod`}>{printed.legend}</span>
                                  </>
                                ) : (
                                  <span
                                    className={`legend-base ${key.kind !== 'alpha' ? 'is-mod' : ''} ${printed.legend.length > 5 ? 'is-long' : ''}`}
                                  >
                                    {printed.legend}
                                  </span>
                                )}
                              </span>
                            )}

                            {settings.legendMode === 'full' && key.corner && (
                              <span className="legend-corner">{key.corner}</span>
                            )}

                            {fnModeActive ? (
                              <span className={`fn-print-row ${key.id === 'Enter' ? 'is-right' : ''}`}>
                                {isBackspace ? (
                                  <>
                                    <span className={isFnBackspaceActive === 'BS' ? 'fn-pill' : 'fn-print'}>
                                      BS
                                    </span>
                                    <span
                                      className={isFnBackspaceActive === 'Clear' ? 'fn-pill' : 'fn-print'}
                                    >
                                      Clear
                                    </span>
                                  </>
                                ) : (
                                  key.fn && <span className="fn-pill">{key.fn.label}</span>
                                )}
                              </span>
                            ) : (
                              settings.legendMode === 'full' &&
                              (isBackspace || key.fn) && (
                                <span className={`fn-print-row ${key.id === 'Enter' ? 'is-right' : ''}`}>
                                  {isBackspace ? (
                                    <>
                                      <span className="fn-print">BS</span>
                                      <span className="fn-print">Clear</span>
                                    </>
                                  ) : (
                                    key.fn && <span className="fn-print">{key.fn.label}</span>
                                  )}
                                </span>
                              )
                            )}
                          </span>
                          {key.homeBump && settings.legendMode !== 'full' && !fnModeActive && (
                            <span className="home-bump" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      <div className="kb-bottom">
        <div className="legend-dots">
          <span>
            <i className="dot dot-pressed" />
            按下
          </span>
          <span>
            <i className="dot dot-target" />
            提示
          </span>
          <span>
            <i className="dot dot-mapped" />
            映射
          </span>
          <span>
            <i className="dot dot-error" />
            错误
          </span>
        </div>

        <div className="kb-shortcuts">
          <span>
            <Kbd size="small">Tab</Kbd> 重练
          </span>
          <span>
            <Kbd size="small">Esc</Kbd> 重置
          </span>
        </div>

        <div className={`dip-unit ${dipAuto ? 'is-auto' : 'is-manual'}`}>
          <Tooltip content="点击切换 HHK / Win / Mac 模式（SW1 / SW2）">
            <button className={`dip-mode-badge mode-${getDipMode(dip)}`} onClick={cycleDipMode} type="button">
              {getDipModeShortLabel(dip)}
            </button>
          </Tooltip>

          <div className="dip-bank" role="group" aria-label="DIP 拨码开关">
            <span className="dip-on-mark" aria-hidden="true">
              ON
            </span>
            {DIP_SWITCH_INFO.map(item => {
              const isOn = dip[item.index];
              const bypassed = item.index === 2 && getDipMode(dip) === 'mac';
              return (
                <button
                  aria-checked={isOn}
                  aria-label={item.label}
                  className={`dip-switch ${isOn ? 'is-on' : 'is-off'} ${bypassed ? 'is-bypassed' : ''}`}
                  key={item.label}
                  onClick={() => toggleDipSwitch(item.index)}
                  role="switch"
                  title={`${item.label} · ${bypassed ? 'Mac 模式下忽略 SW3' : isOn ? item.onTip : item.offTip}`}
                  type="button"
                >
                  <span className="dip-slot" aria-hidden="true">
                    <span className="dip-lever" />
                  </span>
                  <span className="dip-num" aria-hidden="true">
                    {item.index + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <Tooltip content="按键识别 DIP 开关档位">
            <button
              aria-label="自动识别 DIP 开关"
              className={`dip-detect-btn ${dipMismatch ? 'has-mismatch' : ''}`}
              onClick={() => startDipCalibration()}
              type="button"
            >
              <ScanLine size={14} aria-hidden="true" />
              <span>识别</span>
              {dipMismatch && <i className="dip-notice-dot" />}
            </button>
          </Tooltip>
        </div>
      </div>
    </section>
  );
}

function getTooltipForSlot(
  key: KeySpec,
  currentLegend: string,
  dip: DipState,
  topRightAction: 'backspace' | 'delete',
): string {
  if (key.id === 'Backspace') {
    return `Delete / Backspace 槽位 · 当前 DIP 生效：${topRightAction === 'backspace' ? 'Backspace 退格' : 'Delete 前向删除'}\n按此物理键直接验证 DIP SW3 / 模式`;
  }
  const printed = getEffectivePrintedLegend(key.id, key.legend, key.sub, dip);
  if (printed.legend !== key.legend) {
    const base = `${key.id} · 当前功能：${currentLegend}`;
    return key.fn ? `${base}\nFn 层：${key.fn.description}` : base;
  }
  return getKeyTooltip(key);
}
