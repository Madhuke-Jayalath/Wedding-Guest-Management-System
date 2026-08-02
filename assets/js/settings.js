import { API } from './api.js';
import { Session } from './session.js';
import { Toast } from './popup.js';

Session.enforceAuth();
document.getElementById('userNameDisplay').textContent = Session.getUser().username;
document.getElementById('logoutBtn').addEventListener('click', () => { Session.clearSession(); window.location.reload(); });

const form = document.getElementById('settingsForm');

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const settings = await API.post('getSettings');
        document.getElementById('eventName').value = settings.eventName || '';
        document.getElementById('weddingDate').value = settings.weddingDate || '';
        document.getElementById('venue').value = settings.venue || '';
        document.getElementById('targetHeadcount').value = settings.targetHeadcount || '';
        document.getElementById('contactEmail').value = settings.contactEmail || '';
    } catch (e) {
        Toast.show('error', 'Failed to load settings: ' + e.message);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const saveBtn = document.getElementById('saveSettingsBtn');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';

        const payload = {
            eventName: document.getElementById('eventName').value,
            weddingDate: document.getElementById('weddingDate').value,
            venue: document.getElementById('venue').value,
            targetHeadcount: document.getElementById('targetHeadcount').value,
            contactEmail: document.getElementById('contactEmail').value
        };

        try {
            const res = await API.post('saveSettings', payload);
            Toast.show('success', res.message || 'Settings saved successfully.');
        } catch (err) {
            Toast.show('error', 'Failed to save settings: ' + err.message);
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Settings';
        }
    });
});