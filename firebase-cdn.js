// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCmHBTaOPza6W8m2iM3sA8ICUnrV3YPXBQ",
  authDomain: "cp2-jsi40.firebaseapp.com",
  projectId: "cp2-jsi40",
  storageBucket: "cp2-jsi40.firebasestorage.app",
  messagingSenderId: "372943495502",
  appId: "1:372943495502:web:19faecdf4349db32d6be1f",
  measurementId: "G-GJK0PWPHRV",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth();
