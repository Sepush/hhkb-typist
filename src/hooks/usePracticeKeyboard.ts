import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import {
  fetchBrowserLayoutMap,
  getEffectiveOverrides,
  learnFromKeyEvent,
  mergeBrowserLayout,
} from '../lib/mapping';
import { resolvePressedHighlight, type KeySpec } from '../lib/keyboard';
import { getLeftSlotRoles, getTopRightAction, isTopRightMismatch } from '../lib/dip';
import { soundPlayer } from '../lib/sound';
import {
  activeHighlightAtom,
  activeModalAtom,
  appStore,
  cancelDipCalibration,
  clearHighlights,
  dipAtom,
  dipMismatchAtom,
  dipCalibrationAtom,
  getOverrides,
  lastErrorKeyAtom,
  mappingProfileAtom,
  nextLesson,
  nowAtom,
  practiceBackspace,
  pressHighlight,
  releaseHighlight,
  restartSession,
  sessionAtom,
  settingsAtom,
  submitDipSample,
  typeCharacter,
} from '../state/store';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

export function usePracticeKeyboard() {
  const status = useAtomValue(sessionAtom).status;

  useEffect(() => {
    void fetchBrowserLayoutMap().then(layoutMap => {
      if (!layoutMap) return;
      const current = appStore.get(mappingProfileAtom);
      const merged = mergeBrowserLayout(current, layoutMap);
      if (
        merged.layoutName !== current.layoutName ||
        Object.keys(merged.layoutMap).length !== Object.keys(current.layoutMap).length
      ) {
        appStore.set(mappingProfileAtom, merged);
      }
    });
  }, []);

  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => appStore.set(nowAtom, Date.now()), 200);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => {
    let errorTimer: number | undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;

      const currentProfile = appStore.get(mappingProfileAtom);
      const learned = learnFromKeyEvent(currentProfile, event);
      const profile = learned.changed ? learned.profile : currentProfile;
      if (learned.changed) {
        appStore.set(mappingProfileAtom, profile);
      }

      const overrides = getEffectiveOverrides(profile);
      const resolution = resolvePressedHighlight(event, overrides);
      const displayKey = event.key === ' ' ? 'Space' : event.key;
      pressHighlight(appStore, event.code || event.key, resolution, displayKey, { repeat: event.repeat });

      const calibration = appStore.get(dipCalibrationAtom);
      if (calibration) {
        if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
        }
        if (event.key === 'Escape') {
          if (!event.repeat) cancelDipCalibration();
          return;
        }
        if (event.repeat || event.key === 'Shift') return;
        submitDipSample({ code: event.code, key: event.key });
        return;
      }

      if (appStore.get(settingsAtom).sound && !event.repeat) {
        const kind = resolution.fnActive
          ? 'mod'
          : event.code === 'Space'
            ? 'space'
            : event.key.length === 1
              ? 'alpha'
              : 'mod';
        soundPlayer.down(kind);
      }

      if (isTopRightMismatch(appStore.get(dipAtom), event)) {
        appStore.set(dipMismatchAtom, true);
      }

      if (appStore.get(activeModalAtom) !== 'none' || isEditableTarget(event.target)) {
        return;
      }

      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'BUTTON' && (event.key === 'Enter' || event.key === ' ')) {
        return;
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        if (!event.repeat) restartSession();
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!event.repeat) restartSession();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
        return;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        practiceBackspace();
        return;
      }
      if (event.key === 'Enter') {
        const session = appStore.get(sessionAtom);
        if (session.status === 'finished') {
          event.preventDefault();
          nextLesson();
        }
        return;
      }
      if (event.key.length === 1) {
        event.preventDefault();
        const correct = typeCharacter(event.key, Date.now());
        if (!correct) {
          const code = resolution.primaryCodes[0];
          if (code) {
            appStore.set(lastErrorKeyAtom, { code, at: Date.now() });
            window.clearTimeout(errorTimer);
            errorTimer = window.setTimeout(() => {
              const current = appStore.get(lastErrorKeyAtom);
              if (current) appStore.set(lastErrorKeyAtom, null);
            }, 280);
          }
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      releaseHighlight(appStore, event.code);
      if (appStore.get(settingsAtom).sound && appStore.get(activeModalAtom) === 'none') {
        soundPlayer.up();
      }
    };

    const onBlur = () => clearHighlights();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.clearTimeout(errorTimer);
    };
  }, []);
}

export function triggerVirtualKey(key: KeySpec) {
  const code = key.code;
  const active = appStore.get(activeHighlightAtom);
  const shiftHeld = active.primaryCodes.includes('ShiftLeft') || active.primaryCodes.includes('ShiftRight');
  const dip = appStore.get(dipAtom);
  const overrides = getOverrides();

  let effectiveKeyLabel = key.legend;
  if (key.id === 'Backspace') {
    effectiveKeyLabel = getTopRightAction(dip) === 'backspace' ? 'Backspace' : 'Delete';
  }
  if (key.id === 'AltLeft') {
    const role = getLeftSlotRoles(dip).outer;
    effectiveKeyLabel = role === 'fn' ? 'Fn' : role === 'alt' ? 'Alt' : 'Meta';
  }
  if (key.id === 'MetaLeft') {
    const role = getLeftSlotRoles(dip).inner;
    effectiveKeyLabel = role === 'fn' ? 'Fn' : role === 'alt' ? 'Alt' : 'Meta';
  }

  const resolution = resolvePressedHighlight({ code, key: effectiveKeyLabel }, overrides);
  const leftFnActive =
    (getLeftSlotRoles(dip).outer === 'fn' && key.id === 'AltLeft') ||
    (getLeftSlotRoles(dip).inner === 'fn' && key.id === 'MetaLeft');
  const finalResolution =
    leftFnActive || effectiveKeyLabel === 'Fn'
      ? { primaryCodes: [key.code === 'HHKB_Fn' ? 'HHKB_Fn' : key.code], mappedCodes: [], fnActive: true }
      : resolution;

  pressHighlight(appStore, `virtual-${key.id}`, finalResolution, key.legend || 'Space');
  window.setTimeout(() => releaseHighlight(appStore, `virtual-${key.id}`), 180);

  if (appStore.get(activeModalAtom) !== 'none' || appStore.get(dipCalibrationAtom)) return;

  if (key.id === 'Backspace') {
    if (effectiveKeyLabel === 'Backspace') practiceBackspace();
    return;
  }
  if (key.code === 'Space') {
    typeCharacter(' ', Date.now());
    return;
  }
  if (key.kind === 'alpha') {
    typeCharacter(shiftHeld ? key.legend : key.legend.toLowerCase(), Date.now());
    return;
  }
  if (key.code.startsWith('Digit')) {
    const digit = key.legend;
    typeCharacter(shiftHeld ? (shiftedSymbol(digit) ?? digit) : digit, Date.now());
    return;
  }
  if (key.legend.length === 1 && /[`\-=[\]\\;',./]/.test(key.legend)) {
    typeCharacter(key.legend, Date.now());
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
