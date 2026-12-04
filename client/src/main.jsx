import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initPwaListeners } from './utils/pwaInstall';
import { THEME_STORAGE_KEY } from './context/ThemeContext';
import './styles/index.css';

// Apply saved theme immediately before first React paint to prevent theme flash.
const initialTheme =
  window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
document.documentElement.setAttribute('data-theme', initialTheme);
document.documentElement.style.colorScheme = initialTheme;

initPwaListeners();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {
        // Service worker registration is progressive; ignore errors on unsupported hosts.
      });
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
