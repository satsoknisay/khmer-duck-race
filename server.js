"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const DATA_DIR = path.join(ROOT_DIR, "data");

const FILES = {
  settings: path.join(DATA_DIR, "settings.json"),
  players: path.join(DATA_DIR, "players.json"),
  questions: path.join(DATA_DIR, "questions.json"),
  scores: path.join(DATA_DIR, "scores.json"),
  history: path.join(DATA_DIR, "history.json"),
};

const DEFAULT_DATA = {
  settings: {
    duration: 15,
    duckStyle: "classic",
    countdown: true,
    autoRemove: false,
    showNumbers: true,
    soundEnabled: true,
    quizMode: false,
  },
  players: {
    names: [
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
    ],
  },
  questions: {
    items: [
      { q: "7 × 8 = ?", a: "56" },
      { q: "12 × 6 = ?", a: "72" },
      { q: "45 + 37 = ?", a: "82" },
      { q: "100 - 38 = ?", a: "62" },
      { q: "81 ÷ 9 = ?", a: "9" },
      { q: "15 × 4 = ?", a: "60" },
      { q: "9 × 9 = ?", a: "81" },
      { q: "64 ÷ 8 = ?", a: "8" },
    ],
    presets: {
      math: [
        { q: "7 × 8 = ?", a: "56" },
        { q: "12 × 6 = ?", a: "72" },
        { q: "45 + 37 = ?", a: "82" },
        { q: "100 - 38 = ?", a: "62" },
        { q: "81 ÷ 9 = ?", a: "9" },
        { q: "15 × 4 = ?", a: "60" },
        { q: "9 × 9 = ?", a: "81" },
        { q: "64 ÷ 8 = ?", a: "8" },
      ],
      general: [
        { q: "រាជធានីរបស់ប្រទេសកម្ពុជាឈ្មោះអ្វី?", a: "ភ្នំពេញ" },
        { q: "ប្រាសាទអង្គរវត្តស្ថិតនៅខេត្តណា?", a: "ខេត្តសៀមរាប" },
        { q: "ទន្លេដែលវែងជាងគេនៅកម្ពុជាគឺទន្លេអ្វី?", a: "ទន្លេមេគង្គ" },
        { q: "ភពដែលជិតព្រះអាទិត្យបំផុតគឺភពអ្វី?", a: "ភពពុធ" },
        { q: "មួយឆ្នាំមានប៉ុន្មានខែ?", a: "12 ខែ" },
        { q: "ទឹកកករលាយក្លាយជាអ្វី?", a: "ទឹក" },
      ],
      english: [
        { q: "ពាក្យ «Apple» ប្រែជាខ្មែរថាអ្វី?", a: "ផ្លែប៉ោម" },
        { q: "ពាក្យ «Library» ប្រែជាខ្មែរថាអ្វី?", a: "បណ្ណាល័យ" },
        { q: "ពាក្យ «Teacher» ប្រែជាខ្មែរថាអ្វី?", a: "គ្រូបង្រៀន" },
        { q: "ពាក្យ «Friend» ប្រែជាខ្មែរថាអ្វី?", a: "មិត្តភក្តិ" },
        { q: "ពាក្យ «Book» ប្រែជាខ្មែរថាអ្វី?", a: "សៀវភៅ" },
        { q: "ពាក្យ «Happy» ប្រែជាខ្មែរថាអ្វី?", a: "សប្បាយរីករាយ" },
      ],
    },
  },
  scores: {},
  history: [],
};

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

function ensureDataFiles() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const key of Object.keys(FILES)) {
    const filePath = FILES[key];
    if (!fs.existsSync(filePath)) {
      writeJson(filePath, DEFAULT_DATA[key]);
    }
  }
}

function readJson(filePath, fallback) {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tempPath, filePath);
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getAllState() {
  const settings = {
    ...DEFAULT_DATA.settings,
    ...readJson(FILES.settings, DEFAULT_DATA.settings),
  };
  const playersData = readJson(FILES.players, DEFAULT_DATA.players);
  const questionsData = readJson(FILES.questions, DEFAULT_DATA.questions);
  const scores = readJson(FILES.scores, {});
  const history = readJson(FILES.history, []);

  return {
    settings,
    names: Array.isArray(playersData.names) && playersData.names.length >= 2
      ? playersData.names
      : DEFAULT_DATA.players.names,
    questions: Array.isArray(questionsData.items) ? questionsData.items : [],
    presets: questionsData.presets || DEFAULT_DATA.questions.presets,
    scores: scores && typeof scores === "object" ? scores : {},
    history: Array.isArray(history) ? history : [],
  };
}

function normalizeQuestions(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      if (typeof item === "string") {
        const idx = item.indexOf("|");
        if (idx === -1) return { q: item.trim(), a: "" };
        return { q: item.slice(0, idx).trim(), a: item.slice(idx + 1).trim() };
      }
      if (item && typeof item === "object") {
        return { q: String(item.q || "").trim(), a: String(item.a || "").trim() };
      }
      return null;
    })
    .filter((item) => item && item.q.length > 0);
}

async function handleApi(req, res, pathname) {
  const method = req.method || "GET";

  try {
    if (method === "GET" && pathname === "/api/state") {
      return sendJson(res, 200, getAllState());
    }

    if (method === "PUT" && pathname === "/api/settings") {
      const body = await readBody(req);
      const current = {
        ...DEFAULT_DATA.settings,
        ...readJson(FILES.settings, DEFAULT_DATA.settings),
      };
      const next = {
        duration: Math.max(3, Math.min(180, Number(body.duration) || current.duration)),
        duckStyle: ["classic", "colorful", "hats"].includes(body.duckStyle)
          ? body.duckStyle
          : current.duckStyle,
        countdown: typeof body.countdown === "boolean" ? body.countdown : current.countdown,
        autoRemove: typeof body.autoRemove === "boolean" ? body.autoRemove : current.autoRemove,
        showNumbers: typeof body.showNumbers === "boolean" ? body.showNumbers : current.showNumbers,
        soundEnabled:
          typeof body.soundEnabled === "boolean" ? body.soundEnabled : current.soundEnabled,
        quizMode: typeof body.quizMode === "boolean" ? body.quizMode : current.quizMode,
      };
      writeJson(FILES.settings, next);
      return sendJson(res, 200, { ok: true, settings: next });
    }

    if (method === "PUT" && pathname === "/api/players") {
      const body = await readBody(req);
      const names = Array.isArray(body.names)
        ? body.names.map((s) => String(s).trim()).filter(Boolean)
        : [];
      if (names.length < 2) {
        return sendJson(res, 400, { error: "ត្រូវការឈ្មោះសិស្សយ៉ាងតិច 2 នាក់" });
      }
      if (names.length > 150) {
        return sendJson(res, 400, { error: "គាំទ្រអតិបរមា 150 នាក់" });
      }
      writeJson(FILES.players, { names });
      return sendJson(res, 200, { ok: true, names });
    }

    if (method === "PUT" && pathname === "/api/questions") {
      const body = await readBody(req);
      const current = readJson(FILES.questions, DEFAULT_DATA.questions);
      const next = {
        items: normalizeQuestions(body.questions),
        presets: current.presets || DEFAULT_DATA.questions.presets,
      };
      writeJson(FILES.questions, next);
      return sendJson(res, 200, { ok: true, questions: next.items });
    }

    if (method === "POST" && pathname === "/api/race-result") {
      const body = await readBody(req);
      const winnerName = String(body.name || "").trim();
      if (!winnerName) {
        return sendJson(res, 400, { error: "Missing winner name" });
      }
      const entry = {
        name: winnerName,
        time: String(body.time || ""),
        duration: Number(body.duration) || 15,
        total: Number(body.total) || 0,
        timestamp: new Date().toISOString(),
      };
      const history = readJson(FILES.history, []);
      const nextHistory = [entry, ...(Array.isArray(history) ? history : [])].slice(0, 50);
      writeJson(FILES.history, nextHistory);

      const scores = readJson(FILES.scores, {});
      if (typeof scores[winnerName] !== "number") {
        scores[winnerName] = 0;
        writeJson(FILES.scores, scores);
      }
      return sendJson(res, 200, { ok: true, history: nextHistory, scores });
    }

    if (method === "POST" && pathname === "/api/score") {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const delta = Number(body.delta);
      if (!name || !Number.isFinite(delta)) {
        return sendJson(res, 400, { error: "Invalid name or delta" });
      }
      const scores = readJson(FILES.scores, {});
      scores[name] = Math.max(0, (Number(scores[name]) || 0) + delta);
      writeJson(FILES.scores, scores);
      return sendJson(res, 200, { ok: true, scores });
    }

    if (method === "DELETE" && pathname === "/api/history") {
      writeJson(FILES.history, []);
      writeJson(FILES.scores, {});
      return sendJson(res, 200, { ok: true, history: [], scores: {} });
    }

    return sendJson(res, 404, { error: "API route not found" });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || "Bad request" });
  }
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const resolved = path.resolve(PUBLIC_DIR, `.${safePath}`);
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

ensureDataFiles();

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || `${HOST}:${PORT}`}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith("/api/")) {
    handleApi(req, res, pathname);
    return;
  }
  serveStatic(req, res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`🦆 ល្បែងប្រណាំងទា (Node.js + JSON) កំពុងដំណើរការនៅ: http://${HOST}:${PORT}`);
  console.log(`📁 ទិន្នន័យ JSON រក្សាទុកក្នុង: ${DATA_DIR}`);
});
