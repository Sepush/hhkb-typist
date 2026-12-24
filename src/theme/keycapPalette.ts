import type { CSSProperties } from 'react';

export interface KeycapPalette {
  caseBgTop: string;
  caseBgBottom: string;
  caseSideShadow: string;
  caseWell: string;
  shoulderBg: string;
  logoText: string;
  logoSubText: string;
  logoTextShadow: string;

  alphaBg: string;
  alphaHi: string;
  alphaEdge: string;
  alphaSide: string;
  alphaText: string;
  alphaShiftText: string;
  alphaSubText: string;
  alphaSubtleText: string;
  alphaBump: string;

  modBg: string;
  modHi: string;
  modEdge: string;
  modSide: string;
  modText: string;
  modSubText: string;
  modSubtleText: string;
  modBump: string;

  fnActiveBg: string;
  fnActiveSide: string;
  fnText: string;
  fnInactiveBg: string;
  fnInactiveSide: string;
  fnBarArrow: string;
  fnBarNavigation: string;
  fnBarFunction: string;
  fnBarMedia: string;
  fnBarOther: string;
  fnMasterRing: string;
}

export const CHARCOAL_PALETTE: KeycapPalette = {
  caseBgTop: '#3a3d43',
  caseBgBottom: '#303238',
  caseSideShadow: '#202227',
  caseWell: '#1c1e22',
  shoulderBg: '#35383e',
  logoText: '#202227',
  logoSubText: '#23252a',
  logoTextShadow: '0 1px 0 rgba(255, 255, 255, 0.1)',

  alphaBg: '#4b4d53',
  alphaHi: '#555860',
  alphaEdge: '#42444a',
  alphaSide: '#27292f',
  alphaText: '#eceef2',
  alphaShiftText: '#d3d5dc',
  alphaSubText: '#d3d5dc',
  alphaSubtleText: '#c6c9d1',
  alphaBump: '#aeb1ba',

  modBg: '#4b4d53',
  modHi: '#555860',
  modEdge: '#42444a',
  modSide: '#27292f',
  modText: '#eceef2',
  modSubText: '#d3d5dc',
  modSubtleText: '#c6c9d1',
  modBump: '#aeb1ba',

  fnActiveBg: '#f6f5f1',
  fnActiveSide: '#b8b5ad',
  fnText: '#1b1e25',
  fnInactiveBg: '#7e7d79',
  fnInactiveSide: '#5c5b58',
  fnBarArrow: '#c9411f',
  fnBarNavigation: '#1f5fd0',
  fnBarFunction: '#343b48',
  fnBarMedia: '#8f5a00',
  fnBarOther: '#5b4b8a',
  fnMasterRing: '#c9411f',
};

export const IVORY_PALETTE: KeycapPalette = {
  caseBgTop: '#e3e1dc',
  caseBgBottom: '#d6d4cf',
  caseSideShadow: '#b3b1ac',
  caseWell: '#23252a',
  shoulderBg: '#d2d0cb',
  logoText: '#6c6d72',
  logoSubText: '#78797e',
  logoTextShadow: '0 1px 0 rgba(255, 255, 255, 0.65)',

  alphaBg: '#efeeea',
  alphaHi: '#f7f6f2',
  alphaEdge: '#e5e4df',
  alphaSide: '#c2c1bc',
  alphaText: '#20232a',
  alphaShiftText: '#20232a',
  alphaSubText: '#20232a',
  alphaSubtleText: '#585c66',
  alphaBump: '#7a7d85',

  modBg: '#c5cad0',
  modHi: '#d0d5db',
  modEdge: '#b5bac1',
  modSide: '#9ca2ab',
  modText: '#20232a',
  modSubText: '#20232a',
  modSubtleText: '#3c414a',
  modBump: '#666c76',

  fnActiveBg: '#f6f5f1',
  fnActiveSide: '#b8b5ad',
  fnText: '#1b1e25',
  fnInactiveBg: '#8f8e89',
  fnInactiveSide: '#6f6e6a',
  fnBarArrow: '#c9411f',
  fnBarNavigation: '#1f5fd0',
  fnBarFunction: '#343b48',
  fnBarMedia: '#8f5a00',
  fnBarOther: '#5b4b8a',
  fnMasterRing: '#c9411f',
};

export const PALETTES = {
  charcoal: CHARCOAL_PALETTE,
  ivory: IVORY_PALETTE,
} as const;

export function paletteToCssVars(p: KeycapPalette): CSSProperties {
  const entries: Record<string, string> = {
    '--case-bg-top': p.caseBgTop,
    '--case-bg-bottom': p.caseBgBottom,
    '--case-side-shadow': p.caseSideShadow,
    '--case-well': p.caseWell,
    '--shoulder-bg': p.shoulderBg,
    '--logo-text': p.logoText,
    '--logo-sub-text': p.logoSubText,
    '--logo-text-shadow': p.logoTextShadow,

    '--alpha-bg': p.alphaBg,
    '--alpha-hi': p.alphaHi,
    '--alpha-edge': p.alphaEdge,
    '--alpha-side': p.alphaSide,
    '--alpha-text': p.alphaText,
    '--alpha-shift-text': p.alphaShiftText,
    '--alpha-sub-text': p.alphaSubText,
    '--alpha-subtle-text': p.alphaSubtleText,
    '--alpha-bump': p.alphaBump,

    '--mod-bg': p.modBg,
    '--mod-hi': p.modHi,
    '--mod-edge': p.modEdge,
    '--mod-side': p.modSide,
    '--mod-text': p.modText,
    '--mod-sub-text': p.modSubText,
    '--mod-subtle-text': p.modSubtleText,
    '--mod-bump': p.modBump,

    '--fn-active-bg': p.fnActiveBg,
    '--fn-active-side': p.fnActiveSide,
    '--fn-text': p.fnText,
    '--fn-inactive-bg': p.fnInactiveBg,
    '--fn-inactive-side': p.fnInactiveSide,
    '--fn-bar-arrow': p.fnBarArrow,
    '--fn-bar-nav': p.fnBarNavigation,
    '--fn-bar-fn': p.fnBarFunction,
    '--fn-bar-media': p.fnBarMedia,
    '--fn-bar-other': p.fnBarOther,
    '--fn-master-ring': p.fnMasterRing,
  };
  return entries as CSSProperties;
}
