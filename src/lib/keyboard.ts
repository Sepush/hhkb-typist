export type KeyKind = 'alpha' | 'mod' | 'num' | 'punct' | 'special' | 'space';

export interface KeySpec {
  id: string;
  code: string;
  w: number;
  row: number;
  legend: string;
  shift?: string;
  sub?: string;
  fnLegend?: string;
  kind: KeyKind;
  homeBump?: boolean;
}

const ALPHA = (code: string, letter: string, row: number): KeySpec => ({
  id: code,
  code,
  w: 1,
  row,
  legend: letter,
  shift: letter,
  kind: 'alpha',
  homeBump: letter === 'F' || letter === 'J',
});

const NUM = (digit: string, shift: string, row = 0): KeySpec => {
  const code = digit === '0' ? 'Digit0' : `Digit${digit}`;
  const fnMap: Record<string, string> = {
    Digit1: 'F1',
    Digit2: 'F2',
    Digit3: 'F3',
    Digit4: 'F4',
    Digit5: 'F5',
    Digit6: 'F6',
    Digit7: 'F7',
    Digit8: 'F8',
    Digit9: 'F9',
    Digit0: 'F10',
  };
  return { id: code, code, w: 1, row, legend: digit, shift, fnLegend: fnMap[code], kind: 'num' };
};

const PUNCT = (
  code: string,
  legend: string,
  shift: string,
  fnLegend?: string,
  kind: KeyKind = 'punct',
): KeySpec => ({ id: code, code, w: 1, row: 0, legend, shift, fnLegend, kind });

const RAW_KEYS: KeySpec[][] = [
  [
    { id: 'Escape', code: 'Escape', w: 1, row: 0, legend: 'Esc', fnLegend: 'Power', kind: 'special' },
    ...Array.from({ length: 10 }, (_, i) =>
      NUM(String((i + 1) % 10), ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'][i]),
    ),
    { ...PUNCT('Minus', '-', '_'), w: 1, row: 0, fnLegend: 'F11' },
    { ...PUNCT('Equal', '=', '+'), w: 1, row: 0, fnLegend: 'F12' },
    { ...PUNCT('Backslash', '\\', '|'), w: 1, row: 0, fnLegend: 'Ins' },
    { ...PUNCT('Backquote', '`', '~'), w: 1, row: 0, fnLegend: 'Del' },
  ],
  [
    { id: 'Tab', code: 'Tab', w: 1.5, row: 1, legend: 'Tab', fnLegend: 'Caps', kind: 'special' },
    ...'QWERTYUIOP'.split('').map(ch => ALPHA(`Key${ch}`, ch, 1)),
    { ...PUNCT('BracketLeft', '[', '{'), w: 1, row: 1, fnLegend: '↑' },
    { ...PUNCT('BracketRight', ']', '}'), w: 1, row: 1 },
    { id: 'Backspace', code: 'Backspace', w: 1.5, row: 1, legend: 'Delete', sub: 'BS', kind: 'special' },
  ],
  [
    { id: 'ControlLeft', code: 'ControlLeft', w: 1.75, row: 2, legend: 'Ctrl', sub: 'Control', kind: 'mod' },
    ...'ASDFGHJKL'.split('').map(ch => {
      const spec = ALPHA(`Key${ch}`, ch, 2);
      const extra: Record<string, string> = {
        A: 'Vol−',
        S: 'Vol+',
        D: 'Mute',
        H: '*',
        J: '/',
        K: 'Home',
        L: 'PgUp',
      };
      spec.fnLegend = extra[ch];
      return spec;
    }),
    { ...PUNCT('Semicolon', ';', ':'), w: 1, row: 2, fnLegend: '←' },
    { ...PUNCT('Quote', "'", '"'), w: 1, row: 2, fnLegend: '→' },
    { id: 'Enter', code: 'Enter', w: 2.25, row: 2, legend: 'Enter', fnLegend: 'Enter', kind: 'special' },
  ],
  [
    { id: 'ShiftLeft', code: 'ShiftLeft', w: 2.25, row: 3, legend: 'Shift', kind: 'mod' },
    ...'ZXCVBNM'.split('').map(ch => {
      const spec = ALPHA(`Key${ch}`, ch, 3);
      if (ch === 'N') spec.fnLegend = '+';
      if (ch === 'M') spec.fnLegend = '−';
      return spec;
    }),
    { ...PUNCT('Comma', ',', '<'), w: 1, row: 3, fnLegend: 'End' },
    { ...PUNCT('Period', '.', '>'), w: 1, row: 3, fnLegend: 'PgDn' },
    { ...PUNCT('Slash', '/', '?'), w: 1, row: 3, fnLegend: '↓' },
    { id: 'ShiftRight', code: 'ShiftRight', w: 1.75, row: 3, legend: 'Shift', kind: 'mod' },
    { id: 'HHKB_Fn', code: 'HHKB_Fn', w: 1, row: 3, legend: 'Fn', kind: 'mod' },
  ],
  [
    { id: 'AltLeft', code: 'AltLeft', w: 1, row: 4, legend: 'Alt', sub: 'Opt', kind: 'mod' },
    { id: 'MetaLeft', code: 'MetaLeft', w: 1.5, row: 4, legend: '◇', sub: '⌘', kind: 'mod' },
    { id: 'Space', code: 'Space', w: 7, row: 4, legend: '', kind: 'space' },
    { id: 'MetaRight', code: 'MetaRight', w: 1.5, row: 4, legend: '◇', sub: '⌘', kind: 'mod' },
    { id: 'AltRight', code: 'AltRight', w: 1, row: 4, legend: 'Alt', sub: 'Opt', kind: 'mod' },
  ],
];

export const HHKB_KEYS: KeySpec[] = RAW_KEYS.flat();
export const HHKB_ROWS: (KeySpec | null)[][] = RAW_KEYS.map((row, rowIndex) =>
  rowIndex === 4 ? [null, ...row, null] : row,
);
export const KEY_BY_CODE = new Map(HHKB_KEYS.map(key => [key.code, key]));
export const KEY_BY_ID = new Map(HHKB_KEYS.map(key => [key.id, key]));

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
  if (KEY_BY_CODE.has(event.code)) {
    primaryCodes.push(event.code);
  } else if (event.code === 'CapsLock') {
    // HHKB 物理上无 CapsLock 键；若系统将其映射回来，提示 Control 原位。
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
