(() => {
  "use strict";

  const STORAGE = {
    best: "psb-best-v1",
    lang: "psb-lang-v1",
    mute: "psb-mute-v1",
  };

  const SUCCESS_THRESHOLD = 0.92; // close progress; 8% gap still fits

  const STATIONS = [
    { zh: "金鐘", en: "ADMIRALTY" },
    { zh: "中環", en: "CENTRAL" },
    { zh: "上環", en: "SHEUNG WAN" },
    { zh: "灣仔", en: "WAN CHAI" },
    { zh: "銅鑼灣", en: "CAUSEWAY BAY" },
    { zh: "尖沙咀", en: "TSIM SHA TSUI" },
    { zh: "旺角", en: "MONG KOK" },
    { zh: "太子", en: "PRINCE EDWARD" },
    { zh: "深水埗", en: "SHAM SHUI PO" },
    { zh: "荔枝角", en: "LAI CHI KOK" },
    { zh: "美孚", en: "MEI FOO" },
    { zh: "荃灣", en: "TSUEN WAN" },
    { zh: "觀塘", en: "KWUN TONG" },
    { zh: "九龍塘", en: "KOWLOON TONG" },
    { zh: "沙田", en: "SHA TIN" },
    { zh: "大圍", en: "TAI WAI" },
    { zh: "大埔墟", en: "TAI PO MARKET" },
    { zh: "北角", en: "NORTH POINT" },
    { zh: "鰂魚涌", en: "QUARRY BAY" },
    { zh: "太古", en: "TAI KOO" },
    { zh: "西營盤", en: "SAI YING PUN" },
    { zh: "堅尼地城", en: "KENNEDY TOWN" },
    { zh: "黃埔", en: "WHAMPOA" },
    { zh: "何文田", en: "HO MAN TIN" },
    { zh: "紅磡", en: "HUNG HOM" },
    { zh: "佐敦", en: "JORDAN" },
    { zh: "油麻地", en: "YAU MA TEI" },
    { zh: "鑽石山", en: "DIAMOND HILL" },
    { zh: "黃大仙", en: "WONG TAI SIN" },
    { zh: "彩虹", en: "CHOI HUNG" },
    { zh: "將軍澳", en: "TSEUNG KWAN O" },
    { zh: "坑口", en: "HANG HAU" },
    { zh: "康城", en: "LOHAS PARK" },
    { zh: "東涌", en: "TUNG CHUNG" },
    { zh: "青衣", en: "TSING YI" },
    { zh: "元朗", en: "YUEN LONG" },
    { zh: "屯門", en: "TUEN MUN" },
  ];

  const BOUNDS = [
    { zh: "往 屯門", en: "TO TUEN MUN" },
    { zh: "往 柴灣", en: "TO CHAI WAN" },
    { zh: "往 羅湖", en: "TO LO WU" },
    { zh: "往 堅尼地城", en: "TO KENNEDY TOWN" },
    { zh: "往 寶琳", en: "TO PO LAM" },
    { zh: "往 荃灣", en: "TO TSUEN WAN" },
    { zh: "往 調景嶺", en: "TO TIU KENG LENG" },
    { zh: "往 烏溪沙", en: "TO WU KAI SHA" },
  ];

  const LINES = {
    start: [
      { en: "The doors will close. You will not be ready.", zh: "車門會關。你唔會準備好。" },
      { en: "Let passengers off first. You will not.", zh: "請先讓乘客下車。你唔會。" },
      { en: "Later is better. Too late is art, then humiliation.", zh: "愈遲愈高分。太遲就係藝術，然後出醜。" },
      { en: "The doors are not your friends. They are a test.", zh: "車門唔係你朋友。佢哋係測驗。" },
    ],
    early: [
      { en: "The doors had barely yawned. Brave.", zh: "車門先開咗一條縫你就衝。好勇敢喔。" },
      { en: "You boarded like your mum was watching.", zh: "上得太乖，好似阿媽喺度睇住你。" },
      { en: "There was still time to buy a drink. You wasted a perfectly good late arrival.", zh: "仲有時間買嘢飲。你浪費咗一次完美嘅遲到。" },
      { en: "Safe, early, and extremely un-Hong Kong.", zh: "安全、準時、完全唔香港。" },
      { en: "Congratulations. You commute like a tourist.", zh: "恭喜。你通勤嘅方式好觀光。" },
      { en: "On time. In this game, that is an insult.", zh: "準時。喺呢個遊戲入面，呢個係侮辱。" },
    ],
    safe: [
      { en: "Fine. You made the train. Nobody will write a song about it.", zh: "得啦，趕上喇。唔會有人寫歌頌讚你。" },
      { en: "A clean board. A boring story.", zh: "上得乾淨。故事好悶。" },
      { en: "You left two whole seconds on the table. Sleep well.", zh: "你仲有兩秒冇用完。早唞。" },
      { en: "Respectable. The platform has seen better.", zh: "端正。但月台見過更精彩。" },
      { en: "Boarded, yes. Legendary, no.", zh: "上到車，係。傳奇，唔係。" },
    ],
    tight: [
      { en: "Better. You almost looked like you live here.", zh: "好啲。睇落好似真係呢度長大。" },
      { en: "The gap was getting personal. I like it.", zh: "條縫開始有啲私人空間問題。我鍾意。" },
      { en: "Not legendary. Not embarrassing. Keep going.", zh: "唔算傳奇。亦都未出醜。繼續。" },
      { en: "The doors considered you, then allowed it.", zh: "車門考慮過你，然後批准。" },
      { en: "A respectable squeeze. Do not get comfortable.", zh: "逼得唔錯。但唔好覺得穩陣。" },
    ],
    late: [
      { en: "There it is. That ugly, beautiful last second.", zh: "就係咁。醜陋又美麗嘅最後一秒。" },
      { en: "Your bag made it. Your dignity is in a meeting.", zh: "你個袋上到。你個面子去咗開會。" },
      { en: "Someone on the platform just decided not to like you. Worth it.", zh: "月台有人決定唔鍾意你。值得。" },
      { en: "That was late enough to brag about at dinner. Barely.", zh: "夠遲去飯局吹水。僅僅夠。" },
      { en: "The warning beep was louder than your doubts. Good.", zh: "提示音大過你心入面啲猶豫。好。" },
      { en: "You cut it close. The city almost applauded.", zh: "差少少。成個城市差少少拍掌。" },
    ],
    insane: [
      { en: "You are a public menace and I am proud of you.", zh: "你係公共安全隱患。我以你為榮。" },
      { en: "The doors tasted your jacket and let you through. Respect.", zh: "車門咬咗你件外套一下，然後放行。佩服。" },
      { en: "Physics filed a complaint. The train did not.", zh: "物理學投訴你。火車冇。" },
      { en: "Disgusting. Perfect. Do it again.", zh: "噁心。完美。再嚟。" },
      { en: "That was almost a news story. Almost.", zh: "差少少就上新聞。差少少。" },
      { en: "Please never do that with a real train. Here, though: exquisite.", zh: "真實車門請唔好咁做。不過喺呢度：精彩。" },
    ],
    fail: [
      { en: "The train left. So did your dignity.", zh: "車走咗。你個面子都一齊走咗。" },
      { en: "Doors closed. You did a little shuffle for the people on board. They loved it.", zh: "門關咗。你喺月台踎踎吓。車上啲人好欣賞。" },
      { en: "Please wait for the next train. It will also not wait for you.", zh: "請等下一班車。佢都唔會等你。" },
      { en: "You hesitated. The city noticed.", zh: "你猶豫咗。成個城市都見到。" },
      { en: "So close. So public. So preventable.", zh: "差少少。好公開。好可以避免。" },
      { en: "The doors have spoken. The doors said no.", zh: "車門已經表態。車門話唔得。" },
      { en: "Missed it. The platform is your home now.", zh: "趕唔到。月台而家係你屋企。" },
      { en: "A short visit. The trains will survive.", zh: "短暫到訪。火車會生存落去。" },
    ],
    newBest: [
      { en: "New personal best. Tell no one. Or tell everyone.", zh: "新紀錄。唔好同人講。或者同全世界講。" },
      { en: "A scandalously good run. Share it before you get humble.", zh: "誇張咁好嘅一局。謙虛之前，先分享。" },
    ],
  };

  const TIERS = {
    early: { en: "ON TIME", zh: "準時" },
    safe: { en: "BOARDED", zh: "上車" },
    tight: { en: "TIGHT", zh: "逼車" },
    late: { en: "LAST SECOND", zh: "最後一秒" },
    insane: { en: "DOOR PINCH", zh: "夾到" },
    fail: { en: "TOO LATE", zh: "趕唔到" },
  };

  const el = {
    app: document.getElementById("app"),
    langBtn: document.getElementById("langBtn"),
    langBtnLabel: document.getElementById("langBtnLabel"),
    langBtnSub: document.getElementById("langBtnSub"),
    muteBtn: document.getElementById("muteBtn"),
    muteBtnLabel: document.getElementById("muteBtnLabel"),
    muteBtnSub: document.getElementById("muteBtnSub"),
    bestEl: document.getElementById("bestEl"),
    scoreEl: document.getElementById("scoreEl"),
    doors: document.getElementById("doors"),
    train: document.getElementById("train"),
    player: document.getElementById("player"),
    fx: document.getElementById("fx"),
    verdict: document.getElementById("verdict"),
    verdictTier: document.getElementById("verdictTier"),
    verdictPts: document.getElementById("verdictPts"),
    verdictGap: document.getElementById("verdictGap"),
    lineEn: document.getElementById("lineEn"),
    lineZh: document.getElementById("lineZh"),
    dashBtn: document.getElementById("dashBtn"),
    titleOverlay: document.getElementById("titleOverlay"),
    overOverlay: document.getElementById("overOverlay"),
    startBtn: document.getElementById("startBtn"),
    retryBtn: document.getElementById("retryBtn"),
    shareBtn: document.getElementById("shareBtn"),
    copyBtn: document.getElementById("copyBtn"),
    copyBtnEn: document.getElementById("copyBtnEn"),
    copyBtnZh: document.getElementById("copyBtnZh"),
    challengeBanner: document.getElementById("challengeBanner"),
    challengeScoreEn: document.getElementById("challengeScoreEn"),
    challengeScoreZh: document.getElementById("challengeScoreZh"),
    ledStation: document.getElementById("ledStation"),
    ledBound: document.getElementById("ledBound"),
    overScore: document.getElementById("overScore"),
    overMeta: document.getElementById("overMeta"),
    overEn: document.getElementById("overEn"),
    overZh: document.getElementById("overZh"),
    overKicker: document.getElementById("overKicker"),
  };

  const state = {
    screen: "title", // title | play | over
    lang: "en", // en = English first; zh = Chinese first
    mute: false,
    score: 0,
    best: 0,
    boarded: 0,
    stationIndex: 0,
    boundIndex: 0,
    phase: "idle", // idle | arrive | open | wait | closing | result
    open: 1,
    closeStart: 0,
    closeDuration: 1500,
    dashLocked: false,
    dashRatio: 0,
    raf: 0,
    timers: [],
    lastLines: {},
    challenge: null,
    reducedMotion: false,
  };

  // ---- persistence & boot ----

  function loadBest() {
    const n = parseInt(localStorage.getItem(STORAGE.best) || "0", 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function saveBest(n) {
    localStorage.setItem(STORAGE.best, String(n));
  }

  function detectLang() {
    const saved = localStorage.getItem(STORAGE.lang);
    if (saved === "zh" || saved === "en") return saved;
    const loc = (navigator.language || "").toLowerCase();
    if (loc.startsWith("zh")) return "zh";
    return "en";
  }

  function applyLang() {
    const zhFirst = state.lang === "zh";
    document.documentElement.lang = zhFirst ? "zh-Hant" : "en";
    document.documentElement.classList.toggle("zh-first", zhFirst);
    document.body.classList.toggle("zh-first", zhFirst);
    el.app.classList.toggle("zh-first", zhFirst);
    el.langBtnLabel.textContent = zhFirst ? "A" : "文";
    el.langBtnSub.textContent = zhFirst ? "EN" : "中";
    el.langBtn.setAttribute("aria-label", zhFirst ? "Switch to English first" : "改為中文優先");
    updateLed();
  }

  function applyMute() {
    el.muteBtn.setAttribute("aria-pressed", state.mute ? "true" : "false");
    el.muteBtnLabel.textContent = state.mute ? "×" : "♪";
    el.muteBtnSub.textContent = state.mute ? "OFF" : "ON";
  }

  function formatNum(n) {
    return n.toLocaleString("en-US");
  }

  function setScoreHud() {
    el.scoreEl.textContent = formatNum(state.score);
    el.bestEl.textContent = formatNum(state.best);
  }

  // ---- stations / LED ----

  function pickStation(start) {
    if (start) {
      state.stationIndex = Math.floor(Math.random() * STATIONS.length);
      state.boundIndex = Math.floor(Math.random() * BOUNDS.length);
    } else {
      state.stationIndex = (state.stationIndex + 1) % STATIONS.length;
      if (state.boarded % 6 === 0) {
        state.boundIndex = (state.boundIndex + 1) % BOUNDS.length;
      }
    }
    updateLed();
  }

  function updateLed() {
    const st = STATIONS[state.stationIndex];
    const bd = BOUNDS[state.boundIndex];
    if (!st || !bd) return;
    el.ledStation.textContent = `${st.zh}  ${st.en}`;
    el.ledBound.textContent = `${bd.zh}  ${bd.en}`;
  }

  // ---- narrator ----

  function pickLine(bucket) {
    const pool = LINES[bucket];
    if (!pool || !pool.length) return { en: "", zh: "" };
    const last = state.lastLines[bucket];
    let i = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && i === last) i = (i + 1) % pool.length;
    state.lastLines[bucket] = i;
    return pool[i];
  }

  function say(line) {
    el.lineEn.textContent = line.en;
    el.lineZh.textContent = line.zh;
  }

  // ---- audio ----

  let audioCtx = null;

  function ctx() {
    if (state.mute) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, dur, when, type, gain) {
    const c = ctx();
    if (!c) return;
    const t0 = (when || 0) + c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.07, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function chimeClose() {
    // Original two-tone, not a copy of any operator's melody.
    tone(523.25, 0.11, 0, "triangle", 0.06);
    tone(392.0, 0.16, 0.12, "triangle", 0.06);
  }

  function closeTicks(duration) {
    const c = ctx();
    if (!c) return;
    const start = c.currentTime;
    let interval = 0.26;
    let t = 0.05;
    while (t < duration / 1000 - 0.04) {
      tone(1180, 0.035, t, "square", 0.035);
      interval = Math.max(0.065, interval * 0.84);
      t += interval;
    }
    // suppress unused
    void start;
  }

  function sfxSuccess(tier) {
    const base = tier === "insane" ? 0 : tier === "late" ? 0.02 : 0.04;
    tone(660, 0.07, base, "square", 0.06);
    tone(880, 0.09, base + 0.07, "square", 0.05);
    if (tier === "insane" || tier === "late") tone(1174, 0.14, base + 0.14, "triangle", 0.05);
  }

  function sfxFail() {
    tone(180, 0.22, 0, "sawtooth", 0.07);
    tone(120, 0.35, 0.08, "sawtooth", 0.05);
  }

  function haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) { /* ignore */ }
  }

  // ---- doors / timing ----

  function setOpen(v) {
    state.open = Math.max(0, Math.min(1, v));
    el.doors.style.setProperty("--open", String(state.open));
  }

  function clearTimers() {
    state.timers.forEach((id) => clearTimeout(id));
    state.timers = [];
    if (state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  }

  function later(ms, fn) {
    const id = setTimeout(fn, ms);
    state.timers.push(id);
    return id;
  }

  function closeDurationFor(boarded) {
    return Math.max(720, 1580 - boarded * 55);
  }

  function waitRangeFor(boarded) {
    const min = Math.max(180, 480 - boarded * 18);
    const max = Math.max(min + 140, 1050 - boarded * 40);
    return min + Math.random() * (max - min);
  }

  function tierFor(r, success) {
    if (!success) return "fail";
    if (r < 0.16) return "early";
    if (r < 0.42) return "safe";
    if (r < 0.68) return "tight";
    if (r < 0.86) return "late";
    return "insane";
  }

  function scoreFor(r, boarded) {
    const base = Math.round(60 * Math.exp(r * 3.4));
    const combo = 1 + boarded * 0.25;
    return Math.round(base * combo);
  }

  function closeProgress() {
    if (state.phase === "wait" || state.phase === "open" || state.phase === "arrive") return 0;
    if (state.phase !== "closing") return state.dashRatio || 0;
    const t = performance.now() - state.closeStart;
    return Math.max(0, Math.min(1, t / state.closeDuration));
  }

  // ---- screens ----

  function showTitle() {
    state.screen = "title";
    state.phase = "idle";
    el.app.classList.add("is-title");
    el.app.classList.remove("is-play");
    el.titleOverlay.hidden = false;
    el.overOverlay.hidden = true;
    el.dashBtn.disabled = true;
    el.dashBtn.classList.remove("is-armed");
    el.verdict.hidden = true;
    el.player.className = "player";
    el.train.className = "train";
    setOpen(1);
    say(pickLine("start"));
  }

  function beginRun() {
    ctx(); // unlock audio on the gesture
    clearTimers();
    state.screen = "play";
    state.score = 0;
    state.boarded = 0;
    state.dashLocked = false;
    el.app.classList.remove("is-title");
    el.app.classList.add("is-play");
    el.titleOverlay.hidden = true;
    el.overOverlay.hidden = true;
    el.verdict.hidden = true;
    setScoreHud();
    pickStation(true);
    arrive(true);
  }

  function arrive(first) {
    state.phase = "arrive";
    state.dashLocked = false;
    el.dashBtn.disabled = true;
    el.dashBtn.classList.remove("is-armed");
    el.verdict.hidden = true;
    el.player.className = "player";
    el.train.classList.remove("is-leaving");
    if (first || !state.reducedMotion) {
      el.train.classList.add("is-arriving");
      setOpen(0);
      requestAnimationFrame(() => {
        el.train.classList.remove("is-arriving");
      });
    } else {
      setOpen(0);
    }
    updateLed();
    const openDelay = first ? 280 : 160;
    later(openDelay, () => {
      state.phase = "open";
      animateDoorsTo(1, state.reducedMotion ? 80 : 360, () => {
        state.phase = "wait";
        el.dashBtn.disabled = false;
        el.dashBtn.classList.add("is-armed");
        const wait = waitRangeFor(state.boarded);
        later(wait, startClosing);
      });
    });
  }

  function animateDoorsTo(target, duration, done) {
    if (state.reducedMotion || duration < 50) {
      setOpen(target);
      if (done) done();
      return;
    }
    const from = state.open;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setOpen(from + (target - from) * eased);
      if (p < 1) {
        state.raf = requestAnimationFrame(step);
      } else if (done) {
        done();
      }
    };
    state.raf = requestAnimationFrame(step);
  }

  function startClosing() {
    if (state.phase !== "wait" || state.screen !== "play") return;
    state.phase = "closing";
    state.closeDuration = closeDurationFor(state.boarded);
    state.closeStart = performance.now();
    chimeClose();
    closeTicks(state.closeDuration);
    const tick = (now) => {
      if (state.phase !== "closing") return;
      const p = Math.min(1, (now - state.closeStart) / state.closeDuration);
      setOpen(1 - p);
      if (p >= 1) {
        setOpen(0);
        resolveDash(1, false);
        return;
      }
      state.raf = requestAnimationFrame(tick);
    };
    state.raf = requestAnimationFrame(tick);
  }

  function onDash(ev) {
    if (ev) ev.preventDefault();
    if (state.screen !== "play" || state.dashLocked) return;
    if (state.phase !== "wait" && state.phase !== "closing") return;
    state.dashLocked = true;
    el.dashBtn.disabled = true;
    el.dashBtn.classList.remove("is-armed");

    let r;
    if (state.phase === "wait") {
      r = 0;
    } else {
      r = closeProgress();
    }
    const success = r < SUCCESS_THRESHOLD;
    if (state.phase === "closing" && state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    resolveDash(r, success);
  }

  function resolveDash(r, success) {
    if (state.phase === "result") return;
    state.phase = "result";
    state.dashRatio = r;
    el.dashBtn.disabled = true;
    el.dashBtn.classList.remove("is-armed");

    const tier = tierFor(r, success);
    const line = pickLine(tier);
    say(line);

    const remaining = (1 - r) * (state.closeDuration || 1500);
    const lateBy = (r - SUCCESS_THRESHOLD) * (state.closeDuration || 1500);

    if (success) {
      const pts = scoreFor(r, state.boarded);
      state.score += pts;
      state.boarded += 1;
      setScoreHud();
      showVerdict(tier, pts, remaining, true);
      el.player.classList.add(tier === "insane" ? "is-pinch" : "is-dashing");
      el.fx.className = "fx flash-good" + (tier === "insane" || tier === "late" ? " shake" : "");
      sfxSuccess(tier);
      haptic(tier === "insane" ? [12, 30, 18] : 12);
      later(state.reducedMotion ? 280 : 620, () => {
        el.fx.className = "fx";
        el.player.className = "player";
        pickStation(false);
        arrive(false);
      });
    } else {
      showVerdict("fail", 0, lateBy, false);
      el.player.classList.add("is-fail");
      el.fx.className = "fx flash-bad shake";
      setOpen(0);
      sfxFail();
      haptic([40, 40, 80]);
      later(220, () => el.train.classList.add("is-leaving"));
      later(state.reducedMotion ? 500 : 900, () => {
        el.fx.className = "fx";
        gameOver(line);
      });
    }
  }

  function showVerdict(tier, pts, ms, success) {
    const t = TIERS[tier];
    el.verdict.hidden = false;
    el.verdict.classList.toggle("is-fail", !success);
    el.verdictTier.innerHTML = `<span class="en">${t.en}</span><span class="zh">${t.zh}</span>`;
    if (success) {
      el.verdictPts.textContent = `+${formatNum(pts)}`;
      const sec = Math.max(0, ms) / 1000;
      el.verdictGap.innerHTML =
        `<span class="en">${sec.toFixed(2)}s of gap left</span>` +
        `<span class="zh">仲有 ${sec.toFixed(2)} 秒空隙</span>`;
    } else {
      el.verdictPts.textContent = "";
      const sec = Math.max(0, ms) / 1000;
      el.verdictGap.innerHTML =
        `<span class="en">${sec.toFixed(2)}s too late</span>` +
        `<span class="zh">遲咗 ${sec.toFixed(2)} 秒</span>`;
    }
  }

  function gameOver(failLine) {
    clearTimers();
    state.screen = "over";
    state.phase = "idle";
    el.dashBtn.disabled = true;
    const isNewBest = state.score > state.best;
    if (isNewBest) {
      state.best = state.score;
      saveBest(state.best);
      setScoreHud();
    }

    el.verdict.hidden = true;
    el.overScore.textContent = formatNum(state.score);
    const trainsEn = state.boarded === 1 ? "1 train" : `${state.boarded} trains`;
    const trainsZh = `${state.boarded} 班車`;
    let meta =
      `<span class="en">Boarded ${trainsEn}</span>` +
      `<span class="zh">趕上 ${trainsZh}</span>`;
    if (isNewBest && state.score > 0) {
      meta +=
        `<span class="best-badge"><span class="en">NEW BEST</span><span class="zh">新紀錄</span></span>`;
    } else if (state.best > 0) {
      meta +=
        `<span class="en">Best ${formatNum(state.best)}</span>` +
        `<span class="zh">最高 ${formatNum(state.best)}</span>`;
    }
    if (state.challenge != null) {
      if (state.score > state.challenge) {
        meta +=
          `<span class="en">You beat the challenge of ${formatNum(state.challenge)}.</span>` +
          `<span class="zh">你贏咗 ${formatNum(state.challenge)} 分嘅挑戰。</span>`;
      } else if (state.score === state.challenge) {
        meta +=
          `<span class="en">You tied the challenge of ${formatNum(state.challenge)}.</span>` +
          `<span class="zh">打和 ${formatNum(state.challenge)} 分嘅挑戰。</span>`;
      } else {
        meta +=
          `<span class="en">Challenge was ${formatNum(state.challenge)}. Not this time.</span>` +
          `<span class="zh">挑戰係 ${formatNum(state.challenge)} 分。呢次未得。</span>`;
      }
    }
    el.overMeta.innerHTML = meta;

    if (isNewBest && state.score > 0) {
      const nb = pickLine("newBest");
      el.overEn.textContent = `${failLine.en} ${nb.en}`;
      el.overZh.textContent = `${failLine.zh} ${nb.zh}`;
    } else {
      el.overEn.textContent = failLine.en;
      el.overZh.textContent = failLine.zh;
    }

    resetCopyBtn();
    el.overOverlay.hidden = false;
    el.train.classList.remove("is-leaving");
    el.player.className = "player";
    setOpen(0);
  }

  // ---- share / challenge ----

  function challengeUrl(score) {
    const u = new URL(location.href);
    u.search = "";
    u.hash = "";
    u.searchParams.set("beat", String(score));
    return u.toString();
  }

  function shareText(score) {
    const url = challengeUrl(score);
    return (
      `I scored ${formatNum(score)} in Please Stand Back / 請勿靠近車門 — last-second MTR boarding. Beat me:\n` +
      `我喺「請勿靠近車門」入面拿咗 ${formatNum(score)} 分。你得唔得？\n` +
      url
    );
  }

  async function shareChallenge() {
    const text = shareText(state.score);
    const url = challengeUrl(state.score);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Please Stand Back / 請勿靠近車門",
          text,
          url,
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    await copyChallenge();
  }

  async function copyChallenge() {
    const text = shareText(state.score);
    try {
      await navigator.clipboard.writeText(text);
      el.copyBtnEn.textContent = "Copied";
      el.copyBtnZh.textContent = "已複製";
      later(1600, resetCopyBtn);
    } catch (_) {
      // Fallback: prompt
      window.prompt("Copy this challenge:", text);
    }
  }

  function resetCopyBtn() {
    el.copyBtnEn.textContent = "Copy challenge link";
    el.copyBtnZh.textContent = "複製挑戰連結";
  }

  function readChallenge() {
    const params = new URLSearchParams(location.search);
    const raw = params.get("beat");
    if (!raw) return;
    const n = parseInt(raw, 10);
    if (Number.isFinite(n) && n > 0) {
      state.challenge = n;
      el.challengeBanner.hidden = false;
      el.challengeScoreEn.textContent = formatNum(n);
      el.challengeScoreZh.textContent = formatNum(n);
    }
  }

  // ---- events ----

  function bindPointer(button, handler) {
    let armed = false;
    button.addEventListener("pointerdown", (ev) => {
      if (ev.button != null && ev.button !== 0) return;
      armed = true;
      handler(ev);
    });
    button.addEventListener("click", (ev) => {
      if (armed) {
        ev.preventDefault();
        armed = false;
        return;
      }
      handler(ev);
    });
  }

  el.langBtn.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    localStorage.setItem(STORAGE.lang, state.lang);
    applyLang();
  });

  el.muteBtn.addEventListener("click", () => {
    state.mute = !state.mute;
    localStorage.setItem(STORAGE.mute, state.mute ? "1" : "0");
    applyMute();
    if (!state.mute) ctx();
  });

  bindPointer(el.startBtn, () => beginRun());
  bindPointer(el.retryBtn, () => beginRun());
  bindPointer(el.dashBtn, onDash);
  el.shareBtn.addEventListener("click", () => shareChallenge());
  el.copyBtn.addEventListener("click", () => copyChallenge());

  // Keyboard for desktop: space / enter to dash or start
  document.addEventListener("keydown", (ev) => {
    if (ev.repeat) return;
    if (ev.code !== "Space" && ev.code !== "Enter") return;
    if (ev.target && /^(INPUT|TEXTAREA|BUTTON)$/.test(ev.target.tagName)) {
      // still allow space on dash/start via button; skip if already a button focused
      if (ev.target.tagName === "BUTTON") return;
    }
    ev.preventDefault();
    if (state.screen === "title") beginRun();
    else if (state.screen === "over") beginRun();
    else if (state.screen === "play") onDash(ev);
  });

  // ---- init ----

  state.reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  state.best = loadBest();
  state.lang = detectLang();
  state.mute = localStorage.getItem(STORAGE.mute) === "1";
  state.stationIndex = Math.floor(Math.random() * STATIONS.length);
  state.boundIndex = Math.floor(Math.random() * BOUNDS.length);
  applyLang();
  applyMute();
  setScoreHud();
  readChallenge();
  showTitle();
})();
