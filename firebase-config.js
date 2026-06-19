import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQosGYiD1PXBUVGfp6uQ7SbaM1xcScECE",
  authDomain: "mostafa-f3151.firebaseapp.com",
  projectId: "mostafa-f3151",
  storageBucket: "mostafa-f3151.firebasestorage.app",
  messagingSenderId: "440631789520",
  appId: "1:440631789520:web:db85fd198c8dd0dd6b5bd5"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
