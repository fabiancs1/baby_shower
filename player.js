document.getElementById('eventTitle').textContent = EVENT_TITLE;
updateSoundButtons();

let playerId = localStorage.getItem('bshower_playerId');
let myScore = 0;
let answeredQuestionIndex = -1; // última pregunta que ya respondí

function show(id) {
  ['joinScreen','waitScreen','questionScreen','answeredScreen','resultScreen','endScreen']
    .forEach(s => {
      const el = document.getElementById(s);
      const isTarget = s === id;
      el.classList.toggle('hidden', !isTarget);
      if (isTarget) {
        el.classList.remove('screen-enter');
        void el.offsetWidth; // reinicia la animación
        el.classList.add('screen-enter');
      }
    });
}

function joinGame() {
  const name = document.getElementById('nameInput').value.trim();
  playTapChime();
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

  // Escucha mi nombre (por si lo cambio)
  db.ref('players/' + playerId + '/name').on('value', snap => {
    const n = snap.val();
    if (n) {
      localStorage.setItem('bshower_playerName', n);
      const el = document.getElementById('myAvatarName');
      if (el) el.textContent = avatarForName(n) + ' ' + n;
    }
  });

  // Escucha el estado del juego
  db.ref('game').on('value', snap => {
    const g = snap.val() || { state: 'lobby' };
    renderState(g);
  });
}

function openRename() {
  const box = document.getElementById('renameBox');
  box.classList.toggle('hidden');
  document.getElementById('renameInput').value = localStorage.getItem('bshower_playerName') || '';
}

function confirmRename() {
  const newName = document.getElementById('renameInput').value.trim();
  if (!newName) return;
  db.ref('players/' + playerId + '/name').set(newName);
  document.getElementById('renameBox').classList.add('hidden');
  playTapChime();
}

function leaveGame() {
  if (!confirm('¿Seguro que quieres salir del juego?')) return;
  db.ref('players/' + playerId).remove();
  db.ref('players/' + playerId + '/score').off();
  db.ref('players/' + playerId + '/name').off();
  db.ref('game').off();
  localStorage.removeItem('bshower_playerId');
  localStorage.removeItem('bshower_playerName');
  playerId = null;
  answeredQuestionIndex = -1;
  document.getElementById('nameInput').value = '';
  show('joinScreen');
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
      startPlayerTimer(g.questionStartTime);
    }
  } else if (g.state === 'reveal') {
    renderResult(g.currentQuestion);
    show('resultScreen');
  } else if (g.state === 'end') {
    if (answeredQuestionIndex !== 'ended') {
      answeredQuestionIndex = 'ended';
      burstConfetti(1800, 55);
      playFanfare();
    }
    show('endScreen');
  }
}

function startPlayerTimer(startTime) {
  const fill = document.getElementById('qtimerFill');
  if (!fill || !startTime) return;
  const elapsed = (Date.now() - startTime) / 1000;
  const remaining = Math.max(QUESTION_SECONDS - elapsed, 0.3);
  fill.style.transition = 'none';
  fill.style.width = Math.max((remaining / QUESTION_SECONDS) * 100, 0) + '%';
  void fill.offsetWidth;
  fill.style.transition = `width ${remaining}s linear`;
  fill.style.width = '0%';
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
  playTapChime();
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
      burstConfetti(1400, 45);
      playSuccessChime();
    } else if (a) {
      title.textContent = 'Casi... 🌊';
      sub.textContent = `La respuesta era: ${q.options[q.correct]}`;
      playWrongChime();
    } else {
      title.textContent = 'No respondiste a tiempo';
      sub.textContent = `La respuesta era: ${q.options[q.correct]}`;
      playWrongChime();
    }
  });

  db.ref('players').once('value', snap => {
    const players = snap.val() || {};
    const sorted = Object.entries(players).sort((a, b) => (b[1].score || 0) - (a[1].score || 0));
    const myRank = sorted.findIndex(([id]) => id === playerId) + 1;
    const rankLine = document.getElementById('rankLine');
    if (rankLine && myRank > 0) {
      rankLine.textContent = `Vas en el puesto #${myRank} de ${sorted.length}`;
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
