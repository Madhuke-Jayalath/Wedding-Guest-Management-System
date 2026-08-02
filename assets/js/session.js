import { CONFIG } from './config.js';

export const Session = {
  setSession(token, user, rememberMe) {
    const storage = rememberMe ? localStorage : sessionStorage;
    
    // Clear both to prevent conflicts
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    sessionStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    
    storage.setItem(CONFIG.STORAGE_KEYS.TOKEN, token);
    storage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
  },

  getToken() {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN) || 
           sessionStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
  },

  getUser() {
    const userStr = localStorage.getItem(CONFIG.STORAGE_KEYS.USER) || 
                    sessionStorage.getItem(CONFIG.STORAGE_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  clearSession() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
    sessionStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    sessionStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  enforceAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = CONFIG.ROUTES.LOGIN;
    }
  }
};