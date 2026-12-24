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
  it('converts viewport rect into container-relative position centered vertically', () => {
    const pos = computeCaretPosition({ left: 120, top: 80, height: 40 }, { left: 50, top: 40 }, 24);
    expect(pos).toEqual({ x: 70, y: 48 });
  });
});
