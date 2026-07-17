/* ============================================================
   PEGA AQUÍ la configuración de tu proyecto de Firebase.
   La consigues en: Firebase Console > Configuración del proyecto >
   General > "Tus apps" > Config del SDK.
   ============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyBR-4b5WKvpQb6yVX0K4J15YydmGzu8_0",
  authDomain: "baby-shower-d750f.firebaseapp.com",
  databaseURL: "https://baby-shower-d750f-default-rtdb.firebaseio.com",
  projectId: "baby-shower-d750f",
  storageBucket: "baby-shower-d750f.firebasestorage.app",
  messagingSenderId: "794446136448",
  appId: "1:794446136448:web:4a9472dcf678ce9b6d5265"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
