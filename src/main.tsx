import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'jotai';
import { appStore } from './app/store';
import { App } from './app/App';
import './styles/base.css';
import './styles/typing.css';
import './styles/keyboard.css';
import './styles/modals.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={appStore}>
      <App />
    </Provider>
  </StrictMode>,
);
