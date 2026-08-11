import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  User as FirebaseUser,
  signInAnonymously
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const env = (import.meta as any).env || {};

// Default config placeholder or environment variables
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyDemoDummyApiKeyForMujigaeApp12345",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "mujigae-burger.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "mujigae-burger",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "mujigae-burger.appspot.com",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

let app: FirebaseApp | null = null;
let isFirebaseConfigured = false;

try {
  if (env.VITE_FIREBASE_API_KEY) {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    isFirebaseConfigured = true;
  }
} catch (e) {
  console.warn('Firebase initialization skipped. Using local simulation mode.', e);
}

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
  isAdmin?: boolean;
}

export const AuthService = {
  async loginWithGoogle(): Promise<AppUser> {
    if (auth && isFirebaseConfigured) {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName || '무지개 손님',
        isAnonymous: false,
        isAdmin: result.user.email === 'admin@mujigae.com'
      };
    } else {
      const demoUser: AppUser = {
        uid: 'demo_google_user_001',
        email: 'guest@google.com',
        displayName: '구글 손님 (데모)',
        isAnonymous: false,
        isAdmin: false
      };
      localStorage.setItem('mujigae_user_session', JSON.stringify(demoUser));
      return demoUser;
    }
  },

  async loginAnonymously(): Promise<AppUser> {
    if (auth && isFirebaseConfigured) {
      const result = await signInAnonymously(auth);
      return {
        uid: result.user.uid,
        email: null,
        displayName: '비회원 손님',
        isAnonymous: true,
        isAdmin: false
      };
    } else {
      const anonUser: AppUser = {
        uid: `anon_${Date.now()}`,
        email: null,
        displayName: '비회원 체험 손님',
        isAnonymous: true,
        isAdmin: false
      };
      localStorage.setItem('mujigae_user_session', JSON.stringify(anonUser));
      return anonUser;
    }
  },

  async loginWithEmail(email: string, pass: string): Promise<AppUser> {
    if (auth && isFirebaseConfigured) {
      try {
        const result = await signInWithEmailAndPassword(auth, email, pass);
        return {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || email.split('@')[0],
          isAnonymous: false,
          isAdmin: email === 'admin@mujigae.com'
        };
      } catch {
        const result = await createUserWithEmailAndPassword(auth, email, pass);
        return {
          uid: result.user.uid,
          email: result.user.email,
          displayName: email.split('@')[0],
          isAnonymous: false,
          isAdmin: email === 'admin@mujigae.com'
        };
      }
    } else {
      const isDemoAdmin = email === 'admin@mujigae.com' || email.includes('admin');
      const emailUser: AppUser = {
        uid: isDemoAdmin ? 'admin_uid_001' : `user_${Date.now()}`,
        email,
        displayName: isDemoAdmin ? '매장 관리자 (데모)' : email.split('@')[0],
        isAnonymous: false,
        isAdmin: isDemoAdmin
      };
      localStorage.setItem('mujigae_user_session', JSON.stringify(emailUser));
      return emailUser;
    }
  },

  async logout(): Promise<void> {
    if (auth && isFirebaseConfigured) {
      await signOut(auth);
    }
    localStorage.removeItem('mujigae_user_session');
  },

  getCurrentUser(): AppUser | null {
    if (auth && isFirebaseConfigured && auth.currentUser) {
      const u = auth.currentUser;
      return {
        uid: u.uid,
        email: u.email,
        displayName: u.displayName || (u.isAnonymous ? '비회원 손님' : '무지개 회원의 손님'),
        isAnonymous: u.isAnonymous,
        isAdmin: u.email === 'admin@mujigae.com'
      };
    }
    try {
      const data = localStorage.getItem('mujigae_user_session');
      return data ? JSON.parse(data) : {
        uid: 'demo_guest_default',
        email: null,
        displayName: '온천천 방문자 (데모)',
        isAnonymous: true,
        isAdmin: false
      };
    } catch {
      return null;
    }
  }
};
