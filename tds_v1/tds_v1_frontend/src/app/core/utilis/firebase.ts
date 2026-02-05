import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCm16JZ9vpJOBlyFHi2syMgk3V4FZb15_Q",
  authDomain: "tds-activus.firebaseapp.com",
  projectId: "tds-activus",
  storageBucket: "tds-activus.firebasestorage.app",
  messagingSenderId: "494201850733",
  appId: "1:494201850733:web:182e6c2e962890089be864",
  measurementId: "G-WTV77F3PBC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);
