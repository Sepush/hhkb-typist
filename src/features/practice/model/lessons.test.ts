import { describe, expect, it } from 'vitest';
import { buildLesson, CATEGORY_OPTIONS } from './lessons';

describe('lesson builder', () => {
  it('builds lessons for every category and length without repeated short passages', () => {
    for (const category of CATEGORY_OPTIONS.map(c => c.value)) {
      for (const length of ['short', 'medium', 'long'] as const) {
        const lesson = buildLesson(category, length, undefined, () => 0.42);
        expect(lesson.text.length).toBeGreaterThan(15);
        expect(lesson.text).not.toMatch(/\s{2,}/);
        expect(lesson.source.length).toBeGreaterThan(0);
      }
    }
  });

  it('avoids immediately repeating the previous short passage', () => {
    const first = buildLesson('quotes', 'short', undefined, () => 0);
    const second = buildLesson('quotes', 'short', first.text, () => 0);
    expect(second.text).not.toBe(first.text);
  });

  it('produces a large stream of distinct random lessons across procedural categories', () => {
    for (const category of ['words', 'numbers', 'hhkb', 'symbols'] as const) {
      const texts = new Set(Array.from({ length: 30 }, () => buildLesson(category, 'short').text));
      expect(texts.size).toBeGreaterThanOrEqual(25);
    }
  });
});
