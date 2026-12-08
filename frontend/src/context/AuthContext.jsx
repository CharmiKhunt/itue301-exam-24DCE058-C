import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'swiftparcel_token';
const CUSTOMER_KEY = 'swiftparcel_customer';

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return true;
    const decoded = JSON.parse(atob(payloadBase64));
    if (!decoded.exp) return false;
    return decoded.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (savedToken && !isTokenExpired(savedToken)) {
      return savedToken;
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
    return null;
  });

  const [customer, setCustomer] = useState(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken || isTokenExpired(savedToken)) return null;
    try {
      const saved = localStorage.getItem(CUSTOMER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const role = customer?.role || null;

  const login = useCallback((authToken, customerData) => {
    localStorage.setItem(TOKEN_KEY, authToken);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customerData));
    setToken(authToken);
    setCustomer(customerData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
    setToken(null);
    setCustomer(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      if (window.location.pathname !== '/' && window.location.pathname !== '/register') {
        window.location.replace('/');
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = {
    customer,
    token,
    role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
