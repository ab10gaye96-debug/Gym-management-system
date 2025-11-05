// Service Worker for AG Gym - Enables Offline Functionality
const CACHE_NAME = 'ag-gym-v2.0.0';
const OFFLINE_URL = 'offline.html';

// Files to cache for offline use
const CACHE_FILES = [
  '/',
  '/login.html',
  '/index.html',
  '/mobile.html',
  '/styles.css',
  '/app.js',
  '/auth.js',
  '/navigation.js',
  '/advanced-features.js',
  '/extra-features.js',
  '/business-features.js',
  '/update-system.js',
  '/mobile-styles.css',
  '/mobile-app.js',
  '/version.json',
  '/manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching files');
        return cache.addAll(CACHE_FILES);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Strategy: Network First, Fall back to Cache
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin) && 
      !event.request.url.includes('cdnjs.cloudflare.com') &&
      !event.request.url.includes('cdn.jsdelivr.net')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone the response
        const responseClone = response.clone();
        
        // Update cache with new response
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        
        return response;
      })
      .catch(() => {
        // Network failed, try cache
        return caches.match(event.request)
          .then((response) => {
            if (response) {
              return response;
            }
            
            // If not in cache and it's a navigation request, show offline page
            if (event.request.mode === 'navigate') {
              return caches.match(OFFLINE_URL);
            }
          });
      })
  );
});

// Background Sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background sync:', event.tag);
  
  if (event.tag === 'sync-data') {
    event.waitUntil(syncOfflineData());
  }
});

// Sync offline data when back online
async function syncOfflineData() {
  try {
    // Get offline queue from IndexedDB or localStorage
    const offlineQueue = JSON.parse(localStorage.getItem('offlineQueue')) || [];
    
    if (offlineQueue.length > 0) {
      console.log('[Service Worker] Syncing', offlineQueue.length, 'offline actions');
      
      // Process each queued action
      for (const action of offlineQueue) {
        // Process the action (this would be customized based on your needs)
        console.log('[Service Worker] Processing:', action);
      }
      
      // Clear the queue
      localStorage.setItem('offlineQueue', JSON.stringify([]));
      
      // Notify the app
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({
            type: 'SYNC_COMPLETE',
            count: offlineQueue.length
          });
        });
      });
    }
  } catch (error) {
    console.error('[Service Worker] Sync failed:', error);
  }
}

// Push Notifications (for future use)
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'AG Gym Notification';
  const options = {
    body: data.body || 'You have a new notification',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    vibrate: [200, 100, 200],
    data: data
  };
  
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow(event.notification.data.url || '/')
  );
});
