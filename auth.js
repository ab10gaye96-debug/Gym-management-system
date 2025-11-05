// Authentication & Authorization System

// Check if user is logged in
const loggedInStaff = sessionStorage.getItem('loggedInStaff');
if (!loggedInStaff) {
    window.location.href = 'login.html';
}

const currentUser = JSON.parse(loggedInStaff);

// Load custom permissions if user has them
if (currentUser.customPermissions) {
    // Override default permissions with custom ones
    permissions[currentUser.role] = currentUser.customPermissions;
}

// Display user info
window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('staffName').textContent = currentUser.name;
    document.getElementById('staffRole').textContent = currentUser.role;
    
    // Apply role-based restrictions
    applyRolePermissions();
});

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

// Role-based permissions
const permissions = {
    Owner: {
        canViewFinancials: true,
        canManageStaff: true,
        canDeleteMembers: true,
        canViewReports: true,
        canManageInventory: true,
        canManageSettings: true,
        canManageContracts: true,
        canViewAnalytics: true,
        fullAccess: true
    },
    Manager: {
        canViewFinancials: true,
        canManageStaff: false,
        canDeleteMembers: true,
        canViewReports: true,
        canManageInventory: true,
        canManageSettings: false,
        canManageContracts: true,
        canViewAnalytics: true,
        fullAccess: false
    },
    Receptionist: {
        canViewFinancials: false,
        canManageStaff: false,
        canDeleteMembers: false,
        canViewReports: false,
        canManageInventory: true,
        canManageSettings: false,
        canManageContracts: false,
        canViewAnalytics: false,
        fullAccess: false
    },
    Trainer: {
        canViewFinancials: false,
        canManageStaff: false,
        canDeleteMembers: false,
        canViewReports: false,
        canManageInventory: false,
        canManageSettings: false,
        canManageContracts: false,
        canViewAnalytics: false,
        fullAccess: false
    }
};

function hasPermission(permission) {
    return permissions[currentUser.role][permission] === true;
}

function applyRolePermissions() {
    const userPermissions = permissions[currentUser.role];
    
    // Hide sections based on role
    if (!userPermissions.canViewFinancials) {
        hideSection('payments');
        hideSection('reports');
        hideSection('analytics');
        hideSection('inventory');
    }
    
    if (!userPermissions.canManageStaff) {
        hideSection('staff');
    }
    
    if (!userPermissions.canManageSettings) {
        hideSection('settings');
    }
    
    if (!userPermissions.canManageContracts) {
        hideSection('contracts');
    }
    
    if (!userPermissions.canViewAnalytics) {
        hideSection('analytics');
    }
    
    // Trainers only see their relevant sections
    if (currentUser.role === 'Trainer') {
        const allowedSections = ['dashboard', 'members', 'attendance', 'classes', 'workouts', 'mealplans', 'injuries', 'ratings'];
        document.querySelectorAll('.nav-btn').forEach(btn => {
            if (!allowedSections.includes(btn.dataset.section)) {
                btn.style.display = 'none';
            }
        });
    }
    
    // Receptionists see limited sections
    if (currentUser.role === 'Receptionist') {
        const allowedSections = ['dashboard', 'members', 'trainers', 'attendance', 'classes', 'bookings', 'lockers', 'inventory'];
        document.querySelectorAll('.nav-btn').forEach(btn => {
            if (!allowedSections.includes(btn.dataset.section)) {
                btn.style.display = 'none';
            }
        });
    }
    
    // Hide delete buttons for non-authorized users
    if (!userPermissions.canDeleteMembers) {
        setTimeout(() => {
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.style.display = 'none';
            });
        }, 1000);
    }
}

function hideSection(sectionName) {
    const btn = document.querySelector(`[data-section="${sectionName}"]`);
    if (btn) {
        btn.style.display = 'none';
    }
}

// Activity logging
function logActivity(action, details) {
    const activityLog = JSON.parse(localStorage.getItem('activityLog')) || [];
    
    activityLog.push({
        id: Date.now(),
        user: currentUser.name,
        role: currentUser.role,
        action: action,
        details: details,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 1000 activities
    if (activityLog.length > 1000) {
        activityLog.shift();
    }
    
    localStorage.setItem('activityLog', JSON.stringify(activityLog));
}

// Session timeout (30 minutes)
let sessionTimeout;
function resetSessionTimeout() {
    clearTimeout(sessionTimeout);
    sessionTimeout = setTimeout(() => {
        alert('Session expired due to inactivity. Please login again.');
        logout();
    }, 30 * 60 * 1000); // 30 minutes
}

// Reset timeout on user activity
document.addEventListener('click', resetSessionTimeout);
document.addEventListener('keypress', resetSessionTimeout);
resetSessionTimeout();

// Export for use in other scripts
window.currentUser = currentUser;
window.hasPermission = hasPermission;
window.logActivity = logActivity;
