'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '~/utils/firebase';
import { AuthState, FirebaseError, User } from '../types';

const AuthContext = createContext<AuthState>({
  user: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const transformFirebaseUser = (firebaseUser: FirebaseUser): User => ({
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
  });

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const transformedUser = transformFirebaseUser(userCredential.user);
      setUser(transformedUser);
      document.cookie = `auth-user-id=${transformedUser.id}; path=/; secure; samesite=strict; max-age=86400`;
    } catch (error) {
      const firebaseError = error as FirebaseError;
      throw new Error(getErrorMessage(firebaseError.code));
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string): Promise<void> => {
    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const transformedUser = transformFirebaseUser(userCredential.user);
      setUser(transformedUser);
      document.cookie = `auth-user-id=${transformedUser.id}; path=/; secure; samesite=strict; max-age=86400`;
    } catch (error) {
      const firebaseError = error as FirebaseError;
      throw new Error(getErrorMessage(firebaseError.code));
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
      document.cookie = 'auth-user-id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    } catch (error) {
      const firebaseError = error as FirebaseError;
      throw new Error(getErrorMessage(firebaseError.code));
    }
  };

  const getErrorMessage = (errorCode: string): string => {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'User not found';
      case 'auth/wrong-password':
        return 'Invalid password';
      case 'auth/email-already-in-use':
        return 'Email already in use';
      case 'auth/weak-password':
        return 'Password is too weak';
      case 'auth/invalid-email':
        return 'Invalid email address';
      case 'auth/too-many-requests':
        return 'Too many requests. Please try again later.';
      default:
        return 'An error occurred during authentication';
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const transformedUser = transformFirebaseUser(firebaseUser);
        setUser(transformedUser);
        document.cookie = `auth-user-id=${transformedUser.id}; path=/; secure; samesite=strict; max-age=86400`;
      } else {
        setUser(null);
        document.cookie = 'auth-user-id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const value: AuthState = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
