import { registerRootComponent } from 'expo';
import App from './App';

// Import the functions you need from the SDKs you need
import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";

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

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
