// Extra Features Storage
let mealPlans = JSON.parse(localStorage.getItem('mealPlans')) || [];
let memberBadges = JSON.parse(localStorage.getItem('memberBadges')) || [];
let injuries = JSON.parse(localStorage.getItem('injuries')) || [];
let ratings = JSON.parse(localStorage.getItem('ratings')) || [];
let customSettings = JSON.parse(localStorage.getItem('customSettings')) || {
    logo: null,
    viewDensity: 'comfortable',
    fontSize: 16,
    navStyle: 'top',
    darkMode: false,
    autoBilling: false,
    billingDay: 1
};

// Apply saved settings on load
function applyCustomSettings() {
    if (customSettings.logo) {
        const logo = document.createElement('img');
        logo.src = customSettings.logo;
        logo.style.height = '40px';
        logo.style.marginRight = '10px';
        document.querySelector('h1').prepend(logo);
    }
    
    document.body.style.fontSize = customSettings.fontSize + 'px';
    document.getElementById('fontSize').value = customSettings.fontSize;
    document.getElementById('fontSizeValue').textContent = customSettings.fontSize + 'px';
    
    document.getElementById('viewDensity').value = customSettings.viewDensity;
    changeViewDensity();
    
    document.getElementById('navStyle').value = customSettings.navStyle;
    
    if (customSettings.darkMode) {
        document.getElementById('darkModeToggle').checked = true;
        toggleDarkMode();
    }
}

// Logo Upload
function uploadLogo() {
    const file = document.getElementById('logoUpload').files[0];
    if (!file) {
        alert('Please select a logo file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        customSettings.logo = e.target.result;
        localStorage.setItem('customSettings', JSON.stringify(customSettings));
        alert('Logo uploaded! Refresh page to see changes.');
    };
    reader.readAsDataURL(file);
}

// View Density
function changeViewDensity() {
    const density = document.getElementById('viewDensity').value;
    customSettings.viewDensity = density;
    localStorage.setItem('customSettings', JSON.stringify(customSettings));
    
    const container = document.querySelector('.container');
    container.classList.remove('compact', 'comfortable', 'spacious');
    container.classList.add(density);
}

// Font Size
function changeFontSize() {
    const size = document.getElementById('fontSize').value;
    customSettings.fontSize = size;
    localStorage.setItem('customSettings', JSON.stringify(customSettings));
    
    document.body.style.fontSize = size + 'px';
    document.getElementById('fontSizeValue').textContent = size + 'px';
}

// Navigation Style
function changeNavStyle() {
    const style = document.getElementById('navStyle').value;
    customSettings.navStyle = style;
    localStorage.setItem('customSettings', JSON.stringify(customSettings));
    
    if (style === 'sidebar') {
        document.querySelector('header').classList.add('sidebar-nav');
        alert('Sidebar navigation will be applied on next refresh');
    } else {
        document.querySelector('header').classList.remove('sidebar-nav');
    }
}

// Dark Mode
function toggleDarkMode() {
    const isDark = document.getElementById('darkModeToggle').checked;
    customSettings.darkMode = isDark;
    localStorage.setItem('customSettings', JSON.stringify(customSettings));
    
    if (isDark) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// Auto Billing
function saveAutoBilling() {
    customSettings.autoBilling = document.getElementById('autoBilling').checked;
    customSettings.billingDay = document.getElementById('billingDay').value;
    localStorage.setItem('customSettings', JSON.stringify(customSettings));
    alert('Auto-billing settings saved!');
}

// MEAL PLANS
document.getElementById('mealPlanForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('mealPlanMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    const mealPlan = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        name: document.getElementById('mealPlanName').value,
        goal: document.getElementById('mealPlanGoal').value,
        calories: parseInt(document.getElementById('dailyCalories').value),
        details: document.getElementById('mealPlanDetails').value,
        created: new Date().toISOString()
    };
    
    mealPlans.push(mealPlan);
    localStorage.setItem('mealPlans', JSON.stringify(mealPlans));
    
    e.target.reset();
    displayMealPlans();
    alert('Meal plan created!');
});

function displayMealPlans() {
    const tbody = document.querySelector('#mealPlansTable tbody');
    tbody.innerHTML = '';
    
    mealPlans.forEach(plan => {
        const row = `
            <tr>
                <td>${plan.memberName}</td>
                <td>${plan.name}</td>
                <td>${plan.goal}</td>
                <td>${plan.calories} cal</td>
                <td>
                    <button onclick="viewMealPlan(${plan.id})" class="action-btn">View</button>
                    <button onclick="deleteMealPlan(${plan.id})" class="action-btn delete-btn">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function viewMealPlan(id) {
    const plan = mealPlans.find(p => p.id === id);
    alert(`Meal Plan: ${plan.name}\nMember: ${plan.memberName}\nGoal: ${plan.goal}\nDaily Calories: ${plan.calories}\n\nDetails:\n${plan.details}`);
}

function deleteMealPlan(id) {
    if (confirm('Delete this meal plan?')) {
        mealPlans = mealPlans.filter(p => p.id !== id);
        localStorage.setItem('mealPlans', JSON.stringify(mealPlans));
        displayMealPlans();
    }
}

function updateMealPlanDropdown() {
    const select = document.getElementById('mealPlanMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        select.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
}

// BADGES & ACHIEVEMENTS
document.getElementById('awardBadgeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('badgeMemberId').value);
    const member = members.find(m => m.id === memberId);
    const badgeType = document.getElementById('badgeType').value;
    
    // Check if already has badge
    const existing = memberBadges.find(b => b.memberId === memberId && b.badge === badgeType);
    if (existing) {
        alert('Member already has this badge!');
        return;
    }
    
    const badge = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        badge: badgeType,
        awardedDate: new Date().toISOString()
    };
    
    memberBadges.push(badge);
    localStorage.setItem('memberBadges', JSON.stringify(memberBadges));
    
    e.target.reset();
    displayMemberBadges();
    alert(`Badge awarded to ${member.name}!`);
});

function displayMemberBadges() {
    const container = document.getElementById('memberBadgesList');
    
    if (memberBadges.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;">No badges awarded yet</p>';
        return;
    }
    
    // Group by member
    const byMember = {};
    memberBadges.forEach(badge => {
        if (!byMember[badge.memberName]) {
            byMember[badge.memberName] = [];
        }
        byMember[badge.memberName].push(badge);
    });
    
    let html = '';
    Object.entries(byMember).forEach(([memberName, badges]) => {
        html += `
            <div class="member-badges-card">
                <h4>${memberName}</h4>
                <div class="badges-list">
                    ${badges.map(b => `<span class="badge-earned">${b.badge}</span>`).join('')}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function updateBadgeMemberDropdown() {
    const select = document.getElementById('badgeMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        select.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
}

// INJURY TRACKING
document.getElementById('injuryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('injuryMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    const injury = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        type: document.getElementById('injuryType').value,
        title: document.getElementById('injuryTitle').value,
        description: document.getElementById('injuryDescription').value,
        severity: document.getElementById('injurySeverity').value,
        date: document.getElementById('injuryDate').value,
        recorded: new Date().toISOString()
    };
    
    injuries.push(injury);
    localStorage.setItem('injuries', JSON.stringify(injuries));
    
    e.target.reset();
    displayInjuries();
    alert('Medical record saved!');
});

function displayInjuries() {
    const tbody = document.querySelector('#injuriesTable tbody');
    tbody.innerHTML = '';
    
    injuries.reverse().forEach(injury => {
        const severityClass = injury.severity === 'High' ? 'style="color:#dc3545;font-weight:600;"' : '';
        const row = `
            <tr>
                <td>${injury.date}</td>
                <td>${injury.memberName}</td>
                <td>${injury.type}</td>
                <td>${injury.title}</td>
                <td ${severityClass}>${injury.severity}</td>
                <td>
                    <button onclick="viewInjury(${injury.id})" class="action-btn">View</button>
                    <button onclick="deleteInjury(${injury.id})" class="action-btn delete-btn">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function viewInjury(id) {
    const injury = injuries.find(i => i.id === id);
    alert(`Medical Record\n\nMember: ${injury.memberName}\nType: ${injury.type}\nTitle: ${injury.title}\nSeverity: ${injury.severity}\nDate: ${injury.date}\n\nDescription:\n${injury.description}`);
}

function deleteInjury(id) {
    if (confirm('Delete this medical record?')) {
        injuries = injuries.filter(i => i.id !== id);
        localStorage.setItem('injuries', JSON.stringify(injuries));
        displayInjuries();
    }
}

function updateInjuryMemberDropdown() {
    const select = document.getElementById('injuryMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        select.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
}

// RATINGS & REVIEWS
document.getElementById('ratingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('ratingMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    const rating = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        type: document.getElementById('ratingType').value,
        targetId: document.getElementById('ratingTargetId').value,
        stars: parseInt(document.getElementById('ratingStars').value),
        comment: document.getElementById('ratingComment').value,
        date: new Date().toISOString()
    };
    
    ratings.push(rating);
    localStorage.setItem('ratings', JSON.stringify(ratings));
    
    e.target.reset();
    displayRatings();
    alert('Rating submitted!');
});

function displayRatings() {
    // Trainer Ratings
    const trainerRatings = ratings.filter(r => r.type === 'Trainer');
    const trainerContainer = document.getElementById('trainerRatings');
    
    if (trainerRatings.length === 0) {
        trainerContainer.innerHTML = '<p style="color:#999;">No trainer ratings yet</p>';
    } else {
        const avgByTrainer = {};
        trainerRatings.forEach(r => {
            if (!avgByTrainer[r.targetId]) {
                avgByTrainer[r.targetId] = { total: 0, count: 0, name: r.targetId };
            }
            avgByTrainer[r.targetId].total += r.stars;
            avgByTrainer[r.targetId].count++;
        });
        
        let html = '';
        Object.values(avgByTrainer).forEach(trainer => {
            const avg = (trainer.total / trainer.count).toFixed(1);
            html += `
                <div class="rating-card">
                    <h4>${trainer.name}</h4>
                    <div class="stars">${'⭐'.repeat(Math.round(avg))}</div>
                    <p>${avg} / 5.0 (${trainer.count} reviews)</p>
                </div>
            `;
        });
        trainerContainer.innerHTML = html;
    }
    
    // Class Ratings
    const classRatings = ratings.filter(r => r.type === 'Class');
    const classContainer = document.getElementById('classRatings');
    
    if (classRatings.length === 0) {
        classContainer.innerHTML = '<p style="color:#999;">No class ratings yet</p>';
    } else {
        const avgByClass = {};
        classRatings.forEach(r => {
            if (!avgByClass[r.targetId]) {
                avgByClass[r.targetId] = { total: 0, count: 0, name: r.targetId };
            }
            avgByClass[r.targetId].total += r.stars;
            avgByClass[r.targetId].count++;
        });
        
        let html = '';
        Object.values(avgByClass).forEach(cls => {
            const avg = (cls.total / cls.count).toFixed(1);
            html += `
                <div class="rating-card">
                    <h4>${cls.name}</h4>
                    <div class="stars">${'⭐'.repeat(Math.round(avg))}</div>
                    <p>${avg} / 5.0 (${cls.count} reviews)</p>
                </div>
            `;
        });
        classContainer.innerHTML = html;
    }
}

function updateRatingDropdowns() {
    const memberSelect = document.getElementById('ratingMemberId');
    memberSelect.innerHTML = '<option value="">Your Name (Member)</option>';
    members.forEach(m => {
        memberSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
    
    document.getElementById('ratingType').addEventListener('change', (e) => {
        const targetSelect = document.getElementById('ratingTargetId');
        targetSelect.innerHTML = '<option value="">Select</option>';
        
        if (e.target.value === 'Trainer') {
            trainers.forEach(t => {
                targetSelect.innerHTML += `<option value="${t.name}">${t.name}</option>`;
            });
        } else if (e.target.value === 'Class') {
            classes.forEach(c => {
                targetSelect.innerHTML += `<option value="${c.name}">${c.name}</option>`;
            });
        }
    });
}

// Browser Notifications
function requestNotificationPermission() {
    if ('Notification' in window && document.getElementById('browserNotif').checked) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification('AG Gym', {
                    body: 'Notifications enabled!',
                    icon: '🏋️'
                });
            }
        });
    }
}

// Navigation handled by navigation.js

// Apply settings on load
applyCustomSettings();
