document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const errorDisplay = document.getElementById('errorDisplay');

    loginForm.addEventListener('submit', async (e) => {
        // THIS is the magic line that stops the page from refreshing!
        e.preventDefault(); 
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        // Hide previous errors
        errorDisplay.style.display = 'none';
        errorDisplay.textContent = '';

        // Update Button UI
        submitBtn.disabled = true;
        btnText.textContent = 'Authenticating...';

        try {
            // Package the data
            const payload = {
                action: 'login',
                username: username,
                password: password
            };

            // Send to Google Apps Script (using the API object from api.js)
            const response = await API.post(payload);

            if (response.status === 'success') {
                // Success! Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                // Wrong password
                showError(response.message || 'Invalid username or password.');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('Could not connect to server. Please try again.');
        } finally {
            // Restore button UI
            submitBtn.disabled = false;
            btnText.textContent = 'Sign In';
        }
    });

    function showError(message) {
        errorDisplay.textContent = message;
        errorDisplay.style.display = 'block';
    }
});
