const CONFIG = window.LEARNING_ANALYTICS_CONFIG || {};
const STORAGE_KEY = CONFIG.storageKey || 'bubbleSortLearningAnalyticsV1';
const SESSION_STORAGE_KEY = 'bubbleSortLearningSessionV1';

function createId(prefix) {
  const randomPart = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${randomPart}`;
}

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeSession(value) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage may be unavailable in private browsing; analytics still works for this page.
  }
}

function saveLocalEvent(event) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    existing.push(event);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(-500)));
  } catch {
    // Local backup is optional; remote delivery is attempted independently.
  }
}

const state = {
  studentId: '',
  sessionId: '',
  currentScreen: null,
  screenStartedAt: null,
  pausedAt: null
};

const analytics = {
  get studentId() {
    return state.studentId;
  },

  get sessionId() {
    return state.sessionId;
  },

  get isConfigured() {
    return Boolean(CONFIG.appsScriptUrl && /^https:\/\//i.test(CONFIG.appsScriptUrl));
  },

  restoreStudentId() {
    const saved = readSession();
    return typeof saved.studentId === 'string' ? saved.studentId : '';
  },

  startSession(rawStudentId) {
    const studentId = String(rawStudentId || '').trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,20}$/.test(studentId)) {
      throw new Error('Kode peserta harus 3–20 karakter dan hanya berisi huruf, angka, garis bawah, atau tanda hubung.');
    }

    const saved = readSession();
    const sameStudent = saved.studentId === studentId && saved.sessionId;
    state.studentId = studentId;
    state.sessionId = sameStudent ? saved.sessionId : createId('BSSESSION');
    state.currentScreen = null;
    state.screenStartedAt = null;
    state.pausedAt = null;
    writeSession({ studentId, sessionId: state.sessionId });

    this.track(sameStudent ? 'session_resumed' : 'session_started', {
      project: CONFIG.projectName || 'Media Pembelajaran Bubble Sort'
    });
    this.setScreen(1);
    return state.sessionId;
  },

  track(eventName, details = {}) {
    if (!state.studentId || !state.sessionId) return null;

    const payload = {
      eventId: createId('EVT'),
      timestamp: new Date().toISOString(),
      studentId: state.studentId,
      sessionId: state.sessionId,
      event: eventName,
      screen: state.currentScreen || '',
      project: CONFIG.projectName || 'Media Pembelajaran Bubble Sort',
      ...details
    };

    saveLocalEvent(payload);
    this.send(payload);
    return payload;
  },

  send(payload) {
    const endpoint = CONFIG.appsScriptUrl;
    if (!endpoint || !/^https:\/\//i.test(endpoint)) return;

    // Apps Script web apps commonly redirect. A simple text/plain POST avoids CORS preflight.
    // The response is intentionally opaque; delivery status is also visible in the Google Sheet.
    fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {
      // Keep the local event copy for troubleshooting if the network is unavailable.
    });
  },

  setScreen(screenId) {
    if (!state.studentId) return;
    const now = Date.now();
    if (state.currentScreen !== null && state.screenStartedAt !== null) {
      const durationSeconds = Math.max(0, Math.round((now - state.screenStartedAt) / 1000));
      if (durationSeconds > 0) {
        this.track('screen_duration', {
          screen: state.currentScreen,
          module: screenLabel(state.currentScreen),
          durationSeconds
        });
      }
    }
    state.currentScreen = Number(screenId);
    state.screenStartedAt = now;
    state.pausedAt = null;
    this.track('screen_open', {
      screen: state.currentScreen,
      module: screenLabel(state.currentScreen)
    });
  },

  pauseScreenTimer() {
    if (!state.studentId || state.screenStartedAt === null || state.pausedAt !== null) return;
    const now = Date.now();
    const durationSeconds = Math.max(0, Math.round((now - state.screenStartedAt) / 1000));
    if (durationSeconds > 0) {
      this.track('screen_duration', {
        screen: state.currentScreen,
        module: screenLabel(state.currentScreen),
        durationSeconds
      });
    }
    state.pausedAt = now;
    state.screenStartedAt = null;
  },

  resumeScreenTimer() {
    if (!state.studentId || state.pausedAt === null) return;
    state.screenStartedAt = Date.now();
    state.pausedAt = null;
  },

  finishSession() {
    if (!state.studentId) return;
    this.pauseScreenTimer();
    this.track('session_page_exit');
  }
};

function screenLabel(screenId) {
  const labels = {
    1: 'Pembuka',
    2: 'Peta Materi',
    3: 'Tujuan Pembelajaran',
    4: 'Konsep Bubble Sort',
    5: 'Simulasi Interaktif',
    6: 'Kuis dan Evaluasi'
  };
  return labels[Number(screenId)] || `Layar ${screenId}`;
}

window.addEventListener('pagehide', () => analytics.finishSession());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) analytics.pauseScreenTimer();
  else analytics.resumeScreenTimer();
});

export { analytics };
