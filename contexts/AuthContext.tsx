"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthToken, verifyToken, SecureStorage, createAuditLog } from '../lib/auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    checkExistingSession();
  }, []);

  const checkExistingSession = async () => {
    try {
      const token = SecureStorage.getItem('authToken');
      if (token) {
        const decoded = verifyToken(token);
        if (decoded) {
          // Get user data from secure storage
          const userData = SecureStorage.getItem('userData');
          if (userData) {
            setUser(userData);
            
            // Log successful session restoration
            const auditLog = createAuditLog(
              'SESSION_RESTORED',
              'AUTH',
              { userId: userData.id },
              userData.id,
              'low'
            );
            SecureStorage.setItem('auditLogs', [
              ...(SecureStorage.getItem('auditLogs') || []),
              auditLog
            ]);
          }
        } else {
          // Token is invalid, clear storage
          SecureStorage.removeItem('authToken');
          SecureStorage.removeItem('userData');
        }
      }
    } catch (error) {
      console.error('Session check failed:', error);
      SecureStorage.removeItem('authToken');
      SecureStorage.removeItem('userData');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token and user data securely
        SecureStorage.setItem('authToken', data.token, 168); // 7 days
        SecureStorage.setItem('userData', data.user, 168);
        
        setUser(data.user);
        
        // Log successful login
        const auditLog = createAuditLog(
          'LOGIN_SUCCESS',
          'AUTH',
          { email, loginTime: new Date().toISOString() },
          data.user.id,
          'medium'
        );
        SecureStorage.setItem('auditLogs', [
          ...(SecureStorage.getItem('auditLogs') || []),
          auditLog
        ]);
        
        return { success: true };
      } else {
        // Log failed login attempt
        const auditLog = createAuditLog(
          'LOGIN_FAILED',
          'AUTH',
          { email, reason: data.error },
          undefined,
          'high'
        );
        SecureStorage.setItem('auditLogs', [
          ...(SecureStorage.getItem('auditLogs') || []),
          auditLog
        ]);
        
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token and user data securely
        SecureStorage.setItem('authToken', data.token, 168);
        SecureStorage.setItem('userData', data.user, 168);
        
        setUser(data.user);
        
        // Log successful signup
        const auditLog = createAuditLog(
          'SIGNUP_SUCCESS',
          'AUTH',
          { email, signupTime: new Date().toISOString() },
          data.user.id,
          'medium'
        );
        SecureStorage.setItem('auditLogs', [
          ...(SecureStorage.getItem('auditLogs') || []),
          auditLog
        ]);
        
        return { success: true };
      } else {
        // Log failed signup attempt
        const auditLog = createAuditLog(
          'SIGNUP_FAILED',
          'AUTH',
          { email, reason: data.error },
          undefined,
          'high'
        );
        SecureStorage.setItem('auditLogs', [
          ...(SecureStorage.getItem('auditLogs') || []),
          auditLog
        ]);
        
        return { success: false, error: data.error || 'Signup failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    // Log logout
    if (user) {
      const auditLog = createAuditLog(
        'LOGOUT',
        'AUTH',
        { logoutTime: new Date().toISOString() },
        user.id,
        'low'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);
    }
    
    // Clear all secure storage
    SecureStorage.removeItem('authToken');
    SecureStorage.removeItem('userData');
    SecureStorage.removeItem('transactions');
    SecureStorage.removeItem('budgets');
    SecureStorage.removeItem('goals');
    
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      SecureStorage.setItem('userData', updatedUser, 168);
      
      // Log user update
      const auditLog = createAuditLog(
        'USER_UPDATED',
        'USER',
        { updatedFields: Object.keys(userData) },
        user.id,
        'low'
      );
      SecureStorage.setItem('auditLogs', [
        ...(SecureStorage.getItem('auditLogs') || []),
        auditLog
      ]);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Higher-order component for protected routes
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <div style={{ fontSize: '2rem' }}>🔐</div>
          <h2>Securing your financial data...</h2>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid var(--gray-200)', 
            borderTop: '4px solid var(--primary-purple)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
        </div>
      );
    }

    if (!isAuthenticated) {
      return <LoginPage />;
    }

    return <Component {...props} />;
  };
}

// Import AuthForm component
import AuthForm from '../components/AuthForm';

// Login page component
function LoginPage() {
  return <AuthForm />;
}
