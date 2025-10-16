import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCEuA6nufqS4oLdGr9FgLlDAhM8Qs-ILW0",
  authDomain: "trading-journal-2aae0.firebaseapp.com",
  projectId: "trading-journal-2aae0",
  storageBucket: "trading-journal-2aae0.firebasestorage.app",
  messagingSenderId: "770674310097",
  appId: "1:770674310097:web:f116a610dd01d1fd847ef0",
  measurementId: "G-N2W8N0H9NB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
