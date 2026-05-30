let isRegistrationMode = false;
let activeFleetCart = []; // Master structural cache to contain multi-car queues during checkout

document.addEventListener("DOMContentLoaded", () => {
    const todayStr = new Date().toISOString().split('T')[0];
    if(document.getElementById('pickupDate')) {
        document.getElementById('pickupDate').setAttribute('min', todayStr);
        document.getElementById('returnDate').setAttribute('min', todayStr);
    }
    checkLoginState();
});

// CART ELEMENT PIPELINE ENGINE
function addVehicleToCart(carModelName, pricePerDay) {
    if (activeFleetCart.some(item => item.name === carModelName)) {
        return alert(`💡 Note: ${carModelName} is already pinned to your booking cart stack below.`);
    }

    activeFleetCart.push({ name: carModelName, price: Number(pricePerDay) });
    refreshCartInterfaceDisplay();
    
    document.getElementById('booking-form-section').scrollIntoView({ behavior: 'smooth' });
}

function removeVehicleFromCart(carModelName) {
    activeFleetCart = activeFleetCart.filter(item => item.name !== carModelName);
    refreshCartInterfaceDisplay();
}

function refreshCartInterfaceDisplay() {
    const box = document.getElementById('cartContainerBox');
    box.innerHTML = "";

    if (activeFleetCart.length === 0) {
        box.innerHTML = `<span style="color: #94a3b8; font-weight: 500;">No rides added yet. Click one or more cards above to pick your vehicles.</span>`;
        return;
    }

    activeFleetCart.forEach(item => {
        const chip = document.createElement('div');
        chip.className = "cart-item-chip";
        chip.innerHTML = `
            <span>🚗 ${item.name} (₹${item.price}/day)</span>
            <span class="cart-remove-x" onclick="removeVehicleFromCart('${item.name}')">×</span>
        `;
        box.appendChild(chip);
    });
}

// DYNAMIC UI PAYMENT MODE SELECTOR TOGGLE
function selectPaymentMethod(methodName) {
    document.getElementById('selectedPaymentOption').value = methodName;
    document.querySelectorAll('.pay-option').forEach(el => el.classList.remove('selected'));
    
    const upiPanel = document.getElementById('upiScannerPanel');

    if(methodName === 'UPI / QR Code') {
        document.getElementById('opt-upi').classList.add('selected');
        upiPanel.style.display = "block";
    } 
    else if(methodName === 'Credit/Debit Card') {
        document.getElementById('opt-card').classList.add('selected');
        upiPanel.style.display = "none";
    } 
    else if(methodName === 'Pay at Counter') {
        document.getElementById('opt-cash').classList.add('selected');
        upiPanel.style.display = "none";
    }
}

function processInputTimeWithPeriod(timeVal, periodMarker) {
    if (!timeVal) return "";
    let cleanTime = timeVal.replace(/\s?[A-Z]{2}/gi, '').trim();
    let [hours, minutes] = cleanTime.split(':');
    hours = parseInt(hours);
    if (hours > 12) hours = hours - 12;
    if (hours === 0) hours = 12;
    return `${hours}:${minutes} ${periodMarker}`;
}

function handleForgotPassword() {
    const email = prompt("Enter your registered Email Address to reset your password:");
    if (!email) return;

    const cleanEmail = email.trim().toLowerCase();
    let registeredUsers = JSON.parse(localStorage.getItem('userDatabase')) || [];
    const userIndex = registeredUsers.findIndex(user => user.email === cleanEmail);

    if (userIndex === -1) {
        alert("❌ Error: This email address is not registered in our system.");
    } else {
        const newPassword = prompt(`Account verified for ${registeredUsers[userIndex].name}.\nEnter your new Password:`);
        if (!newPassword || newPassword.trim() === "") {
            alert("❌ Password reset cancelled or invalid.");
            return;
        }

        registeredUsers[userIndex].password = newPassword;
        localStorage.setItem('userDatabase', JSON.stringify(registeredUsers));
        alert("✅ Success! Your password has been updated.");
    }
}

function switchTab(targetTabId, elementRef) {
    document.querySelectorAll('.app-panel-view').forEach(panel => panel.classList.remove('active-panel'));
    document.querySelectorAll('.nav-tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(targetTabId).classList.add('active-panel');
    elementRef.classList.add('active');
}

function toggleAuthMode(signUpActive) {
    isRegistrationMode = signUpActive;
    const nameGroup = document.getElementById('regNameGroup');
    const nameInput = document.getElementById('loginName');
    const cardTitle = document.getElementById('authCardTitle');
    const cardSubtitle = document.getElementById('authCardSubtitle');
    const submitBtn = document.getElementById('authSubmitBtn');
    const toggleContainer = document.getElementById('authToggleContainer');
    const errBox = document.getElementById('login-error-message');

    errBox.innerText = "";

    if (isRegistrationMode) {
        nameGroup.style.display = "block";
        nameInput.setAttribute('required', 'true');
        cardTitle.innerText = "Create Account";
        cardSubtitle.innerText = "Register your email to unlock the platform";
        submitBtn.innerText = "Register";
        toggleContainer.innerHTML = 'Already have an account? <span onclick="toggleAuthMode(false)">Login</span>';
    } else {
        nameGroup.style.display = "none";
        nameInput.removeAttribute('required');
        cardTitle.innerText = "DriveEase Portal";
        cardSubtitle.innerText = "Sign in with your email and password";
        submitBtn.innerText = "Login";
        toggleContainer.innerHTML = 'New user? <span onclick="toggleAuthMode(true)">Create an account</span>';
    }
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const name = document.getElementById('loginName').value.trim();
    const errBox = document.getElementById('login-error-message');

    errBox.innerText = "";

    if (email === "manager@driveease.com" && password === "admin123") {
        sessionStorage.setItem('activeUserName', "System Manager");
        sessionStorage.setItem('activeUserIdentifier', "manager@driveease.com");
        checkLoginState();
        return;
    }

    let registeredUsers = JSON.parse(localStorage.getItem('userDatabase')) || [];

    if (isRegistrationMode) {
        if (registeredUsers.some(user => user.email === email)) {
            return errBox.innerText = "❌ This email address is already registered.";
        }
        registeredUsers.push({ name: name, email: email, password: password });
        localStorage.setItem('userDatabase', JSON.stringify(registeredUsers));
        sessionStorage.setItem('activeUserName', name);
        sessionStorage.setItem('activeUserIdentifier', email);
        checkLoginState();
    } else {
        const matchedUser = registeredUsers.find(user => user.email === email);
        if (!matchedUser) return errBox.innerText = "❌ No account linked to this email.";
        if (matchedUser.password !== password) return errBox.innerText = "❌ Incorrect password verification.";

        sessionStorage.setItem('activeUserName', matchedUser.name);
        sessionStorage.setItem('activeUserIdentifier', matchedUser.email);
        checkLoginState();
    }
});

function checkLoginState() {
    const savedName = sessionStorage.getItem('activeUserName');
    const savedIdentifier = sessionStorage.getItem('activeUserIdentifier');
    
    const gatewayPortal = document.getElementById('login-gateway-portal');
    const customerWorkspace = document.getElementById('mainApplicationWorkspace');
    const managerWorkspace = document.getElementById('managerDashboardWorkspace');
    const welcomeUserText = document.getElementById('welcomeUser');

    if (savedName && savedIdentifier) {
        gatewayPortal.style.display = "none";
        
        if (savedIdentifier === "manager@driveease.com") {
            customerWorkspace.style.display = "none";
            managerWorkspace.style.display = "flex";
            renderManagerDashboard();
        } else {
            managerWorkspace.style.display = "none";
            customerWorkspace.style.display = "flex";
            welcomeUserText.innerText = `Hi, ${savedName}!`;
            document.getElementById('customerName').value = savedName;
            document.getElementById('customerContactInfo').value = savedIdentifier;
            
            renderUserJourneyRecords(savedIdentifier);
        }
    } else {
        gatewayPortal.style.display = "flex";
        customerWorkspace.style.display = "none";
        managerWorkspace.style.display = "none";
        toggleAuthMode(false);
    }
}

function handleLogout() {
    sessionStorage.removeItem('activeUserName');
    sessionStorage.removeItem('activeUserIdentifier');
    activeFleetCart = [];
    refreshCartInterfaceDisplay();
    checkLoginState();
}

function renderUserJourneyRecords(userEmail) {
    const database = JSON.parse(localStorage.getItem('fleetBookings')) || [];
    const container = document.getElementById('userJourneyListContainer');
    container.innerHTML = "";

    const userJourneys = database.filter(item => item.contactInfo.toLowerCase() === userEmail.toLowerCase());

    document.getElementById('userTripsCount').innerText = userJourneys.length;
    const totalSpent = userJourneys.reduce((sum, item) => sum + Number(item.cost), 0);
    document.getElementById('userExpensesCount').innerText = `₹${totalSpent.toLocaleString('en-IN')}`;

    if(userJourneys.length === 0) {
        container.innerHTML = `
            <div style="background: white; border: 1px dashed #cbd5e1; padding: 3rem; text-align: center; border-radius: 12px; color: #64748b;">
               🚗 No journey receipts resolved yet. Head to the fleet tab to book your first vehicle!
            </div>`;
        return;
    }

    const nowTimestamp = new Date().getTime();

    userJourneys.forEach(journey => {
        const card = document.createElement('div');
        card.style.cssText = "background: white; border: 1px solid #e2e8f0; padding: 1.5rem; border-radius: 12px; margin-bottom: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.02); position: relative;";
        
        const pickupTimestamp = new Date(journey.rawPickupDateTime).getTime();
        const isCancellable = pickupTimestamp > nowTimestamp;

        let actionButtonHtml = "";
        if (isCancellable) {
            actionButtonHtml = `<button class="delete-btn" style="padding: 0.4rem 1rem; font-size: 0.85rem; font-weight: 600;" onclick="cancelBooking('${journey.id}')">Cancel Journey Reservation</button>`;
        } else {
            actionButtonHtml = `<span style="font-size: 0.85rem; color: #94a3b8; font-weight: 600; font-style: italic;">🔒 Trip Locked (Past Pickup Window)</span>`;
        }

        let routeDisplay = journey.route;
        if(journey.isRoundTripHub) {
            routeDisplay = `Round Trip (${journey.route})`;
        }

        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; border-bottom:1px solid #f1f5f9; padding-bottom:0.75rem;">
                <span style="font-weight:bold; color:#1e293b; font-size:1.1rem;">${journey.vehicle}</span>
                <span style="background:#dcfce7; color:#15803d; font-weight:bold; font-size:0.75rem; padding:0.25rem 0.5rem; border-radius:4px; text-transform:uppercase;">Confirmed</span>
            </div>
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap:1rem; font-size:0.9rem; color:#334155; margin-bottom: 1rem;">
                <div><strong style="color:#64748b; display:block;">Booking ID:</strong> <span style="font-family:monospace; font-weight:bold;">${journey.id}</span></div>
                <div><strong style="color:#64748b; display:block;">Route Track:</strong> ${routeDisplay}</div>
                <div><strong style="color:#64748b; display:block;">Timeline Window:</strong> <small>${journey.dates}</small></div>
                <div><strong style="color:#64748b; display:block;">Payment Option:</strong> <span style="color:#2563eb; font-weight:600;">${journey.payment}</span></div>
                <div><strong style="color:#64748b; display:block;">Settled Fare:</strong> <strong style="color:#16a34a; font-size:1.05rem;">₹${journey.cost.toLocaleString('en-IN')}</strong></div>
            </div>
            <div style="text-align: right; border-top: 1px dashed #e2e8f0; padding-top: 0.75rem;">
                ${actionButtonHtml}
            </div>
        `;
        container.appendChild(card);
    });
}

function cancelBooking(bookingId) {
    if (confirm(`Are you sure you want to cancel your journey reservation (${bookingId})?`)) {
        let database = JSON.parse(localStorage.getItem('fleetBookings')) || [];
        database = database.filter(item => item.id !== bookingId);
        localStorage.setItem('fleetBookings', JSON.stringify(database));
        
        const activeUser = sessionStorage.getItem('activeUserIdentifier');
        renderUserJourneyRecords(activeUser);
        alert("✓ Your reservation has been successfully cancelled.");
    }
}

function renderManagerDashboard() {
    const database = JSON.parse(localStorage.getItem('fleetBookings')) || [];
    const tableBody = document.getElementById('adminTableBody');
    tableBody.innerHTML = "";

    if(database.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding: 2rem;">No active customer vehicle journeys confirmed in records storage ledger.</td></tr>`;
    } else {
        database.forEach(record => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${record.id}</strong></td>
                <td>
                    <div style="font-weight:600; color:#fff;">${record.customerName}</div>
                    <div style="font-size:0.8rem; color:#94a3b8;">${record.contactInfo}</div>
                </td>
                <td><span class="car-badge" style="position:static; display:inline-block; background:#334155;">${record.vehicle}</span></td>
                <td>${record.route}</td>
                <td><small style="color:#94a3b8; font-weight:500; display:block; max-width:180px;">${record.dates}</small></td>
                <td>
                    <strong style="color:#10b981; display:block;">₹${record.cost.toLocaleString('en-IN')}</strong>
                    <span style="font-size:0.75rem; color:#60a5fa; display:block; font-weight:600;">${record.payment || 'UPI / QR Code'}</span>
                </td>
                <td><button class="delete-btn" style="padding: 0.2rem 0.5rem; font-size:0.8rem;" onclick="eraseManagerRecord('${record.id}')">Erase</button></td>
            `;
            tableBody.appendChild(tr);
        });
    }

    document.getElementById('totalBookingsCount').innerText = database.length;
    const accumulatedFareRevenue = database.reduce((sum, item) => sum + Number(item.cost), 0);
    document.getElementById('totalGrossRevenue').innerText = `₹${accumulatedFareRevenue.toLocaleString('en-IN')}`;
}

function eraseManagerRecord(targetId) {
    if(confirm(`Erase transaction entry ${targetId} from HQ ledger?`)) {
        let database = JSON.parse(localStorage.getItem('fleetBookings')) || [];
        database = database.filter(item => item.id !== targetId);
        localStorage.setItem('fleetBookings', JSON.stringify(database));
        renderManagerDashboard();
    }
}

// TOTAL MULTI-VEHICLE FORM CHECKOUT SUBMIT FUNCTION
document.getElementById('bookingForm').addEventListener('submit', function(e) {
    e.preventDefault();

    if (activeFleetCart.length === 0) {
        return alert("❌ Checkout Blocked: Please click 'Add to Booking' on at least one car/bike card above before submitting.");
    }

    const name = document.getElementById('customerName').value;
    const contact = document.getElementById('customerContactInfo').value;
    const pickup = document.getElementById('pickupLocation').value;
    const drop = document.getElementById('dropLocation').value;
    
    const pDate = document.getElementById('pickupDate').value;
    const pTime = document.getElementById('pickupTime').value;
    const pPeriod = document.getElementById('pickupTimePeriod').value;
    
    const rDate = document.getElementById('returnDate').value;
    const rTime = document.getElementById('returnTime').value;
    const rPeriod = document.getElementById('returnTimePeriod').value;
    
    const payMethod = document.getElementById('selectedPaymentOption').value;

    if (!pickup || !drop) return alert("Please choose valid cities from the selection options.");

    let [pHours, pMinutes] = pTime.split(':');
    let [rHours, rMinutes] = rTime.split(':');
    pHours = parseInt(pHours); rHours = parseInt(rHours);

    if (pPeriod === 'PM' && pHours < 12) pHours += 12;
    if (pPeriod === 'AM' && pHours === 12) pHours = 0;
    if (rPeriod === 'PM' && rHours < 12) rHours += 12;
    if (rPeriod === 'AM' && rHours === 12) rHours = 0;

    const dateTimePickup = new Date(`${pDate}T${String(pHours).padStart(2,'0')}:${pMinutes}`);
    const dateTimeReturn = new Date(`${rDate}T${String(rHours).padStart(2,'0')}:${rMinutes}`);

    if (dateTimeReturn <= dateTimePickup) {
        return alert("❌ Operational Error: Return schedule timeline must be after your pickup target date and time.");
    }

    const timeDiffMs = Math.abs(dateTimeReturn.getTime() - dateTimePickup.getTime());
    const totalDays = Math.ceil(timeDiffMs / (1000 * 60 * 60 * 24)); 

    const pickupTimeAMPM = processInputTimeWithPeriod(pTime, pPeriod);
    const returnTimeAMPM = processInputTimeWithPeriod(rTime, rPeriod);
    const formattedTimelineString = `${pDate} (${pickupTimeAMPM}) to ${rDate} (${returnTimeAMPM})`;
    const isHubReturn = (pickup === drop);

    let currentDatabase = JSON.parse(localStorage.getItem('fleetBookings')) || [];
    let processedNamesArray = [];
    let combinedGrandTotalCost = 0;

    // Split and register each cart line independently into database indexes
    activeFleetCart.forEach(cartVehicle => {
        const vehicleCost = totalDays * cartVehicle.price;
        combinedGrandTotalCost += vehicleCost;
        processedNamesArray.push(cartVehicle.name);

        const independentTransactionRecord = {
            id: "BK-" + Math.floor(1000 + Math.random() * 9000),
            customerName: name,
            contactInfo: contact,
            vehicle: cartVehicle.name,
            route: isHubReturn ? `${pickup}` : `${pickup} to ${drop}`,
            isRoundTripHub: isHubReturn,
            dates: formattedTimelineString,
            rawPickupDateTime: dateTimePickup.toISOString(),
            payment: payMethod,
            cost: vehicleCost
        };
        
        currentDatabase.push(independentTransactionRecord);
    });

    localStorage.setItem('fleetBookings', JSON.stringify(currentDatabase));

    document.getElementById('summaryName').innerText = name;
    document.getElementById('summaryCar').innerText = processedNamesArray.join(" + ");
    document.getElementById('summaryRoute').innerText = isHubReturn ? `Round Trip Hub (${pickup})` : `${pickup} to ${drop}`;
    document.getElementById('summaryDates').innerText = `${totalDays} Day(s) window (${formattedTimelineString})`;
    document.getElementById('summaryPayment').innerText = payMethod;
    document.getElementById('summaryCost').innerText = `₹${combinedGrandTotalCost.toLocaleString('en-IN')}`;
    document.getElementById('summaryModal').style.display = "flex";
    
    activeFleetCart = [];
    refreshCartInterfaceDisplay();
    renderUserJourneyRecords(contact);
    document.getElementById('bookingForm').reset();
    
    // Set UPI to default view configuration after form resetting values
    selectPaymentMethod('UPI / QR Code');
});

function closeModal() { document.getElementById('summaryModal').style.display = "none"; }