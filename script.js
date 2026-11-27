import { analytics } from './analytics.js';

// ==========================================
// 1. WEB AUDIO SYNTHESIZER (MICRO-FEEDBACK)
// ==========================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  getContext() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  playBubble(pitch = 440) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      // Audio error ignored
    }
  }

  playSwap() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(320, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(480, ctx.currentTime + 0.12);

      osc2.frequency.setValueAtTime(480, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.15);
      osc2.stop(ctx.currentTime + 0.15);
    } catch {
      // Audio error ignored
    }
  }

  playSuccess() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.07);

        gain.gain.setValueAtTime(0.1, ctx.currentTime + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.07 + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.07);
        osc.stop(ctx.currentTime + idx * 0.07 + 0.25);
      });
    } catch {
      // Audio error ignored
    }
  }

  playWarning() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(196, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {
      // Audio error ignored
    }
  }
}

const soundFX = new SoundFX();

// ==========================================
// 2. STANDALONE CANVAS CONFETTI
// ==========================================
function triggerConfetti() {
  try {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.zIndex = '9999';
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);

    const colors = ['#38BDF8', '#818CF8', '#34D399', '#FBBF24', '#F472B6'];
    const particles = Array.from({ length: 65 }, () => ({
      x: width / 2,
      y: height / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.8) * 14,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 10,
    }));

    let animationId;
    const startTime = performance.now();

    function render(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // gravity
        p.rotation += p.vRot;
        p.alpha = Math.max(0, 1 - elapsed / 2200);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      });

      if (elapsed < 2200) {
        animationId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(animationId);
        canvas.remove();
      }
    }

    animationId = requestAnimationFrame(render);
  } catch {
    // Confetti canvas error ignored
  }
}

// ==========================================
// 3. GLOBAL STATE & NAVIGATION
// ==========================================
let currentScreen = 1;
const visitedScreens = new Set([1]);

function navigateTo(screenId) {
  const targetId = Number(screenId);
  if (targetId < 1 || targetId > 6) return;
  if (!analytics.studentId && targetId !== 1) {
    const errorBox = document.getElementById('student-id-error');
    if (errorBox) {
      errorBox.textContent = 'Masukkan kode peserta anonim terlebih dahulu, lalu tekan Mulai Belajar.';
      errorBox.classList.remove('hidden');
    }
    return;
  }

  const previousScreen = currentScreen;
  currentScreen = targetId;
  visitedScreens.add(targetId);
  if (analytics.studentId && targetId !== previousScreen) analytics.setScreen(targetId);
  if (analytics.studentId && targetId === 6 && !quizAttemptLogged) {
    quizAttemptStartedAt = Date.now();
    quizQuestionStartedAt = Date.now();
    analytics.track('quiz_started', { attempt: quizAttempt });
    quizAttemptLogged = true;
  }

  // Update DOM screens
  document.querySelectorAll('.screen-view').forEach((section) => {
    section.classList.remove('active');
  });

  const targetSection = document.getElementById(`screen-${targetId}`);
  if (targetSection) {
    targetSection.classList.add('active');
  }

  // Update Navbar indicators (Desktop and Mobile)
  document.querySelectorAll('.nav-screen-btn').forEach((btn) => {
    const target = Number(btn.getAttribute('data-nav-target'));
    const indicator = btn.querySelector('.nav-active-indicator');
    if (target === targetId) {
      btn.classList.remove('text-slate-400');
      btn.classList.add('text-sky-400', 'font-semibold');
      if (indicator) indicator.classList.remove('hidden');
    } else {
      btn.classList.remove('text-sky-400', 'font-semibold');
      btn.classList.add('text-slate-400');
      if (indicator) indicator.classList.add('hidden');
    }
  });

  // Smooth scroll mobile nav into view if active
  const activeMobileBtn = document.querySelector(`.mobile-nav-bar [data-nav-target="${targetId}"]`);
  if (activeMobileBtn) {
    activeMobileBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  // Update Menu badges
  updateMenuBadges();

  // Screen-specific triggers
  if (targetId === 1) {
    startHeroDemo();
  } else if (heroTimer) {
    clearTimeout(heroTimer);
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateMenuBadges() {
  const completedCount = [3, 4, 5, 6].filter((id) => visitedScreens.has(id)).length;
  const progressPercent = Math.round((completedCount / 4) * 100);

  // Top bar
  const topProgressBar = document.getElementById('top-progress-bar');
  const topProgressText = document.getElementById('top-progress-text');
  if (topProgressBar) topProgressBar.style.width = `${progressPercent}%`;
  if (topProgressText) topProgressText.textContent = `${progressPercent}%`;

  // Menu summary
  const menuLabel = document.getElementById('menu-completed-label');
  const menuCircle = document.getElementById('menu-completed-circle');
  if (menuLabel) menuLabel.textContent = `${completedCount} dari 4 Modul Selesai`;
  if (menuCircle) menuCircle.textContent = `${progressPercent}%`;

  // Badges on cards
  [3, 4, 5, 6].forEach((id) => {
    const badge = document.getElementById(`badge-screen-${id}`);
    if (!badge) return;
    if (visitedScreens.has(id)) {
      badge.className = 'menu-status-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/70 text-emerald-400 shrink-0 whitespace-nowrap ml-1';
      badge.innerHTML = '<span class="inline-flex items-center gap-1">✔ Selesai</span>';
    } else {
      badge.className = 'menu-status-badge text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-800/50 border border-slate-700/40 text-slate-500 shrink-0 whitespace-nowrap ml-1';
      badge.textContent = 'Belum Dimulai';
    }
  });
}

function resetAll() {
  analytics.track('module_reset', { module: 'Seluruh Modul' });
  visitedScreens.clear();
  visitedScreens.add(1);
  navigateTo(1);
  resetSimulation();
  resetPass1Demo();
  resetQuizState();
  soundFX.playBubble(350);
}

// ==========================================
// 4. LAYAR 1: HERO ANIMATED BAR PREVIEW
// ==========================================
let heroArray = [42, 18, 75, 29, 63, 10];
let heroCompare = null;
let heroTimer = null;

function renderHeroBars() {
  const container = document.getElementById('hero-bars-container');
  if (!container) return;

  container.innerHTML = heroArray
    .map((val, idx) => {
      const isComparing = heroCompare && (heroCompare[0] === idx || heroCompare[1] === idx);
      const heightPercent = Math.max(18, Math.min(100, (val / 80) * 100));

      return `
      <div class="flex-1 max-w-[48px] min-w-[28px] h-full flex flex-col items-center justify-end bar-track-col">
        <span class="text-xs font-mono font-bold shrink-0 mb-1 transition-colors duration-200 ${
          isComparing ? 'text-amber-400 scale-110' : 'text-slate-300'
        }">${val}</span>
        <div class="flex-1 w-full flex items-end justify-center min-h-0">
          <div style="height: ${heightPercent}%" class="w-full rounded-t-lg transition-all duration-300 flex items-start justify-center pt-0.5 bar-pill ${
            isComparing
              ? 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-md shadow-amber-500/30 ring-2 ring-amber-300'
              : 'bg-gradient-to-t from-blue-700 to-sky-500'
          }">
            <span class="w-1.5 h-1.5 rounded-full bg-white/50"></span>
          </div>
        </div>
      </div>
    `;
    })
    .join('');
}

function startHeroDemo() {
  if (heroTimer) clearTimeout(heroTimer);
  heroArray = [42, 18, 75, 29, 63, 10];
  heroCompare = null;
  renderHeroBars();

  let i = 0;
  let j = 0;

  function step() {
    const n = heroArray.length;
    if (i < n - 1) {
      if (j < n - i - 1) {
        heroCompare = [j, j + 1];
        const status = document.getElementById('hero-status-text');
        if (status) status.textContent = `Membandingkan [${j}] & [${j + 1}] (${heroArray[j]} vs ${heroArray[j + 1]})`;

        if (heroArray[j] > heroArray[j + 1]) {
          const temp = heroArray[j];
          heroArray[j] = heroArray[j + 1];
          heroArray[j + 1] = temp;
        }
        renderHeroBars();
        j++;
      } else {
        j = 0;
        i++;
      }
      heroTimer = setTimeout(step, 900);
    } else {
      const status = document.getElementById('hero-status-text');
      if (status) status.textContent = 'Semua elemen telah terurut! Mengulang otomatis...';
      heroCompare = null;
      renderHeroBars();
      heroTimer = setTimeout(startHeroDemo, 2500);
    }
  }

  heroTimer = setTimeout(step, 1000);
}

// ==========================================
// 5. LAYAR 4: PASS 1 STEP-BY-STEP DEMO
// ==========================================
const pass1Steps = [
  {
    step: 0,
    array: [5, 2, 8, 1, 9],
    comparing: null,
    sortedIndices: [],
    action: 'initial',
    badge: 'SIAP MULAI',
    explanation: 'Kondisi awal array: [5, 2, 8, 1, 9]. Pass 1 siap membandingkan pasangan pertama.',
    code: '// Inisialisasi: i = 0, array siap diperiksa',
  },
  {
    step: 1,
    array: [5, 2, 8, 1, 9],
    comparing: [0, 1],
    sortedIndices: [],
    action: 'compare',
    badge: 'MEMBANDINGKAN [0] & [1]',
    explanation: 'Bandingkan arr[0] (5) dengan arr[1] (2). Karena 5 > 2, kedua elemen harus DITUKAR (swap).',
    code: 'if (arr[0] > arr[1]) { // 5 > 2 (Benar, lakukan swap)',
  },
  {
    step: 2,
    array: [2, 5, 8, 1, 9],
    comparing: [0, 1],
    sortedIndices: [],
    action: 'swap',
    badge: 'DITUKAR: 5 & 2',
    explanation: 'Pertukaran berhasil! Nilai 5 berpindah ke kanan indeks 1. Array menjadi [2, 5, 8, 1, 9].',
    code: '  swap(arr[0], arr[1]); // Posisi ditukar',
  },
  {
    step: 3,
    array: [2, 5, 8, 1, 9],
    comparing: [1, 2],
    sortedIndices: [],
    action: 'compare',
    badge: 'MEMBANDINGKAN [1] & [2]',
    explanation: 'Bandingkan arr[1] (5) dengan arr[2] (8). Karena 5 <= 8, TIDAK ADA pertukaran.',
    code: 'if (arr[1] > arr[2]) { // 5 > 8 (Salah, tidak ada swap)',
  },
  {
    step: 4,
    array: [2, 5, 8, 1, 9],
    comparing: [2, 3],
    sortedIndices: [],
    action: 'compare',
    badge: 'MEMBANDINGKAN [2] & [3]',
    explanation: 'Bandingkan arr[2] (8) dengan arr[3] (1). Karena 8 > 1, lakukan pertukaran!',
    code: 'if (arr[2] > arr[3]) { // 8 > 1 (Benar, lakukan swap)',
  },
  {
    step: 5,
    array: [2, 5, 1, 8, 9],
    comparing: [2, 3],
    sortedIndices: [],
    action: 'swap',
    badge: 'DITUKAR: 8 & 1',
    explanation: 'Pertukaran selesai! 8 berpindah ke kanan. Array menjadi [2, 5, 1, 8, 9].',
    code: '  swap(arr[2], arr[3]); // 8 mengapung ke kanan',
  },
  {
    step: 6,
    array: [2, 5, 1, 8, 9],
    comparing: [3, 4],
    sortedIndices: [],
    action: 'compare',
    badge: 'MEMBANDINGKAN [3] & [4]',
    explanation: 'Bandingkan arr[3] (8) dengan arr[4] (9). Karena 8 <= 9, tidak ada pertukaran.',
    code: 'if (arr[3] > arr[4]) { // 8 > 9 (Salah, posisi sudah tepat)',
  },
  {
    step: 7,
    array: [2, 5, 1, 8, 9],
    comparing: null,
    sortedIndices: [4],
    action: 'pass_done',
    badge: 'PASS 1 SELESAI',
    explanation: 'Putaran 1 Selesai! Elemen terbesar (9) kini telah mengunci posisinya di ujung akhir indeks [4].',
    code: '// Pass 1 tuntas: arr[4] = 9 terkunci aman di posisi akhir',
  },
];

let demoStepIdx = 0;
let demoIsPlaying = false;
let demoTimer = null;
let demoSpeed = 1200;

function renderDemoBars() {
  const container = document.getElementById('demo-bars-container');
  if (!container) return;

  const step = pass1Steps[demoStepIdx];

  container.innerHTML = step.array
    .map((val, idx) => {
      const isComparing = step.comparing && (step.comparing[0] === idx || step.comparing[1] === idx);
      const isSorted = step.sortedIndices.includes(idx);
      const isSwapped = step.action === 'swap' && isComparing;

      const heightPercent = Math.max(18, Math.min(100, (val / 10) * 100));

      let barColor = 'bg-gradient-to-t from-blue-700 to-sky-500';
      let textColor = 'text-slate-300';
      let borderGlow = '';

      if (isSorted) {
        barColor = 'bg-gradient-to-t from-emerald-600 to-emerald-400';
        textColor = 'text-emerald-300 font-bold';
        borderGlow = 'ring-2 ring-emerald-400 shadow-md shadow-emerald-500/20';
      } else if (isSwapped) {
        barColor = 'bg-gradient-to-t from-rose-600 to-rose-400';
        textColor = 'text-rose-300 font-bold scale-110';
        borderGlow = 'ring-2 ring-rose-400 shadow-md shadow-rose-500/30';
      } else if (isComparing) {
        barColor = 'bg-gradient-to-t from-amber-600 to-amber-400';
        textColor = 'text-amber-300 font-bold scale-110';
        borderGlow = 'ring-2 ring-amber-400 shadow-md shadow-amber-500/30';
      }

      return `
      <div class="flex-1 max-w-[56px] min-w-[32px] h-full flex flex-col items-center justify-end bar-track-col">
        <span class="text-xs font-mono font-bold shrink-0 mb-1 transition-all ${textColor}">${val}</span>
        <div class="flex-1 w-full flex items-end justify-center min-h-0">
          <div style="height: ${heightPercent}%" class="w-full rounded-t-lg transition-all duration-300 flex items-start justify-center pt-1 bar-pill ${barColor} ${borderGlow}">
            <span class="w-2 h-2 rounded-full bg-white/40"></span>
          </div>
        </div>
        <span class="text-[10px] font-mono text-slate-500 mt-1 shrink-0">[${idx}]</span>
      </div>
    `;
    })
    .join('');

  // Update Status UI
  const counter = document.getElementById('demo-step-counter');
  const badge = document.getElementById('demo-action-badge');
  const expText = document.getElementById('demo-explanation-text');
  const codeText = document.getElementById('demo-code-text');

  if (counter) counter.textContent = `Langkah ${demoStepIdx} dari ${pass1Steps.length - 1}`;
  if (badge) {
    badge.textContent = step.badge;
    if (step.action === 'swap') badge.className = 'text-[10px] font-mono px-2.5 py-1 rounded-full border border-rose-700 bg-rose-950/80 text-rose-300';
    else if (step.action === 'pass_done') badge.className = 'text-[10px] font-mono px-2.5 py-1 rounded-full border border-emerald-700 bg-emerald-950/80 text-emerald-300';
    else if (step.action === 'compare') badge.className = 'text-[10px] font-mono px-2.5 py-1 rounded-full border border-amber-700 bg-amber-950/80 text-amber-300';
    else badge.className = 'text-[10px] font-mono px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800 text-slate-300';
  }

  if (expText) expText.textContent = step.explanation;
  if (codeText) codeText.textContent = step.code;
}

function playPass1Demo() {
  demoIsPlaying = true;
  updateDemoPlayButton();

  function tick() {
    if (!demoIsPlaying) return;
    if (demoStepIdx < pass1Steps.length - 1) {
      demoStepIdx++;
      const current = pass1Steps[demoStepIdx];
      if (current.action === 'swap') soundFX.playSwap();
      else if (current.action === 'pass_done') soundFX.playSuccess();
      else soundFX.playBubble(440);
      renderDemoBars();
      demoTimer = setTimeout(tick, demoSpeed);
    } else {
      pausePass1Demo();
    }
  }

  demoTimer = setTimeout(tick, demoSpeed);
}

function pausePass1Demo() {
  demoIsPlaying = false;
  if (demoTimer) clearTimeout(demoTimer);
  updateDemoPlayButton();
}

function resetPass1Demo() {
  pausePass1Demo();
  demoStepIdx = 0;
  soundFX.playBubble(350);
  renderDemoBars();
}

function updateDemoPlayButton() {
  const iconPlay = document.getElementById('demo-play-icon');
  const iconPause = document.getElementById('demo-pause-icon');
  const label = document.getElementById('demo-play-label');

  if (demoIsPlaying) {
    iconPlay?.classList.add('hidden');
    iconPause?.classList.remove('hidden');
    if (label) label.textContent = 'Jeda';
  } else {
    iconPlay?.classList.remove('hidden');
    iconPause?.classList.add('hidden');
    if (label) label.textContent = 'Putar Demo';
  }
}

// ==========================================
// 6. LAYAR 5: SIMULASI INTERAKTIF (SANDBOX)
// ==========================================
let simArray = [5, 2, 8, 1, 9];
let simSelectedIdx = null;
let simComparingIdx = null;
let simSwapCount = 0;
let simStepCount = 0;
let simHintPair = null;

function renderSimBars() {
  const container = document.getElementById('sim-bars-container');
  if (!container) return;

  const isSorted = checkIsSorted(simArray);

  container.innerHTML = simArray
    .map((val, idx) => {
      const isSelected = simSelectedIdx === idx;
      const isComparing = simComparingIdx === idx;
      const isHint = simHintPair && (simHintPair[0] === idx || simHintPair[1] === idx);

      const heightPercent = Math.max(18, Math.min(100, (val / 10) * 100));

      let barClasses = 'bg-gradient-to-t from-blue-700 to-sky-500 hover:brightness-110';
      let borderGlow = '';
      let textClass = 'text-slate-300';

      if (isSorted) {
        barClasses = 'bg-gradient-to-t from-emerald-600 to-emerald-400';
        borderGlow = 'ring-2 ring-emerald-400 shadow-md shadow-emerald-500/20';
        textClass = 'text-emerald-300 font-bold';
      } else if (isSelected) {
        barClasses = 'bg-gradient-to-t from-sky-500 to-cyan-400';
        borderGlow = 'ring-4 ring-sky-300 shadow-lg shadow-sky-500/30 scale-105';
        textClass = 'text-sky-300 font-extrabold';
      } else if (isComparing) {
        barClasses = 'bg-gradient-to-t from-amber-600 to-amber-400';
        borderGlow = 'ring-4 ring-amber-300 shadow-lg shadow-amber-500/30';
        textClass = 'text-amber-300 font-bold';
      } else if (isHint) {
        borderGlow = 'ring-2 ring-amber-400 bar-hint';
        textClass = 'text-amber-300 font-semibold';
      }

      return `
      <div data-sim-idx="${idx}" class="sim-bar-item flex-1 max-w-[64px] min-w-[36px] h-full flex flex-col items-center justify-end cursor-pointer group bar-track-col">
        <span class="text-xs sm:text-sm font-mono font-bold shrink-0 mb-1 transition-all ${textClass}">${val}</span>
        <div class="flex-1 w-full flex items-end justify-center min-h-0">
          <div style="height: ${heightPercent}%" class="w-full rounded-t-xl transition-all duration-300 flex items-start justify-center pt-1 bar-pill ${barClasses} ${borderGlow}">
            <span class="w-2 h-2 rounded-full bg-white/40"></span>
          </div>
        </div>
        <span class="text-[11px] font-mono text-slate-500 mt-1.5 shrink-0 group-hover:text-slate-300">[${idx}]</span>
      </div>
    `;
    })
    .join('');

  // Re-bind click event to each bar item
  container.querySelectorAll('.sim-bar-item').forEach((item) => {
    item.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(item.getAttribute('data-sim-idx'));
      handleSimBarClick(idx);
    };
  });

  // Update counters and displays
  const stepCount = document.getElementById('sim-step-counter');
  const swapCount = document.getElementById('sim-swap-counter');
  const arrayDisplay = document.getElementById('sim-array-display');
  const statusLabel = document.getElementById('sim-status-label');
  const proceedBtn = document.getElementById('sim-proceed-quiz-btn');

  if (stepCount) stepCount.textContent = simStepCount;
  if (swapCount) swapCount.textContent = simSwapCount;
  if (arrayDisplay) arrayDisplay.textContent = `[${simArray.join(', ')}]`;

  if (statusLabel) {
    if (isSorted) {
      statusLabel.className = 'text-xs font-bold text-emerald-400 truncate block mt-1';
      statusLabel.textContent = '✔ Terurut Sempurna!';
    } else {
      statusLabel.className = 'text-xs font-bold text-amber-400 truncate block mt-1';
      statusLabel.textContent = '▲ Belum Terurut';
    }
  }

  // Progression Gate button
  if (proceedBtn) {
    if (isSorted) {
      proceedBtn.disabled = false;
      proceedBtn.className =
        'inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white shadow-lg shadow-emerald-500/25 transition-all cursor-pointer animate-pulse';
    } else {
      proceedBtn.disabled = true;
      proceedBtn.className =
        'inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold rounded-xl bg-slate-800/80 text-slate-500 border border-slate-700/60 cursor-not-allowed opacity-60 transition-all duration-300';
    }
  }
}

function handleSimBarClick(idx) {
  simHintPair = null;

  if (simSelectedIdx === null) {
    // Select first bar
    simSelectedIdx = idx;
    analytics.track('simulation_select', { index: idx, value: simArray[idx] });
    soundFX.playBubble(480);
    setSimFeedback(
      'info',
      `Balok [${idx}] bernilai ${simArray[idx]} dipilih. Sekarang klik balok bersebelahan (indeks ${
        idx > 0 ? idx - 1 : ''
      }${idx > 0 && idx < simArray.length - 1 ? ' atau ' : ''}${
        idx < simArray.length - 1 ? idx + 1 : ''
      }) untuk membandingkan.`
    );
    renderSimBars();
    return;
  }

  if (simSelectedIdx === idx) {
    // Deselect if clicked same bar
    analytics.track('simulation_deselect', { index: idx, value: simArray[idx] });
    simSelectedIdx = null;
    soundFX.playBubble(350);
    setSimFeedback('info', 'Pemilihan dibatalkan. Klik balok mana pun untuk mulai membandingkan.');
    renderSimBars();
    return;
  }

  // Check adjacency rule of Bubble Sort
  const diff = Math.abs(simSelectedIdx - idx);
  if (diff !== 1) {
    analytics.track('simulation_invalid_pair', {
      firstIndex: simSelectedIdx,
      secondIndex: idx,
      indexDistance: diff,
      array: simArray.join(',')
    });
    soundFX.playWarning();
    setSimFeedback(
      'warning',
      `Aturan Bubble Sort: Anda HANYA boleh membandingkan dua elemen yang bersebelahan! Indeks [${simSelectedIdx}] dan [${idx}] berjauhan (selisih ${diff}).`
    );
    simSelectedIdx = null;
    renderSimBars();
    return;
  }

  // Perform adjacent comparison
  const wasSorted = checkIsSorted(simArray);
  simStepCount++;
  const leftIdx = Math.min(simSelectedIdx, idx);
  const rightIdx = Math.max(simSelectedIdx, idx);
  const leftVal = simArray[leftIdx];
  const rightVal = simArray[rightIdx];

  const shouldSwap = leftVal > rightVal;
  if (shouldSwap) {
    soundFX.playSwap();
    simArray[leftIdx] = rightVal;
    simArray[rightIdx] = leftVal;
    simSwapCount++;

    const isNowSorted = checkIsSorted(simArray);
    if (isNowSorted) {
      soundFX.playSuccess();
      triggerConfetti();
      setSimFeedback(
        'celebrate',
        `Luar biasa! ${leftVal} > ${rightVal} berhasil ditukar. SELURUH ARRAY KINI TERURUT SEMPURNA [${simArray.join(', ')}]! 🎉 Tombol Lanjut ke Kuis sekarang aktif.`
      );
    } else {
      setSimFeedback(
        'success',
        `Tepat! Karena ${leftVal} > ${rightVal}, kedua elemen berhasil ditukar posisinya (${leftVal} berpindah ke kanan). Lanjut periksa pasangan berikutnya!`
      );
    }
  } else {
    soundFX.playBubble(400);
    setSimFeedback(
      'info',
      `Perbandingan valid: ${leftVal} <= ${rightVal}. Karena nilai sebelah kiri sudah lebih kecil/sama, TIDAK perlu dilakukan pertukaran posisi.`
    );
  }

  simSelectedIdx = null;
  const isNowSorted = checkIsSorted(simArray);
  analytics.track('simulation_compare', {
    step: simStepCount,
    leftIndex: leftIdx,
    rightIndex: rightIdx,
    leftValueBefore: leftVal,
    rightValueBefore: rightVal,
    swapped: shouldSwap,
    swapCount: simSwapCount,
    arrayAfter: simArray.join(',')
  });
  if (!wasSorted && isNowSorted) {
    analytics.track('simulation_completed', {
      totalComparisons: simStepCount,
      totalSwaps: simSwapCount,
      sortedArray: simArray.join(',')
    });
  }
  renderSimBars();
}

function setSimFeedback(type, message) {
  const box = document.getElementById('sim-feedback-box');
  const icon = document.getElementById('sim-feedback-icon');
  const text = document.getElementById('sim-feedback-text');

  if (text) text.textContent = message;

  if (box && icon) {
    if (type === 'celebrate') {
      box.className = 'p-3.5 rounded-xl border border-emerald-600 bg-emerald-950/70 text-emerald-100 flex items-center gap-3 transition-colors';
      icon.innerHTML = '<span class="text-emerald-400 font-bold text-base">🎉</span>';
    } else if (type === 'success') {
      box.className = 'p-3.5 rounded-xl border border-emerald-800 bg-emerald-950/40 text-emerald-200 flex items-center gap-3 transition-colors';
      icon.innerHTML = '<span class="text-emerald-400 font-bold text-base">✔</span>';
    } else if (type === 'warning') {
      box.className = 'p-3.5 rounded-xl border border-rose-800 bg-rose-950/40 text-rose-200 flex items-center gap-3 transition-colors';
      icon.innerHTML = '<span class="text-rose-400 font-bold text-base">⚠️</span>';
    } else {
      box.className = 'p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-300 flex items-center gap-3 transition-colors';
      icon.innerHTML = '<svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    }
  }
}

function randomizeSimArray() {
  simArray = Array.from({ length: 5 }, () => Math.floor(Math.random() * 9) + 1);
  if (checkIsSorted(simArray)) {
    simArray[0] = 9;
    simArray[4] = 1;
  }
  simSelectedIdx = null;
  simComparingIdx = null;
  simSwapCount = 0;
  simStepCount = 0;
  simHintPair = null;
  analytics.track('simulation_randomized', { array: simArray.join(',') });
  soundFX.playBubble(450);
  setSimFeedback('info', `Larik baru diacak: [${simArray.join(', ')}]. Mulai bandingkan elemen berpasangan!`);
  renderSimBars();
}

function resetSimulation() {
  simArray = [5, 2, 8, 1, 9];
  simSelectedIdx = null;
  simComparingIdx = null;
  simSwapCount = 0;
  simStepCount = 0;
  simHintPair = null;
  analytics.track('simulation_reset', { array: simArray.join(',') });
  soundFX.playBubble(400);
  setSimFeedback('info', 'Larik direset ke kondisi contoh [5, 2, 8, 1, 9].');
  renderSimBars();
}

function provideSimHint() {
  soundFX.playBubble(520);
  for (let i = 0; i < simArray.length - 1; i++) {
    if (simArray[i] > simArray[i + 1]) {
      simHintPair = [i, i + 1];
      setSimFeedback(
        'info',
        `💡 Petunjuk: Perhatikan balok indeks [${i}] bernilai ${simArray[i]} dan [${i + 1}] bernilai ${
          simArray[i + 1]
        }. Karena ${simArray[i]} > ${simArray[i + 1]}, keduanya harus ditukar!`
      );
      renderSimBars();
      return;
    }
  }

  analytics.track('simulation_hint_used', { result: 'already_sorted' });
  setSimFeedback('success', 'Larik sudah terurut sempurna! Tidak ada pasangan yang perlu ditukar lagi.');
}

function checkIsSorted(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] > arr[i + 1]) return false;
  }
  return true;
}

// ==========================================
// 7. LAYAR 6: KUIS & EVALUASI
// ==========================================
const quizQuestions = [
  {
    topic: 'Prinsip Dasar',
    question: 'Bagaimana cara kerja utama perbandingan data dalam algoritma Bubble Sort?',
    options: [
      'Membandingkan elemen pertama dengan elemen paling terakhir dari array.',
      'Membandingkan dua elemen yang bersebelahan (adjacent) secara berurutan dan menukarnya jika urutannya salah.',
      'Mencari nilai terkecil di seluruh array kemudian langsung memindahkannya ke posisi awal.',
      'Membagi array menjadi dua bagian lalu mengurutkannya secara terpisah.',
    ],
    correctIndex: 1,
    explanation:
      'Tepat! Bubble Sort bekerja dengan membandingkan pasangan elemen yang bersebelahan (arr[j] dan arr[j+1]) dari awal hingga akhir, menukarnya jika elemen sebelah kiri lebih besar.',
  },
  {
    topic: 'Kondisi Swap',
    question: 'Jika kita mengurutkan array secara menaik (ascending), kapan operasi penukaran (swap) HARUS dilakukan?',
    options: [
      'Ketika elemen sebelah kiri nilainya LEBIH BESAR daripada elemen sebelah kanan (arr[j] > arr[j+1]).',
      'Ketika elemen sebelah kiri nilainya LEBIH KECIL daripada elemen sebelah kanan (arr[j] < arr[j+1]).',
      'Ketika kedua elemen yang bersebelahan memiliki nilai yang sama persis.',
      'Setiap kali perulangan dijalankan tanpa memperhatikan nilai elemen.',
    ],
    correctIndex: 0,
    explanation:
      'Benar! Untuk urutan menaik (kecil ke besar), jika elemen kiri lebih besar dari elemen kanan (arr[j] > arr[j+1]), maka posisinya salah dan harus segera ditukar.',
  },
  {
    topic: 'Hasil Setiap Putaran (Pass)',
    question: 'Setelah putaran pertama (Pass 1) pada array berukuran n selesai, elemen apakah yang dijamin menempati posisi akhirnya yang benar?',
    options: [
      'Elemen dengan nilai terkecil pada indeks ke-0.',
      'Elemen dengan nilai median tepat di posisi tengah array.',
      'Elemen dengan nilai terbesar pada indeks terakhir (n - 1).',
      'Seluruh array langsung terurut sempurna dalam satu putaran.',
    ],
    correctIndex: 2,
    explanation:
      'Tepat sekali! Pada akhir Pass 1, elemen dengan nilai terbesar akan "mengapung" ke posisi paling akhir dari array (indeks n - 1).',
  },
  {
    topic: 'Analisis Kompleksitas',
    question: 'Berapakah kompleksitas waktu terburuk (Worst-case Time Complexity) dari algoritma Bubble Sort?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 3,
    explanation:
      'Tepat! Karena terdapat dua perulangan bersarang (nested loops) yang masing-masing berjalan hingga mendekati n kali, kompleksitas waktu kasus terburuk dan rata-ratanya adalah O(n²).',
  },
  {
    topic: 'Karakteristik & Analogi',
    question: 'Mengapa algoritma ini dinamakan "Bubble Sort" (Pengurutan Gelembung)?',
    options: [
      'Karena memori yang digunakan membesar dan meletup seperti gelembung sabun.',
      'Karena nilai-nilai terbesar mengapung perlahan ke atas (ujung kanan) seperti gelembung udara dalam air.',
      'Karena data dikelompokkan dalam lingkaran gelembung sebelum diurutkan.',
      'Dinamai dari nama penemu algoritma, yaitu Dr. Robert Bubble pada tahun 1956.',
    ],
    correctIndex: 1,
    explanation:
      'Benar! Dianalogikan seperti gelembung udara yang perlahan naik ke permukaan air: elemen dengan nilai bobot terbesar bergeser selangkah demi selangkah ke posisi indeks akhir pada setiap putaran.',
  },
];

let quizCurrentIdx = 0;
let quizSelectedOpt = null;
let quizHasChecked = false;
let quizUserAnswers = new Array(quizQuestions.length).fill(null);
let quizAttempt = 1;
let quizAttemptStartedAt = Date.now();
let quizQuestionStartedAt = Date.now();
let quizAttemptLogged = false;

function renderCurrentQuestion() {
  const q = quizQuestions[quizCurrentIdx];
  const activeNum = document.getElementById('quiz-active-num');
  if (activeNum) activeNum.textContent = `${quizCurrentIdx + 1} / ${quizQuestions.length}`;

  const progressPercent = Math.round(((quizCurrentIdx + 1) / quizQuestions.length) * 100);
  const pBar = document.getElementById('quiz-progress-bar');
  const pText = document.getElementById('quiz-progress-text');
  if (pBar) pBar.style.width = `${progressPercent}%`;
  if (pText) pText.textContent = `${progressPercent}% Selesai`;

  const topicBadge = document.getElementById('quiz-topic-badge');
  if (topicBadge) topicBadge.textContent = `Topik: ${q.topic}`;

  const title = document.getElementById('quiz-question-title');
  if (title) title.textContent = q.question;

  const optContainer = document.getElementById('quiz-options-container');
  if (!optContainer) return;

  optContainer.innerHTML = q.options
    .map((opt, optIdx) => {
      const isSelected = quizSelectedOpt === optIdx;
      const isCorrect = q.correctIndex === optIdx;

      let styles = 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-200';
      if (quizHasChecked) {
        if (isCorrect) {
          styles = 'bg-emerald-950/70 border-emerald-600 text-emerald-200 font-semibold ring-1 ring-emerald-400/50';
        } else if (isSelected && !isCorrect) {
          styles = 'bg-rose-950/70 border-rose-600 text-rose-200 font-medium ring-1 ring-rose-400/50';
        } else {
          styles = 'bg-slate-950/40 border-slate-800/60 text-slate-500 opacity-60';
        }
      } else if (isSelected) {
        styles = 'bg-sky-950/70 border-sky-500 text-white font-semibold ring-2 ring-sky-400/40';
      }

      return `
      <button data-opt-idx="${optIdx}" ${quizHasChecked ? 'disabled' : ''} class="quiz-opt-btn w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start justify-between gap-3 text-xs sm:text-sm leading-relaxed cursor-pointer touch-manipulation ${styles}">
        <span>${opt}</span>
        ${quizHasChecked && isCorrect ? '<span class="text-emerald-400 font-bold shrink-0">✔</span>' : ''}
        ${quizHasChecked && isSelected && !isCorrect ? '<span class="text-rose-400 font-bold shrink-0">✖</span>' : ''}
      </button>
    `;
    })
    .join('');

  optContainer.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
    btn.onclick = () => {
      if (quizHasChecked) return;
      soundFX.playBubble(460);
      quizSelectedOpt = Number(btn.getAttribute('data-opt-idx'));
      const checkBtn = document.getElementById('quiz-check-btn');
      if (checkBtn) checkBtn.disabled = false;
      renderCurrentQuestion();
    };
  });

  const feedbackBox = document.getElementById('quiz-feedback-box');
  const feedbackIcon = document.getElementById('quiz-feedback-icon');
  const feedbackHead = document.getElementById('quiz-feedback-heading');
  const feedbackExp = document.getElementById('quiz-feedback-explanation');
  const checkBtn = document.getElementById('quiz-check-btn');
  const nextBtn = document.getElementById('quiz-next-btn');
  const nextLabel = document.getElementById('quiz-next-label');
  const instruction = document.getElementById('quiz-instruction-text');

  if (quizHasChecked) {
    if (feedbackBox && feedbackIcon && feedbackHead && feedbackExp) {
      feedbackBox.classList.remove('hidden');
      const isCorrect = quizSelectedOpt === q.correctIndex;
      if (isCorrect) {
        feedbackBox.className = 'p-4 rounded-xl border border-emerald-700 bg-emerald-950/60 text-emerald-100 flex items-start gap-3 text-xs sm:text-sm leading-relaxed';
        feedbackIcon.innerHTML = '<span class="text-emerald-400 font-bold text-base sm:text-lg">✔</span>';
        feedbackHead.textContent = 'Tepat Sekali!';
      } else {
        feedbackBox.className = 'p-4 rounded-xl border border-rose-700 bg-rose-950/60 text-rose-100 flex items-start gap-3 text-xs sm:text-sm leading-relaxed';
        feedbackIcon.innerHTML = '<span class="text-rose-400 font-bold text-base sm:text-lg">✖</span>';
        feedbackHead.textContent = 'Belum Tepat, Ingat Kembali Konsepnya:';
      }
      feedbackExp.textContent = q.explanation;
    }

    if (checkBtn) checkBtn.classList.add('hidden');
    if (nextBtn) nextBtn.classList.remove('hidden');
    if (nextLabel) {
      nextLabel.textContent = quizCurrentIdx < quizQuestions.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Akhir';
    }
    if (instruction) instruction.textContent = 'Periksa umpan balik di atas, lalu lanjutkan ke soal berikutnya.';
  } else {
    if (feedbackBox) feedbackBox.classList.add('hidden');
    if (checkBtn) {
      checkBtn.classList.remove('hidden');
      checkBtn.disabled = quizSelectedOpt === null;
    }
    if (nextBtn) nextBtn.classList.add('hidden');
    if (instruction) {
      instruction.textContent = quizSelectedOpt === null ? 'Pilih satu jawaban di atas, lalu tekan Cek Jawaban.' : 'Jawaban telah dipilih. Tekan tombol Cek Jawaban.';
    }
  }
}

function handleCheckQuizAnswer() {
  if (quizSelectedOpt === null) return;
  quizHasChecked = true;

  const isCorrect = quizSelectedOpt === quizQuestions[quizCurrentIdx].correctIndex;
  if (isCorrect) soundFX.playSuccess();
  else soundFX.playWarning();

  quizUserAnswers[quizCurrentIdx] = quizSelectedOpt;
  const currentQuestion = quizQuestions[quizCurrentIdx];
  analytics.track('quiz_answer', {
    attempt: quizAttempt,
    questionId: `Q${quizCurrentIdx + 1}`,
    questionNumber: quizCurrentIdx + 1,
    topic: currentQuestion.topic,
    selectedIndex: quizSelectedOpt,
    selectedAnswer: currentQuestion.options[quizSelectedOpt],
    isCorrect,
    correctIndex: currentQuestion.correctIndex,
    durationSeconds: Math.max(0, Math.round((Date.now() - quizQuestionStartedAt) / 1000))
  });
  renderCurrentQuestion();
}

function handleNextQuizQuestion() {
  if (quizCurrentIdx < quizQuestions.length - 1) {
    quizCurrentIdx++;
    quizSelectedOpt = null;
    quizHasChecked = false;
    quizQuestionStartedAt = Date.now();
    soundFX.playBubble(440);
    renderCurrentQuestion();
  } else {
    showQuizResult();
  }
}

function showQuizResult() {
  const activeView = document.getElementById('quiz-active-view');
  const resultView = document.getElementById('quiz-result-view');
  const counterBox = document.getElementById('quiz-question-counter-box');

  if (activeView) activeView.classList.add('hidden');
  if (resultView) resultView.classList.remove('hidden');
  if (counterBox) counterBox.classList.add('hidden');

  const correctCount = quizUserAnswers.reduce((acc, ans, idx) => {
    return ans === quizQuestions[idx].correctIndex ? acc + 1 : acc;
  }, 0);

  const percentage = Math.round((correctCount / quizQuestions.length) * 100);
  const isPassed = percentage >= 80;
  const wrongTopics = quizQuestions
    .filter((question, index) => quizUserAnswers[index] !== question.correctIndex)
    .map((question) => question.topic);
  const recommendationMap = {
    'Prinsip Dasar': 'Ulangi materi konsep dasar Bubble Sort dan perhatikan bahwa elemen yang dibandingkan harus bersebelahan.',
    'Kondisi Swap': 'Pelajari kembali aturan arr[j] > arr[j+1] untuk pengurutan menaik, lalu praktikkan beberapa pasangan angka.',
    'Hasil Setiap Putaran (Pass)': 'Buka kembali animasi Pass 1 dan amati bagaimana nilai terbesar berpindah ke indeks paling kanan.',
    'Analisis Kompleksitas': 'Baca ulang bagian kompleksitas waktu dan hubungan dua perulangan bersarang dengan O(n²).',
    'Karakteristik & Analogi': 'Pelajari kembali analogi gelembung: nilai terbesar bergerak bertahap menuju ujung kanan.'
  };
  const recommendationList = document.getElementById('result-recommendations-list');
  if (recommendationList) {
    const recommendations = wrongTopics.length
      ? [...new Set(wrongTopics)].map((topic) => recommendationMap[topic] || `Ulangi materi ${topic}.`)
      : ['Pertahankan pemahaman dengan mencoba simulasi menggunakan susunan angka yang berbeda.', 'Kamu dapat melanjutkan ke materi berikutnya setelah meninjau kembali rangkuman.'];
    recommendationList.innerHTML = recommendations.map((item) => `<li class="flex gap-2"><span class="text-sky-400">•</span><span>${item}</span></li>`).join('');
  }

  analytics.track('quiz_completed', {
    attempt: quizAttempt,
    correctCount,
    totalQuestions: quizQuestions.length,
    score: percentage,
    passed: isPassed,
    durationSeconds: Math.max(0, Math.round((Date.now() - quizAttemptStartedAt) / 1000)),
    wrongTopics: [...new Set(wrongTopics)].join('; ')
  });

  const pText = document.getElementById('result-percentage-text');
  const correctLabel = document.getElementById('result-correct-label');
  const scoreRing = document.getElementById('result-score-ring');
  const glow = document.getElementById('result-glow');
  const badgeContainer = document.getElementById('result-badge-container');
  const title = document.getElementById('result-title');
  const msg = document.getElementById('result-message');
  const actions = document.getElementById('result-actions-container');
  const modalScore = document.getElementById('modal-score-label');

  if (pText) pText.textContent = `${percentage}%`;
  if (correctLabel) correctLabel.textContent = `${correctCount} / ${quizQuestions.length} Benar`;
  if (modalScore) modalScore.textContent = `${percentage}% (${correctCount}/5 Benar)`;

  if (isPassed) {
    soundFX.playSuccess();
    triggerConfetti();

    if (scoreRing) {
      scoreRing.className = 'w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 flex flex-col items-center justify-center p-2 mb-4 border-emerald-500 bg-emerald-950/40 text-emerald-400 shadow-xl shadow-emerald-500/20 ring-4 ring-emerald-500/20';
    }
    if (glow) glow.className = 'absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20 bg-emerald-500';

    if (badgeContainer) {
      badgeContainer.innerHTML = `
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs font-semibold">
          <span>🏆 Lencana Penguasaan Bubble Sort (Tingkat Siswa)</span>
        </div>
      `;
    }

    if (title) title.textContent = 'Kerja Bagus! Penguasaan Sangat Baik';
    if (msg) {
      msg.textContent =
        'Kamu telah menunjukkan pemahaman yang matang mengenai algoritma Bubble Sort, perbandingan bersebelahan, pergeseran nilai terbesar tiap pass, hingga kompleksitas waktu.';
    }

    if (actions) {
      actions.innerHTML = `
        <button id="btn-result-finish" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white shadow-lg shadow-emerald-500/25 transition-all cursor-pointer">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-3.138-3.138z"/></svg>
          <span>Selesai & Sertifikat Kelulusan</span>
        </button>
        <button id="btn-result-retake" class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3.5 sm:py-4 text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          <span>Uji Kuis Lagi</span>
        </button>
      `;

      const finishBtn = document.getElementById('btn-result-finish');
      if (finishBtn) {
        finishBtn.onclick = () => {
          soundFX.playSuccess();
          const modal = document.getElementById('modal-completion');
          if (modal) modal.classList.remove('hidden');
        };
      }

      const retakeBtn = document.getElementById('btn-result-retake');
      if (retakeBtn) {
        retakeBtn.onclick = () => {
          quizAttempt += 1;
          quizAttemptStartedAt = Date.now();
          quizQuestionStartedAt = Date.now();
          quizAttemptLogged = false;
          analytics.track('quiz_retake', { attempt: quizAttempt });
          resetQuizState();
          analytics.track('quiz_started', { attempt: quizAttempt });
          quizAttemptLogged = true;
        };
      }
    }
  } else {
    // Score < 80%
    soundFX.playWarning();
    if (scoreRing) {
      scoreRing.className = 'w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 flex flex-col items-center justify-center p-2 mb-4 border-amber-500 bg-amber-950/40 text-amber-400 shadow-xl shadow-amber-500/20';
    }
    if (glow) glow.className = 'absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20 bg-amber-500';

    if (badgeContainer) {
      badgeContainer.innerHTML = `
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-700 text-amber-300 text-xs font-semibold">
          <span>▲ Ambang Kelulusan: Minimal 80% (Perlu Pengulangan)</span>
        </div>
      `;
    }

    if (title) title.textContent = 'Tetap Semangat! Jangan Berkecil Hati';
    if (msg) {
      msg.textContent =
        'Pemahaman algoritma pengurutan memerlukan visualisasi yang berulang. Silakan buka kembali materi konsep untuk memperkuat pemahaman langkah perbandingan dan pertukaran.';
    }

    if (actions) {
      actions.innerHTML = `
        <button id="btn-result-repeat-theory" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold shadow-lg shadow-amber-500/25 transition-all cursor-pointer">
          <svg class="w-4 h-4 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
          <span>Ulangi Materi (Layar 4)</span>
        </button>
        <button id="btn-result-retake" class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3.5 sm:py-4 text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          <span>Coba Kuis Lagi</span>
        </button>
      `;

      const repeatBtn = document.getElementById('btn-result-repeat-theory');
      if (repeatBtn) {
        repeatBtn.onclick = () => {
          soundFX.playBubble(420);
          navigateTo(4);
        };
      }

      const retakeBtn = document.getElementById('btn-result-retake');
      if (retakeBtn) {
        retakeBtn.onclick = () => {
          quizAttempt += 1;
          quizAttemptStartedAt = Date.now();
          quizQuestionStartedAt = Date.now();
          quizAttemptLogged = false;
          analytics.track('quiz_retake', { attempt: quizAttempt });
          resetQuizState();
          analytics.track('quiz_started', { attempt: quizAttempt });
          quizAttemptLogged = true;
        };
      }
    }
  }
}

function resetQuizState() {
  quizCurrentIdx = 0;
  quizSelectedOpt = null;
  quizHasChecked = false;
  quizUserAnswers = new Array(quizQuestions.length).fill(null);
  quizAttemptStartedAt = Date.now();
  quizQuestionStartedAt = Date.now();
  quizAttemptLogged = false;
  soundFX.playBubble(400);

  const activeView = document.getElementById('quiz-active-view');
  const resultView = document.getElementById('quiz-result-view');
  const counterBox = document.getElementById('quiz-question-counter-box');

  if (activeView) activeView.classList.remove('hidden');
  if (resultView) resultView.classList.add('hidden');
  if (counterBox) counterBox.classList.remove('hidden');

  renderCurrentQuestion();
}

// ==========================================
// 8. INITIALIZATION & EVENT LISTENERS
// ==========================================
let appInitialized = false;

function initApp() {
  if (appInitialized) return;
  appInitialized = true;

  const savedStudentCode = analytics.restoreStudentId();
  const studentCodeInput = document.getElementById('student-id-input');
  if (studentCodeInput && savedStudentCode) studentCodeInput.value = savedStudentCode;
  const analyticsStatus = document.getElementById('analytics-connection-status');
  if (analyticsStatus && analytics.isConfigured) {
    analyticsStatus.textContent = 'Status pencatatan: URL Google Apps Script terpasang. Masukkan kode peserta untuk memulai sesi.';
    analyticsStatus.className = 'mt-2 text-[11px] text-emerald-300';
  }

  // Navigation buttons with data-nav-target
  document.querySelectorAll('[data-nav-target]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = Number(el.getAttribute('data-nav-target'));
      soundFX.playBubble(440);
      navigateTo(target);
    });
  });

  // Nav brand button
  const brandBtn = document.getElementById('nav-brand-btn');
  if (brandBtn) {
    brandBtn.onclick = () => {
      soundFX.playBubble(500);
      navigateTo(1);
    };
  }

  // Hero Start button
  const startBtn = document.getElementById('hero-start-btn');
  if (startBtn) {
    startBtn.onclick = () => {
      const codeInput = document.getElementById('student-id-input');
      const errorBox = document.getElementById('student-id-error');
      const studentCode = codeInput?.value || '';
      try {
        analytics.startSession(studentCode);
        if (errorBox) errorBox.classList.add('hidden');
        if (codeInput) codeInput.value = analytics.studentId;
        const status = document.getElementById('analytics-connection-status');
        if (status) {
          status.textContent = analytics.isConfigured
            ? 'Status pencatatan: URL Google Apps Script terpasang. Verifikasi penerimaan data pada sheet Log Aktivitas.'
            : 'Status pencatatan: tersimpan lokal pada browser. Tambahkan URL Apps Script untuk mengirim ke Google Sheets.';
          status.className = analytics.isConfigured ? 'mt-2 text-[11px] text-emerald-300' : 'mt-2 text-[11px] text-amber-300';
        }
        soundFX.playSuccess();
        navigateTo(2);
      } catch (error) {
        if (errorBox) {
          errorBox.textContent = error.message;
          errorBox.classList.remove('hidden');
        }
        codeInput?.focus();
      }
    };
  }

  // Hero replay button
  const heroReplay = document.getElementById('hero-replay-btn');
  if (heroReplay) {
    heroReplay.onclick = () => {
      soundFX.playBubble(400);
      startHeroDemo();
    };
  }

  // Audio Toggle Button
  const toggleSoundBtn = document.getElementById('toggle-sound-btn');
  if (toggleSoundBtn) {
    toggleSoundBtn.onclick = () => {
      soundFX.enabled = !soundFX.enabled;
      const iconOn = document.getElementById('icon-sound-on');
      const iconOff = document.getElementById('icon-sound-off');
      if (soundFX.enabled) {
        iconOn?.classList.remove('hidden');
        iconOff?.classList.add('hidden');
        soundFX.playBubble(440);
      } else {
        iconOn?.classList.add('hidden');
        iconOff?.classList.remove('hidden');
      }
    };
  }

  // Reset Module Button
  const resetModuleBtn = document.getElementById('reset-module-btn');
  if (resetModuleBtn) {
    resetModuleBtn.onclick = () => {
      if (window.confirm('Reset seluruh progres dan mulai ulang modul pembelajaran Bubble Sort?')) {
        resetAll();
      }
    };
  }

  // Pass 1 Demo controls
  const demoPlayBtn = document.getElementById('demo-play-btn');
  if (demoPlayBtn) {
    demoPlayBtn.onclick = () => {
      if (demoIsPlaying) pausePass1Demo();
      else playPass1Demo();
    };
  }

  const demoStepBtn = document.getElementById('demo-step-btn');
  if (demoStepBtn) {
    demoStepBtn.onclick = () => {
      pausePass1Demo();
      if (demoStepIdx < pass1Steps.length - 1) {
        demoStepIdx++;
        const current = pass1Steps[demoStepIdx];
        if (current.action === 'swap') soundFX.playSwap();
        else if (current.action === 'pass_done') soundFX.playSuccess();
        else soundFX.playBubble(440);
        renderDemoBars();
      }
    };
  }

  const demoResetBtn = document.getElementById('demo-reset-btn');
  if (demoResetBtn) {
    demoResetBtn.onclick = () => {
      resetPass1Demo();
    };
  }

  // Speed buttons
  const speedSlow = document.getElementById('speed-slow');
  const speedNormal = document.getElementById('speed-normal');
  const speedFast = document.getElementById('speed-fast');

  const updateSpeedActive = (activeBtn, speed) => {
    demoSpeed = speed;
    [speedSlow, speedNormal, speedFast].forEach((btn) => {
      if (btn === activeBtn) {
        btn?.classList.remove('text-slate-400');
        btn?.classList.add('bg-sky-500', 'text-white', 'font-semibold');
      } else {
        btn?.classList.remove('bg-sky-500', 'text-white', 'font-semibold');
        btn?.classList.add('text-slate-400');
      }
    });
  };

  if (speedSlow) speedSlow.onclick = () => updateSpeedActive(speedSlow, 1800);
  if (speedNormal) speedNormal.onclick = () => updateSpeedActive(speedNormal, 1200);
  if (speedFast) speedFast.onclick = () => updateSpeedActive(speedFast, 600);

  // Simulation controls
  const simRandomBtn = document.getElementById('sim-random-btn');
  if (simRandomBtn) simRandomBtn.onclick = () => randomizeSimArray();

  const simResetExampleBtn = document.getElementById('sim-reset-example-btn');
  if (simResetExampleBtn) simResetExampleBtn.onclick = () => resetSimulation();

  const simHintBtn = document.getElementById('sim-hint-btn');
  if (simHintBtn) simHintBtn.onclick = () => provideSimHint();

  const simProceedQuizBtn = document.getElementById('sim-proceed-quiz-btn');
  if (simProceedQuizBtn) {
    simProceedQuizBtn.onclick = () => {
      if (checkIsSorted(simArray)) {
        soundFX.playSuccess();
        navigateTo(6);
      }
    };
  }

  // Quiz buttons
  const quizCheckBtn = document.getElementById('quiz-check-btn');
  if (quizCheckBtn) quizCheckBtn.onclick = () => handleCheckQuizAnswer();

  const quizNextBtn = document.getElementById('quiz-next-btn');
  if (quizNextBtn) quizNextBtn.onclick = () => handleNextQuizQuestion();

  // Reflection Form
  const reflectionForm = document.getElementById('reflection-form');
  if (reflectionForm) {
    reflectionForm.onsubmit = (e) => {
      e.preventDefault();
      const input = document.getElementById('reflection-input');
      if (!input || !input.value.trim()) return;

      soundFX.playSuccess();
      analytics.track('reflection_submitted', { characterCount: input.value.trim().length });
      const successBox = document.getElementById('reflection-success-box');
      const quote = document.getElementById('reflection-saved-quote');
      if (quote) quote.textContent = `"${input.value.trim()}"`;
      if (successBox) successBox.classList.remove('hidden');
      reflectionForm.classList.add('hidden');
    };
  }

  // Reflection prompt chips
  document.querySelectorAll('.reflection-chip').forEach((chip) => {
    chip.onclick = () => {
      const text = chip.getAttribute('data-text');
      const input = document.getElementById('reflection-input');
      if (input && text) {
        input.value = text;
        input.focus();
      }
    };
  });

  // Modal dialog close buttons
  const modalCloseMenu = document.getElementById('modal-close-menu-btn');
  if (modalCloseMenu) {
    modalCloseMenu.onclick = () => {
      const modal = document.getElementById('modal-completion');
      if (modal) modal.classList.add('hidden');
      navigateTo(2);
    };
  }

  const modalCloseHome = document.getElementById('modal-close-home-btn');
  if (modalCloseHome) {
    modalCloseHome.onclick = () => {
      const modal = document.getElementById('modal-completion');
      if (modal) modal.classList.add('hidden');
      navigateTo(1);
    };
  }

  // Initialize Hero, Demo, Simulation, and Quiz
  startHeroDemo();
  renderDemoBars();
  renderSimBars();
  renderCurrentQuestion();
  updateMenuBadges();
}

// Safely execute initApp in all deployment environments
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Global safety fallback for window load
window.addEventListener('load', () => {
  if (!appInitialized) {
    initApp();
  } else {
    renderHeroBars();
  }
});
