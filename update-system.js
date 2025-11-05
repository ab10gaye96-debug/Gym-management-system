// Auto-Update System for AG Gym Management
// This allows you to push updates to all your clients

const UPDATE_CHECK_INTERVAL = 24 * 60 * 60 * 1000; // Check daily
const UPDATE_SERVER_URL = 'https://your-server.com/updates/latest.json'; // Change this to your server

// Current version info
let currentVersion = {
    version: '2.0.0',
    buildNumber: 200,
    releaseDate: '2024-01-15'
};

// License/Subscription info
let licenseInfo = JSON.parse(localStorage.getItem('licenseInfo')) || {
    gymId: generateGymId(),
    gymName: 'AG Gym',
    licenseKey: null,
    subscriptionStatus: 'trial', // trial, active, expired
    expiryDate: null,
    lastUpdateCheck: null,
    autoUpdate: true
};

function generateGymId() {
    return 'GYM-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Save license info
function saveLicenseInfo() {
    localStorage.setItem('licenseInfo', JSON.stringify(licenseInfo));
}

// Check for updates
async function checkForUpdates(manual = false) {
    try {
        // For demo purposes, we'll use a local version.json
        // In production, this would fetch from your server
        const response = await fetch('version.json');
        const latestVersion = await response.json();
        
        licenseInfo.lastUpdateCheck = new Date().toISOString();
        saveLicenseInfo();
        
        if (latestVersion.buildNumber > currentVersion.buildNumber) {
            showUpdateNotification(latestVersion);
            return true;
        } else {
            if (manual) {
                showNotification('✅ You have the latest version!', 'success');
            }
            return false;
        }
    } catch (error) {
        console.error('Update check failed:', error);
        if (manual) {
            showNotification('❌ Could not check for updates. Please check your internet connection.', 'error');
        }
        return false;
    }
}

// Show update notification
function showUpdateNotification(newVersion) {
    const notification = document.createElement('div');
    notification.className = 'update-notification';
    notification.innerHTML = `
        <div class="update-content">
            <h3>🎉 New Update Available!</h3>
            <p><strong>Version ${newVersion.version}</strong> is now available</p>
            <p>You are currently on version ${currentVersion.version}</p>
            <div class="update-actions">
                <button onclick="showUpdateDetails()" class="btn-primary">View Changes</button>
                <button onclick="installUpdate()" class="btn-success">Update Now</button>
                <button onclick="dismissUpdate()" class="btn-secondary">Later</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
}

// Show update details
function showUpdateDetails() {
    fetch('version.json')
        .then(res => res.json())
        .then(data => {
            const modal = document.createElement('div');
            modal.className = 'update-modal';
            modal.innerHTML = `
                <div class="update-modal-content">
                    <span class="close-modal" onclick="closeUpdateModal()">&times;</span>
                    <h2>📋 What's New in Version ${data.version}</h2>
                    <p class="release-date">Released: ${data.releaseDate}</p>
                    
                    <div class="changelog">
                        ${data.changelog.map(release => `
                            <div class="changelog-item">
                                <h3>Version ${release.version} <span class="badge-${release.type}">${release.type}</span></h3>
                                <p class="date">${release.date}</p>
                                <ul>
                                    ${release.changes.map(change => `<li>${change}</li>`).join('')}
                                </ul>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="modal-actions">
                        <button onclick="installUpdate()" class="btn-success">Install Update</button>
                        <button onclick="closeUpdateModal()" class="btn-secondary">Close</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        });
}

// Install update
function installUpdate() {
    const modal = document.createElement('div');
    modal.className = 'update-modal';
    modal.innerHTML = `
        <div class="update-modal-content">
            <h2>🔄 Installing Update...</h2>
            <div class="progress-bar">
                <div class="progress-fill" id="updateProgress"></div>
            </div>
            <p id="updateStatus">Preparing update...</p>
            <p style="color: #999; font-size: 14px;">Please do not close this window</p>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Simulate update process
    let progress = 0;
    const progressBar = document.getElementById('updateProgress');
    const statusText = document.getElementById('updateStatus');
    
    const steps = [
        { progress: 20, text: 'Backing up your data...' },
        { progress: 40, text: 'Downloading update files...' },
        { progress: 60, text: 'Installing new features...' },
        { progress: 80, text: 'Updating database...' },
        { progress: 100, text: 'Finalizing installation...' }
    ];
    
    let currentStep = 0;
    const updateInterval = setInterval(() => {
        if (currentStep < steps.length) {
            progress = steps[currentStep].progress;
            progressBar.style.width = progress + '%';
            statusText.textContent = steps[currentStep].text;
            currentStep++;
        } else {
            clearInterval(updateInterval);
            completeUpdate();
        }
    }, 1000);
}

// Complete update
function completeUpdate() {
    // Update version info
    fetch('version.json')
        .then(res => res.json())
        .then(data => {
            currentVersion = {
                version: data.version,
                buildNumber: data.buildNumber,
                releaseDate: data.releaseDate
            };
            localStorage.setItem('appVersion', JSON.stringify(currentVersion));
            
            // Show success message
            document.querySelector('.update-modal').innerHTML = `
                <div class="update-modal-content">
                    <h2>✅ Update Successful!</h2>
                    <p>AG Gym has been updated to version ${data.version}</p>
                    <p>The application will now reload to apply changes.</p>
                    <button onclick="location.reload()" class="btn-success">Reload Now</button>
                </div>
            `;
            
            // Auto reload after 3 seconds
            setTimeout(() => {
                location.reload();
            }, 3000);
        });
}

// Dismiss update notification
function dismissUpdate() {
    const notification = document.querySelector('.update-notification');
    if (notification) {
        notification.remove();
    }
}

// Close update modal
function closeUpdateModal() {
    const modal = document.querySelector('.update-modal');
    if (modal) {
        modal.remove();
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `toast-notification toast-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize update system
function initUpdateSystem() {
    // Load saved version
    const savedVersion = localStorage.getItem('appVersion');
    if (savedVersion) {
        currentVersion = JSON.parse(savedVersion);
    }
    
    // Check for updates on startup (after 5 seconds)
    setTimeout(() => {
        if (licenseInfo.autoUpdate) {
            checkForUpdates(false);
        }
    }, 5000);
    
    // Set up periodic update checks
    setInterval(() => {
        if (licenseInfo.autoUpdate) {
            checkForUpdates(false);
        }
    }, UPDATE_CHECK_INTERVAL);
    
    // Add version info to footer
    addVersionInfo();
}

// Add version info to page
function addVersionInfo() {
    const versionInfo = document.createElement('div');
    versionInfo.className = 'version-info';
    versionInfo.innerHTML = `
        <span>AG Gym v${currentVersion.version}</span>
        <button onclick="checkForUpdates(true)" class="check-update-btn" title="Check for updates">
            🔄 Check Updates
        </button>
    `;
    document.body.appendChild(versionInfo);
}

// License activation
function activateLicense(licenseKey) {
    // In production, this would validate with your server
    // For demo, we'll just accept any key
    if (licenseKey && licenseKey.length > 10) {
        licenseInfo.licenseKey = licenseKey;
        licenseInfo.subscriptionStatus = 'active';
        licenseInfo.expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(); // 1 year
        saveLicenseInfo();
        showNotification('✅ License activated successfully!', 'success');
        return true;
    } else {
        showNotification('❌ Invalid license key', 'error');
        return false;
    }
}

// Check subscription status
function checkSubscription() {
    if (licenseInfo.subscriptionStatus === 'trial') {
        // Show trial notification
        showNotification('ℹ️ You are using a trial version. Activate license for full features.', 'info');
    } else if (licenseInfo.subscriptionStatus === 'expired') {
        // Show expired notification
        showNotification('⚠️ Your subscription has expired. Please renew to continue using.', 'warning');
    }
}

// Export functions for global use
window.checkForUpdates = checkForUpdates;
window.showUpdateDetails = showUpdateDetails;
window.installUpdate = installUpdate;
window.dismissUpdate = dismissUpdate;
window.closeUpdateModal = closeUpdateModal;
window.activateLicense = activateLicense;
window.currentVersion = currentVersion;
window.licenseInfo = licenseInfo;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initUpdateSystem();
    checkSubscription();
});
