export type DipState = [boolean, boolean, boolean, boolean, boolean, boolean];
export type DipMode = 'hhk' | 'win' | 'mac' | 'invalid';
export type SlotRole = 'alt' | 'meta' | 'fn';
export type OsPlatform = 'mac' | 'windows' | 'linux';

export const DEFAULT_DIP: DipState = [false, false, false, false, false, false];

export interface SlotObservation {
  code: string;
  key: string;
}

export function normalizeDip(value: unknown): DipState {
  if (!Array.isArray(value) || value.length !== 6) return [...DEFAULT_DIP];
  return value.map(Boolean) as DipState;
}

export function getDipMode(dip: DipState): DipMode {
  if (!dip[0] && !dip[1]) return 'hhk';
  if (dip[0] && !dip[1]) return 'win';
  if (!dip[0] && dip[1]) return 'mac';
  return 'invalid';
}

export function setDipMode(dip: DipState, mode: Exclude<DipMode, 'invalid'>): DipState {
  const next = [...dip] as DipState;
  next[0] = mode === 'win';
  next[1] = mode === 'mac';
  return next;
}

export function getDipModeShortLabel(dip: DipState): string {
  const mode = getDipMode(dip);
  if (mode === 'hhk') return 'HHK';
  if (mode === 'win') return 'Win';
  if (mode === 'mac') return 'Mac';
  return '保留';
}

export function getDipModeFullLabel(dip: DipState): string {
  const mode = getDipMode(dip);
  if (mode === 'hhk') return 'HHK 模式（Meta ◇）';
  if (mode === 'win') return 'Win 模式（Windows ◇）';
  if (mode === 'mac') return 'Mac 模式（Command ◇）';
  return '保留组合（SW1+SW2）';
}

export function getLeftSlotRoles(dip: DipState): { outer: SlotRole; inner: SlotRole } {
  const diamondRole: SlotRole = dip[3] ? 'fn' : 'meta';
  return {
    outer: dip[4] ? diamondRole : 'alt',
    inner: dip[4] ? 'alt' : diamondRole,
  };
}

export function getTopRightAction(dip: DipState): 'backspace' | 'delete' {
  return getDipMode(dip) === 'mac' || dip[2] ? 'backspace' : 'delete';
}

export function getRoleDisplay(role: SlotRole, dip: DipState): { legend: string; sub?: string } {
  if (role === 'fn') return { legend: 'Fn' };
  if (role === 'alt') return { legend: 'Alt', sub: '⌥' };
  const mode = getDipMode(dip);
  return {
    legend: mode === 'win' ? 'Win' : '◇',
    sub: mode === 'mac' ? '⌘' : undefined,
  };
}

export function getEffectivePrintedLegend(
  keyId: string,
  baseLegend: string,
  baseSub: string | undefined,
  dip: DipState,
): { legend: string; sub?: string } {
  if (keyId === 'Backspace') {
    return { legend: getTopRightAction(dip) === 'backspace' ? 'Backspace' : 'Delete' };
  }
  if (keyId === 'AltLeft') return getRoleDisplay(getLeftSlotRoles(dip).outer, dip);
  if (keyId === 'MetaLeft') return getRoleDisplay(getLeftSlotRoles(dip).inner, dip);
  if (keyId === 'MetaRight') return getRoleDisplay('meta', dip);
  return { legend: baseLegend, sub: baseSub };
}

export const DIP_SWITCH_INFO: { index: number; label: string; onTip: string; offTip: string }[] = [
  {
    index: 0,
    label: 'SW1',
    onTip: '与 SW2 组合选择系统模式（HHK / Win / Mac）',
    offTip: '与 SW2 组合选择系统模式（HHK / Win / Mac）',
  },
  {
    index: 1,
    label: 'SW2',
    onTip: '与 SW1 组合选择系统模式（HHK / Win / Mac）',
    offTip: '与 SW1 组合选择系统模式（HHK / Win / Mac）',
  },
  {
    index: 2,
    label: 'SW3',
    onTip: 'ON：删除键作为 Backspace（退格）',
    offTip: 'OFF：删除键作为 Delete（前向删除）；Mac 模式忽略此项',
  },
  { index: 3, label: 'SW4', onTip: 'ON：左下 ◇ 键改为第二个 Fn 键', offTip: 'OFF：左下 ◇ 保持菱形修饰键' },
  { index: 4, label: 'SW5', onTip: 'ON：左 Alt 与左 ◇ 位置互换', offTip: 'OFF：左 Alt 与左 ◇ 保持默认位置' },
  {
    index: 5,
    label: 'SW6',
    onTip: 'ON：启用 Wake Up（关闭省电；此开关浏览器无法自动探测）',
    offTip: 'OFF：关闭 Wake Up / 默认省电（此开关浏览器无法自动探测）',
  },
];

export function detectOsPlatform(): OsPlatform {
  if (typeof navigator === 'undefined') return 'mac';
  const text = `${navigator.platform} ${navigator.userAgent}`.toLowerCase();
  if (text.includes('win')) return 'windows';
  if (text.includes('mac') || text.includes('iphone') || text.includes('ipad')) return 'mac';
  return 'linux';
}

function roleFromObservation(obs: SlotObservation): SlotRole | null {
  if (obs.key === 'Alt' || obs.code === 'AltLeft' || obs.code === 'AltRight') return 'alt';
  if (obs.key === 'Meta' || obs.code === 'MetaLeft' || obs.code === 'MetaRight') return 'meta';
  return null;
}

function matchRoles(outer: SlotRole, inner: SlotRole, dip: DipState): { sw4: boolean; sw5: boolean } {
  for (const sw5 of [false, true]) {
    for (const sw4 of [false, true]) {
      const probe = [...dip] as DipState;
      probe[3] = sw4;
      probe[4] = sw5;
      const roles = getLeftSlotRoles(probe);
      if (roles.outer === outer && roles.inner === inner) return { sw4, sw5 };
    }
  }
  return { sw4: dip[3], sw5: dip[4] };
}

export function inferDipFromCalibration(
  current: DipState,
  observations: [SlotObservation | null, SlotObservation | null, SlotObservation | null],
  os: OsPlatform = detectOsPlatform(),
): DipState {
  let next = [...current] as DipState;
  const [outerObs, innerObs, delObs] = observations;

  const outerRole = outerObs ? roleFromObservation(outerObs) : null;
  const innerRole = innerObs === null ? 'fn' : roleFromObservation(innerObs);
  if (outerRole && innerRole) {
    const { sw4, sw5 } = matchRoles(outerRole, innerRole, current);
    next[3] = sw4;
    next[4] = sw5;
  }

  const delKey = delObs?.key;
  const delCode = delObs?.code;
  const isBackspace = delKey === 'Backspace' || delCode === 'Backspace';
  const isForwardDelete = delKey === 'Delete' || delCode === 'Delete';
  let mode = getDipMode(next);
  if (mode === 'invalid') {
    mode = os === 'windows' ? 'win' : 'hhk';
    next = setDipMode(next, mode);
  }

  if (isForwardDelete) {
    if (mode === 'mac') {
      mode = os === 'windows' ? 'win' : 'hhk';
      next = setDipMode(next, mode);
    }
    next[2] = false;
  } else if (isBackspace) {
    if (mode === 'mac') {
      // Mac 模式下删除键固定输出退格，SW3 保持原值即可
      next[2] = current[2];
    } else if (os === 'mac') {
      next = setDipMode(next, 'mac');
      next[2] = current[2];
    } else {
      next[2] = true;
    }
  }

  const effectiveMode = getDipMode(next);
  if (effectiveMode === 'hhk' && os === 'windows' && innerRole === 'meta') {
    next = setDipMode(next, 'win');
  }

  return next;
}

export function isTopRightMismatch(dip: DipState, event: { code: string; key: string }): boolean {
  if (event.code !== 'Backspace' && event.code !== 'Delete') return false;
  const expected = getTopRightAction(dip);
  return expected === 'backspace' ? event.key !== 'Backspace' : event.key !== 'Delete';
}
