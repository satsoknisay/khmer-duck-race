(() => {
  "use strict";

  const STORAGE_KEY = "duck_race_khmer_v1";

  const PRESET_KHMER_NAMES = [
    "សុខា",
    "ដារ៉ា",
    "ស្រីនាថ",
    "វិចិត្រ",
    "បុប្ផា",
    "រតនា",
    "សុវណ្ណ",
    "ចន្ទ្រា",
    "ពិសិដ្ឋ",
    "ម៉ាលីស",
  ];

  const PRESET_QUIZ = {
    math: [
      "7 × 8 = ? | 56",
      "12 × 6 = ? | 72",
      "45 + 37 = ? | 82",
      "100 - 38 = ? | 62",
      "81 ÷ 9 = ? | 9",
      "15 × 4 = ? | 60",
      "9 × 9 = ? | 81",
      "64 ÷ 8 = ? | 8",
    ],
    general: [
      "រាជធានីរបស់ប្រទេសកម្ពុជាឈ្មោះអ្វី? | ភ្នំពេញ",
      "ប្រាសាទអង្គរវត្តស្ថិតនៅខេត្តណា? | ខេត្តសៀមរាប",
      "ទន្លេដែលវែងជាងគេនៅកម្ពុជាគឺទន្លេអ្វី? | ទន្លេមេគង្គ",
      "ភពដែលជិតព្រះអាទិត្យបំផុតគឺភពអ្វី? | ភពពុធ",
      "មួយឆ្នាំមានប៉ុន្មានខែ? | 12 ខែ",
      "ទឹកកករលាយក្លាយជាអ្វី? | ទឹក",
    ],
    english: [
      "ពាក្យ «Apple» ប្រែជាខ្មែរថាអ្វី? | ផ្លែប៉ោម",
      "ពាក្យ «Library» ប្រែជាខ្មែរថាអ្វី? | បណ្ណាល័យ",
      "ពាក្យ «Teacher» ប្រែជាខ្មែរថាអ្វី? | គ្រូបង្រៀន",
      "ពាក្យ «Friend» ប្រែជាខ្មែរថាអ្វី? | មិត្តភក្តិ",
      "ពាក្យ «Book» ប្រែជាខ្មែរថាអ្វី? | សៀវភៅ",
      "ពាក្យ «Happy» ប្រែជាខ្មែរថាអ្វី? | សប្បាយរីករាយ",
    ],
  };

  const DUCK_PALETTE = [
    "#ffd43b",
    "#ff6b6b",
    "#4dabf7",
    "#51cf66",
    "#ff922b",
    "#cc5de8",
    "#20c997",
    "#f06595",
    "#748ffc",
    "#a9e34b",
    "#38d9a9",
    "#ffa94d",
  ];

  const HAT_TYPES = ["none", "cap", "bow", "sunglasses", "party", "crown"];

  const ICONS = {
    play: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"></polygon></svg>`,
    pause: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none"></rect><rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none"></rect></svg>`,
    clock: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>`,
    soundOn: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`,
    soundOff: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`,
    expand: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M21 8V5a2 2 0 0 0-2-2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path><path d="M16 21h3a2 2 0 0 0 2-2v-3"></path></svg>`,
    compress: `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"></path><path d="M21 8h-3a2 2 0 0 1-2-2V3"></path><path d="M3 16h3a2 2 0 0 1 2 2v3"></path><path d="M16 21v-3a2 2 0 0 1 2-2h3"></path></svg>`,
  };

  function setSoundIcon(enabled) {
    soundIcon.innerHTML = enabled ? ICONS.soundOn : ICONS.soundOff;
  }

  // State
  const defaultState = {
    names: [...PRESET_KHMER_NAMES],
    duration: 15,
    duckStyle: "classic",
    countdown: true,
    autoRemove: false,
    showNumbers: true,
    soundEnabled: true,
    quizMode: false,
    questionsRaw: PRESET_QUIZ.math.join("\n"),
    scores: {},
    history: [],
  };

  let state = loadState();
  let apiAvailable = false;
  let quizPresets = structuredClone(PRESET_QUIZ);

  function questionsToText(items) {
    if (!Array.isArray(items)) return "";
    return items
      .map((item) => {
        if (typeof item === "string") return item;
        return item.a ? `${item.q} | ${item.a}` : item.q;
      })
      .join("\n");
  }

  async function apiRequest(url, options = {}) {
    if (!window.location.protocol.startsWith("http")) return null;
    try {
      const res = await fetch(url, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options,
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async function loadStateFromServer() {
    const data = await apiRequest("/api/state");
    if (!data) {
      apiAvailable = false;
      return;
    }
    apiAvailable = true;
    if (data.settings && typeof data.settings === "object") {
      state.duration = Number(data.settings.duration) || state.duration;
      state.duckStyle = data.settings.duckStyle || state.duckStyle;
      state.countdown = Boolean(data.settings.countdown);
      state.autoRemove = Boolean(data.settings.autoRemove);
      state.showNumbers = Boolean(data.settings.showNumbers);
      state.soundEnabled = Boolean(data.settings.soundEnabled);
      state.quizMode = Boolean(data.settings.quizMode);
    }
    if (Array.isArray(data.names) && data.names.length >= 2) {
      state.names = data.names;
    }
    if (Array.isArray(data.questions)) {
      state.questionsRaw = questionsToText(data.questions);
    }
    if (data.presets && typeof data.presets === "object") {
      for (const [k, v] of Object.entries(data.presets)) {
        if (Array.isArray(v)) {
          quizPresets[k] = v.map((item) => (item.a ? `${item.q} | ${item.a}` : item.q));
        }
      }
    }
    if (data.scores && typeof data.scores === "object") {
      state.scores = data.scores;
    }
    if (Array.isArray(data.history)) {
      state.history = data.history;
    }
    saveState();
    setSoundIcon(state.soundEnabled);
    initDucks();
  }

  function syncSettingsToServer() {
    if (!apiAvailable) return;
    apiRequest("/api/settings", {
      method: "PUT",
      body: JSON.stringify({
        duration: state.duration,
        duckStyle: state.duckStyle,
        countdown: state.countdown,
        autoRemove: state.autoRemove,
        showNumbers: state.showNumbers,
        soundEnabled: state.soundEnabled,
        quizMode: state.quizMode,
      }),
    });
  }

  function syncPlayersToServer() {
    if (!apiAvailable) return;
    apiRequest("/api/players", {
      method: "PUT",
      body: JSON.stringify({ names: state.names }),
    });
  }

  function syncQuestionsToServer() {
    if (!apiAvailable) return;
    apiRequest("/api/questions", {
      method: "PUT",
      body: JSON.stringify({ questions: parseQuestions(state.questionsRaw) }),
    });
  }

  function syncRaceResultToServer(entry) {
    if (!apiAvailable) return;
    apiRequest("/api/race-result", {
      method: "POST",
      body: JSON.stringify(entry),
    }).then((res) => {
      if (res && res.ok) {
        state.history = res.history;
        state.scores = res.scores;
        saveState();
      }
    });
  }

  function syncScoreToServer(name, delta) {
    if (!apiAvailable) return;
    apiRequest("/api/score", {
      method: "POST",
      body: JSON.stringify({ name, delta }),
    }).then((res) => {
      if (res && res.ok && res.scores) {
        state.scores = res.scores;
        saveState();
      }
    });
  }

  function syncClearHistoryToServer() {
    if (!apiAvailable) return;
    apiRequest("/api/history", { method: "DELETE" });
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return structuredClone(defaultState);
      return {
        ...structuredClone(defaultState),
        ...saved,
        names: Array.isArray(saved.names) && saved.names.length >= 2 ? saved.names : [...PRESET_KHMER_NAMES],
        scores: saved.scores && typeof saved.scores === "object" ? saved.scores : {},
        history: Array.isArray(saved.history) ? saved.history : [],
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }

  // DOM Elements
  const canvas = document.getElementById("raceCanvas");
  const ctx = canvas.getContext("2d");
  const confettiCanvas = document.getElementById("confettiCanvas");
  const cctx = confettiCanvas.getContext("2d");

  const timerPill = document.getElementById("timerPill");
  const timerDisplay = document.getElementById("timerDisplay");
  const duckCountDisplay = document.getElementById("duckCountDisplay");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const mctx = minimapCanvas.getContext("2d");
  const leaderBanner = document.getElementById("leaderBanner");
  const leaderName = document.getElementById("leaderName");
  const countdownOverlay = document.getElementById("countdownOverlay");
  const countdownText = document.getElementById("countdownText");
  const toastEl = document.getElementById("toast");

  const startBtn = document.getElementById("startBtn");
  const startBtnIcon = document.getElementById("startBtnIcon");
  const startBtnLabel = document.getElementById("startBtnLabel");
  const resetBtn = document.getElementById("resetBtn");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const durChips = [...document.querySelectorAll(".dur-chip")];

  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundIcon = document.getElementById("soundIcon");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const fullscreenIcon = document.getElementById("fullscreenIcon");
  const settingsBtn = document.getElementById("settingsBtn");
  const leaderboardBtn = document.getElementById("leaderboardBtn");

  const settingsModal = document.getElementById("settingsModal");
  const namesInput = document.getElementById("namesInput");
  const namesCountHint = document.getElementById("namesCountHint");
  const durationInput = document.getElementById("durationInput");
  const countdownToggle = document.getElementById("countdownToggle");
  const autoRemoveToggle = document.getElementById("autoRemoveToggle");
  const showNumbersToggle = document.getElementById("showNumbersToggle");
  const quizModeToggle = document.getElementById("quizModeToggle");
  const questionsInput = document.getElementById("questionsInput");
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");

  const winnerModal = document.getElementById("winnerModal");
  const winnerDuckPreview = document.getElementById("winnerDuckPreview");
  const winnerTitle = document.getElementById("winnerTitle");
  const winnerMeta = document.getElementById("winnerMeta");
  const podiumStrip = document.getElementById("podiumStrip");
  const winnerQuizCard = document.getElementById("winnerQuizCard");
  const quizQuestionText = document.getElementById("quizQuestionText");
  const quizAnswerBox = document.getElementById("quizAnswerBox");
  const quizAnswerText = document.getElementById("quizAnswerText");
  const revealAnswerBtn = document.getElementById("revealAnswerBtn");
  const markCorrectBtn = document.getElementById("markCorrectBtn");
  const markWrongBtn = document.getElementById("markWrongBtn");
  const removeWinnerBtn = document.getElementById("removeWinnerBtn");
  const raceAgainBtn = document.getElementById("raceAgainBtn");

  const leaderboardModal = document.getElementById("leaderboardModal");
  const scoresList = document.getElementById("scoresList");
  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");

  // Audio Engine (Web Audio API - zero external files)
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.lastQuack = 0;
    }

    ensure() {
      if (!state.soundEnabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    beep(freq = 520, duration = 0.14, type = "sine", volume = 0.18) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    whistle() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1750, now);
      osc.frequency.linearRampToValueAtTime(2250, now + 0.12);
      lfo.frequency.setValueAtTime(34, now);
      lfoGain.gain.setValueAtTime(75, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.03);
      gain.gain.setValueAtTime(0.16, now + 0.34);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.5);
      lfo.stop(now + 0.5);
    }

    quack(pitchScale = 1) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      if (now - this.lastQuack < 0.25) return;
      this.lastQuack = now;

      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();

      osc.type = "sawtooth";
      const startF = 520 * pitchScale;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.62, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.78, now + 0.13);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.48, now + 0.22);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100 * pitchScale, now);
      filter.Q.setValueAtTime(3.2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    fanfare() {
      const ac = this.ensure();
      if (!ac) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        setTimeout(() => this.beep(f, 0.28 + (idx === 3 ? 0.35 : 0), "triangle", 0.18), idx * 120);
      });
      setTimeout(() => this.quack(1.12), 540);
      setTimeout(() => this.quack(0.96), 810);
    }

    correct() {
      this.beep(660, 0.12, "triangle", 0.16);
      setTimeout(() => this.beep(880, 0.25, "triangle", 0.18), 100);
    }

    wrong() {
      this.beep(280, 0.18, "sawtooth", 0.09);
      setTimeout(() => this.beep(220, 0.24, "sawtooth", 0.09), 140);
    }
  }

  const sfx = new SoundEngine();

  // Race Variables
  let ducks = [];
  const MAX_PLAYERS = 150;
  const PACK_MODE_THRESHOLD = 30;

  let particles = [];
  let confetti = [];
  let sceneries = [];
  let minimapW = 300;
  let minimapH = 22;
  let hoveredDuckId = -1;
  let topLeaderIds = new Set();

  function isPackMode() {
    return ducks.length > PACK_MODE_THRESHOLD;
  }

  let phase = "idle"; // idle | countdown | racing | paused | finished
  let elapsed = 0;
  let lastFrameTime = performance.now();
  let waterScroll = 0;
  let cameraX = 0;
  let trackLength = 2400;
  let worldStartX = 150;
  let bankTop = 64;
  let bankBottom = 64;
  let width = 1280;
  let height = 720;
  let currentWinner = null;
  let winnerRemoved = false;
  let currentQuizAnswered = false;
  let countdownTimerId = null;
  let toastTimerId = null;
  let finishOrder = [];

  // Helpers
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function formatTimer(seconds) {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = Math.floor(clamped % 60);
    const tenths = Math.floor((clamped - Math.floor(clamped)) * 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  function parseLines(raw) {
    return raw
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function parseQuestions(raw) {
    return parseLines(raw).map((line) => {
      const idx = line.indexOf("|");
      if (idx === -1) return { q: line, a: "" };
      return {
        q: line.slice(0, idx).trim(),
        a: line.slice(idx + 1).trim(),
      };
    });
  }

  function hashColor(index) {
    return DUCK_PALETTE[index % DUCK_PALETTE.length];
  }

  function updateTrackMetrics() {
    const speedPerSec = 190;
    trackLength = Math.max(width * 1.15, Math.min(6200, state.duration * speedPerSec));
    worldStartX = Math.max(190, Math.min(240, width * 0.19));
  }

  function buildScenery() {
    sceneries = [];
    const totalW = worldStartX + trackLength + 600;
    const step = 110;
    for (let x = -120; x < totalW; x += step + Math.random() * 65) {
      sceneries.push({
        x,
        side: Math.random() > 0.5 ? "top" : "bottom",
        kind: Math.random() > 0.45 ? "bush" : Math.random() > 0.4 ? "flower" : "reeds",
        scale: 0.75 + Math.random() * 0.55,
        color: ["#fff", "#fde047", "#ff8fab", "#c084fc"][Math.floor(Math.random() * 4)],
      });
    }
    // Floating lily pads on water edges
    for (let x = 220; x < totalW; x += 260 + Math.random() * 220) {
      sceneries.push({
        x,
        side: Math.random() > 0.5 ? "waterTop" : "waterBottom",
        kind: "lily",
        scale: 0.65 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
      });
    }
  }

  function initDucks() {
    updateTrackMetrics();
    const rawList = state.names.length >= 2 ? state.names : [...PRESET_KHMER_NAMES];
    const list = rawList.slice(0, MAX_PLAYERS);
    const pack = list.length > PACK_MODE_THRESHOLD;

    // Pick a truly fair random winner seed and dynamic surge plans
    const order = list.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    // In Pack Mode (31-150 ducks), arrange neatly across ~22 staggered rows & grid columns
    const packCols = pack ? Math.min(8, Math.max(3, Math.ceil(list.length / 20))) : 1;
    const packRows = pack ? Math.ceil(list.length / packCols) : list.length;

    ducks = list.map((name, i) => {
      const isClassic = state.duckStyle === "classic";
      const bodyColor = isClassic ? "#ffd43b" : hashColor(i);
      const bibColor = hashColor(i + (isClassic ? 0 : 4));
      const hat = state.duckStyle === "hats" ? HAT_TYPES[i % HAT_TYPES.length] : "none";

      // Rank target in [0..1] ensures fair exciting photo finishes without deadlocks
      const finishRank = order.indexOf(i);
      const targetBias = 1 - finishRank / Math.max(1, list.length - 1);

      let yNorm;
      let startOffset = 0;
      if (pack) {
        const col = Math.floor(i / packRows);
        const row = i % packRows;
        const jitterY = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 0.018;
        yNorm = Math.max(0.03, Math.min(0.97, (row + 0.5) / packRows + jitterY));
        startOffset = -col * 28 - (row % 2) * 12;
      } else {
        yNorm = (i + 0.5) / list.length;
      }

      return {
        id: i,
        number: i + 1,
        name,
        bodyColor,
        bibColor,
        hat,
        progress: 0, // 0..1+
        speed: 0,
        baseSpeed: 0.92 + Math.random() * 0.16,
        targetBias,
        surgeTimer: 0.4 + Math.random() * 1.4,
        surgeBoost: 0,
        bobPhase: Math.random() * Math.PI * 2,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: pack ? 2.5 + Math.random() * 3.5 : 0,
        startOffset,
        wobble: 0,
        finished: false,
        finishTime: null,
        finishRank: null,
        yNorm,
        screenX: 0,
        screenY: 0,
        textWidth: 0,
      };
    });

    cacheLabelMetrics();
    finishOrder = [];
    elapsed = 0;
    cameraX = 0;
    particles = [];
    currentWinner = null;
    winnerRemoved = false;
    hoveredDuckId = -1;
    topLeaderIds = new Set();
    leaderBanner.hidden = true;
    duckCountDisplay.textContent = `${ducks.length} នាក់`;
    buildScenery();
    drawMinimap(-1);
    updateTimerUI();
    updateStartBtnUI();
  }

  function cacheLabelMetrics() {
    const scale = getDuckScale();
    const fontSize = Math.max(11, Math.min(14, 13.5 * Math.sqrt(scale)));
    ctx.font = `700 ${fontSize}px 'Kantumruy Pro', 'Khmer OS Battambang', sans-serif`;
    ducks.forEach((d) => {
      d.labelFontSize = fontSize;
      d.textWidth = ctx.measureText(d.name).width;
    });
  }

  function drawMinimap(leaderId) {
    if (!mctx || minimapW <= 0 || minimapH <= 0) return;
    mctx.clearRect(0, 0, minimapW, minimapH);

    const n = ducks.length;
    const pack = n > PACK_MODE_THRESHOLD;
    const baseR = pack ? 3 : 5;
    let leaderDuck = null;

    for (let i = 0; i < n; i++) {
      const duck = ducks[i];
      if (duck.id === leaderId) {
        leaderDuck = duck;
        continue;
      }
      const pct = Math.min(1, Math.max(0, duck.progress));
      const x = baseR + pct * (minimapW - baseR * 2);
      const y = pack ? 4 + duck.yNorm * (minimapH - 8) : minimapH / 2;

      mctx.beginPath();
      mctx.arc(x, y, baseR, 0, Math.PI * 2);
      mctx.fillStyle = duck.bodyColor;
      mctx.fill();
      if (!pack) {
        mctx.lineWidth = 1.5;
        mctx.strokeStyle = "#ffffff";
        mctx.stroke();
      }
    }

    if (leaderDuck) {
      const pct = Math.min(1, Math.max(0, leaderDuck.progress));
      const x = 6 + pct * (minimapW - 12);
      const y = minimapH / 2;
      mctx.beginPath();
      mctx.arc(x, y, 6.5, 0, Math.PI * 2);
      mctx.fillStyle = "#fde047";
      mctx.fill();
      mctx.lineWidth = 2;
      mctx.strokeStyle = "#ffffff";
      mctx.stroke();
    }
  }

  function updateTimerUI() {
    const remaining = phase === "idle" ? state.duration : Math.max(0, state.duration - elapsed);
    timerDisplay.textContent = formatTimer(remaining);
    timerPill.classList.toggle("urgent", phase === "racing" && remaining <= 3 && remaining > 0);

    durChips.forEach((chip) => {
      chip.classList.toggle("active", Number(chip.dataset.duration) === Number(state.duration));
    });
  }

  function updateStartBtnUI() {
    startBtn.classList.toggle("running", phase === "racing");
    if (phase === "racing") {
      startBtnIcon.innerHTML = ICONS.pause;
      startBtnLabel.textContent = "ផ្អាក";
    } else if (phase === "paused") {
      startBtnIcon.innerHTML = ICONS.play;
      startBtnLabel.textContent = "បន្ត";
    } else if (phase === "countdown") {
      startBtnIcon.innerHTML = ICONS.clock;
      startBtnLabel.textContent = "កំពុងរាប់...";
    } else {
      startBtnIcon.innerHTML = ICONS.play;
      startBtnLabel.textContent = "ចាប់ផ្តើម";
    }
  }

  // Sizing
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(260, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    confettiCanvas.width = Math.round(window.innerWidth * dpr);
    confettiCanvas.height = Math.round(window.innerHeight * dpr);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    bankTop = Math.max(44, Math.min(68, height * 0.1));
    bankBottom = Math.max(82, Math.min(108, height * 0.17));

    const mRect = minimapCanvas.getBoundingClientRect();
    minimapW = Math.max(80, mRect.width || width - 160);
    minimapH = Math.max(18, mRect.height || 22);
    minimapCanvas.width = Math.round(minimapW * dpr);
    minimapCanvas.height = Math.round(minimapH * dpr);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    updateTrackMetrics();
    if (ducks.length > 0) {
      cacheLabelMetrics();
      drawMinimap(-1);
    }
  }

  // Race Controls
  function startOrToggle() {
    if (phase === "countdown") return;
    if (phase === "racing") {
      phase = "paused";
      updateStartBtnUI();
      return;
    }
    if (phase === "paused") {
      phase = "racing";
      lastFrameTime = performance.now();
      updateStartBtnUI();
      return;
    }
    if (phase === "finished") {
      initDucks();
    }
    sfx.ensure();
    if (state.countdown) {
      beginCountdown();
    } else {
      beginRace();
    }
  }

  function beginCountdown() {
    phase = "countdown";
    updateStartBtnUI();
    countdownOverlay.hidden = false;
    let count = 3;

    const tick = () => {
      if (phase !== "countdown") {
        countdownOverlay.hidden = true;
        return;
      }
      if (count > 0) {
        countdownText.className = "countdown-bubble";
        countdownText.textContent = String(count);
        countdownText.style.animation = "none";
        void countdownText.offsetWidth;
        countdownText.style.animation = "";
        sfx.beep(440 + (3 - count) * 110, 0.16, "triangle", 0.2);
        count -= 1;
        countdownTimerId = setTimeout(tick, 750);
      } else {
        countdownText.className = "countdown-bubble go";
        countdownText.textContent = "ទៅ!";
        countdownText.style.animation = "none";
        void countdownText.offsetWidth;
        countdownText.style.animation = "";
        sfx.whistle();
        countdownTimerId = setTimeout(() => {
          countdownOverlay.hidden = true;
          beginRace();
        }, 420);
      }
    };
    tick();
  }

  function beginRace() {
    phase = "racing";
    elapsed = 0;
    lastFrameTime = performance.now();
    leaderBanner.hidden = false;
    updateStartBtnUI();
    if (!state.countdown) sfx.whistle();
  }

  function resetRace() {
    clearTimeout(countdownTimerId);
    countdownOverlay.hidden = true;
    phase = "idle";
    confetti = [];
    initDucks();
    winnerModal.hidden = true;
  }

  function shuffleDucks() {
    if (phase === "racing" || phase === "countdown") {
      showToast("សូមផ្អាក ឬកំណត់ឡើងវិញសិន");
      return;
    }
    const copy = [...state.names];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    state.names = copy;
    saveState();
    syncPlayersToServer();
    resetRace();
    sfx.quack(1.05);
    showToast("បានច្របល់ទីតាំង");
  }

  // Simulation step
  function updateRace(dt) {
    waterScroll += dt * (phase === "racing" ? 95 : 28);

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.grow * dt;
    }

    // Update confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.y += c.vy * dt;
      c.x += Math.sin(c.sway + c.y * 0.025) * 45 * dt + c.vx * dt;
      c.rot += c.vr * dt;
      if (c.y > window.innerHeight + 30) {
        confetti.splice(i, 1);
      }
    }

    if (phase !== "racing") {
      ducks.forEach((d) => {
        d.bobPhase += dt * 3.1;
      });
      return;
    }

    elapsed += dt;
    const avgRate = 1 / Math.max(3, state.duration);
    const raceProgress = Math.min(1.1, elapsed / state.duration);

    let maxProgress = 0;
    let leader = ducks[0];

    ducks.forEach((d) => {
      d.bobPhase += dt * (d.finished ? 4.2 : 9.5 + d.surgeBoost * 5);

      if (d.finished) {
        // Gentle coast past finish line
        d.speed = Math.max(0.03, d.speed * (1 - dt * 2.2));
        d.progress += d.speed * dt;
        return;
      }

      // Dynamic random surges so lead changes frequently
      const pack = isPackMode();
      d.surgeTimer -= dt;
      if (d.surgeTimer <= 0) {
        d.surgeTimer = 0.55 + Math.random() * 1.15;
        const excitement = Math.random();
        if (excitement > 0.72) {
          d.surgeBoost = 0.35 + Math.random() * 0.45;
          if (Math.random() > (pack ? 0.96 : 0.85)) sfx.quack(0.9 + Math.random() * 0.35);
          if (!pack || particles.length < 180) {
            spawnSplash(worldStartX + d.progress * trackLength, getLaneY(d), d.bodyColor, pack ? 2 : 5);
          }
        } else if (excitement < 0.2) {
          d.surgeBoost = -0.22;
        } else {
          d.surgeBoost = (Math.random() - 0.45) * 0.22;
        }
      }

      // Gentle pull so race finishes close to chosen timer with dramatic final stretch
      const expected = raceProgress;
      const lag = expected - d.progress;
      const rubberBand = Math.max(-0.28, Math.min(0.45, lag * 1.35));

      // Late-race kick biased slightly by randomized fair targetBias
      const latePhase = Math.max(0, (raceProgress - 0.68) / 0.32);
      const kick = latePhase * (d.targetBias - 0.42) * 0.34;

      const noise = (Math.random() - 0.5) * 0.08;
      const rateFactor = Math.max(0.45, d.baseSpeed + d.surgeBoost + rubberBand + kick + noise);
      d.speed = avgRate * rateFactor;
      d.progress += d.speed * dt;
      d.wobble = Math.sin(d.bobPhase) * (d.surgeBoost > 0.25 ? 0.14 : 0.08);
      d.swayPhase += dt * 1.9;

      // Wake bubbles (capped cleanly for 60 FPS even with 150 ducks)
      const maxParticles = pack ? 180 : 320;
      const spawnChance = pack ? 0.1 : 0.48;
      if (particles.length < maxParticles && Math.random() < spawnChance) {
        particles.push({
          x: worldStartX + d.progress * trackLength - 18,
          y: getLaneY(d) + 6 + (Math.random() - 0.5) * 6,
          vx: -30 - Math.random() * 25,
          vy: (Math.random() - 0.5) * 14,
          r: 2.2 + Math.random() * 3,
          grow: 7,
          life: 0.4 + Math.random() * 0.28,
          maxLife: 0.68,
          color: "rgba(255,255,255,0.62)",
        });
      }

      if (d.progress >= 1 && !d.finished) {
        d.finished = true;
        d.finishTime = elapsed;
        finishOrder.push(d);
        d.finishRank = finishOrder.length;
        spawnSplash(worldStartX + trackLength, getLaneY(d), "#fde047", pack ? 5 : 14);
        if (finishOrder.length === 1) {
          onRaceWinner(d);
        }
      }

      if (d.progress > maxProgress) {
        maxProgress = d.progress;
        leader = d;
      }
    });

    // Compute Top 5 leaders for crisp Pack Mode labels
    const topFive = [...ducks]
      .sort((a, b) => {
        if (a.finished && b.finished) return a.finishRank - b.finishRank;
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.progress - a.progress;
      })
      .slice(0, 5);
    topLeaderIds = new Set(topFive.map((d) => d.id));

    // Update leader UI
    if (finishOrder.length > 0) leader = finishOrder[0];
    if (leader) {
      leaderName.textContent = leader.name;
      drawMinimap(leader.id);
    }

    // Smooth camera follows the leading pack
    const leaderX = worldStartX + Math.min(1.03, maxProgress) * trackLength;
    const desiredCam = leaderX - width * 0.62;
    const maxCam = Math.max(0, worldStartX + trackLength + 210 - width);
    const clampedCam = Math.max(0, Math.min(maxCam, desiredCam));
    cameraX += (clampedCam - cameraX) * Math.min(1, dt * 4.2);

    updateTimerUI();

    // End race once top 3 finished (or all finished if < 3) or shortly after winner
    if (finishOrder.length > 0) {
      const winnerElapsed = elapsed - finishOrder[0].finishTime;
      const doneCount = Math.min(3, ducks.length);
      if (finishOrder.length >= doneCount && winnerElapsed > 1.15) {
        finalizeRace();
      } else if (winnerElapsed > 2.6) {
        finalizeRace();
      }
    }
  }

  function spawnSplash(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 90,
        vy: -30 - Math.random() * 55,
        r: 2 + Math.random() * 4,
        grow: 4,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color: i % 2 === 0 ? "rgba(255,255,255,0.88)" : color,
      });
    }
  }

  function launchConfetti() {
    confetti = [];
    const colors = ["#fde047", "#ff6b6b", "#38bdf8", "#4ade80", "#f472b6", "#fb923c", "#ffffff"];
    for (let i = 0; i < 150; i++) {
      confetti.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.5,
        w: 7 + Math.random() * 6,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 40,
        vy: 120 + Math.random() * 190,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 9,
        sway: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  function onRaceWinner(winner) {
    currentWinner = winner;
    sfx.fanfare();
    launchConfetti();
  }

  function finalizeRace() {
    if (phase === "finished") return;
    phase = "finished";
    updateStartBtnUI();
    updateTimerUI();

    const sorted = [...ducks].sort((a, b) => {
      if (a.finished && b.finished) return a.finishRank - b.finishRank;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress;
    });

    const winner = sorted[0];
    currentWinner = winner;

    // Record history
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const resultEntry = {
      name: winner.name,
      time: timeLabel,
      duration: state.duration,
      total: ducks.length,
    };
    state.history.unshift(resultEntry);
    state.history = state.history.slice(0, 50);
    if (typeof state.scores[winner.name] !== "number") {
      state.scores[winner.name] = 0;
    }
    saveState();
    syncRaceResultToServer(resultEntry);

    showWinnerModal(sorted);
  }

  function showWinnerModal(sorted) {
    const winner = sorted[0];
    winnerTitle.textContent = winner.name;
    winnerMeta.textContent = `លំដាប់ទី 1 ក្នុងចំណោម ${ducks.length} នាក់ • ${formatTimer(winner.finishTime || elapsed)}`;

    // Render SVG duck preview
    winnerDuckPreview.innerHTML = createDuckSVG(winner);

    // Podium top 3
    const classes = ["gold", "silver", "bronze"];
    podiumStrip.innerHTML = "";
    sorted.slice(0, 3).forEach((d, idx) => {
      const pill = document.createElement("div");
      pill.className = `podium-pill ${classes[idx]}`;
      const num = document.createElement("span");
      num.className = "rank-num";
      num.textContent = String(idx + 1);
      const label = document.createElement("span");
      label.textContent = d.name;
      pill.append(num, label);
      podiumStrip.appendChild(pill);
    });

    // Optional educational quiz card
    const questions = parseQuestions(state.questionsRaw);
    currentQuizAnswered = false;
    if (state.quizMode && questions.length > 0) {
      const pick = questions[Math.floor(Math.random() * questions.length)];
      quizQuestionText.textContent = pick.q;
      quizAnswerText.textContent = pick.a || "(មិនបានកំណត់ចម្លើយ)";
      quizAnswerBox.hidden = true;
      revealAnswerBtn.hidden = !pick.a;
      markCorrectBtn.disabled = false;
      markWrongBtn.disabled = false;
      winnerQuizCard.hidden = false;
    } else {
      winnerQuizCard.hidden = true;
    }

    winnerRemoved = false;
    if (state.autoRemove && state.names.length > 2) {
      state.names = state.names.filter((_, idx) => idx !== winner.id);
      winnerRemoved = true;
      saveState();
      syncPlayersToServer();
      showToast(`បានដក «${winner.name}» ចេញដោយស្វ័យប្រវត្តិ`);
    }

    removeWinnerBtn.disabled = winnerRemoved || state.names.length <= 2;

    winnerModal.hidden = false;
  }

  function createDuckSVG(duck) {
    const body = duck.bodyColor;
    const bib = duck.bibColor;
    return `
      <svg viewBox="0 0 120 100" width="112" height="100" aria-hidden="true">
        <ellipse cx="58" cy="86" rx="40" ry="8" fill="#bae6fd"/>
        <ellipse cx="54" cy="60" rx="34" ry="24" fill="${body}" stroke="#92400e" stroke-width="3"/>
        <path d="M22 50 C14 42, 18 34, 29 44" fill="${body}" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="50" cy="64" rx="18" ry="11" fill="${bib}" opacity="0.72"/>
        <circle cx="78" cy="34" r="20" fill="${body}" stroke="#92400e" stroke-width="3"/>
        <path d="M95 34 Q112 31 112 38 Q112 45 94 42 Z" fill="#ff7b00" stroke="#92400e" stroke-width="2.5"/>
        <circle cx="84" cy="29" r="4.2" fill="#1e293b"/>
        <circle cx="85.5" cy="27.5" r="1.5" fill="#fff"/>
        <path d="M62 14 L67 4 L76 11 L85 2 L92 14 Z" fill="#facc15" stroke="#a16207" stroke-width="2"/>
      </svg>
    `;
  }

  // Rendering
  function getLaneY(duck) {
    const waterTop = bankTop;
    const waterHeight = Math.max(120, height - bankTop - bankBottom);
    const pad = Math.min(28, waterHeight * 0.08);
    return waterTop + pad + duck.yNorm * (waterHeight - pad * 2);
  }

  function getDuckScale() {
    const n = ducks.length;
    if (n > PACK_MODE_THRESHOLD) {
      return Math.max(0.42, Math.min(0.62, 0.62 - (n - 30) * 0.0016));
    }
    const waterHeight = Math.max(120, height - bankTop - bankBottom);
    const perLane = waterHeight / Math.max(1, n);
    return Math.max(0.46, Math.min(1.08, perLane / 44));
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    const waterTop = bankTop;
    const waterBottom = height - bankBottom;
    const waterHeight = waterBottom - waterTop;

    // 1. Water background gradient
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, waterBottom);
    waterGrad.addColorStop(0, "#0b8bc2");
    waterGrad.addColorStop(0.5, "#19aee0");
    waterGrad.addColorStop(1, "#087cb0");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterTop, width, waterHeight);

    // 2. Subtle lane bands (cap at 12 visual lanes in Pack Mode for crispness)
    const laneCount = isPackMode() ? 12 : ducks.length;
    const laneH = waterHeight / Math.max(1, laneCount);
    for (let i = 0; i < laneCount; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(0, waterTop + i * laneH, width, laneH);
      }
      if (i > 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 1;
        ctx.setLineDash([12, 16]);
        ctx.lineDashOffset = waterScroll * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, waterTop + i * laneH);
        ctx.lineTo(width, waterTop + i * laneH);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    // 3. Animated water ripples / wave highlights
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    const waveSpacing = 120;
    const offset = (cameraX + waterScroll) % waveSpacing;
    for (let wy = waterTop + 18; wy < waterBottom - 10; wy += 42) {
      for (let wx = -offset - waveSpacing; wx < width + waveSpacing; wx += waveSpacing) {
        const shift = ((wy * 7) % 50);
        ctx.beginPath();
        ctx.moveTo(wx + shift, wy);
        ctx.quadraticCurveTo(wx + shift + 20, wy - 5, wx + shift + 42, wy);
        ctx.stroke();
      }
    }

    // 4. Grass banks (top & bottom)
    drawBank(0, bankTop, true);
    drawBank(waterBottom, bankBottom, false);

    // 5. Scenery (bushes, flowers, reeds, lily pads)
    drawScenery(waterTop, waterBottom);

    // 6. Start Dock & Finish Line (world space)
    ctx.save();
    ctx.translate(-cameraX, 0);

    drawStartLine(worldStartX, waterTop, waterBottom);
    drawFinishLine(worldStartX + trackLength, waterTop, waterBottom);

    // 7. Distance marker buoys (25%, 50%, 75%)
    [0.25, 0.5, 0.75].forEach((pct) => {
      const mx = worldStartX + trackLength * pct;
      if (mx < cameraX - 80 || mx > cameraX + width + 80) return;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.moveTo(mx, waterTop);
      ctx.lineTo(mx, waterBottom);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(15,23,42,0.52)";
      roundRect(ctx, mx - 24, waterTop + 8, 48, 22, 10);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'Kantumruy Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(pct * 100)}%`, mx, waterTop + 19);
    });

    // 8. Wake & Splash Particles
    particles.forEach((p) => {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 9. Ducks (sorted top-to-bottom; leaders & hovered duck drawn cleanly on top)
    const scale = getDuckScale();
    const pack = isPackMode();
    const gridFade = phase === "idle" || phase === "countdown" ? 1 : Math.max(0, 1 - (elapsed / Math.max(3, state.duration)) * 8);

    let leadId = -1;
    let bestP = -1;
    ducks.forEach((d) => {
      if (d.finished && d.finishRank === 1) {
        leadId = d.id;
        bestP = 999;
      } else if (d.progress > bestP) {
        bestP = d.progress;
        leadId = d.id;
      }
    });

    const renderList = ducks
      .map((d) => {
        const visualOffset = pack ? d.startOffset * gridFade : 0;
        const x = worldStartX + d.progress * trackLength + visualOffset;
        const sway = pack ? Math.sin(d.swayPhase) * d.swayAmp : 0;
        const y = getLaneY(d) + Math.sin(d.bobPhase) * 3.2 + sway;
        d.screenX = x;
        d.screenY = y;
        return d;
      })
      .sort((a, b) => {
        const aPri = a.id === hoveredDuckId ? 3 : a.id === leadId ? 2 : topLeaderIds.has(a.id) ? 1 : 0;
        const bPri = b.id === hoveredDuckId ? 3 : b.id === leadId ? 2 : topLeaderIds.has(b.id) ? 1 : 0;
        if (aPri !== bPri) return aPri - bPri;
        return a.screenY - b.screenY;
      });

    renderList.forEach((d) => {
      if (d.screenX < cameraX - 180 || d.screenX > cameraX + width + 180) return;
      const isLeader = phase !== "idle" && d.id === leadId;
      const isHovered = d.id === hoveredDuckId;
      const showLabel = !pack || isHovered || (phase !== "idle" && topLeaderIds.has(d.id));
      drawDuck(d, d.screenX, d.screenY, scale, isLeader, showLabel, isHovered);
    });

    ctx.restore();

    // 10. Render Confetti overlay
    cctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confetti.forEach((c) => {
      cctx.save();
      cctx.translate(c.x, c.y);
      cctx.rotate(c.rot);
      cctx.fillStyle = c.color;
      cctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      cctx.restore();
    });
  }

  function drawBank(y, h, isTop) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    if (isTop) {
      grad.addColorStop(0, "#238033");
      grad.addColorStop(0.75, "#46b84f");
      grad.addColorStop(1, "#a7d76d");
    } else {
      grad.addColorStop(0, "#a7d76d");
      grad.addColorStop(0.22, "#46b84f");
      grad.addColorStop(1, "#1e702d");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, width, h);

    // Shoreline foam edge
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    const edgeY = isTop ? y + h - 4 : y;
    ctx.fillRect(0, edgeY, width, 4);

    // Sandy edge
    ctx.fillStyle = "#e8d5a7";
    const sandY = isTop ? y + h - 9 : y + 4;
    ctx.fillRect(0, sandY, width, 5);
  }

  function drawScenery(waterTop, waterBottom) {
    sceneries.forEach((s) => {
      const sx = s.x - cameraX;
      if (sx < -60 || sx > width + 60) return;

      if (s.kind === "bush") {
        const by = s.side === "top" ? bankTop - 22 : waterBottom + 36;
        ctx.fillStyle = "#1b6b2b";
        ctx.beginPath();
        ctx.arc(sx, by, 18 * s.scale, 0, Math.PI * 2);
        ctx.arc(sx + 15 * s.scale, by + 3, 14 * s.scale, 0, Math.PI * 2);
        ctx.arc(sx - 14 * s.scale, by + 4, 13 * s.scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#34a846";
        ctx.beginPath();
        ctx.arc(sx - 2, by - 4, 13 * s.scale, 0, Math.PI * 2);
        ctx.arc(sx + 12 * s.scale, by - 1, 10 * s.scale, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.kind === "flower") {
        const fy = s.side === "top" ? bankTop - 18 : waterBottom + 26;
        ctx.fillStyle = s.color;
        for (let i = 0; i < 5; i++) {
          const ang = (i * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(sx + Math.cos(ang) * 5, fy + Math.sin(ang) * 5, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(sx, fy, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.kind === "reeds") {
        const ry = s.side === "top" ? bankTop - 4 : waterBottom + 12;
        ctx.strokeStyle = "#1f7a32";
        ctx.lineWidth = 3;
        [-6, 0, 6].forEach((dx, idx) => {
          ctx.beginPath();
          ctx.moveTo(sx + dx, ry);
          ctx.quadraticCurveTo(sx + dx + (idx - 1) * 6, ry - 18, sx + dx + (idx - 1) * 10, ry - 26);
          ctx.stroke();
        });
      } else if (s.kind === "lily") {
        const ly = s.side === "waterTop" ? waterTop + 14 : waterBottom - 14;
        ctx.save();
        ctx.translate(sx, ly);
        ctx.rotate(s.rot);
        ctx.fillStyle = "rgba(46, 160, 67, 0.72)";
        ctx.beginPath();
        ctx.arc(0, 0, 14 * s.scale, 0.25, Math.PI * 2 - 0.25);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    });
  }

  function drawStartLine(x, top, bottom) {
    // Floating start rope & wooden posts
    ctx.fillStyle = "#8d5524";
    ctx.fillRect(x - 10, top - 28, 12, 34);
    ctx.fillRect(x - 10, bottom - 6, 12, 36);

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label banner
    ctx.fillStyle = "#0ea5e9";
    roundRect(ctx, x - 34, top - 34, 68, 22, 8);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 11px 'Kantumruy Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ចាប់ផ្តើម", x, top - 23);
  }

  function drawFinishLine(x, top, bottom) {
    // Checkered finish tape
    const sq = 12;
    const rows = Math.ceil((bottom - top) / sq);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#111827";
        ctx.fillRect(x + c * sq, top + r * sq, sq, Math.min(sq, bottom - (top + r * sq)));
      }
    }

    // Gold posts
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(x + 2, top - 36, 14, 40);
    ctx.fillRect(x + 2, bottom - 4, 14, 40);

    // Top Finish banner
    ctx.fillStyle = "#dc2626";
    roundRect(ctx, x - 24, top - 40, 72, 24, 6);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 12px 'Kantumruy Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ទីដៅ", x + 12, top - 28);
  }

  function drawDuck(duck, x, y, scale, isLeader, showLabel = true, isHovered = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Water shadow / ripple ring
    ctx.fillStyle = "rgba(4, 45, 72, 0.28)";
    ctx.beginPath();
    ctx.ellipse(-2, 16, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Leader halo
    if (isLeader) {
      ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 15, 31, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(duck.wobble);

    // Body
    ctx.fillStyle = duck.bodyColor;
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-4, 4, 21, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail feather
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.quadraticCurveTo(-30, -11, -16, -8);
    ctx.fill();
    ctx.stroke();

    // Wing / colored bib
    ctx.fillStyle = duck.bibColor;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.ellipse(-6, 5, 11, 6.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Number badge on duck side (fits 1-150 cleanly)
    if (state.showNumbers) {
      const threeDigits = duck.number >= 100;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-6, 5, threeDigits ? 11.5 : 8.8, 8.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = `700 ${threeDigits ? "8px" : "9.5px"} 'Kantumruy Pro', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(duck.number), -6, 5.5);
    }

    // Head
    ctx.fillStyle = duck.bodyColor;
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(12, -10, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bill
    ctx.fillStyle = "#ff7b00";
    ctx.beginPath();
    ctx.moveTo(22, -11);
    ctx.quadraticCurveTo(33, -12, 33, -7);
    ctx.quadraticCurveTo(33, -3, 21, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(16, -13, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(17, -14, 1, 0, Math.PI * 2);
    ctx.fill();

    // Optional Hat / Accessory
    drawAccessory(duck.hat);

    // Crown for current leader
    if (isLeader) {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(3, -22);
      ctx.lineTo(6, -31);
      ctx.lineTo(12, -25);
      ctx.lineTo(18, -32);
      ctx.lineTo(21, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    if (!showLabel) return;

    // Readable Name Tag floating behind/above duck (pre-cached text width for 60 FPS)
    const fontSize = duck.labelFontSize || Math.max(11, Math.min(14, 13.5 * Math.sqrt(scale)));
    ctx.font = `700 ${fontSize}px 'Kantumruy Pro', 'Khmer OS Battambang', sans-serif`;
    const textW = duck.textWidth || ctx.measureText(duck.name).width;
    const tagW = textW + 14;
    const tagH = fontSize + 8;
    const rawTagX = isHovered ? x - tagW / 2 : x - 28 * scale - tagW - 4;
    const tagX = Math.max(cameraX + 8, Math.min(cameraX + width - tagW - 8, rawTagX));
    const tagY = isHovered ? y - 28 * scale - tagH : y - tagH / 2 - 2 * scale;

    ctx.fillStyle = isLeader
      ? "rgba(254, 240, 138, 0.96)"
      : isHovered
        ? "rgba(224, 242, 254, 0.98)"
        : "rgba(255, 255, 255, 0.92)";
    ctx.strokeStyle = isLeader ? "#ca8a04" : isHovered ? "#0284c7" : "rgba(14, 116, 144, 0.55)";
    ctx.lineWidth = isLeader || isHovered ? 2 : 1.4;
    roundRect(ctx, tagX, tagY, tagW, tagH, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(duck.name, tagX + tagW / 2, tagY + tagH / 2 + 0.5);
  }

  function drawAccessory(hat) {
    if (hat === "cap") {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(11, -18, 10, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(10, -20, 15, 4);
    } else if (hat === "bow") {
      ctx.fillStyle = "#ec4899";
      ctx.beginPath();
      ctx.ellipse(6, -21, 5, 3, -0.3, 0, Math.PI * 2);
      ctx.ellipse(15, -21, 5, 3, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fbcfe8";
      ctx.beginPath();
      ctx.arc(10.5, -21, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === "sunglasses") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(10, -16, 11, 6);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(12, -15, 3, 2);
      ctx.fillRect(17, -15, 3, 2);
    } else if (hat === "party") {
      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(12, -36);
      ctx.lineTo(19, -20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(12, -36, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function roundRect(context, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + rr, y);
    context.arcTo(x + w, y, x + w, y + h, rr);
    context.arcTo(x + w, y + h, x, y + h, rr);
    context.arcTo(x, y + h, x, y, rr);
    context.arcTo(x, y, x + w, y, rr);
    context.closePath();
  }

  // Main Animation Loop
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    updateRace(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Settings Modal Wiring
  function openSettings() {
    namesInput.value = state.names.join("\n");
    updateNamesHint();
    durationInput.value = state.duration;
    const styleRadio = document.querySelector(`input[name="duckStyle"][value="${state.duckStyle}"]`);
    if (styleRadio) styleRadio.checked = true;
    countdownToggle.checked = state.countdown;
    autoRemoveToggle.checked = state.autoRemove;
    showNumbersToggle.checked = state.showNumbers;
    quizModeToggle.checked = state.quizMode;
    questionsInput.value = state.questionsRaw;
    settingsModal.hidden = false;
  }

  function updateNamesHint() {
    const count = parseLines(namesInput.value).length;
    if (count > MAX_PLAYERS) {
      namesCountHint.style.color = "#dc2626";
      namesCountHint.textContent = `${count} / ${MAX_PLAYERS} នាក់ (លើស ${count - MAX_PLAYERS} នាក់)`;
    } else if (count > PACK_MODE_THRESHOLD) {
      namesCountHint.style.color = "#0369a1";
      namesCountHint.textContent = `${count} / ${MAX_PLAYERS} នាក់ (ចង្អុលម៉ៅលើទាដើម្បីមើលឈ្មោះ)`;
    } else {
      namesCountHint.style.color = "";
      namesCountHint.textContent = `${count} / ${MAX_PLAYERS} នាក់`;
    }
  }

  function applySettings() {
    const parsedNames = parseLines(namesInput.value);
    if (parsedNames.length < 2) {
      showToast("សូមបញ្ចូលឈ្មោះយ៉ាងតិច 2 នាក់");
      return;
    }
    if (parsedNames.length > MAX_PLAYERS) {
      showToast(`អាចបញ្ចូលបានអតិបរមា ${MAX_PLAYERS} នាក់`);
      return;
    }
    const dur = Math.max(3, Math.min(180, Number(durationInput.value) || 15));
    const selectedStyle = document.querySelector('input[name="duckStyle"]:checked')?.value || "classic";

    state.names = parsedNames;
    state.duration = dur;
    state.duckStyle = selectedStyle;
    state.countdown = countdownToggle.checked;
    state.autoRemove = autoRemoveToggle.checked;
    state.showNumbers = showNumbersToggle.checked;
    state.quizMode = quizModeToggle.checked;
    state.questionsRaw = questionsInput.value;
    saveState();
    syncSettingsToServer();
    syncPlayersToServer();
    syncQuestionsToServer();

    settingsModal.hidden = true;
    resetRace();
    showToast("បានរក្សាទុក");
  }

  // Leaderboard Modal Wiring
  function openLeaderboard() {
    const scoreEntries = Object.entries(state.scores).sort((a, b) => b[1] - a[1]);
    if (scoreEntries.length === 0) {
      scoresList.innerHTML = `<div class="empty-state">មិនទាន់មានពិន្ទុ</div>`;
    } else {
      scoresList.innerHTML = scoreEntries
        .map(
          ([name, pts], idx) => `
          <div class="list-row">
            <span class="list-left"><span class="rank-num">${idx + 1}</span> <strong>${escapeHtml(name)}</strong></span>
            <span class="list-badge">${pts} ពិន្ទុ</span>
          </div>`
        )
        .join("");
    }

    if (state.history.length === 0) {
      historyList.innerHTML = `<div class="empty-state">មិនទាន់មានប្រវត្តិ</div>`;
    } else {
      historyList.innerHTML = state.history
        .map(
          (item) => `
          <div class="list-row">
            <span><strong>${escapeHtml(item.name)}</strong> <small style="color:#64748b">(${item.total} នាក់ • ${item.duration}វិ)</small></span>
            <span style="color:#64748b;font-size:0.82rem">${escapeHtml(item.time)}</span>
          </div>`
        )
        .join("");
    }
    leaderboardModal.hidden = false;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  // Event Listeners
  startBtn.addEventListener("click", startOrToggle);
  resetBtn.addEventListener("click", resetRace);
  shuffleBtn.addEventListener("click", shuffleDucks);

  durChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.duration = Number(chip.dataset.duration);
      saveState();
      syncSettingsToServer();
      if (phase === "idle" || phase === "finished") {
        resetRace();
      } else {
        updateTimerUI();
      }
      showToast(`បានកំណត់រយៈពេល ${state.duration} វិនាទី`);
    });
  });

  soundToggleBtn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    setSoundIcon(state.soundEnabled);
    saveState();
    syncSettingsToServer();
    showToast(state.soundEnabled ? "បើកសំឡេង" : "បិទសំឡេង");
  });

  fullscreenBtn.addEventListener("click", toggleFullscreen);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.addEventListener("fullscreenchange", () => {
    fullscreenIcon.innerHTML = document.fullscreenElement ? ICONS.compress : ICONS.expand;
    setTimeout(resize, 100);
  });

  settingsBtn.addEventListener("click", openSettings);
  leaderboardBtn.addEventListener("click", openLeaderboard);
  saveSettingsBtn.addEventListener("click", applySettings);
  namesInput.addEventListener("input", updateNamesHint);

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.close);
      if (target) target.hidden = true;
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) bd.hidden = true;
    });
  });

  // Tabs inside settings
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab)?.classList.add("active");
    });
  });

  // Presets
  document.getElementById("presetKhmerNames").addEventListener("click", () => {
    namesInput.value = PRESET_KHMER_NAMES.join("\n");
    updateNamesHint();
  });
  document.getElementById("presetNum10").addEventListener("click", () => {
    namesInput.value = Array.from({ length: 10 }, (_, i) => `សិស្សលេខ ${i + 1}`).join("\n");
    updateNamesHint();
  });
  document.getElementById("presetNum20").addEventListener("click", () => {
    namesInput.value = Array.from({ length: 20 }, (_, i) => `សិស្សលេខ ${i + 1}`).join("\n");
    updateNamesHint();
  });
  document.getElementById("presetNum50").addEventListener("click", () => {
    namesInput.value = Array.from({ length: 50 }, (_, i) => `លេខ ${i + 1}`).join("\n");
    updateNamesHint();
  });
  document.getElementById("presetNum100").addEventListener("click", () => {
    namesInput.value = Array.from({ length: 100 }, (_, i) => `លេខ ${i + 1}`).join("\n");
    updateNamesHint();
  });
  document.getElementById("presetNum150").addEventListener("click", () => {
    namesInput.value = Array.from({ length: 150 }, (_, i) => `លេខ ${i + 1}`).join("\n");
    updateNamesHint();
  });
  document.getElementById("clearNamesBtn").addEventListener("click", () => {
    namesInput.value = "";
    updateNamesHint();
  });

  document.getElementById("presetMathQuiz").addEventListener("click", () => {
    questionsInput.value = (quizPresets.math || PRESET_QUIZ.math).join("\n");
    quizModeToggle.checked = true;
  });
  document.getElementById("presetGeneralQuiz").addEventListener("click", () => {
    questionsInput.value = (quizPresets.general || PRESET_QUIZ.general).join("\n");
    quizModeToggle.checked = true;
  });
  document.getElementById("presetEnglishQuiz").addEventListener("click", () => {
    questionsInput.value = (quizPresets.english || PRESET_QUIZ.english).join("\n");
    quizModeToggle.checked = true;
  });
  document.getElementById("clearQuizBtn").addEventListener("click", () => {
    questionsInput.value = "";
  });

  // Winner Modal Actions
  revealAnswerBtn.addEventListener("click", () => {
    quizAnswerBox.hidden = false;
  });

  markCorrectBtn.addEventListener("click", () => {
    if (!currentWinner || currentQuizAnswered) return;
    currentQuizAnswered = true;
    state.scores[currentWinner.name] = (state.scores[currentWinner.name] || 0) + 1;
    saveState();
    syncScoreToServer(currentWinner.name, 1);
    sfx.correct();
    markCorrectBtn.disabled = true;
    markWrongBtn.disabled = true;
    quizAnswerBox.hidden = false;
    showToast(`+1 ពិន្ទុ (${currentWinner.name})`);
  });

  markWrongBtn.addEventListener("click", () => {
    if (!currentWinner || currentQuizAnswered) return;
    currentQuizAnswered = true;
    sfx.wrong();
    markCorrectBtn.disabled = true;
    markWrongBtn.disabled = true;
    quizAnswerBox.hidden = false;
    showToast("មិនទាន់ត្រូវ");
  });

  removeWinnerBtn.addEventListener("click", () => {
    if (!currentWinner || winnerRemoved || state.names.length <= 2) return;
    const removedName = currentWinner.name;
    const idx = currentWinner.id;
    if (idx >= 0 && idx < state.names.length && state.names[idx] === removedName) {
      state.names.splice(idx, 1);
    } else {
      const fallbackIdx = state.names.indexOf(removedName);
      if (fallbackIdx !== -1) state.names.splice(fallbackIdx, 1);
    }
    winnerRemoved = true;
    saveState();
    syncPlayersToServer();
    winnerModal.hidden = true;
    resetRace();
    showToast(`បានដក «${removedName}» ចេញពីការប្រណាំង`);
  });

  raceAgainBtn.addEventListener("click", () => {
    winnerModal.hidden = true;
    resetRace();
    startOrToggle();
  });

  clearHistoryBtn.addEventListener("click", () => {
    state.history = [];
    state.scores = {};
    saveState();
    syncClearHistoryToServer();
    openLeaderboard();
    showToast("បានសម្អាតប្រវត្តិ និងពិន្ទុរួចរាល់");
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    const tag = e.target.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT") return;
    if (e.code === "Space") {
      e.preventDefault();
      if (!winnerModal.hidden) {
        raceAgainBtn.click();
      } else {
        startOrToggle();
      }
    } else if (e.key === "r" || e.key === "R") {
      resetRace();
    } else if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
    } else if (e.key === "Escape") {
      settingsModal.hidden = true;
      leaderboardModal.hidden = true;
      winnerModal.hidden = true;
    }
  });

  // Hover / tap hit-testing to inspect any duck name in 150-duck Pack Mode
  function findDuckAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left + cameraX;
    const my = clientY - rect.top;
    const hitR = Math.max(18, 28 * getDuckScale());
    let closest = -1;
    let minD = hitR * hitR;
    for (let i = 0; i < ducks.length; i++) {
      const d = ducks[i];
      const dx = mx - d.screenX;
      const dy = my - d.screenY;
      const dist2 = dx * dx + dy * dy;
      if (dist2 < minD) {
        minD = dist2;
        closest = d.id;
      }
    }
    return closest;
  }

  canvas.addEventListener("mousemove", (e) => {
    hoveredDuckId = findDuckAt(e.clientX, e.clientY);
    canvas.style.cursor = hoveredDuckId !== -1 ? "pointer" : "default";
  });

  canvas.addEventListener("mouseleave", () => {
    hoveredDuckId = -1;
  });

  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        hoveredDuckId = findDuckAt(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", resize);

  // Boot
  setSoundIcon(state.soundEnabled);
  resize();
  initDucks();
  loadStateFromServer();
  requestAnimationFrame(loop);
})();
