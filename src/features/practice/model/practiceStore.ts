import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { appStore } from '../../../app/store';
import { buildLesson, type LessonCategory, type LessonLength } from './lessons';
import {
  backspace,
  computeMetrics,
  createSession,
  inputChar,
  normalizePassage,
  type TypingSession,
} from './typing';

type Store = typeof appStore;

export const categoryAtom = atomWithStorage<LessonCategory>('hhkb-typist:category', 'words');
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

export const nowAtom = atom(0);
export const metricsAtom = atom(get => {
  const session = get(sessionAtom);
  const now = get(nowAtom);
  return computeMetrics(session, now || session.finishedAt || session.startedAt || 0);
});

export const bestWpmAtom = atomWithStorage<number>('hhkb-typist:best-wpm', 0);
export const lastResultIsPbAtom = atom(false);

export interface HistoryRecord {
  id: string;
  wpm: number;
  accuracy: number;
  elapsedMs: number;
  category: string;
  finishedAt: number;
}
export const historyAtom = atomWithStorage<HistoryRecord[]>('hhkb-typist:history-v1', []);

export function restartSession(store: Store = appStore) {
  store.set(nowAtom, 0);
  store.set(sessionAtom, createSession(store.get(lessonAtom).text));
  store.set(lastResultIsPbAtom, false);
}

export function nextLesson(store: Store = appStore) {
  store.set(selectedCustomAtom, null);
  store.set(lessonRefreshAtom, count => count + 1);
  store.set(nowAtom, 0);
  store.set(sessionAtom, createSession(store.get(lessonAtom).text));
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
