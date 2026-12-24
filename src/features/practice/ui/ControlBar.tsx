import { useAtomValue, useSetAtom } from 'jotai';
import { PenLine, Shuffle } from 'lucide-react';
import { Button, SegmentedControl, Tag } from '@pika-lab/react';
import { activeModalAtom } from '../../../app/store';
import { CATEGORY_OPTIONS, LENGTH_OPTIONS, type LessonCategory, type LessonLength } from '../model/lessons';
import {
  categoryAtom,
  exitCustomMode,
  lengthAtom,
  selectCategory,
  selectLength,
  selectedCustomAtom,
} from '../model/practiceStore';
import { startNextPractice } from '../../../app/actions';

export function ControlBar() {
  const category = useAtomValue(categoryAtom);
  const setModal = useSetAtom(activeModalAtom);

  const handleCategory = (value: string) => {
    selectCategory(value as LessonCategory);
    blurActiveElement();
  };

  const handleCustom = (event: React.MouseEvent<HTMLButtonElement>) => {
    setModal('custom');
    event.currentTarget.blur();
  };

  const handleNext = (event: React.MouseEvent<HTMLButtonElement>) => {
    startNextPractice();
    event.currentTarget.blur();
  };

  return (
    <section className="control-bar" aria-label="练习设置">
      <div className="control-top">
        <SegmentedControl
          aria-label="练习内容分类"
          itemWidth="content"
          options={CATEGORY_OPTIONS}
          size="small"
          value={category}
          onUpdateValue={handleCategory}
        />

        <div className="control-buttons">
          <Button icon={<PenLine aria-hidden="true" />} onClick={handleCustom} secondary size="small">
            自定义
          </Button>
          <Button icon={<Shuffle aria-hidden="true" />} onClick={handleNext} size="small" type="accent">
            换一篇
          </Button>
        </div>
      </div>

      <div className="control-bottom">
        <LengthSelector />
      </div>
    </section>
  );
}

function LengthSelector() {
  const length = useAtomValue(lengthAtom);
  const customText = useAtomValue(selectedCustomAtom);

  if (customText) {
    return (
      <div className="length-area">
        <Tag type="accent" size="small" closable onClose={() => exitCustomMode()}>
          自定义文本
        </Tag>
      </div>
    );
  }

  const handleLength = (value: string) => {
    selectLength(value as LessonLength);
    blurActiveElement();
  };

  return (
    <div className="control-bottom-inner">
      <SegmentedControl
        aria-label="练习篇幅"
        itemWidth="content"
        options={LENGTH_OPTIONS}
        size="small"
        value={length}
        onUpdateValue={handleLength}
      />
    </div>
  );
}

function blurActiveElement() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
