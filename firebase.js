// Firebase web configuration for Lowerlighthouse Web Academy.
// This client config is intended for browser use. Protect data with Firebase Security Rules.
import {getApp, getApps, initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getStorage} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBeVXKyhigfJ0Bwn6cV_bcqUlNcfeYkSTk",
  authDomain: "lowerlighthouse-web-academy.firebaseapp.com",
  projectId: "lowerlighthouse-web-academy",
  storageBucket: "lowerlighthouse-web-academy.firebasestorage.app",
  messagingSenderId: "678060480128",
  appId: "1:678060480128:web:ca4d0df2c8434639067865",
  measurementId: "G-80VTKJG4YY"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
