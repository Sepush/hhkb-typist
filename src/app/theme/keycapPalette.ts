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
  alphaSideText: string;

  modBg: string;
  modHi: string;
  modEdge: string;
  modSide: string;
  modText: string;
  modSubText: string;
  modSubtleText: string;
  modBump: string;
  modSideText: string;

  fnPillBg: string;
  fnPillText: string;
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
  alphaSideText: '#d5d8e0',

  modBg: '#4b4d53',
  modHi: '#555860',
  modEdge: '#42444a',
  modSide: '#27292f',
  modText: '#eceef2',
  modSubText: '#d3d5dc',
  modSubtleText: '#c6c9d1',
  modBump: '#aeb1ba',
  modSideText: '#d5d8e0',

  fnPillBg: '#ffd166',
  fnPillText: '#1b1e25',
  fnMasterRing: '#8cc0ff',
};

export const IVORY_PALETTE: KeycapPalette = {
  caseBgTop: '#e8e6e1',
  caseBgBottom: '#dcdad5',
  caseSideShadow: '#bab8b2',
  caseWell: '#d3d1cc',
  shoulderBg: '#dcdad5',
  logoText: '#6c6d72',
  logoSubText: '#78797e',
  logoTextShadow: '0 1px 0 rgba(255, 255, 255, 0.65)',

  alphaBg: '#efeeea',
  alphaHi: '#f7f6f2',
  alphaEdge: '#e5e4df',
  alphaSide: '#cbc9c4',
  alphaText: '#20232a',
  alphaShiftText: '#20232a',
  alphaSubText: '#20232a',
  alphaSubtleText: '#585c66',
  alphaBump: '#7a7d85',
  alphaSideText: '#20232a',

  modBg: '#c5cad0',
  modHi: '#d0d5db',
  modEdge: '#b5bac1',
  modSide: '#a8aeb7',
  modText: '#20232a',
  modSubText: '#20232a',
  modSubtleText: '#3c414a',
  modBump: '#666c76',
  modSideText: '#20232a',

  fnPillBg: '#16479f',
  fnPillText: '#ffffff',
  fnMasterRing: '#1b56c4',
};

export const SNOW_PALETTE: KeycapPalette = {
  caseBgTop: '#fbfbf9',
  caseBgBottom: '#f0f0ee',
  caseSideShadow: '#d6d6d2',
  caseWell: '#e8e8e5',
  shoulderBg: '#f6f6f4',
  logoText: '#6f7278',
  logoSubText: '#7d8086',
  logoTextShadow: '0 1px 0 rgba(255, 255, 255, 0.9)',

  alphaBg: '#fcfcfb',
  alphaHi: '#ffffff',
  alphaEdge: '#f3f3f1',
  alphaSide: '#dfe1e2',
  alphaText: '#20232a',
  alphaShiftText: '#20232a',
  alphaSubText: '#20232a',
  alphaSubtleText: '#555a64',
  alphaBump: '#747982',
  alphaSideText: '#2c3038',

  modBg: '#fcfcfb',
  modHi: '#ffffff',
  modEdge: '#f3f3f1',
  modSide: '#dfe1e2',
  modText: '#20232a',
  modSubText: '#20232a',
  modSubtleText: '#555a64',
  modBump: '#747982',
  modSideText: '#2c3038',

  fnPillBg: '#16479f',
  fnPillText: '#ffffff',
  fnMasterRing: '#16479f',
};

export const PALETTES = {
  charcoal: CHARCOAL_PALETTE,
  ivory: IVORY_PALETTE,
  snow: SNOW_PALETTE,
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
    '--alpha-side-text': p.alphaSideText,

    '--mod-bg': p.modBg,
    '--mod-hi': p.modHi,
    '--mod-edge': p.modEdge,
    '--mod-side': p.modSide,
    '--mod-text': p.modText,
    '--mod-sub-text': p.modSubText,
    '--mod-subtle-text': p.modSubtleText,
    '--mod-bump': p.modBump,
    '--mod-side-text': p.modSideText,

    '--fn-pill-bg': p.fnPillBg,
    '--fn-pill-text': p.fnPillText,
    '--fn-master-ring': p.fnMasterRing,
  };
  return entries as CSSProperties;
}
