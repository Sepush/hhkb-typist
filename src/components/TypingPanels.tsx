import { useEffect, useMemo, useRef } from 'react';
import { useAtomValue } from 'jotai';
import { Keyboard } from 'lucide-react';
import { Button, Kbd, ScrollArea } from '@pika-lab/react';
import type { ScrollAreaActions } from '@pika-lab/react';
import { getWeakCharacters } from '../lib/typing';
import {
  lessonAtom,
  lastResultIsPbAtom,
  metricsAtom,
  nextLesson,
  recentKeysAtom,
  restartSession,
  sessionAtom,
  settingsAtom,
} from '../state/store';

interface WordChunk {
  start: number;
  text: string;
}

function splitWordChunks(target: string): WordChunk[] {
  const chunks: WordChunk[] = [];
  let cursor = 0;
  for (const match of target.matchAll(/\S+\s*|\s+/g)) {
    chunks.push({ start: cursor, text: match[0] });
    cursor += Array.from(match[0]).length;
  }
  return chunks;
}

function formatDuration(ms: number): string {
  const seconds = ms / 1000;
  return seconds >= 60
    ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
    : `${seconds.toFixed(1)}s`;
}

export function TypingPanels() {
  const session = useAtomValue(sessionAtom);
  const lesson = useAtomValue(lessonAtom);
  const metrics = useAtomValue(metricsAtom);
  const recentKeys = useAtomValue(recentKeysAtom);
  const isPb = useAtomValue(lastResultIsPbAtom);
  const viewLayout = useAtomValue(settingsAtom).viewLayout;

  const targetChars = useMemo(() => Array.from(session.target), [session.target]);
  const chunks = useMemo(() => splitWordChunks(session.target), [session.target]);
  const weakChars = useMemo(() => getWeakCharacters(session.charErrors, 4), [session.charErrors]);

  const promptAreaRef = useRef<HTMLDivElement>(null);
  const promptActionsRef = useRef<ScrollAreaActions>(null);
  const typedAreaRef = useRef<HTMLDivElement>(null);
  const lastPromptLineRef = useRef<number | null>(null);

  useEffect(() => {
    lastPromptLineRef.current = null;
  }, [session.target, viewLayout]);

  useEffect(() => {
    const container = promptAreaRef.current;
    if (!container || session.status === 'finished') return;
    const current = container.querySelector<HTMLElement>('[data-current="true"]');
    if (!current) return;
    if (lastPromptLineRef.current === current.offsetTop) return;
    lastPromptLineRef.current = current.offsetTop;
    promptActionsRef.current?.scrollToElement(current, { block: 'center', behavior: 'smooth' });
  }, [session.typed.length, session.status, viewLayout]);

  useEffect(() => {
    const el = typedAreaRef.current;
    if (el && session.status !== 'finished') {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [session.typed.length, session.status]);

  return (
    <div className={`typing-sections layout-${viewLayout}`}>
      <section className="type-section typed-section" aria-label="输入内容">
        <div className="section-header">
          <h2>输入内容</h2>
          <div className="section-meta">
            <span className="mono-meta">
              {session.typed.length}/{targetChars.length}
            </span>
            {session.errors > 0 && <span className="error-meta">{session.errors} 错</span>}
          </div>
        </div>

        {session.status === 'finished' ? (
          <div className="result-inline">
            <div className="result-numbers">
              <strong className="result-wpm">
                {metrics.wpm}
                <small>WPM</small>
              </strong>
              <span>{metrics.accuracy}%</span>
              <span>{formatDuration(metrics.elapsedMs)}</span>
              {isPb && <span className="pb-text">新纪录</span>}
            </div>
            {weakChars.length > 0 && (
              <div className="weak-keys">
                {weakChars.map(item => (
                  <span className="kbd-error-wrap" key={item.char}>
                    <Kbd size="small">{item.char === ' ' ? '␣' : item.char}</Kbd>
                    <em>×{item.count}</em>
                  </span>
                ))}
              </div>
            )}
            <div className="result-buttons">
              <Button onClick={() => restartSession()} secondary size="small">
                重练 <Kbd size="small">Tab</Kbd>
              </Button>
              <Button onClick={() => nextLesson()} size="small" type="accent">
                换一篇{' '}
                <span className="kbd-on-solid">
                  <Kbd size="small">Enter</Kbd>
                </span>
              </Button>
            </div>
          </div>
        ) : (
          <ScrollArea
            aria-label="已输入内容"
            className="typed-scroll"
            contentClassName="typed-content"
            ref={typedAreaRef}
            size="small"
          >
            {session.typed.length === 0 ? (
              <div className="typed-empty">
                <Keyboard size={15} aria-hidden="true" />
                <span>开始输入</span>
                <span className="typed-caret" aria-hidden="true" />
              </div>
            ) : (
              <div className="typed-stream">
                {session.typed.map((ch, i) => {
                  const expected = targetChars[i];
                  const ok = ch === expected;
                  return (
                    <span
                      className={`typed-char ${ok ? 'is-correct' : 'is-wrong'}`}
                      data-expected={!ok && expected ? (expected === ' ' ? '␣' : expected) : undefined}
                      key={i}
                      title={!ok ? `应为 ${expected === ' ' ? '空格' : expected}` : undefined}
                    >
                      {ch === ' ' ? (ok ? ' ' : '␣') : ch}
                    </span>
                  );
                })}
                <span className="typed-caret" aria-hidden="true" />
              </div>
            )}
          </ScrollArea>
        )}

        {recentKeys.length > 0 && (
          <div className="trace-row">
            {recentKeys.slice(-14).map((item, index, arr) => (
              <span
                className={`trace-item ${index === arr.length - 1 ? 'is-latest' : ''}`}
                key={item.id}
                title={item.code}
              >
                <Kbd size="small">{item.key}</Kbd>
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="type-section prompt-section" aria-label="待输入内容">
        <div className="section-header">
          <h2>待输入</h2>
          <span className="source-label" title={lesson.source}>
            {lesson.source}
          </span>
        </div>

        <ScrollArea
          actionsRef={promptActionsRef}
          aria-label="待输入文本"
          className="prompt-scroll"
          contentClassName="prompt-content"
          ref={promptAreaRef}
          size="small"
          tabIndex={-1}
        >
          <div className="prompt-text">
            {chunks.map((chunk, chunkIndex) => (
              <span className="prompt-word" key={`${chunk.start}-${chunkIndex}`}>
                {Array.from(chunk.text).map((ch, offset) => {
                  const index = chunk.start + offset;
                  const isTyped = index < session.typed.length;
                  const isCurrent = index === session.typed.length && session.status !== 'finished';
                  const ok = isTyped && session.typed[index] === ch;
                  const cls = isTyped
                    ? ok
                      ? 'is-correct'
                      : 'is-wrong'
                    : isCurrent
                      ? 'is-current'
                      : 'is-pending';
                  return (
                    <span
                      className={`prompt-char ${cls}`}
                      data-current={isCurrent ? 'true' : undefined}
                      key={index}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            ))}
          </div>
        </ScrollArea>
      </section>
    </div>
  );
}
