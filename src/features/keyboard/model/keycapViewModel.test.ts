import { describe, expect, it } from 'vitest';
import { buildKeycapView, type KeycapViewInput } from './keycapViewModel';
import { KEY_BY_ID } from './keyboard';

function inputFor(id: string, overrides: Partial<KeycapViewInput> = {}): KeycapViewInput {
  const key = KEY_BY_ID.get(id)!;
  return {
    key,
    legendMode: 'full',
    fnPreview: false,
    isPressed: false,
    isMapped: false,
    isTarget: false,
    isError: false,
    isCalibrationTarget: false,
    isFnMaster: id === 'HHKB_Fn',
    dip: [false, false, false, false, false, false],
    ...overrides,
  };
}

describe('keycapViewModel', () => {
  it('builds main legend variants and hides side labels cleanly in blank mode', () => {
    const letter = buildKeycapView(inputFor('KeyQ'));
    expect(letter.main.mode).toBe('single');

    const num = buildKeycapView(inputFor('Digit1'));
    expect(num.main).toMatchObject({ mode: 'pair', shift: '!', base: '1' });

    const blankSide = buildKeycapView(inputFor('KeyF', { legendMode: 'blank' }));
    expect(blankSide.main.mode).toBe('none');
    expect(blankSide.sideLabels[0].className).toContain('is-hidden');
    expect(blankSide.showBump).toBe(true);
  });

  it('marks active Fn side badge and class names without TSX logic', () => {
    const pressedTarget = buildKeycapView(inputFor('KeyW', { isPressed: true, isTarget: true }));
    expect(pressedTarget.buttonClassName).toContain('is-pressed');
    expect(pressedTarget.buttonClassName).not.toContain('is-target');

    const fnPreviewBs = buildKeycapView(inputFor('Backspace', { fnPreview: true }));
    expect(fnPreviewBs.sideLabels[0].className).toContain('is-pill');
    expect(fnPreviewBs.sideLabels[1].className).not.toContain('is-pill');

    const bsMode = buildKeycapView(
      inputFor('Backspace', { fnPreview: true, dip: [false, false, true, false, false, false] }),
    );
    expect(bsMode.sideLabels[1].className).toContain('is-pill');
  });
});
