import { useEffect, useMemo, useRef } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { AnimatePresence, motion } from 'motion/react';
import { Keyboard, Sparkles, Trophy, Zap } from 'lucide-react';
import { Button, Kbd } from '@pika-lab/react';
import { getWeakCharacters } from '../lib/typing';
import { getEffectiveOverrides } from '../lib/mapping';
import {
  activeModalAtom,
  lastResultIsPbAtom,
  lessonAtom,
  mappingProfileAtom,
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
    ? `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`
    : `${seconds.toFixed(1)}s`;
}

export function TypingPanels() {
  const session = useAtomValue(sessionAtom);
  const lesson = useAtomValue(lessonAtom);
  const metrics = useAtomValue(metricsAtom);
  const settings = useAtomValue(settingsAtom);
  const recentKeys = useAtomValue(recentKeysAtom);
  const profile = useAtomValue(mappingProfileAtom);
  const isPb = useAtomValue(lastResultIsPbAtom);
  const setModal = useSetAtom(activeModalAtom);

  const targetChars = useMemo(() => Array.from(session.target), [session.target]);
  const chunks = useMemo(() => splitWordChunks(session.target), [session.target]);
  const weakChars = useMemo(() => getWeakCharacters(session.charErrors, 4), [session.charErrors]);

  const promptScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = promptScrollRef.current;
    if (!container) return;
    const current = container.querySelector<HTMLElement>('[data-current="true"]');
    if (!current) return;
    const offsetTop =
      current.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
    const minTop = container.scrollTop + container.clientHeight * 0.25;
    const maxTop = container.scrollTop + container.clientHeight * 0.7;
    if (offsetTop < minTop || offsetTop > maxTop) {
      container.scrollTo({ top: Math.max(0, offsetTop - container.clientHeight * 0.35), behavior: 'smooth' });
    }
  }, [session.typed.length, settings.viewLayout]);

  const overrideCount = Object.keys(getEffectiveOverrides(profile)).length;

  return (
    <div className={`typing-panels layout-${settings.viewLayout}`}>
      <section
        className={`type-panel typed-panel ${session.status === 'finished' ? 'is-finished' : ''}`}
        aria-label="输入内容"
      >
        <div className="panel-header">
          <div className="panel-heading">
            <span className="section-index">01</span>
            <h2>输入内容</h2>
            <span className="panel-tag">TYPED</span>
          </div>
          <div className="panel-badges">
            <span className="panel-badge">
              已输入 <strong>{session.typed.length}</strong>/{targetChars.length}
            </span>
            <span className={`panel-badge ${session.errors > 0 ? 'badge-error' : ''}`}>
              错误 <strong>{session.errors}</strong>
            </span>
            <span className="panel-badge hide-on-small">
              连击 <strong>{metrics.currentStreak}</strong>
            </span>
          </div>
        </div>

        <div className="typed-body">
          {session.typed.length === 0 ? (
            <div className="typed-placeholder">
              <Keyboard size={20} aria-hidden="true" />
              <div>
                <p>直接敲击你的 HHKB，这里会独立显示你实际输入的内容。</p>
                <span>不看键帽字符，先让手指找到位置；映射改变时键盘也会实时响应。</span>
              </div>
            </div>
          ) : (
            <div className="typed-stream" aria-live="off">
              {session.typed.map((ch, i) => {
                const expected = targetChars[i];
                const ok = ch === expected;
                const display = ch === ' ' ? (ok ? ' ' : '␣') : ch;
                return (
                  <span
                    className={`typed-char ${ok ? 'is-correct' : 'is-wrong'}`}
                    data-expected={!ok && expected ? (expected === ' ' ? '␣' : expected) : undefined}
                    key={i}
                    title={!ok ? `第 ${i + 1} 个字符应为 ${expected === ' ' ? '空格' : expected}` : undefined}
                  >
                    {display}
                  </span>
                );
              })}
              {session.status !== 'finished' && <span className="typed-caret" aria-hidden="true" />}
            </div>
          )}

          <AnimatePresence>
            {session.status === 'finished' && (
              <motion.div
                className="result-overlay"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <div className="result-main">
                  <div className="result-icon">
                    {isPb ? (
                      <Sparkles size={22} aria-hidden="true" />
                    ) : (
                      <Trophy size={22} aria-hidden="true" />
                    )}
                  </div>
                  <div className="result-title-block">
                    <div className="result-title-row">
                      <strong>{isPb ? '新纪录！练习完成' : '练习完成'}</strong>
                      {isPb && <span className="pb-badge">PB</span>}
                    </div>
                    <span className="result-sub">
                      {session.errors === 0
                        ? '零错误完赛，手感干净利落。'
                        : `共 ${session.errors} 次击键错误，退格 ${session.backspaces} 次。`}
                    </span>
                  </div>
                </div>

                <div className="result-stats">
                  <div className="result-stat">
                    <span>速度</span>
                    <strong>
                      {metrics.wpm} <small>WPM</small>
                    </strong>
                  </div>
                  <div className="result-stat">
                    <span>准确率</span>
                    <strong>
                      {metrics.accuracy}
                      <small>%</small>
                    </strong>
                  </div>
                  <div className="result-stat">
                    <span>用时</span>
                    <strong>{formatDuration(metrics.elapsedMs)}</strong>
                  </div>
                </div>

                {weakChars.length > 0 && (
                  <div className="weak-keys">
                    <Zap size={13} aria-hidden="true" />
                    <span>易错键：</span>
                    {weakChars.map(item => (
                      <code key={item.char}>
                        {item.char === ' ' ? '空格' : item.char} ×{item.count}
                      </code>
                    ))}
                  </div>
                )}

                <div className="result-actions">
                  <Button onClick={() => restartSession()} secondary size="small">
                    重练本文 <Kbd>Tab</Kbd>
                  </Button>
                  <Button onClick={() => nextLesson()} size="small" type="accent">
                    再来一篇 <Kbd>Enter</Kbd>
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="typed-footer">
          <div className="key-trace">
            <span className="trace-label">按键轨迹</span>
            <div className="trace-chips">
              {recentKeys.length === 0 ? (
                <span className="trace-empty">等待输入…</span>
              ) : (
                recentKeys.slice(-12).map((item, index, arr) => (
                  <kbd
                    className={`trace-chip ${index === arr.length - 1 ? 'is-latest' : ''}`}
                    key={item.id}
                    title={item.code}
                  >
                    {item.key.length > 9 ? item.key.slice(0, 9) : item.key}
                  </kbd>
                ))
              )}
            </div>
          </div>
          <button
            className={`mapping-inline-btn ${overrideCount > 0 ? 'has-remap' : ''}`}
            onClick={() => setModal('mapping')}
            type="button"
          >
            {overrideCount > 0 ? `已应用 ${overrideCount} 项映射` : profile.layoutName}
          </button>
        </div>
      </section>

      <section className="type-panel prompt-panel" aria-label="待输入内容">
        <div className="panel-header">
          <div className="panel-heading">
            <span className="section-index">02</span>
            <h2>待输入内容</h2>
            <span className="panel-tag">PROMPT</span>
          </div>
          <div className="prompt-source" title={lesson.source}>
            <span className="source-label">{lesson.source}</span>
          </div>
        </div>

        <div className="prompt-scroll" ref={promptScrollRef} tabIndex={-1}>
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
        </div>
      </section>
    </div>
  );
}
