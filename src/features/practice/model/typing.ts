export type SessionStatus = 'idle' | 'running' | 'finished';

export interface TypingSession {
  target: string;
  typed: string[];
  status: SessionStatus;
  startedAt: number | null;
  finishedAt: number | null;
  keystrokes: number;
  correctKeystrokes: number;
  errors: number;
  backspaces: number;
  charErrors: Record<string, number>;
}

export interface SessionMetrics {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  elapsedMs: number;
  progress: number;
  correctCount: number;
  currentStreak: number;
}

export function normalizePassage(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function createSession(target: string): TypingSession {
  const clean = normalizePassage(target);
  return {
    target: clean,
    typed: [],
    status: 'idle',
    startedAt: null,
    finishedAt: null,
    keystrokes: 0,
    correctKeystrokes: 0,
    errors: 0,
    backspaces: 0,
    charErrors: {},
  };
}

export function inputChar(session: TypingSession, char: string, now: number): TypingSession {
  const chars = Array.from(session.target);
  if (session.status === 'finished' || char.length !== 1 || session.typed.length >= chars.length) {
    return session;
  }

  const index = session.typed.length;
  const expected = chars[index];
  const isCorrect = expected === char;
  const startedAt = session.startedAt ?? now;
  const typed = [...session.typed, char];
  const finished = typed.length === chars.length;

  return {
    ...session,
    typed,
    status: finished ? 'finished' : 'running',
    startedAt,
    finishedAt: finished ? now : null,
    keystrokes: session.keystrokes + 1,
    correctKeystrokes: session.correctKeystrokes + (isCorrect ? 1 : 0),
    errors: session.errors + (isCorrect ? 0 : 1),
    charErrors: isCorrect
      ? session.charErrors
      : { ...session.charErrors, [expected]: (session.charErrors[expected] ?? 0) + 1 },
  };
}

export function backspace(session: TypingSession): TypingSession {
  if (session.typed.length === 0 || session.status === 'finished') {
    return session;
  }
  return {
    ...session,
    typed: session.typed.slice(0, -1),
    backspaces: session.backspaces + 1,
  };
}

export function computeMetrics(session: TypingSession, now: number): SessionMetrics {
  const chars = Array.from(session.target);
  const correctCount = session.typed.reduce((count, ch, i) => count + (ch === chars[i] ? 1 : 0), 0);

  let streak = 0;
  for (let i = session.typed.length - 1; i >= 0; i -= 1) {
    if (session.typed[i] !== chars[i]) break;
    streak += 1;
  }

  const elapsedMs =
    session.status === 'idle' || session.startedAt === null
      ? 0
      : Math.max(0, (session.finishedAt ?? now) - session.startedAt);
  const minutes = Math.max(elapsedMs, 1000) / 60_000;
  const wpm = elapsedMs > 0 ? Math.round(correctCount / 5 / minutes) : 0;
  const rawWpm = elapsedMs > 0 ? Math.round(session.typed.length / 5 / minutes) : 0;
  const accuracy =
    session.keystrokes === 0
      ? 100
      : Math.round(((session.keystrokes - session.errors) / session.keystrokes) * 1000) / 10;

  return {
    wpm,
    rawWpm,
    accuracy,
    elapsedMs,
    progress: chars.length === 0 ? 0 : session.typed.length / chars.length,
    correctCount,
    currentStreak: streak,
  };
}

export function getWeakCharacters(charErrors: Record<string, number>, limit = 5) {
  return Object.entries(charErrors)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([char, count]) => ({ char, count }));
}
