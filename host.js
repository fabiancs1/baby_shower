document.getElementById('eventTitle').textContent = EVENT_TITLE;
document.getElementById('linkText').textContent = location.href.replace('host.html', 'index.html');

function showTab(tab) {
  document.getElementById('tab-trivia').classList.toggle('hidden', tab !== 'trivia');
  document.getElementById('tab-ruleta').classList.toggle('hidden', tab !== 'ruleta');
}

// --- Contador de jugadores conectados ---
db.ref('players').on('value', snap => {
  const count = snap.exists() ? Object.keys(snap.val()).length : 0;
  document.getElementById('playerCount').textContent = count;
});

// --- Control del estado del juego ---
function startTrivia() {
  db.ref('game').set({ state: 'question', currentQuestion: 0 });
  document.getElementById('lobbyCard').classList.add('hidden');
  document.getElementById('endCard').classList.add('hidden');
  document.getElementById('questionCard').classList.remove('hidden');
  watchCurrentQuestion(0);
}

function watchCurrentQuestion(qi) {
  const q = QUESTIONS[qi];
  document.getElementById('qCounter').textContent = `PREGUNTA ${qi + 1} DE ${QUESTIONS.length}`;
  document.getElementById('qText').textContent = q.text;
  document.getElementById('revealBtn').classList.remove('hidden');
  document.getElementById('nextBtn').classList.add('hidden');

  const barsList = document.getElementById('barsList');
  barsList.innerHTML = '';
  q.options.forEach((opt, i) => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <div class="bar-label">${opt}</div>
      <div class="bar-track"><div class="bar-fill" id="bar-${i}" style="width:0%"></div></div>`;
    barsList.appendChild(row);
  });

  db.ref(`answers/${qi}`).off();
  db.ref(`answers/${qi}`).on('value', snap => {
    const answers = snap.val() || {};
    const total = Object.keys(answers).length || 1;
    const counts = q.options.map(() => 0);
    Object.values(answers).forEach(a => { counts[a.optionIndex] = (counts[a.optionIndex] || 0) + 1; });
    counts.forEach((c, i) => {
      const pct = Math.round((c / total) * 100);
      const bar = document.getElementById(`bar-${i}`);
      if (bar) bar.style.width = pct + '%';
    });
  });
}

function revealAnswer() {
  const qi = currentIndex();
  const q = QUESTIONS[qi];
  document.getElementById(`bar-${q.correct}`).classList.add('correct');

  db.ref('game').update({ state: 'reveal' });

  // Otorgar puntos una sola vez por pregunta
  db.ref(`answers/${qi}`).once('value', snap => {
    const answers = snap.val() || {};
    Object.entries(answers).forEach(([pid, a]) => {
      if (a.correct) {
        db.ref(`players/${pid}/score`).transaction(cur => (cur || 0) + 100);
      }
    });
  });

  document.getElementById('revealBtn').classList.add('hidden');
  document.getElementById('nextBtn').classList.remove('hidden');
}

function nextQuestion() {
  const qi = currentIndex() + 1;
  if (qi >= QUESTIONS.length) {
    endTrivia();
    return;
  }
  db.ref('game').set({ state: 'question', currentQuestion: qi });
  watchCurrentQuestion(qi);
}

function currentIndex() {
  return parseInt(document.getElementById('qCounter').textContent.match(/\d+/)[0], 10) - 1;
}

function endTrivia() {
  db.ref('game').update({ state: 'end' });
  document.getElementById('questionCard').classList.add('hidden');
  document.getElementById('endCard').classList.remove('hidden');
  db.ref('players').once('value', snap => {
    const players = snap.val() || {};
    const sorted = Object.values(players).sort((a, b) => (b.score || 0) - (a.score || 0));
    const board = document.getElementById('leaderboard');
    board.innerHTML = sorted.map((p, i) => `
      <div class="score-row">
        <span><span class="rank">#${i + 1}</span>${p.name}</span>
        <span class="points">${p.score || 0}</span>
      </div>`).join('');
  });
}

function resetGame() {
  if (!confirm('Esto borra jugadores y puntajes. ¿Seguro?')) return;
  db.ref('game').set({ state: 'lobby' });
  db.ref('players').remove();
  db.ref('answers').remove();
  document.getElementById('endCard').classList.add('hidden');
  document.getElementById('lobbyCard').classList.remove('hidden');
}

// --- Ruleta de retos ---
function spinRoulette() {
  const emoji = document.getElementById('wheelEmoji');
  const text = document.getElementById('retoText');
  emoji.style.transition = 'transform 1.2s cubic-bezier(0.2,0.8,0.2,1)';
  emoji.style.transform = `rotate(${1080 + Math.random() * 360}deg)`;
  text.textContent = 'Girando...';
  setTimeout(() => {
    const reto = RETOS[Math.floor(Math.random() * RETOS.length)];
    text.textContent = reto;
  }, 1200);
}
