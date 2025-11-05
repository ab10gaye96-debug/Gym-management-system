// Unified Navigation System
// This file handles all section loading to prevent conflicts

// Master loadSection function
function loadSection(section) {
    console.log('Loading section:', section);
    
    // Core sections
    switch(section) {
        case 'dashboard':
            updateDashboard();
            showRecentActivity();
            break;
            
        case 'members':
            displayMembers();
            break;
            
        case 'trainers':
            displayTrainers();
            break;
            
        case 'attendance':
            displayAttendance();
            updateMemberDropdown();
            break;
            
        case 'payments':
            displayPayments();
            updatePaymentMemberDropdown();
            break;
            
        case 'classes':
            displayClasses();
            updateTrainerDropdown();
            break;
            
        case 'equipment':
            displayEquipment();
            break;
            
        case 'reports':
            initReports();
            break;
            
        case 'communications':
            initCommunications();
            break;
            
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
            
        case 'bookings':
            updateBookingDropdowns();
            updatePTDropdowns();
            displayBookings();
            displayPTSessions();
            break;
            
        case 'leaderboard':
            initLeaderboard();
            break;
            
        case 'gallery':
            updateGalleryDropdown();
            displayGallery();
            break;
            
        case 'analytics':
            initAnalytics();
            break;
            
        case 'packages':
            displayPackages();
            break;
            
        case 'inventory':
            displayProducts();
            displaySales();
            updateSaleProductDropdown();
            break;
            
        case 'calendar':
            renderCalendar();
            displayAppointments();
            break;
            
        case 'contracts':
            updateContractMemberDropdown();
            displayContracts();
            break;
            
        case 'challenges':
            displayChallenges();
            break;
            
        case 'mealplans':
            updateMealPlanDropdown();
            displayMealPlans();
            break;
            
        case 'badges':
            updateBadgeMemberDropdown();
            displayMemberBadges();
            break;
            
        case 'injuries':
            updateInjuryMemberDropdown();
            displayInjuries();
            break;
            
        case 'ratings':
            updateRatingDropdowns();
            displayRatings();
            break;
            
        case 'settings':
            initSettings();
            if (typeof initStaffManagement === 'function' && hasPermission('canManageStaff')) {
                setTimeout(() => initStaffManagement(), 500);
            }
            break;
    }
}

// Initialize navigation
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            
            btn.classList.add('active');
            const sectionId = btn.dataset.section;
            const sectionElement = document.getElementById(sectionId);
            
            if (sectionElement) {
                sectionElement.classList.add('active');
                loadSection(sectionId);
            } else {
                console.error('Section not found:', sectionId);
            }
        });
    });
    
    // Load dashboard on start
    setTimeout(() => {
        loadSection('dashboard');
    }, 100);
});

// Export for global use
window.loadSection = loadSection;


// Handle dropdown navigation
document.addEventListener('DOMContentLoaded', () => {
    // Mobile dropdown toggle
    document.querySelectorAll('.nav-dropdown-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (window.innerWidth <= 1200) {
                e.stopPropagation();
                const dropdown = btn.parentElement;
                dropdown.classList.toggle('open');
                
                // Close other dropdowns
                document.querySelectorAll('.nav-dropdown').forEach(d => {
                    if (d !== dropdown) {
                        d.classList.remove('open');
                    }
                });
            }
        });
    });
    
    // Update active dropdown when section changes
    document.querySelectorAll('.nav-dropdown-content .nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all dropdowns
            document.querySelectorAll('.nav-dropdown').forEach(d => {
                d.classList.remove('has-active');
            });
            
            // Add active to parent dropdown
            const parentDropdown = btn.closest('.nav-dropdown');
            if (parentDropdown) {
                parentDropdown.classList.add('has-active');
            }
            
            // Close mobile dropdown
            if (window.innerWidth <= 1200) {
                parentDropdown.classList.remove('open');
            }
        });
    });
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-dropdown')) {
            document.querySelectorAll('.nav-dropdown').forEach(d => {
                d.classList.remove('open');
            });
        }
    });
});
