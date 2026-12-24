import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { Banner, Button, Modal, ScrollArea, Select, SegmentedControl, Tag } from '@pika-lab/react';
import {
  MAPPING_PRESET_OPTIONS,
  fetchBrowserLayoutMap,
  getEffectiveOverrides,
  mergeBrowserLayout,
  semanticLabel,
  type MappingPreset,
} from '../model/mapping';
import { getExpectedKeyForCode } from '../model/keyboard';
import { activeModalAtom, appStore } from '../../../app/store';
import { lastKeyAtom, mappingProfileAtom } from '../model/keyboardStore';

const PHYSICAL_OPTIONS = [
  { label: 'Caps Lock（外接全尺寸键盘）', value: 'CapsLock' },
  { label: 'ControlLeft（左 Ctrl）', value: 'ControlLeft' },
  { label: 'AltLeft（左 Option）', value: 'AltLeft' },
  { label: 'MetaLeft（左 Command）', value: 'MetaLeft' },
  { label: 'AltRight（右 Option）', value: 'AltRight' },
  { label: 'MetaRight（右 Command）', value: 'MetaRight' },
  { label: 'ShiftLeft（左 Shift）', value: 'ShiftLeft' },
  { label: 'Escape（Esc）', value: 'Escape' },
  { label: 'Tab', value: 'Tab' },
  { label: 'Backspace', value: 'Backspace' },
];

const TARGET_OPTIONS = [
  { label: 'Control（左 Ctrl）', value: 'ControlLeft' },
  { label: 'Caps Lock', value: 'CapsLock' },
  { label: 'Escape（Esc）', value: 'Escape' },
  { label: 'Meta / Command（⌘）', value: 'MetaLeft' },
  { label: 'Alt / Option', value: 'AltLeft' },
  { label: 'Shift', value: 'ShiftLeft' },
  { label: 'Backspace（Delete）', value: 'Backspace' },
  { label: 'Tab', value: 'Tab' },
];

export function MappingModal() {
  const activeModal = useAtomValue(activeModalAtom);
  const profile = useAtomValue(mappingProfileAtom);
  const lastKey = useAtomValue(lastKeyAtom);
  const setModal = useSetAtom(activeModalAtom);
  const [fromCode, setFromCode] = useState('CapsLock');
  const [toSemantic, setToSemantic] = useState('ControlLeft');
  const [notice, setNotice] = useState<string | null>(null);

  const show = activeModal === 'mapping';
  const overrides = getEffectiveOverrides(profile);
  const learnedEntries = Object.entries(profile.learned);
  const isAuto = profile.preset === 'auto';

  const effectiveLabel = (() => {
    if (!lastKey) return '—';
    if (overrides[lastKey.code]) return semanticLabel(overrides[lastKey.code]);
    return getExpectedKeyForCode(lastKey.code) ?? '—';
  })();

  const handleRefreshLayout = async () => {
    const map = await fetchBrowserLayoutMap();
    if (map) {
      const current = appStore.get(mappingProfileAtom);
      const next = mergeBrowserLayout(current, map);
      appStore.set(mappingProfileAtom, next);
      setNotice(`已读取系统字符布局：${next.layoutName}`);
    } else {
      setNotice('当前浏览器不支持直接读取系统布局表（Safari/Firefox 会改用按键采样自动识别）。');
    }
  };

  return (
    <Modal
      action={
        <Button onClick={() => setModal('none')} type="accent">
          完成
        </Button>
      }
      className="app-modal mapping-modal"
      headerExtra={
        <Tag size="small" type={isAuto ? 'primary' : 'warning'}>
          {isAuto ? '自动模式' : '手动预设'}
        </Tag>
      }
      preset="card"
      show={show}
      title="键盘布局与映射"
      onUpdateShow={open => setModal(open ? 'mapping' : 'none')}
    >
      <div className="modal-stack">
        <div className="field-group">
          <label className="field-label">映射模式</label>
          <SegmentedControl
            aria-label="键盘映射预设"
            block
            options={MAPPING_PRESET_OPTIONS}
            size="small"
            value={profile.preset}
            onUpdateValue={value => {
              appStore.set(mappingProfileAtom, { ...profile, preset: value as MappingPreset });
              setNotice(null);
            }}
          />
        </div>

        <Banner
          showIcon
          title={
            profile.preset === 'auto'
              ? `字符布局：${profile.layoutName}`
              : `预设：${MAPPING_PRESET_OPTIONS.find(o => o.value === profile.preset)?.label}`
          }
          type={isAuto ? 'info' : 'warning'}
        >
          {isAuto ? `已学习 ${learnedEntries.length} 项改键` : '手动预设生效中'}
        </Banner>

        <div className="event-monitor-card">
          <div className="monitor-cell">
            <span>物理位置 code</span>
            <code>{lastKey?.code ?? '—'}</code>
          </div>
          <div className="monitor-cell">
            <span>系统输出 key</span>
            <code>{lastKey?.key ?? '—'}</code>
          </div>
          <div className="monitor-cell">
            <span>解析结果</span>
            <code className="accent-code">{effectiveLabel}</code>
          </div>
        </div>

        <div className="field-group">
          <div className="field-row-between">
            <label className="field-label">已学习映射</label>
            {learnedEntries.length > 0 && (
              <Button
                icon={<Trash2 aria-hidden="true" />}
                onClick={() => appStore.set(mappingProfileAtom, { ...profile, learned: {} })}
                size="tiny"
                text
              >
                清空
              </Button>
            )}
          </div>
          {learnedEntries.length === 0 ? (
            <div className="empty-remap">暂无改键记录</div>
          ) : (
            <ScrollArea aria-label="已学习映射" className="modal-list-scroll" size="small">
              <div className="remap-list">
                {learnedEntries.map(([from, to]) => (
                  <div className="remap-item" key={from}>
                    <code>{from}</code>
                    <span className="remap-arrow">→</span>
                    <strong>{semanticLabel(to)}</strong>
                    <Button
                      aria-label={`移除 ${from} 映射`}
                      circle
                      quaternary
                      size="tiny"
                      icon={<X aria-hidden="true" />}
                      onClick={() => {
                        const nextLearned = { ...profile.learned };
                        delete nextLearned[from];
                        appStore.set(mappingProfileAtom, { ...profile, learned: nextLearned });
                      }}
                    />
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className={`manual-remap-box ${isAuto ? '' : 'is-disabled'}`}>
          <label className="field-label">手动映射</label>
          <div className="manual-remap-row">
            <Select
              aria-label="物理按键"
              disabled={!isAuto}
              options={PHYSICAL_OPTIONS}
              size="small"
              value={fromCode}
              onUpdateValue={value => setFromCode(String(value))}
            />
            <span className="manual-arrow">→</span>
            <Select
              aria-label="映射到"
              disabled={!isAuto}
              options={TARGET_OPTIONS}
              size="small"
              value={toSemantic}
              onUpdateValue={value => setToSemantic(String(value))}
            />
            <Button
              disabled={!isAuto}
              icon={<Plus aria-hidden="true" />}
              onClick={() => {
                appStore.set(mappingProfileAtom, {
                  ...profile,
                  learned: { ...profile.learned, [fromCode]: toSemantic },
                });
              }}
              secondary
              size="small"
            >
              添加
            </Button>
          </div>
        </div>

        <div className="mapping-modal-bottom">
          <Button
            icon={<RefreshCw aria-hidden="true" />}
            onClick={handleRefreshLayout}
            size="small"
            secondary
          >
            重读系统布局
          </Button>
          {notice && <span className="inline-notice">{notice}</span>}
        </div>
      </div>
    </Modal>
  );
}
