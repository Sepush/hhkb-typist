import { describe, expect, it } from 'vitest';
import { contrastRatio, relativeLuminance } from '../../features/keyboard/model/contrast';
import { PALETTES } from './keycapPalette';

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

    it(`${name}: highlighted Fn sub-legend pills meet WCAG AA text and 3:1 boundary contrast`, () => {
      expect(contrastRatio(p.fnPillText, p.fnPillBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.fnPillBg, p.alphaBg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.fnPillBg, p.modBg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.fnMasterRing, p.alphaBg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.fnMasterRing, p.modBg)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.alphaSideText, p.alphaSide)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.modSideText, p.modSide)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.fnPillBg, p.alphaSide)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.fnPillBg, p.modSide)).toBeGreaterThanOrEqual(3);
    });
  }

  it('pressed and error solid surfaces keep white text at WCAG AA contrast', () => {
    expect(contrastRatio('#ffffff', '#cc4a2a')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#ffffff', '#c92f3e')).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps authentic colorway materials: uniform Charcoal, two-tone Ivory with light plate, all-white Snow with light plate', () => {
    expect(PALETTES.charcoal.alphaBg).toBe(PALETTES.charcoal.modBg);
    expect(PALETTES.ivory.alphaBg).not.toBe(PALETTES.ivory.modBg);
    expect(PALETTES.snow.alphaBg).toBe(PALETTES.snow.modBg);
    expect(PALETTES.snow.modBg).toBe('#fcfcfb');
    expect(relativeLuminance(PALETTES.charcoal.caseWell)).toBeLessThan(0.05);
    expect(relativeLuminance(PALETTES.ivory.caseWell)).toBeGreaterThan(0.55);
    expect(relativeLuminance(PALETTES.snow.caseWell)).toBeGreaterThan(0.7);
  });
});
