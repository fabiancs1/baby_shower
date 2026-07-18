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

// --- Avatar náutico determinístico según el nombre (respaldo si no hay avatar armado) ---
const AVATARS = ['⚓', '🐠', '🦀', '🐳', '⛵', '🏖️', '🦈', '🐙', '🦞', '🐬', '🌊', '🦭'];
function avatarForName(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATARS[hash % AVATARS.length];
}

/* ============================================================
   AVATAR PIXEL ART — se dibuja en un canvas de baja resolución
   y se escala sin suavizado para lograr el look 8-bit.
   avatar = { gender: 'nino' | 'nina', hair: 'corto' | 'largo' | 'rizado' }
   ============================================================ */
const AVATAR_PALETTE = {
  skin: '#F0C29A',
  skinShade: '#E0A87D',
  hair: '#2B1B12',
  eye: '#16324F',
  mouth: '#B5493C',
  blush: '#F2A6A6',
  outfitNino: '#16324F',
  outfitNinoTrim: '#6FA8D6',
  outfitNina: '#D96C6C',
  outfitNinaTrim: '#F7F3E8',
  bow: '#E8A33D'
};

function drawAvatarToCanvas(canvas, avatar) {
  const W = 24, H = 28;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  const g = avatar && avatar.gender === 'nina' ? 'nina' : 'nino';
  const hair = (avatar && avatar.hair) || 'corto';
  const P = AVATAR_PALETTE;

  const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };

  // Cuello y hombros (outfit)
  const outfitColor = g === 'nina' ? P.outfitNina : P.outfitNino;
  const trimColor = g === 'nina' ? P.outfitNinaTrim : P.outfitNinoTrim;
  rect(9, 18, 6, 3, P.skin);
  rect(4, 20, 16, 2, outfitColor);
  rect(2, 21, 20, 7, outfitColor);
  rect(2, 21, 20, 2, trimColor);

  // Cabello (capa trasera, detrás de la cara)
  if (hair === 'corto') {
    rect(5, 5, 14, 7, P.hair);
    rect(5, 12, 2, 4, P.hair);
    rect(17, 12, 2, 4, P.hair);
  } else if (hair === 'largo') {
    rect(5, 5, 14, 7, P.hair);
    rect(4, 12, 3, 14, P.hair);
    rect(17, 12, 3, 14, P.hair);
  } else { // rizado
    rect(3, 3, 18, 5, P.hair);
    rect(2, 6, 20, 6, P.hair);
    rect(3, 11, 4, 4, P.hair);
    rect(17, 11, 4, 4, P.hair);
  }

  // Cara
  rect(6, 8, 12, 11, P.skin);
  rect(6, 17, 12, 2, P.skinShade);

  // Flequillo (encima de la cara, para que se vea como marco)
  if (hair === 'corto') {
    rect(6, 8, 12, 2, P.hair);
  } else if (hair === 'largo') {
    rect(6, 8, 12, 2, P.hair);
  } else {
    rect(5, 8, 14, 2, P.hair);
  }

  // Ojos, sonrojo y boca
  rect(9, 13, 2, 2, P.eye);
  rect(14, 13, 2, 2, P.eye);
  rect(7, 15, 2, 1, P.blush);
  rect(16, 15, 2, 1, P.blush);
  rect(10, 17, 4, 1, P.mouth);

  // Accesorio de la niña: moño
  if (g === 'nina') {
    rect(16, 5, 3, 2, P.bow);
    rect(16, 8, 3, 2, P.bow);
    rect(18, 6, 2, 3, P.bow);
  }
}

function avatarDataURL(avatar, size = 64) {
  const off = document.createElement('canvas');
  drawAvatarToCanvas(off, avatar);
  const scaled = document.createElement('canvas');
  scaled.width = size;
  scaled.height = size * (28 / 24);
  const sctx = scaled.getContext('2d');
  sctx.imageSmoothingEnabled = false;
  sctx.drawImage(off, 0, 0, scaled.width, scaled.height);
  return scaled.toDataURL();
}

function avatarImgTag(avatar, size = 40, extraStyle = '') {
  const src = avatarDataURL(avatar, size * 2);
  return `<img src="${src}" width="${size}" height="${Math.round(size * 28 / 24)}" style="image-rendering:pixelated;vertical-align:middle;${extraStyle}" alt="avatar">`;
}
