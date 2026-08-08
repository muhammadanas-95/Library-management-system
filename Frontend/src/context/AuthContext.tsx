import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi, registerApi, logoutApi, getMeApi } from '../api/auth';
import { setAuthToken, getAuthToken, API_BASE_URL } from '../api/axios';

const AuthContext = createContext(null); 
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadUser = async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await getMeApi();
      setCurrentUser(response.data);
      setIsAuthenticated(true);
    } catch (error) {
      setAuthToken(null);
      setCurrentUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();

    const handleUnauthorized = () => {
      setCurrentUser(null);
      setIsAuthenticated(false);
      navigate('/login');
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, [navigate]);

  const login = async (id, password) => {
    try {
      const response = await loginApi(id, password);
      const { user, token } = response.data;
      setAuthToken(token);
      setCurrentUser(user);
      setIsAuthenticated(true);
      
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
      return { success: true };
    } catch (error) {
      const isNetworkError = !error.response;
      return { 
        success: false, 
        message: isNetworkError
          ? `Cannot connect to backend API at ${API_BASE_URL}. Start Laravel on port 8000 and try again.`
          : error.response?.data?.message || 'Login failed',
        errors: error.response?.data?.errors
      };
    }
  };

  const register = async (data) => {
    try {
      const response = await registerApi(data);
      const { user, token } = response.data;
      setAuthToken(token);
      setCurrentUser(user);
      setIsAuthenticated(true);
      navigate('/student/dashboard');
      return { success: true };
    } catch (error) {
      const isNetworkError = !error.response;
      return { 
        success: false, 
        message: isNetworkError
          ? `Cannot connect to backend API at ${API_BASE_URL}. Start Laravel on port 8000 and try again.`
          : error.response?.data?.message || 'Registration failed',
        errors: error.response?.data?.errors
      };
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error('Logout API error', error);
    } finally {
      setAuthToken(null);
      setCurrentUser(null);
      setIsAuthenticated(false);
      navigate('/login');
    }
  };

  const value = {
    currentUser,
    isAuthenticated,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="full-screen-loader">
          <div className="spinner"></div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
