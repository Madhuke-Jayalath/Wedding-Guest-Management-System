/**
 * @fileoverview Handles login form submission, authentication, and routing.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Get form elements
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.querySelector('button[type="submit"]') || document.getElementById('loginBtn');
    
    // Create an error message container if it doesn't exist
    let errorMessage = document.getElementById('errorMessage');
    if (!errorMessage && loginForm) {
        errorMessage = document.createElement('div');
        errorMessage.id = 'errorMessage';
        errorMessage.style.color = '#ff4d4d';
        errorMessage.style.marginBottom = '15px';
        errorMessage.style.textAlign = 'center';
        errorMessage.style.display = 'none';
        loginForm.insertBefore(errorMessage, loginBtn);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Prevent page refresh
            
            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();

            // Clear previous errors
            errorMessage.textContent = '';
            errorMessage.style.display = 'none';

            // Basic validation
            if (!username || !password) {
                showError('Please enter both username and password.');
                return;
            }

            // Update UI to show loading state
            const originalBtnText = loginBtn.textContent;
            loginBtn.textContent = 'Authenticating...';
            loginBtn.disabled = true;

            try {
                // Ensure SCRIPT_URL from api.js is available
                if (typeof SCRIPT_URL === 'undefined') {
                    throw new Error("SCRIPT_URL is missing. Make sure api.js is linked in index.html before login.js.");
                }

                // Package the data for the backend
                const payload = {
                    action: 'login',
                    username: username,
                    password: password
                };

                // Send data to Google Apps Script
                const response = await fetch(SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                // Handle the backend response
                if (data.status === 'success') {
                    // Save session data to browser's Local Storage
                    localStorage.setItem('wgms_token', data.token || 'authenticated');
                    localStorage.setItem('wgms_user', JSON.stringify(data.user || { username: username }));
                    
                    // Redirect to the dashboard
                    window.location.href = 'dashboard.html';
                } else {
                    // Show error from backend (e.g., "Invalid credentials")
                    showError(data.message || 'Invalid username or password.');
                }
            } catch (error) {
                console.error('Login error:', error);
                showError('Network error. Please try again later.');
            } finally {
                // Restore button state
                loginBtn.textContent = originalBtnText;
                loginBtn.disabled = false;
            }
        });
    }

    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
        } else {
            alert(message); 
        }
    }
});