import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Load values directly or fallback
const firebaseConfig = {
  apiKey: "AIzaSyBb-Gr9i0042U7B8T9vco3iqzGVcuuY_eE",
  authDomain: "dependable-voyager-d07pf.firebaseapp.com",
  projectId: "dependable-voyager-d07pf",
  storageBucket: "dependable-voyager-d07pf.firebasestorage.app",
  messagingSenderId: "182046998336",
  appId: "1:182046998336:web:226853ece8560e57c244a5",
  firestoreDatabaseId: "ai-studio-22ea825b-4e95-47fb-a929-930e890704de"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard database initialization supporting the custom database ID
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

export { onAuthStateChanged, signInWithPopup, signOut };
export type { User };
