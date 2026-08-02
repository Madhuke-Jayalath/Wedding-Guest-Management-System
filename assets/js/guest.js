import { API } from './api.js';
import { Session } from './session.js';
import { Toast } from './popup.js';
import { Validator } from './validation.js';
import { DataTable } from './table.js';

// Enforce Auth
Session.enforceAuth();
const currentUser = Session.getUser();
document.getElementById('userNameDisplay').textContent = currentUser.username;

let tableInstance;

// Elements
const overlay = document.getElementById('slideOverlay');
const panel = document.getElementById('guestPanel');
const form = document.getElementById('guestForm');
const membersContainer = document.getElementById('membersContainer');
const searchInput = document.getElementById('searchInput');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    await loadGuests();
    setupEventListeners();
});

async function loadGuests() {
    try {
        const data = await API.post('getGuests');
        if (!tableInstance) {
            tableInstance = new DataTable(
                'guestTable', 
                data, 
                ['InvCode', 'FamilyName', 'ContactPerson', 'Phone', 'TotalMembers', 'RSVP_Status'],
                openEditModal,
                handleDelete
            );
        } else {
            tableInstance.updateData(data);
        }
    } catch (e) {
        Toast.show('error', 'Failed to load guests: ' + e.message);
    }
}

function setupEventListeners() {
    document.getElementById('logoutBtn').addEventListener('click', () => {
        Session.clearSession();
        window.location.reload();
    });

    document.getElementById('addGuestBtn').addEventListener('click', openAddModal);
    document.getElementById('closePanelBtn').addEventListener('click', closePanel);
    document.getElementById('cancelBtn').addEventListener('click', closePanel);
    document.getElementById('saveBtn').addEventListener('click', () => saveGuest(false));
    
    document.getElementById('addMemberRowBtn').addEventListener('click', addMemberRow);

    searchInput.addEventListener('input', (e) => {
        if(tableInstance) tableInstance.filter(e.target.value);
    });
}

// --- Panel Logic ---
function openAddModal() {
    form.reset();
    document.getElementById('familyId').value = '';
    document.getElementById('panelTitle').textContent = 'Add New Family';
    membersContainer.innerHTML = '';
    addMemberRow(); // Add one empty row by default
    
    overlay.classList.add('active');
    panel.classList.add('active');
}

async function openEditModal(familyId) {
    try {
        const data = await API.post('getGuestDetails', { familyId });
        const { family, members, rsvp } = data;

        document.getElementById('familyId').value = family.FamilyID;
        document.getElementById('panelTitle').textContent = 'Edit Family: ' + family.FamilyName;
        document.getElementById('familyName').value = family.FamilyName;
        document.getElementById('contactPerson').value = family.ContactPerson;
        document.getElementById('phone').value = family.Phone;
        document.getElementById('address').value = family.Address || '';
        document.getElementById('notes').value = family.Notes || '';
        document.getElementById('rsvpStatus').value = rsvp ? rsvp.Status : 'Pending';

        membersContainer.innerHTML = '';
        if (members && members.length > 0) {
            members.forEach(m => addMemberRow(m.Name, m.AgeGroup, m.Gender, m.Relationship));
        } else {
            addMemberRow();
        }

        overlay.classList.add('active');
        panel.classList.add('active');
    } catch (e) {
        Toast.show('error', e.message);
    }
}

function closePanel() {
    overlay.classList.remove('active');
    panel.classList.remove('active');
}

// --- Dynamic Members Logic ---
function addMemberRow(name = '', ageGroup = 'Adult', gender = 'Other', relation = 'Guest') {
    const row = document.createElement('div');
    row.className = 'member-row';
    row.innerHTML = `
        <input type="text" placeholder="Name" class="mem-name" value="${name}" required>
        <select class="mem-age">
            <option value="Adult" ${ageGroup === 'Adult' ? 'selected' : ''}>Adult</option>
            <option value="Child" ${ageGroup === 'Child' ? 'selected' : ''}>Child</option>
        </select>
        <select class="mem-gender">
            <option value="Male" ${gender === 'Male' ? 'selected' : ''}>M</option>
            <option value="Female" ${gender === 'Female' ? 'selected' : ''}>F</option>
            <option value="Other" ${gender === 'Other' ? 'selected' : ''}>Other</option>
        </select>
        <button type="button" class="remove-member">&times;</button>
    `;
    
    row.querySelector('.remove-member').addEventListener('click', () => row.remove());
    membersContainer.appendChild(row);
}

// --- Save & Delete Logic ---
async function saveGuest(ignoreWarning = false) {
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const phone = document.getElementById('phone').value;
    if (!Validator.isValidPhone(phone)) {
        Toast.show('error', 'Invalid phone number format.');
        return;
    }

    const saveBtn = document.getElementById('saveBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    // Build Payload
    const familyData = {
        FamilyID: document.getElementById('familyId').value || null,
        FamilyName: document.getElementById('familyName').value,
        ContactPerson: document.getElementById('contactPerson').value,
        Phone: phone,
        Address: document.getElementById('address').value,
        Notes: document.getElementById('notes').value
    };

    const membersData = Array.from(document.querySelectorAll('.member-row')).map(row => ({
        Name: row.querySelector('.mem-name').value,
        AgeGroup: row.querySelector('.mem-age').value,
        Gender: row.querySelector('.mem-gender').value,
        Relationship: 'Guest'
    })).filter(m => m.Name.trim() !== '');

    const rsvpData = { Status: document.getElementById('rsvpStatus').value };

    try {
        const response = await API.post('saveGuest', {
            family: familyData,
            members: membersData,
            rsvp: rsvpData,
            ignoreWarning: ignoreWarning
        });
        
        Toast.show('success', response.message || 'Guest saved.');
        closePanel();
        await loadGuests();
        
    } catch (e) {
        // Handle Soft Duplicate Warning
        if (e.message.includes('Warning:')) {
            if (confirm(e.message + "\n\nClick OK to save anyway, or Cancel to review.")) {
                await saveGuest(true); // Recursive call bypassing warning
            }
        } else {
            Toast.show('error', e.message);
        }
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Guest';
    }
}

async function handleDelete(familyId) {
    if (confirm("Are you sure you want to delete this guest and all associated members? This cannot be undone.")) {
        try {
            await API.post('deleteGuest', { familyId });
            Toast.show('success', 'Guest deleted successfully.');
            await loadGuests();
        } catch (e) {
            Toast.show('error', 'Failed to delete: ' + e.message);
        }
    }
}