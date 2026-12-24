import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { SlidersHorizontal, Trophy, Volume2, VolumeX, Moon, Sun } from 'lucide-react';
import { Button, Tag, Tooltip } from '@pika-lab/react';
import { activeModalAtom, bestWpmAtom, settingsAtom, themeModeAtom, type ModalKind } from '../state/store';

export function Header() {
  const [themeMode, setThemeMode] = useAtom(themeModeAtom);
  const [settings, setSettings] = useAtom(settingsAtom);
  const bestWpm = useAtomValue(bestWpmAtom);
  const setActiveModal = useSetAtom(activeModalAtom);

  const openModal = (kind: ModalKind) => setActiveModal(kind);

  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <span className="bm-key bm-accent" />
          <span className="bm-key" />
          <span className="bm-key" />
          <span className="bm-key bm-wide" />
          <span className="bm-key" />
        </div>
        <div className="brand-text">
          <div className="brand-title-row">
            <span className="brand-title">HHKB Typist</span>
            <Tag size="tiny" type="accent" bordered={false}>
              无刻 · 60
            </Tag>
          </div>
          <span className="brand-subtitle">Happy Hacking Keyboard 指法练习室</span>
        </div>
      </div>

      <div className="header-actions">
        <div className="pb-pill" title="本地最佳 WPM（准确率 ≥ 60%）">
          <Trophy size={14} aria-hidden="true" />
          <span>最佳</span>
          <strong>{bestWpm > 0 ? bestWpm : '—'}</strong>
          <span className="pb-unit">WPM</span>
        </div>

        <Tooltip content={settings.sound ? '关闭按键音效' : '开启按键音效'}>
          <Button
            aria-label={settings.sound ? '关闭按键音效' : '开启按键音效'}
            circle
            quaternary
            icon={settings.sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            onClick={() => setSettings({ ...settings, sound: !settings.sound })}
          />
        </Tooltip>

        <Tooltip content={themeMode === 'light' ? '切换深色主题' : '切换浅色主题'}>
          <Button
            aria-label={themeMode === 'light' ? '切换深色主题' : '切换浅色主题'}
            circle
            quaternary
            icon={themeMode === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
          />
        </Tooltip>

        <Button
          secondary
          icon={<SlidersHorizontal aria-hidden="true" />}
          size="small"
          onClick={() => openModal('settings')}
        >
          设置
        </Button>
      </div>
    </header>
  );
}
