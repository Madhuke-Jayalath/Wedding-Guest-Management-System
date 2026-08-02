import { API } from './api.js';
import { Session } from './session.js';
import { Toast } from './popup.js';

Session.enforceAuth();
document.getElementById('userNameDisplay').textContent = Session.getUser().username;
document.getElementById('logoutBtn').addEventListener('click', () => { Session.clearSession(); window.location.reload(); });

document.addEventListener('DOMContentLoaded', () => {
    loadReportData('ALL');

    document.getElementById('applyFilterBtn').addEventListener('click', () => {
        const filter = document.getElementById('rsvpFilter').value;
        loadReportData(filter);
    });

    document.getElementById('exportCsvBtn').addEventListener('click', exportCSVFile);
    document.getElementById('printBtn').addEventListener('click', () => window.print());
});

async function loadReportData(rsvpFilter) {
    try {
        const response = await API.post('generateReport', { rsvpFilter });
        const tbody = document.querySelector('#reportTable tbody');
        tbody.innerHTML = '';

        if (response.data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No records match the selected filter.</td></tr>`;
            return;
        }

        response.data.forEach(r => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${r.InvCode}</td>
                <td>${r.FamilyName}</td>
                <td>${r.ContactPerson}</td>
                <td>${r.Phone}</td>
                <td>${r.Adults}</td>
                <td>${r.Children}</td>
                <td><strong>${r.TotalMembers}</strong></td>
                <td><span class="badge ${r.RSVP_Status.toLowerCase()}">${r.RSVP_Status}</span></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) {
        Toast.show('error', 'Failed to generate report: ' + e.message);
    }
}

async function exportCSVFile() {
    try {
        const rsvpFilter = document.getElementById('rsvpFilter').value;
        const response = await API.post('exportCSV', { rsvpFilter });
        
        // Trigger client-side blob download
        const blob = new Blob([response.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', response.filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        Toast.show('success', 'CSV report downloaded successfully.');
    } catch (e) {
        Toast.show('error', 'Export failed: ' + e.message);
    }
}