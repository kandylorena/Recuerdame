import { initApp } from './app.js';

if ('serviceWorker' in navigator) {
  // Opcional: registrar service worker para PWA
}

document.addEventListener('DOMContentLoaded', initApp);
