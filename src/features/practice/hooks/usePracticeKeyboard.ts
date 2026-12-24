import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import {
  fetchBrowserLayoutMap,
  getEffectiveOverrides,
  learnFromKeyEvent,
  mergeBrowserLayout,
} from '../../keyboard/model/mapping';
import { resolvePressedHighlight } from '../../keyboard/model/keyboard';
import { isTopRightMismatch } from '../../keyboard/model/dip';
import { soundPlayer } from '../../keyboard/model/sound';
import {
  cancelDipCalibration,
  clearHighlights,
  dipAtom,
  dipCalibrationAtom,
  dipMismatchAtom,
  lastErrorKeyAtom,
  mappingProfileAtom,
  pressHighlight,
  releaseHighlight,
  submitDipSample,
} from '../../keyboard/model/keyboardStore';
import { appStore, activeModalAtom, settingsAtom } from '../../../app/store';
import { restartPractice, startNextPractice } from '../../../app/actions';
import { nowAtom, practiceBackspace, sessionAtom, typeCharacter } from '../model/practiceStore';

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
      const changed =
        merged.layoutName !== current.layoutName ||
        Object.keys(merged.layoutMap).length !== Object.keys(current.layoutMap).length;
      if (changed) appStore.set(mappingProfileAtom, merged);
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
      if (learned.changed) appStore.set(mappingProfileAtom, profile);

      const overrides = getEffectiveOverrides(profile);
      const resolution = resolvePressedHighlight(event, overrides);
      const displayKey = event.key === ' ' ? 'Space' : event.key;
      pressHighlight(appStore, event.code || event.key, resolution, displayKey);

      const calibration = appStore.get(dipCalibrationAtom);
      if (calibration) {
        handleCalibrationKey(event);
        return;
      }

      const soundOn = appStore.get(settingsAtom).sound;
      if (soundOn && !event.repeat) {
        const kind = soundKindFor(event.code, event.key, resolution.fnActive);
        soundPlayer.down(kind);
      }

      if (isTopRightMismatch(appStore.get(dipAtom), event)) {
        appStore.set(dipMismatchAtom, true);
      }

      if (appStore.get(activeModalAtom) !== 'none' || isEditableTarget(event.target)) return;
      if (event.target instanceof HTMLButtonElement && (event.key === 'Enter' || event.key === ' ')) return;

      if (event.key === 'Tab' || event.key === 'Escape') {
        event.preventDefault();
        if (!event.repeat) restartPractice();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;

      if (event.key === 'Backspace') {
        event.preventDefault();
        practiceBackspace();
        return;
      }
      if (event.key === 'Enter') {
        if (appStore.get(sessionAtom).status === 'finished') {
          event.preventDefault();
          startNextPractice();
        }
        return;
      }
      if (event.key.length !== 1) return;

      event.preventDefault();
      const correct = typeCharacter(event.key, Date.now());
      if (!correct) {
        const code = resolution.primaryCodes[0];
        if (!code) return;
        appStore.set(lastErrorKeyAtom, { code, at: Date.now() });
        window.clearTimeout(errorTimer);
        errorTimer = window.setTimeout(() => {
          if (appStore.get(lastErrorKeyAtom)) appStore.set(lastErrorKeyAtom, null);
        }, 280);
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

function handleCalibrationKey(event: KeyboardEvent) {
  const swallowKeys = ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (swallowKeys.includes(event.key)) event.preventDefault();
  if (event.key === 'Escape') {
    if (!event.repeat) cancelDipCalibration();
    return;
  }
  if (event.repeat || event.key === 'Shift') return;
  submitDipSample({ code: event.code, key: event.key });
}

function soundKindFor(code: string, key: string, fnActive: boolean) {
  if (fnActive) return 'mod' as const;
  if (code === 'Space') return 'space' as const;
  return key.length === 1 ? ('alpha' as const) : ('mod' as const);
}
