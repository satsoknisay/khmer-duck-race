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

const KV_KEYS = {
  settings: "duck_race:settings",
  players: "duck_race:players",
  questions: "duck_race:questions",
  scores: "duck_race:scores",
  history: "duck_race:history",
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function readKv(kv, key, fallback) {
  try {
    const val = await kv.get(key, "json");
    return val === null || val === undefined ? fallback : val;
  } catch (err) {
    console.error(JSON.stringify({ level: "error", event: "kv_read_failed", key, message: String(err) }));
    return fallback;
  }
}

async function writeKv(kv, key, value) {
  await kv.put(key, JSON.stringify(value));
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

async function handleApi(request, env, pathname) {
  const method = request.method.toUpperCase();
  const kv = env.DUCK_RACE_KV;

  try {
    if (method === "GET" && pathname === "/api/state") {
      const [settings, playersData, questionsData, scores, history] = await Promise.all([
        readKv(kv, KV_KEYS.settings, DEFAULT_DATA.settings),
        readKv(kv, KV_KEYS.players, DEFAULT_DATA.players),
        readKv(kv, KV_KEYS.questions, DEFAULT_DATA.questions),
        readKv(kv, KV_KEYS.scores, DEFAULT_DATA.scores),
        readKv(kv, KV_KEYS.history, DEFAULT_DATA.history),
      ]);

      return jsonResponse({
        settings: { ...DEFAULT_DATA.settings, ...settings },
        names:
          Array.isArray(playersData?.names) && playersData.names.length >= 2
            ? playersData.names
            : DEFAULT_DATA.players.names,
        questions: Array.isArray(questionsData?.items) ? questionsData.items : [],
        presets: questionsData?.presets || DEFAULT_DATA.questions.presets,
        scores: scores && typeof scores === "object" ? scores : {},
        history: Array.isArray(history) ? history : [],
      });
    }

    if (method === "PUT" && pathname === "/api/settings") {
      const body = await request.json();
      const current = {
        ...DEFAULT_DATA.settings,
        ...(await readKv(kv, KV_KEYS.settings, DEFAULT_DATA.settings)),
      };
      const next = {
        duration: Math.max(3, Math.min(180, Number(body.duration) || current.duration)),
        duckStyle: ["classic", "colorful", "hats"].includes(body.duckStyle)
          ? body.duckStyle
          : current.duckStyle,
        countdown: typeof body.countdown === "boolean" ? body.countdown : current.countdown,
        autoRemove: typeof body.autoRemove === "boolean" ? body.autoRemove : current.autoRemove,
        showNumbers: typeof body.showNumbers === "boolean" ? body.showNumbers : current.showNumbers,
        soundEnabled: typeof body.soundEnabled === "boolean" ? body.soundEnabled : current.soundEnabled,
        quizMode: typeof body.quizMode === "boolean" ? body.quizMode : current.quizMode,
      };
      await writeKv(kv, KV_KEYS.settings, next);
      return jsonResponse({ ok: true, settings: next });
    }

    if (method === "PUT" && pathname === "/api/players") {
      const body = await request.json();
      const names = Array.isArray(body.names)
        ? body.names.map((s) => String(s).trim()).filter(Boolean)
        : [];
      if (names.length < 2) {
        return jsonResponse({ error: "ត្រូវការឈ្មោះសិស្សយ៉ាងតិច 2 នាក់" }, 400);
      }
      if (names.length > 150) {
        return jsonResponse({ error: "គាំទ្រអតិបរមា 150 នាក់" }, 400);
      }
      await writeKv(kv, KV_KEYS.players, { names });
      return jsonResponse({ ok: true, names });
    }

    if (method === "PUT" && pathname === "/api/questions") {
      const body = await request.json();
      const current = await readKv(kv, KV_KEYS.questions, DEFAULT_DATA.questions);
      const next = {
        items: normalizeQuestions(body.questions),
        presets: current?.presets || DEFAULT_DATA.questions.presets,
      };
      await writeKv(kv, KV_KEYS.questions, next);
      return jsonResponse({ ok: true, questions: next.items });
    }

    if (method === "POST" && pathname === "/api/race-result") {
      const body = await request.json();
      const winnerName = String(body.name || "").trim();
      if (!winnerName) {
        return jsonResponse({ error: "Missing winner name" }, 400);
      }
      const entry = {
        name: winnerName,
        time: String(body.time || ""),
        duration: Number(body.duration) || 15,
        total: Number(body.total) || 0,
        timestamp: new Date().toISOString(),
      };
      const [history, scores] = await Promise.all([
        readKv(kv, KV_KEYS.history, []),
        readKv(kv, KV_KEYS.scores, {}),
      ]);
      const nextHistory = [entry, ...(Array.isArray(history) ? history : [])].slice(0, 50);
      const nextScores = scores && typeof scores === "object" ? { ...scores } : {};
      if (typeof nextScores[winnerName] !== "number") {
        nextScores[winnerName] = 0;
      }
      await Promise.all([
        writeKv(kv, KV_KEYS.history, nextHistory),
        writeKv(kv, KV_KEYS.scores, nextScores),
      ]);
      return jsonResponse({ ok: true, history: nextHistory, scores: nextScores });
    }

    if (method === "POST" && pathname === "/api/score") {
      const body = await request.json();
      const name = String(body.name || "").trim();
      const delta = Number(body.delta);
      if (!name || !Number.isFinite(delta)) {
        return jsonResponse({ error: "Invalid name or delta" }, 400);
      }
      const scores = await readKv(kv, KV_KEYS.scores, {});
      const nextScores = scores && typeof scores === "object" ? { ...scores } : {};
      nextScores[name] = Math.max(0, (Number(nextScores[name]) || 0) + delta);
      await writeKv(kv, KV_KEYS.scores, nextScores);
      return jsonResponse({ ok: true, scores: nextScores });
    }

    if (method === "DELETE" && pathname === "/api/history") {
      await Promise.all([
        writeKv(kv, KV_KEYS.history, []),
        writeKv(kv, KV_KEYS.scores, {}),
      ]);
      return jsonResponse({ ok: true, history: [], scores: {} });
    }

    return jsonResponse({ error: "API route not found" }, 404);
  } catch (err) {
    console.error(JSON.stringify({ level: "error", event: "api_error", method, pathname, message: String(err) }));
    return jsonResponse({ error: "Invalid request" }, 400);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url.pathname);
    }
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not found", { status: 404 });
  },
};
