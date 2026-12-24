import { describe, expect, it } from 'vitest';
import { HHKB_KEYS, HHKB_ROWS, getTargetPhysicalCodes, resolvePressedHighlight } from './keyboard';

describe('HHKB physical layout and highlights', () => {
  it('has exactly 60 keys across 5 rows of 15u and authentic bottom row geometry', () => {
    expect(HHKB_KEYS).toHaveLength(60);
    for (const row of HHKB_ROWS) {
      const sum = row.reduce((acc, item) => acc + item.w, 0);
      expect(sum).toBeCloseTo(15);
    }
    const space = HHKB_KEYS.find(k => k.code === 'Space');
    expect(space?.w).toBe(6);
    const lastRow = HHKB_ROWS[4];
    const first = lastRow[0];
    const last = lastRow.at(-1);
    expect(first && 'block' in first && first.block).toBe('shoulder');
    expect(last && 'block' in last && last.block).toBe('logo');
    expect(first?.w).toBe(1.5);
    expect(last?.w).toBe(2.5);
  });

  it('marks only F and J as tactile home keys', () => {
    const homes = HHKB_KEYS.filter(k => k.homeBump).map(k => k.code);
    expect(homes.sort()).toEqual(['KeyF', 'KeyJ']);
  });

  it('describes HHKB Fn layer arrows and function keys with structured metadata', () => {
    const byCode = Object.fromEntries(HHKB_KEYS.map(k => [k.code, k]));
    expect(byCode.BracketLeft.fn?.label).toBe('↑');
    expect(byCode.Semicolon.fn?.label).toBe('←');
    expect(byCode.Quote.fn?.label).toBe('→');
    expect(byCode.Slash.fn?.label).toBe('↓');
    expect(byCode.BracketLeft.fn?.group).toBe('arrow');
    expect(byCode.Digit1.fn?.label).toBe('F1');
    expect(byCode.Equal.fn?.label).toBe('F12');
  });

  it('highlights physical codes and effective remapped targets', () => {
    const normal = resolvePressedHighlight({ code: 'KeyF', key: 'f' });
    expect(normal.primaryCodes).toEqual(['KeyF']);
    expect(normal.mappedCodes).toEqual([]);

    const remapped = resolvePressedHighlight({ code: 'AltLeft', key: 'Meta' });
    expect(remapped.primaryCodes).toEqual(['AltLeft']);
    expect(remapped.mappedCodes).toEqual(['MetaLeft']);

    const arrow = resolvePressedHighlight({ code: 'ArrowLeft', key: 'ArrowLeft' });
    expect(arrow.primaryCodes).toEqual(['Semicolon']);
    expect(arrow.fnActive).toBe(true);

    const f5 = resolvePressedHighlight({ code: 'F5', key: 'F5' });
    expect(f5.primaryCodes).toEqual(['Digit5']);
    expect(f5.fnActive).toBe(true);
  });

  it('resolves target characters to physical keys with Shift and layout overrides', () => {
    expect(getTargetPhysicalCodes('A')).toEqual(['KeyA', 'ShiftLeft']);
    expect(getTargetPhysicalCodes('?')).toEqual(['Slash', 'ShiftLeft']);
    expect(getTargetPhysicalCodes('{')).toEqual(['BracketLeft', 'ShiftLeft']);
    expect(getTargetPhysicalCodes(' ')).toEqual(['Space']);
    expect(getTargetPhysicalCodes('g', { KeyY: 'g' })).toEqual(['KeyY']);
    expect(getTargetPhysicalCodes('A', {}, { KeyQ: 'ShiftLeft' })).toEqual(['KeyA', 'KeyQ']);
  });
});
