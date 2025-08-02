import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAs4rX5Po3Ll6U39q9D9qQBHX4uI6Bt0BY",
  authDomain: "fest-4a51d.firebaseapp.com",
  projectId: "fest-4a51d",
  storageBucket: "fest-4a51d.firebasestorage.app",
  messagingSenderId: "412570464671",
  appId: "1:412570464671:web:c157df0d5b864497c7cdaa",
  measurementId: "G-245EPWMXYR"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;