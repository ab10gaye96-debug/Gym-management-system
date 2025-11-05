// Advanced Features Storage
let packages = JSON.parse(localStorage.getItem('packages')) || [];
let products = JSON.parse(localStorage.getItem('products')) || [];
let sales = JSON.parse(localStorage.getItem('sales')) || [];
let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
let contracts = JSON.parse(localStorage.getItem('contracts')) || [];
let challenges = JSON.parse(localStorage.getItem('challenges')) || [];

let currentCalendarDate = new Date();

// Open Member Portal
function openMemberPortal() {
    window.open('mobile.html', '_blank');
}

function openAnalytics() {
    document.querySelector('[data-section="analytics"]').click();
}

// ANALYTICS SECTION
function initAnalytics() {
    document.querySelectorAll('.analytics-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.analytics-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.analytics-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.analytics}-analytics`).classList.add('active');
            
            switch(btn.dataset.analytics) {
                case 'revenue':
                    showRevenueAnalytics();
                    break;
                case 'attendance':
                    showAttendanceAnalytics();
                    break;
                case 'retention':
                    showRetentionAnalytics();
                    break;
                case 'forecast':
                    showForecastAnalytics();
                    break;
            }
        });
    });
    
    showRevenueAnalytics();
}

function showRevenueAnalytics() {
    // Get last 6 months data
    const months = [];
    const revenueData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        months.push(monthName);
        
        const monthRevenue = payments.filter(p => {
            const paymentDate = new Date(p.date);
            return paymentDate.getMonth() === date.getMonth() && 
                   paymentDate.getFullYear() === date.getFullYear();
        }).reduce((sum, p) => sum + p.amount, 0);
        
        const monthExpense = expenses.filter(e => {
            const expenseDate = new Date(e.date);
            return expenseDate.getMonth() === date.getMonth() && 
                   expenseDate.getFullYear() === date.getFullYear();
        }).reduce((sum, e) => sum + e.amount, 0);
        
        revenueData.push(monthRevenue);
        expenseData.push(monthExpense);
    }
    
    const ctx = document.getElementById('revenueChart');
    if (window.revenueChartInstance) {
        window.revenueChartInstance.destroy();
    }
    
    window.revenueChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Revenue',
                data: revenueData,
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                tension: 0.4
            }, {
                label: 'Expenses',
                data: expenseData,
                borderColor: '#dc3545',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Revenue vs Expenses (Last 6 Months)'
                }
            }
        }
    });
    
    // Summary
    const totalRevenue = revenueData.reduce((a, b) => a + b, 0);
    const totalExpenses = expenseData.reduce((a, b) => a + b, 0);
    const profit = totalRevenue - totalExpenses;
    
    document.getElementById('revenueSummary').innerHTML = `
        <div class="analytics-cards">
            <div class="analytics-card">
                <h3>Total Revenue</h3>
                <p class="big-number">D${totalRevenue.toFixed(2)}</p>
            </div>
            <div class="analytics-card">
                <h3>Total Expenses</h3>
                <p class="big-number">D${totalExpenses.toFixed(2)}</p>
            </div>
            <div class="analytics-card">
                <h3>Net Profit</h3>
                <p class="big-number" style="color:${profit >= 0 ? '#28a745' : '#dc3545'}">D${profit.toFixed(2)}</p>
            </div>
        </div>
    `;
}

function showAttendanceAnalytics() {
    // Daily attendance for last 30 days
    const days = [];
    const attendanceData = [];
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        
        const dayAttendance = attendance.filter(a => 
            new Date(a.checkIn).toDateString() === date.toDateString()
        ).length;
        
        attendanceData.push(dayAttendance);
    }
    
    const ctx = document.getElementById('attendanceChart');
    if (window.attendanceChartInstance) {
        window.attendanceChartInstance.destroy();
    }
    
    window.attendanceChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Daily Attendance',
                data: attendanceData,
                backgroundColor: 'rgba(102, 126, 234, 0.8)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Daily Attendance (Last 30 Days)'
                }
            }
        }
    });
    
    // Heatmap for peak hours
    showPeakHoursHeatmap();
}

function showPeakHoursHeatmap() {
    const hours = Array.from({length: 24}, (_, i) => i);
    const hourCounts = new Array(24).fill(0);
    
    attendance.forEach(record => {
        const hour = new Date(record.checkIn).getHours();
        hourCounts[hour]++;
    });
    
    const ctx = document.getElementById('heatmapChart');
    if (window.heatmapChartInstance) {
        window.heatmapChartInstance.destroy();
    }
    
    window.heatmapChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: hours.map(h => `${h}:00`),
            datasets: [{
                label: 'Visits by Hour',
                data: hourCounts,
                backgroundColor: hourCounts.map(count => {
                    const intensity = count / Math.max(...hourCounts);
                    return `rgba(102, 126, 234, ${intensity})`;
                })
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Peak Hours Heatmap'
                }
            }
        }
    });
}

function showRetentionAnalytics() {
    const totalMembers = members.length;
    const activeMembers = members.filter(m => new Date(m.endDate) >= new Date()).length;
    const expiredMembers = totalMembers - activeMembers;
    const retentionRate = totalMembers > 0 ? ((activeMembers / totalMembers) * 100).toFixed(1) : 0;
    
    // Churn rate (members who didn't renew in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentlyExpired = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate >= thirtyDaysAgo && endDate < new Date();
    }).length;
    
    const churnRate = totalMembers > 0 ? ((recentlyExpired / totalMembers) * 100).toFixed(1) : 0;
    
    document.getElementById('retentionSummary').innerHTML = `
        <div class="analytics-cards">
            <div class="analytics-card">
                <h3>Retention Rate</h3>
                <p class="big-number">${retentionRate}%</p>
            </div>
            <div class="analytics-card">
                <h3>Churn Rate</h3>
                <p class="big-number">${churnRate}%</p>
            </div>
            <div class="analytics-card">
                <h3>Active Members</h3>
                <p class="big-number">${activeMembers}/${totalMembers}</p>
            </div>
        </div>
    `;
    
    const ctx = document.getElementById('retentionChart');
    if (window.retentionChartInstance) {
        window.retentionChartInstance.destroy();
    }
    
    window.retentionChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'Expired'],
            datasets: [{
                data: [activeMembers, expiredMembers],
                backgroundColor: ['#28a745', '#dc3545']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Member Status Distribution'
                }
            }
        }
    });
}

function showForecastAnalytics() {
    // Simple revenue forecast based on last 3 months average
    const last3Months = [];
    for (let i = 2; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthRevenue = payments.filter(p => {
            const paymentDate = new Date(p.date);
            return paymentDate.getMonth() === date.getMonth() && 
                   paymentDate.getFullYear() === date.getFullYear();
        }).reduce((sum, p) => sum + p.amount, 0);
        last3Months.push(monthRevenue);
    }
    
    const avgRevenue = last3Months.reduce((a, b) => a + b, 0) / 3;
    const trend = last3Months[2] > last3Months[0] ? 'up' : 'down';
    const trendPercent = last3Months[0] > 0 ? 
        (((last3Months[2] - last3Months[0]) / last3Months[0]) * 100).toFixed(1) : 0;
    
    // Forecast next 3 months
    const forecastMonths = [];
    const forecastData = [];
    
    for (let i = 1; i <= 3; i++) {
        const date = new Date();
        date.setMonth(date.getMonth() + i);
        forecastMonths.push(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
        
        const forecast = trend === 'up' ? 
            avgRevenue * (1 + (Math.abs(trendPercent) / 100)) :
            avgRevenue * (1 - (Math.abs(trendPercent) / 100));
        
        forecastData.push(forecast);
    }
    
    document.getElementById('forecastSummary').innerHTML = `
        <div class="analytics-cards">
            <div class="analytics-card">
                <h3>Avg Monthly Revenue</h3>
                <p class="big-number">D${avgRevenue.toFixed(2)}</p>
            </div>
            <div class="analytics-card">
                <h3>Trend</h3>
                <p class="big-number">${trend === 'up' ? '📈' : '📉'} ${Math.abs(trendPercent)}%</p>
            </div>
            <div class="analytics-card">
                <h3>Next Month Forecast</h3>
                <p class="big-number">D${forecastData[0].toFixed(2)}</p>
            </div>
        </div>
    `;
    
    const ctx = document.getElementById('forecastChart');
    if (window.forecastChartInstance) {
        window.forecastChartInstance.destroy();
    }
    
    window.forecastChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: forecastMonths,
            datasets: [{
                label: 'Forecasted Revenue',
                data: forecastData,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderDash: [5, 5],
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Revenue Forecast (Next 3 Months)'
                }
            }
        }
    });
}

// PACKAGES SECTION
document.getElementById('packageForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const pkg = {
        id: Date.now(),
        name: document.getElementById('packageName').value,
        type: document.getElementById('packageType').value,
        price: parseFloat(document.getElementById('packagePrice').value),
        duration: parseInt(document.getElementById('packageDuration').value),
        benefits: document.getElementById('packageBenefits').value,
        discount: parseFloat(document.getElementById('packageDiscount').value) || 0,
        created: new Date().toISOString()
    };
    
    packages.push(pkg);
    localStorage.setItem('packages', JSON.stringify(packages));
    
    e.target.reset();
    displayPackages();
    alert('Package created successfully!');
});

function displayPackages() {
    const grid = document.getElementById('packagesGrid');
    grid.innerHTML = '';
    
    packages.forEach(pkg => {
        const finalPrice = pkg.price - (pkg.price * pkg.discount / 100);
        const html = `
            <div class="package-card">
                <div class="package-header">
                    <h3>${pkg.name}</h3>
                    <span class="package-type">${pkg.type}</span>
                </div>
                <div class="package-price">
                    ${pkg.discount > 0 ? `<span class="old-price">D${pkg.price.toFixed(2)}</span>` : ''}
                    <span class="current-price">D${finalPrice.toFixed(2)}</span>
                    ${pkg.discount > 0 ? `<span class="discount-badge">${pkg.discount}% OFF</span>` : ''}
                </div>
                <div class="package-duration">${pkg.duration} days</div>
                <div class="package-benefits">
                    <h4>Benefits:</h4>
                    <ul>
                        ${pkg.benefits.split('\n').map(b => `<li>${b}</li>`).join('')}
                    </ul>
                </div>
                <button onclick="deletePackage(${pkg.id})" class="delete-btn">Delete</button>
            </div>
        `;
        grid.innerHTML += html;
    });
}

function deletePackage(id) {
    if (confirm('Delete this package?')) {
        packages = packages.filter(p => p.id !== id);
        localStorage.setItem('packages', JSON.stringify(packages));
        displayPackages();
    }
}

// INVENTORY SECTION
document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const product = {
        id: Date.now(),
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        price: parseFloat(document.getElementById('productPrice').value),
        stock: parseInt(document.getElementById('productStock').value),
        minStock: parseInt(document.getElementById('productMinStock').value)
    };
    
    products.push(product);
    localStorage.setItem('products', JSON.stringify(products));
    
    e.target.reset();
    displayProducts();
    updateSaleProductDropdown();
    alert('Product added!');
});

document.getElementById('saleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const productId = parseInt(document.getElementById('saleProductId').value);
    const quantity = parseInt(document.getElementById('saleQuantity').value);
    const memberId = document.getElementById('saleMemberId').value;
    
    const product = products.find(p => p.id === productId);
    
    if (product.stock < quantity) {
        alert('Insufficient stock!');
        return;
    }
    
    const sale = {
        id: Date.now(),
        productId: productId,
        productName: product.name,
        quantity: quantity,
        price: product.price,
        total: product.price * quantity,
        memberId: memberId ? parseInt(memberId) : null,
        memberName: memberId ? members.find(m => m.id === parseInt(memberId))?.name : 'Walk-in',
        date: new Date().toISOString()
    };
    
    product.stock -= quantity;
    sales.push(sale);
    
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('sales', JSON.stringify(sales));
    
    e.target.reset();
    displayProducts();
    displaySales();
    alert(`Sale recorded! Total: D${sale.total.toFixed(2)}`);
});

function displayProducts() {
    const tbody = document.querySelector('#productsTable tbody');
    tbody.innerHTML = '';
    
    products.forEach(product => {
        const status = product.stock <= product.minStock ? 
            '<span style="color:#dc3545;font-weight:600;">⚠️ Low Stock</span>' : 
            '<span style="color:#28a745;font-weight:600;">✓ In Stock</span>';
        
        const row = `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>D${product.price.toFixed(2)}</td>
                <td>${product.stock}</td>
                <td>${status}</td>
                <td><button class="action-btn delete-btn" onclick="deleteProduct(${product.id})">Delete</button></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function displaySales() {
    const tbody = document.querySelector('#salesTable tbody');
    tbody.innerHTML = '';
    
    sales.reverse().forEach(sale => {
        const row = `
            <tr>
                <td>${new Date(sale.date).toLocaleDateString()}</td>
                <td>${sale.productName}</td>
                <td>${sale.quantity}</td>
                <td>D${sale.total.toFixed(2)}</td>
                <td>${sale.memberName}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function updateSaleProductDropdown() {
    const select = document.getElementById('saleProductId');
    select.innerHTML = '<option value="">Select Product</option>';
    products.forEach(p => {
        select.innerHTML += `<option value="${p.id}">${p.name} - D${p.price} (Stock: ${p.stock})</option>`;
    });
    
    const memberSelect = document.getElementById('saleMemberId');
    memberSelect.innerHTML = '<option value="">Member (Optional)</option>';
    members.forEach(m => {
        memberSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
}

function deleteProduct(id) {
    if (confirm('Delete this product?')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        displayProducts();
    }
}

// CALENDAR SECTION
function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    document.getElementById('currentMonth').textContent = 
        currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    // Day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(day => {
        grid.innerHTML += `<div class="calendar-day-header">${day}</div>`;
    });
    
    // Empty cells
    for (let i = 0; i < firstDay; i++) {
        grid.innerHTML += '<div class="calendar-day empty"></div>';
    }
    
    // Days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = date.toISOString().split('T')[0];
        const dayAppointments = appointments.filter(a => a.date === dateStr);
        
        const isToday = date.toDateString() === new Date().toDateString();
        
        let html = `<div class="calendar-day ${isToday ? 'today' : ''}">
            <div class="day-number">${day}</div>`;
        
        if (dayAppointments.length > 0) {
            html += `<div class="day-appointments">${dayAppointments.length} event(s)</div>`;
        }
        
        html += '</div>';
        grid.innerHTML += html;
    }
}

function previousMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
}

document.getElementById('appointmentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const dateTime = new Date(document.getElementById('appointmentDateTime').value);
    
    const appointment = {
        id: Date.now(),
        title: document.getElementById('appointmentTitle').value,
        type: document.getElementById('appointmentType').value,
        dateTime: document.getElementById('appointmentDateTime').value,
        date: dateTime.toISOString().split('T')[0],
        duration: parseInt(document.getElementById('appointmentDuration').value),
        notes: document.getElementById('appointmentNotes').value
    };
    
    appointments.push(appointment);
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    e.target.reset();
    renderCalendar();
    displayAppointments();
    alert('Appointment added!');
});

function displayAppointments() {
    const container = document.getElementById('appointmentsList');
    const upcoming = appointments
        .filter(a => new Date(a.dateTime) >= new Date())
        .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    
    if (upcoming.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;">No upcoming appointments</p>';
        return;
    }
    
    let html = '';
    upcoming.forEach(apt => {
        html += `
            <div class="appointment-card">
                <h4>${apt.title}</h4>
                <p><strong>Type:</strong> ${apt.type}</p>
                <p><strong>Date & Time:</strong> ${new Date(apt.dateTime).toLocaleString()}</p>
                <p><strong>Duration:</strong> ${apt.duration} minutes</p>
                ${apt.notes ? `<p><strong>Notes:</strong> ${apt.notes}</p>` : ''}
                <button onclick="deleteAppointment(${apt.id})" class="delete-btn">Delete</button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function deleteAppointment(id) {
    if (confirm('Delete this appointment?')) {
        appointments = appointments.filter(a => a.id !== id);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        renderCalendar();
        displayAppointments();
    }
}

// CONTRACTS SECTION
document.getElementById('contractForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('contractMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    const contract = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        type: document.getElementById('contractType').value,
        startDate: document.getElementById('contractStartDate').value,
        endDate: document.getElementById('contractEndDate').value,
        status: 'Active',
        signedDate: new Date().toISOString()
    };
    
    contracts.push(contract);
    localStorage.setItem('contracts', JSON.stringify(contracts));
    
    e.target.reset();
    displayContracts();
    alert('Contract generated!');
});

function displayContracts() {
    const tbody = document.querySelector('#contractsTable tbody');
    tbody.innerHTML = '';
    
    contracts.forEach(contract => {
        const row = `
            <tr>
                <td>${contract.memberName}</td>
                <td>${contract.type}</td>
                <td>${contract.startDate}</td>
                <td>${contract.endDate}</td>
                <td>${contract.status}</td>
                <td>
                    <button onclick="viewContract(${contract.id})" class="action-btn">View</button>
                    <button onclick="deleteContract(${contract.id})" class="action-btn delete-btn">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function viewContract(id) {
    const contract = contracts.find(c => c.id === id);
    alert(`Contract Details:\n\nMember: ${contract.memberName}\nType: ${contract.type}\nStart: ${contract.startDate}\nEnd: ${contract.endDate}\nStatus: ${contract.status}`);
}

function deleteContract(id) {
    if (confirm('Delete this contract?')) {
        contracts = contracts.filter(c => c.id !== id);
        localStorage.setItem('contracts', JSON.stringify(contracts));
        displayContracts();
    }
}

function updateContractMemberDropdown() {
    const select = document.getElementById('contractMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        select.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
}

// CHALLENGES SECTION
document.getElementById('challengeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const challenge = {
        id: Date.now(),
        name: document.getElementById('challengeName').value,
        type: document.getElementById('challengeType').value,
        startDate: document.getElementById('challengeStartDate').value,
        endDate: document.getElementById('challengeEndDate').value,
        prize: document.getElementById('challengePrize').value,
        rules: document.getElementById('challengeRules').value,
        participants: [],
        status: 'Active'
    };
    
    challenges.push(challenge);
    localStorage.setItem('challenges', JSON.stringify(challenges));
    
    e.target.reset();
    displayChallenges();
    alert('Challenge created!');
});

function displayChallenges() {
    const grid = document.getElementById('challengesGrid');
    grid.innerHTML = '';
    
    challenges.forEach(challenge => {
        const daysLeft = Math.ceil((new Date(challenge.endDate) - new Date()) / (1000 * 60 * 60 * 24));
        const isActive = daysLeft > 0;
        
        const html = `
            <div class="challenge-card ${isActive ? 'active' : 'ended'}">
                <h3>${challenge.name}</h3>
                <span class="challenge-type">${challenge.type}</span>
                <p><strong>Prize:</strong> ${challenge.prize}</p>
                <p><strong>Duration:</strong> ${challenge.startDate} to ${challenge.endDate}</p>
                <p><strong>Days Left:</strong> ${isActive ? daysLeft : 'Ended'}</p>
                <p><strong>Participants:</strong> ${challenge.participants.length}</p>
                <div class="challenge-rules">${challenge.rules}</div>
                <button onclick="joinChallenge(${challenge.id})" class="action-btn">Join Challenge</button>
                <button onclick="deleteChallenge(${challenge.id})" class="delete-btn">Delete</button>
            </div>
        `;
        grid.innerHTML += html;
    });
}

function joinChallenge(id) {
    const memberId = prompt('Enter Member ID to join:');
    if (!memberId) return;
    
    const member = members.find(m => m.id === parseInt(memberId));
    if (!member) {
        alert('Member not found!');
        return;
    }
    
    const challenge = challenges.find(c => c.id === id);
    if (challenge.participants.includes(member.id)) {
        alert('Member already joined!');
        return;
    }
    
    challenge.participants.push(member.id);
    localStorage.setItem('challenges', JSON.stringify(challenges));
    displayChallenges();
    alert(`${member.name} joined the challenge!`);
}

function deleteChallenge(id) {
    if (confirm('Delete this challenge?')) {
        challenges = challenges.filter(c => c.id !== id);
        localStorage.setItem('challenges', JSON.stringify(challenges));
        displayChallenges();
    }
}

// Navigation handled by navigation.js
