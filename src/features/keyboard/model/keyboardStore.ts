import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { appStore } from '../../../app/store';
import type { HighlightResolution } from './keyboard';
import { DEFAULT_MAPPING_PROFILE, getEffectiveOverrides, type MappingProfile } from './mapping';
import {
  detectOsPlatform,
  inferDipFromCalibration,
  normalizeDip,
  type DipState,
  type SlotObservation,
} from './dip';

type Store = typeof appStore;

export const mappingProfileAtom = atomWithStorage<MappingProfile>(
  'hhkb-typist:mapping-v2',
  DEFAULT_MAPPING_PROFILE,
);
export const lastKeyAtom = atom<{ code: string; key: string } | null>(null);
export const lastErrorKeyAtom = atom<{ code: string; at: number } | null>(null);
export const activeHighlightAtom = atom<HighlightResolution>({
  primaryCodes: [],
  mappedCodes: [],
  fnActive: false,
});

export const dipAtom = atom(
  get => normalizeDip(get(dipStorageAtom)),
  (_get, set, next: DipState) => set(dipStorageAtom, next),
);
const dipStorageAtom = atomWithStorage<DipState>('hhkb-typist:dip-v1', [
  false,
  false,
  false,
  false,
  false,
  false,
]);
export const dipAutoAtom = atomWithStorage<boolean>('hhkb-typist:dip-auto-v1', true);
export const dipMismatchAtom = atom(false);

export interface DipCalibration {
  step: number;
  observations: [SlotObservation | null, SlotObservation | null, SlotObservation | null];
}
export const dipCalibrationAtom = atom<DipCalibration | null>(null);

export function toggleDipSwitch(index: number, store: Store = appStore) {
  const next = [...store.get(dipAtom)] as DipState;
  next[index] = !next[index];
  store.set(dipAtom, next);
  store.set(dipAutoAtom, false);
}

export function startDipCalibration(store: Store = appStore) {
  store.set(dipMismatchAtom, false);
  store.set(dipCalibrationAtom, { step: 0, observations: [null, null, null] });
}

export function cancelDipCalibration(store: Store = appStore) {
  store.set(dipCalibrationAtom, null);
}

export function submitDipSample(sample: SlotObservation | null, store: Store = appStore) {
  const cal = store.get(dipCalibrationAtom);
  if (!cal) return;
  const observations = [...cal.observations] as DipCalibration['observations'];
  observations[cal.step] = sample;
  if (cal.step < 2) {
    store.set(dipCalibrationAtom, { step: cal.step + 1, observations });
    return;
  }
  const inferred = inferDipFromCalibration(store.get(dipAtom), observations, detectOsPlatform());
  store.set(dipAtom, inferred);
  store.set(dipAutoAtom, true);
  store.set(dipCalibrationAtom, null);
}

const heldKeys = new Map<string, HighlightResolution>();

function refreshHighlights(store: Store) {
  const primary = new Set<string>();
  const mapped = new Set<string>();
  let fnActive = false;
  for (const item of heldKeys.values()) {
    item.primaryCodes.forEach(code => primary.add(code));
    item.mappedCodes.forEach(code => mapped.add(code));
    if (item.fnActive) fnActive = true;
  }
  store.set(activeHighlightAtom, {
    primaryCodes: [...primary],
    mappedCodes: [...mapped],
    fnActive,
  });
}

export function pressHighlight(
  store: Store,
  code: string,
  resolution: HighlightResolution,
  displayKey: string,
) {
  heldKeys.set(code, resolution);
  refreshHighlights(store);
  store.set(lastKeyAtom, { code, key: displayKey });
}

export function releaseHighlight(store: Store, code: string) {
  heldKeys.delete(code);
  refreshHighlights(store);
}

export function clearHighlights(store: Store = appStore) {
  heldKeys.clear();
  refreshHighlights(store);
}

export function getOverrides(store: Store = appStore) {
  return getEffectiveOverrides(store.get(mappingProfileAtom));
}
