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
      const notes = [523.25, 659.25, 783.99, 1046.5];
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
        p.vy += 0.28;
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
// 3. LEARNING ANALYTICS ENGINE (PERT-13 & UAS)
// ==========================================
const LA_STORAGE_KEY = 'bubbleSort_LearningAnalytics_v1';

const TOPIC_LABELS = [
  'Prinsip Dasar',
  'Kondisi Swap',
  'Hasil Setiap Pass',
  'Kompleksitas O(n²)',
  'Analogi Gelembung',
];

function createDefaultAnalyticsState() {
  return {
    sessionCount: 1,
    visitedModules: [], // [3, 4, 5, 6]
    timeOnTask: {
      materi: 0,   // Screen 3 & 4 (detik)
      simulasi: 0, // Screen 5 (detik)
      kuis: 0,     // Screen 6 (detik)
    },
    demoInteractions: 0,
    simMetrics: {
      totalComparisons: 0,
      validSwaps: 0,
      adjacencyErrors: 0,
      unnecessarySwaps: 0,
      hintsUsed: 0,
      completedSorts: 0,
    },
    questionStats: TOPIC_LABELS.map((topic, idx) => ({
      qIndex: idx,
      topic,
      attempts: 0,
      correct: 0,
      wrong: 0,
    })),
    quizAttempts: [], // { attemptNo, timestamp, durationSec, correctCount, totalQuestions, score }
    reflections: [],  // { timestamp, text }
  };
}

function loadAnalyticsData() {
  try {
    const raw = localStorage.getItem(LA_STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultAnalyticsState();
      saveAnalyticsData(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    const base = createDefaultAnalyticsState();
    return {
      ...base,
      ...parsed,
      timeOnTask: { ...base.timeOnTask, ...(parsed.timeOnTask || {}) },
      simMetrics: { ...base.simMetrics, ...(parsed.simMetrics || {}) },
      questionStats: Array.isArray(parsed.questionStats) && parsed.questionStats.length === 5
        ? parsed.questionStats
        : base.questionStats,
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
      visitedModules: Array.isArray(parsed.visitedModules) ? parsed.visitedModules : [],
    };
  } catch {
    return createDefaultAnalyticsState();
  }
}

function saveAnalyticsData(data) {
  try {
    localStorage.setItem(LA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota or private mode ignored
  }
}

let analyticsData = loadAnalyticsData();
let activeScreenTimestamp = Date.now();
let quizStartTimestamp = Date.now();
let quizAttemptRecorded = false;

function incrementSessionOnLoad() {
  const sessionFlag = sessionStorage.getItem('bubbleSort_activeSession');
  if (!sessionFlag) {
    sessionStorage.setItem('bubbleSort_activeSession', '1');
    analyticsData.sessionCount = (analyticsData.sessionCount || 0) + 1;
    saveAnalyticsData(analyticsData);
  }
}

function flushActiveTimeOnTask() {
  const now = Date.now();
  const elapsedSec = Math.floor((now - activeScreenTimestamp) / 1000);
  if (elapsedSec <= 0) return;

  activeScreenTimestamp = now;
  if (document.visibilityState === 'hidden') return;

  if (currentScreen === 3 || currentScreen === 4) {
    analyticsData.timeOnTask.materi += elapsedSec;
    saveAnalyticsData(analyticsData);
  } else if (currentScreen === 5) {
    analyticsData.timeOnTask.simulasi += elapsedSec;
    saveAnalyticsData(analyticsData);
  } else if (currentScreen === 6) {
    analyticsData.timeOnTask.kuis += elapsedSec;
    saveAnalyticsData(analyticsData);
  }
}

function formatDuration(seconds) {
  const sec = Math.max(0, Math.round(seconds));
  if (sec < 60) return `${sec} dtk`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem > 0 ? `${mins}m ${rem}d` : `${mins} mnt`;
}

// ==========================================
// 4. GLOBAL STATE & NAVIGATION
// ==========================================
let currentScreen = 1;
const visitedScreens = new Set([1, ...(analyticsData.visitedModules || [])]);

function navigateTo(screenId) {
  const targetId = Number(screenId);
  if (targetId < 1 || targetId > 7) return;

  flushActiveTimeOnTask();

  currentScreen = targetId;
  activeScreenTimestamp = Date.now();
  visitedScreens.add(targetId);

  if ([3, 4, 5, 6].includes(targetId)) {
    if (!analyticsData.visitedModules.includes(targetId)) {
      analyticsData.visitedModules.push(targetId);
      saveAnalyticsData(analyticsData);
    }
  }

  if (targetId === 6 && !quizAttemptRecorded) {
    quizStartTimestamp = Date.now();
  }

  document.querySelectorAll('.screen-view').forEach((section) => {
    section.classList.remove('active');
  });

  const targetSection = document.getElementById(`screen-${targetId}`);
  if (targetSection) {
    targetSection.classList.add('active');
  }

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

  const activeMobileBtn = document.querySelector(`.mobile-nav-bar [data-nav-target="${targetId}"]`);
  if (activeMobileBtn) {
    activeMobileBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  updateMenuBadges();

  if (targetId === 1) {
    startHeroDemo();
  } else if (heroTimer) {
    clearTimeout(heroTimer);
  }

  if (targetId === 7) {
    renderAnalyticsDashboard();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateMenuBadges() {
  const completedCount = [3, 4, 5, 6].filter((id) => visitedScreens.has(id)).length;
  const progressPercent = Math.round((completedCount / 4) * 100);

  const topProgressBar = document.getElementById('top-progress-bar');
  const topProgressText = document.getElementById('top-progress-text');
  if (topProgressBar) topProgressBar.style.width = `${progressPercent}%`;
  if (topProgressText) topProgressText.textContent = `${progressPercent}%`;

  const menuLabel = document.getElementById('menu-completed-label');
  const menuCircle = document.getElementById('menu-completed-circle');
  if (menuLabel) menuLabel.textContent = `${completedCount} dari 4 Modul Selesai`;
  if (menuCircle) menuCircle.textContent = `${progressPercent}%`;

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
  currentScreen = 1;
  visitedScreens.clear();
  visitedScreens.add(1);
  analyticsData.visitedModules = [];
  saveAnalyticsData(analyticsData);
  navigateTo(1);
  resetSimulation();
  resetPass1Demo();
  resetQuizState();
  soundFX.playBubble(350);
}

// ==========================================
// 5. LAYAR 1: HERO ANIMATED BAR PREVIEW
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
// 6. LAYAR 4: PASS 1 STEP-BY-STEP DEMO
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
  analyticsData.demoInteractions++;
  saveAnalyticsData(analyticsData);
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
// 7. LAYAR 5: SIMULASI INTERAKTIF (SANDBOX)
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

  container.querySelectorAll('.sim-bar-item').forEach((item) => {
    item.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(item.getAttribute('data-sim-idx'));
      handleSimBarClick(idx);
    };
  });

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
    simSelectedIdx = idx;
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
    simSelectedIdx = null;
    soundFX.playBubble(350);
    setSimFeedback('info', 'Pemilihan dibatalkan. Klik balok mana pun untuk mulai membandingkan.');
    renderSimBars();
    return;
  }

  // Check adjacency rule of Bubble Sort & record Learning Data
  const diff = Math.abs(simSelectedIdx - idx);
  if (diff !== 1) {
    analyticsData.simMetrics.adjacencyErrors++;
    saveAnalyticsData(analyticsData);

    soundFX.playWarning();
    setSimFeedback(
      'warning',
      `Aturan Bubble Sort: Anda HANYA boleh membandingkan dua elemen yang bersebelahan! Indeks [${simSelectedIdx}] dan [${idx}] berjauhan (selisih ${diff}).`
    );
    simSelectedIdx = null;
    renderSimBars();
    return;
  }

  simStepCount++;
  analyticsData.simMetrics.totalComparisons++;

  const leftIdx = Math.min(simSelectedIdx, idx);
  const rightIdx = Math.max(simSelectedIdx, idx);
  const leftVal = simArray[leftIdx];
  const rightVal = simArray[rightIdx];

  if (leftVal > rightVal) {
    soundFX.playSwap();
    simArray[leftIdx] = rightVal;
    simArray[rightIdx] = leftVal;
    simSwapCount++;
    analyticsData.simMetrics.validSwaps++;

    const isNowSorted = checkIsSorted(simArray);
    if (isNowSorted) {
      analyticsData.simMetrics.completedSorts++;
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
    analyticsData.simMetrics.unnecessarySwaps++;
    soundFX.playBubble(400);
    setSimFeedback(
      'info',
      `Perbandingan valid: ${leftVal} <= ${rightVal}. Karena nilai sebelah kiri sudah lebih kecil/sama, TIDAK perlu dilakukan pertukaran posisi.`
    );
  }

  saveAnalyticsData(analyticsData);
  simSelectedIdx = null;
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
  soundFX.playBubble(400);
  setSimFeedback('info', 'Larik direset ke kondisi contoh [5, 2, 8, 1, 9].');
  renderSimBars();
}

function provideSimHint() {
  analyticsData.simMetrics.hintsUsed++;
  saveAnalyticsData(analyticsData);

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

  setSimFeedback('success', 'Larik sudah terurut sempurna! Tidak ada pasangan yang perlu ditukar lagi.');
}

function checkIsSorted(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] > arr[i + 1]) return false;
  }
  return true;
}

// ==========================================
// 8. LAYAR 6: KUIS & EVALUASI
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
    topic: 'Hasil Setiap Pass',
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
    topic: 'Kompleksitas O(n²)',
    question: 'Berapakah kompleksitas waktu terburuk (Worst-case Time Complexity) dari algoritma Bubble Sort?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 3,
    explanation:
      'Tepat! Karena terdapat dua perulangan bersarang (nested loops) yang masing-masing berjalan hingga mendekati n kali, kompleksitas waktu kasus terburuk dan rata-ratanya adalah O(n²).',
  },
  {
    topic: 'Analogi Gelembung',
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

  // Record per-question Learning Data
  const qStat = analyticsData.questionStats[quizCurrentIdx];
  if (qStat) {
    qStat.attempts++;
    if (isCorrect) qStat.correct++;
    else qStat.wrong++;
    saveAnalyticsData(analyticsData);
  }

  renderCurrentQuestion();
}

function handleNextQuizQuestion() {
  if (quizCurrentIdx < quizQuestions.length - 1) {
    quizCurrentIdx++;
    quizSelectedOpt = null;
    quizHasChecked = false;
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

  // Record completed quiz attempt to Learning Analytics
  if (!quizAttemptRecorded) {
    quizAttemptRecorded = true;
    const durationSec = Math.max(5, Math.round((Date.now() - quizStartTimestamp) / 1000));
    const nowStr = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    analyticsData.quizAttempts.push({
      attemptNo: analyticsData.quizAttempts.length + 1,
      timestamp: nowStr,
      durationSec,
      correctCount,
      totalQuestions: quizQuestions.length,
      score: percentage,
    });
    saveAnalyticsData(analyticsData);
  }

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
        <button id="btn-result-finish" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white shadow-lg shadow-emerald-500/25 transition-all cursor-pointer">
          <span>Selesai &amp; Sertifikat</span>
        </button>
        <button id="btn-result-analytics" class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 text-xs font-semibold text-indigo-200 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700 rounded-xl transition-colors cursor-pointer">
          <span>Lihat Dashboard Analytics</span>
        </button>
        <button id="btn-result-retake" class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer">
          <span>Uji Kuis Lagi</span>
        </button>
      `;

      document.getElementById('btn-result-finish').onclick = () => {
        soundFX.playSuccess();
        document.getElementById('modal-completion')?.classList.remove('hidden');
      };
      document.getElementById('btn-result-analytics').onclick = () => {
        soundFX.playBubble(480);
        navigateTo(7);
      };
      document.getElementById('btn-result-retake').onclick = () => resetQuizState();
    }
  } else {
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
        'Pemahaman algoritma pengurutan memerlukan visualisasi yang berulang. Buka Dashboard Analytics untuk melihat topik soal yang perlu diperdalam atau ulangi materi konsep.';
    }

    if (actions) {
      actions.innerHTML = `
        <button id="btn-result-analytics" class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20 transition-colors cursor-pointer">
          <span>Analisis Kesalahan di Dashboard</span>
        </button>
        <button id="btn-result-repeat-theory" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold transition-all cursor-pointer">
          <span>Ulangi Materi (Layar 4)</span>
        </button>
        <button id="btn-result-retake" class="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer">
          <span>Coba Kuis Lagi</span>
        </button>
      `;

      document.getElementById('btn-result-analytics').onclick = () => {
        soundFX.playBubble(480);
        navigateTo(7);
      };
      document.getElementById('btn-result-repeat-theory').onclick = () => {
        soundFX.playBubble(420);
        navigateTo(4);
      };
      document.getElementById('btn-result-retake').onclick = () => resetQuizState();
    }
  }
}

function resetQuizState() {
  quizCurrentIdx = 0;
  quizSelectedOpt = null;
  quizHasChecked = false;
  quizAttemptRecorded = false;
  quizStartTimestamp = Date.now();
  quizUserAnswers = new Array(quizQuestions.length).fill(null);
  soundFX.playBubble(400);

  const activeView = document.getElementById('quiz-active-view');
  const resultView = document.getElementById('quiz-result-view');
  const counterBox = document.getElementById('quiz-question-counter-box');
  const reflectionForm = document.getElementById('reflection-form');
  const reflectionSuccess = document.getElementById('reflection-success-box');

  if (activeView) activeView.classList.remove('hidden');
  if (resultView) resultView.classList.add('hidden');
  if (counterBox) counterBox.classList.remove('hidden');
  if (reflectionForm) reflectionForm.classList.remove('hidden');
  if (reflectionSuccess) reflectionSuccess.classList.add('hidden');

  renderCurrentQuestion();
}

// ==========================================
// 9. LAYAR 7: RENDER DASHBOARD ANALYTICS
// ==========================================
function renderAnalyticsDashboard() {
  flushActiveTimeOnTask();

  // 1. DESCRIPTIVE METRICS
  const completedModulesCount = [3, 4, 5, 6].filter((id) => visitedScreens.has(id)).length;
  const completionPct = Math.round((completedModulesCount / 4) * 100);

  const attempts = analyticsData.quizAttempts;
  const totalAttempts = attempts.length;
  const avgScore = totalAttempts
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts)
    : null;
  const bestScore = totalAttempts
    ? Math.max(...attempts.map((a) => a.score))
    : null;

  const tMateri = analyticsData.timeOnTask.materi || 0;
  const tSim = analyticsData.timeOnTask.simulasi || 0;
  const tKuis = analyticsData.timeOnTask.kuis || 0;
  const totalTime = tMateri + tSim + tKuis;

  const sim = analyticsData.simMetrics;
  const simTotalActions = sim.totalComparisons + sim.adjacencyErrors;
  const simValidActions = sim.totalComparisons - sim.unnecessarySwaps;
  const simAccuracyPct = simTotalActions > 0
    ? Math.max(0, Math.round((simValidActions / simTotalActions) * 100))
    : null;

  // Populate KPI Cards
  const sessionBadge = document.getElementById('la-session-badge');
  if (sessionBadge) sessionBadge.textContent = `Sesi Belajar: ${analyticsData.sessionCount}x`;

  const kpiCompText = document.getElementById('la-kpi-completion-text');
  const kpiCompBar = document.getElementById('la-kpi-completion-bar');
  const kpiCompSub = document.getElementById('la-kpi-completion-sub');
  if (kpiCompText) kpiCompText.textContent = `${completionPct}%`;
  if (kpiCompBar) kpiCompBar.style.width = `${completionPct}%`;
  if (kpiCompSub) kpiCompSub.textContent = `${completedModulesCount} dari 4 topik dibuka`;

  const kpiAvg = document.getElementById('la-kpi-avg-score');
  const kpiBest = document.getElementById('la-kpi-best-score');
  const kpiAttSub = document.getElementById('la-kpi-attempts-sub');
  if (kpiAvg) {
    kpiAvg.textContent = avgScore !== null ? `${avgScore}%` : '-';
    kpiAvg.className = `text-2xl font-extrabold font-mono tabular-nums ${
      avgScore === null ? 'text-slate-400' : avgScore >= 80 ? 'text-emerald-400' : 'text-amber-400'
    }`;
  }
  if (kpiBest) kpiBest.textContent = bestScore !== null ? `Tertinggi: ${bestScore}%` : 'Tertinggi: -';
  if (kpiAttSub) {
    kpiAttSub.textContent = totalAttempts > 0
      ? `Total ${totalAttempts} percobaan evaluasi`
      : 'Belum ada percobaan kuis';
  }

  const kpiTime = document.getElementById('la-kpi-total-time');
  const kpiTimeBreak = document.getElementById('la-kpi-time-breakdown');
  if (kpiTime) kpiTime.textContent = formatDuration(totalTime);
  if (kpiTimeBreak) {
    kpiTimeBreak.textContent = `Materi: ${formatDuration(tMateri)} · Simulasi: ${formatDuration(tSim)} · Kuis: ${formatDuration(tKuis)}`;
  }

  const kpiSimAcc = document.getElementById('la-kpi-sim-accuracy');
  const kpiSimHints = document.getElementById('la-kpi-sim-hints');
  const kpiSimSub = document.getElementById('la-kpi-sim-sub');
  if (kpiSimAcc) kpiSimAcc.textContent = simAccuracyPct !== null ? `${simAccuracyPct}%` : '-';
  if (kpiSimHints) kpiSimHints.textContent = `Hint: ${sim.hintsUsed}x`;
  if (kpiSimSub) {
    const totalSimErrors = sim.adjacencyErrors + sim.unnecessarySwaps;
    kpiSimSub.textContent = `${Math.max(0, simValidActions)} langkah tepat · ${totalSimErrors} kesalahan`;
  }

  // 2. RENDER LINE CHART (QUIZ SCORE PROGRESSION)
  renderLineChart(attempts);

  // 3. RENDER BAR CHART (TOPIC ACCURACY)
  renderBarChart(analyticsData.questionStats);

  // 4. RENDER DONUT CHART (SIMULATION PROPORTION)
  renderDonutChart(sim);

  // 5. DIAGNOSTIC & PRESCRIPTIVE ANALYTICS
  renderDiagnosticAndRecommendations({
    completionPct,
    totalAttempts,
    avgScore,
    bestScore,
    tMateri,
    tSim,
    sim,
    questionStats: analyticsData.questionStats,
  });

  // 6. TABLE & REFLECTIONS
  renderAttemptsTable(attempts);
  renderReflectionsLog(analyticsData.reflections);
}

function renderLineChart(attempts) {
  const container = document.getElementById('la-line-chart-container');
  const trendLabel = document.getElementById('la-trend-label');
  if (!container) return;

  if (!attempts || attempts.length === 0) {
    container.innerHTML = `
      <div class="text-center space-y-1">
        <p class="text-xs text-slate-400">Belum ada data skor kuis.</p>
        <p class="text-[11px] text-slate-500">Kerjakan kuis di Layar 6 atau klik "Muat Data Contoh".</p>
      </div>
    `;
    if (trendLabel) trendLabel.textContent = 'Menunggu data kuis';
    return;
  }

  const width = 320;
  const height = 140;
  const padLeft = 28;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 24;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = attempts.map((att, idx) => {
    const x = attempts.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (attempts.length - 1)) * plotW;
    const y = padTop + plotH - (att.score / 100) * plotH;
    return { x, y, score: att.score, label: `P${att.attemptNo}` };
  });

  const kkmY = padTop + plotH - 0.8 * plotH;
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  const circlesSvg = points
    .map(
      (p) => `
      <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
      <text x="${p.x}" y="${p.y - 8}" text-anchor="middle" fill="#E2E8F0" font-size="9" font-family="JetBrains Mono">${p.score}%</text>
      <text x="${p.x}" y="${height - 6}" text-anchor="middle" fill="#94A3B8" font-size="9" font-family="JetBrains Mono">${p.label}</text>
    `
    )
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="w-full h-full overflow-visible">
      <!-- Grid lines -->
      <line x1="${padLeft}" y1="${padTop}" x2="${width - padRight}" y2="${padTop}" stroke="#1E293B" stroke-width="1" />
      <line x1="${padLeft}" y1="${padTop + plotH / 2}" x2="${width - padRight}" y2="${padTop + plotH / 2}" stroke="#1E293B" stroke-width="1" />
      <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padRight}" y2="${padTop + plotH}" stroke="#334155" stroke-width="1" />
      <!-- KKM 80% Dashed Line -->
      <line x1="${padLeft}" y1="${kkmY}" x2="${width - padRight}" y2="${kkmY}" stroke="#10B981" stroke-width="1" stroke-dasharray="3,3" />
      <text x="${padLeft - 4}" y="${padTop + 3}" text-anchor="end" fill="#64748B" font-size="8" font-family="JetBrains Mono">100</text>
      <text x="${padLeft - 4}" y="${kkmY + 3}" text-anchor="end" fill="#10B981" font-size="8" font-family="JetBrains Mono">80</text>
      <text x="${padLeft - 4}" y="${padTop + plotH}" text-anchor="end" fill="#64748B" font-size="8" font-family="JetBrains Mono">0</text>
      <!-- Trend Line -->
      ${points.length > 1 ? `<polyline fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" />` : ''}
      ${circlesSvg}
    </svg>
  `;

  if (trendLabel) {
    if (attempts.length >= 2) {
      const diff = attempts[attempts.length - 1].score - attempts[0].score;
      if (diff > 0) trendLabel.textContent = `Tren: +${diff}% meningkat`;
      else if (diff < 0) trendLabel.textContent = `Tren: ${diff}% menurun`;
      else trendLabel.textContent = 'Tren: Stabil';
    } else {
      trendLabel.textContent = `Skor awal: ${attempts[0].score}%`;
    }
  }
}

function renderBarChart(questionStats) {
  const container = document.getElementById('la-bar-chart-container');
  if (!container) return;

  container.innerHTML = questionStats
    .map((q) => {
      const pct = q.attempts > 0 ? Math.round((q.correct / q.attempts) * 100) : 0;
      let barColor = 'bg-slate-700';
      let labelColor = 'text-slate-400';

      if (q.attempts > 0) {
        if (pct >= 80) {
          barColor = 'bg-emerald-400';
          labelColor = 'text-emerald-400';
        } else if (pct >= 50) {
          barColor = 'bg-amber-400';
          labelColor = 'text-amber-400';
        } else {
          barColor = 'bg-rose-400';
          labelColor = 'text-rose-400';
        }
      }

      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-[11px]">
            <span class="text-slate-200 font-medium truncate pr-2">S${q.qIndex + 1}. ${q.topic}</span>
            <span class="font-mono ${labelColor} shrink-0">${q.attempts > 0 ? `${pct}% (${q.correct}/${q.attempts})` : 'Belum dijawab'}</span>
          </div>
          <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full ${barColor} rounded-full transition-all duration-300" style="width: ${q.attempts > 0 ? Math.max(6, pct) : 0}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderDonutChart(sim) {
  const container = document.getElementById('la-donut-chart-container');
  const legend = document.getElementById('la-donut-legend');
  if (!container || !legend) return;

  const validSwaps = sim.validSwaps || 0;
  const adjErrors = sim.adjacencyErrors || 0;
  const unnecSwaps = sim.unnecessarySwaps || 0;
  const total = validSwaps + adjErrors + unnecSwaps;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    container.innerHTML = `
      <div class="relative w-24 h-24 flex items-center justify-center">
        <svg viewBox="0 0 100 100" class="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="#1E293B" stroke-width="12" />
        </svg>
        <span class="absolute text-xs font-mono text-slate-400">0 aksi</span>
      </div>
    `;
    legend.innerHTML = `<p class="text-slate-500 text-center">Belum ada interaksi simulasi.</p>`;
    return;
  }

  const validLen = (validSwaps / total) * circumference;
  const unnecLen = (unnecSwaps / total) * circumference;
  const adjLen = (adjErrors / total) * circumference;

  container.innerHTML = `
    <div class="relative w-28 h-28 flex items-center justify-center">
      <svg viewBox="0 0 100 100" class="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="#1E293B" stroke-width="12" />
        <!-- Valid Swaps (Emerald) -->
        <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="#34D399" stroke-width="12"
          stroke-dasharray="${validLen} ${circumference}" stroke-dashoffset="0" />
        <!-- Unnecessary Swaps (Amber) -->
        <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="#FBBF24" stroke-width="12"
          stroke-dasharray="${unnecLen} ${circumference}" stroke-dashoffset="${-validLen}" />
        <!-- Adjacency Errors (Rose) -->
        <circle cx="50" cy="50" r="${radius}" fill="transparent" stroke="#F43F5E" stroke-width="12"
          stroke-dasharray="${adjLen} ${circumference}" stroke-dashoffset="${-(validLen + unnecLen)}" />
      </svg>
      <div class="absolute text-center">
        <span class="text-sm font-extrabold font-mono text-white block">${total}</span>
        <span class="text-[9px] text-slate-400">Aksi</span>
      </div>
    </div>
  `;

  legend.innerHTML = `
    <div class="flex items-center justify-between">
      <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-400"></span>Swap Tepat</span>
      <span class="font-mono text-emerald-300">${validSwaps}</span>
    </div>
    <div class="flex items-center justify-between">
      <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-400"></span>Sudah Terurut</span>
      <span class="font-mono text-amber-300">${unnecSwaps}</span>
    </div>
    <div class="flex items-center justify-between">
      <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-rose-400"></span>Salah Jarak Indeks</span>
      <span class="font-mono text-rose-300">${adjErrors}</span>
    </div>
  `;
}

function renderDiagnosticAndRecommendations(ctx) {
  const diagContainer = document.getElementById('la-diagnostic-list');
  const recContainer = document.getElementById('la-recommendation-list');
  if (!diagContainer || !recContainer) return;

  const diagnostics = [];
  const recommendations = [];

  // Analyze hardest quiz topic
  const answeredTopics = ctx.questionStats.filter((q) => q.attempts > 0);
  const weakTopics = answeredTopics
    .map((q) => ({ ...q, accuracy: Math.round((q.correct / q.attempts) * 100) }))
    .filter((q) => q.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy);

  if (weakTopics.length > 0) {
    const hardest = weakTopics[0];
    diagnostics.push({
      level: 'warning',
      title: `Kesulitan Terdeteksi pada Topik "${hardest.topic}" (Akurasi ${hardest.accuracy}%)`,
      desc: `Dari ${hardest.attempts} percobaan pada soal topik ini, terdapat ${hardest.wrong} jawaban kurang tepat. Konsep ini menjadi penghambat utama capaian skor.`,
    });

    const targetScreen = hardest.topic.includes('Kompleksitas') ? 3 : 4;
    const targetLabel = targetScreen === 3 ? 'Buka Tujuan & Kompleksitas (Layar 3)' : 'Pelajari Ulang Konsep & Pass (Layar 4)';
    recommendations.push({
      priority: 'Prioritas Utama',
      text: `Tinjau kembali materi "${hardest.topic}" sebelum mengulang kuis agar kesalahan yang sama tidak berulang.`,
      navTarget: targetScreen,
      btnText: targetLabel,
    });
  }

  // Analyze simulation mistakes
  if (ctx.sim.adjacencyErrors > 0) {
    diagnostics.push({
      level: 'warning',
      title: `Miskonsepsi Aturan Elemen Bersebelahan (${ctx.sim.adjacencyErrors}x Kesalahan)`,
      desc: 'Peserta didik sempat memilih dua balok yang tidak bersebelahan. Pada Bubble Sort, perbandingan hanya sah dilakukan antara indeks [j] dan [j+1].',
    });
    recommendations.push({
      priority: 'Latihan Prosedural',
      text: 'Latih kembali penukaran langkah demi langkah di Simulasi Interaktif dengan fokus pada pasangan indeks bersebelahan.',
      navTarget: 5,
      btnText: 'Praktik di Simulasi (Layar 5)',
    });
  }

  if (ctx.sim.unnecessarySwaps >= 2) {
    diagnostics.push({
      level: 'info',
      title: `Keraguan pada Syarat Pertukaran (${ctx.sim.unnecessarySwaps}x Klik Elemen Sudah Urut)`,
      desc: 'Terdeteksi beberapa kali memilih pasangan yang nilainya sudah urut menaik (kiri <= kanan). Pertukaran hanya dilakukan jika nilai kiri > kanan.',
    });
  }

  // Analyze context: high completion / fast time vs low score (Pert-13 principle)
  if (ctx.totalAttempts > 0 && ctx.avgScore < 80 && ctx.tMateri < 25) {
    diagnostics.push({
      level: 'info',
      title: 'Durasi Eksplorasi Materi Relatif Singkat',
      desc: `Waktu belajar pada modul konsep tercatat ${formatDuration(ctx.tMateri)}, sehingga bagian animasi Pass 1 kemungkinan dilewati terlalu cepat sebelum mengerjakan kuis.`,
    });
    recommendations.push({
      priority: 'Pendalaman Visual',
      text: 'Jalankan animasi "Putar Demo" pada Layar 4 hingga Pass 1 selesai untuk mengamati pergeseran tiap elemen.',
      navTarget: 4,
      btnText: 'Jalankan Demo Pass 1 (Layar 4)',
    });
  }

  // Fallback positive / initial states
  if (diagnostics.length === 0) {
    if (ctx.totalAttempts === 0 && ctx.sim.totalComparisons === 0) {
      diagnostics.push({
        level: 'neutral',
        title: 'Belum Ada Pola Kesalahan Terdeteksi',
        desc: 'Sistem siap menganalisis penyebab kesulitan begitu Anda mulai mencoba Simulasi Interaktif atau mengerjakan Kuis Evaluasi.',
      });
      recommendations.push({
        priority: 'Langkah Awal',
        text: 'Mulai dengan mempelajari konsep dasar dan jalankan simulasi interaktif untuk merekam profil belajar Anda.',
        navTarget: 4,
        btnText: 'Mulai dari Konsep (Layar 4)',
      });
    } else {
      diagnostics.push({
        level: 'good',
        title: 'Pemahaman Konseptual & Prosedural Selaras',
        desc: 'Tidak ditemukan kesalahan berulang yang signifikan. Akurasi langkah simulasi dan hasil evaluasi menunjukkan penguasaan materi yang baik.',
      });
      recommendations.push({
        priority: 'Pengayaan',
        text: 'Coba fitur "Acak Angka Baru" pada Simulasi Interaktif untuk menguji ketelitian pada susunan data acak tanpa menggunakan tombol Hint.',
        navTarget: 5,
        btnText: 'Tantangan Array Acak (Layar 5)',
      });
    }
  }

  diagContainer.innerHTML = diagnostics
    .map((d) => {
      const borderStyle =
        d.level === 'warning'
          ? 'border-amber-800/70 bg-amber-950/30'
          : d.level === 'good'
          ? 'border-emerald-800/70 bg-emerald-950/30'
          : 'border-slate-800 bg-slate-950/70';
      const titleColor =
        d.level === 'warning'
          ? 'text-amber-300'
          : d.level === 'good'
          ? 'text-emerald-300'
          : 'text-sky-300';

      return `
        <div class="p-3.5 rounded-xl border ${borderStyle} space-y-1">
          <div class="text-xs font-bold ${titleColor}">${d.title}</div>
          <p class="text-xs text-slate-300 leading-relaxed">${d.desc}</p>
        </div>
      `;
    })
    .join('');

  recContainer.innerHTML = recommendations
    .map(
      (r) => `
      <div class="p-3.5 rounded-xl border border-slate-800 bg-slate-950/70 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300">${r.priority}</span>
        </div>
        <p class="text-xs text-slate-200 leading-relaxed">${r.text}</p>
        <button data-rec-nav="${r.navTarget}" class="la-rec-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors cursor-pointer">
          <span>${r.btnText}</span>
          <span>→</span>
        </button>
      </div>
    `
    )
    .join('');

  recContainer.querySelectorAll('.la-rec-btn').forEach((btn) => {
    btn.onclick = () => {
      const target = Number(btn.getAttribute('data-rec-nav'));
      soundFX.playBubble(460);
      navigateTo(target);
    };
  });
}

function renderAttemptsTable(attempts) {
  const tbody = document.getElementById('la-attempts-table-body');
  if (!tbody) return;

  if (!attempts || attempts.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="py-6 text-center text-slate-500 text-xs">
          Belum ada riwayat percobaan kuis yang tercatat.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = [...attempts]
    .reverse()
    .map((att) => {
      const passed = att.score >= 80;
      const statusBadge = passed
        ? '<span class="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 text-[10px] font-semibold">Kompeten</span>'
        : '<span class="px-2 py-0.5 rounded-full bg-amber-950 border border-amber-700 text-amber-300 text-[10px] font-semibold">Perlu Penguatan</span>';

      return `
        <tr class="hover:bg-slate-800/40 transition-colors">
          <td class="py-2.5 px-3 font-mono font-semibold text-sky-300">#${att.attemptNo}</td>
          <td class="py-2.5 px-3 text-slate-400">${att.timestamp}</td>
          <td class="py-2.5 px-3 font-mono">${formatDuration(att.durationSec)}</td>
          <td class="py-2.5 px-3 font-mono">${att.correctCount}/${att.totalQuestions}</td>
          <td class="py-2.5 px-3 font-mono font-bold ${passed ? 'text-emerald-400' : 'text-amber-400'}">${att.score}%</td>
          <td class="py-2.5 px-3">${statusBadge}</td>
        </tr>
      `;
    })
    .join('');
}

function renderReflectionsLog(reflections) {
  const container = document.getElementById('la-reflections-list');
  if (!container) return;

  if (!reflections || reflections.length === 0) {
    container.innerHTML = `
      <div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-500">
        Belum ada catatan refleksi tersimpan.
      </div>
    `;
    return;
  }

  container.innerHTML = [...reflections]
    .reverse()
    .map(
      (ref) => `
      <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
        <div class="text-[10px] font-mono text-indigo-400">${ref.timestamp}</div>
        <p class="text-xs text-slate-200 italic leading-relaxed">"${ref.text}"</p>
      </div>
    `
    )
    .join('');
}

function loadDemoAnalyticsPreset() {
  analyticsData = {
    sessionCount: 3,
    visitedModules: [3, 4, 5, 6],
    timeOnTask: {
      materi: 145,
      simulasi: 110,
      kuis: 95,
    },
    demoInteractions: 4,
    simMetrics: {
      totalComparisons: 14,
      validSwaps: 11,
      adjacencyErrors: 2,
      unnecessarySwaps: 3,
      hintsUsed: 1,
      completedSorts: 2,
    },
    questionStats: [
      { qIndex: 0, topic: 'Prinsip Dasar', attempts: 2, correct: 2, wrong: 0 },
      { qIndex: 1, topic: 'Kondisi Swap', attempts: 2, correct: 2, wrong: 0 },
      { qIndex: 2, topic: 'Hasil Setiap Pass', attempts: 2, correct: 1, wrong: 1 },
      { qIndex: 3, topic: 'Kompleksitas O(n²)', attempts: 2, correct: 0, wrong: 2 },
      { qIndex: 4, topic: 'Analogi Gelembung', attempts: 2, correct: 2, wrong: 0 },
    ],
    quizAttempts: [
      {
        attemptNo: 1,
        timestamp: '26 Nov, 19:15',
        durationSec: 52,
        correctCount: 3,
        totalQuestions: 5,
        score: 60,
      },
      {
        attemptNo: 2,
        timestamp: '27 Nov, 20:05',
        durationSec: 43,
        correctCount: 4,
        totalQuestions: 5,
        score: 80,
      },
    ],
    reflections: [
      {
        timestamp: '27 Nov, 20:06',
        text: 'Saya sekarang paham bahwa elemen terbesar mengapung ke ujung kanan pada setiap pass, namun saya perlu memperdalam analisis kompleksitas O(n²).',
      },
    ],
  };

  [1, 3, 4, 5, 6, 7].forEach((id) => visitedScreens.add(id));
  saveAnalyticsData(analyticsData);
  updateMenuBadges();
  renderAnalyticsDashboard();
  soundFX.playSuccess();
}

function exportAnalyticsJSON() {
  const payload = {
    exportedAt: new Date().toISOString(),
    application: 'Media Pembelajaran Interaktif Bubble Sort',
    analytics: analyticsData,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'learning-analytics-bubble-sort.json';
  a.click();
  URL.revokeObjectURL(url);
  soundFX.playBubble(520);
}

// ==========================================
// 10. INITIALIZATION & EVENT LISTENERS
// ==========================================
let appInitialized = false;

function initApp() {
  if (appInitialized) return;
  appInitialized = true;

  incrementSessionOnLoad();

  // Periodic Time-on-Task tracker (every 5 seconds)
  setInterval(() => {
    flushActiveTimeOnTask();
    if (currentScreen === 7) {
      const kpiTime = document.getElementById('la-kpi-total-time');
      const kpiTimeBreak = document.getElementById('la-kpi-time-breakdown');
      const tM = analyticsData.timeOnTask.materi || 0;
      const tS = analyticsData.timeOnTask.simulasi || 0;
      const tK = analyticsData.timeOnTask.kuis || 0;
      if (kpiTime) kpiTime.textContent = formatDuration(tM + tS + tK);
      if (kpiTimeBreak) {
        kpiTimeBreak.textContent = `Materi: ${formatDuration(tM)} · Simulasi: ${formatDuration(tS)} · Kuis: ${formatDuration(tK)}`;
      }
    }
  }, 5000);

  window.addEventListener('beforeunload', flushActiveTimeOnTask);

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
      soundFX.playSuccess();
      navigateTo(2);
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
      if (window.confirm('Reset progres navigasi dan mulai ulang modul pembelajaran Bubble Sort?')) {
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
        analyticsData.demoInteractions++;
        saveAnalyticsData(analyticsData);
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
    demoResetBtn.onclick = () => resetPass1Demo();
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

      const text = input.value.trim();
      const nowStr = new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
      analyticsData.reflections.push({ timestamp: nowStr, text });
      saveAnalyticsData(analyticsData);

      soundFX.playSuccess();
      const successBox = document.getElementById('reflection-success-box');
      const quote = document.getElementById('reflection-saved-quote');
      if (quote) quote.textContent = `"${text}"`;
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
  const modalCloseAnalytics = document.getElementById('modal-close-analytics-btn');
  if (modalCloseAnalytics) {
    modalCloseAnalytics.onclick = () => {
      document.getElementById('modal-completion')?.classList.add('hidden');
      navigateTo(7);
    };
  }

  const modalCloseMenu = document.getElementById('modal-close-menu-btn');
  if (modalCloseMenu) {
    modalCloseMenu.onclick = () => {
      document.getElementById('modal-completion')?.classList.add('hidden');
      navigateTo(2);
    };
  }

  const modalCloseHome = document.getElementById('modal-close-home-btn');
  if (modalCloseHome) {
    modalCloseHome.onclick = () => {
      document.getElementById('modal-completion')?.classList.add('hidden');
      navigateTo(1);
    };
  }

  // Learning Analytics Dashboard Toolbar Controls
  const laSeedBtn = document.getElementById('la-seed-demo-btn');
  if (laSeedBtn) {
    laSeedBtn.onclick = () => loadDemoAnalyticsPreset();
  }

  const laExportBtn = document.getElementById('la-export-json-btn');
  if (laExportBtn) {
    laExportBtn.onclick = () => exportAnalyticsJSON();
  }

  const laResetBtn = document.getElementById('la-reset-btn');
  if (laResetBtn) {
    laResetBtn.onclick = () => {
      if (window.confirm('Hapus semua riwayat Learning Analytics yang tersimpan di browser ini?')) {
        analyticsData = createDefaultAnalyticsState();
        visitedScreens.clear();
        visitedScreens.add(1);
        visitedScreens.add(7);
        saveAnalyticsData(analyticsData);
        updateMenuBadges();
        renderAnalyticsDashboard();
        soundFX.playBubble(350);
      }
    };
  }

  // Initialize Hero, Demo, Simulation, Quiz, and Badges
  startHeroDemo();
  renderDemoBars();
  renderSimBars();
  renderCurrentQuestion();
  updateMenuBadges();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

window.addEventListener('load', () => {
  if (!appInitialized) {
    initApp();
  } else {
    renderHeroBars();
  }
});