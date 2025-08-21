import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
  getRedirectResult
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { apiHelpers, endpoints } from '../config/api';
import toast from 'react-hot-toast';
import { clearAllAuthData, shouldClearAuthOnStartup } from '../utils/devUtils';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register new user
  const register = async (userData) => {
    const { email, password, name, phone } = userData;
    setIsRegistering(true);
    
    try {
      // Create Firebase user
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name
      await updateProfile(user, { displayName: name });
      
      // Get Firebase ID token
      const idToken = await user.getIdToken();
      
      // Register user in backend
      const response = await apiHelpers.post(endpoints.auth.register, {
        idToken,
        name,
        email,
        phone,
        authProvider: 'email'
      });
      
      if (response.data.success) {
        setUserProfile(response.data.data.user);
        toast.success('Account created successfully!');
        return { success: true, user: response.data.data.user };
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle specific Firebase errors
      let errorMessage = 'Registration failed';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email is already registered';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsRegistering(false);
    }
  };

  // Login user
  const login = async (email, password) => {
    setIsLoggingIn(true);
    
    try {
      // Sign in with Firebase
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      
      // Get Firebase ID token
      const idToken = await user.getIdToken();
      
      // Login in backend
      const response = await apiHelpers.post(endpoints.auth.login, { idToken });
      
      if (response.data.success) {
        setUserProfile(response.data.data.user);
        toast.success('Logged in successfully!');
        return { success: true, user: response.data.data.user };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Try again later';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Google login with popup fallback
  const loginWithGoogle = async () => {
    setIsLoggingIn(true);
    
    try {
      console.log('🚀 Starting Google authentication');
      console.log('Current domain:', window.location.hostname);
      console.log('Full URL:', window.location.href);
      console.log('Firebase Auth instance:', auth);
      console.log('Google Provider:', googleProvider);
      
      // Try popup first for better debugging
      console.log('📍 Attempting popup authentication...');
      const { signInWithPopup } = await import('firebase/auth');
      
      const result = await signInWithPopup(auth, googleProvider);
      console.log('✅ Popup authentication successful!');
      
      const user = result.user;
      console.log('User info:', {
        email: user.email,
        displayName: user.displayName,
        uid: user.uid
      });
      
      // Get Firebase ID token
      const idToken = await user.getIdToken();
      console.log('🔑 Got Firebase ID token, length:', idToken.length);
      
          // Try to login with existing user
          try {
            console.log('🔄 Attempting backend login...');
            console.log('🌐 Making request to endpoint:', endpoints.auth.login);
            console.log('📡 Full API URL will be:', process.env.REACT_APP_API_URL + endpoints.auth.login);
            const response = await apiHelpers.post(endpoints.auth.login, { idToken });
            console.log('Backend login response:', response.data);
        
        if (response.data.success) {
          setUserProfile(response.data.data.user);
          toast.success(`Welcome back, ${response.data.data.user.name}!`);
          console.log('✅ Login successful, navigating to dashboard...');
          
          // Navigate to dashboard after successful login
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 1000);
          
          return { success: true, user: response.data.data.user };
        }
      } catch (loginError) {
        console.log('❌ Backend login failed, trying registration...');
        console.error('Login error details:', loginError.response);
        
        // If user doesn't exist, register them
        if (loginError.response?.status === 404) {
          console.log('👤 Registering new user...');
          const registerResponse = await apiHelpers.post(endpoints.auth.register, {
            idToken,
            name: user.displayName,
            email: user.email,
            phone: user.phoneNumber,
            authProvider: 'google'
          });
          
          console.log('Registration response:', registerResponse.data);
          
          if (registerResponse.data.success) {
            setUserProfile(registerResponse.data.data.user);
            toast.success(`Welcome to PlaySplit, ${registerResponse.data.data.user.name}!`);
            console.log('✅ Registration successful, navigating to dashboard...');
            
            // Navigate to dashboard after successful registration
            setTimeout(() => {
              window.location.href = '/dashboard';
            }, 1000);
            
            return { success: true, user: registerResponse.data.data.user };
          }
        } else {
          console.error('❌ Unexpected login error:', loginError);
          toast.error('Login failed. Please try again.');
          throw loginError;
        }
      }
      
    } catch (error) {
      console.error('❌ Google authentication error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Full error object:', error);
      
      let errorMessage = 'Google authentication failed';
      if (error.code === 'auth/unauthorized-domain') {
        errorMessage = 'Domain not authorized. Please add this domain to Firebase authorized domains.';
      } else if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Login cancelled';
      } else if (error.code === 'auth/popup-blocked') {
        errorMessage = 'Popup blocked. Please allow popups and try again';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoggingIn(false);
    }
  };


  // Logout
  const logout = async () => {
    try {
      // Only call backend logout if user is authenticated
      if (currentUser && userProfile) {
        await apiHelpers.post(endpoints.auth.logout);
      }
    } catch (error) {
      console.error('Backend logout error:', error);
      // Don't show error for logout failures as it's not critical
    } finally {
      // Always sign out from Firebase
      await signOut(auth);
      setCurrentUser(null);
      setUserProfile(null);
      toast.success('Logged out successfully');
    }
  };

  // Update user profile
  const updateUserProfile = async (updates) => {
    try {
      const response = await apiHelpers.put(endpoints.auth.profile, updates);
      
      if (response.data.success) {
        setUserProfile(response.data.data.user);
        toast.success('Profile updated successfully!');
        return response.data.data.user;
      }
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Delete user account
  const deleteAccount = async () => {
    try {
      // Delete from backend
      await apiHelpers.delete(endpoints.auth.deleteAccount, {
        confirmDelete: 'DELETE'
      });
      
      // Delete Firebase user
      if (currentUser) {
        await deleteUser(currentUser);
      }
      
      setCurrentUser(null);
      setUserProfile(null);
      toast.success('Account deleted successfully');
    } catch (error) {
      console.error('Account deletion error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete account';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Get user profile from backend
  const fetchUserProfile = async () => {
    try {
      // Check if user is authenticated in Firebase first
      if (!auth.currentUser) {
        console.log('No current user in Firebase, skipping profile fetch');
        return null;
      }

      const response = await apiHelpers.get(endpoints.auth.profile);
      
      if (response.data.success) {
        setUserProfile(response.data.data.user);
        return response.data.data.user;
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      
      // If it's a 404 or 401, it means user doesn't exist or token is invalid
      if (error.response?.status === 404 || error.response?.status === 401) {
        console.log('User profile not found or unauthorized, clearing profile');
        setUserProfile(null);
      }
      
      // Don't show error toast for profile fetch as it might be called frequently
      return null;
    }
  };

  // Refresh session
  const refreshSession = async () => {
    try {
      const response = await apiHelpers.post(endpoints.auth.refresh);
      
      if (response.data.success) {
        setUserProfile(response.data.data.user);
        return response.data.data.user;
      }
    } catch (error) {
      console.error('Session refresh error:', error);
      // If refresh fails, logout user
      await logout();
    }
  };

  // Development mode: Clear auth data on startup if needed
  useEffect(() => {
    const initializeApp = async () => {
      if (shouldClearAuthOnStartup()) {
        await clearAllAuthData();
      }
    };
    
    initializeApp();
  }, []);

  // Handle Google redirect result
  useEffect(() => {
    const handleRedirectResult = async () => {
      try {
        // Check if we're coming back from a redirect (look for URL parameters)
        const urlParams = new URLSearchParams(window.location.search);
        const hasAuthParams = urlParams.has('code') || urlParams.has('state') || window.location.hash.includes('access_token');
        
        if (hasAuthParams) {
          console.log('🔄 Detected OAuth redirect parameters, processing...');
        }
        
        const result = await getRedirectResult(auth);
        if (result?.user) {
          console.log('✅ Google login redirect successful for:', result.user.email);
          setIsLoggingIn(true);
          
          const user = result.user;
          const idToken = await user.getIdToken();
          
          // Try to login with existing user
          try {
            const response = await apiHelpers.post(endpoints.auth.login, { idToken });
            if (response.data.success) {
              setUserProfile(response.data.data.user);
              toast.success(`Welcome back, ${response.data.data.user.name}!`);
              console.log('Google login successful');
              
              // Navigate to dashboard after successful login
              setTimeout(() => {
                window.location.href = '/dashboard';
              }, 1000);
            }
          } catch (loginError) {
            console.log('User not found, registering new user...');
            // If user doesn't exist, register them
            if (loginError.response?.status === 404) {
              const registerResponse = await apiHelpers.post(endpoints.auth.register, {
                idToken,
                name: user.displayName,
                email: user.email,
                phone: user.phoneNumber,
                authProvider: 'google'
              });
              
              if (registerResponse.data.success) {
                setUserProfile(registerResponse.data.data.user);
                toast.success(`Welcome to PlaySplit, ${registerResponse.data.data.user.name}!`);
                console.log('Google registration successful');
                
                // Navigate to dashboard after successful registration
                setTimeout(() => {
                  window.location.href = '/dashboard';
                }, 1000);
              }
            } else {
              console.error('Login error:', loginError);
              toast.error('Login failed. Please try again.');
            }
          }
          
          setIsLoggingIn(false);
        } else {
          console.log('No redirect result found');
        }
      } catch (error) {
        console.error('Error handling redirect result:', error);
        toast.error('Authentication error. Please try again.');
        setIsLoggingIn(false);
      }
    };
    
    handleRedirectResult();
  }, []);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // User is signed in, fetch profile
        try {
          await fetchUserProfile();
        } catch (error) {
          console.error('Error fetching profile on auth state change:', error);
        }
      } else {
        // User is signed out
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Auto-refresh token periodically
  useEffect(() => {
    if (currentUser) {
      const interval = setInterval(async () => {
        try {
          await currentUser.getIdToken(true); // Force refresh
        } catch (error) {
          console.error('Token refresh error:', error);
        }
      }, 50 * 60 * 1000); // Refresh every 50 minutes

      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const value = {
    // State
    currentUser,
    userProfile,
    loading,
    isRegistering,
    isLoggingIn,
    
    // Methods
    register,
    login,
    loginWithGoogle,
    logout,
    updateUserProfile,
    deleteAccount,
    fetchUserProfile,
    refreshSession,
    
    // Computed values
    isAuthenticated: !!currentUser,
    isAdmin: userProfile?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
