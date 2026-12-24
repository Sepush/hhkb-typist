import { lazy, Suspense, useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { ConfigProvider, monoTheme, zhCN } from '@pika-lab/react';
import { usePracticeKeyboard } from './hooks/usePracticeKeyboard';
import { themeModeAtom } from './state/store';
import { Header } from './components/Header';
import { ControlBar } from './components/ControlBar';
import { TypingPanels } from './components/TypingPanels';
import { HhkbKeyboard } from './components/HhkbKeyboard';

const AppModals = lazy(() => import('./components/AppModals'));

export function App() {
  const themeMode = useAtomValue(themeModeAtom);
  usePracticeKeyboard();

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    document.documentElement.style.colorScheme = themeMode;
  }, [themeMode]);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={monoTheme}
      themeMode={themeMode}
      themeOverrides={{
        '--p-common-border-radius': '9px',
        '--p-seed-accent': '#d95736',
        '--p-seed-accent-hover': '#e46949',
        '--p-seed-accent-pressed': '#c34828',
        '--p-seed-accent-suppl': '#d95736',
      }}
    >
      <div
        className="app-root"
        onPointerDown={event => {
          const el = event.target as HTMLElement;
          if (el.closest('button, input, textarea, select, [role="radiogroup"]')) return;
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        }}
      >
        <div className="app-container">
          <Header />
          <main className="main-stack">
            <ControlBar />
            <TypingPanels />
            <HhkbKeyboard />
          </main>
          <footer className="site-footer">
            <span>HHKB Typist · 为无刻与 Topre 手感而生</span>
            <span>所有数据保存在本地浏览器 · 无需联网</span>
          </footer>
        </div>

        <Suspense fallback={null}>
          <AppModals />
        </Suspense>
      </div>
    </ConfigProvider>
  );
}
