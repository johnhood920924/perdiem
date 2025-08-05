import {
  LoginCredentials,
  login as loginService,
  signInWithGoogle,
  verifyToken,
} from '@/services/auth.service';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface AppUser {
  email: string | null;
  authProvider: 'custom' | 'firebase';
}

interface AuthContextData {
  user: AppUser | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  googleLogin: () => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const bootstrapApp = async () => {
      try {
        GoogleSignin.configure({
          webClientId: process.env.FIREBASE_CLIENT_ID,
        });
      } catch (error) {
        console.error('Google Sign-In Configuration Error', error);
      }
      try {
        const customToken = await SecureStore.getItemAsync('authToken');
        if (customToken) {
          const customUserData = await verifyToken();
          setUser({
            email: customUserData.email,
            authProvider: 'custom',
          });
          setIsLoading(false);
          return;
        }
      } catch (e) {
        await SecureStore.deleteItemAsync('authToken');
      }

      const app = auth().app;
      const subscriber = auth(app).onAuthStateChanged((firebaseUser) => {
        if (firebaseUser) {
          setUser({
            email: firebaseUser.email,
            authProvider: 'firebase',
          });
        } else {
          setUser(null);
        }
        setIsLoading(false);
      });

      return () => subscriber();
    };

    bootstrapApp();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const { token } = await loginService(credentials);
      await SecureStore.setItemAsync('authToken', token);
      const userData = await verifyToken();
      setUser({
        email: userData.email,
        authProvider: 'custom',
      });
      router.replace('/(tabs)');
    } catch (error) {
      throw error;
    }
  };

  const googleLogin = async () => {
    await signInWithGoogle();
  };

  const logout = async () => {
    if (user?.authProvider === 'firebase') {
      const app = auth().app;
      await auth(app).signOut();
      const currentUser = await GoogleSignin.getCurrentUser();
      if (currentUser) {
        await GoogleSignin.signOut();
      }
    } else if (user?.authProvider === 'custom') {
      await SecureStore.deleteItemAsync('authToken');
    }
    setUser(null);
    router.replace('/(auth)');
  };

  return (
    <AuthContext.Provider
      value={{ user, login, googleLogin, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
