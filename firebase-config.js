/* ============================================================
   PEGA AQUÍ la configuración de tu proyecto de Firebase.
   La consigues en: Firebase Console > Configuración del proyecto >
   General > "Tus apps" > Config del SDK.
   ============================================================ */

const firebaseConfig = {
  apiKey: "PEGA_AQUI_TU_API_KEY",
  authDomain: "PEGA_AQUI_TU_PROYECTO.firebaseapp.com",
  databaseURL: "https://PEGA_AQUI_TU_PROYECTO-default-rtdb.firebaseio.com",
  projectId: "PEGA_AQUI_TU_PROYECTO",
  storageBucket: "PEGA_AQUI_TU_PROYECTO.appspot.com",
  messagingSenderId: "000000000000",
  appId: "PEGA_AQUI_TU_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
