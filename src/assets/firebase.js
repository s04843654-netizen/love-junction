import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCcvbBUC16BSMZaoT_j_V5H-ntcRCvIQMo",
  authDomain: "love-junction-d8b2d.firebaseapp.com",
  projectId: "love-junction-d8b2d",
  storageBucket: "love-junction-d8b2d.firebasestorage.app",
  messagingSenderId: "659659683288",
  appId: "1:659659683288:web:252031b19260265c3a2ead"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
