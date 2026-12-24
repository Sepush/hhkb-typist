import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Trash2 } from 'lucide-react';
import { Button, Kbd, Modal, ScrollArea, Switch, Tag } from '@pika-lab/react';
import { activeModalAtom, patchSettings, settingsAtom } from '../../../app/store';
import { bestWpmAtom, clearHistory, historyAtom } from '../../practice/model/practiceStore';

export function SettingsModal() {
  const activeModal = useAtomValue(activeModalAtom);
  return <SettingsModalContent show={activeModal === 'settings'} />;
}

function SettingsModalContent({ show }: { show: boolean }) {
  const settings = useAtomValue(settingsAtom);
  const history = useAtomValue(historyAtom);
  const bestWpm = useAtomValue(bestWpmAtom);
  const setModal = useSetAtom(activeModalAtom);
  const [confirmClear, setConfirmClear] = useState(false);

  const close = () => {
    setModal('none');
    setConfirmClear(false);
  };

  return (
    <Modal
      action={
        <Button onClick={close} type="accent">
          完成
        </Button>
      }
      className="app-modal settings-modal"
      preset="card"
      show={show}
      title="设置"
      onUpdateShow={open => setModal(open ? 'settings' : 'none')}
    >
      <div className="modal-stack">
        <div className="setting-row">
          <span className="setting-title">按键音效</span>
          <Switch
            aria-label="按键音效"
            value={settings.sound}
            onUpdateValue={value => patchSettings({ sound: Boolean(value) })}
          />
        </div>

        <div className="shortcut-list">
          <div>
            <Kbd size="small">Tab</Kbd>
            <span>重练</span>
          </div>
          <div>
            <Kbd size="small">Esc</Kbd>
            <span>重置</span>
          </div>
          <div>
            <Kbd size="small">Enter</Kbd>
            <span>下一篇（完成后）</span>
          </div>
          <div>
            <Kbd size="small" title="Backspace">
              ⌫
            </Kbd>
            <span>退格删除</span>
          </div>
        </div>

        <div className="field-row-between">
          <span className="setting-title">练习记录（{history.length}）</span>
          <span className="history-best">
            最佳 <strong>{bestWpm || '—'}</strong> WPM
          </span>
        </div>

        <HistoryList items={history} />
        {history.length > 0 && (
          <Button
            icon={<Trash2 aria-hidden="true" />}
            onClick={() => handleClear(history.length > 0, confirmClear, setConfirmClear)}
            size="small"
            text
            type={confirmClear ? 'error' : 'default'}
          >
            {confirmClear ? '确认清空' : '清空记录'}
          </Button>
        )}
      </div>
    </Modal>
  );
}

function handleClear(nonEmpty: boolean, confirmed: boolean, setConfirmed: (v: boolean) => void) {
  if (!nonEmpty) return;
  if (!confirmed) {
    setConfirmed(true);
    return;
  }
  clearHistory();
  setConfirmed(false);
}

function HistoryList({
  items,
}: {
  items: Array<{ id: string; category: string; wpm: number; accuracy: number; elapsedMs: number }>;
}) {
  if (items.length === 0) return null;
  return (
    <ScrollArea aria-label="练习记录" className="modal-list-scroll" size="small">
      <div className="history-list">
        {items.map(item => (
          <div className="history-item" key={item.id}>
            <Tag size="tiny" bordered={false}>
              {item.category}
            </Tag>
            <strong>{item.wpm} WPM</strong>
            <span>{item.accuracy}%</span>
            <span className="history-time">{(item.elapsedMs / 1000).toFixed(1)}s</span>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
