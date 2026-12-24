import { lazy, Suspense, useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { ConfigProvider, monoTheme, zhCN } from '@pika-lab/react';
import { usePracticeKeyboard } from './hooks/usePracticeKeyboard';
import { getPikaThemeOverrides, pikaComponentOptions, pikaFonts } from './theme/pika';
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
      fonts={pikaFonts}
      themeOverrides={getPikaThemeOverrides(themeMode)}
      componentOptions={pikaComponentOptions}
    >
      <div
        className="app-root"
        onPointerDown={event => {
          const el = event.target as HTMLElement;
          if (el.closest('button, input, textarea, select, [role="radiogroup"], .p-scroll-area')) return;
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
            <span>HHKB Typist · 无刻与 Topre 手感练习室</span>
            <span>设置、映射与成绩仅保存在本地浏览器</span>
          </footer>
        </div>

        <Suspense fallback={null}>
          <AppModals />
        </Suspense>
      </div>
    </ConfigProvider>
  );
}
