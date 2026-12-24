import { useState } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { Trash2 } from 'lucide-react';
import { Button, Kbd, Modal, ScrollArea, SegmentedControl, Switch, Tag } from '@pika-lab/react';
import {
  activeModalAtom,
  appStore,
  bestWpmAtom,
  clearHistory,
  historyAtom,
  settingsAtom,
  type ViewLayout,
} from '../state/store';

export function SettingsModal() {
  const activeModal = useAtomValue(activeModalAtom);
  const [settings, setSettings] = useAtom(settingsAtom);
  const history = useAtomValue(historyAtom);
  const bestWpm = useAtomValue(bestWpmAtom);
  const setModal = useSetAtom(activeModalAtom);
  const [confirmClear, setConfirmClear] = useState(false);

  const show = activeModal === 'settings';

  return (
    <Modal
      action={
        <Button onClick={() => setModal('none')} type="accent">
          完成
        </Button>
      }
      className="app-modal settings-modal"
      preset="card"
      show={show}
      title="设置"
      onUpdateShow={open => {
        setModal(open ? 'settings' : 'none');
        if (!open) setConfirmClear(false);
      }}
    >
      <div className="modal-stack">
        <div className="setting-row">
          <span className="setting-title">按键音效</span>
          <Switch
            aria-label="按键音效"
            value={settings.sound}
            onUpdateValue={value => setSettings({ ...settings, sound: Boolean(value) })}
          />
        </div>

        <div className="setting-row">
          <span className="setting-title">面板排列</span>
          <SegmentedControl
            aria-label="面板排列方向"
            options={[
              { label: '上下', value: 'stack' },
              { label: '左右', value: 'split' },
            ]}
            size="small"
            value={settings.viewLayout}
            onUpdateValue={value => setSettings({ ...settings, viewLayout: value as ViewLayout })}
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

        {history.length > 0 ? (
          <>
            <ScrollArea aria-label="练习记录" className="modal-list-scroll" size="small">
              <div className="history-list">
                {history.map(item => (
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
            <Button
              icon={<Trash2 aria-hidden="true" />}
              onClick={() => {
                if (!confirmClear) {
                  setConfirmClear(true);
                  return;
                }
                clearHistory(appStore);
                setConfirmClear(false);
              }}
              size="small"
              text
              type={confirmClear ? 'error' : 'default'}
            >
              {confirmClear ? '确认清空' : '清空记录'}
            </Button>
          </>
        ) : null}
      </div>
    </Modal>
  );
}
