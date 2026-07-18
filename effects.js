/* ============================================================
   Efectos compartidos: confeti y sonidos sutiles.
   No requiere archivos de audio externos (se generan con Web Audio API).
   ============================================================ */

const CONFETTI_COLORS = ['#E8A33D', '#6FA8D6', '#16324F', '#4CAF7D', '#FFFFFF'];

function burstConfetti(durationMs = 1800, pieceCount = 60) {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9999;';
  document.body.appendChild(container);

  for (let i = 0; i < pieceCount; i++) {
    const p = document.createElement('div');
    const size = 6 + Math.random() * 8;
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 300;
    const duration = 1400 + Math.random() * 900;
    const rotate = Math.random() * 360;
    const drift = (Math.random() - 0.5) * 160;
    const round = Math.random() > 0.5;

    p.style.cssText = `
      position:absolute; top:-20px; left:${left}%;
      width:${size}px; height:${size * (round ? 1 : 1.6)}px;
      background:${color}; opacity:0.95;
      border-radius:${round ? '50%' : '2px'};
      transform: rotate(${rotate}deg);
      animation: confetti-fall ${duration}ms ${delay}ms ease-in forwards;
      --drift: ${drift}px;
    `;
    container.appendChild(p);
  }
  setTimeout(() => container.remove(), durationMs + 1200);
}

// --- Sonidos sutiles generados con Web Audio API ---
let _audioCtx = null;
function _getCtx() {
  if (!_audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) _audioCtx = new AC();
  }
  return _audioCtx;
}

function _tone(freq, startTime, duration, ctx, type = 'sine', gain = 0.12) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, startTime);
  g.gain.linearRampToValueAtTime(gain, startTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

/* --- Control de sonido (silenciar/activar) --- */
let soundEnabled = localStorage.getItem('bshower_sound') !== 'off';
function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem('bshower_sound', soundEnabled ? 'on' : 'off');
  updateSoundButtons();
  if (soundEnabled) playTapChime();
}
function updateSoundButtons() {
  document.querySelectorAll('.sound-toggle-btn').forEach(b => {
    b.textContent = soundEnabled ? '🔊' : '🔇';
  });
}

function playSuccessChime() {
  if (!soundEnabled) return;
  const ctx = _getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99].forEach((f, i) => _tone(f, now + i * 0.09, 0.35, ctx));
}

function playWrongChime() {
  if (!soundEnabled) return;
  const ctx = _getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  _tone(220, now, 0.28, ctx, 'sine', 0.1);
  _tone(196, now + 0.1, 0.32, ctx, 'sine', 0.1);
}

function playTapChime() {
  if (!soundEnabled) return;
  const ctx = _getCtx();
  if (!ctx) return;
  _tone(440, ctx.currentTime, 0.12, ctx, 'sine', 0.08);
}

function playFanfare() {
  if (!soundEnabled) return;
  const ctx = _getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 587.33, 659.25, 783.99, 987.77].forEach((f, i) => _tone(f, now + i * 0.12, 0.5, ctx, 'triangle', 0.1));
}

function playTickSequence(totalMs) {
  if (!soundEnabled) return;
  const ctx = _getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const ticks = 26;
  for (let i = 0; i < ticks; i++) {
    const t = i / (ticks - 1);
    const time = (totalMs / 1000) * Math.pow(t, 1.7);
    _tone(900, now + time, 0.03, ctx, 'square', 0.05);
  }
}

// --- Avatar náutico determinístico según el nombre ---
const AVATARS = ['⚓', '🐠', '🦀', '🐳', '⛵', '🏖️', '🦈', '🐙', '🦞', '🐬', '🌊', '🦭'];
function avatarForName(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATARS[hash % AVATARS.length];
}
