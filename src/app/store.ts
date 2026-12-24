import { atom, createStore } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

export const appStore = createStore();

export type ModalKind = 'none' | 'custom' | 'mapping' | 'settings';
export type LegendMode = 'blank' | 'subtle' | 'full';
export type Colorway = 'charcoal' | 'ivory' | 'snow';

export interface PracticeSettings {
  sound: boolean;
  targetHint: boolean;
  fnPreview: boolean;
  legendMode: LegendMode;
  colorway: Colorway;
}

const DEFAULT_SETTINGS: PracticeSettings = {
  sound: true,
  targetHint: true,
  fnPreview: false,
  legendMode: 'blank',
  colorway: 'charcoal',
};

export const themeModeAtom = atomWithStorage<'light' | 'dark'>('hhkb-typist:theme', 'light');

const settingsStorageAtom = atomWithStorage<PracticeSettings>('hhkb-typist:settings-v2', DEFAULT_SETTINGS);

export const settingsAtom = atom(
  get => ({ ...DEFAULT_SETTINGS, ...get(settingsStorageAtom) }),
  (_get, set, next: PracticeSettings) => set(settingsStorageAtom, next),
);

export function patchSettings(patch: Partial<PracticeSettings>, store = appStore) {
  store.set(settingsStorageAtom, { ...store.get(settingsAtom), ...patch });
}

export const activeModalAtom = atom<ModalKind>('none');
