import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DIP,
  getDipMode,
  getEffectivePrintedLegend,
  getLeftSlotRoles,
  getTopRightAction,
  inferDipFromCalibration,
  isTopRightMismatch,
  normalizeDip,
  setDipMode,
} from './dip';

describe('HHKB DIP switches', () => {
  it('maps SW1 and SW2 combinations to HHK, Win, Mac modes', () => {
    expect(getDipMode(DEFAULT_DIP)).toBe('hhk');
    expect(getDipMode([true, false, false, false, false, false])).toBe('win');
    expect(getDipMode([false, true, false, false, false, false])).toBe('mac');
    expect(getDipMode([true, true, false, false, false, false])).toBe('invalid');
  });

  it('computes top-right Backspace vs Delete with Mac override', () => {
    expect(getTopRightAction(DEFAULT_DIP)).toBe('delete');
    expect(getTopRightAction([false, false, true, false, false, false])).toBe('backspace');
    expect(getTopRightAction(setDipMode(DEFAULT_DIP, 'mac'))).toBe('backspace');
  });

  it('models SW4 left-Fn and SW5 Alt/Diamond swap roles', () => {
    expect(getLeftSlotRoles(DEFAULT_DIP)).toEqual({ outer: 'alt', inner: 'meta' });
    expect(getLeftSlotRoles([false, false, false, true, false, false])).toEqual({
      outer: 'alt',
      inner: 'fn',
    });
    expect(getLeftSlotRoles([false, false, false, false, true, false])).toEqual({
      outer: 'meta',
      inner: 'alt',
    });
    expect(getLeftSlotRoles([false, false, false, true, true, false])).toEqual({ outer: 'fn', inner: 'alt' });
  });

  it('keeps left and right diamond legends consistent with mode', () => {
    expect(getEffectivePrintedLegend('MetaRight', '◇', '⌘', DEFAULT_DIP).legend).toBe('◇');
    expect(getEffectivePrintedLegend('MetaRight', '◇', '⌘', setDipMode(DEFAULT_DIP, 'mac')).sub).toBe('⌘');
    expect(getEffectivePrintedLegend('MetaRight', '◇', '⌘', setDipMode(DEFAULT_DIP, 'win')).legend).toBe(
      'Win',
    );
  });

  it('changes printed keycap legends with DIP switches', () => {
    expect(getEffectivePrintedLegend('MetaLeft', '◇', '⌘', DEFAULT_DIP).legend).toBe('◇');
    expect(
      getEffectivePrintedLegend('MetaLeft', '◇', undefined, [false, false, false, true, false, false]).legend,
    ).toBe('Fn');
    expect(
      getEffectivePrintedLegend('Backspace', 'Backspace', undefined, setDipMode(DEFAULT_DIP, 'mac')).legend,
    ).toBe('Backspace');
    expect(getEffectivePrintedLegend('Backspace', 'Backspace', undefined, DEFAULT_DIP).legend).toBe('Delete');
  });

  it('infers DIP switches from three physical-key calibration observations', () => {
    const inferred = inferDipFromCalibration(
      DEFAULT_DIP,
      [
        { code: 'MetaLeft', key: 'Meta' },
        { code: 'AltLeft', key: 'Alt' },
        { code: 'Backspace', key: 'Backspace' },
      ],
      'linux',
    );
    expect(inferred[4]).toBe(true); // SW5 ON
    expect(inferred[2]).toBe(true); // SW3 ON on Linux with Backspace

    const mac = inferDipFromCalibration(
      DEFAULT_DIP,
      [
        { code: 'AltLeft', key: 'Alt' },
        { code: 'MetaLeft', key: 'Meta' },
        { code: 'Backspace', key: 'Backspace' },
      ],
      'mac',
    );
    expect(getDipMode(mac)).toBe('mac');

    const leftFn = inferDipFromCalibration(
      DEFAULT_DIP,
      [{ code: 'AltLeft', key: 'Alt' }, null, { code: 'Delete', key: 'Delete' }],
      'windows',
    );
    expect(leftFn[3]).toBe(true); // SW4 ON
    expect(leftFn[2]).toBe(false);
  });

  it('detects mismatch hints and normalizes stored arrays safely', () => {
    expect(isTopRightMismatch(DEFAULT_DIP, { code: 'Backspace', key: 'Backspace' })).toBe(true);
    expect(isTopRightMismatch(DEFAULT_DIP, { code: 'Delete', key: 'Delete' })).toBe(false);
    expect(normalizeDip([1, 0, 1])).toHaveLength(6);
  });
});
