import { API } from './api.js';
import { Session } from './session.js';
import { ChartHelper } from './chart.js';
import { Toast } from './popup.js';

Session.enforceAuth();
const user = Session.getUser();
document.getElementById('userNameDisplay').textContent = user.username;

document.getElementById('logoutBtn').addEventListener('click', () => {
    Session.clearSession();
    window.location.reload();
});

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await API.post('getDashboard');
        const { metrics, charts, recentGuests } = response;

        // Populate Cards
        document.getElementById('mTotalFamilies').textContent = metrics.totalFamilies;
        document.getElementById('mTotalGuests').textContent = metrics.totalGuestsCount;
        document.getElementById('mDemographics').textContent = `${metrics.totalAdults} / ${metrics.totalChildren}`;
        document.getElementById('mConfirmed').textContent = metrics.confirmedRsvp;
        document.getElementById('mPending').textContent = metrics.pendingRsvp;
        document.getElementById('mThisWeek').textContent = metrics.addedThisWeek;

        // Initialize Charts
        ChartHelper.createPieChart('rsvpChart', charts.rsvp.labels, charts.rsvp.data);
        ChartHelper.createLineChart('timelineChart', charts.timeline.labels, charts.timeline.data);
        ChartHelper.createBarChart('demographicsChart', charts.demographics.labels, charts.demographics.data, '#0984e3');

        // Populate Recent Guests Table
        const tbody = document.querySelector('#recentTable tbody');
        tbody.innerHTML = '';
        
        if (recentGuests.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No recent guests.</td></tr>`;
        } else {
            recentGuests.forEach(g => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${g.InvCode}</td>
                    <td>${g.FamilyName}</td>
                    <td>${g.ContactPerson}</td>
                    <td>${g.Phone}</td>
                    <td>${g.TotalMembers}</td>
                    <td><span class="badge ${g.RSVP_Status.toLowerCase()}">${g.RSVP_Status}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }

    } catch (e) {
        Toast.show('error', 'Failed to load dashboard: ' + e.message);
    }
});