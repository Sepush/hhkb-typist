import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import {
  getEffectiveOverrides,
  fetchBrowserLayoutMap,
  learnFromKeyEvent,
  mergeBrowserLayout,
} from '../lib/mapping';
import { resolvePressedHighlight, type KeySpec } from '../lib/keyboard';
import { soundPlayer } from '../lib/sound';
import {
  activeModalAtom,
  activeHighlightAtom,
  appStore,
  clearHighlights,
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

      if (appStore.get(activeModalAtom) !== 'none' || isEditableTarget(event.target)) {
        return;
      }

      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'BUTTON' && (event.key === 'Enter' || event.key === ' ')) {
        return;
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        if (!event.repeat) restartSession(appStore);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!event.repeat) restartSession(appStore);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
        return;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        practiceBackspace(appStore);
        return;
      }
      if (event.key === 'Enter') {
        const session = appStore.get(sessionAtom);
        if (session.status === 'finished') {
          event.preventDefault();
          nextLesson(appStore);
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

    const onBlur = () => clearHighlights(appStore);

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
  const overrides = getOverrides(appStore);
  const resolution = resolvePressedHighlight({ code, key: key.legend }, overrides);
  pressHighlight(appStore, `virtual-${key.id}`, resolution, key.legend || 'Space');
  window.setTimeout(() => releaseHighlight(appStore, `virtual-${key.id}`), 160);

  if (appStore.get(activeModalAtom) !== 'none') return;

  if (key.code === 'Backspace') {
    practiceBackspace(appStore);
    return;
  }
  if (key.code === 'Space') {
    typeCharacter(' ', Date.now());
    return;
  }
  if (key.kind === 'alpha') {
    const letter = shiftHeld ? key.legend : key.legend.toLowerCase();
    typeCharacter(letter, Date.now());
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

export { getOverrides };
