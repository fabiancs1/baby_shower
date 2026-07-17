document.getElementById('eventTitle').textContent = EVENT_TITLE;

let playerId = localStorage.getItem('bshower_playerId');
let myScore = 0;
let answeredQuestionIndex = -1; // última pregunta que ya respondí

function show(id) {
  ['joinScreen','waitScreen','questionScreen','answeredScreen','resultScreen','endScreen']
    .forEach(s => document.getElementById(s).classList.toggle('hidden', s !== id));
}

function joinGame() {
  const name = document.getElementById('nameInput').value.trim();
  if (!name) {
    document.getElementById('joinError').textContent = 'Escribe tu nombre primero.';
    return;
  }
  const ref = db.ref('players').push();
  playerId = ref.key;
  localStorage.setItem('bshower_playerId', playerId);
  localStorage.setItem('bshower_playerName', name);
  ref.set({ name: name, score: 0 });
  startListening();
}

function startListening() {
  // Escucha mi propio puntaje
  db.ref('players/' + playerId + '/score').on('value', snap => {
    myScore = snap.val() || 0;
    const a = document.getElementById('myScore');
    const b = document.getElementById('finalScore');
    if (a) a.textContent = myScore;
    if (b) b.textContent = myScore;
  });

  // Escucha el estado del juego
  db.ref('game').on('value', snap => {
    const g = snap.val() || { state: 'lobby' };
    renderState(g);
  });
}

function renderState(g) {
  if (g.state === 'lobby' || g.state == null) {
    show('waitScreen');
  } else if (g.state === 'question') {
    const qi = g.currentQuestion;
    if (qi === answeredQuestionIndex) {
      show('answeredScreen');
    } else {
      renderQuestion(qi);
      show('questionScreen');
    }
  } else if (g.state === 'reveal') {
    renderResult(g.currentQuestion);
    show('resultScreen');
  } else if (g.state === 'end') {
    show('endScreen');
  }
}

function renderQuestion(qi) {
  const q = QUESTIONS[qi];
  document.getElementById('qCounter').textContent = `PREGUNTA ${qi + 1} DE ${QUESTIONS.length}`;
  document.getElementById('qText').textContent = q.text;
  const list = document.getElementById('optionsList');
  list.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.textContent = opt;
    btn.onclick = () => answer(qi, i, btn);
    list.appendChild(btn);
  });
}

function answer(qi, optionIndex, btnEl) {
  if (answeredQuestionIndex === qi) return;
  answeredQuestionIndex = qi;
  document.querySelectorAll('#optionsList .option').forEach(b => b.disabled = true);
  btnEl.classList.add('selected');

  const q = QUESTIONS[qi];
  const isCorrect = optionIndex === q.correct;
  db.ref(`answers/${qi}/${playerId}`).set({
    name: localStorage.getItem('bshower_playerName') || 'Invitado',
    optionIndex: optionIndex,
    correct: isCorrect
  });
  show('answeredScreen');
}

function renderResult(qi) {
  const q = QUESTIONS[qi];
  db.ref(`answers/${qi}/${playerId}`).once('value', snap => {
    const a = snap.val();
    const title = document.getElementById('resultTitle');
    const sub = document.getElementById('resultSub');
    if (a && a.correct) {
      title.textContent = '¡Correcto! 🎉';
      sub.textContent = '+100 puntos';
    } else if (a) {
      title.textContent = 'Casi... 🌊';
      sub.textContent = `La respuesta era: ${q.options[q.correct]}`;
    } else {
      title.textContent = 'No respondiste a tiempo';
      sub.textContent = `La respuesta era: ${q.options[q.correct]}`;
    }
  });
}

// Reconectar automáticamente si ya se había unido antes
if (playerId) {
  db.ref('players/' + playerId).once('value', snap => {
    if (snap.exists()) {
      startListening();
    } else {
      localStorage.removeItem('bshower_playerId');
    }
  });
} else {
  show('joinScreen');
}
