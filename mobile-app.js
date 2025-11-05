// Get data from main system
let members = JSON.parse(localStorage.getItem('members')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || [];
let payments = JSON.parse(localStorage.getItem('payments')) || [];
let classes = JSON.parse(localStorage.getItem('classes')) || [];
let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
let workouts = JSON.parse(localStorage.getItem('workouts')) || [];
let measurements = JSON.parse(localStorage.getItem('measurements')) || [];

let currentMember = null;

// Login
document.getElementById('memberLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const memberId = document.getElementById('loginMemberId').value;
    const email = document.getElementById('loginEmail').value;
    
    const member = members.find(m => 
        m.id === parseInt(memberId) && m.email.toLowerCase() === email.toLowerCase()
    );
    
    if (member) {
        currentMember = member;
        sessionStorage.setItem('currentMember', JSON.stringify(member));
        showScreen('memberDashboard');
        loadMemberDashboard();
    } else {
        alert('Invalid credentials! Please check your Member ID and Email.');
    }
});

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    
    // Load content based on screen
    switch(screenId) {
        case 'myProfile':
            loadProfile();
            break;
        case 'myClasses':
            loadMyBookings();
            break;
        case 'bookClass':
            loadAvailableClasses();
            break;
        case 'myProgress':
            loadProgress();
            break;
        case 'myPayments':
            loadPaymentHistory();
            break;
        case 'myWorkouts':
            loadWorkoutPlans();
            break;
    }
}

function loadMemberDashboard() {
    document.getElementById('memberNameDisplay').textContent = currentMember.name;
    
    // Calculate stats
    const memberAttendance = attendance.filter(a => a.memberId === currentMember.id);
    document.getElementById('memberVisits').textContent = memberAttendance.length;
    
    // Calculate streak
    const streak = calculateStreak(memberAttendance);
    document.getElementById('memberStreak').textContent = streak;
    
    // Days left
    const daysLeft = Math.ceil((new Date(currentMember.endDate) - new Date()) / (1000 * 60 * 60 * 24));
    document.getElementById('membershipDays').textContent = daysLeft > 0 ? daysLeft : 0;
}

function calculateStreak(attendanceRecords) {
    if (attendanceRecords.length === 0) return 0;
    
    const sorted = attendanceRecords
        .map(a => new Date(a.checkIn).toDateString())
        .sort((a, b) => new Date(b) - new Date(a));
    
    let streak = 1;
    for (let i = 0; i < sorted.length - 1; i++) {
        const dayDiff = (new Date(sorted[i]) - new Date(sorted[i + 1])) / (1000 * 60 * 60 * 24);
        if (dayDiff === 1) {
            streak++;
        } else {
            break;
        }
    }
    return streak;
}

function mobileCheckIn() {
    const record = {
        id: Date.now(),
        memberId: currentMember.id,
        memberName: currentMember.name,
        checkIn: new Date().toISOString(),
        checkOut: null
    };
    
    attendance.push(record);
    localStorage.setItem('attendance', JSON.stringify(attendance));
    
    alert('✅ Checked in successfully!');
    loadMemberDashboard();
}

function loadProfile() {
    const content = document.getElementById('profileContent');
    const daysLeft = Math.ceil((new Date(currentMember.endDate) - new Date()) / (1000 * 60 * 60 * 24));
    const status = daysLeft > 0 ? 'Active' : 'Expired';
    
    content.innerHTML = `
        <div class="info-card">
            <h3>Personal Information</h3>
            <p><strong>Name:</strong> ${currentMember.name}</p>
            <p><strong>Email:</strong> ${currentMember.email}</p>
            <p><strong>Phone:</strong> ${currentMember.phone}</p>
            ${currentMember.birthday ? `<p><strong>Birthday:</strong> ${currentMember.birthday}</p>` : ''}
        </div>
        
        <div class="info-card">
            <h3>Membership Details</h3>
            <p><strong>Type:</strong> ${currentMember.membershipType}</p>
            <p><strong>Status:</strong> ${status}</p>
            <p><strong>Start Date:</strong> ${currentMember.startDate}</p>
            <p><strong>End Date:</strong> ${currentMember.endDate}</p>
            <p><strong>Days Remaining:</strong> ${daysLeft > 0 ? daysLeft : 0} days</p>
        </div>
        
        ${currentMember.emergencyContact ? `
        <div class="info-card">
            <h3>Emergency Contact</h3>
            <p><strong>Name:</strong> ${currentMember.emergencyContact}</p>
            <p><strong>Phone:</strong> ${currentMember.emergencyPhone}</p>
        </div>
        ` : ''}
        
        ${currentMember.healthNotes ? `
        <div class="info-card">
            <h3>Health Notes</h3>
            <p>${currentMember.healthNotes}</p>
        </div>
        ` : ''}
    `;
}

function loadMyBookings() {
    const container = document.getElementById('myBookingsList');
    const myBookings = bookings.filter(b => b.memberId === currentMember.id);
    
    if (myBookings.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">No bookings yet</p>';
        return;
    }
    
    let html = '';
    myBookings.forEach(booking => {
        html += `
            <div class="class-card">
                <h3>${booking.className}</h3>
                <p>📅 ${booking.date}</p>
                <p>Status: <strong>${booking.status}</strong></p>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function loadAvailableClasses() {
    const container = document.getElementById('availableClasses');
    
    if (classes.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">No classes available</p>';
        return;
    }
    
    let html = '';
    classes.forEach(classData => {
        html += `
            <div class="class-card">
                <h3>${classData.name}</h3>
                <p>👨‍🏫 Trainer: ${classData.trainerName}</p>
                <p>📅 ${classData.schedule}</p>
                <p>⏱️ ${classData.duration} minutes</p>
                <p>👥 Capacity: ${classData.capacity}</p>
                <button onclick="bookClassMobile(${classData.id}, '${classData.name}')">Book This Class</button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function bookClassMobile(classId, className) {
    const date = prompt('Enter date (YYYY-MM-DD):');
    if (!date) return;
    
    const booking = {
        id: Date.now(),
        memberId: currentMember.id,
        memberName: currentMember.name,
        classId: classId,
        className: className,
        date: date,
        status: 'Confirmed',
        bookedOn: new Date().toISOString()
    };
    
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    alert('✅ Class booked successfully!');
    showScreen('myClasses');
}

function loadProgress() {
    const container = document.getElementById('progressContent');
    const memberMeasurements = measurements.filter(m => m.memberId === currentMember.id);
    
    if (memberMeasurements.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">No measurements recorded yet</p>';
        return;
    }
    
    const latest = memberMeasurements[memberMeasurements.length - 1];
    const first = memberMeasurements[0];
    
    const weightChange = first.weight && latest.weight ? 
        (first.weight - latest.weight).toFixed(1) : 0;
    
    let html = `
        <div class="progress-chart">
            <h3>Latest Measurements</h3>
            <p><strong>Weight:</strong> ${latest.weight} kg</p>
            <p><strong>BMI:</strong> ${latest.bmi}</p>
            ${latest.chest ? `<p><strong>Chest:</strong> ${latest.chest} cm</p>` : ''}
            ${latest.waist ? `<p><strong>Waist:</strong> ${latest.waist} cm</p>` : ''}
            ${latest.hips ? `<p><strong>Hips:</strong> ${latest.hips} cm</p>` : ''}
            ${latest.arms ? `<p><strong>Arms:</strong> ${latest.arms} cm</p>` : ''}
        </div>
        
        ${weightChange !== 0 ? `
        <div class="progress-chart">
            <h3>Progress</h3>
            <p style="font-size:2em;color:#28a745;">
                ${weightChange > 0 ? '📉' : '📈'} ${Math.abs(weightChange)} kg
            </p>
            <p>${weightChange > 0 ? 'Lost' : 'Gained'} since first measurement</p>
        </div>
        ` : ''}
        
        <div class="info-card">
            <h3>Measurement History</h3>
    `;
    
    memberMeasurements.reverse().forEach(m => {
        html += `<p>${new Date(m.date).toLocaleDateString()}: ${m.weight} kg (BMI: ${m.bmi})</p>`;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function loadPaymentHistory() {
    const container = document.getElementById('paymentHistory');
    const memberPayments = payments.filter(p => p.memberId === currentMember.id);
    
    if (memberPayments.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">No payment history</p>';
        return;
    }
    
    let html = '';
    memberPayments.reverse().forEach(payment => {
        html += `
            <div class="info-card">
                <h3>D${payment.amount.toFixed(2)}</h3>
                <p>📅 ${new Date(payment.date).toLocaleDateString()}</p>
                <p>💳 ${payment.method}</p>
                ${payment.note ? `<p>Note: ${payment.note}</p>` : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function loadWorkoutPlans() {
    const container = document.getElementById('workoutPlans');
    const memberWorkouts = workouts.filter(w => w.memberId === currentMember.id);
    
    if (memberWorkouts.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">No workout plans assigned</p>';
        return;
    }
    
    let html = '';
    memberWorkouts.forEach(workout => {
        html += `
            <div class="info-card">
                <h3>${workout.name}</h3>
                <p><strong>Level:</strong> ${workout.level}</p>
                <p><strong>Exercises:</strong></p>
                <pre style="background:white;padding:10px;border-radius:5px;white-space:pre-wrap;">${workout.exercises}</pre>
                ${workout.notes ? `<p><strong>Notes:</strong> ${workout.notes}</p>` : ''}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentMember = null;
        sessionStorage.removeItem('currentMember');
        showScreen('loginScreen');
    }
}

// Check if already logged in
const savedMember = sessionStorage.getItem('currentMember');
if (savedMember) {
    currentMember = JSON.parse(savedMember);
    showScreen('memberDashboard');
    loadMemberDashboard();
}
