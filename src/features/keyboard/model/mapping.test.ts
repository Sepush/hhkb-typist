import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAPPING_PROFILE,
  classifyLetterMap,
  getCharMapForHints,
  getEffectiveOverrides,
  learnFromKeyEvent,
} from './mapping';

describe('layout mapping auto-detection', () => {
  it('learns CapsLock remapped to Control and updates when changed back', () => {
    const first = learnFromKeyEvent(DEFAULT_MAPPING_PROFILE, { code: 'CapsLock', key: 'Control' });
    expect(first.changed).toBe(true);
    expect(first.detectedRemap).toEqual({ from: 'CapsLock', to: 'ControlLeft' });
    expect(first.profile.learned.CapsLock).toBe('ControlLeft');

    const repeated = learnFromKeyEvent(first.profile, { code: 'CapsLock', key: 'Control' });
    expect(repeated.changed).toBe(false);
    expect(repeated.profile).toBe(first.profile);

    const restored = learnFromKeyEvent(first.profile, { code: 'CapsLock', key: 'CapsLock' });
    expect(restored.changed).toBe(true);
    expect(restored.profile.learned.CapsLock).toBeUndefined();
  });

  it('detects Option and Command swap', () => {
    let profile = DEFAULT_MAPPING_PROFILE;
    profile = learnFromKeyEvent(profile, { code: 'AltLeft', key: 'Meta' }).profile;
    profile = learnFromKeyEvent(profile, { code: 'MetaLeft', key: 'Alt' }).profile;
    expect(getEffectiveOverrides(profile)).toMatchObject({
      AltLeft: 'MetaLeft',
      MetaLeft: 'AltLeft',
    });
  });

  it('classifies QWERTY, Dvorak, and Colemak letter maps', () => {
    expect(classifyLetterMap({ KeyA: 'a', KeyS: 's', KeyD: 'd' })).toBe('QWERTY');
    expect(
      classifyLetterMap({ KeyQ: "'", KeyW: ',', KeyE: '.', KeyR: 'p', KeyA: 'a', KeyS: 'o', KeyD: 'e' }),
    ).toBe('Dvorak');
    expect(
      classifyLetterMap({ KeyQ: 'q', KeyW: 'w', KeyE: 'f', KeyR: 'p', KeyA: 'a', KeyS: 'r', KeyD: 's' }),
    ).toBe('Colemak');
  });

  it('records letter samples without modifiers and prefers manual presets over learned state', () => {
    const learned = learnFromKeyEvent(DEFAULT_MAPPING_PROFILE, {
      code: 'KeyY',
      key: 'y',
      ctrlKey: true,
    });
    expect(learned.changed).toBe(false);

    const typed = learnFromKeyEvent(DEFAULT_MAPPING_PROFILE, { code: 'KeyR', key: 'p' });
    expect(getCharMapForHints(typed.profile).KeyR).toBe('p');

    const manual = { ...typed.profile, preset: 'swap-caps-ctrl' as const, learned: { AltLeft: 'MetaLeft' } };
    expect(getEffectiveOverrides(manual)).toEqual({
      CapsLock: 'ControlLeft',
      ControlLeft: 'CapsLock',
    });
  });
});
