/* ==========================================================================
   TAP RUSH — GAME LOGIC
   ========================================================================== */

/**
 * Web Audio API Retro Synthesizer
 * Generates custom sound effects dynamically to keep the game completely self-contained.
 */
class SoundSynth {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  // Energy build-up sound when clicking start
  playStart() {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sawtooth';
    const now = this.ctx.currentTime;
    
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(750, now + 0.45);
    
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    
    osc.start(now);
    osc.stop(now + 0.45);
  }

  // Satisfying arcade coin/ping sound (pitch increases as score goes up)
  playTap(score = 0) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    const now = this.ctx.currentTime;
    
    // Pitch increases with score for an escalating sensation
    const baseFreq = 587.33; // D5 pitch
    const pitchShift = Math.min(score * 12, 500);
    const targetFreq = baseFreq + pitchShift;
    
    osc.frequency.setValueAtTime(targetFreq, now);
    // Double note arpeggio for premium "retro feel"
    osc.frequency.setValueAtTime(targetFreq * 1.25, now + 0.08); 
    
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    
    osc.start(now);
    osc.stop(now + 0.28);
  }

  // Low detuned thud/buzz sound when a target expires
  playMiss() {
    this.init();
    if (!this.ctx) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    
    const now = this.ctx.currentTime;
    
    osc1.frequency.setValueAtTime(110, now);
    osc2.frequency.setValueAtTime(112, now); // Detune for chorus disharmony
    osc1.frequency.linearRampToValueAtTime(50, now + 0.3);
    osc2.frequency.linearRampToValueAtTime(51, now + 0.3);
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    
    osc1.start(now);
    osc2.start(now);
    
    osc1.stop(now + 0.3);
    osc2.stop(now + 0.3);
  }

  // Sad descending pitch sequence
  playGameOver() {
    this.init();
    if (!this.ctx) return;

    const notes = [220.00, 196.00, 174.61, 146.83]; // A3, G3, F3, D3
    const durations = [0.16, 0.16, 0.16, 0.45];
    const now = this.ctx.currentTime;
    let timeOffset = 0;
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + timeOffset);
      
      gain.gain.setValueAtTime(0.12, now + timeOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + durations[i]);
      
      osc.start(now + timeOffset);
      osc.stop(now + timeOffset + durations[i]);
      
      timeOffset += durations[i] - 0.02;
    });
  }

  // Energetic fanfare for a new high score record
  playNewRecord() {
    this.init();
    if (!this.ctx) return;

    const notes = [329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // E4, G4, C5, E5, G5, C6
    const dur = 0.09;
    const now = this.ctx.currentTime;
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * dur);
      
      gain.gain.setValueAtTime(0.1, now + i * dur);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * dur + 0.35);
      
      osc.start(now + i * dur);
      osc.stop(now + i * dur + 0.35);
    });
  }
}

/**
 * Particles Physics Class
 * Rendered on Canvas to ensure smooth 60fps animations.
 */
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 2.5;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.color = color;
    this.radius = Math.random() * 3.5 + 1.5;
    this.alpha = 1;
    this.decay = Math.random() * 0.025 + 0.015;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.08; // Gravity drift
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.restore();
  }
}

// ==========================================================================
// GAME INSTANCE DECLARATIONS
// ==========================================================================

const appContainer = document.getElementById('app-container');
const playArea = document.getElementById('play-area');
const canvas = document.getElementById('effects-canvas');
const ctx = canvas.getContext('2d');

const sounds = new SoundSynth();

// Game State Values
let gameState = 'START'; // 'START' | 'PLAYING' | 'GAMEOVER'
let score = 0;
let highScore = 0;
let lives = 3;
let baseLifetime = 1500; // Target survival time in ms
let targetTimer = null;
let currentTargetEl = null;

// Particle Management
let particles = [];
let particleAnimFrame = null;
let dpr = 1;

// Load high score from LocalStorage
try {
  const storedScore = localStorage.getItem('tap_rush_high_score');
  if (storedScore !== null) {
    highScore = parseInt(storedScore, 10) || 0;
  }
} catch (e) {
  console.warn("localStorage is disabled or unavailable:", e);
}

// HUD Elements
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const gameoverScreen = document.getElementById('gameover-screen');

const startHighScoreVal = document.getElementById('start-high-score');
const hudScoreVal = document.getElementById('hud-score');
const hudHighScoreVal = document.getElementById('hud-high-score');
const livesContainer = document.getElementById('lives-container');

const finalScoreVal = document.getElementById('gameover-score');
const gameOverHighScoreVal = document.getElementById('gameover-high-score');
const newRecordBanner = document.getElementById('new-record-banner');

// Buttons
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');

// Helper formats
const formatScore = (num) => String(num).padStart(3, '0');
const formatHighScore = (num) => String(num).padStart(4, '0');

// Initial setup
function initGameMenu() {
  gameState = 'START';
  startHighScoreVal.textContent = formatHighScore(highScore);
  
  // Show Start screen, hide others
  startScreen.classList.add('active');
  gameScreen.classList.remove('active');
  gameoverScreen.classList.remove('active');
  
  resizeCanvas();
}

// ==========================================================================
// CANVAS & PARTICLE RENDERING
// ==========================================================================

function resizeCanvas() {
  const rect = playArea.getBoundingClientRect();
  dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  ctx.scale(dpr, dpr);
}

window.addEventListener('resize', resizeCanvas);

function startParticleLoop() {
  if (!particleAnimFrame) {
    tickParticles();
  }
}

function tickParticles() {
  ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
  
  particles = particles.filter(p => {
    p.update();
    if (p.alpha > 0) {
      p.draw(ctx);
      return true;
    }
    return false;
  });
  
  if (particles.length > 0) {
    particleAnimFrame = requestAnimationFrame(tickParticles);
  } else {
    particleAnimFrame = null;
  }
}

function triggerExplosion(x, y) {
  const particleColors = ['#00f2fe', '#0088ff', '#ffffff', '#e8f9ff'];
  for (let i = 0; i < 18; i++) {
    const color = particleColors[Math.floor(Math.random() * particleColors.length)];
    particles.push(new Particle(x, y, color));
  }
  startParticleLoop();
}

// Draw floaty +1 score indicator
function triggerFloatingScoreText(x, y) {
  const popup = document.createElement('div');
  popup.className = 'score-popup';
  popup.textContent = '+1';
  popup.style.left = x + 'px';
  popup.style.top = y + 'px';
  
  playArea.appendChild(popup);
  
  // Clean up element after animation finishes
  popup.addEventListener('animationend', () => {
    popup.remove();
  });
}

// Generate SVG Heart elements dynamically
function renderShieldHearts() {
  livesContainer.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    heart.setAttribute('class', 'heart-icon spawn');
    heart.setAttribute('viewBox', '0 0 24 24');
    heart.setAttribute('fill', 'currentColor');
    // Animate hearts index cascade delay
    heart.style.animationDelay = (i * 0.1) + 's';
    heart.innerHTML = `<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>`;
    livesContainer.appendChild(heart);
  }
}

function updateShieldHeartsDisplay() {
  const hearts = livesContainer.querySelectorAll('.heart-icon');
  hearts.forEach((heart, idx) => {
    if (idx >= lives) {
      heart.classList.remove('spawn');
      heart.classList.add('lost');
    }
  });
}

// ==========================================================================
// CORE GAME LOOPS & SPAWNING
// ==========================================================================

function startGame() {
  gameState = 'PLAYING';
  score = 0;
  lives = 3;
  baseLifetime = 1500; // Reset starting speed
  particles = [];
  
  // Transition screens
  startScreen.classList.remove('active');
  gameoverScreen.classList.remove('active');
  gameScreen.classList.add('active');
  
  // Reset HUD labels
  hudScoreVal.textContent = formatScore(score);
  hudHighScoreVal.textContent = formatHighScore(highScore);
  renderShieldHearts();
  
  // Force a canvas resize to fit new layout
  setTimeout(resizeCanvas, 50);
  
  // Spawn the first target after short delay
  setTimeout(spawnNextTarget, 600);
}

function spawnNextTarget() {
  if (gameState !== 'PLAYING') return;

  // Clear previous target and timers
  clearTarget();

  const playRect = playArea.getBoundingClientRect();
  
  // Radius padding to prevent clipping borders (target diameter is 76px + pulsing glow room)
  const padding = 46;
  const minX = padding;
  const maxX = playRect.width - padding;
  const minY = padding;
  const maxY = playRect.height - padding;

  // Compute safe coordinates
  const randomX = Math.random() * (maxX - minX) + minX;
  const randomY = Math.random() * (maxY - minY) + minY;

  // Create target node element
  const target = document.createElement('div');
  target.className = 'target';
  target.style.left = randomX + 'px';
  target.style.top = randomY + 'px';

  const ring = document.createElement('div');
  ring.className = 'target-ring';
  
  // Calculate current target lifetime based on score (ramp up difficulty)
  // Drops 55ms for every 3 scores, caps at 450ms.
  const currentLifetime = Math.max(450, baseLifetime - Math.floor(score / 3) * 55);
  
  // Inject custom speed to match animation duration
  ring.style.animation = `ring-shrink ${currentLifetime}ms linear forwards`;

  const core = document.createElement('div');
  core.className = 'target-core';

  target.appendChild(ring);
  target.appendChild(core);
  playArea.appendChild(target);
  
  currentTargetEl = target;

  // Pointerdown event resolves 300ms faster than 'click' on mobile
  target.addEventListener('pointerdown', handleTargetTap);

  // Set timeout for target survival
  targetTimer = setTimeout(() => {
    handleTargetMiss();
  }, currentLifetime);
}

function clearTarget() {
  if (targetTimer) {
    clearTimeout(targetTimer);
    targetTimer = null;
  }
  if (currentTargetEl) {
    currentTargetEl.removeEventListener('pointerdown', handleTargetTap);
    currentTargetEl.remove();
    currentTargetEl = null;
  }
}

// Successful tap logic
function handleTargetTap(e) {
  e.preventDefault(); // Stop mobile zooming/scrolling
  
  if (gameState !== 'PLAYING') return;

  const target = e.currentTarget;
  // Prevent double tap events on same target
  target.style.pointerEvents = 'none';

  // Extract relative click coordinate inside play-area for visual effects
  const playRect = playArea.getBoundingClientRect();
  const tapX = e.clientX - playRect.left;
  const tapY = e.clientY - playRect.top;

  // Clear timers immediately
  if (targetTimer) {
    clearTimeout(targetTimer);
    targetTimer = null;
  }

  score++;
  hudScoreVal.textContent = formatScore(score);
  
  // Play scaling audio effect
  sounds.playTap(score);
  
  // Fire visual feedback details
  triggerExplosion(tapX, tapY);
  triggerFloatingScoreText(tapX, tapY);

  // Animate target collapse before removal
  target.style.transition = 'transform 0.15s cubic-bezier(0.6, -0.28, 0.735, 0.045), opacity 0.15s';
  target.style.transform = 'translate(-50%, -50%) scale(0)';
  target.style.opacity = '0';
  
  setTimeout(() => {
    if (target === currentTargetEl) {
      target.remove();
      currentTargetEl = null;
    }
  }, 150);

  // Dynamic pause delay before next target spawns (diminishes slightly as game speeds up)
  const spawnDelay = Math.max(180, 400 - Math.min(score * 8, 200));
  setTimeout(spawnNextTarget, spawnDelay);
}

// Expiration target miss logic
function handleTargetMiss() {
  if (gameState !== 'PLAYING') return;

  // Life lost
  lives--;
  updateShieldHeartsDisplay();
  
  // Audio feedback
  sounds.playMiss();

  // Screen shake and border-damage flash styling
  appContainer.classList.add('shake');
  playArea.classList.add('flash-damage');

  // Clean shake classes
  setTimeout(() => {
    appContainer.classList.remove('shake');
  }, 350);

  setTimeout(() => {
    playArea.classList.remove('flash-damage');
  }, 400);

  // Check Game Over criteria
  if (lives <= 0) {
    endGame();
  } else {
    // Delay slightly to recover from shake, then respawn
    clearTarget();
    setTimeout(spawnNextTarget, 650);
  }
}

// Game Over Transition
function endGame() {
  gameState = 'GAMEOVER';
  clearTarget();

  let isNewRecord = false;
  if (score > highScore) {
    highScore = score;
    isNewRecord = true;
    try {
      localStorage.setItem('tap_rush_high_score', highScore);
    } catch (e) {
      console.warn("Failed to write to localStorage:", e);
    }
  }

  // Update Game Over display numbers
  finalScoreVal.textContent = formatScore(score);
  gameOverHighScoreVal.textContent = formatHighScore(highScore);

  if (isNewRecord) {
    newRecordBanner.classList.remove('hidden');
    // Play majestic high score loop
    setTimeout(() => sounds.playNewRecord(), 250);
  } else {
    newRecordBanner.classList.add('hidden');
    // Play classic sad buzzer tune
    setTimeout(() => sounds.playGameOver(), 250);
  }

  // Slide screens
  gameScreen.classList.remove('active');
  gameoverScreen.classList.add('active');
}

// ==========================================================================
// BUTTON EVENT INITIALIZATIONS
// ==========================================================================

function addBtnFeedback(btn, callback) {
  btn.addEventListener('pointerdown', (e) => {
    // Audio synthesis context trigger is blocked on browsers unless triggered on interaction
    sounds.init();
  });
  
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    callback();
  });
}

addBtnFeedback(btnStart, () => {
  sounds.playStart();
  startGame();
});

addBtnFeedback(btnRestart, () => {
  sounds.playStart();
  startGame();
});

// Kick off the game menu loading state
initGameMenu();
