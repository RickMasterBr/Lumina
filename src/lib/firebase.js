import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBXENTNVJb3sixD2rPOGaARvmexPyVLfWg",
  authDomain: "lumina-platform-edfe1.firebaseapp.com",
  projectId: "lumina-platform-edfe1",
  storageBucket: "lumina-platform-edfe1.firebasestorage.app",
  messagingSenderId: "820080224191",
  appId: "1:820080224191:web:38cd7578dbc2a107a6230a",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
