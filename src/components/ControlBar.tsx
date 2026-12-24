import { useAtomValue, useSetAtom } from 'jotai';
import { PenLine, RotateCcw, Shuffle, X } from 'lucide-react';
import { Button, Kbd, SegmentedControl, Tag } from '@pika-lab/react';
import { CATEGORY_OPTIONS, LENGTH_OPTIONS, type LessonCategory, type LessonLength } from '../lib/lessons';
import {
  activeModalAtom,
  categoryAtom,
  lengthAtom,
  metricsAtom,
  nextLesson,
  restartSession,
  selectCategory,
  selectLength,
  selectedCustomAtom,
  sessionAtom,
  exitCustomMode,
} from '../state/store';

function blurButton(event: React.MouseEvent<HTMLButtonElement>) {
  event.currentTarget.blur();
}

export function ControlBar() {
  const category = useAtomValue(categoryAtom);
  const length = useAtomValue(lengthAtom);
  const customText = useAtomValue(selectedCustomAtom);
  const session = useAtomValue(sessionAtom);
  const metrics = useAtomValue(metricsAtom);
  const setModal = useSetAtom(activeModalAtom);

  return (
    <section className="control-card" aria-label="练习控制与实时数据">
      <div className="control-top">
        <SegmentedControl
          aria-label="练习内容分类"
          options={CATEGORY_OPTIONS}
          size="small"
          value={category}
          onUpdateValue={value => {
            selectCategory(value as LessonCategory);
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          }}
        />

        <div className="control-buttons">
          <Button
            icon={<PenLine aria-hidden="true" />}
            onClick={event => {
              setModal('custom');
              event.currentTarget.blur();
            }}
            secondary
            size="small"
          >
            自定义文本
          </Button>
          <Button
            icon={<RotateCcw aria-hidden="true" />}
            onClick={event => {
              restartSession();
              blurButton(event);
            }}
            secondary
            size="small"
          >
            重练
            <Kbd className="btn-kbd">Tab</Kbd>
          </Button>
          <Button
            icon={<Shuffle aria-hidden="true" />}
            onClick={event => {
              nextLesson();
              blurButton(event);
            }}
            size="small"
            type="accent"
          >
            换一篇
          </Button>
        </div>
      </div>

      <div className="control-bottom">
        <div className="length-area">
          {customText ? (
            <div className="custom-mode-chip">
              <Tag type="accent" size="small">
                自定义文本 · {Array.from(session.target).length} 字符
              </Tag>
              <Button
                aria-label="退出自定义文本"
                circle
                quaternary
                size="tiny"
                icon={<X aria-hidden="true" />}
                onClick={event => {
                  exitCustomMode();
                  blurButton(event);
                }}
              />
            </div>
          ) : (
            <SegmentedControl
              aria-label="练习篇幅"
              itemWidth="content"
              options={LENGTH_OPTIONS}
              size="small"
              value={length}
              onUpdateValue={value => {
                selectLength(value as LessonLength);
                if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
              }}
            />
          )}
          <span className="length-hint">
            {customText
              ? '粘贴的文本已合并多余空白'
              : session.status === 'idle'
                ? '按下任意字符键即开始计时'
                : '练习进行中 · Esc 可重置'}
          </span>
        </div>

        <div className="metrics-strip" aria-label="实时打字指标">
          <div className="metric">
            <span className="metric-label">WPM</span>
            <strong className="metric-value">{metrics.wpm || '—'}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">准确率</span>
            <strong className="metric-value">
              {session.keystrokes > 0 ? `${Math.round(metrics.accuracy)}%` : '100%'}
            </strong>
          </div>
          <div className="metric">
            <span className="metric-label">用时</span>
            <strong className="metric-value">{(metrics.elapsedMs / 1000).toFixed(1)}s</strong>
          </div>
          <div className="metric">
            <span className="metric-label">进度</span>
            <strong className="metric-value">{Math.round(metrics.progress * 100)}%</strong>
          </div>
        </div>
      </div>

      <div className="progress-rail" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${metrics.progress * 100}%` }} />
      </div>
    </section>
  );
}
