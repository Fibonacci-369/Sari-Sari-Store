// ============================================================
// firebase.js
// This file connects the website to YOUR Firebase project.
//
// STOP: Before this website will work, you must replace the
// values in firebaseConfig below with your own project's
// configuration. See README.md, section "Firebase Configuration",
// for exactly where to find these values in the Firebase Console.
//
// This config is safe to make public (it is not a secret password).
// It only tells your browser which Firebase project to talk to.
// Real protection comes from the Firestore Security Rules and
// Firebase Authentication, not from hiding this file.
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyDvUUWz8F8_V7gbpb17T-dJpPe3W1TWuyo",
  authDomain: "sari-sari-store-6138b.firebaseapp.com",
  projectId: "sari-sari-store-6138b",
  storageBucket: "sari-sari-store-6138b.firebasestorage.app",
  messagingSenderId: "745608560842",
  appId: "1:745608560842:web:5a321b4a97d0cf064c7433",
  measurementId: "G-K9QWXV36NC"
};


// Initialize Firebase (using the compat libraries loaded in the
// HTML <head> so this project can run with plain <script> tags,
// no build tools required — this keeps GitHub Pages hosting simple).
firebase.initializeApp(firebaseConfig);

// Shared references used across the other JS files.
const auth = firebase.auth();
const db = firebase.firestore();

// Turn on offline persistence so the product list still loads
// (from the last sync) if the cashier briefly loses signal.
// This can fail silently in some browsers (e.g. private mode) —
// that's fine, the site just falls back to online-only mode.
db.enablePersistence({ synchronizeTabs: true }).catch((err) => {
  console.warn("Offline persistence not enabled:", err.code);
});

// Internal mapping between the friendly "admin" username the
// store owner types, and the real email Firebase Auth needs.
// See README.md "How to create the admin account" for setup.
const ADMIN_USERNAME = "admin";
const ADMIN_EMAIL = "admin@melinda.com";
