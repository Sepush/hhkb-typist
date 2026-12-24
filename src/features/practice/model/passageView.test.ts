import { describe, expect, it } from 'vitest';
import { buildPassageWords, computeCaretPosition, formatClockSeconds, formatPercent } from './passageView';

describe('passageView pure view models', () => {
  it('marks pending, correct, wrong and current characters without logic in JSX', () => {
    const words = buildPassageWords('ab cd', ['a', 'x'], false);
    const flat = words.flatMap(w => w.chars);
    expect(words).toHaveLength(2);
    expect(flat.map(c => c.className)).toEqual([
      'prompt-char is-correct',
      'prompt-char is-wrong',
      'prompt-char is-current',
      'prompt-char is-pending',
      'prompt-char is-pending',
    ]);
    expect(flat[2].currentAttr).toBe('true');
  });

  it('clears current marker when finished and formats metrics', () => {
    const flat = buildPassageWords('ab', ['a', 'b'], true).flatMap(w => w.chars);
    expect(flat.every(c => c.currentAttr === undefined)).toBe(true);
    expect(formatClockSeconds(0)).toBe('0s');
    expect(formatClockSeconds(7500)).toBe('7s');
    expect(formatPercent(97.9)).toBe('98%');
  });
});

describe('computeCaretPosition', () => {
  it('centers caret on cap height relative to baseline and container', () => {
    const pos = computeCaretPosition({ left: 120, baselineY: 232 }, { left: 50, top: 40 }, 17.5);
    const expectedMargin = Math.max(2, Math.round(17.5 * 0.14 * 100) / 100);
    expect(pos.x).toBe(70);
    expect(pos.height).toBeCloseTo(17.5 + expectedMargin * 2, 2);
    expect(pos.y + pos.height / 2).toBeCloseTo(232 - 17.5 / 2 - 40, 2);
  });
});
