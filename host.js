document.getElementById('eventTitle').textContent = EVENT_TITLE;
const joinLink = location.href.replace('host.html', 'index.html');
document.getElementById('linkText').textContent = joinLink;
document.getElementById('qrImg').src = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=' + encodeURIComponent(joinLink);
updateSoundButtons();

function copyJoinLink() {
  navigator.clipboard.writeText(joinLink).then(() => {
    const btn = event.target;
    const original = btn.textContent;
    btn.textContent = '¡Copiado! ✓';
    setTimeout(() => { btn.textContent = original; }, 1600);
  }).catch(() => alert('No se pudo copiar. Copia el link manualmente: ' + joinLink));
  playTapChime();
}

function showTab(tab) {
  document.getElementById('tab-trivia').classList.toggle('hidden', tab !== 'trivia');
  document.getElementById('tab-ruleta').classList.toggle('hidden', tab !== 'ruleta');
}

// --- Lista de jugadores conectados (lobby) ---
db.ref('players').on('value', snap => {
  const players = snap.val() || {};
  const entries = Object.entries(players);
  document.getElementById('playerCount').textContent = entries.length;
  const list = document.getElementById('playerList');
  if (!list) return;
  list.innerHTML = entries.length
    ? entries.map(([id, p]) => `
        <div class="score-row">
          <span>${avatarForName(p.name)} ${p.name}</span>
          <button class="btn btn-outline" style="padding:4px 12px;font-size:0.78rem;box-shadow:none;" onclick="removePlayer('${id}')">Quitar</button>
        </div>`).join('')
    : '<p class="muted center">Esperando invitados…</p>';
});

function removePlayer(id) {
  if (!confirm('¿Quitar a este invitado del juego?')) return;
  db.ref('players/' + id).remove();
}

// --- Control del estado del juego ---
function startTrivia() {
  db.ref('game').set({ state: 'question', currentQuestion: 0, questionStartTime: Date.now() });
  document.getElementById('lobbyCard').classList.add('hidden');
  document.getElementById('endCard').classList.add('hidden');
  document.getElementById('questionCard').classList.remove('hidden');
  watchCurrentQuestion(0);
}

let questionTimerInterval = null;
let questionTimeout = null;

function watchCurrentQuestion(qi) {
  const q = QUESTIONS[qi];
  const qCard = document.getElementById('questionCard');
  qCard.classList.remove('screen-enter');
  void qCard.offsetWidth; // reinicia la animación
  qCard.classList.add('screen-enter');
  document.getElementById('qCounter').textContent = `PREGUNTA ${qi + 1} DE ${QUESTIONS.length}`;
  document.getElementById('qText').textContent = q.text;
  document.getElementById('revealBtn').classList.remove('hidden');
  document.getElementById('nextBtn').classList.add('hidden');

  startQuestionTimer();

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

function startQuestionTimer() {
  clearQuestionTimer();
  const fill = document.getElementById('qtimerFill');
  fill.style.transition = 'none';
  fill.style.width = '100%';
  void fill.offsetWidth;
  fill.style.transition = `width ${QUESTION_SECONDS}s linear`;
  fill.style.width = '0%';

  questionTimeout = setTimeout(() => {
    if (!document.getElementById('revealBtn').classList.contains('hidden')) {
      revealAnswer();
    }
  }, QUESTION_SECONDS * 1000);
}

function clearQuestionTimer() {
  if (questionTimeout) { clearTimeout(questionTimeout); questionTimeout = null; }
  if (questionTimerInterval) { clearInterval(questionTimerInterval); questionTimerInterval = null; }
}

function revealAnswer() {
  clearQuestionTimer();
  const qi = currentIndex();
  const q = QUESTIONS[qi];
  document.getElementById(`bar-${q.correct}`).classList.add('correct');
  playSuccessChime();
  burstConfetti(1200, 30);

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
  db.ref('game').set({ state: 'question', currentQuestion: qi, questionStartTime: Date.now() });
  watchCurrentQuestion(qi);
}

function currentIndex() {
  return parseInt(document.getElementById('qCounter').textContent.match(/\d+/)[0], 10) - 1;
}

function endTrivia() {
  clearQuestionTimer();
  db.ref('game').update({ state: 'end' });
  document.getElementById('questionCard').classList.add('hidden');
  const endCard = document.getElementById('endCard');
  endCard.classList.remove('hidden');
  endCard.classList.add('screen-enter');
  db.ref('players').once('value', snap => {
    const players = snap.val() || {};
    const sorted = Object.values(players).sort((a, b) => (b.score || 0) - (a.score || 0));
    const board = document.getElementById('leaderboard');
    board.innerHTML = sorted.map((p, i) => `
      <div class="score-row">
        <span><span class="rank">#${i + 1}</span>${avatarForName(p.name)} ${p.name}</span>
        <span class="points">${p.score || 0}</span>
      </div>`).join('');
  });
  burstConfetti(2200, 90);
  playFanfare();
}

function confirmEndEarly() {
  if (confirm('¿Terminar la trivia ahora y mostrar el marcador final?')) endTrivia();
}

function newRound() {
  clearQuestionTimer();
  if (!confirm('Esto reinicia los puntajes a 0 pero mantiene a los invitados conectados. ¿Continuar?')) return;
  db.ref('players').once('value', snap => {
    const players = snap.val() || {};
    const updates = {};
    Object.keys(players).forEach(id => { updates[id + '/score'] = 0; });
    db.ref('players').update(updates);
  });
  db.ref('answers').remove();
  db.ref('game').set({ state: 'lobby' });
  document.getElementById('endCard').classList.add('hidden');
  document.getElementById('lobbyCard').classList.remove('hidden');
}

function resetAll() {
  if (!confirm('Esto borra a todos los invitados y sus puntajes. ¿Seguro?')) return;
  db.ref('game').set({ state: 'lobby' });
  db.ref('players').remove();
  db.ref('answers').remove();
  document.getElementById('endCard').classList.add('hidden');
  document.getElementById('lobbyCard').classList.remove('hidden');
}

// --- Ruleta de retos: rueda SVG real con segmentos ---
const WHEEL_COLORS = ['#16324F', '#6FA8D6', '#E8A33D', '#4CAF7D', '#D96C6C'];
let wheelRotation = 0;
let wheelSpinning = false;

function buildWheel() {
  const svg = document.getElementById('wheelSvg');
  const n = RETOS.length;
  const segAngle = 360 / n;
  const toXY = (deg, r) => {
    const rad = (deg - 90) * Math.PI / 180;
    return [100 + r * Math.cos(rad), 100 + r * Math.sin(rad)];
  };
  let svgContent = '';
  RETOS.forEach((reto, i) => {
    const start = i * segAngle;
    const end = start + segAngle;
    const [x1, y1] = toXY(start, 100);
    const [x2, y2] = toXY(end, 100);
    const largeArc = segAngle > 180 ? 1 : 0;
    const color = WHEEL_COLORS[i % WHEEL_COLORS.length];
    svgContent += `<path d="M100,100 L${x1.toFixed(2)},${y1.toFixed(2)} A100,100 0 ${largeArc},1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${color}" stroke="#F7F3E8" stroke-width="1.5"/>`;

    const labelAngle = start + segAngle / 2;
    const [lx, ly] = toXY(labelAngle, 68);
    const shortLabel = reto.split(' ').slice(0, 3).join(' ') + (reto.split(' ').length > 3 ? '…' : '');
    svgContent += `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" fill="#F7F3E8" font-size="7" font-family="Nunito, sans-serif" font-weight="700" text-anchor="middle" transform="rotate(${labelAngle},${lx.toFixed(2)},${ly.toFixed(2)})">${shortLabel}</text>`;
  });
  svg.innerHTML = svgContent;
}
buildWheel();

function spinRoulette() {
  if (wheelSpinning) return;
  wheelSpinning = true;
  const svg = document.getElementById('wheelSvg');
  const text = document.getElementById('retoText');
  const btn = document.getElementById('spinBtn');
  btn.disabled = true;
  btn.classList.remove('pulse');
  text.textContent = 'Girando...';
  playTapChime();

  const n = RETOS.length;
  const segAngle = 360 / n;
  const chosenIndex = Math.floor(Math.random() * n);
  const centerAngle = chosenIndex * segAngle + segAngle / 2;
  const targetMod = (360 - centerAngle + 360) % 360;

  const base = Math.floor(wheelRotation / 360) * 360;
  let newRotation = base + 360 * 5 + targetMod;
  if (newRotation <= wheelRotation) newRotation += 360;
  wheelRotation = newRotation;
  svg.style.transform = `rotate(${wheelRotation}deg)`;

  setTimeout(() => {
    text.textContent = RETOS[chosenIndex];
    btn.disabled = false;
    btn.classList.add('pulse');
    wheelSpinning = false;
    burstConfetti(1400, 40);
    playSuccessChime();
  }, 3300);
}
