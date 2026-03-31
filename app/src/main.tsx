import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Service Worker kaydı
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('✅ Service Worker kayıtlı:', registration.scope);

        // Service Worker mesajlarını dinle
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data && event.data.type === 'STOP_LOCATION_TRACKING') {
            // Konum takibini durdur
            import('./services/locationService').then(({ locationService }) => {
              locationService.forceStop();
              console.log('🛑 Konum takibi durduruldu (notification\'dan)');
            });
          }
        });
      })
      .catch((error) => {
        console.error('❌ Service Worker kayıt hatası:', error);
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
