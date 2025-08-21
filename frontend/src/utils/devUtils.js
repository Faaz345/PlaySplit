import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

/**
 * Development utility to clear all authentication data
 * This ensures fresh login state for testing and development
 */
export const clearAllAuthData = async () => {
  try {
    // Only run in development mode
    if (process.env.NODE_ENV !== 'development') {
      return;
    }

    console.log('🧹 Clearing all authentication data for fresh start...');

    // Clear localStorage
    const authKeys = [
      'authToken',
      'user',
      'userProfile',
      'firebase:authUser',
      'firebase:host'
    ];
    
    authKeys.forEach(key => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
        console.log(`Cleared localStorage: ${key}`);
      }
    });

    // Clear sessionStorage
    const sessionKeys = [
      'authToken',
      'user',
      'userProfile',
      'firebase:authUser'
    ];
    
    sessionKeys.forEach(key => {
      if (sessionStorage.getItem(key)) {
        sessionStorage.removeItem(key);
        console.log(`Cleared sessionStorage: ${key}`);
      }
    });

    // Clear all localStorage items that start with 'firebase:'
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('firebase:')) {
        localStorage.removeItem(key);
        console.log(`Cleared firebase localStorage: ${key}`);
      }
    });

    // Sign out from Firebase Auth (if user is signed in)
    if (auth.currentUser) {
      await signOut(auth);
      console.log('Signed out from Firebase Auth');
    }

    // Clear IndexedDB Firebase data (if exists)
    if ('indexedDB' in window) {
      try {
        const databases = await indexedDB.databases();
        const firebaseDbs = databases.filter(db => 
          db.name && (db.name.includes('firebase') || db.name.includes('firebaseLocalStorage'))
        );
        
        for (const db of firebaseDbs) {
          const deleteRequest = indexedDB.deleteDatabase(db.name);
          await new Promise((resolve, reject) => {
            deleteRequest.onsuccess = () => {
              console.log(`Cleared IndexedDB: ${db.name}`);
              resolve();
            };
            deleteRequest.onerror = () => reject(deleteRequest.error);
          });
        }
      } catch (error) {
        console.warn('Could not clear IndexedDB:', error);
      }
    }

    console.log('✅ All authentication data cleared successfully');

  } catch (error) {
    console.error('❌ Error clearing authentication data:', error);
  }
};

/**
 * Development utility to force logout and clear all data
 */
export const forceLogout = async () => {
  try {
    console.log('🚪 Force logout initiated...');
    await clearAllAuthData();
    
    // Reload the page to ensure clean state
    if (window.location.pathname !== '/') {
      window.location.href = '/';
    } else {
      window.location.reload();
    }
  } catch (error) {
    console.error('❌ Error during force logout:', error);
  }
};

/**
 * Check if we should clear auth data on startup
 * This can be controlled via environment variable or URL parameter
 */
export const shouldClearAuthOnStartup = () => {
  if (process.env.NODE_ENV !== 'development') {
    return false;
  }

  // Check URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('clearAuth') === 'true') {
    return true;
  }

  // Check environment variable
  if (process.env.REACT_APP_CLEAR_AUTH_ON_STARTUP === 'true') {
    return true;
  }

  // Default: do NOT clear automatically; opt-in via env or URL param
  return false;
};
