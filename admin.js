let isAdminRegistrationMode = false;

document.addEventListener("DOMContentLoaded", () => {
    // Inject seed corporate admin profile on application environment mount
    initializeAdminSeedData();
    
    // Evaluate active session status maps
    checkAdminAuthSession();
});

function initializeAdminSeedData() {
    let adminDb = JSON.parse(localStorage.getItem('adminTeamDatabase')) || [];
    const seedExists = adminDb.some(admin => admin.email === "manager@driveease.com");
    if (!seedExists) {
        adminDb.push({
            name: "Head Office Manager",
            email: "manager@driveease.com",
            password: "admin123"
        });
        localStorage.setItem('adminTeamDatabase', JSON.stringify(adminDb));
    }
}

function toggleAdminAuthMode(showRegister) {
    isAdminRegistrationMode = showRegister;
    const nameGroup = document.getElementById('adminRegNameGroup');
    const nameInput = document.getElementById('adminNameField');
    const cardTitle = document.getElementById('adminCardTitle');
    const cardSubtitle = document.getElementById('adminCardSubtitle');
    const submitBtn = document.getElementById('adminAuthSubmitBtn');
    const toggleContainer = document.getElementById('adminToggleContainer');
    const errorDisplay = document.getElementById('admin-gate-error');

    errorDisplay.innerText = "";

    if (isAdminRegistrationMode) {
        nameGroup.style.display = "block";
        nameInput.setAttribute('required', 'true');
        cardTitle.innerText = "Register Admin";
        cardSubtitle.innerText = "Provision a new internal operational admin identity.";
        submitBtn.innerText = "Create Team Record ✓";
        toggleContainer.innerHTML = 'Existing staff? <span onclick="toggleAdminAuthMode(false)">Sign In Here</span>';
    } else {
        nameGroup.style.display = "none";
        nameInput.removeAttribute('required');
        cardTitle.innerText = "Staff Terminal";
        cardSubtitle.innerText = "Sign in with your administrator email account.";
        submitBtn.innerText = "Verify Operations Key →";
        toggleContainer.innerHTML = 'Authorized staff? <span onclick="toggleAdminAuthMode(true)">Add team profile</span>';
    }
}

document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('adminEmailField').value.trim().toLowerCase();
    const password = document.getElementById('adminPasswordField').value;
    const name = document.getElementById('adminNameField').value.trim();
    const errorDisplay = document.getElementById('admin-gate-error');

    errorDisplay.innerText = "";
    let adminDb = JSON.parse(localStorage.getItem('adminTeamDatabase')) || [];

    if (isAdminRegistrationMode) {
        if (adminDb.some(admin => admin.email === email)) {
            return errorDisplay.innerText = "❌ Security block: Email ID already assigned to team.";
        }
        adminDb.push({ name: name, email: email, password: password });
        localStorage.setItem('adminTeamDatabase', JSON.stringify(adminDb));
        sessionStorage.setItem('authorizedAdminUser', name);
        checkAdminAuthSession();
    } else {
        const matchedStaff = adminDb.find(admin => admin.email === email);
        if (!matchedStaff) return errorDisplay.innerText = "❌ Identity rejected. Corporate Email ID not found.";
        if (matchedStaff.password !== password) return errorDisplay.innerText = "❌ Identity rejected. Password failure.";

        sessionStorage.setItem('authorizedAdminUser', matchedStaff.name);
        checkAdminAuthSession();
    }
});

function checkAdminAuthSession() {
    const activeAdminName = sessionStorage.getItem('authorizedAdminUser');
    const authGate = document.getElementById('adminAuthGate');
    const panelWorkspace = document.getElementById('adminPanelWorkspace');
    const adminDisplaySpan = document.getElementById('activeAdminDisplay');

    if (activeAdminName) {
        authGate.style.display = "none";
        panelWorkspace.style.display = "block";
        adminDisplaySpan.innerText = `📟 Terminal: ${activeAdminName}`;
        renderDashboard();
    } else {
        authGate.style.display = "flex";
        panelWorkspace.style.display = "none";
        toggleAdminAuthMode(false);
    }
}

function handleAdminLogout() {
    sessionStorage.removeItem('authorizedAdminUser');
    checkAdminAuthSession();
}

// Global Real-time Analytics Dashboard Rendering Pipeline
function renderDashboard(filteredData = null) {
    const customerDatabase = JSON.parse(localStorage.getItem('fleetBookings')) || [];
    const targetDataset = filteredData || customerDatabase;
    const tableBody = document.getElementById('adminTableBody');
    tableBody.innerHTML = "";

    if(targetDataset.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#94a3b8;">No matching transaction records found in database memory stack.</td></tr>`;
    } else {
        targetDataset.forEach(record => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${record.id}</strong></td>
                <td>
                    <div style="font-weight:600; color: #fff;">${record.customerName}</div>
                    <div style="font-size:0.8rem; color:#94a3b8;">${record.contactInfo}</div>
                </td>
                <td><span class="car-badge" style="position:static; display:inline-block; background:#334155;">${record.vehicle}</span></td>
                <td>${record.route}</td>
                <td><small style="color:#94a3b8; font-weight:500;">${record.dates}</small></td>
                <td>
                    <strong style="color:#10b981; display:block;">₹${record.cost.toLocaleString('en-IN')}</strong>
                    <span style="font-size:0.75rem; color:#60a5fa; display:block; font-weight:600;">${record.payment || 'UPI / QR Code'}</span>
                </td>
                <td><button class="delete-btn" onclick="eraseRecord('${record.id}')">Erase</button></td>
            `;
            tableBody.appendChild(tr);
        });
    }

    // Update Counter Analytics Metrics Real-Time Card Variables
    document.getElementById('totalBookingsCount').innerText = targetDataset.length;

    // Advanced Higher-Order Reduce Pipeline Loop to calculate exact aggregated money collection parameters
    const accruedRevenueTotal = targetDataset.reduce((accumulator, current) => {
        return accumulator + Number(current.cost);
    }, 0);

    document.getElementById('totalGrossRevenue').innerText = `₹${accruedRevenueTotal.toLocaleString('en-IN')}`;
}

function filterBookings() {
    const masterRecords = JSON.parse(localStorage.getItem('fleetBookings')) || [];
    const searchString = document.getElementById('searchAdmin').value.toLowerCase().trim();
    const dropdownSelection = document.getElementById('filterVehicleAdmin').value;

    const filteredOutput = masterRecords.filter(item => {
        const matchesSearch = item.customerName.toLowerCase().includes(searchString);
        const matchesDropdown = (dropdownSelection === "All") || (item.vehicle === dropdownSelection);
        return matchesSearch && matchesDropdown;
    });
    renderDashboard(filteredOutput);
}

function eraseRecord(targetId) {
    if(confirm(`Are you sure you want to clear booking profile record ${targetId}?`)) {
        let masterRecords = JSON.parse(localStorage.getItem('fleetBookings')) || [];
        masterRecords = masterRecords.filter(record => record.id !== targetId);
        localStorage.setItem('fleetBookings', JSON.stringify(masterRecords));
        filterBookings();
    }
}