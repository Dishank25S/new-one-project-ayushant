'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session } from '@/types';
import { LicenseService, type LicenseValidationResult } from '@/lib/licenseService';

interface UserContextType {
  session: Session | null;
  setSession: (session: Session | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  login: (session: Session, token: string) => void;
  logout: () => void;
  validateLicense: () => Promise<LicenseValidationResult>;
  refreshLicenseValidation: () => Promise<void>;
  licenseValidation: LicenseValidationResult | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [licenseValidation, setLicenseValidation] = useState<LicenseValidationResult | null>(null);
  const licenseService = LicenseService.getInstance();

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      if (typeof window === 'undefined') {
        setIsLoading(false);
        return;
      }
      
      const token = localStorage.getItem('auth-token');
      const sessionData = localStorage.getItem('user-session');
      
      if (!token || !sessionData) {
        setIsLoading(false);
        return;
      }

      // Parse and restore the session
      const parsedSession = JSON.parse(sessionData);
      
      // Validate license if user has one
      if (parsedSession.licenseKey) {
        const validation = await licenseService.validateLicenseAtLogin(
          parsedSession.licenseKey,
          parsedSession.userId
        );
        
        setLicenseValidation(validation);
        
        // If license is invalid, show warning but don't logout automatically
        if (!validation.isValid) {
          console.warn('License validation failed:', validation.errors);
          // You might want to redirect to a license renewal page
        }
      }
      
      setSession(parsedSession);
      setIsLoading(false);
    } catch (error) {
      console.error('Session check failed:', error);
      // Clear invalid session data
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth-token');
        localStorage.removeItem('user-session');
      }
      setIsLoading(false);
    }
  };

  const validateLicense = async (): Promise<LicenseValidationResult> => {
    if (!session?.licenseKey) {
      return {
        isValid: false,
        errors: ['No license key found'],
        warnings: []
      };
    }

    const validation = await licenseService.validateLicenseAtLogin(
      session.licenseKey,
      session.userId
    );
    
    setLicenseValidation(validation);
    return validation;
  };

  const refreshLicenseValidation = async () => {
    if (!session?.licenseKey) return;

    try {
      const validation = await licenseService.validateLicenseAtLogin(
        session.licenseKey,
        session.userId
      );
      
      setLicenseValidation(validation);
    } catch (error) {
      console.error('Error refreshing license validation:', error);
    }
  };

  const login = async (sessionData: Session, token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth-token', token);
      localStorage.setItem('user-session', JSON.stringify(sessionData));
    }
    
    // Validate license on login
    if (sessionData.licenseKey) {
      const validation = await licenseService.validateLicenseAtLogin(
        sessionData.licenseKey,
        sessionData.userId
      );
      setLicenseValidation(validation);
    }
    
    setSession(sessionData);
  };

  const logout = () => {
    setSession(null);
    setLicenseValidation(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-token');
      localStorage.removeItem('user-session');
      window.location.href = '/login';
    }
  };

  const value = {
    session,
    setSession,
    isLoading,
    setIsLoading,
    login,
    logout,
    validateLicense,
    refreshLicenseValidation,
    licenseValidation,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
