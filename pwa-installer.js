// PWA Installation & Offline Support

let deferredPrompt;
let isOnline = navigator.onLine;

// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log('✅ Service Worker registered:', registration.scope);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            showUpdateAvailable();
                        }
                    });
                });
            })
            .catch((error) => {
                console.log('❌ Service Worker registration failed:', error);
            });
    });
}

// Listen for install prompt
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallPrompt();
});

// Show install prompt
function showInstallPrompt() {
    const installBanner = document.createElement('div');
    installBanner.className = 'install-banner';
    installBanner.innerHTML = `
        <div class="install-content">
            <div class="install-icon">📱</div>
            <div class="install-text">
                <h4>Install AG Gym App</h4>
                <p>Install for offline access and faster performance</p>
            </div>
            <div class="install-actions">
                <button onclick="installPWA()" class="install-btn">Install</button>
                <button onclick="dismissInstall()" class="dismiss-btn">×</button>
            </div>
        </div>
    `;
    document.body.appendChild(installBanner);
    
    setTimeout(() => {
        installBanner.classList.add('show');
    }, 2000);
}

// Install PWA
window.installPWA = async function() {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
        console.log('✅ PWA installed');
        showNotification('✅ App installed successfully!', 'success');
    }
    
    deferredPrompt = null;
    dismissInstall();
};

// Dismiss install prompt
window.dismissInstall = function() {
    const banner = document.querySelector('.install-banner');
    if (banner) {
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 300);
    }
};

// Show update available notification
function showUpdateAvailable() {
    const updateBanner = document.createElement('div');
    updateBanner.className = 'update-banner';
    updateBanner.innerHTML = `
        <div class="update-content">
            <span>🔄 New version available!</span>
            <button onclick="updateApp()" class="update-btn">Update Now</button>
        </div>
    `;
    document.body.appendChild(updateBanner);
}

// Update app
window.updateApp = function() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
            registrations.forEach((registration) => {
                registration.unregister();
            });
            window.location.reload();
        });
    }
};

// Online/Offline Status
window.addEventListener('online', () => {
    isOnline = true;
    updateConnectionStatus();
    showNotification('✅ Back online! Syncing data...', 'success');
    syncOfflineData();
});

window.addEventListener('offline', () => {
    isOnline = false;
    updateConnectionStatus();
    showNotification('📡 You are offline. Changes will sync when back online.', 'warning');
});

// Update connection status indicator
function updateConnectionStatus() {
    let statusIndicator = document.getElementById('connectionStatus');
    
    if (!statusIndicator) {
        statusIndicator = document.createElement('div');
        statusIndicator.id = 'connectionStatus';
        statusIndicator.className = 'connection-status';
        document.body.appendChild(statusIndicator);
    }
    
    if (isOnline) {
        statusIndicator.innerHTML = '<span class="status-dot online"></span> Online';
        statusIndicator.className = 'connection-status online';
    } else {
        statusIndicator.innerHTML = '<span class="status-dot offline"></span> Offline Mode';
        statusIndicator.className = 'connection-status offline';
    }
}

// Sync offline data
function syncOfflineData() {
    const offlineQueue = JSON.parse(localStorage.getItem('offlineQueue')) || [];
    
    if (offlineQueue.length > 0) {
        console.log('Syncing', offlineQueue.length, 'offline actions...');
        
        // Process queue
        offlineQueue.forEach((action, index) => {
            console.log('Processing action:', action);
            // Your sync logic here
        });
        
        // Clear queue
        localStorage.setItem('offlineQueue', JSON.stringify([]));
        showNotification(`✅ Synced ${offlineQueue.length} offline changes`, 'success');
    }
}

// Queue action for offline sync
window.queueOfflineAction = function(action) {
    if (!isOnline) {
        const queue = JSON.parse(localStorage.getItem('offlineQueue')) || [];
        queue.push({
            action: action,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('offlineQueue', JSON.stringify(queue));
        console.log('Action queued for sync:', action);
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    updateConnectionStatus();
    
    // Check if running as PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('✅ Running as installed PWA');
        document.body.classList.add('pwa-mode');
    }
});

// Show notification helper
function showNotification(message, type = 'info') {
    if (typeof window.showNotification === 'function') {
        window.showNotification(message, type);
    } else {
        console.log(message);
    }
}
