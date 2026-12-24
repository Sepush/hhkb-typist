import { useEffect, useMemo, useRef, useState } from 'react';
import { useAtomValue } from 'jotai';
import { CaseSensitive, Clock, Gauge, RotateCcw, ShieldCheck } from 'lucide-react';
import { Button, Kbd, ScrollArea, Tooltip } from '@pika-lab/react';
import type { ScrollAreaActions } from '@pika-lab/react';
import { cx } from '../../../app/utils/classNames';
import { restartPractice, startNextPractice } from '../../../app/actions';
import {
  buildPassageWords,
  formatClockSeconds,
  formatPercent,
  type PassageCharVM,
} from '../model/passageView';
import { lessonAtom, metricsAtom, sessionAtom } from '../model/practiceStore';
import { CaretIndicator } from './CaretIndicator';

export function TypingArea() {
  const session = useAtomValue(sessionAtom);
  const lesson = useAtomValue(lessonAtom);
  const areaRef = useRef<HTMLDivElement>(null);
  const passageRef = useRef<HTMLDivElement>(null);
  const [slotNode, setSlotNode] = useState<HTMLSpanElement | null>(null);
  const actionsRef = useRef<ScrollAreaActions>(null);
  const lastLineRef = useRef<number | null>(null);

  const isFinished = session.status === 'finished';
  const words = useMemo(
    () => buildPassageWords(session.target, session.typed, isFinished),
    [session.target, session.typed, isFinished],
  );

  useEffect(() => {
    lastLineRef.current = null;
  }, [session.target]);

  useEffect(() => {
    const container = areaRef.current;
    if (!container || session.status === 'finished') return;
    const current = container.querySelector<HTMLElement>('[data-current="true"]');
    if (!current) return;
    if (lastLineRef.current === current.offsetTop) return;
    lastLineRef.current = current.offsetTop;
    actionsRef.current?.scrollToElement(current, { block: 'center', behavior: 'smooth' });
  }, [session.typed.length, session.status]);

  const handleRestart = (event: React.MouseEvent<HTMLButtonElement>) => {
    restartPractice();
    event.currentTarget.blur();
  };

  return (
    <section className="typing-sheet" aria-label="打字练习区">
      <div className="sheet-header">
        <span className="sheet-source">{lesson.source}</span>
        <ErrorBadge count={session.errors} />
      </div>

      <ScrollArea
        actionsRef={actionsRef}
        aria-label="练习文本"
        className="sheet-scroll"
        contentClassName="sheet-scroll-content"
        ref={areaRef}
        size="small"
        tabIndex={-1}
      >
        <div className="sheet-passage" ref={passageRef}>
          {words.map(word => (
            <span className="prompt-word" key={word.key}>
              {word.chars.map(ch => (
                <CharItem key={ch.index} vm={ch} setSlotNode={setSlotNode} />
              ))}
            </span>
          ))}
          <EndCaretSlot
            atEnd={isFinished || session.typed.length >= Array.from(session.target).length}
            setSlotNode={setSlotNode}
          />
          <CaretIndicator slotNode={slotNode} containerRef={passageRef} resetKey={session.target} />
        </div>
      </ScrollArea>

      <div className="sheet-bottom">
        <div className="sheet-bottom-spacer" />
        <StatPill />
        <div className="sheet-actions">
          <NextPracticeButton finished={session.status === 'finished'} />
          <Tooltip content="重练（Tab）">
            <Button
              aria-label="重练"
              circle
              icon={<RotateCcw aria-hidden="true" />}
              onClick={handleRestart}
              quaternary
              size="small"
            />
          </Tooltip>
        </div>
      </div>
    </section>
  );
}

function ErrorBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return <span className="sheet-errors">{count} 错</span>;
}

function NextPracticeButton({ finished }: { finished: boolean }) {
  if (!finished) {
    return (
      <span className="next-btn-placeholder" aria-hidden="true">
        <Button disabled size="small" type="accent">
          再来一篇
        </Button>
      </span>
    );
  }
  const handleClick = () => startNextPractice();
  return (
    <Button onClick={handleClick} size="small" type="accent">
      再来一篇{' '}
      <span className="kbd-on-solid">
        <Kbd size="small">Enter</Kbd>
      </span>
    </Button>
  );
}

function StatPill() {
  const metrics = useAtomValue(metricsAtom);
  const typedCount = useAtomValue(sessionAtom).typed.length;

  const items = [
    { icon: <Gauge size={14} aria-hidden="true" />, text: `${metrics.wpm} WPM` },
    { icon: <ShieldCheck size={14} aria-hidden="true" />, text: formatPercent(metrics.accuracy) },
    { icon: <CaseSensitive size={14} aria-hidden="true" />, text: `${typedCount} chars` },
    { icon: <Clock size={14} aria-hidden="true" />, text: formatClockSeconds(metrics.elapsedMs) },
  ];

  return (
    <div className="stats-pill" aria-label="实时练习数据">
      {items.map((item, index) => (
        <div className="stat-item-wrap" key={index}>
          {index > 0 && <span className="stat-divider" />}
          <span className={cx('stat-item', index === 0 && 'stat-wpm')}>
            {item.icon}
            {item.text}
          </span>
        </div>
      ))}
    </div>
  );
}

function CharItem({
  vm,
  setSlotNode,
}: {
  vm: PassageCharVM;
  setSlotNode: (n: HTMLSpanElement | null) => void;
}) {
  const ref = vm.showCaretSlot ? setSlotNode : undefined;
  return (
    <>
      {ref && <span ref={ref} className="caret-slot" aria-hidden="true" />}
      <span className={vm.className} data-char-index={vm.index}>
        {vm.display}
      </span>
    </>
  );
}

function EndCaretSlot({
  atEnd,
  setSlotNode,
}: {
  atEnd: boolean;
  setSlotNode: (n: HTMLSpanElement | null) => void;
}) {
  if (!atEnd) return null;
  return <span ref={setSlotNode} className="caret-slot" aria-hidden="true" />;
}
