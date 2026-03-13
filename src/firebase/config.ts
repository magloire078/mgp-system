import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAmhQB4yUoskfJIoBme4OStNkpGzXUxR7c",
  authDomain: "greecole.firebaseapp.com",
  projectId: "greecole",
  storageBucket: "greecole.firebasestorage.app",
  messagingSenderId: "97019754371",
  appId: "1:97019754371:web:4822d9c017bf4be808e8b6"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
