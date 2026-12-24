import { describe, expect, it } from 'vitest';
import { backspace, computeMetrics, createSession, inputChar, normalizePassage } from './typing';

describe('typing session', () => {
  it('normalizes whitespace into a single-line passage', () => {
    expect(normalizePassage('  hello\n\t  world\r\n ')).toBe('hello world');
    expect(createSession('a\n  b').target).toBe('a b');
  });

  it('starts timer on first character and tracks errors and backspaces', () => {
    const base = createSession('abc');
    const afterFirst = inputChar(base, 'x', 1000);
    expect(afterFirst.status).toBe('running');
    expect(afterFirst.startedAt).toBe(1000);
    expect(afterFirst.errors).toBe(1);
    expect(afterFirst.charErrors.a).toBe(1);
    expect(computeMetrics(afterFirst, 5000).accuracy).toBe(0);

    const back = backspace(afterFirst);
    expect(back.typed).toEqual([]);
    expect(back.backspaces).toBe(1);
    expect(back.errors).toBe(1);

    const corrected = inputChar(back, 'a', 2000);
    expect(corrected.typed).toEqual(['a']);
    expect(computeMetrics(corrected, 2000).correctCount).toBe(1);
  });

  it('finishes exactly once and ignores input afterwards', () => {
    let session = createSession('ab');
    session = inputChar(session, 'a', 100);
    session = inputChar(session, 'b', 600);
    expect(session.status).toBe('finished');
    expect(session.finishedAt).toBe(600);
    expect(inputChar(session, 'x', 700)).toBe(session);
    expect(backspace(session)).toBe(session);
  });

  it('computes deterministic WPM and accuracy', () => {
    const target = 'abcde'.repeat(10); // 50 chars = 10 words
    let session = inputChar(createSession(target), 'x', 0);
    session = backspace(session);
    for (let i = 0; i < 50; i += 1) {
      session = inputChar(session, target[i], i === 49 ? 30000 : 100 + i);
    }
    expect(session.typed).toHaveLength(50);
    expect(session.keystrokes).toBe(51);
    expect(session.errors).toBe(1);
    const metrics = computeMetrics(session, 30000);
    expect(metrics.elapsedMs).toBe(30000);
    expect(metrics.wpm).toBe(20);
    expect(metrics.accuracy).toBe(98);
    expect(metrics.progress).toBe(1);
  });

  it('tracks current correct streak and ignores backspace at zero', () => {
    const empty = createSession('abc');
    expect(backspace(empty)).toBe(empty);
    let session = inputChar(empty, 'a', 0);
    session = inputChar(session, 'b', 100);
    expect(computeMetrics(session, 100).currentStreak).toBe(2);
    session = inputChar(session, 'x', 200);
    expect(computeMetrics(session, 200).currentStreak).toBe(0);
  });
});
