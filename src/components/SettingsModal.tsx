import { useState } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { Trash2 } from 'lucide-react';
import { Button, Kbd, Modal, SegmentedControl, Switch, Tag } from '@pika-lab/react';
import {
  activeModalAtom,
  appStore,
  bestWpmAtom,
  clearHistory,
  historyAtom,
  settingsAtom,
  type Colorway,
  type LegendMode,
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
      title="练习设置"
      onUpdateShow={open => {
        setModal(open ? 'settings' : 'none');
        if (!open) setConfirmClear(false);
      }}
    >
      <div className="modal-stack">
        <div className="setting-row">
          <div className="setting-info">
            <strong>Topre 风格按键音效</strong>
            <span>使用 Web Audio 实时合成低沉「thock」，不加载外部音频。</span>
          </div>
          <Switch
            aria-label="按键音效"
            value={settings.sound}
            onUpdateValue={value => setSettings({ ...settings, sound: Boolean(value) })}
          />
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong>下一键位置提示</strong>
            <span>在无刻键帽上用呼吸光圈标出下一个目标字符对应的物理按键（含 Shift）。</span>
          </div>
          <Switch
            aria-label="下一键位置提示"
            value={settings.targetHint}
            onUpdateValue={value => setSettings({ ...settings, targetHint: Boolean(value) })}
          />
        </div>

        <div className="field-group">
          <label className="field-label">键帽刻字模式</label>
          <SegmentedControl
            aria-label="键帽刻字模式"
            block
            options={[
              { label: '无刻（纯空白）', value: 'blank' },
              { label: '微刻（淡字）', value: 'subtle' },
              { label: '全刻（完整字符）', value: 'full' },
            ]}
            size="small"
            value={settings.legendMode}
            onUpdateValue={value => setSettings({ ...settings, legendMode: value as LegendMode })}
          />
        </div>

        <div className="field-group">
          <label className="field-label">键盘外壳与键帽配色</label>
          <SegmentedControl
            aria-label="键盘外壳配色"
            block
            options={[
              { label: '墨灰 Charcoal', value: 'charcoal' },
              { label: '象牙白 Ivory', value: 'ivory' },
            ]}
            size="small"
            value={settings.colorway}
            onUpdateValue={value => setSettings({ ...settings, colorway: value as Colorway })}
          />
        </div>

        <div className="field-group">
          <label className="field-label">输入内容与待输入内容排列</label>
          <SegmentedControl
            aria-label="面板排列方向"
            block
            options={[
              { label: '上下分栏', value: 'stack' },
              { label: '左右对照', value: 'split' },
            ]}
            size="small"
            value={settings.viewLayout}
            onUpdateValue={value => setSettings({ ...settings, viewLayout: value as ViewLayout })}
          />
          <p className="field-hint">两个面板始终独立显示「实际输入」与「目标文本」，方便对比错误位置。</p>
        </div>

        <div className="shortcut-box">
          <div className="shortcut-line">
            <Kbd>Tab</Kbd>
            <span>重练当前文本（清空进度并重新计时）</span>
          </div>
          <div className="shortcut-line">
            <Kbd>Esc</Kbd>
            <span>立即重置当前文本</span>
          </div>
          <div className="shortcut-line">
            <Kbd>Enter</Kbd>
            <span>完成一篇后换下一篇</span>
          </div>
          <div className="shortcut-line">
            <Kbd>⌫</Kbd>
            <span>退格删除上一个输入字符</span>
          </div>
        </div>

        <div className="history-box">
          <div className="field-row-between">
            <label className="field-label">本地练习记录（{history.length}）</label>
            <span className="history-best">
              历史最佳 WPM：<strong>{bestWpm || '—'}</strong>
            </span>
          </div>
          {history.length > 0 ? (
            <div className="history-list">
              {history.slice(0, 5).map(item => (
                <div className="history-item" key={item.id}>
                  <Tag size="tiny" bordered={false}>
                    {item.category}
                  </Tag>
                  <strong>{item.wpm} WPM</strong>
                  <span>{item.accuracy}% 准确率</span>
                  <span className="history-time">{(item.elapsedMs / 1000).toFixed(1)}s</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="field-hint">还没有完整完成的练习记录，完成一篇后会自动保存在浏览器本地。</p>
          )}
          {history.length > 0 && (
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
              {confirmClear ? '再次点击确认清空成绩' : '清空本地练习记录'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
