import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Clock } from 'lucide-react';
import { Button, Input, Modal, Tag } from '@pika-lab/react';
import { normalizePassage } from '../lib/typing';
import { activeModalAtom, applyCustomPassage, customPassagesAtom, selectedCustomAtom } from '../state/store';

export function CustomTextModal() {
  const activeModal = useAtomValue(activeModalAtom);
  const show = activeModal === 'custom';
  return <CustomModalContent key={show ? 'open' : 'closed'} show={show} />;
}

function CustomModalContent({ show }: { show: boolean }) {
  const customPassages = useAtomValue(customPassagesAtom);
  const selectedCustom = useAtomValue(selectedCustomAtom);
  const setModal = useSetAtom(activeModalAtom);
  const [draft, setDraft] = useState(() => (show ? (selectedCustom ?? '') : ''));
  const clean = normalizePassage(draft);

  const close = () => setModal('none');
  const apply = (text: string) => {
    if (applyCustomPassage(text)) close();
  };

  return (
    <Modal
      action={
        <>
          <Button onClick={close} secondary>
            取消
          </Button>
          <Button disabled={clean.length === 0} onClick={() => apply(draft)} type="accent">
            开始练习
          </Button>
        </>
      }
      className="app-modal custom-modal"
      footer={`规范化后 ${Array.from(clean).length} 个字符 · 多余空白与换行会自动合并为单个空格`}
      preset="card"
      show={show}
      title="自定义练习文本"
      onUpdateShow={open => setModal(open ? 'custom' : 'none')}
    >
      <div className="modal-stack">
        <Input
          aria-label="自定义练习文本"
          autosize={{ minRows: 5, maxRows: 10 }}
          clearable
          maxLength={2000}
          placeholder="粘贴或输入你想练习的代码、句子或段落…"
          showCount
          type="textarea"
          value={draft}
          onUpdateValue={setDraft}
        />

        {customPassages.length > 0 && (
          <div className="recent-custom">
            <div className="recent-custom-header">
              <Clock size={14} aria-hidden="true" />
              <span>最近使用（点击直接练习）</span>
            </div>
            <div className="recent-custom-list">
              {customPassages.map(item => (
                <button className="recent-custom-item" key={item} onClick={() => apply(item)} type="button">
                  <span className="recent-custom-preview">{item.slice(0, 96)}</span>
                  <Tag size="tiny" bordered={false}>
                    {Array.from(item).length}
                  </Tag>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
