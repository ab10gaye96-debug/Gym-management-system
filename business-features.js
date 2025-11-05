// Advanced Business Features

// Activity Log
let activityLog = JSON.parse(localStorage.getItem('activityLog')) || [];

// Staff Management (Enhanced)
let staffUsers = JSON.parse(localStorage.getItem('staffAccounts')) || [];

// Business Settings
let businessSettings = JSON.parse(localStorage.getItem('businessSettings')) || {
    gymName: 'AG Gym',
    address: '',
    phone: '',
    email: '',
    taxRate: 0,
    currency: 'GMD',
    timezone: 'GMT',
    businessHours: {
        monday: '6:00 AM - 10:00 PM',
        tuesday: '6:00 AM - 10:00 PM',
        wednesday: '6:00 AM - 10:00 PM',
        thursday: '6:00 AM - 10:00 PM',
        friday: '6:00 AM - 10:00 PM',
        saturday: '8:00 AM - 8:00 PM',
        sunday: '8:00 AM - 6:00 PM'
    }
};

// Add Staff Management Section to Settings
function initStaffManagement() {
    if (!hasPermission('canManageStaff')) return;
    
    // Check if already initialized
    if (document.getElementById('staffManagementInitialized')) return;
    
    const adminContainer = document.getElementById('adminSettingsContainer');
    if (!adminContainer) return;
    
    const staffManagementHTML = `
        <div id="staffManagementInitialized"></div>
        <div class="form-container">
            <h3>👥 Staff Account Management</h3>
            <p style="color: #666; margin-bottom: 20px;">
                Create user accounts for your staff and set their permissions
            </p>
            <form id="addStaffForm">
                <input type="text" id="newStaffUsername" placeholder="Username (unique)" required>
                <input type="password" id="newStaffPassword" placeholder="Password (min 6 characters)" required minlength="6">
                <input type="text" id="newStaffName" placeholder="Full Name" required>
                <input type="email" id="newStaffEmail" placeholder="Email (optional)">
                <select id="newStaffRole" required onchange="showPermissions()">
                    <option value="">Select Role</option>
                    <option value="Manager">Manager - High Access</option>
                    <option value="Receptionist">Receptionist - Medium Access</option>
                    <option value="Trainer">Trainer - Basic Access</option>
                    <option value="Custom">Custom - Choose Permissions</option>
                </select>
                
                <div id="customPermissions" style="display: none; background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 10px;">
                    <h4 style="margin-bottom: 10px;">Custom Permissions:</h4>
                    <label><input type="checkbox" class="perm-check" data-perm="canViewFinancials"> View Financial Reports</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canManageStaff"> Manage Staff Accounts</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canDeleteMembers"> Delete Members</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canViewReports"> View Reports</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canManageInventory"> Manage Inventory</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canManageSettings"> Manage Settings</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canManageContracts"> Manage Contracts</label><br>
                    <label><input type="checkbox" class="perm-check" data-perm="canViewAnalytics"> View Analytics</label><br>
                </div>
                
                <button type="submit">Create Staff Account</button>
            </form>
            
            <div class="table-container" style="margin-top: 20px;">
                <h4>Staff Accounts (${staffUsers.length} users)</h4>
                <table id="staffAccountsTable">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Email</th>
                            <th>Created</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
            
            <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin-top: 15px;">
                <h4 style="color: #1976d2; margin-bottom: 10px;">ℹ️ Role Permissions Guide:</h4>
                <p style="margin: 5px 0;"><strong>Manager:</strong> Can view financials, reports, analytics. Cannot manage staff or settings.</p>
                <p style="margin: 5px 0;"><strong>Receptionist:</strong> Can register members, check-in, manage bookings. No financial access.</p>
                <p style="margin: 5px 0;"><strong>Trainer:</strong> Can view members, manage workouts, classes. No financial or admin access.</p>
                <p style="margin: 5px 0;"><strong>Custom:</strong> You choose exactly what they can access.</p>
            </div>
        </div>
        
        <div class="form-container">
            <h3>Activity Log</h3>
            <select id="activityFilter">
                <option value="all">All Activities</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
            </select>
            <button onclick="filterActivityLog()" class="action-btn">Filter</button>
            <button onclick="exportActivityLog()" class="action-btn">Export Log</button>
            
            <div class="table-container" style="margin-top: 20px; max-height: 400px; overflow-y: auto;">
                <table id="activityLogTable">
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>User</th>
                            <th>Role</th>
                            <th>Action</th>
                            <th>Details</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
        
        <div class="form-container">
            <h3>🏢 Business Information</h3>
            <form id="businessSettingsForm">
                <input type="text" id="businessName" placeholder="Gym Name" value="${businessSettings.gymName}" required>
                <input type="text" id="businessAddress" placeholder="Full Address" value="${businessSettings.address}">
                <input type="tel" id="businessPhone" placeholder="Phone Number" value="${businessSettings.phone}">
                <input type="email" id="businessEmail" placeholder="Email Address" value="${businessSettings.email}">
                <input type="number" id="taxRate" placeholder="Tax Rate %" step="0.01" value="${businessSettings.taxRate}">
                <select id="timezone">
                    <option value="GMT" ${businessSettings.timezone === 'GMT' ? 'selected' : ''}>GMT</option>
                    <option value="WAT" ${businessSettings.timezone === 'WAT' ? 'selected' : ''}>WAT (West Africa)</option>
                    <option value="EAT" ${businessSettings.timezone === 'EAT' ? 'selected' : ''}>EAT (East Africa)</option>
                </select>
                <button type="submit">Save Business Information</button>
            </form>
        </div>
        
        <div class="form-container">
            <h3>🕐 Business Hours</h3>
            <form id="businessHoursForm">
                <label>Monday:</label>
                <input type="text" id="hours_monday" value="${businessSettings.businessHours.monday}" placeholder="e.g., 6:00 AM - 10:00 PM">
                <label>Tuesday:</label>
                <input type="text" id="hours_tuesday" value="${businessSettings.businessHours.tuesday}" placeholder="e.g., 6:00 AM - 10:00 PM">
                <label>Wednesday:</label>
                <input type="text" id="hours_wednesday" value="${businessSettings.businessHours.wednesday}" placeholder="e.g., 6:00 AM - 10:00 PM">
                <label>Thursday:</label>
                <input type="text" id="hours_thursday" value="${businessSettings.businessHours.thursday}" placeholder="e.g., 6:00 AM - 10:00 PM">
                <label>Friday:</label>
                <input type="text" id="hours_friday" value="${businessSettings.businessHours.friday}" placeholder="e.g., 6:00 AM - 10:00 PM">
                <label>Saturday:</label>
                <input type="text" id="hours_saturday" value="${businessSettings.businessHours.saturday}" placeholder="e.g., 8:00 AM - 8:00 PM">
                <label>Sunday:</label>
                <input type="text" id="hours_sunday" value="${businessSettings.businessHours.sunday}" placeholder="e.g., 8:00 AM - 6:00 PM">
                <button type="submit">Save Business Hours</button>
            </form>
        </div>
        
        <div class="form-container">
            <h3>💰 Automated Billing</h3>
            <label><input type="checkbox" id="autoBilling" ${businessSettings.autoBilling ? 'checked' : ''}> Enable Auto-Billing</label><br>
            <label>Billing Day of Month:</label>
            <input type="number" id="billingDay" min="1" max="28" value="${businessSettings.billingDay || 1}">
            <button onclick="saveAutoBilling()" class="action-btn">Save Billing Settings</button>
        </div>
    `;
    
    // Insert into admin container
    adminContainer.innerHTML = staffManagementHTML;
    
    // Initialize forms
    initStaffForms();
    displayStaffAccounts();
    displayActivityLog();
}

// Show custom permissions when Custom role is selected
window.showPermissions = function() {
    const role = document.getElementById('newStaffRole').value;
    const customPerms = document.getElementById('customPermissions');
    
    if (role === 'Custom') {
        customPerms.style.display = 'block';
    } else {
        customPerms.style.display = 'none';
    }
};

function initStaffForms() {
    // Add Staff Form
    document.getElementById('addStaffForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const role = document.getElementById('newStaffRole').value;
        
        const newStaff = {
            username: document.getElementById('newStaffUsername').value.toLowerCase(),
            password: document.getElementById('newStaffPassword').value,
            name: document.getElementById('newStaffName').value,
            email: document.getElementById('newStaffEmail').value,
            role: role,
            createdBy: currentUser.name,
            createdDate: new Date().toISOString()
        };
        
        // Check if username exists
        const allAccounts = JSON.parse(localStorage.getItem('staffAccounts')) || [];
        if (allAccounts.find(s => s.username === newStaff.username) || newStaff.username === 'admin') {
            alert('❌ Username already exists! Please choose a different username.');
            return;
        }
        
        // If custom role, get selected permissions
        if (role === 'Custom') {
            newStaff.customPermissions = {};
            document.querySelectorAll('.perm-check').forEach(checkbox => {
                newStaff.customPermissions[checkbox.dataset.perm] = checkbox.checked;
            });
        }
        
        staffUsers.push(newStaff);
        localStorage.setItem('staffAccounts', JSON.stringify(staffUsers));
        
        logActivity('Staff Added', `Created new ${newStaff.role} account: ${newStaff.name} (${newStaff.username})`);
        
        e.target.reset();
        document.getElementById('customPermissions').style.display = 'none';
        displayStaffAccounts();
        alert(`✅ Staff account created successfully!\n\nUsername: ${newStaff.username}\nPassword: ${newStaff.password}\n\nPlease share these credentials with ${newStaff.name}`);
    });
    
    // Business Settings Form
    document.getElementById('businessSettingsForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        businessSettings.gymName = document.getElementById('businessName').value;
        businessSettings.address = document.getElementById('businessAddress').value;
        businessSettings.phone = document.getElementById('businessPhone').value;
        businessSettings.email = document.getElementById('businessEmail').value;
        businessSettings.taxRate = parseFloat(document.getElementById('taxRate').value);
        businessSettings.timezone = document.getElementById('timezone').value;
        
        localStorage.setItem('businessSettings', JSON.stringify(businessSettings));
        
        logActivity('Settings Updated', 'Business settings modified');
        alert('Business settings saved!');
    });
    
    // Business Hours Form
    document.getElementById('businessHoursForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        days.forEach(day => {
            businessSettings.businessHours[day] = document.getElementById(`hours_${day}`).value;
        });
        
        localStorage.setItem('businessSettings', JSON.stringify(businessSettings));
        
        logActivity('Settings Updated', 'Business hours modified');
        alert('Business hours saved!');
    });
}

function displayStaffAccounts() {
    const tbody = document.querySelector('#staffAccountsTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Show default admin
    tbody.innerHTML += `
        <tr style="background: #e3f2fd;">
            <td><strong>admin</strong></td>
            <td><strong>System Administrator</strong></td>
            <td><span style="background: #1976d2; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px;">Owner</span></td>
            <td><em>Default Account</em></td>
            <td>-</td>
            <td>
                <button onclick="changeAdminPassword()" class="action-btn">Change Password</button>
                <span style="color: #999; font-size: 12px;">Cannot Delete</span>
            </td>
        </tr>
    `;
    
    // Show created staff
    staffUsers.forEach(staff => {
        const createdDate = new Date(staff.createdDate).toLocaleDateString();
        const roleColor = staff.role === 'Manager' ? '#ff9800' : 
                         staff.role === 'Receptionist' ? '#4caf50' : 
                         staff.role === 'Trainer' ? '#9c27b0' : '#607d8b';
        
        const row = `
            <tr>
                <td>${staff.username}</td>
                <td>${staff.name}</td>
                <td><span style="background: ${roleColor}; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px;">${staff.role}</span></td>
                <td>${staff.email || '-'}</td>
                <td>${createdDate}</td>
                <td>
                    <button onclick="editStaffAccount('${staff.username}')" class="action-btn">Edit</button>
                    <button onclick="resetStaffPassword('${staff.username}')" class="action-btn">Reset Password</button>
                    <button onclick="deleteStaffAccount('${staff.username}')" class="action-btn delete-btn">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
    
    if (staffUsers.length === 0) {
        tbody.innerHTML += `
            <tr>
                <td colspan="6" style="text-align: center; color: #999; padding: 30px;">
                    No staff accounts created yet. Use the form above to create your first staff account.
                </td>
            </tr>
        `;
    }
}

window.changeAdminPassword = function() {
    const newPassword = prompt('Enter new admin password (min 6 characters):');
    if (!newPassword || newPassword.length < 6) {
        alert('Password must be at least 6 characters!');
        return;
    }
    
    const confirmPassword = prompt('Confirm new password:');
    if (newPassword !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    // Store new admin password
    localStorage.setItem('adminPassword', newPassword);
    
    logActivity('Security', 'Admin password changed');
    alert('✅ Admin password changed successfully! Please remember your new password.');
};

window.editStaffAccount = function(username) {
    const staff = staffUsers.find(s => s.username === username);
    if (!staff) return;
    
    const newName = prompt('Enter new name:', staff.name);
    if (newName && newName !== staff.name) {
        staff.name = newName;
        localStorage.setItem('staffAccounts', JSON.stringify(staffUsers));
        displayStaffAccounts();
        logActivity('Staff Updated', `Updated name for ${username}`);
    }
};

function resetStaffPassword(username) {
    const newPassword = prompt('Enter new password:');
    if (!newPassword) return;
    
    const staff = staffUsers.find(s => s.username === username);
    if (staff) {
        staff.password = newPassword;
        localStorage.setItem('staffAccounts', JSON.stringify(staffUsers));
        
        logActivity('Password Reset', `Reset password for ${staff.name}`);
        alert('Password reset successfully!');
    }
}

function deleteStaffAccount(username) {
    if (!confirm('Delete this staff account?')) return;
    
    const staff = staffUsers.find(s => s.username === username);
    staffUsers = staffUsers.filter(s => s.username !== username);
    localStorage.setItem('staffAccounts', JSON.stringify(staffUsers));
    
    logActivity('Staff Deleted', `Deleted staff account: ${staff.name}`);
    displayStaffAccounts();
    alert('Staff account deleted!');
}

function displayActivityLog() {
    const tbody = document.querySelector('#activityLogTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const logs = [...activityLog].reverse().slice(0, 100); // Show last 100
    
    logs.forEach(log => {
        const time = new Date(log.timestamp).toLocaleString();
        const row = `
            <tr>
                <td>${time}</td>
                <td>${log.user}</td>
                <td>${log.role}</td>
                <td>${log.action}</td>
                <td>${log.details}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function filterActivityLog() {
    const filter = document.getElementById('activityFilter').value;
    const now = new Date();
    let filteredLogs = activityLog;
    
    if (filter === 'today') {
        filteredLogs = activityLog.filter(log => {
            const logDate = new Date(log.timestamp);
            return logDate.toDateString() === now.toDateString();
        });
    } else if (filter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filteredLogs = activityLog.filter(log => new Date(log.timestamp) >= weekAgo);
    }
    
    const tbody = document.querySelector('#activityLogTable tbody');
    tbody.innerHTML = '';
    
    filteredLogs.reverse().forEach(log => {
        const time = new Date(log.timestamp).toLocaleString();
        const row = `
            <tr>
                <td>${time}</td>
                <td>${log.user}</td>
                <td>${log.role}</td>
                <td>${log.action}</td>
                <td>${log.details}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function exportActivityLog() {
    const dataStr = JSON.stringify(activityLog, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `activity-log-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    logActivity('Export', 'Exported activity log');
}

// Log all major actions
const originalFunctions = {
    deleteMember: window.deleteMember,
    deleteTrainer: window.deleteTrainer,
    deleteStaff: window.deleteStaff
};

// Override functions to add logging
if (typeof deleteMember !== 'undefined') {
    window.deleteMember = function(id) {
        const member = members.find(m => m.id === id);
        if (member) {
            logActivity('Member Deleted', `Deleted member: ${member.name}`);
        }
        return originalFunctions.deleteMember(id);
    };
}

// Initialize on settings page load
setTimeout(() => {
    if (hasPermission('canManageStaff')) {
        initStaffManagement();
    }
}, 1000);

// Export business settings
window.businessSettings = businessSettings;
