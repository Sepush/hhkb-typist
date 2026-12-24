import { activeModalAtom, appStore } from './store';
import {
  activeHighlightAtom,
  dipCalibrationAtom,
  dipAtom,
  getOverrides,
  lastErrorKeyAtom,
  pressHighlight,
  releaseHighlight,
} from '../features/keyboard/model/keyboardStore';
import { resolvePressedHighlight, type KeySpec } from '../features/keyboard/model/keyboard';
import { getLeftSlotRoles, getTopRightAction } from '../features/keyboard/model/dip';
import {
  nextLesson,
  practiceBackspace,
  restartSession,
  typeCharacter,
} from '../features/practice/model/practiceStore';

type Store = typeof appStore;

export function restartPractice(store: Store = appStore) {
  restartSession(store);
  store.set(lastErrorKeyAtom, null);
}

export function startNextPractice(store: Store = appStore) {
  nextLesson(store);
  store.set(lastErrorKeyAtom, null);
}

export function triggerVirtualKey(key: KeySpec, store: Store = appStore) {
  const active = store.get(activeHighlightAtom);
  const shiftHeld = active.primaryCodes.includes('ShiftLeft') || active.primaryCodes.includes('ShiftRight');
  const dip = store.get(dipAtom);
  const overrides = getOverrides(store);

  let effectiveKeyLabel = key.legend;
  if (key.id === 'Backspace') {
    effectiveKeyLabel = getTopRightAction(dip) === 'backspace' ? 'Backspace' : 'Delete';
  }
  const leftRoles = getLeftSlotRoles(dip);
  const isLeftFn =
    (key.id === 'AltLeft' && leftRoles.outer === 'fn') || (key.id === 'MetaLeft' && leftRoles.inner === 'fn');
  if (isLeftFn) effectiveKeyLabel = 'Fn';

  const resolution =
    effectiveKeyLabel === 'Fn'
      ? { primaryCodes: [key.code], mappedCodes: [], fnActive: true }
      : resolvePressedHighlight({ code: key.code, key: effectiveKeyLabel }, overrides);

  pressHighlight(store, `virtual-${key.id}`, resolution, key.legend || 'Space');
  window.setTimeout(() => releaseHighlight(store, `virtual-${key.id}`), 180);

  if (store.get(activeModalAtom) !== 'none' || store.get(dipCalibrationAtom)) return;

  if (key.id === 'Backspace') {
    if (getTopRightAction(dip) === 'backspace') practiceBackspace(store);
    return;
  }
  if (key.code === 'Space') {
    typeCharacter(' ', Date.now(), store);
    return;
  }
  if (key.kind === 'alpha') {
    typeCharacter(shiftHeld ? key.legend : key.legend.toLowerCase(), Date.now(), store);
    return;
  }
  if (key.code.startsWith('Digit')) {
    const value = shiftHeld ? (shiftedSymbol(key.legend) ?? key.legend) : key.legend;
    typeCharacter(value, Date.now(), store);
    return;
  }
  if (key.legend.length === 1 && /[`\-=[\]\\;',./]/.test(key.legend)) {
    typeCharacter(key.legend, Date.now(), store);
  }
}

function shiftedSymbol(base: string): string | undefined {
  const table: Record<string, string> = {
    '1': '!',
    '2': '@',
    '3': '#',
    '4': '$',
    '5': '%',
    '6': '^',
    '7': '&',
    '8': '*',
    '9': '(',
    '0': ')',
  };
  return table[base];
}
