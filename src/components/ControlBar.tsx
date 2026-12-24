import { useAtomValue, useSetAtom } from 'jotai';
import { PenLine, RotateCcw, Shuffle } from 'lucide-react';
import { Button, SegmentedControl, Tag } from '@pika-lab/react';
import { CATEGORY_OPTIONS, LENGTH_OPTIONS, type LessonCategory, type LessonLength } from '../lib/lessons';
import {
  activeModalAtom,
  categoryAtom,
  exitCustomMode,
  lengthAtom,
  metricsAtom,
  nextLesson,
  restartSession,
  selectCategory,
  selectLength,
  selectedCustomAtom,
} from '../state/store';

function blurAfter(event: React.MouseEvent<HTMLButtonElement>) {
  event.currentTarget.blur();
}

export function ControlBar() {
  const category = useAtomValue(categoryAtom);
  const length = useAtomValue(lengthAtom);
  const customText = useAtomValue(selectedCustomAtom);
  const metrics = useAtomValue(metricsAtom);
  const setModal = useSetAtom(activeModalAtom);

  return (
    <section className="control-bar" aria-label="练习设置与实时数据">
      <div className="control-top">
        <SegmentedControl
          aria-label="练习内容分类"
          itemWidth="content"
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
              blurAfter(event);
            }}
            secondary
            size="small"
          >
            自定义
          </Button>
          <Button
            icon={<RotateCcw aria-hidden="true" />}
            onClick={event => {
              restartSession();
              blurAfter(event);
            }}
            secondary
            size="small"
          >
            重练
          </Button>
          <Button
            icon={<Shuffle aria-hidden="true" />}
            onClick={event => {
              nextLesson();
              blurAfter(event);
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
            <span className="custom-mode-chip">
              <Tag type="accent" size="small" closable onClose={() => exitCustomMode()}>
                自定义文本
              </Tag>
            </span>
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
        </div>

        <div className="metrics-strip" aria-label="实时打字指标">
          <div className="metric">
            <span className="metric-label">WPM</span>
            <strong className="metric-value">{metrics.wpm || '—'}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">准确率</span>
            <strong className="metric-value">
              {metrics.accuracy}
              <small>%</small>
            </strong>
          </div>
          <div className="metric">
            <span className="metric-label">用时</span>
            <strong className="metric-value">
              {(metrics.elapsedMs / 1000).toFixed(1)}
              <small>s</small>
            </strong>
          </div>
          <div className="metric">
            <span className="metric-label">进度</span>
            <strong className="metric-value">
              {Math.round(metrics.progress * 100)}
              <small>%</small>
            </strong>
          </div>
        </div>
      </div>

      <div className="control-progress" aria-hidden="true">
        <div className="control-progress-fill" style={{ width: `${metrics.progress * 100}%` }} />
      </div>
    </section>
  );
}
