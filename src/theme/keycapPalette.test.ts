import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../lib/contrast';
import { PALETTES, type KeycapPalette } from './keycapPalette';

describe('keycap visibility standards (Apple HIG / WCAG AA)', () => {
  for (const [name, p] of Object.entries(PALETTES)) {
    it(`${name}: primary and secondary printed legends meet WCAG AA (>=4.5:1)`, () => {
      expect(contrastRatio(p.alphaText, p.alphaBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.alphaShiftText, p.alphaBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.alphaSubText, p.alphaBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.modText, p.modBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.modSubText, p.modBg)).toBeGreaterThanOrEqual(4.5);
    });

    it(`${name}: subtle legends also meet 4.5:1 and home bumps meet 3:1 non-text contrast`, () => {
      expect(contrastRatio(p.alphaSubtleText, p.alphaBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.modSubtleText, p.modBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.alphaBump, p.alphaBg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.modBump, p.modBg)).toBeGreaterThanOrEqual(3);
    });

    it(`${name}: Fn preview uses solid non-dimmed surfaces with >=7:1 text contrast`, () => {
      expect(contrastRatio(p.fnText, p.fnActiveBg)).toBeGreaterThanOrEqual(7);
      const bars = [p.fnBarArrow, p.fnBarNavigation, p.fnBarFunction, p.fnBarMedia, p.fnBarOther];
      for (const bar of bars) {
        expect(contrastRatio(bar, p.fnActiveBg)).toBeGreaterThanOrEqual(3);
      }
      expect(contrastRatio(p.fnActiveBg, p.fnInactiveBg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.fnMasterRing, p.fnActiveBg)).toBeGreaterThanOrEqual(3);
    });
  }

  it('keeps uniform dark keycaps on Charcoal and white-alpha/gray-mod on Ivory', () => {
    const uniform: KeycapPalette = PALETTES.charcoal;
    expect(uniform.alphaBg).toBe(uniform.modBg);
    expect(PALETTES.ivory.alphaBg).not.toBe(PALETTES.ivory.modBg);
  });
});
