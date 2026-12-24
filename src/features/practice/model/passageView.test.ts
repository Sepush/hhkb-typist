import { describe, expect, it } from 'vitest';
import { buildPassageWords, computeAnchorOffset, formatClockSeconds, formatPercent } from './passageView';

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

describe('computeAnchorOffset and caret slot flags', () => {
  it('marks only the character at the cursor with the caret slot and maps its DOM position', () => {
    const flat = buildPassageWords('ab', [], false).flatMap(w => w.chars);
    expect(flat.map(c => c.showCaretSlot)).toEqual([true, false]);

    const after = buildPassageWords('ab', ['a'], false).flatMap(w => w.chars);
    expect(after.map(c => c.showCaretSlot)).toEqual([false, true]);

    expect(computeAnchorOffset({ left: 120, top: 208 }, { left: 50, top: 200 })).toEqual({ x: 70, y: 8 });
  });
});
