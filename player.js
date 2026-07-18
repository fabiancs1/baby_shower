document.getElementById('eventTitle').textContent = EVENT_TITLE;
updateSoundButtons();

let playerId = localStorage.getItem('bshower_playerId');
let myScore = 0;
let answeredQuestionIndex = -1; // última pregunta de trivia que ya respondí
let currentAvatar = { gender: 'nino', hair: 'corto' };
let surveyCompleted = false; // requisito: no pasar al menú hasta llenar la encuesta
let currentTriviaCategory = null; // categoría de trivia activa ('bebe' | 'futbol')

const ALL_SCREENS = [
  'joinScreen','surveyScreen','menuScreen',
  'questionScreen','answeredScreen','resultScreen','triviaEndScreen',
  'rouletteWaitScreen'
];

function show(id) {
  ALL_SCREENS.forEach(s => {
    const el = document.getElementById(s);
    const isTarget = s === id;
    el.classList.toggle('hidden', !isTarget);
    if (isTarget) {
      el.classList.remove('screen-enter');
      void el.offsetWidth;
      el.classList.add('screen-enter');
    }
  });
}

/* ============================================================
   CONSTRUCTOR DE AVATAR
   ============================================================ */
function setGender(g) {
  currentAvatar.gender = g;
  document.getElementById('genderNino').classList.toggle('selected', g === 'nino');
  document.getElementById('genderNina').classList.toggle('selected', g === 'nina');
  playTapChime();
  renderAvatarBuilder();
}

function setHair(h) {
  currentAvatar.hair = h;
  ['corto','largo','rizado'].forEach(k => {
    document.getElementById('hair' + k[0].toUpperCase() + k.slice(1)).classList.toggle('selected', k === h);
  });
  playTapChime();
  renderAvatarBuilder();
}

function renderAvatarBuilder() {
  document.getElementById('avatarPreview').src = avatarDataURL(currentAvatar, 160);
  ['corto', 'largo', 'rizado'].forEach(h => {
    const key = 'hairThumb' + h[0].toUpperCase() + h.slice(1);
    document.getElementById(key).src = avatarDataURL({ gender: currentAvatar.gender, hair: h }, 88);
  });
}
renderAvatarBuilder();

/* ============================================================
   1. REGISTRO
   ============================================================ */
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
  localStorage.setItem('bshower_avatar', JSON.stringify(currentAvatar));
  ref.set({ name: name, score: 0, avatar: currentAvatar });
  document.getElementById('profileChip').classList.remove('hidden');
  updateProfileChip(name);
  surveyCompleted = false;
  renderSurveyForm();
  show('surveyScreen');
  startListening();
}

/* ============================================================
   2. ENCUESTA DE PREDICCIONES
   ============================================================ */
function renderSurveyForm() {
  const progress = document.getElementById('surveyProgress');
  progress.innerHTML = SURVEY_QUESTIONS.map(() => `<div class="survey-dot"></div>`).join('');

  const fields = document.getElementById('surveyFields');
  fields.innerHTML = SURVEY_QUESTIONS.map(q => `
    <div class="survey-field">
      <label>${q.label}</label>
      <input type="text" id="survey-${q.id}" placeholder="${q.placeholder}">
    </div>`).join('');

  SURVEY_QUESTIONS.forEach((q, i) => {
    document.getElementById(`survey-${q.id}`).addEventListener('input', e => {
      const dots = progress.children;
      dots[i].classList.toggle('done', e.target.value.trim().length > 0);
    });
  });
}

function submitSurvey() {
  const data = {};
  SURVEY_QUESTIONS.forEach(q => {
    const val = document.getElementById(`survey-${q.id}`).value.trim();
    if (val) data[q.id] = val;
  });
  db.ref('predictions/' + playerId).set(data);
  surveyCompleted = true;
  playSuccessChime();
  burstConfetti(1000, 30);
  // Ahora sí, mostrar el estado real del juego (puede que el anfitrión ya haya
  // activado un juego mientras el invitado llenaba la encuesta).
  db.ref('game').once('value').then(snap => renderState(snap.val() || { screen: 'menu' }));
}

/* ============================================================
   3. MENÚ DE JUEGOS
   ============================================================ */
function renderGamesMenu(liveGameId) {
  const list = document.getElementById('gamesList');
  list.innerHTML = GAMES.map(g => `
    <div class="game-card ${g.id === liveGameId ? 'live' : ''}">
      <div class="icon">${g.icon}</div>
      <div>
        <div class="name">${g.name}${g.id === liveGameId ? ' — ¡en vivo! 🔴' : ''}</div>
        <div class="desc">${g.description}</div>
      </div>
    </div>`).join('');
}

/* ============================================================
   PERFIL: avatar, cambiar nombre, salir
   ============================================================ */
function getStoredAvatar() {
  try { return JSON.parse(localStorage.getItem('bshower_avatar')) || currentAvatar; }
  catch (e) { return currentAvatar; }
}

function updateProfileChip(name) {
  const chip = document.getElementById('profileChip');
  const av = getStoredAvatar();
  chip.innerHTML = avatarImgTag(av, 26) + ' ' + name;
}

function openProfileModal() {
  const name = localStorage.getItem('bshower_playerName') || '';
  const av = getStoredAvatar();
  document.getElementById('modalAvatarImg').src = avatarDataURL(av, 140);
  document.getElementById('modalAvatarName').textContent = name;
  document.getElementById('renameInput').value = '';
  document.getElementById('profileModal').classList.remove('hidden');
}
function closeProfileModal() {
  document.getElementById('profileModal').classList.add('hidden');
}
function confirmRename() {
  const newName = document.getElementById('renameInput').value.trim();
  if (!newName) return;
  db.ref('players/' + playerId + '/name').set(newName);
  playTapChime();
  closeProfileModal();
}
function leaveGame() {
  if (!confirm('¿Seguro que quieres salir del juego?')) return;
  db.ref('players/' + playerId).remove();
  db.ref('players/' + playerId).off();
  db.ref('game').off();
  localStorage.removeItem('bshower_playerId');
  localStorage.removeItem('bshower_playerName');
  localStorage.removeItem('bshower_avatar');
  playerId = null;
  answeredQuestionIndex = -1;
  document.getElementById('nameInput').value = '';
  document.getElementById('profileChip').classList.add('hidden');
  closeProfileModal();
  show('joinScreen');
}

/* ============================================================
   ESCUCHA GENERAL DEL ESTADO DEL JUEGO
   ============================================================ */
function startListening() {
  db.ref('players/' + playerId + '/score').on('value', snap => {
    myScore = snap.val() || 0;
    const a = document.getElementById('myScore');
    const b = document.getElementById('finalScore');
    if (a) a.textContent = myScore;
    if (b) b.textContent = myScore;
  });

  db.ref('players/' + playerId + '/name').on('value', snap => {
    const n = snap.val();
    if (n) {
      localStorage.setItem('bshower_playerName', n);
      updateProfileChip(n);
    }
  });

  db.ref('game').on('value', snap => {
    const g = snap.val() || { screen: 'menu' };
    renderState(g);
  });
}

function renderState(g) {
  // Requisito: mientras no se haya enviado la encuesta de predicciones,
  // el invitado se queda en esa pantalla sin importar qué esté pasando
  // en el juego (así no hace falta refrescar ni hay parpadeos al menú).
  if (!surveyCompleted) {
    if (document.getElementById('surveyScreen').classList.contains('hidden')) {
      show('surveyScreen');
    }
    return;
  }

  const screen = g.screen || 'menu';

  if (screen === 'menu') {
    renderGamesMenu(null);
    show('menuScreen');
  } else if (screen === 'trivia') {
    currentTriviaCategory = g.category || 'bebe';
    renderGamesMenu('trivia-' + currentTriviaCategory);
    if (g.state === 'question') {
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
      show('triviaEndScreen');
    } else {
      show('menuScreen');
    }
  } else if (screen === 'roulette') {
    renderGamesMenu('roulette');
    show('rouletteWaitScreen');
  }
}

/* ============================================================
   TRIVIA
   ============================================================ */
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
  const questions = TRIVIA_CATEGORIES[currentTriviaCategory].questions;
  const q = questions[qi];
  document.getElementById('qCounter').textContent = `PREGUNTA ${qi + 1} DE ${questions.length}`;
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

  const questions = TRIVIA_CATEGORIES[currentTriviaCategory].questions;
  const q = questions[qi];
  const isCorrect = optionIndex === q.correct;
  db.ref(`answers/${currentTriviaCategory}_${qi}/${playerId}`).set({
    name: localStorage.getItem('bshower_playerName') || 'Invitado',
    optionIndex: optionIndex,
    correct: isCorrect
  });
  show('answeredScreen');
}

function renderResult(qi) {
  const questions = TRIVIA_CATEGORIES[currentTriviaCategory].questions;
  const q = questions[qi];
  db.ref(`answers/${currentTriviaCategory}_${qi}/${playerId}`).once('value', snap => {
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

/* ============================================================
   RECONEXIÓN AUTOMÁTICA
   ============================================================ */
if (playerId) {
  db.ref('players/' + playerId).once('value', snap => {
    if (snap.exists()) {
      const p = snap.val();
      if (p.avatar) localStorage.setItem('bshower_avatar', JSON.stringify(p.avatar));
      document.getElementById('profileChip').classList.remove('hidden');
      updateProfileChip(p.name);
      db.ref('predictions/' + playerId).once('value', predSnap => {
        surveyCompleted = predSnap.exists();
        if (!surveyCompleted) {
          renderSurveyForm();
          show('surveyScreen');
        }
        startListening();
      });
    } else {
      localStorage.removeItem('bshower_playerId');
      show('joinScreen');
    }
  });
} else {
  show('joinScreen');
}
