export type MappingPreset = 'auto' | 'default' | 'swap-caps-ctrl' | 'mac-swap';

export interface MappingProfile {
  preset: MappingPreset;
  learned: Record<string, string>;
  samples: Record<string, string>;
  layoutMap: Record<string, string>;
  layoutName: string;
}

export interface LearnResult {
  profile: MappingProfile;
  changed: boolean;
  detectedRemap?: { from: string; to: string };
}

export const MAPPING_PRESET_OPTIONS: { label: string; value: MappingPreset }[] = [
  { label: '自动检测', value: 'auto' },
  { label: '标准默认', value: 'default' },
  { label: 'Caps ↔ Ctrl', value: 'swap-caps-ctrl' },
  { label: 'Mac ⌥↔⌘', value: 'mac-swap' },
];

export const DEFAULT_MAPPING_PROFILE: MappingProfile = {
  preset: 'auto',
  learned: {},
  samples: {},
  layoutMap: {},
  layoutName: 'QWERTY',
};

const QWERTY_LETTERS: Record<string, string> = Object.fromEntries(
  Array.from({ length: 26 }, (_, i) => [`Key${String.fromCharCode(65 + i)}`, String.fromCharCode(97 + i)]),
);

const DVORAK_MAP: Record<string, string> = {
  KeyQ: "'",
  KeyW: ',',
  KeyE: '.',
  KeyR: 'p',
  KeyT: 'y',
  KeyY: 'f',
  KeyU: 'g',
  KeyI: 'c',
  KeyO: 'r',
  KeyP: 'l',
  KeyA: 'a',
  KeyS: 'o',
  KeyD: 'e',
  KeyF: 'u',
  KeyG: 'i',
  KeyH: 'd',
  KeyJ: 'h',
  KeyK: 't',
  KeyL: 'n',
  KeyZ: ';',
  KeyX: 'q',
  KeyC: 'j',
  KeyV: 'k',
  KeyB: 'x',
  KeyN: 'b',
  KeyM: 'm',
};

const COLEMAK_MAP: Record<string, string> = {
  KeyQ: 'q',
  KeyW: 'w',
  KeyE: 'f',
  KeyR: 'p',
  KeyT: 'g',
  KeyY: 'j',
  KeyU: 'l',
  KeyI: 'u',
  KeyO: 'y',
  KeyP: ';',
  KeyA: 'a',
  KeyS: 'r',
  KeyD: 's',
  KeyF: 't',
  KeyG: 'd',
  KeyH: 'h',
  KeyJ: 'n',
  KeyK: 'e',
  KeyL: 'i',
  KeyZ: 'z',
  KeyX: 'x',
  KeyC: 'c',
  KeyV: 'v',
  KeyB: 'b',
  KeyN: 'n',
  KeyM: 'm',
};

const MODIFIER_SPECIAL_CODES = new Set([
  'CapsLock',
  'ControlLeft',
  'ControlRight',
  'ShiftLeft',
  'ShiftRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
  'Escape',
  'Tab',
  'Backspace',
  'Enter',
  'ContextMenu',
]);

export function getPresetOverrides(preset: MappingPreset): Record<string, string> {
  switch (preset) {
    case 'swap-caps-ctrl':
      return { CapsLock: 'ControlLeft', ControlLeft: 'CapsLock' };
    case 'mac-swap':
      return {
        AltLeft: 'MetaLeft',
        MetaLeft: 'AltLeft',
        AltRight: 'MetaRight',
        MetaRight: 'AltRight',
      };
    default:
      return {};
  }
}

export function getEffectiveOverrides(profile: MappingProfile): Record<string, string> {
  if (profile.preset === 'auto') return profile.learned;
  if (profile.preset === 'default') return {};
  return getPresetOverrides(profile.preset);
}

export function semanticLabel(semanticCode: string): string {
  const labels: Record<string, string> = {
    ControlLeft: 'Control',
    ControlRight: 'Control',
    ShiftLeft: 'Shift',
    ShiftRight: 'Shift',
    AltLeft: 'Alt / Opt',
    AltRight: 'Alt / Opt',
    MetaLeft: '⌘ Command',
    MetaRight: '⌘ Command',
    CapsLock: 'Caps Lock',
    Escape: 'Esc',
    Tab: 'Tab',
    Backspace: 'Delete',
    Enter: 'Enter',
  };
  return labels[semanticCode] ?? semanticCode;
}

export function getCodeDisplayLabel(code: string): string {
  const labels: Record<string, string> = {
    ControlLeft: '左 Ctrl',
    ControlRight: '右 Ctrl',
    ShiftLeft: '左 Shift',
    ShiftRight: '右 Shift',
    AltLeft: '左 Alt',
    AltRight: '右 Alt',
    MetaLeft: '左 ⌘',
    MetaRight: '右 ⌘',
    CapsLock: 'Caps Lock',
  };
  return labels[code] ?? code;
}

function specialKeySemantic(key: string, code: string): string | null {
  const right = code.endsWith('Right');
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
    default:
      return null;
  }
}

export function classifyLetterMap(samples: Record<string, string>): string | null {
  const entries = Object.entries(samples).filter(
    ([code, ch]) => code.startsWith('Key') && ch.length === 1 && /[a-z]/.test(ch),
  );
  if (entries.length < 3) return null;

  const score = (map: Record<string, string>) =>
    entries.reduce((sum, [code, ch]) => sum + (map[code] === ch ? 1 : 0), 0) / entries.length;

  const qwertyScore = score(QWERTY_LETTERS);
  if (qwertyScore >= 0.8) return 'QWERTY';
  const dvorakScore = score(DVORAK_MAP);
  const colemakScore = score(COLEMAK_MAP);

  if (entries.length < 4) return null;
  if (dvorakScore >= 0.65 && dvorakScore >= colemakScore) return 'Dvorak';
  if (colemakScore >= 0.65 && colemakScore >= dvorakScore) return 'Colemak';
  if (entries.length >= 5) return '自定义字符布局';
  return null;
}

export function learnFromKeyEvent(
  current: MappingProfile,
  event: { code: string; key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean },
): LearnResult {
  if (current.preset !== 'auto') {
    return { profile: current, changed: false };
  }
  if (!event.code || event.key === 'Unidentified' || event.key === 'Dead' || event.key === 'Process') {
    return { profile: current, changed: false };
  }

  if (MODIFIER_SPECIAL_CODES.has(event.code)) {
    const semantic = specialKeySemantic(event.key, event.code);
    if (!semantic) return { profile: current, changed: false };
    const expected = event.code;
    const nextLearned = { ...current.learned };
    if (semantic !== expected) {
      nextLearned[event.code] = semantic;
    } else {
      delete nextLearned[event.code];
    }
    const changed = nextLearned[event.code] !== current.learned[event.code];
    return {
      profile: changed ? { ...current, learned: nextLearned } : current,
      changed,
      detectedRemap: changed && semantic !== expected ? { from: event.code, to: semantic } : undefined,
    };
  }

  if (
    event.key.length === 1 &&
    /^[a-zA-Z]$/.test(event.key) &&
    event.code.startsWith('Key') &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    const lower = event.key.toLowerCase();
    if (current.samples[event.code] === lower) return { profile: current, changed: false };
    const samples = { ...current.samples, [event.code]: lower };
    const layoutName = classifyLetterMap(samples) ?? current.layoutName;
    return {
      profile: { ...current, samples, layoutName },
      changed: true,
    };
  }

  return { profile: current, changed: false };
}

export async function fetchBrowserLayoutMap(): Promise<Record<string, string> | null> {
  if (typeof navigator === 'undefined') return null;
  const keyboard = (
    navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }
  ).keyboard;
  if (!keyboard?.getLayoutMap) return null;
  try {
    const map = await keyboard.getLayoutMap();
    const result: Record<string, string> = {};
    for (const [code, value] of map.entries()) {
      if (code.startsWith('Key') && value) result[code] = value.toLowerCase();
    }
    return result;
  } catch {
    return null;
  }
}

export function mergeBrowserLayout(
  profile: MappingProfile,
  layoutMap: Record<string, string> | null,
): MappingProfile {
  if (!layoutMap || Object.keys(layoutMap).length === 0) return profile;
  const classified = classifyLetterMap(layoutMap);
  return { ...profile, layoutMap, layoutName: classified ?? profile.layoutName };
}

export function getCharMapForHints(profile: MappingProfile): Record<string, string> {
  return { ...profile.layoutMap, ...profile.samples };
}
