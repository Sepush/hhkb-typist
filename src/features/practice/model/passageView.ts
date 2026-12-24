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

export interface CaretRect {
  left: number;
  top: number;
  height: number;
}

export function computeCaretPosition(
  anchor: CaretRect,
  container: { left: number; top: number },
  caretHeight: number,
): { x: number; y: number } {
  const x = anchor.left - container.left;
  const y = anchor.top - container.top + (anchor.height - caretHeight) / 2;
  return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
}
