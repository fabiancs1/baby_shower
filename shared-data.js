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

/* ============================================================
   EDITA AQUÍ tus preguntas y retos antes del evento.
   No necesitas tocar ningún otro archivo para personalizar el juego.
   ============================================================ */

// Nombre del evento (aparece en la TV y en el celular de los invitados)
const EVENT_TITLE = "Baby Shower de un Pequeño Marinero";
const PARENT_NAMES = "Mamá & Papá"; // cámbialo por los nombres reales

/* ============================================================
   CATEGORÍAS DE TRIVIA
   Cada categoría es un mini-juego de trivia independiente, con su
   propio ícono, nombre y preguntas. El anfitrión elige cuál activar
   desde la TV. Puedes agregar más categorías copiando el formato.
   "correct" es el índice (0-3) de la respuesta correcta.
   ============================================================ */
const TRIVIA_CATEGORIES = {
  bebe: {
    name: 'Trivia del Bebé',
    icon: '🧠',
    description: 'Preguntas sobre bebés y sobre los papás',
    questions: [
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
    ]
  },

  futbol: {
    name: 'Trivia de Fútbol',
    icon: '⚽',
    description: 'Cracks, récords y curiosidades del balón',
    questions: [
      {
        text: "¿Quién tiene más Balones de Oro en la historia?",
        options: ["Lionel Messi", "Cristiano Ronaldo", "Pelé", "Diego Maradona"],
        correct: 0
      },
      {
        text: "¿En qué país nació Lionel Messi?",
        options: ["Argentina", "Brasil", "Uruguay", "España"],
        correct: 0
      },
      {
        text: "¿En qué país nació Cristiano Ronaldo?",
        options: ["España", "Portugal", "Brasil", "Italia"],
        correct: 1
      },
      {
        text: "¿Cuántos jugadores de campo tiene cada equipo dentro de la cancha?",
        options: ["9", "10", "11", "12"],
        correct: 2
      },
      {
        text: "¿Cada cuántos años se juega el Mundial de fútbol?",
        options: ["2 años", "3 años", "4 años", "5 años"],
        correct: 2
      },
      {
        text: "¿Con qué selección ganó Messi su primer Mundial?",
        options: ["Argentina", "Brasil", "Francia", "España"],
        correct: 0
      },
      {
        text: "¿Cuánto dura un partido de fútbol en tiempo reglamentario?",
        options: ["60 minutos", "80 minutos", "90 minutos", "120 minutos"],
        correct: 2
      },
      {
        text: "¿Con qué club europeo se asocia más a Cristiano Ronaldo por su gran época goleadora?",
        options: ["Real Madrid", "Barcelona", "Bayern Múnich", "PSG"],
        correct: 0
      }
    ]
  }
};

// Juegos disponibles en el menú (el anfitrión elige cuál activar desde la TV)
// kind: 'trivia' usa una categoría de TRIVIA_CATEGORIES / kind: 'roulette' es la ruleta de retos
const GAMES = [
  { id: 'trivia-bebe', kind: 'trivia', category: 'bebe', name: TRIVIA_CATEGORIES.bebe.name, icon: TRIVIA_CATEGORIES.bebe.icon, description: TRIVIA_CATEGORIES.bebe.description },
  { id: 'trivia-futbol', kind: 'trivia', category: 'futbol', name: TRIVIA_CATEGORIES.futbol.name, icon: TRIVIA_CATEGORIES.futbol.icon, description: TRIVIA_CATEGORIES.futbol.description },
  { id: 'roulette', kind: 'roulette', name: 'Ruleta de Retos', icon: '🎡', description: 'Retos al azar para los invitados, elegidos por el anfitrión' }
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
