import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { SlidersHorizontal, Trophy, Volume2, VolumeX, Moon, Sun } from 'lucide-react';
import { Button, Tag, Tooltip } from '@pika-lab/react';
import { activeModalAtom, patchSettings, settingsAtom, themeModeAtom, type ModalKind } from '../app/store';
import { bestWpmAtom } from '../features/practice/model/practiceStore';

export function Header() {
  const [themeMode, setThemeMode] = useAtom(themeModeAtom);
  const settings = useAtomValue(settingsAtom);
  const bestWpm = useAtomValue(bestWpmAtom);
  const setActiveModal = useSetAtom(activeModalAtom);

  const openModal = (kind: ModalKind) => setActiveModal(kind);

  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="25" height="25" fill="currentColor">
            <rect x="10" y="9" width="10" height="46" rx="1.5" />
            <rect x="27" y="9" width="10" height="46" rx="1.5" />
            <rect x="44" y="9" width="10" height="46" rx="1.5" />
            <path d="M18 20h11v10H18z" />
            <path d="M35 34h11v10H35z" />
          </svg>
        </div>
        <div className="brand-text">
          <div className="brand-title-row">
            <span className="brand-title">HHKB Typist</span>
            <Tag size="tiny" type="accent" bordered={false}>
              无刻 · 60
            </Tag>
          </div>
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
            onClick={() => patchSettings({ sound: !settings.sound })}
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
