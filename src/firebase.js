import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAkZg9SOc09p3Zo7Vyj8Ph23Z7LPRNI4wY",
  authDomain: "manavault-a69e6.firebaseapp.com",
  projectId: "manavault-a69e6",
  storageBucket: "manavault-a69e6.firebasestorage.app",
  messagingSenderId: "980596148545",
  appId: "1:980596148545:web:77ceb351d41d54d594f9c0"

};

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
