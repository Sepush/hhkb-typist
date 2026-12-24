import { cx } from '../../../app/utils/classNames';

export interface PassageCharVM {
  index: number;
  display: string;
  className: string;
  currentAttr?: 'true';
}

export interface PassageWordVM {
  key: string;
  chars: PassageCharVM[];
}

export function splitWordChunks(target: string): Array<{ start: number; text: string }> {
  const chunks: Array<{ start: number; text: string }> = [];
  let cursor = 0;
  for (const match of target.matchAll(/\S+\s*|\s+/g)) {
    chunks.push({ start: cursor, text: match[0] });
    cursor += Array.from(match[0]).length;
  }
  return chunks;
}

export function buildPassageWords(target: string, typed: string[], finished: boolean): PassageWordVM[] {
  return splitWordChunks(target).map(chunk => ({
    key: `${chunk.start}`,
    chars: Array.from(chunk.text).map((ch, offset) => {
      const index = chunk.start + offset;
      const isTyped = index < typed.length;
      const isCurrent = !finished && index === typed.length;
      const ok = isTyped && typed[index] === ch;

      let statusClass = 'is-pending';
      if (isTyped) statusClass = ok ? 'is-correct' : 'is-wrong';
      else if (isCurrent) statusClass = 'is-current';

      return {
        index,
        display: ch,
        className: cx('prompt-char', statusClass),
        currentAttr: isCurrent ? 'true' : undefined,
      };
    }),
  }));
}

export function formatClockSeconds(elapsedMs: number): string {
  return `${Math.floor(elapsedMs / 1000)}s`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export interface CaretAnchor {
  left: number;
  baselineY: number;
}

export interface CaretPosition {
  x: number;
  y: number;
  height: number;
}

export function computeCaretPosition(
  anchor: CaretAnchor,
  container: { left: number; top: number },
  capHeight: number,
): CaretPosition {
  const margin = Math.max(2, Math.round(capHeight * 0.14 * 100) / 100);
  const height = capHeight + margin * 2;
  const x = anchor.left - container.left;
  const y = anchor.baselineY - capHeight - margin - container.top;
  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    height: Math.round(height * 100) / 100,
  };
}
