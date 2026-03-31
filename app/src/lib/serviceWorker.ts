/**
 * Service Worker Registration
 * Background sync ve offline support için
 */

export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!('serviceWorker' in navigator)) {
    console.warn('⚠️ Service Worker not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });

    // Update found
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;

      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {

            // Notify user about update
            if (window.confirm('Yeni güncelleme mevcut. Sayfayı yenilemek ister misiniz?')) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
              window.location.reload();
            }
          }
        });
      }
    });

    // Listen for messages from service worker
    navigator.serviceWorker.addEventListener('message', (event) => {

      if (event.data.type === 'BACKGROUND_SYNC') {
        // Trigger sync in main thread
        window.dispatchEvent(new CustomEvent('background-sync', {
          detail: { timestamp: event.data.timestamp }
        }));
      }
    });

    // Check for updates periodically (every 1 hour)
    setInterval(() => {
      registration.update();
    }, 60 * 60 * 1000);

    return registration;
  } catch (error) {
    console.error('❌ Service Worker registration failed:', error);
    return null;
  }
};

/**
 * Unregister service worker
 */
export const unregisterServiceWorker = async (): Promise<boolean> => {
  if (!('serviceWorker' in navigator)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      const success = await registration.unregister();

      return success;
    }
    return false;
  } catch (error) {
    console.error('❌ Service Worker unregistration failed:', error);
    return false;
  }
};

/**
 * Request background sync
 */
export const requestBackgroundSync = async (tag: string = 'sync-data'): Promise<void> => {
  if (!('serviceWorker' in navigator)) {
    console.warn('⚠️ Background Sync not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    // @ts-ignore - sync API may not be in types
    if ('sync' in registration) {
      // @ts-ignore
      await registration.sync.register(tag);

    }
  } catch (error) {
    console.error('❌ Background sync request failed:', error);
  }
};

/**
 * Send message to service worker
 */
export const sendMessageToSW = async (message: any): Promise<void> => {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if (registration.active) {
      registration.active.postMessage(message);
    }
  } catch (error) {
    console.error('❌ Failed to send message to Service Worker:', error);
  }
};

/**
 * Check if service worker is active
 */
export const isServiceWorkerActive = (): boolean => {
  return !!(navigator.serviceWorker && navigator.serviceWorker.controller);
};
