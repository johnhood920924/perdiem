import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import apiClient from './apiClient';

import { GoogleSignin } from '@react-native-google-signin/google-signin';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

export interface VerifiedUserData {
  email: string;
}

export const login = (credentials: LoginCredentials): Promise<AuthResponse> =>
  apiClient('/auth/', 'POST', credentials);

export const verifyToken = (): Promise<VerifiedUserData> =>
  apiClient('/auth/verify', 'GET');

export const signInWithGoogle =
  async (): Promise<FirebaseAuthTypes.UserCredential> => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      if (!userInfo) {
        throw new Error('No user info returned from Google sign in');
      }

      const fullName = userInfo.data?.user?.name || '';
      const firstName = userInfo.data?.user?.givenName || '';
      const lastName = userInfo.data?.user?.familyName || '';

      const nameData = fullName
        ? {
            fullName,
            firstName,
            lastName,
          }
        : null;

      const { idToken } = await GoogleSignin.getTokens();

      if (!idToken)
        throw new Error('Google Sign-In failed: No ID token returned.');

      // Using the new modular API
      const { GoogleAuthProvider } = auth;
      const googleCredential = GoogleAuthProvider.credential(idToken);

      const app = auth().app;
      return auth(app).signInWithCredential(googleCredential);
    } catch (error) {
      throw error;
    }
  };
