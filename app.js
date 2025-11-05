// Data Storage
let members = JSON.parse(localStorage.getItem('members')) || [];
let trainers = JSON.parse(localStorage.getItem('trainers')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || [];
let payments = JSON.parse(localStorage.getItem('payments')) || [];
let classes = JSON.parse(localStorage.getItem('classes')) || [];
let equipment = JSON.parse(localStorage.getItem('equipment')) || [];
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let notifications = JSON.parse(localStorage.getItem('notifications')) || [];
let announcements = JSON.parse(localStorage.getItem('announcements')) || [];

// Navigation is now handled by navigation.js
// This prevents conflicts from multiple loadSection definitions

// Dashboard
function updateDashboard() {
    document.getElementById('totalMembers').textContent = members.length;
    
    const activeMembers = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate >= new Date();
    }).length;
    document.getElementById('activeMembers').textContent = activeMembers;
    
    document.getElementById('totalTrainers').textContent = trainers.length;
    
    const today = new Date().toDateString();
    const todayAttendance = attendance.filter(a => 
        new Date(a.checkIn).toDateString() === today
    ).length;
    document.getElementById('todayAttendance').textContent = todayAttendance;
    
    // Monthly Revenue
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = payments.filter(p => {
        const paymentDate = new Date(p.date);
        return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
    }).reduce((sum, p) => sum + p.amount, 0);
    document.getElementById('monthlyRevenue').textContent = `D${monthlyRevenue.toFixed(2)}`;
    
    // Outstanding Payments (members with expired memberships)
    const expiredMembers = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate < new Date();
    }).length;
    document.getElementById('outstandingPayments').textContent = expiredMembers;
    
    // Equipment Count
    document.getElementById('totalEquipment').textContent = equipment.length;
    
    // Expiring Soon (within 7 days)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const expiringSoon = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate > new Date() && endDate <= sevenDaysFromNow;
    }).length;
    document.getElementById('expiringSoon').textContent = expiringSoon;
}

// Members Management with Enhanced Features
document.getElementById('memberForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const photoFile = document.getElementById('memberPhoto').files[0];
    let photoData = null;
    
    if (photoFile) {
        photoData = await fileToBase64(photoFile);
    }
    
    const member = {
        id: Date.now(),
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value,
        emergencyContact: document.getElementById('emergencyContact').value,
        emergencyPhone: document.getElementById('emergencyPhone').value,
        membershipType: document.getElementById('membershipType').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        photo: photoData,
        healthNotes: document.getElementById('healthNotes').value,
        status: 'active',
        joinedDate: new Date().toISOString()
    };
    
    members.push(member);
    localStorage.setItem('members', JSON.stringify(members));
    
    e.target.reset();
    displayMembers();
    alert('Member added successfully!');
});

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

function displayMembers() {
    const tbody = document.querySelector('#membersTable tbody');
    tbody.innerHTML = '';
    
    members.forEach(member => {
        const endDate = new Date(member.endDate);
        const isActive = endDate >= new Date();
        const photoHtml = member.photo ? 
            `<img src="${member.photo}" class="photo-preview" alt="${member.name}">` : 
            '👤';
        
        const row = `
            <tr>
                <td>${photoHtml}</td>
                <td>${member.id}</td>
                <td>${member.name}</td>
                <td>${member.email}</td>
                <td>${member.phone}</td>
                <td>${member.membershipType}</td>
                <td>${member.endDate}</td>
                <td><span class="status-badge ${isActive ? 'status-active' : 'status-expired'}">${isActive ? 'Active' : 'Expired'}</span></td>
                <td>
                    <button class="action-btn" onclick="viewMemberDetails(${member.id})">View</button>
                    <button class="action-btn" onclick="editMember(${member.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteMember(${member.id})">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function editMember(id) {
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    const newName = prompt('Name:', member.name);
    if (newName === null) return;
    
    const newEmail = prompt('Email:', member.email);
    if (newEmail === null) return;
    
    const newPhone = prompt('Phone:', member.phone);
    if (newPhone === null) return;
    
    const newEndDate = prompt('End Date (YYYY-MM-DD):', member.endDate);
    if (newEndDate === null) return;
    
    // Update member
    member.name = newName || member.name;
    member.email = newEmail || member.email;
    member.phone = newPhone || member.phone;
    member.endDate = newEndDate || member.endDate;
    
    localStorage.setItem('members', JSON.stringify(members));
    displayMembers();
    
    if (typeof logActivity === 'function') {
        logActivity('Member Updated', `Updated member: ${member.name}`);
    }
    
    alert('✅ Member updated successfully!');
}

function viewMemberDetails(id) {
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    const details = `
Member Details:
Name: ${member.name}
Email: ${member.email}
Phone: ${member.phone}
Emergency Contact: ${member.emergencyContact || 'N/A'}
Emergency Phone: ${member.emergencyPhone || 'N/A'}
Membership: ${member.membershipType}
Start Date: ${member.startDate}
End Date: ${member.endDate}
Health Notes: ${member.healthNotes || 'None'}
    `;
    alert(details);
}

function deleteMember(id) {
    if (confirm('Are you sure you want to delete this member?')) {
        members = members.filter(m => m.id !== id);
        localStorage.setItem('members', JSON.stringify(members));
        displayMembers();
    }
}

// Search Members
document.getElementById('searchMembers')?.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#membersTable tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
});

// Trainers Management
document.getElementById('trainerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const trainer = {
        id: Date.now(),
        name: document.getElementById('trainerName').value,
        email: document.getElementById('trainerEmail').value,
        phone: document.getElementById('trainerPhone').value,
        specialization: document.getElementById('specialization').value
    };
    
    trainers.push(trainer);
    localStorage.setItem('trainers', JSON.stringify(trainers));
    
    e.target.reset();
    displayTrainers();
    alert('Trainer added successfully!');
});

function displayTrainers() {
    const tbody = document.querySelector('#trainersTable tbody');
    tbody.innerHTML = '';
    
    trainers.forEach(trainer => {
        const row = `
            <tr>
                <td>${trainer.id}</td>
                <td>${trainer.name}</td>
                <td>${trainer.email}</td>
                <td>${trainer.phone}</td>
                <td>${trainer.specialization}</td>
                <td>
                    <button class="action-btn" onclick="editTrainer(${trainer.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteTrainer(${trainer.id})">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function editTrainer(id) {
    const trainer = trainers.find(t => t.id === id);
    if (!trainer) return;
    
    const newName = prompt('Name:', trainer.name);
    if (newName === null) return;
    
    const newEmail = prompt('Email:', trainer.email);
    if (newEmail === null) return;
    
    const newPhone = prompt('Phone:', trainer.phone);
    if (newPhone === null) return;
    
    const newSpecialization = prompt('Specialization:', trainer.specialization);
    if (newSpecialization === null) return;
    
    trainer.name = newName || trainer.name;
    trainer.email = newEmail || trainer.email;
    trainer.phone = newPhone || trainer.phone;
    trainer.specialization = newSpecialization || trainer.specialization;
    
    localStorage.setItem('trainers', JSON.stringify(trainers));
    displayTrainers();
    alert('✅ Trainer updated successfully!');
}

function deleteTrainer(id) {
    if (confirm('Are you sure you want to delete this trainer?')) {
        trainers = trainers.filter(t => t.id !== id);
        localStorage.setItem('trainers', JSON.stringify(trainers));
        displayTrainers();
    }
}

// Attendance Management
function updateMemberDropdown() {
    const select = document.getElementById('checkinMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    
    members.forEach(member => {
        select.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
}

document.getElementById('checkinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('checkinMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    if (!member) {
        alert('Please select a member');
        return;
    }
    
    const record = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        checkIn: new Date().toISOString(),
        checkOut: null
    };
    
    attendance.push(record);
    localStorage.setItem('attendance', JSON.stringify(attendance));
    
    e.target.reset();
    displayAttendance();
    alert(`${member.name} checked in successfully!`);
});

function displayAttendance() {
    const tbody = document.querySelector('#attendanceTable tbody');
    tbody.innerHTML = '';
    
    const today = new Date().toDateString();
    const todayRecords = attendance.filter(a => 
        new Date(a.checkIn).toDateString() === today
    );
    
    todayRecords.reverse().forEach(record => {
        const checkInTime = new Date(record.checkIn).toLocaleTimeString();
        const checkOutTime = record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : 'Active';
        
        const row = `
            <tr>
                <td>${record.memberName}</td>
                <td>${checkInTime}</td>
                <td>${checkOutTime}</td>
                <td>
                    ${!record.checkOut ? `<button class="action-btn checkout-btn" onclick="checkOut(${record.id})">Check Out</button>` : ''}
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function checkOut(id) {
    const record = attendance.find(a => a.id === id);
    if (record) {
        record.checkOut = new Date().toISOString();
        localStorage.setItem('attendance', JSON.stringify(attendance));
        displayAttendance();
        alert('Checked out successfully!');
    }
}

// Payments Management
function updatePaymentMemberDropdown() {
    const select = document.getElementById('paymentMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    
    members.forEach(member => {
        select.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
}

document.getElementById('paymentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('paymentMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    if (!member) {
        alert('Please select a member');
        return;
    }
    
    const payment = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        amount: parseFloat(document.getElementById('amount').value),
        method: document.getElementById('paymentMethod').value,
        note: document.getElementById('paymentNote').value,
        date: new Date().toISOString()
    };
    
    payments.push(payment);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    e.target.reset();
    displayPayments();
    
    // Generate receipt
    generateReceipt(payment, member);
});

function displayPayments() {
    const tbody = document.querySelector('#paymentsTable tbody');
    tbody.innerHTML = '';
    
    const sortedPayments = [...payments].reverse();
    sortedPayments.forEach(payment => {
        const date = new Date(payment.date).toLocaleDateString();
        
        const row = `
            <tr>
                <td>${date}</td>
                <td>${payment.memberName}</td>
                <td>D${payment.amount.toFixed(2)}</td>
                <td>${payment.method}</td>
                <td>${payment.note || '-'}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function generateReceipt(payment, member) {
    const receipt = `
PAYMENT RECEIPT
================
Receipt #: ${payment.id}
Date: ${new Date(payment.date).toLocaleString()}

Member: ${member.name}
Email: ${member.email}
Phone: ${member.phone}

Amount Paid: D${payment.amount.toFixed(2)}
Payment Method: ${payment.method}
Note: ${payment.note || 'N/A'}

Thank you for your payment!
    `;
    
    if (confirm('Payment recorded! Would you like to print the receipt?')) {
        printReceipt(receipt);
    }
}

function printReceipt(receipt) {
    const printWindow = window.open('', '', 'height=600,width=400');
    printWindow.document.write('<html><head><title>Receipt</title>');
    printWindow.document.write('<style>body{font-family:monospace;padding:20px;}</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write('<pre>' + receipt + '</pre>');
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}

// Classes Management
function updateTrainerDropdown() {
    const select = document.getElementById('trainerId');
    select.innerHTML = '<option value="">Select Trainer</option>';
    
    trainers.forEach(trainer => {
        select.innerHTML += `<option value="${trainer.id}">${trainer.name}</option>`;
    });
}

document.getElementById('classForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const trainerId = parseInt(document.getElementById('trainerId').value);
    const trainer = trainers.find(t => t.id === trainerId);
    
    if (!trainer) {
        alert('Please select a trainer');
        return;
    }
    
    const classData = {
        id: Date.now(),
        name: document.getElementById('className').value,
        trainerId: trainerId,
        trainerName: trainer.name,
        schedule: document.getElementById('schedule').value,
        duration: document.getElementById('duration').value,
        capacity: document.getElementById('capacity').value
    };
    
    classes.push(classData);
    localStorage.setItem('classes', JSON.stringify(classes));
    
    e.target.reset();
    displayClasses();
    alert('Class added successfully!');
});

function displayClasses() {
    const tbody = document.querySelector('#classesTable tbody');
    tbody.innerHTML = '';
    
    classes.forEach(classData => {
        const row = `
            <tr>
                <td>${classData.name}</td>
                <td>${classData.trainerName}</td>
                <td>${classData.schedule}</td>
                <td>${classData.duration} min</td>
                <td>${classData.capacity}</td>
                <td><button class="action-btn delete-btn" onclick="deleteClass(${classData.id})">Delete</button></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function deleteClass(id) {
    if (confirm('Are you sure you want to delete this class?')) {
        classes = classes.filter(c => c.id !== id);
        localStorage.setItem('classes', JSON.stringify(classes));
        displayClasses();
    }
}

// Equipment Management
document.getElementById('equipmentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const equipmentItem = {
        id: Date.now(),
        name: document.getElementById('equipmentName').value,
        quantity: parseInt(document.getElementById('equipmentQuantity').value),
        purchaseDate: document.getElementById('purchaseDate').value,
        cost: parseFloat(document.getElementById('equipmentCost').value),
        nextMaintenance: document.getElementById('nextMaintenance').value,
        status: document.getElementById('equipmentStatus').value
    };
    
    equipment.push(equipmentItem);
    localStorage.setItem('equipment', JSON.stringify(equipment));
    
    e.target.reset();
    displayEquipment();
    alert('Equipment added successfully!');
});

function displayEquipment() {
    const tbody = document.querySelector('#equipmentTable tbody');
    tbody.innerHTML = '';
    
    equipment.forEach(item => {
        const statusClass = `equipment-${item.status.toLowerCase().replace(' ', '-')}`;
        const row = `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.purchaseDate}</td>
                <td>D${item.cost.toFixed(2)}</td>
                <td>${item.nextMaintenance || 'N/A'}</td>
                <td class="${statusClass}">${item.status}</td>
                <td><button class="action-btn delete-btn" onclick="deleteEquipment(${item.id})">Delete</button></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function deleteEquipment(id) {
    if (confirm('Are you sure you want to delete this equipment?')) {
        equipment = equipment.filter(e => e.id !== id);
        localStorage.setItem('equipment', JSON.stringify(equipment));
        displayEquipment();
    }
}

// Reports Section
function initReports() {
    // Report tabs
    document.querySelectorAll('.report-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.report-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.report-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.report}-report`).classList.add('active');
        });
    });
    
    // Initialize dropdowns
    updateMemberActivityDropdown();
    updateMemberIdDropdown();
    
    // Generate initial reports
    generateRevenueReport();
    generateAttendanceReport();
    showOutstandingPayments();
    showRenewals();
    
    // Set default date for expense form
    document.getElementById('expenseDate').valueAsDate = new Date();
}

// Expense Management
document.getElementById('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const expense = {
        id: Date.now(),
        description: document.getElementById('expenseDescription').value,
        amount: parseFloat(document.getElementById('expenseAmount').value),
        category: document.getElementById('expenseCategory').value,
        date: document.getElementById('expenseDate').value
    };
    
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    e.target.reset();
    document.getElementById('expenseDate').valueAsDate = new Date();
    displayExpenses();
    generateRevenueReport();
    alert('Expense added successfully!');
});

function displayExpenses() {
    const tbody = document.querySelector('#expensesTable tbody');
    tbody.innerHTML = '';
    
    const sortedExpenses = [...expenses].reverse();
    sortedExpenses.forEach(expense => {
        const row = `
            <tr>
                <td>${expense.date}</td>
                <td>${expense.description}</td>
                <td>${expense.category}</td>
                <td>D${expense.amount.toFixed(2)}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function generateRevenueReport() {
    const filter = document.getElementById('revenueFilter').value;
    const now = new Date();
    let filteredPayments = [];
    let filteredExpenses = [];
    
    switch(filter) {
        case 'today':
            filteredPayments = payments.filter(p => 
                new Date(p.date).toDateString() === now.toDateString()
            );
            filteredExpenses = expenses.filter(e => 
                new Date(e.date).toDateString() === now.toDateString()
            );
            break;
        case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredPayments = payments.filter(p => new Date(p.date) >= weekAgo);
            filteredExpenses = expenses.filter(e => new Date(e.date) >= weekAgo);
            break;
        case 'month':
            filteredPayments = payments.filter(p => {
                const date = new Date(p.date);
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            });
            filteredExpenses = expenses.filter(e => {
                const date = new Date(e.date);
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            });
            break;
        case 'year':
            filteredPayments = payments.filter(p => 
                new Date(p.date).getFullYear() === now.getFullYear()
            );
            filteredExpenses = expenses.filter(e => 
                new Date(e.date).getFullYear() === now.getFullYear()
            );
            break;
    }
    
    const totalRevenue = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const profit = totalRevenue - totalExpenses;
    
    const content = `
        <div class="report-card">
            <h4>Total Revenue</h4>
            <div class="amount" style="color: #28a745;">D${totalRevenue.toFixed(2)}</div>
        </div>
        <div class="report-card">
            <h4>Total Expenses</h4>
            <div class="amount" style="color: #dc3545;">D${totalExpenses.toFixed(2)}</div>
        </div>
        <div class="report-card">
            <h4>Net Profit/Loss</h4>
            <div class="amount" style="color: ${profit >= 0 ? '#28a745' : '#dc3545'};">D${profit.toFixed(2)}</div>
        </div>
        <div class="report-card">
            <h4>Total Transactions</h4>
            <div class="amount">${filteredPayments.length}</div>
        </div>
    `;
    
    document.getElementById('revenueReportContent').innerHTML = content;
    displayExpenses();
}

function showOutstandingPayments() {
    const expiredMembers = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate < new Date();
    });
    
    let content = '<div class="table-container"><table><thead><tr><th>Member</th><th>Email</th><th>Expired On</th></tr></thead><tbody>';
    
    expiredMembers.forEach(member => {
        content += `
            <tr>
                <td>${member.name}</td>
                <td>${member.email}</td>
                <td>${member.endDate}</td>
            </tr>
        `;
    });
    
    content += '</tbody></table></div>';
    
    if (expiredMembers.length === 0) {
        content = '<p style="color: #28a745; font-weight: 600;">✓ No outstanding payments!</p>';
    }
    
    document.getElementById('outstandingPaymentsContent').innerHTML = content;
}

function printReport(type) {
    window.print();
}

// Attendance Reports
function generateAttendanceReport() {
    const filter = document.getElementById('attendanceFilter').value;
    const now = new Date();
    let filteredAttendance = [];
    
    switch(filter) {
        case 'today':
            filteredAttendance = attendance.filter(a => 
                new Date(a.checkIn).toDateString() === now.toDateString()
            );
            break;
        case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredAttendance = attendance.filter(a => new Date(a.checkIn) >= weekAgo);
            break;
        case 'month':
            filteredAttendance = attendance.filter(a => {
                const date = new Date(a.checkIn);
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            });
            break;
    }
    
    const uniqueMembers = new Set(filteredAttendance.map(a => a.memberId)).size;
    const totalVisits = filteredAttendance.length;
    const avgVisitsPerDay = filter === 'today' ? totalVisits : (totalVisits / (filter === 'week' ? 7 : 30)).toFixed(1);
    
    const content = `
        <div class="report-card">
            <h4>Total Visits</h4>
            <div class="amount">${totalVisits}</div>
        </div>
        <div class="report-card">
            <h4>Unique Members</h4>
            <div class="amount">${uniqueMembers}</div>
        </div>
        <div class="report-card">
            <h4>Avg Visits/Day</h4>
            <div class="amount">${avgVisitsPerDay}</div>
        </div>
    `;
    
    document.getElementById('attendanceReportContent').innerHTML = content;
    
    // Peak Hours Analysis
    analyzePeakHours(filteredAttendance);
    
    // Visit Frequency
    analyzeVisitFrequency();
}

function analyzePeakHours(attendanceData) {
    const hourCounts = {};
    
    attendanceData.forEach(record => {
        const hour = new Date(record.checkIn).getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    
    const sortedHours = Object.entries(hourCounts).sort((a, b) => b[1] - a[1]);
    
    let content = '<div class="table-container"><table><thead><tr><th>Time</th><th>Visits</th></tr></thead><tbody>';
    
    sortedHours.slice(0, 5).forEach(([hour, count]) => {
        const timeStr = `${hour}:00 - ${parseInt(hour) + 1}:00`;
        content += `<tr><td>${timeStr}</td><td>${count}</td></tr>`;
    });
    
    content += '</tbody></table></div>';
    
    if (sortedHours.length === 0) {
        content = '<p>No data available</p>';
    }
    
    document.getElementById('peakHoursContent').innerHTML = content;
}

function analyzeVisitFrequency() {
    const memberVisits = {};
    
    attendance.forEach(record => {
        memberVisits[record.memberId] = (memberVisits[record.memberId] || 0) + 1;
    });
    
    const sortedMembers = Object.entries(memberVisits)
        .map(([id, count]) => {
            const member = members.find(m => m.id === parseInt(id));
            return { name: member?.name || 'Unknown', count };
        })
        .sort((a, b) => b.count - a.count);
    
    let content = '<div class="table-container"><table><thead><tr><th>Member</th><th>Total Visits</th></tr></thead><tbody>';
    
    sortedMembers.slice(0, 10).forEach(member => {
        content += `<tr><td>${member.name}</td><td>${member.count}</td></tr>`;
    });
    
    content += '</tbody></table></div>';
    
    document.getElementById('visitFrequencyContent').innerHTML = content;
}

// Member Reports
function updateMemberActivityDropdown() {
    const select = document.getElementById('memberActivitySelect');
    select.innerHTML = '<option value="">Select Member</option>';
    
    members.forEach(member => {
        select.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
}

function viewMemberActivity() {
    const memberId = parseInt(document.getElementById('memberActivitySelect').value);
    if (!memberId) {
        alert('Please select a member');
        return;
    }
    
    const member = members.find(m => m.id === memberId);
    const memberAttendance = attendance.filter(a => a.memberId === memberId);
    const memberPayments = payments.filter(p => p.memberId === memberId);
    
    let content = `
        <div class="report-card">
            <h4>${member.name}'s Activity</h4>
            <p><strong>Email:</strong> ${member.email}</p>
            <p><strong>Phone:</strong> ${member.phone}</p>
            <p><strong>Membership:</strong> ${member.membershipType}</p>
            <p><strong>Status:</strong> ${new Date(member.endDate) >= new Date() ? 'Active' : 'Expired'}</p>
            <p><strong>Total Visits:</strong> ${memberAttendance.length}</p>
            <p><strong>Total Payments:</strong> D${memberPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}</p>
        </div>
        
        <h4 style="margin-top: 20px;">Recent Attendance</h4>
        <div class="table-container">
            <table>
                <thead><tr><th>Date</th><th>Check-In</th><th>Check-Out</th></tr></thead>
                <tbody>
    `;
    
    memberAttendance.slice(-10).reverse().forEach(record => {
        const date = new Date(record.checkIn).toLocaleDateString();
        const checkIn = new Date(record.checkIn).toLocaleTimeString();
        const checkOut = record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : 'N/A';
        content += `<tr><td>${date}</td><td>${checkIn}</td><td>${checkOut}</td></tr>`;
    });
    
    content += `
                </tbody>
            </table>
        </div>
        
        <h4 style="margin-top: 20px;">Payment History</h4>
        <div class="table-container">
            <table>
                <thead><tr><th>Date</th><th>Amount</th><th>Method</th></tr></thead>
                <tbody>
    `;
    
    memberPayments.reverse().forEach(payment => {
        const date = new Date(payment.date).toLocaleDateString();
        content += `<tr><td>${date}</td><td>D${payment.amount.toFixed(2)}</td><td>${payment.method}</td></tr>`;
    });
    
    content += '</tbody></table></div>';
    
    document.getElementById('memberActivityContent').innerHTML = content;
}

function showRenewals() {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    const expiringMembers = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate > new Date() && endDate <= thirtyDaysFromNow;
    });
    
    let content = '<div class="table-container"><table><thead><tr><th>Member</th><th>Email</th><th>Expires On</th><th>Days Left</th></tr></thead><tbody>';
    
    expiringMembers.forEach(member => {
        const daysLeft = Math.ceil((new Date(member.endDate) - new Date()) / (1000 * 60 * 60 * 24));
        content += `
            <tr>
                <td>${member.name}</td>
                <td>${member.email}</td>
                <td>${member.endDate}</td>
                <td>${daysLeft} days</td>
            </tr>
        `;
    });
    
    content += '</tbody></table></div>';
    
    if (expiringMembers.length === 0) {
        content = '<p style="color: #28a745; font-weight: 600;">✓ No memberships expiring in the next 30 days!</p>';
    }
    
    document.getElementById('renewalsContent').innerHTML = content;
}

// Member ID Card
function updateMemberIdDropdown() {
    const select = document.getElementById('memberIdSelect');
    select.innerHTML = '<option value="">Select Member</option>';
    
    members.forEach(member => {
        select.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
}

function generateMemberCard() {
    const memberId = parseInt(document.getElementById('memberIdSelect').value);
    if (!memberId) {
        alert('Please select a member');
        return;
    }
    
    const member = members.find(m => m.id === memberId);
    const photoHtml = member.photo ? 
        `<img src="${member.photo}" class="member-card-photo" alt="${member.name}">` : 
        '<div class="member-card-photo" style="display:flex;align-items:center;justify-content:center;font-size:40px;">👤</div>';
    
    const cardHtml = `
        <div class="member-card">
            <div class="member-card-header">
                <h2 style="margin-bottom: 10px;">🏋️ GYM MEMBER CARD</h2>
                ${photoHtml}
            </div>
            <div class="member-card-info">
                <p><strong>ID:</strong> ${member.id}</p>
                <p><strong>Name:</strong> ${member.name}</p>
                <p><strong>Email:</strong> ${member.email}</p>
                <p><strong>Phone:</strong> ${member.phone}</p>
                <p><strong>Membership:</strong> ${member.membershipType}</p>
                <p><strong>Valid Until:</strong> ${member.endDate}</p>
            </div>
        </div>
    `;
    
    document.getElementById('memberCardContent').innerHTML = cardHtml;
}

function printMemberCard() {
    const cardContent = document.getElementById('memberCardContent').innerHTML;
    if (!cardContent) {
        alert('Please generate a member card first');
        return;
    }
    
    document.getElementById('memberCardPrint').innerHTML = cardContent;
    window.print();
}

// Communications Section
function initCommunications() {
    updateNotificationMemberDropdown();
    displayAnnouncements();
    displayNotifications();
    
    // Show/hide individual member select
    document.getElementById('recipientType').addEventListener('change', (e) => {
        const individualSelect = document.getElementById('individualMember');
        individualSelect.style.display = e.target.value === 'Individual' ? 'block' : 'none';
    });
}

function updateNotificationMemberDropdown() {
    const select = document.getElementById('individualMember');
    select.innerHTML = '<option value="">Select Member</option>';
    
    members.forEach(member => {
        select.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
}

// Notifications
document.getElementById('notificationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const type = document.getElementById('notificationType').value;
    const recipientType = document.getElementById('recipientType').value;
    const subject = document.getElementById('notificationSubject').value;
    const message = document.getElementById('notificationMessage').value;
    
    let recipients = [];
    
    switch(recipientType) {
        case 'All':
            recipients = members.map(m => m.name);
            break;
        case 'Active':
            recipients = members.filter(m => new Date(m.endDate) >= new Date()).map(m => m.name);
            break;
        case 'Expiring':
            const sevenDays = new Date();
            sevenDays.setDate(sevenDays.getDate() + 7);
            recipients = members.filter(m => {
                const endDate = new Date(m.endDate);
                return endDate > new Date() && endDate <= sevenDays;
            }).map(m => m.name);
            break;
        case 'Individual':
            const memberId = parseInt(document.getElementById('individualMember').value);
            const member = members.find(m => m.id === memberId);
            if (member) recipients = [member.name];
            break;
    }
    
    const notification = {
        id: Date.now(),
        type: type,
        recipients: recipients.join(', '),
        recipientCount: recipients.length,
        subject: subject,
        message: message,
        date: new Date().toISOString(),
        status: 'Sent'
    };
    
    notifications.push(notification);
    localStorage.setItem('notifications', JSON.stringify(notifications));
    
    e.target.reset();
    displayNotifications();
    alert(`Notification sent to ${recipients.length} recipient(s)!`);
});

function displayNotifications() {
    const tbody = document.querySelector('#notificationsTable tbody');
    tbody.innerHTML = '';
    
    const sortedNotifications = [...notifications].reverse();
    sortedNotifications.forEach(notif => {
        const date = new Date(notif.date).toLocaleString();
        const row = `
            <tr>
                <td>${date}</td>
                <td>${notif.type}</td>
                <td>${notif.recipientCount}</td>
                <td>${notif.subject}</td>
                <td><span class="notification-status notification-sent">${notif.status}</span></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Announcements
document.getElementById('announcementForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const announcement = {
        id: Date.now(),
        title: document.getElementById('announcementTitle').value,
        content: document.getElementById('announcementContent').value,
        date: new Date().toISOString()
    };
    
    announcements.push(announcement);
    localStorage.setItem('announcements', JSON.stringify(announcements));
    
    e.target.reset();
    displayAnnouncements();
    alert('Announcement posted successfully!');
});

function displayAnnouncements() {
    const container = document.getElementById('announcementsList');
    container.innerHTML = '';
    
    const sortedAnnouncements = [...announcements].reverse();
    sortedAnnouncements.forEach(announcement => {
        const date = new Date(announcement.date).toLocaleString();
        const html = `
            <div class="announcement-item">
                <h4>${announcement.title}</h4>
                <div class="date">${date}</div>
                <p>${announcement.content}</p>
            </div>
        `;
        container.innerHTML += html;
    });
    
    if (announcements.length === 0) {
        container.innerHTML = '<p style="color: #999;">No announcements yet.</p>';
    }
}

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('gymTheme') || 'purple';
    document.body.setAttribute('data-theme', savedTheme);
    document.getElementById('themeSelect').value = savedTheme;
}

document.getElementById('themeSelect').addEventListener('change', (e) => {
    const theme = e.target.value;
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('gymTheme', theme);
    
    // Add a nice animation effect
    document.body.style.animation = 'themeChange 0.5s ease';
    setTimeout(() => {
        document.body.style.animation = '';
    }, 500);
});

// Initialize theme on page load
initTheme();

// Add CSS animation for theme change
const style = document.createElement('style');
style.textContent = `
    @keyframes themeChange {
        0% { opacity: 0.8; }
        50% { opacity: 0.9; }
        100% { opacity: 1; }
    }
`;
document.head.appendChild(style);

// Additional Data Storage
let workouts = JSON.parse(localStorage.getItem('workouts')) || [];
let measurements = JSON.parse(localStorage.getItem('measurements')) || [];
let staff = JSON.parse(localStorage.getItem('staff')) || [];
let staffAttendance = JSON.parse(localStorage.getItem('staffAttendance')) || [];
let lockers = JSON.parse(localStorage.getItem('lockers')) || [];
let gymInfo = JSON.parse(localStorage.getItem('gymInfo')) || {
    name: 'AG Gym',
    address: '',
    phone: '',
    email: ''
};

// Update loadSection function
const originalLoadSection = loadSection;
loadSection = function(section) {
    originalLoadSection(section);
    
    switch(section) {
        case 'workouts':
            displayWorkouts();
            updateWorkoutMemberDropdowns();
            break;
        case 'staff':
            displayStaff();
            updateStaffDropdown();
            break;
        case 'lockers':
            displayLockers();
            updateLockerDropdowns();
            break;
        case 'settings':
            initSettings();
            break;
        case 'dashboard':
            showRecentActivity();
            break;
    }
};

// Quick Actions
function quickCheckIn() {
    const memberId = prompt('Enter Member ID:');
    if (!memberId) return;
    
    const member = members.find(m => m.id === parseInt(memberId));
    if (!member) {
        alert('Member not found!');
        return;
    }
    
    const record = {
        id: Date.now(),
        memberId: member.id,
        memberName: member.name,
        checkIn: new Date().toISOString(),
        checkOut: null
    };
    
    attendance.push(record);
    localStorage.setItem('attendance', JSON.stringify(attendance));
    alert(`${member.name} checked in successfully!`);
    updateDashboard();
}

function quickPayment() {
    document.querySelector('[data-section="payments"]').click();
}

function quickAddMember() {
    document.querySelector('[data-section="members"]').click();
}

function viewTodaySchedule() {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const todayClasses = classes.filter(c => c.schedule.includes(today.substring(0, 3)));
    
    if (todayClasses.length === 0) {
        alert('No classes scheduled for today');
        return;
    }
    
    let schedule = `Today's Schedule (${today}):\n\n`;
    todayClasses.forEach(c => {
        schedule += `${c.name} - ${c.trainerName}\n${c.schedule}\n\n`;
    });
    alert(schedule);
}

// Recent Activity
function showRecentActivity() {
    const container = document.getElementById('recentActivity');
    const activities = [];
    
    // Get recent check-ins
    attendance.slice(-5).reverse().forEach(a => {
        activities.push({
            time: new Date(a.checkIn),
            action: `${a.memberName} checked in`,
            type: 'checkin'
        });
    });
    
    // Get recent payments
    payments.slice(-5).reverse().forEach(p => {
        activities.push({
            time: new Date(p.date),
            action: `${p.memberName} paid D${p.amount.toFixed(2)}`,
            type: 'payment'
        });
    });
    
    // Sort by time
    activities.sort((a, b) => b.time - a.time);
    
    let html = '';
    activities.slice(0, 10).forEach(activity => {
        html += `
            <div class="activity-item">
                <div class="time">${activity.time.toLocaleString()}</div>
                <div class="action">${activity.action}</div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<p>No recent activity</p>';
}

// Workout Plans
function updateWorkoutMemberDropdowns() {
    const selects = ['workoutMemberId', 'measurementMemberId'];
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        select.innerHTML = '<option value="">Select Member</option>';
        members.forEach(member => {
            select.innerHTML += `<option value="${member.id}">${member.name}</option>`;
        });
    });
}

document.getElementById('workoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('workoutMemberId').value);
    const member = members.find(m => m.id === memberId);
    
    const workout = {
        id: Date.now(),
        name: document.getElementById('workoutName').value,
        memberId: memberId,
        memberName: member.name,
        level: document.getElementById('workoutLevel').value,
        exercises: document.getElementById('workoutExercises').value,
        notes: document.getElementById('workoutNotes').value,
        created: new Date().toISOString()
    };
    
    workouts.push(workout);
    localStorage.setItem('workouts', JSON.stringify(workouts));
    
    e.target.reset();
    displayWorkouts();
    alert('Workout plan created!');
});

document.getElementById('measurementForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('measurementMemberId').value);
    const member = members.find(m => m.id === memberId);
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value);
    const bmi = (weight / ((height/100) ** 2)).toFixed(1);
    
    const measurement = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        weight: weight,
        height: height,
        bmi: bmi,
        chest: document.getElementById('chest').value,
        waist: document.getElementById('waist').value,
        hips: document.getElementById('hips').value,
        arms: document.getElementById('arms').value,
        date: new Date().toISOString()
    };
    
    measurements.push(measurement);
    localStorage.setItem('measurements', JSON.stringify(measurements));
    
    e.target.reset();
    alert(`Measurement recorded! BMI: ${bmi}`);
});

function displayWorkouts() {
    const tbody = document.querySelector('#workoutsTable tbody');
    tbody.innerHTML = '';
    
    workouts.reverse().forEach(workout => {
        const date = new Date(workout.created).toLocaleDateString();
        const row = `
            <tr>
                <td>${workout.name}</td>
                <td>${workout.memberName}</td>
                <td>${workout.level}</td>
                <td>${date}</td>
                <td>
                    <button class="action-btn" onclick="viewWorkout(${workout.id})">View</button>
                    <button class="action-btn delete-btn" onclick="deleteWorkout(${workout.id})">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function viewWorkout(id) {
    const workout = workouts.find(w => w.id === id);
    if (!workout) return;
    
    alert(`Workout Plan: ${workout.name}\nMember: ${workout.memberName}\nLevel: ${workout.level}\n\nExercises:\n${workout.exercises}\n\nNotes: ${workout.notes || 'None'}`);
}

function deleteWorkout(id) {
    if (confirm('Delete this workout plan?')) {
        workouts = workouts.filter(w => w.id !== id);
        localStorage.setItem('workouts', JSON.stringify(workouts));
        displayWorkouts();
    }
}

// Staff Management
function updateStaffDropdown() {
    const select = document.getElementById('staffAttendanceId');
    select.innerHTML = '<option value="">Select Staff</option>';
    staff.forEach(s => {
        select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
    });
}

document.getElementById('staffForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const staffMember = {
        id: Date.now(),
        name: document.getElementById('staffName').value,
        email: document.getElementById('staffEmail').value,
        phone: document.getElementById('staffPhone').value,
        role: document.getElementById('staffRole').value,
        salary: parseFloat(document.getElementById('staffSalary').value),
        joinDate: document.getElementById('staffJoinDate').value
    };
    
    staff.push(staffMember);
    localStorage.setItem('staff', JSON.stringify(staff));
    
    e.target.reset();
    displayStaff();
    updateStaffDropdown();
    alert('Staff member added!');
});

document.getElementById('staffAttendanceForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const staffId = parseInt(document.getElementById('staffAttendanceId').value);
    const staffMember = staff.find(s => s.id === staffId);
    
    const record = {
        id: Date.now(),
        staffId: staffId,
        staffName: staffMember.name,
        status: document.getElementById('staffAttendanceStatus').value,
        date: new Date().toISOString()
    };
    
    staffAttendance.push(record);
    localStorage.setItem('staffAttendance', JSON.stringify(staffAttendance));
    
    e.target.reset();
    alert('Attendance marked!');
});

function displayStaff() {
    const tbody = document.querySelector('#staffTable tbody');
    tbody.innerHTML = '';
    
    staff.forEach(s => {
        const row = `
            <tr>
                <td>${s.name}</td>
                <td>${s.role}</td>
                <td>${s.email}</td>
                <td>${s.phone}</td>
                <td>D${s.salary.toFixed(2)}</td>
                <td>${s.joinDate}</td>
                <td><button class="action-btn delete-btn" onclick="deleteStaff(${s.id})">Delete</button></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function deleteStaff(id) {
    if (confirm('Delete this staff member?')) {
        staff = staff.filter(s => s.id !== id);
        localStorage.setItem('staff', JSON.stringify(staff));
        displayStaff();
        updateStaffDropdown();
    }
}

// Locker Management
function updateLockerDropdowns() {
    const lockerSelect = document.getElementById('assignLockerId');
    lockerSelect.innerHTML = '<option value="">Select Locker</option>';
    
    const availableLockers = lockers.filter(l => l.status === 'Available');
    availableLockers.forEach(locker => {
        lockerSelect.innerHTML += `<option value="${locker.id}">Locker ${locker.number} (${locker.size})</option>`;
    });
    
    const memberSelect = document.getElementById('assignLockerMemberId');
    memberSelect.innerHTML = '<option value="">Select Member</option>';
    members.forEach(member => {
        memberSelect.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
}

document.getElementById('lockerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const locker = {
        id: Date.now(),
        number: document.getElementById('lockerNumber').value,
        size: document.getElementById('lockerSize').value,
        fee: parseFloat(document.getElementById('lockerFee').value),
        status: 'Available',
        assignedTo: null,
        assignedMember: null
    };
    
    lockers.push(locker);
    localStorage.setItem('lockers', JSON.stringify(lockers));
    
    e.target.reset();
    displayLockers();
    updateLockerDropdowns();
    alert('Locker added!');
});

document.getElementById('assignLockerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const lockerId = parseInt(document.getElementById('assignLockerId').value);
    const memberId = parseInt(document.getElementById('assignLockerMemberId').value);
    const member = members.find(m => m.id === memberId);
    const locker = lockers.find(l => l.id === lockerId);
    
    locker.status = 'Occupied';
    locker.assignedTo = memberId;
    locker.assignedMember = member.name;
    locker.startDate = document.getElementById('lockerStartDate').value;
    locker.endDate = document.getElementById('lockerEndDate').value;
    
    localStorage.setItem('lockers', JSON.stringify(lockers));
    
    e.target.reset();
    displayLockers();
    updateLockerDropdowns();
    alert(`Locker ${locker.number} assigned to ${member.name}!`);
});

function displayLockers() {
    const grid = document.getElementById('lockerGrid');
    grid.innerHTML = '';
    
    if (lockers.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No lockers added yet</p>';
        return;
    }
    
    lockers.forEach(locker => {
        const statusClass = locker.status === 'Available' ? 'locker-available' : 'locker-occupied';
        const html = `
            <div class="locker-item ${statusClass}" onclick="viewLocker(${locker.id})">
                <h4>🔒 ${locker.number}</h4>
                <p>${locker.size}</p>
                <p>${locker.status}</p>
                ${locker.assignedMember ? `<p><small>${locker.assignedMember}</small></p>` : ''}
            </div>
        `;
        grid.innerHTML += html;
    });
}

function viewLocker(id) {
    const locker = lockers.find(l => l.id === id);
    if (!locker) return;
    
    let info = `Locker ${locker.number}\nSize: ${locker.size}\nFee: D${locker.fee}/month\nStatus: ${locker.status}`;
    
    if (locker.assignedMember) {
        info += `\n\nAssigned to: ${locker.assignedMember}\nFrom: ${locker.startDate}\nTo: ${locker.endDate}`;
        
        if (confirm(info + '\n\nRelease this locker?')) {
            locker.status = 'Available';
            locker.assignedTo = null;
            locker.assignedMember = null;
            localStorage.setItem('lockers', JSON.stringify(lockers));
            displayLockers();
            updateLockerDropdowns();
        }
    } else {
        alert(info);
    }
}

// Settings & Tools
function initSettings() {
    // Update QR member dropdown
    const qrSelect = document.getElementById('qrMemberId');
    qrSelect.innerHTML = '<option value="">Select Member</option>';
    members.forEach(member => {
        qrSelect.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    });
    
    // Load gym info
    document.getElementById('gymName').value = gymInfo.name;
    document.getElementById('gymAddress').value = gymInfo.address;
    document.getElementById('gymPhone').value = gymInfo.phone;
    document.getElementById('gymEmail').value = gymInfo.email;
    
    // Show system stats
    showSystemStats();
}

document.getElementById('gymInfoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    gymInfo = {
        name: document.getElementById('gymName').value,
        address: document.getElementById('gymAddress').value,
        phone: document.getElementById('gymPhone').value,
        email: document.getElementById('gymEmail').value
    };
    
    localStorage.setItem('gymInfo', JSON.stringify(gymInfo));
    alert('Gym information saved!');
});

function generateQRCode() {
    const memberId = document.getElementById('qrMemberId').value;
    if (!memberId) {
        alert('Please select a member');
        return;
    }
    
    const member = members.find(m => m.id === parseInt(memberId));
    const qrData = `MEMBER:${member.id}:${member.name}:${member.email}`;
    
    const container = document.getElementById('qrCodeDisplay');
    container.innerHTML = '<h4 style="margin-bottom: 10px;">' + member.name + '</h4>';
    
    new QRCode(container, {
        text: qrData,
        width: 200,
        height: 200,
        colorDark: getComputedStyle(document.body).getPropertyValue('--primary-color') || '#667eea',
        colorLight: '#ffffff',
    });
}

// Backup & Restore
function exportData() {
    const allData = {
        members,
        trainers,
        attendance,
        payments,
        classes,
        equipment,
        expenses,
        notifications,
        announcements,
        workouts,
        measurements,
        staff,
        staffAttendance,
        lockers,
        gymInfo,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `gym-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    alert('Data exported successfully!');
}

function importData() {
    if (!confirm('This will replace all current data. Continue?')) return;
    
    const input = document.getElementById('importFile');
    input.click();
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                
                // Restore all data
                members = data.members || [];
                trainers = data.trainers || [];
                attendance = data.attendance || [];
                payments = data.payments || [];
                classes = data.classes || [];
                equipment = data.equipment || [];
                expenses = data.expenses || [];
                notifications = data.notifications || [];
                announcements = data.announcements || [];
                workouts = data.workouts || [];
                measurements = data.measurements || [];
                staff = data.staff || [];
                staffAttendance = data.staffAttendance || [];
                lockers = data.lockers || [];
                gymInfo = data.gymInfo || gymInfo;
                
                // Save to localStorage
                localStorage.setItem('members', JSON.stringify(members));
                localStorage.setItem('trainers', JSON.stringify(trainers));
                localStorage.setItem('attendance', JSON.stringify(attendance));
                localStorage.setItem('payments', JSON.stringify(payments));
                localStorage.setItem('classes', JSON.stringify(classes));
                localStorage.setItem('equipment', JSON.stringify(equipment));
                localStorage.setItem('expenses', JSON.stringify(expenses));
                localStorage.setItem('notifications', JSON.stringify(notifications));
                localStorage.setItem('announcements', JSON.stringify(announcements));
                localStorage.setItem('workouts', JSON.stringify(workouts));
                localStorage.setItem('measurements', JSON.stringify(measurements));
                localStorage.setItem('staff', JSON.stringify(staff));
                localStorage.setItem('staffAttendance', JSON.stringify(staffAttendance));
                localStorage.setItem('lockers', JSON.stringify(lockers));
                localStorage.setItem('gymInfo', JSON.stringify(gymInfo));
                
                alert('Data imported successfully! Refreshing page...');
                location.reload();
            } catch (error) {
                alert('Error importing data: ' + error.message);
            }
        };
        reader.readAsText(file);
    };
}

function clearAllData() {
    if (!confirm('⚠️ WARNING: This will delete ALL data permanently. Are you absolutely sure?')) return;
    if (!confirm('This action cannot be undone. Continue?')) return;
    
    localStorage.clear();
    alert('All data cleared! Refreshing page...');
    location.reload();
}

function showSystemStats() {
    const totalData = members.length + trainers.length + attendance.length + 
                     payments.length + classes.length + equipment.length;
    
    const storageUsed = new Blob([JSON.stringify(localStorage)]).size;
    const storageKB = (storageUsed / 1024).toFixed(2);
    
    const html = `
        <div class="stat-item">
            <h4>Total Records</h4>
            <div class="value">${totalData}</div>
        </div>
        <div class="stat-item">
            <h4>Storage Used</h4>
            <div class="value">${storageKB} KB</div>
        </div>
        <div class="stat-item">
            <h4>Members</h4>
            <div class="value">${members.length}</div>
        </div>
        <div class="stat-item">
            <h4>Staff</h4>
            <div class="value">${staff.length}</div>
        </div>
        <div class="stat-item">
            <h4>Lockers</h4>
            <div class="value">${lockers.length}</div>
        </div>
        <div class="stat-item">
            <h4>Workout Plans</h4>
            <div class="value">${workouts.length}</div>
        </div>
    `;
    
    document.getElementById('systemStats').innerHTML = html;
}

// Additional Storage
let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
let ptSessions = JSON.parse(localStorage.getItem('ptSessions')) || [];
let gallery = JSON.parse(localStorage.getItem('gallery')) || [];
let notificationSettings = JSON.parse(localStorage.getItem('notificationSettings')) || {
    birthday: true,
    expiry: true,
    payment: true
};

// Update member form to include new fields
const originalMemberFormHandler = document.getElementById('memberForm').onsubmit;
document.getElementById('memberForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const photoFile = document.getElementById('memberPhoto').files[0];
    let photoData = null;
    
    if (photoFile) {
        photoData = await fileToBase64(photoFile);
    }
    
    const member = {
        id: Date.now(),
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value,
        emergencyContact: document.getElementById('emergencyContact').value,
        emergencyPhone: document.getElementById('emergencyPhone').value,
        birthday: document.getElementById('memberBirthday').value,
        referredBy: document.getElementById('referredBy').value,
        membershipType: document.getElementById('membershipType').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        photo: photoData,
        healthNotes: document.getElementById('healthNotes').value,
        status: 'active',
        joinedDate: new Date().toISOString(),
        referrals: 0,
        rewardPoints: 0
    };
    
    // Check if referred by someone
    if (member.referredBy) {
        const referrer = members.find(m => m.name.toLowerCase() === member.referredBy.toLowerCase());
        if (referrer) {
            referrer.referrals = (referrer.referrals || 0) + 1;
            referrer.rewardPoints = (referrer.rewardPoints || 0) + 100;
        }
    }
    
    members.push(member);
    localStorage.setItem('members', JSON.stringify(members));
    
    e.target.reset();
    displayMembers();
    alert('Member added successfully!');
});

// Bookings System
function updateBookingDropdowns() {
    const memberSelect = document.getElementById('bookingMemberId');
    memberSelect.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        memberSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
    
    const classSelect = document.getElementById('bookingClassId');
    classSelect.innerHTML = '<option value="">Select Class</option>';
    classes.forEach(c => {
        classSelect.innerHTML += `<option value="${c.id}">${c.name} - ${c.schedule}</option>`;
    });
}

document.getElementById('bookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('bookingMemberId').value);
    const classId = parseInt(document.getElementById('bookingClassId').value);
    const member = members.find(m => m.id === memberId);
    const classData = classes.find(c => c.id === classId);
    
    const booking = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        classId: classId,
        className: classData.name,
        date: document.getElementById('bookingDate').value,
        status: 'Confirmed',
        bookedOn: new Date().toISOString()
    };
    
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    e.target.reset();
    displayBookings();
    alert('Class booked successfully!');
});

// PT Sessions
document.getElementById('ptSessionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('ptMemberId').value);
    const trainerId = parseInt(document.getElementById('ptTrainerId').value);
    const member = members.find(m => m.id === memberId);
    const trainer = trainers.find(t => t.id === trainerId);
    
    const session = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        trainerId: trainerId,
        trainerName: trainer.name,
        dateTime: document.getElementById('ptDateTime').value,
        duration: document.getElementById('ptDuration').value,
        fee: parseFloat(document.getElementById('ptFee').value),
        status: 'Scheduled'
    };
    
    ptSessions.push(session);
    localStorage.setItem('ptSessions', JSON.stringify(ptSessions));
    
    e.target.reset();
    displayPTSessions();
    alert('PT session scheduled!');
});

function displayBookings() {
    const tbody = document.querySelector('#bookingsTable tbody');
    tbody.innerHTML = '';
    
    const upcomingBookings = bookings.filter(b => new Date(b.date) >= new Date());
    upcomingBookings.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    upcomingBookings.forEach(booking => {
        const row = `
            <tr>
                <td>${booking.date}</td>
                <td>${booking.memberName}</td>
                <td>${booking.className}</td>
                <td><span class="booking-${booking.status.toLowerCase()}">${booking.status}</span></td>
                <td><button class="action-btn delete-btn" onclick="cancelBooking(${booking.id})">Cancel</button></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function displayPTSessions() {
    const tbody = document.querySelector('#ptSessionsTable tbody');
    tbody.innerHTML = '';
    
    ptSessions.reverse().forEach(session => {
        const dateTime = new Date(session.dateTime).toLocaleString();
        const row = `
            <tr>
                <td>${dateTime}</td>
                <td>${session.memberName}</td>
                <td>${session.trainerName}</td>
                <td>${session.duration} min</td>
                <td>D${session.fee.toFixed(2)}</td>
                <td>${session.status}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function cancelBooking(id) {
    if (confirm('Cancel this booking?')) {
        const booking = bookings.find(b => b.id === id);
        booking.status = 'Cancelled';
        localStorage.setItem('bookings', JSON.stringify(bookings));
        displayBookings();
    }
}

// Leaderboard
function initLeaderboard() {
    document.querySelectorAll('.lb-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.lb-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.lb-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.lb}-lb`).classList.add('active');
            
            if (btn.dataset.lb === 'attendance') showAttendanceLeaderboard();
            if (btn.dataset.lb === 'streak') showStreakLeaderboard();
            if (btn.dataset.lb === 'referrals') showReferralsLeaderboard();
            if (btn.dataset.lb === 'transformation') showTransformations();
        });
    });
    
    showAttendanceLeaderboard();
}

function showAttendanceLeaderboard() {
    const memberVisits = {};
    
    attendance.forEach(record => {
        memberVisits[record.memberId] = (memberVisits[record.memberId] || 0) + 1;
    });
    
    const sorted = Object.entries(memberVisits)
        .map(([id, count]) => {
            const member = members.find(m => m.id === parseInt(id));
            const thisMonth = attendance.filter(a => {
                const date = new Date(a.checkIn);
                const now = new Date();
                return a.memberId === parseInt(id) && 
                       date.getMonth() === now.getMonth() && 
                       date.getFullYear() === now.getFullYear();
            }).length;
            return { member: member?.name || 'Unknown', total: count, thisMonth };
        })
        .sort((a, b) => b.total - a.total);
    
    // Podium
    if (sorted[0]) {
        document.getElementById('first-place').innerHTML = `<h3>${sorted[0].member}</h3><p>${sorted[0].total} visits</p>`;
    }
    if (sorted[1]) {
        document.getElementById('second-place').innerHTML = `<h3>${sorted[1].member}</h3><p>${sorted[1].total} visits</p>`;
    }
    if (sorted[2]) {
        document.getElementById('third-place').innerHTML = `<h3>${sorted[2].member}</h3><p>${sorted[2].total} visits</p>`;
    }
    
    // Table
    const tbody = document.querySelector('#attendanceLeaderboard tbody');
    tbody.innerHTML = '';
    
    sorted.forEach((item, index) => {
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td>${item.member}</td>
                <td>${item.total}</td>
                <td>${item.thisMonth}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function showStreakLeaderboard() {
    const memberStreaks = members.map(member => {
        const memberAttendance = attendance
            .filter(a => a.memberId === member.id)
            .sort((a, b) => new Date(a.checkIn) - new Date(b.checkIn));
        
        let currentStreak = 0;
        let bestStreak = 0;
        let lastDate = null;
        
        memberAttendance.forEach(record => {
            const date = new Date(record.checkIn).toDateString();
            if (lastDate) {
                const dayDiff = (new Date(date) - new Date(lastDate)) / (1000 * 60 * 60 * 24);
                if (dayDiff === 1) {
                    currentStreak++;
                } else if (dayDiff > 1) {
                    bestStreak = Math.max(bestStreak, currentStreak);
                    currentStreak = 1;
                }
            } else {
                currentStreak = 1;
            }
            lastDate = date;
        });
        
        bestStreak = Math.max(bestStreak, currentStreak);
        
        return { name: member.name, currentStreak, bestStreak };
    }).sort((a, b) => b.currentStreak - a.currentStreak);
    
    const tbody = document.querySelector('#streakLeaderboard tbody');
    tbody.innerHTML = '';
    
    memberStreaks.forEach((item, index) => {
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td><span class="streak-badge ${item.currentStreak >= 7 ? 'fire' : ''}">🔥 ${item.currentStreak} days</span></td>
                <td>${item.bestStreak} days</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function showReferralsLeaderboard() {
    const sorted = members
        .filter(m => m.referrals > 0)
        .sort((a, b) => b.referrals - a.referrals);
    
    const tbody = document.querySelector('#referralsLeaderboard tbody');
    tbody.innerHTML = '';
    
    sorted.forEach((member, index) => {
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td>${member.name}</td>
                <td>${member.referrals || 0}</td>
                <td>⭐ ${member.rewardPoints || 0}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
    
    if (sorted.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No referrals yet</td></tr>';
    }
}

// Gallery
document.getElementById('galleryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const memberId = parseInt(document.getElementById('galleryMemberId').value);
    const member = members.find(m => m.id === memberId);
    const photoFile = document.getElementById('transformationPhoto').files[0];
    
    if (!photoFile) {
        alert('Please select a photo');
        return;
    }
    
    const photoData = await fileToBase64(photoFile);
    
    const galleryItem = {
        id: Date.now(),
        memberId: memberId,
        memberName: member.name,
        type: document.getElementById('photoType').value,
        photo: photoData,
        caption: document.getElementById('photoCaption').value,
        weight: document.getElementById('weightAtPhoto').value,
        uploadDate: new Date().toISOString()
    };
    
    gallery.push(galleryItem);
    localStorage.setItem('gallery', JSON.stringify(gallery));
    
    e.target.reset();
    displayGallery();
    alert('Photo uploaded!');
});

function displayGallery() {
    const grid = document.getElementById('galleryGrid');
    grid.innerHTML = '';
    
    gallery.reverse().forEach(item => {
        const badgeClass = `badge-${item.type.toLowerCase()}`;
        const html = `
            <div class="gallery-item">
                <img src="${item.photo}" alt="${item.memberName}">
                <div class="gallery-info">
                    <span class="badge ${badgeClass}">${item.type}</span>
                    <h4>${item.memberName}</h4>
                    <p>${item.caption || ''}</p>
                    ${item.weight ? `<p><strong>Weight:</strong> ${item.weight} kg</p>` : ''}
                    <p><small>${new Date(item.uploadDate).toLocaleDateString()}</small></p>
                </div>
            </div>
        `;
        grid.innerHTML += html;
    });
    
    if (gallery.length === 0) {
        grid.innerHTML = '<p style="text-align:center;grid-column:1/-1;">No photos yet</p>';
    }
}

function showTransformations() {
    const grid = document.getElementById('transformationsGrid');
    grid.innerHTML = '';
    
    // Group photos by member
    const memberPhotos = {};
    gallery.forEach(item => {
        if (!memberPhotos[item.memberId]) {
            memberPhotos[item.memberId] = [];
        }
        memberPhotos[item.memberId].push(item);
    });
    
    // Create transformation cards
    Object.entries(memberPhotos).forEach(([memberId, photos]) => {
        const before = photos.find(p => p.type === 'Before');
        const after = photos.find(p => p.type === 'After');
        
        if (before && after) {
            const weightLoss = before.weight && after.weight ? 
                (parseFloat(before.weight) - parseFloat(after.weight)).toFixed(1) : null;
            
            const html = `
                <div class="transformation-card">
                    <h3>${before.memberName}'s Transformation</h3>
                    <div class="before-after">
                        <div>
                            <p style="text-align:center;margin-bottom:5px;"><strong>Before</strong></p>
                            <img src="${before.photo}" alt="Before">
                            ${before.weight ? `<p style="text-align:center;margin-top:5px;">${before.weight} kg</p>` : ''}
                        </div>
                        <div>
                            <p style="text-align:center;margin-bottom:5px;"><strong>After</strong></p>
                            <img src="${after.photo}" alt="After">
                            ${after.weight ? `<p style="text-align:center;margin-top:5px;">${after.weight} kg</p>` : ''}
                        </div>
                    </div>
                    ${weightLoss ? `
                        <div class="transformation-stats">
                            <p>🎉 Lost ${weightLoss} kg!</p>
                        </div>
                    ` : ''}
                </div>
            `;
            grid.innerHTML += html;
        }
    });
    
    if (grid.innerHTML === '') {
        grid.innerHTML = '<p style="text-align:center;grid-column:1/-1;">No transformations yet. Upload before and after photos!</p>';
    }
}

// Quick Actions
function checkBirthdays() {
    const today = new Date();
    const todayStr = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const birthdays = members.filter(m => {
        if (!m.birthday) return false;
        const bday = new Date(m.birthday);
        const bdayStr = `${String(bday.getMonth() + 1).padStart(2, '0')}-${String(bday.getDate()).padStart(2, '0')}`;
        return bdayStr === todayStr;
    });
    
    if (birthdays.length === 0) {
        alert('No birthdays today! 🎂');
    } else {
        let msg = '🎂 Birthdays Today:\n\n';
        birthdays.forEach(m => {
            msg += `${m.name} - ${m.phone}\n`;
        });
        alert(msg);
    }
}

function checkExpiringMemberships() {
    const sevenDays = new Date();
    sevenDays.setDate(sevenDays.getDate() + 7);
    
    const expiring = members.filter(m => {
        const endDate = new Date(m.endDate);
        return endDate > new Date() && endDate <= sevenDays;
    });
    
    if (expiring.length === 0) {
        alert('No memberships expiring in the next 7 days! ✅');
    } else {
        let msg = '⏰ Expiring Soon:\n\n';
        expiring.forEach(m => {
            const days = Math.ceil((new Date(m.endDate) - new Date()) / (1000 * 60 * 60 * 24));
            msg += `${m.name} - ${days} days left\n`;
        });
        alert(msg);
    }
}

function printMemberList() {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Member List</title>');
    printWindow.document.write('<style>body{font-family:Arial;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ddd;padding:8px;text-align:left;}th{background:#667eea;color:white;}</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>Member List - ' + new Date().toLocaleDateString() + '</h1>');
    printWindow.document.write('<table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Membership</th><th>Status</th></tr></thead><tbody>');
    
    members.forEach(m => {
        const status = new Date(m.endDate) >= new Date() ? 'Active' : 'Expired';
        printWindow.document.write(`<tr><td>${m.id}</td><td>${m.name}</td><td>${m.email}</td><td>${m.phone}</td><td>${m.membershipType}</td><td>${status}</td></tr>`);
    });
    
    printWindow.document.write('</tbody></table></body></html>');
    printWindow.document.close();
    printWindow.print();
}

// Language Support
const translations = {
    en: {
        dashboard: 'Dashboard',
        members: 'Members',
        trainers: 'Trainers'
    },
    fr: {
        dashboard: 'Tableau de bord',
        members: 'Membres',
        trainers: 'Entraîneurs'
    },
    ar: {
        dashboard: 'لوحة القيادة',
        members: 'الأعضاء',
        trainers: 'المدربون'
    },
    es: {
        dashboard: 'Panel',
        members: 'Miembros',
        trainers: 'Entrenadores'
    }
};

function changeLanguage() {
    const lang = document.getElementById('languageSelect').value;
    localStorage.setItem('language', lang);
    alert('Language changed! (Full translation coming soon)');
}

function saveNotificationSettings() {
    notificationSettings = {
        birthday: document.getElementById('birthdayNotif').checked,
        expiry: document.getElementById('expiryNotif').checked,
        payment: document.getElementById('paymentNotif').checked
    };
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
    alert('Notification settings saved!');
}

// Navigation handled by navigation.js

function updatePTDropdowns() {
    const memberSelect = document.getElementById('ptMemberId');
    memberSelect.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        memberSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
    
    const trainerSelect = document.getElementById('ptTrainerId');
    trainerSelect.innerHTML = '<option value="">Select Trainer</option>';
    trainers.forEach(t => {
        trainerSelect.innerHTML += `<option value="${t.id}">${t.name}</option>`;
    });
}

function updateGalleryDropdown() {
    const select = document.getElementById('galleryMemberId');
    select.innerHTML = '<option value="">Select Member</option>';
    members.forEach(m => {
        select.innerHTML += `<option value="${m.id}">${m.name}</option>`;
    });
}

// Auto-check notifications on dashboard load
const originalUpdateDashboard = updateDashboard;
updateDashboard = function() {
    originalUpdateDashboard();
    
    // Auto-check birthdays
    if (notificationSettings.birthday) {
        const today = new Date();
        const todayStr = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        const birthdays = members.filter(m => {
            if (!m.birthday) return false;
            const bday = new Date(m.birthday);
            const bdayStr = `${String(bday.getMonth() + 1).padStart(2, '0')}-${String(bday.getDate()).padStart(2, '0')}`;
            return bdayStr === todayStr;
        });
        
        if (birthdays.length > 0 && !sessionStorage.getItem('birthdayAlertShown')) {
            setTimeout(() => {
                alert(`🎂 ${birthdays.length} birthday(s) today! Check Quick Actions.`);
                sessionStorage.setItem('birthdayAlertShown', 'true');
            }, 1000);
        }
    }
};
