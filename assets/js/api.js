/**
 * @fileoverview Handles all API communication with the Google Apps Script backend.
 */

// 🔴 REPLACE THIS URL WITH YOUR GOOGLE APPS SCRIPT WEB APP URL 🔴
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzxZkIoTK4P1KQDDGP8i6j_rHOIBkkdwG-LC0hih7IzxYD9ey0usQaj8AaibbXLdWqpYA/exec';

const API = {
    /**
     * Generic method to make POST requests to the backend
     * @param {Object} payload - The data to send
     * @returns {Promise<Object>} The JSON response from the server
     */
    async post(payload) {
        try {
            const response = await fetch(SCRIPT_URL, {
                method: 'POST',
                // redirect: "follow" is required for Google Apps Script Web Apps
                redirect: 'follow', 
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8',
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
            
        } catch (error) {
            console.error('API Request Failed:', error);
            throw error;
        }
    }
};