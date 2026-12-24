import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { Banner, Button, Modal, Select, SegmentedControl, Tag } from '@pika-lab/react';
import {
  MAPPING_PRESET_OPTIONS,
  fetchBrowserLayoutMap,
  getEffectiveOverrides,
  mergeBrowserLayout,
  semanticLabel,
  type MappingPreset,
} from '../lib/mapping';
import { getExpectedKeyForCode } from '../lib/keyboard';
import { activeModalAtom, appStore, lastKeyAtom, mappingProfileAtom } from '../state/store';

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
          <p className="field-hint">
            默认「自动检测」无需手动设置：每次按键都会对比物理键位（code）与系统实际输出（key），自动学习改键软件、macOS
            修饰键映射或系统布局。
          </p>
        </div>

        <Banner
          showIcon
          title={
            profile.preset === 'auto'
              ? `当前字符布局：${profile.layoutName}`
              : `正在使用预设：${MAPPING_PRESET_OPTIONS.find(o => o.value === profile.preset)?.label}`
          }
          type={isAuto ? 'info' : 'warning'}
        >
          {isAuto
            ? `已学习 ${learnedEntries.length} 项自定义重映射。下方「实时按键」可用来测试 Caps Lock、Control、Option、Command。`
            : '手动预设生效期间不会自动改写映射，切回「自动检测」即可恢复已学习的记录。'}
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
            <label className="field-label">已学习到的键位重映射</label>
            {learnedEntries.length > 0 && (
              <Button
                icon={<Trash2 aria-hidden="true" />}
                onClick={() => appStore.set(mappingProfileAtom, { ...profile, learned: {} })}
                size="tiny"
                text
              >
                清空学习记录
              </Button>
            )}
          </div>
          {learnedEntries.length === 0 ? (
            <div className="empty-remap-box">
              暂无自定义改键。若你把 Caps Lock 改成了 Control 或 Esc，按一下它就会出现在这里。
            </div>
          ) : (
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
          )}
        </div>

        <div className={`manual-remap-box ${isAuto ? '' : 'is-disabled'}`}>
          <label className="field-label">手动添加映射（切换至自动检测可编辑）</label>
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
            重新读取系统布局
          </Button>
          {notice && <span className="inline-notice">{notice}</span>}
        </div>
      </div>
    </Modal>
  );
}
