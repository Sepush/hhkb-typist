import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Clock } from 'lucide-react';
import { Button, Input, Modal, ScrollArea } from '@pika-lab/react';
import { normalizePassage } from '../../practice/model/typing';
import { activeModalAtom } from '../../../app/store';
import {
  applyCustomPassage,
  customPassagesAtom,
  selectedCustomAtom,
} from '../../practice/model/practiceStore';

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
      footer={`${Array.from(clean).length} 字符`}
      preset="card"
      show={show}
      title="自定义文本"
      onUpdateShow={open => setModal(open ? 'custom' : 'none')}
    >
      <div className="modal-stack">
        <Input
          aria-label="自定义练习文本"
          autosize={{ minRows: 5, maxRows: 10 }}
          clearable
          maxLength={2000}
          placeholder="粘贴或输入要练习的文本…"
          type="textarea"
          value={draft}
          onUpdateValue={setDraft}
        />

        {customPassages.length > 0 && (
          <div className="recent-custom">
            <div className="recent-custom-header">
              <Clock size={13} aria-hidden="true" />
              <span>最近</span>
            </div>
            <ScrollArea aria-label="最近自定义文本" className="modal-list-scroll" size="small">
              <div className="recent-custom-list">
                {customPassages.map(item => (
                  <button className="recent-custom-item" key={item} onClick={() => apply(item)} type="button">
                    {item.slice(0, 90)}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </Modal>
  );
}
