// Segundos que dura cada pregunta antes de revelarse sola (el anfitrión también puede revelar antes)
const QUESTION_SECONDS = 20;

// Preguntas de la encuesta rápida de predicciones (aparece justo después de registrarse)
const SURVEY_QUESTIONS = [
  { id: 'weight', label: '¿Cuánto crees que pesará el bebé?', placeholder: 'Ej: 3.2 kg' },
  { id: 'height', label: '¿Cuánto crees que medirá?', placeholder: 'Ej: 50 cm' },
  { id: 'birthDate', label: '¿En qué fecha crees que nacerá?', placeholder: 'Ej: 15 de agosto' },
  { id: 'betterName', label: '¿Qué nombre crees que le habría quedado mejor?', placeholder: 'Tu sugerencia' },
  { id: 'looksLike', label: '¿A quién se parecerá más?', placeholder: 'Mamá, papá, ambos...' }
];

// Juegos disponibles en el menú (el anfitrión elige cuál activar desde la TV)
const GAMES = [
  { id: 'trivia', name: 'Trivia del Bebé', icon: '🧠', description: 'Preguntas sobre bebés y sobre los papás' },
  { id: 'roulette', name: 'Ruleta de Retos', icon: '🎡', description: 'Retos al azar para los invitados, elegidos por el anfitrión' }
];

/* ============================================================
   EDITA AQUÍ tus preguntas y retos antes del evento.
   No necesitas tocar ningún otro archivo para personalizar el juego.
   ============================================================ */

// Nombre del evento (aparece en la TV y en el celular de los invitados)
const EVENT_TITLE = "Baby Shower de un Pequeño Marinero";
const PARENT_NAMES = "Mamá & Papá"; // cámbialo por los nombres reales

// Preguntas de trivia. "correct" es el índice (0-3) de la respuesta correcta.
const QUESTIONS = [
  {
    text: "¿Cuánto pesa en promedio un bebé recién nacido?",
    options: ["1.5 kg", "3.3 kg", "5 kg", "7 kg"],
    correct: 1
  },
  {
    text: "¿Cuántos huesos tiene un bebé al nacer, aproximadamente?",
    options: ["206", "270", "150", "320"],
    correct: 1
  },
  {
    text: "¿A qué edad suele un bebé decir su primera palabra?",
    options: ["3 meses", "6 meses", "12 meses", "24 meses"],
    correct: 2
  },
  {
    text: "¿Cómo se conocieron los papás del bebé?",
    options: ["En la universidad", "En el trabajo", "Por amigos en común", "En una fiesta"],
    correct: 0 // EDITA: pon la respuesta real
  },
  {
    text: "¿Cuál fue el antojo más raro de mamá durante el embarazo?",
    options: ["Helado con papas", "Mango con sal", "Pizza con piña", "Chocolate con limón"],
    correct: 1 // EDITA: pon la respuesta real
  },
  {
    text: "¿Cuántas semanas dura un embarazo a término?",
    options: ["30 semanas", "36 semanas", "40 semanas", "45 semanas"],
    correct: 2
  },
  {
    text: "¿Qué mes de embarazo tiene mamá al día del baby shower?",
    options: ["5to", "6to", "7mo", "8vo"],
    correct: 2 // EDITA: pon el mes real
  },
  {
    text: "¿Cuál creen que fue el primer regalo que compraron los papás?",
    options: ["Ropita", "Un peluche", "La cuna", "Pañales"],
    correct: 0 // EDITA: pon la respuesta real
  }
];

// Retos para la ruleta (se muestran en la TV, el anfitrión elige a quién le toca)
const RETOS = [
  "Canta una canción de cuna completa",
  "Imita el llanto de un bebé recién nacido",
  "Cuenta tu antojo más raro (si has estado embarazada) o el de alguien cercano",
  "Cambia un pañal con los ojos vendados",
  "Baila como si arrullaras a un bebé",
  "Adivina cuántos meses tiene mamá con solo mirarla",
  "Dale un consejo de crianza al papá, en verso",
  "Imita cómo camina alguien con 9 meses de embarazo",
  "Cuenta una anécdota de cuando tú eras bebé",
  "Elige a otra persona para que haga tu reto"
];
