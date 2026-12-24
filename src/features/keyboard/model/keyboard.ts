export type KeyKind = 'alpha' | 'mod' | 'num' | 'punct' | 'special' | 'space';

export type FnGroup = 'function' | 'arrow' | 'navigation' | 'media' | 'keypad' | 'system';

export interface FnSpec {
  label: string;
  description: string;
  group: FnGroup;
}

export interface BlockSlot {
  id: string;
  block: 'shoulder' | 'logo';
  w: number;
}

export type RowItem = KeySpec | BlockSlot;

export interface KeySpec {
  id: string;
  code: string;
  w: number;
  row: number;
  legend: string;
  shift?: string;
  sub?: string;
  corner?: string;
  fn?: FnSpec;
  kind: KeyKind;
  homeBump?: boolean;
}

const fn = (label: string, description: string, group: FnGroup): FnSpec => ({ label, description, group });

const ALPHA = (code: string, letter: string, row: number, fnSpec?: FnSpec): KeySpec => ({
  id: code,
  code,
  w: 1,
  row,
  legend: letter,
  shift: letter,
  fn: fnSpec,
  kind: 'alpha',
  homeBump: letter === 'F' || letter === 'J',
});

const NUM = (digit: string, shift: string, fnLabel: string): KeySpec => ({
  id: digit === '0' ? 'Digit0' : `Digit${digit}`,
  code: digit === '0' ? 'Digit0' : `Digit${digit}`,
  w: 1,
  row: 0,
  legend: digit,
  shift,
  fn: fn(fnLabel, `功能键 ${fnLabel}`, 'function'),
  kind: 'num',
});

const PUNCT = (code: string, legend: string, shift: string, fnSpec?: FnSpec): KeySpec => ({
  id: code,
  code,
  w: 1,
  row: 0,
  legend,
  shift,
  fn: fnSpec,
  kind: 'punct',
});

const RAW_KEYS: KeySpec[][] = [
  [
    {
      id: 'Escape',
      code: 'Escape',
      w: 1,
      row: 0,
      legend: 'Esc',
      fn: fn('Power', '电源 Power', 'system'),
      kind: 'special',
    },
    ...Array.from({ length: 10 }, (_, i) =>
      NUM(
        String((i + 1) % 10),
        ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'][i],
        i === 9 ? 'F10' : `F${i + 1}`,
      ),
    ),
    { ...PUNCT('Minus', '-', '_'), fn: fn('F11', '功能键 F11', 'function') },
    { ...PUNCT('Equal', '=', '+'), fn: fn('F12', '功能键 F12', 'function') },
    { ...PUNCT('Backslash', '\\', '|'), fn: fn('Ins', '插入 / Insert', 'navigation') },
    { ...PUNCT('Backquote', '`', '~'), fn: fn('Del', '向前删除 / Delete', 'navigation') },
  ],
  [
    {
      id: 'Tab',
      code: 'Tab',
      w: 1.5,
      row: 1,
      legend: 'Tab',
      fn: fn('Caps', '切换大小写 Caps Lock', 'system'),
      kind: 'special',
    },
    ...'QWERTYUIOP'.split('').map(ch => {
      const extra: Record<string, FnSpec> = {
        I: fn('PScr', 'Print Screen / SysRq', 'system'),
        O: fn('ScrLk', 'Scroll Lock', 'system'),
        P: fn('Paus', 'Pause / Break', 'system'),
      };
      return ALPHA(`Key${ch}`, ch, 1, extra[ch]);
    }),
    { ...PUNCT('BracketLeft', '[', '{'), fn: fn('↑', '方向键 上', 'arrow') },
    PUNCT('BracketRight', ']', '}'),
    {
      id: 'Backspace',
      code: 'Backspace',
      w: 1.5,
      row: 1,
      legend: 'Delete',
      kind: 'special',
    },
  ],
  [
    { id: 'ControlLeft', code: 'ControlLeft', w: 1.75, row: 2, legend: 'Control', kind: 'mod' },
    ALPHA('KeyA', 'A', 2, fn('Vol_Up', '音量增大 Vol Up', 'media')),
    ALPHA('KeyS', 'S', 2, fn('Vol_Dn', '音量减小 Vol Down', 'media')),
    ALPHA('KeyD', 'D', 2, fn('Mute', '静音切换', 'media')),
    ALPHA('KeyF', 'F', 2, fn('Eject', '推出 / Eject', 'media')),
    ALPHA('KeyG', 'G', 2),
    ALPHA('KeyH', 'H', 2, fn('*', '小键盘乘号 *', 'keypad')),
    ALPHA('KeyJ', 'J', 2, fn('/', '小键盘除号 /', 'keypad')),
    ALPHA('KeyK', 'K', 2, fn('Home', '跳到行首 / Home', 'navigation')),
    ALPHA('KeyL', 'L', 2, fn('PgUp', '向上翻页 / Page Up', 'navigation')),
    { ...PUNCT('Semicolon', ';', ':'), fn: fn('←', '方向键 左', 'arrow') },
    { ...PUNCT('Quote', "'", '"'), fn: fn('→', '方向键 右', 'arrow') },
    {
      id: 'Enter',
      code: 'Enter',
      w: 2.25,
      row: 2,
      legend: 'Return',
      fn: fn('Enter', 'Enter 键', 'system'),
      kind: 'special',
    },
  ],
  [
    { id: 'ShiftLeft', code: 'ShiftLeft', w: 2.25, row: 3, legend: 'Shift', kind: 'mod' },
    ...'ZXCVB'.split('').map(ch => ALPHA(`Key${ch}`, ch, 3)),
    ALPHA('KeyN', 'N', 3, fn('+', '小键盘加号 +', 'keypad')),
    ALPHA('KeyM', 'M', 3, fn('−', '小键盘减号 −', 'keypad')),
    { ...PUNCT('Comma', ',', '<'), fn: fn('End', '跳到行尾 / End', 'navigation') },
    { ...PUNCT('Period', '.', '>'), fn: fn('PgDn', '向下翻页 / Page Down', 'navigation') },
    { ...PUNCT('Slash', '/', '?'), fn: fn('↓', '方向键 下', 'arrow') },
    { id: 'ShiftRight', code: 'ShiftRight', w: 1.75, row: 3, legend: 'Shift', kind: 'mod' },
    { id: 'HHKB_Fn', code: 'HHKB_Fn', w: 1, row: 3, legend: 'Fn', kind: 'mod' },
  ],
  [
    { id: 'AltLeft', code: 'AltLeft', w: 1, row: 4, legend: 'Alt', sub: 'Opt', kind: 'mod' },
    { id: 'MetaLeft', code: 'MetaLeft', w: 1.5, row: 4, legend: '◇', corner: '⌘', kind: 'mod' },
    { id: 'Space', code: 'Space', w: 6, row: 4, legend: '', kind: 'space' },
    {
      id: 'MetaRight',
      code: 'MetaRight',
      w: 1.5,
      row: 4,
      legend: '◇',
      corner: '⌘',
      fn: fn('Stop', 'Fn + 右◇：Stop（HHK 模式）', 'system'),
      kind: 'mod',
    },
    { id: 'AltRight', code: 'AltRight', w: 1, row: 4, legend: 'Alt', sub: 'Opt', kind: 'mod' },
  ],
];

export const HHKB_KEYS: KeySpec[] = RAW_KEYS.flat();
export const HHKB_ROWS: RowItem[][] = RAW_KEYS.map((row, rowIndex) =>
  rowIndex === 4
    ? [{ id: 'ShoulderLeft', block: 'shoulder', w: 1.5 }, ...row, { id: 'LogoRight', block: 'logo', w: 2.5 }]
    : row,
);
export const KEY_BY_CODE = new Map(HHKB_KEYS.map(key => [key.code, key]));
export const KEY_BY_ID = new Map(HHKB_KEYS.map(key => [key.id, key]));

export function getKeyPrimaryLabel(key: KeySpec): string {
  return key.legend || 'Space';
}

export function getKeyTooltip(key: KeySpec): string {
  const main = key.legend || 'Space';
  const parts = [`${key.code} · 主层：${main}`];
  if (key.fn) parts.push(`Fn 层：${key.fn.description}`);
  return parts.join('\n');
}

const BASE_OUTPUT_BY_CODE: Record<string, string> = {
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Space: ' ',
  Tab: 'Tab',
  Enter: 'Enter',
  Backspace: 'Backspace',
  Escape: 'Esc',
  CapsLock: 'CapsLock',
  ControlLeft: 'Control',
  ControlRight: 'Control',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  MetaLeft: 'Meta',
  MetaRight: 'Meta',
  ContextMenu: 'Menu',
};

export function getExpectedKeyForCode(code: string): string | null {
  if (code.startsWith('Key') && code.length === 4) return code.slice(3).toLowerCase();
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  return BASE_OUTPUT_BY_CODE[code] ?? null;
}

const SHIFT_SYMBOL: Record<string, [string, string]> = {
  '!': ['Digit1', 'Shift'],
  '@': ['Digit2', 'Shift'],
  '#': ['Digit3', 'Shift'],
  $: ['Digit4', 'Shift'],
  '%': ['Digit5', 'Shift'],
  '^': ['Digit6', 'Shift'],
  '&': ['Digit7', 'Shift'],
  '*': ['Digit8', 'Shift'],
  '(': ['Digit9', 'Shift'],
  ')': ['Digit0', 'Shift'],
  _: ['Minus', 'Shift'],
  '+': ['Equal', 'Shift'],
  '{': ['BracketLeft', 'Shift'],
  '}': ['BracketRight', 'Shift'],
  ':': ['Semicolon', 'Shift'],
  '"': ['Quote', 'Shift'],
  '<': ['Comma', 'Shift'],
  '>': ['Period', 'Shift'],
  '?': ['Slash', 'Shift'],
  '|': ['Backslash', 'Shift'],
  '~': ['Backquote', 'Shift'],
};

const PLAIN_SYMBOL: Record<string, string> = {
  '-': 'Minus',
  '=': 'Equal',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  ';': 'Semicolon',
  "'": 'Quote',
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  '\\': 'Backslash',
  '`': 'Backquote',
  ' ': 'Space',
  '\n': 'Enter',
};

const FN_ARROW_BASE: Record<string, string> = {
  ArrowUp: 'BracketLeft',
  ArrowLeft: 'Semicolon',
  ArrowDown: 'Slash',
  ArrowRight: 'Quote',
};

const FN_FUNCTION_CODES = [
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'Digit6',
  'Digit7',
  'Digit8',
  'Digit9',
  'Digit0',
  'Minus',
  'Equal',
];

export interface HighlightResolution {
  primaryCodes: string[];
  mappedCodes: string[];
  fnActive: boolean;
}

function keyLabelToCode(key: string, fallbackCode: string): string | null {
  const right = fallbackCode.endsWith('Right');
  switch (key) {
    case 'Control':
      return right ? 'ControlRight' : 'ControlLeft';
    case 'Shift':
      return right ? 'ShiftRight' : 'ShiftLeft';
    case 'Alt':
      return right ? 'AltRight' : 'AltLeft';
    case 'Meta':
      return right ? 'MetaRight' : 'MetaLeft';
    case 'CapsLock':
      return 'CapsLock';
    case 'Escape':
      return 'Escape';
    case 'Tab':
      return 'Tab';
    case 'Backspace':
      return 'Backspace';
    case 'Enter':
      return 'Enter';
    case 'ContextMenu':
      return 'ContextMenu';
    case ' ':
      return 'Space';
    default:
      return null;
  }
}

export function resolvePressedHighlight(
  event: { code: string; key: string },
  overrides: Record<string, string> = {},
): HighlightResolution {
  if (event.key in FN_ARROW_BASE) {
    return { primaryCodes: [FN_ARROW_BASE[event.key]], mappedCodes: [], fnActive: true };
  }
  if (/^F([1-9]|1[0-2])$/.test(event.key)) {
    const index = Number(event.key.slice(1)) - 1;
    return { primaryCodes: [FN_FUNCTION_CODES[index]], mappedCodes: [], fnActive: true };
  }
  if (event.code === 'Fn') {
    return { primaryCodes: ['HHKB_Fn'], mappedCodes: [], fnActive: true };
  }

  const primaryCodes: string[] = [];
  const physicalSlotCode = event.code === 'Delete' ? 'Backspace' : event.code;
  if (KEY_BY_CODE.has(physicalSlotCode)) {
    primaryCodes.push(physicalSlotCode);
  } else if (event.code === 'CapsLock') {
    primaryCodes.push('ControlLeft');
  }

  const mappedCodes: string[] = [];
  const mappedSemantic = overrides[event.code] ?? keyLabelToCode(event.key, event.code);
  if (mappedSemantic) {
    const effectiveCode =
      mappedSemantic in PLAIN_SYMBOL
        ? PLAIN_SYMBOL[mappedSemantic]
        : mappedSemantic === 'Shift' ||
            mappedSemantic === 'Control' ||
            mappedSemantic === 'Alt' ||
            mappedSemantic === 'Meta'
          ? (keyLabelToCode(mappedSemantic, event.code) ?? mappedSemantic)
          : mappedSemantic;
    if (effectiveCode && KEY_BY_CODE.has(effectiveCode) && !primaryCodes.includes(effectiveCode)) {
      mappedCodes.push(effectiveCode);
    }
  }

  return { primaryCodes, mappedCodes, fnActive: false };
}

export function getTargetPhysicalCodes(
  char: string,
  charMap: Record<string, string> = {},
  overrides: Record<string, string> = {},
): string[] {
  const swappedShiftEntry = Object.entries(overrides).find(([, semantic]) => semantic === 'ShiftLeft');
  const shiftTarget = swappedShiftEntry?.[0] ?? 'ShiftLeft';
  const findLetter = (lower: string) => {
    for (let i = 65; i <= 90; i += 1) {
      const code = `Key${String.fromCharCode(i)}`;
      if (charMap[code] === lower) return code;
    }
    for (let i = 65; i <= 90; i += 1) {
      const code = `Key${String.fromCharCode(i)}`;
      if (!(code in charMap) && String.fromCharCode(i).toLowerCase() === lower) return code;
    }
    return null;
  };

  if (char === ' ') return ['Space'];
  if (/^[a-z]$/.test(char)) {
    const code = findLetter(char);
    return code ? [code] : [];
  }
  if (/^[A-Z]$/.test(char)) {
    const code = findLetter(char.toLowerCase());
    return code ? [code, shiftTarget] : [];
  }
  if (char >= '0' && char <= '9') {
    return [`Digit${char}`];
  }
  if (char in PLAIN_SYMBOL) {
    return [PLAIN_SYMBOL[char]];
  }
  if (char in SHIFT_SYMBOL) {
    return [SHIFT_SYMBOL[char][0], shiftTarget];
  }
  return [];
}
