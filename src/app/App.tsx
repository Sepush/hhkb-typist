import { lazy, Suspense, useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { ConfigProvider, monoTheme, zhCN } from '@pika-lab/react';
import { themeModeAtom } from './store';
import { getPikaThemeOverrides, pikaComponentOptions, pikaFonts } from './theme/pika';
import { usePracticeKeyboard } from '../features/practice/hooks/usePracticeKeyboard';
import { Header } from '../components/Header';
import { ControlBar } from '../features/practice/ui/ControlBar';
import { TypingArea } from '../features/practice/ui/TypingArea';
import { HhkbKeyboard } from '../features/keyboard/ui/HhkbKeyboard';

const AppModals = lazy(() => import('./AppModals'));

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
      <div className="app-root" onPointerDown={handleRootPointerDown}>
        <div className="app-container">
          <Header />
          <main className="main-stack">
            <ControlBar />
            <TypingArea />
            <HhkbKeyboard />
          </main>
          <footer className="site-footer">
            <span>HHKB Typist · 无刻指法练习</span>
            <span>本地运行 · 数据仅保存在浏览器</span>
          </footer>
        </div>

        <Suspense fallback={null}>
          <AppModals />
        </Suspense>
      </div>
    </ConfigProvider>
  );
}

function handleRootPointerDown(event: React.PointerEvent<HTMLDivElement>) {
  const el = event.target as HTMLElement;
  if (el.closest('button, input, textarea, select, [role="radiogroup"], .p-scroll-area')) return;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
