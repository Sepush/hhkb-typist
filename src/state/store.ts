import { atom, createStore } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { buildLesson, type LessonCategory, type LessonLength } from '../lib/lessons';
import { DEFAULT_MAPPING_PROFILE, getEffectiveOverrides, type MappingProfile } from '../lib/mapping';
import {
  detectOsPlatform,
  inferDipFromCalibration,
  normalizeDip,
  type DipState,
  type SlotObservation,
} from '../lib/dip';
import type { HighlightResolution } from '../lib/keyboard';
import {
  backspace,
  computeMetrics,
  createSession,
  inputChar,
  normalizePassage,
  type TypingSession,
} from '../lib/typing';

export type LegendMode = 'blank' | 'subtle' | 'full';
export type Colorway = 'charcoal' | 'ivory' | 'snow';
export type ViewLayout = 'stack' | 'split';
export type ModalKind = 'none' | 'custom' | 'mapping' | 'settings';

export interface PracticeSettings {
  sound: boolean;
  targetHint: boolean;
  fnPreview: boolean;
  legendMode: LegendMode;
  colorway: Colorway;
  viewLayout: ViewLayout;
}

export interface HistoryRecord {
  id: string;
  wpm: number;
  accuracy: number;
  elapsedMs: number;
  category: string;
  finishedAt: number;
}

export const appStore = createStore();
type Store = typeof appStore;

export const themeModeAtom = atomWithStorage<'light' | 'dark'>('hhkb-typist:theme', 'light');
const DEFAULT_SETTINGS: PracticeSettings = {
  sound: true,
  targetHint: true,
  fnPreview: false,
  legendMode: 'blank',
  colorway: 'charcoal',
  viewLayout: 'stack',
};

const settingsStorageAtom = atomWithStorage<PracticeSettings>('hhkb-typist:settings-v2', DEFAULT_SETTINGS);

export const settingsAtom = atom(
  get => ({ ...DEFAULT_SETTINGS, ...get(settingsStorageAtom) }),
  (_get, set, next: PracticeSettings) => set(settingsStorageAtom, next),
);

export function patchSettings(patch: Partial<PracticeSettings>, store: Store = appStore) {
  store.set(settingsStorageAtom, { ...store.get(settingsAtom), ...patch });
}

export const categoryAtom = atomWithStorage<LessonCategory>('hhkb-typist:category', 'quotes');
export const lengthAtom = atomWithStorage<LessonLength>('hhkb-typist:length', 'short');
export const customPassagesAtom = atomWithStorage<string[]>('hhkb-typist:custom-passages', []);
export const selectedCustomAtom = atom<string | null>(null);
export const lessonRefreshAtom = atom(0);

export const lessonAtom = atom(get => {
  get(lessonRefreshAtom);
  const custom = get(selectedCustomAtom);
  if (custom) return { text: custom, source: '自定义文本' };
  return buildLesson(get(categoryAtom), get(lengthAtom));
});

export const sessionAtom = atom<TypingSession>(createSession(''));
appStore.set(sessionAtom, createSession(appStore.get(lessonAtom).text));

export const dipStorageAtom = atomWithStorage<DipState>('hhkb-typist:dip-v1', [
  false,
  false,
  false,
  false,
  false,
  false,
]);
export const dipAtom = atom(
  get => normalizeDip(get(dipStorageAtom)),
  (_get, set, next: DipState) => set(dipStorageAtom, next),
);
export const dipAutoAtom = atomWithStorage<boolean>('hhkb-typist:dip-auto-v1', true);
export const dipMismatchAtom = atom(false);
export type DipCalibration = {
  step: number;
  observations: [SlotObservation | null, SlotObservation | null, SlotObservation | null];
};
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

export const nowAtom = atom(0);
export const metricsAtom = atom(get => {
  const session = get(sessionAtom);
  const now = get(nowAtom);
  return computeMetrics(session, now || session.finishedAt || session.startedAt || 0);
});

export const bestWpmAtom = atomWithStorage<number>('hhkb-typist:best-wpm', 0);
export const lastResultIsPbAtom = atom(false);
export const historyAtom = atomWithStorage<HistoryRecord[]>('hhkb-typist:history-v1', []);

export const mappingProfileAtom = atomWithStorage<MappingProfile>(
  'hhkb-typist:mapping-v2',
  DEFAULT_MAPPING_PROFILE,
);
export const lastKeyAtom = atom<{ code: string; key: string } | null>(null);
export const recentKeysAtom = atom<{ id: number; code: string; key: string }[]>([]);
export const activeHighlightAtom = atom<HighlightResolution>({
  primaryCodes: [],
  mappedCodes: [],
  fnActive: false,
});
export const lastErrorKeyAtom = atom<{ code: string; at: number } | null>(null);
export const activeModalAtom = atom<ModalKind>('none');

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
  store.set(activeHighlightAtom, { primaryCodes: [...primary], mappedCodes: [...mapped], fnActive });
}

export function pressHighlight(
  store: Store,
  code: string,
  resolution: HighlightResolution,
  displayKey: string,
  options: { repeat?: boolean } = {},
) {
  heldKeys.set(code, resolution);
  refreshHighlights(store);
  store.set(lastKeyAtom, { code, key: displayKey });
  if (!options.repeat) {
    const current = store.get(recentKeysAtom);
    const nextId = (current.at(-1)?.id ?? 0) + 1;
    store.set(recentKeysAtom, [...current.slice(-15), { id: nextId, code, key: displayKey }].slice(-16));
  }
}

export function releaseHighlight(store: Store, code: string) {
  heldKeys.delete(code);
  refreshHighlights(store);
}

export function clearHighlights(store: Store = appStore) {
  heldKeys.clear();
  refreshHighlights(store);
}

export function updateMappingProfile(store: Store, next: MappingProfile) {
  store.set(mappingProfileAtom, next);
}

export function getOverrides(store: Store = appStore) {
  return getEffectiveOverrides(store.get(mappingProfileAtom));
}

export function restartSession(store: Store = appStore) {
  store.set(nowAtom, 0);
  store.set(sessionAtom, createSession(store.get(lessonAtom).text));
  store.set(lastErrorKeyAtom, null);
  store.set(lastResultIsPbAtom, false);
}

export function nextLesson(store: Store = appStore) {
  store.set(selectedCustomAtom, null);
  store.set(lessonRefreshAtom, count => count + 1);
  store.set(nowAtom, 0);
  store.set(sessionAtom, createSession(store.get(lessonAtom).text));
  store.set(lastErrorKeyAtom, null);
  store.set(lastResultIsPbAtom, false);
}

export function selectCategory(category: LessonCategory, store: Store = appStore) {
  store.set(categoryAtom, category);
  store.set(selectedCustomAtom, null);
  restartSession(store);
}

export function selectLength(length: LessonLength, store: Store = appStore) {
  store.set(lengthAtom, length);
  store.set(selectedCustomAtom, null);
  restartSession(store);
}

export function applyCustomPassage(raw: string, store: Store = appStore) {
  const clean = normalizePassage(raw).slice(0, 2000);
  if (!clean) return false;
  store.set(selectedCustomAtom, clean);
  const list = [clean, ...store.get(customPassagesAtom).filter(item => item !== clean)].slice(0, 8);
  store.set(customPassagesAtom, list);
  restartSession(store);
  return true;
}

export function exitCustomMode(store: Store = appStore) {
  store.set(selectedCustomAtom, null);
  restartSession(store);
}

export function clearHistory(store: Store = appStore) {
  store.set(historyAtom, []);
  store.set(bestWpmAtom, 0);
}

export function typeCharacter(char: string, now: number, store: Store = appStore): boolean {
  const prev = store.get(sessionAtom);
  const next = inputChar(prev, char, now);
  if (next === prev) return false;
  store.set(sessionAtom, next);

  const index = prev.typed.length;
  const isCorrect = next.target[index] === char;
  if (isCorrect) {
    store.set(lastErrorKeyAtom, null);
  }

  if (next.status === 'finished' && next.finishedAt !== null) {
    const metrics = computeMetrics(next, now);
    const prevBest = store.get(bestWpmAtom);
    const isPb = metrics.wpm > prevBest && metrics.accuracy >= 60 && next.target.length >= 10;
    store.set(lastResultIsPbAtom, isPb);
    if (isPb) store.set(bestWpmAtom, metrics.wpm);

    const record: HistoryRecord = {
      id: `${next.finishedAt}-${next.keystrokes}`,
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      elapsedMs: metrics.elapsedMs,
      category: store.get(selectedCustomAtom) ? '自定义' : store.get(categoryAtom),
      finishedAt: next.finishedAt,
    };
    store.set(historyAtom, [record, ...store.get(historyAtom)].slice(0, 40));
  }
  return isCorrect;
}

export function practiceBackspace(store: Store = appStore) {
  store.set(sessionAtom, backspace(store.get(sessionAtom)));
}
