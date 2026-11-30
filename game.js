(() => {
  "use strict";

  const STORAGE = {
    lang: "psb-lang-v1",
    mute: "psb-mute-v1",
    unlock: "psb-v2-unlock",
    bests: "psb-v2-bests",
    cleared: "psb-v2-cleared",
  };

  const LEVELS = [
    {
      id: "gap",
      act: "board",
      en: "Mind the Gap",
      zh: "請小心月台空隙",
      actEn: "Boarding",
      actZh: "上車",
      howEn: "Dash at the last possible moment. Let passengers off first. Later is better. Too late is humiliation.",
      howZh: "最後一刻衝上車。請先讓乘客下車。愈遲愈高分。太遲就出醜。",
      goal: 4,
      closeStart: 1520,
      closeStep: 35,
      closeMin: 1050,
      alight: true,
      threshold: 0.92,
    },
    {
      id: "faster",
      act: "board",
      en: "Faster Closing",
      zh: "車門加快",
      actEn: "Boarding",
      actZh: "上車",
      howEn: "The doors are impatient today. So should you be — but not too much. Let people off first.",
      howZh: "今日車門好急。你都要急——但唔好太急。仍然要先讓人落車。",
      goal: 4,
      closeStart: 980,
      closeStep: 35,
      closeMin: 700,
      alight: true,
      threshold: 0.92,
      sungChance: 0.3,
    },
    {
      id: "packed",
      act: "board",
      en: "Packed Car",
      zh: "逼爆車廂",
      actEn: "Boarding",
      actZh: "上車",
      howEn: "The car is full. Step left or right into the gap, then dash. Do not dash into a person.",
      howZh: "車廂逼爆。先踏去有空隙嗰邊，再衝。唔好衝入去人堆。",
      goal: 3,
      closeStart: 1320,
      closeStep: 40,
      closeMin: 900,
      packed: true,
      alight: true,
      threshold: 0.86,
      argueChance: 0.6,
    },
    {
      id: "rival",
      act: "board",
      en: "Queue-Cutter",
      zh: "有人搶閘",
      actEn: "Boarding",
      actZh: "上車",
      howEn: "A rival wants your sliver of door. Let people off, then go late — but go first.",
      howZh: "有人想搶你嗰條縫。先讓人落車，遲啲衝——但要衝得比佢快。",
      goal: 3,
      closeStart: 1280,
      closeStep: 40,
      closeMin: 820,
      rival: true,
      alight: true,
      threshold: 0.92,
    },
    {
      id: "bags",
      act: "seat",
      en: "Watch the Bags",
      zh: "睇實個袋",
      actEn: "Seat rush",
      actZh: "搶位",
      howEn: "Tells mean get ready: a look at the door, a bag lifted, a lean. They have to actually stand before you rush. A fake will embarrass you.",
      howZh: "有提示只係叫你準備：望門口、拎袋、傾前。佢真係企起身先好搶。假動作會令你出醜。",
      goal: 3,
      includeFake: true,
      includePriority: false,
    },
    {
      id: "priority",
      act: "seat",
      en: "Priority Seat",
      zh: "關愛座",
      actEn: "Seat rush",
      actZh: "搶位",
      howEn: "Same rush. Do not take a 關愛座 / priority seat. If you do, you will be scolded — and you will deserve it.",
      howZh: "同樣搶位。千祈唔好坐關愛座。坐咗就會被罵——而且罵得應份。",
      goal: 3,
      includeFake: true,
      includePriority: true,
    },
  ];

  const STATIONS = [
    { zh: "金鐘", en: "ADMIRALTY" }, { zh: "中環", en: "CENTRAL" },
    { zh: "上環", en: "SHEUNG WAN" }, { zh: "灣仔", en: "WAN CHAI" },
    { zh: "銅鑼灣", en: "CAUSEWAY BAY" }, { zh: "尖沙咀", en: "TSIM SHA TSUI" },
    { zh: "旺角", en: "MONG KOK" }, { zh: "太子", en: "PRINCE EDWARD" },
    { zh: "深水埗", en: "SHAM SHUI PO" }, { zh: "荔枝角", en: "LAI CHI KOK" },
    { zh: "美孚", en: "MEI FOO" }, { zh: "荃灣", en: "TSUEN WAN" },
    { zh: "觀塘", en: "KWUN TONG" }, { zh: "九龍塘", en: "KOWLOON TONG" },
    { zh: "沙田", en: "SHA TIN" }, { zh: "大圍", en: "TAI WAI" },
    { zh: "北角", en: "NORTH POINT" }, { zh: "鰂魚涌", en: "QUARRY BAY" },
    { zh: "西營盤", en: "SAI YING PUN" }, { zh: "堅尼地城", en: "KENNEDY TOWN" },
    { zh: "紅磡", en: "HUNG HOM" }, { zh: "佐敦", en: "JORDAN" },
    { zh: "黃大仙", en: "WONG TAI SIN" }, { zh: "將軍澳", en: "TSEUNG KWAN O" },
    { zh: "東涌", en: "TUNG CHUNG" }, { zh: "青衣", en: "TSING YI" },
    { zh: "元朗", en: "YUEN LONG" }, { zh: "屯門", en: "TUEN MUN" },
  ];

  const BOUNDS = [
    { zh: "往 屯門", en: "TO TUEN MUN" }, { zh: "往 柴灣", en: "TO CHAI WAN" },
    { zh: "往 羅湖", en: "TO LO WU" }, { zh: "往 堅尼地城", en: "TO KENNEDY TOWN" },
    { zh: "往 寶琳", en: "TO PO LAM" }, { zh: "往 荃灣", en: "TO TSUEN WAN" },
    { zh: "往 調景嶺", en: "TO TIU KENG LENG" }, { zh: "往 烏溪沙", en: "TO WU KAI SHA" },
  ];

  const LINES = {
    start: [
      { en: "The doors will close. You will not be ready.", zh: "車門會關。你唔會準備好。" },
      { en: "Let passengers off first. You will not always remember.", zh: "請先讓乘客下車。你唔會每次都記得。" },
      { en: "Later is better. Too late is art, then humiliation.", zh: "愈遲愈高分。太遲就係藝術，然後出醜。" },
    ],
    early: [
      { en: "The doors had barely yawned. Brave.", zh: "車門先開咗一條縫你就衝。好勇敢喔。" },
      { en: "On time. In this game, that is an insult.", zh: "準時。喺呢個遊戲入面，呢個係侮辱。" },
      { en: "Safe, early, and extremely un-Hong Kong.", zh: "安全、準時、完全唔香港。" },
      { en: "Congratulations. You commute like a tourist.", zh: "恭喜。你通勤嘅方式好觀光。" },
    ],
    safe: [
      { en: "Fine. You made the train. Nobody will write a song about it.", zh: "得啦，趕上喇。唔會有人寫歌頌讚你。" },
      { en: "A clean board. A boring story.", zh: "上得乾淨。故事好悶。" },
      { en: "You left two whole seconds on the table. Sleep well.", zh: "你仲有兩秒冇用完。早唞。" },
    ],
    tight: [
      { en: "Better. You almost looked like you live here.", zh: "好啲。睇落好似真係呢度長大。" },
      { en: "The gap was getting personal. I like it.", zh: "條縫開始有啲私人空間問題。我鍾意。" },
      { en: "The doors considered you, then allowed it.", zh: "車門考慮過你，然後批准。" },
    ],
    late: [
      { en: "There it is. That ugly, beautiful last second.", zh: "就係咁。醜陋又美麗嘅最後一秒。" },
      { en: "Your bag made it. Your dignity is in a meeting.", zh: "你個袋上到。你個面子去咗開會。" },
      { en: "That was late enough to brag about at dinner. Barely.", zh: "夠遲去飯局吹水。僅僅夠。" },
    ],
    insane: [
      { en: "You are a public menace and I am proud of you.", zh: "你係公共安全隱患。我以你為榮。" },
      { en: "The doors tasted your jacket and let you through. Respect.", zh: "車門咬咗你件外套一下，然後放行。佩服。" },
      { en: "Disgusting. Perfect. Do it again.", zh: "噁心。完美。再嚟。" },
      { en: "Please never do that with a real train. Here, though: exquisite.", zh: "真實車門請唔好咁做。不過喺呢度：精彩。" },
    ],
    fail: [
      { en: "The train left. So did your dignity.", zh: "車走咗。你個面子都一齊走咗。" },
      { en: "Please wait for the next train. It will also not wait for you.", zh: "請等下一班車。佢都唔會等你。" },
      { en: "You hesitated. The city noticed.", zh: "你猶豫咗。成個城市都見到。" },
      { en: "The doors have spoken. The doors said no.", zh: "車門已經表態。車門話唔得。" },
    ],
    alightFail: [
      { en: "Let passengers off first. That was not a suggestion.", zh: "請先讓乘客下車。呢句唔係建議。" },
      { en: "You boarded through a person. They have notes.", zh: "你穿過一個人上車。佢有嘢想講。" },
    ],
    packedFail: [
      { en: "That was a person. They would like their ribs back.", zh: "嗰度係一個人。佢想要返佢條肋骨。" },
      { en: "The gap was the other one. The empty one. Try looking.", zh: "空隙係另一邊。冇人嗰邊。試下睇。" },
    ],
    rivalFail: [
      { en: "They took your sliver. You watched it happen.", zh: "佢搶咗你嗰條縫。你睇住佢發生。" },
      { en: "Second place at a closing door is just the platform.", zh: "關門爭第二，就係留喺月台。" },
    ],
    supplies: [
      { en: "Supplies go first. 糧草先行. Your dinner made the train.", zh: "糧草先行。你份晚餐上到車。你冇。" },
      { en: "The takeaway found the gap. You found the platform.", zh: "外賣搵到條縫。你搵到月台。" },
      { en: "The bag is now a door ornament. You are not invited.", zh: "個袋而家係車門裝飾。你唔係受邀嘉賓。" },
    ],
    sung: [
      { en: "The captain is singing the doors closed. Stay focused.", zh: "車長用唱嘅方式關門。你仲係要集中。" },
    ],
    silentRow: [
      { en: "The doors closed. So did the debate.", zh: "車門一關。辯論亦都完。" },
      { en: "Whatever they were arguing about has been adjourned.", zh: "佢哋嘈緊嘅嘢，而家休會。" },
    ],
    moth: [
      { en: "It was a moth. Everyone has recovered. Barely.", zh: "只係隻飛蛾。大家都恢復咗。僅僅恢復。" },
      { en: "The car briefly starred in an action film. It was a moth.", zh: "車廂短暫變成動作片。原來係隻飛蛾。" },
    ],
    food: [
      { en: "That commuter is holding dinner, not eating it. The by-laws are watching.", zh: "那位乘客只係拎住晚餐，冇食。附例喺度睇住。" },
    ],
    seatEarly: [
      { en: "They had not stood up yet. You tackled a rumour.", zh: "佢都未企起身。你撲咗個傳聞。" },
      { en: "The tell means get ready, not get violent.", zh: "提示係叫你準備，唔係叫你撲過去。" },
    ],
    seatFake: [
      { en: "They were adjusting a bag, not leaving their life.", zh: "佢執緊個袋，唔係離開人生。" },
      { en: "That was a stretch, not a vacancy.", zh: "嗰下係伸懶腰，唔係有位出。" },
      { en: "Fake stand. You committed. The whole car noticed.", zh: "假動作。你認真咗。全卡都見到。" },
    ],
    seatLate: [
      { en: "The other commuter tapped sooner. The seat agrees.", zh: "另一位乘客早你一撳。個位同意。" },
      { en: "You watched the vacancy become someone else's evening.", zh: "你睇住個空位變成別人嘅夜晚。" },
    ],
    seatWin: [
      { en: "A seat. In this city. Imagine.", zh: "有位坐。喺呢個城市。想像一下。" },
      { en: "You sat like you had been training.", zh: "坐得幾專業。" },
      { en: "Claimed, fairly, at the last decent moment.", zh: "最後一個像樣嘅時刻，合理佔領。" },
    ],
    priorityWait: [
      { en: "You let the priority seat go. Civilization continues.", zh: "你冇搶關愛座。文明仲喺度。" },
      { en: "Correct. That seat was not a prize.", zh: "啱。嗰個位唔係獎品。" },
    ],
    priorityFail: [
      { en: "You sat. You fell. The lecture was earned.", zh: "你坐咗。你跌咗。呢餐罵得應份。" },
      { en: "The cane was very accurate. So was the point.", zh: "支拐杖指得幾準。講得都準。" },
    ],
    newBest: [
      { en: "New personal best. Tell no one. Or tell everyone.", zh: "新紀錄。唔好同人講。或者同全世界講。" },
    ],
    cleared: [
      { en: "Level cleared. The next one will not be kinder.", zh: "過咗關。下一關唔會更好人。" },
    ],
    campaign: [
      { en: "You finished the line. The city is not safer, but it is funnier.", zh: "你坐完呢程。城市冇因此更安全，但係好笑啲。" },
    ],
  };

  const TIERS = {
    early: { en: "ON TIME", zh: "準時" },
    safe: { en: "BOARDED", zh: "上車" },
    tight: { en: "TIGHT", zh: "逼車" },
    late: { en: "LAST SECOND", zh: "最後一秒" },
    insane: { en: "DOOR PINCH", zh: "夾到" },
    fail: { en: "TOO LATE", zh: "趕唔到" },
    alightFail: { en: "LET THEM OFF", zh: "請先落車" },
    packedFail: { en: "WRONG GAP", zh: "撞到人" },
    rivalFail: { en: "BEATEN TO IT", zh: "被搶閘" },
    supplies: { en: "SUPPLIES FIRST", zh: "糧草先行" },
    seatEarly: { en: "TOO SOON", zh: "太早" },
    seatFake: { en: "FAKE STAND", zh: "假動作" },
    seatLate: { en: "TOO LATE", zh: "坐唔到" },
    seatWin: { en: "SEATED", zh: "坐到" },
    priorityWait: { en: "WELL LEFT", zh: "讓到" },
    priorityFail: { en: "PRIORITY SEAT", zh: "關愛座" },
  };

  const SCOLD = [
    { en: "This is a priority seat. It is not yours.", zh: "呢個係關愛座。唔係你嘅。" },
    { en: "Please give this seat to someone who needs it.", zh: "請將座位讓畀有需要嘅人。" },
  ];

  const $ = (id) => document.getElementById(id);
  const el = {
    app: $("app"),
    langBtn: $("langBtn"), langBtnLabel: $("langBtnLabel"), langBtnSub: $("langBtnSub"),
    muteBtn: $("muteBtn"), muteBtnLabel: $("muteBtnLabel"), muteBtnSub: $("muteBtnSub"),
    bestEl: $("bestEl"), scoreEl: $("scoreEl"),
    hudLevel: $("hudLevel"), hudLevelEn: $("hudLevelEn"), hudLevelZh: $("hudLevelZh"),
    hudProgress: $("hudProgress"),
    doors: $("doors"), train: $("train"), player: $("player"),
    fx: $("fx"), verdict: $("verdict"), verdictTier: $("verdictTier"),
    verdictPts: $("verdictPts"), verdictGap: $("verdictGap"),
    lineEn: $("lineEn"), lineZh: $("lineZh"),
    dashBtn: $("dashBtn"), dashEn: $("dashEn"), dashZh: $("dashZh"),
    leftBtn: $("leftBtn"), rightBtn: $("rightBtn"),
    titleOverlay: $("titleOverlay"), selectOverlay: $("selectOverlay"),
    briefOverlay: $("briefOverlay"), overOverlay: $("overOverlay"),
    startBtn: $("startBtn"), retryBtn: $("retryBtn"), nextBtn: $("nextBtn"),
    shareBtn: $("shareBtn"), copyBtn: $("copyBtn"),
    copyBtnEn: $("copyBtnEn"), copyBtnZh: $("copyBtnZh"),
    levelsBtn: $("levelsBtn"), backTitleBtn: $("backTitleBtn"),
    briefStartBtn: $("briefStartBtn"), briefBackBtn: $("briefBackBtn"),
    challengeBanner: $("challengeBanner"), challengeEn: $("challengeEn"), challengeZh: $("challengeZh"),
    ledStation: $("ledStation"), ledBound: $("ledBound"), ledBoard: document.querySelector(".led-board"),
    overScore: $("overScore"), overMeta: $("overMeta"),
    overEn: $("overEn"), overZh: $("overZh"),
    overKickEn: $("overKickEn"), overKickZh: $("overKickZh"),
    levelList: $("levelList"),
    briefActEn: $("briefActEn"), briefActZh: $("briefActZh"),
    briefEn: $("briefEn"), briefZh: $("briefZh"),
    briefHowEn: $("briefHowEn"), briefHowZh: $("briefHowZh"),
    boardSet: $("boardSet"), carCabin: $("carCabin"),
    crowd: $("crowd"), alighters: $("alighters"),
    boardRival: $("boardRival"), gapHint: $("gapHint"),
    takeaway: $("takeaway"), arguers: $("arguers"),
    seatBank: $("seatBank"), aisle: $("aisle"), playerCabin: $("playerCabin"),
    seatRival: $("seatRival"), elder: $("elder"),
    scold: $("scold"), scoldEn: $("scoldEn"), scoldZh: $("scoldZh"),
    moth: $("moth"), foodHolder: $("foodHolder"),
  };

  const state = {
    screen: "title",
    lang: "en",
    mute: false,
    reducedMotion: false,
    levelIndex: 0,
    score: 0,
    progress: 0,
    unlocked: 0,
    bests: {},
    cleared: {},
    challenge: null,
    phase: "idle",
    open: 1,
    closeStart: 0,
    closeDuration: 1500,
    dashLocked: false,
    dashRatio: 0,
    raf: 0,
    timers: [],
    lastLines: {},
    stationIndex: 0,
    boundIndex: 0,
    lane: 1,
    gapLane: 1,
    rivalDashed: false,
    sungThisClose: false,
    sungOnceLine: false,
    mothUsed: false,
    foodLineUsed: false,
    argueThisTrain: false,
    seatQueue: [],
    seatEvent: null,
    seats: [],
    resultLine: null,
    didClear: false,
    didNewBest: false,
  };

  function level() { return LEVELS[state.levelIndex]; }
  function formatNum(n) { return (n || 0).toLocaleString("en-US"); }
  function overallBest() {
    return LEVELS.reduce((s, L) => s + (state.bests[L.id] || 0), 0);
  }

  function later(ms, fn) {
    const id = setTimeout(fn, ms);
    state.timers.push(id);
    return id;
  }
  function clearTimers() {
    state.timers.forEach((id) => clearTimeout(id));
    state.timers = [];
    if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
  }

  function loadProgress() {
    const u = parseInt(localStorage.getItem(STORAGE.unlock) || "0", 10);
    state.unlocked = Number.isFinite(u) && u > 0 ? Math.min(u, LEVELS.length - 1) : 0;
    try { state.bests = JSON.parse(localStorage.getItem(STORAGE.bests) || "{}") || {}; }
    catch (_) { state.bests = {}; }
    try { state.cleared = JSON.parse(localStorage.getItem(STORAGE.cleared) || "{}") || {}; }
    catch (_) { state.cleared = {}; }
  }
  function saveProgress() {
    localStorage.setItem(STORAGE.unlock, String(state.unlocked));
    localStorage.setItem(STORAGE.bests, JSON.stringify(state.bests));
    localStorage.setItem(STORAGE.cleared, JSON.stringify(state.cleared));
  }

  function detectLang() {
    const saved = localStorage.getItem(STORAGE.lang);
    if (saved === "zh" || saved === "en") return saved;
    return (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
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
    if (state.screen === "select") renderLevelList();
  }
  function applyMute() {
    el.muteBtn.setAttribute("aria-pressed", state.mute ? "true" : "false");
    el.muteBtnLabel.textContent = state.mute ? "×" : "♪";
    el.muteBtnSub.textContent = state.mute ? "OFF" : "ON";
  }

  function setScoreHud() {
    const L = level();
    const best = state.screen === "play" || state.screen === "over" || state.screen === "brief"
      ? (state.bests[L.id] || 0)
      : overallBest();
    el.scoreEl.textContent = formatNum(state.score);
    el.bestEl.textContent = formatNum(best);
    if (state.screen === "play" && L) {
      el.hudLevel.hidden = false;
      el.hudProgress.hidden = false;
      el.hudLevelEn.textContent = L.en;
      el.hudLevelZh.textContent = L.zh;
      el.hudProgress.textContent = `${state.progress} / ${L.goal}`;
    } else {
      el.hudLevel.hidden = true;
      el.hudProgress.hidden = true;
    }
  }

  function pickStation(start) {
    if (start) {
      state.stationIndex = Math.floor(Math.random() * STATIONS.length);
      state.boundIndex = Math.floor(Math.random() * BOUNDS.length);
    } else {
      state.stationIndex = (state.stationIndex + 1) % STATIONS.length;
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
    if (!line) return;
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
    tone(523.25, 0.11, 0, "triangle", 0.06);
    tone(392.0, 0.16, 0.12, "triangle", 0.06);
  }
  function sungClose() {
    // Typified "du du du du" / 「嘈嘈嘈」chant — not a copy of any recording.
    tone(392, 0.13, 0.00, "sine", 0.07);
    tone(392, 0.13, 0.16, "sine", 0.07);
    tone(349, 0.13, 0.32, "sine", 0.07);
    tone(330, 0.22, 0.48, "sine", 0.08);
    tone(392, 0.10, 0.18, "triangle", 0.03);
  }
  function closeTicks(duration) {
    if (!ctx()) return;
    let interval = 0.26;
    let t = 0.05;
    while (t < duration / 1000 - 0.04) {
      tone(1180, 0.035, t, "square", 0.035);
      interval = Math.max(0.065, interval * 0.84);
      t += interval;
    }
  }
  function sfxSuccess(tier) {
    tone(660, 0.07, 0, "square", 0.06);
    tone(880, 0.09, 0.07, "square", 0.05);
    if (tier === "insane" || tier === "late" || tier === "seatWin") tone(1174, 0.14, 0.14, "triangle", 0.05);
  }
  function sfxFail() {
    tone(180, 0.22, 0, "sawtooth", 0.07);
    tone(120, 0.35, 0.08, "sawtooth", 0.05);
  }
  function haptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) { /* ignore */ }
  }

  function setOpen(v) {
    state.open = Math.max(0, Math.min(1, v));
    el.doors.style.setProperty("--open", String(state.open));
  }

  function hideOverlays() {
    el.titleOverlay.hidden = true;
    el.selectOverlay.hidden = true;
    el.briefOverlay.hidden = true;
    el.overOverlay.hidden = true;
  }

  function setMode(mode) {
    el.app.classList.toggle("mode-board", mode === "board");
    el.app.classList.toggle("mode-seat", mode === "seat");
    el.boardSet.hidden = mode !== "board";
    el.carCabin.hidden = mode !== "seat";
  }

  function setDashLabel(board) {
    if (board) {
      el.dashEn.textContent = "DASH";
      el.dashZh.textContent = "衝";
    } else {
      el.dashEn.textContent = "RUSH";
      el.dashZh.textContent = "搶";
    }
  }

  function armDash(on) {
    el.dashBtn.disabled = !on;
    el.dashBtn.classList.toggle("is-armed", !!on);
    state.dashLocked = !on;
  }

  // ---- screens ----
  function showTitle() {
    clearTimers();
    state.screen = "title";
    state.phase = "idle";
    state.score = 0;
    el.app.classList.add("is-title");
    el.app.classList.remove("is-play");
    setMode("board");
    hideOverlays();
    el.titleOverlay.hidden = false;
    armDash(false);
    el.verdict.hidden = true;
    el.takeaway.hidden = true;
    el.player.className = "player";
    el.train.className = "train";
    setOpen(1);
    setScoreHud();
    say(pickLine("start"));
    updateChallengeBanner();
  }

  function showSelect() {
    clearTimers();
    state.screen = "select";
    state.phase = "idle";
    state.score = 0;
    el.app.classList.add("is-title");
    el.app.classList.remove("is-play");
    setMode("board");
    hideOverlays();
    el.selectOverlay.hidden = false;
    armDash(false);
    el.verdict.hidden = true;
    setScoreHud();
    renderLevelList();
  }

  function canPlay(i) {
    if (i <= state.unlocked) return true;
    if (state.challenge && state.challenge.lv === LEVELS[i].id) return true;
    return false;
  }

  function renderLevelList() {
    el.levelList.innerHTML = "";
    LEVELS.forEach((L, i) => {
      const playable = canPlay(i);
      const cleared = !!state.cleared[L.id];
      const best = state.bests[L.id] || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn";
      if (!playable) btn.classList.add("is-locked");
      if (cleared) btn.classList.add("is-cleared");
      if (state.challenge && state.challenge.lv === L.id) btn.classList.add("is-challenge");
      btn.disabled = !playable;
      const bestHtml = playable
        ? `<div class="level-best">${best ? formatNum(best) : "—"}</div>`
        : `<div class="level-best is-muted"><span class="en">LOCKED</span><span class="zh">未解鎖</span></div>`;
      btn.innerHTML =
        `<div class="level-num">${i + 1}</div>` +
        `<div class="level-name"><span class="en">${L.en}</span><span class="zh">${L.zh}</span></div>` +
        bestHtml;
      if (playable) btn.addEventListener("click", () => showBrief(i));
      el.levelList.appendChild(btn);
    });
  }

  function showBrief(index) {
    state.levelIndex = index;
    state.screen = "brief";
    const L = level();
    hideOverlays();
    el.briefOverlay.hidden = false;
    el.briefActEn.textContent = L.actEn;
    el.briefActZh.textContent = L.actZh;
    el.briefEn.textContent = L.en;
    el.briefZh.textContent = L.zh;
    el.briefHowEn.textContent = L.howEn;
    el.briefHowZh.textContent = L.howZh;
    setScoreHud();
  }

  function startLevel() {
    ctx();
    clearTimers();
    const L = level();
    state.screen = "play";
    state.score = 0;
    state.progress = 0;
    state.didClear = false;
    state.didNewBest = false;
    state.mothUsed = false;
    state.foodLineUsed = false;
    state.resultLine = null;
    el.app.classList.remove("is-title");
    el.app.classList.add("is-play");
    hideOverlays();
    el.verdict.hidden = true;
    el.scold.hidden = true;
    el.takeaway.hidden = true;
    setScoreHud();
    if (L.act === "board") startBoardingLevel();
    else startSeatLevel();
  }

  // ---- boarding ----
  function startBoardingLevel() {
    const L = level();
    setMode("board");
    setDashLabel(true);
    el.leftBtn.hidden = !L.packed;
    el.rightBtn.hidden = !L.packed;
    el.gapHint.hidden = L.id !== "gap";
    el.boardRival.hidden = !L.rival;
    el.boardRival.className = "rival";
    el.crowd.hidden = !L.packed;
    el.player.className = "player" + (L.packed ? " lane-1" : "");
    state.lane = 1;
    pickStation(true);
    arrive(true);
  }

  function setupPacked() {
    const L = level();
    if (!L.packed) {
      el.crowd.hidden = true;
      el.crowd.innerHTML = "";
      return;
    }
    state.gapLane = Math.floor(Math.random() * 3);
    const colors = ["t-sky", "t-plum", "t-grey", "t-olive"];
    const hairs = ["h-black", "h-brown", "h-dark", "h-silver"];
    el.crowd.hidden = false;
    el.crowd.innerHTML = "";
    for (let lane = 0; lane < 3; lane++) {
      if (lane === state.gapLane) continue;
      const n = document.createElement("div");
      n.className = `crowd-npc is-blocking lane-${lane}`;
      n.innerHTML = `<div class="npc-body"><div class="npc-head"></div><div class="npc-hair ${hairs[lane]}"></div><div class="npc-torso ${colors[lane]}"></div><div class="npc-arm l"></div><div class="npc-arm r"></div><div class="npc-legs"></div></div>`;
      el.crowd.appendChild(n);
    }
    if (!el.player.classList.contains("is-dashing")) {
      el.player.classList.remove("lane-0", "lane-1", "lane-2");
      el.player.classList.add("player", `lane-${state.lane}`);
    }
  }

  function setupArguers() {
    const L = level();
    const chance = L.argueChance || 0.08;
    state.argueThisTrain = Math.random() < chance;
    el.arguers.hidden = !state.argueThisTrain;
    el.arguers.classList.remove("is-silent");
  }

  function stepLane(dir) {
    const L = level();
    if (!L || !L.packed || state.screen !== "play") return;
    if (state.phase === "result") return;
    state.lane = Math.max(0, Math.min(2, state.lane + dir));
    el.player.classList.remove("lane-0", "lane-1", "lane-2");
    el.player.classList.add(`lane-${state.lane}`);
  }

  function arrive(first) {
    const L = level();
    state.phase = "arrive";
    state.rivalDashed = false;
    state.sungThisClose = false;
    armDash(false);
    el.verdict.hidden = true;
    el.takeaway.hidden = true;
    el.player.classList.remove("is-dashing", "is-pinch", "is-fail", "is-bump");
    el.train.classList.remove("is-leaving");
    el.boardRival.classList.remove("is-lean", "is-dashing", "is-win");
    el.alighters.innerHTML = "";
    setOpen(0);
    if (first || !state.reducedMotion) {
      el.train.classList.add("is-arriving");
      requestAnimationFrame(() => el.train.classList.remove("is-arriving"));
    }
    setupPacked();
    setupArguers();
    updateLed();
    later(first ? 280 : 160, () => {
      state.phase = "open";
      animateDoorsTo(1, state.reducedMotion ? 80 : 360, () => {
        if (L.alight) startAlight();
        else beginWait();
      });
    });
  }

  function startAlight() {
    state.phase = "alight";
    armDash(true); // they CAN dash, but it will fail
    const n = 1 + (Math.random() < 0.45 ? 1 : 0);
    const colors = ["t-sand", "t-teal", "t-plum"];
    for (let i = 0; i < n; i++) {
      const a = document.createElement("div");
      const side = i % 2 === 0 ? "left" : "right";
      a.className = "alighter";
      a.style.left = (42 + i * 12) + "%";
      a.innerHTML = `<div class="npc-body"><div class="npc-head"></div><div class="npc-hair h-dark"></div><div class="npc-torso ${colors[i]}"></div><div class="npc-arm l"></div><div class="npc-arm r"></div><div class="npc-legs"></div></div>`;
      el.alighters.appendChild(a);
      later(80 + i * 90, () => a.classList.add(side === "left" ? "exit-left" : "exit-right"));
    }
    later(state.reducedMotion ? 280 : 700, () => {
      if (state.phase !== "alight") return;
      el.alighters.innerHTML = "";
      beginWait();
    });
  }

  function beginWait() {
    if (state.screen !== "play") return;
    state.phase = "wait";
    armDash(true);
    const L = level();
    const boarded = state.progress;
    const min = Math.max(180, 480 - boarded * 18);
    const max = Math.max(min + 140, 1000 - boarded * 40);
    later(min + Math.random() * (max - min), startClosing);
    if (L.act === "seat") return;
    if (!state.foodLineUsed && Math.random() < 0.12) {
      // flavor only on boarding if a packed interior is visible — skip, used in seat
    }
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
      if (p < 1) state.raf = requestAnimationFrame(step);
      else if (done) done();
    };
    state.raf = requestAnimationFrame(step);
  }

  function startClosing() {
    if (state.phase !== "wait" || state.screen !== "play") return;
    const L = level();
    state.phase = "closing";
    state.closeDuration = Math.max(L.closeMin || 720, (L.closeStart || 1500) - state.progress * (L.closeStep || 50));
    state.closeStart = performance.now();
    const sungChance = L.sungChance || 0.09;
    state.sungThisClose = Math.random() < sungChance;
    el.ledBoard.classList.toggle("is-sung", state.sungThisClose);
    if (state.sungThisClose) {
      sungClose();
      if (!state.sungOnceLine) {
        state.sungOnceLine = true;
        say(pickLine("sung"));
      }
    } else {
      chimeClose();
      closeTicks(state.closeDuration);
    }
    if (L.rival) scheduleRival();
    const tick = (now) => {
      if (state.phase !== "closing") return;
      const p = Math.min(1, (now - state.closeStart) / state.closeDuration);
      setOpen(1 - p);
      if (p >= 1) {
        setOpen(0);
        resolveBoard(1, false, "fail");
        return;
      }
      state.raf = requestAnimationFrame(tick);
    };
    state.raf = requestAnimationFrame(tick);
  }

  function scheduleRival() {
    const L = level();
    // Rival leans, then dashes at a late but beatable moment.
    const dashAt = 0.82 + Math.random() * 0.06;
    const leanAt = Math.max(0.68, dashAt - 0.14);
    const leanMs = state.closeDuration * leanAt;
    const dashMs = state.closeDuration * dashAt;
    later(leanMs, () => {
      if (state.phase !== "closing") return;
      el.boardRival.classList.add("is-lean");
    });
    later(dashMs, () => {
      if (state.phase !== "closing" && state.phase !== "wait") return;
      if (state.phase === "result") return;
      state.rivalDashed = true;
      el.boardRival.classList.remove("is-lean");
      el.boardRival.classList.add("is-dashing");
      // If the player has not dashed, the rival claims the last sliver once the gap is tight.
      later(160, () => {
        if (state.phase === "closing" && state.rivalDashed) {
          resolveBoard(closeProgress(), false, "rivalFail");
        }
      });
    });
    void L;
  }

  function closeProgress() {
    if (state.phase === "wait" || state.phase === "open" || state.phase === "arrive" || state.phase === "alight") return 0;
    if (state.phase !== "closing") return state.dashRatio || 0;
    const t = performance.now() - state.closeStart;
    return Math.max(0, Math.min(1, t / state.closeDuration));
  }

  function boardTier(r, success) {
    if (!success) return "fail";
    if (r < 0.16) return "early";
    if (r < 0.42) return "safe";
    if (r < 0.68) return "tight";
    if (r < 0.86) return "late";
    return "insane";
  }
  function boardScore(r, boarded) {
    const base = Math.round(60 * Math.exp(r * 3.4));
    return Math.round(base * (1 + boarded * 0.25));
  }

  function onDash(ev) {
    if (ev) ev.preventDefault();
    if (state.screen !== "play" || state.dashLocked) return;
    const L = level();
    if (L.act === "seat") return onSeatRush();
    if (state.phase === "alight") {
      resolveBoard(0, false, "alightFail");
      return;
    }
    if (state.phase !== "wait" && state.phase !== "closing") return;
    const r = state.phase === "wait" ? 0 : closeProgress();
    if (L.packed && state.lane !== state.gapLane) {
      resolveBoard(r, false, "packedFail");
      return;
    }
    if (L.rival && state.rivalDashed) {
      resolveBoard(r, false, "rivalFail");
      return;
    }
    const success = r < (L.threshold || 0.92);
    if (state.phase === "closing" && state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    resolveBoard(r, success, success ? boardTier(r, true) : "fail");
  }

  function silenceArguers() {
    if (!state.argueThisTrain || el.arguers.hidden) return;
    el.arguers.classList.add("is-silent");
  }

  function maybeTakeaway(kind, r) {
    if (kind !== "fail") return false;
    // Bag slips through on a close miss (player dashed too late) — typified 糧草先行.
    const closeMiss = r >= (level().threshold || 0.92) && r < 1;
    const neverDashed = r >= 0.999;
    if (closeMiss || (neverDashed && Math.random() < 0.28)) {
      el.takeaway.hidden = false;
      return true;
    }
    return false;
  }

  function resolveBoard(r, success, kind) {
    if (state.phase === "result") return;
    state.phase = "result";
    state.dashRatio = r;
    armDash(false);
    const L = level();
    const threshold = L.threshold || 0.92;
    silenceArguers();
    el.ledBoard.classList.remove("is-sung");

    let supplies = false;
    if (!success && kind === "fail") supplies = maybeTakeaway(kind, r);

    const bucket = supplies ? "supplies" : kind;
    const line = pickLine(bucket);
    if (supplies) kind = "supplies";
    if (state.argueThisTrain && (success || kind === "fail" || kind === "supplies") && Math.random() < 0.45) {
      // occasional extra line after silence, only if not overwriting supplies
      if (!supplies && success) later(500, () => say(pickLine("silentRow")));
    }
    say(line);
    state.resultLine = line;

    const remaining = (1 - r) * (state.closeDuration || 1500);
    const lateBy = (r - threshold) * (state.closeDuration || 1500);

    if (success) {
      const pts = boardScore(r, state.progress);
      state.score += pts;
      state.progress += 1;
      setScoreHud();
      showVerdict(kind, pts, remaining, true);
      el.player.classList.add(kind === "insane" ? "is-pinch" : "is-dashing");
      el.fx.className = "fx flash-good" + (kind === "insane" || kind === "late" ? " shake" : "");
      sfxSuccess(kind);
      haptic(kind === "insane" ? [12, 30, 18] : 12);
      later(state.reducedMotion ? 280 : 620, () => {
        el.fx.className = "fx";
        el.player.classList.remove("is-dashing", "is-pinch");
        if (state.progress >= L.goal) return levelClear(line);
        pickStation(false);
        arrive(false);
      });
    } else {
      showVerdict(kind, 0, lateBy, false);
      if (kind === "packedFail") el.player.classList.add("is-bump");
      else el.player.classList.add("is-fail");
      if (kind === "rivalFail") {
        el.boardRival.classList.add("is-win");
        setOpen(Math.min(state.open, 0.12));
      } else {
        setOpen(0);
      }
      el.fx.className = "fx flash-bad shake";
      sfxFail();
      haptic([40, 40, 80]);
      later(220, () => el.train.classList.add("is-leaving"));
      later(state.reducedMotion ? 500 : 900, () => {
        el.fx.className = "fx";
        levelFail(line);
      });
    }
  }

  // ---- seat rush ----
  function startSeatLevel() {
    const L = level();
    setMode("seat");
    setDashLabel(false);
    el.leftBtn.hidden = true;
    el.rightBtn.hidden = true;
    el.gapHint.hidden = true;
    el.elder.hidden = !L.includePriority;
    el.elder.classList.remove("is-pointing");
    el.elder.style.left = "";
    el.elder.style.bottom = "";
    el.scold.hidden = true;
    el.moth.hidden = true;
    el.carCabin.classList.remove("is-moth-panic");
    el.playerCabin.className = "player player-cabin";
    el.playerCabin.style.left = "";
    el.playerCabin.style.bottom = "";
    el.seatRival.className = "npc seat-rival";
    el.seatRival.style.left = "";
    el.seatRival.style.bottom = "";
    pickStation(true);
    renderSeats();
    buildSeatQueue();
    armDash(true);
    state.phase = "watch";
    say({
      en: "Watch the tells. Rush only when they stand.",
      zh: "睇實提示。佢企起身先好搶。",
    });
    later(700, () => {
      if (!state.foodLineUsed && Math.random() < 0.4) {
        state.foodLineUsed = true;
        say(pickLine("food"));
      }
    });
    later(1400, () => nextSeatEvent());
  }

  function renderSeats() {
    const colors = ["t-sky", "t-plum", "t-grey", "t-olive", "t-sand"];
    const hairs = ["h-black", "h-brown", "h-dark", "h-silver", "h-black"];
    el.seatBank.innerHTML = "";
    state.seats = [];
    for (let i = 0; i < 5; i++) {
      const priority = i === 0 || i === 4;
      const node = document.createElement("div");
      node.className = "seat" + (priority ? " is-priority" : "");
      node.innerHTML =
        (priority ? `<div class="seat-tag"><span class="en">PRIORITY</span><span class="zh">關愛座</span></div>` : "") +
        `<div class="sitter" data-seat="${i}"><div class="sitter-bag"></div><div class="npc-body"><div class="npc-head"></div><div class="npc-hair ${hairs[i]}"></div><div class="npc-torso ${colors[i]}"></div><div class="npc-arm l"></div><div class="npc-arm r"></div><div class="npc-legs"></div></div></div>`;
      el.seatBank.appendChild(node);
      state.seats.push({
        i, priority, occupied: true, el: node, sitter: node.querySelector(".sitter"),
      });
    }
  }

  function buildSeatQueue() {
    const L = level();
    const q = [];
    q.push("real");
    if (L.includePriority) q.push("priority");
    if (L.includeFake) q.push(Math.random() < 0.5 ? "fake-bag" : "fake-stretch");
    q.push("real");
    if (L.includePriority) q.push(Math.random() < 0.5 ? "priority" : (Math.random() < 0.5 ? "fake-bag" : "fake-stretch"));
    else if (L.includeFake) q.push(Math.random() < 0.5 ? "fake-bag" : "fake-stretch");
    q.push("real");
    state.seatQueue = q;
  }

  function pickSeat(kind) {
    const occupied = state.seats.filter((s) => s.occupied);
    const pool = kind === "priority"
      ? occupied.filter((s) => s.priority)
      : occupied.filter((s) => !s.priority);
    const list = pool.length ? pool : occupied;
    if (!list.length) {
      state.seats.forEach((s) => {
        if (!s.occupied) {
          s.occupied = true;
          s.el.classList.remove("is-empty");
          s.sitter.className = "sitter";
        }
      });
      return pickSeat(kind);
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  function clearSitterAnim(seat) {
    if (!seat) return;
    seat.sitter.classList.remove("is-looking", "is-bag", "is-lean", "is-half", "is-standing", "is-gone");
  }

  function nextSeatEvent() {
    if (state.screen !== "play") return;
    const L = level();
    if (state.progress >= L.goal) return levelClear(state.resultLine || pickLine("cleared"));
    el.verdict.hidden = true;
    el.playerCabin.className = "player player-cabin";
    el.playerCabin.style.left = "";
    el.playerCabin.style.bottom = "";
    el.seatRival.className = "npc seat-rival";
    el.seatRival.style.left = "";
    el.seatRival.style.bottom = "";
    maybeMoth();
    let kind = state.seatQueue.shift();
    if (!kind) kind = "real";
    if (kind === "priority" && !state.seats.some((s) => s.occupied && s.priority)) kind = "real";
    const seat = pickSeat(kind);
    state.seatEvent = { type: kind, seat };
    el.app.dataset.event = kind;
    startTell(kind, seat);
  }

  function startTell(kind, seat) {
    state.phase = "tell";
    armDash(true);
    clearSitterAnim(seat);
    state.seats.forEach((s) => s.el.classList.remove("is-active"));
    seat.el.classList.add("is-active");
    if (kind === "real" || kind === "priority") {
      seat.sitter.classList.add("is-looking");
      later(550, () => {
        if (state.seatEvent && state.seatEvent.seat !== seat) return;
        if (state.phase !== "tell") return;
        seat.sitter.classList.add("is-bag");
      });
      later(1050, () => {
        if (state.phase !== "tell") return;
        seat.sitter.classList.add("is-lean");
      });
      later(1450, () => {
        if (state.phase !== "tell") return;
        beginStand(kind, seat);
      });
    } else if (kind === "fake-bag") {
      seat.sitter.classList.add("is-bag");
      later(700, () => {
        if (state.phase !== "tell") return;
        seat.sitter.classList.remove("is-bag");
        later(400, () => finishFake());
      });
    } else {
      seat.sitter.classList.add("is-half");
      later(550, () => {
        if (state.phase !== "tell") return;
        seat.sitter.classList.remove("is-half");
        later(350, () => finishFake());
      });
    }
  }

  function finishFake() {
    if (state.phase !== "tell") return;
    state.phase = "watch";
    if (state.seatEvent && state.seatEvent.seat) state.seatEvent.seat.el.classList.remove("is-active");
    state.seatEvent = null;
    el.app.dataset.event = "";
    later(600, () => nextSeatEvent());
  }

  function beginStand(kind, seat) {
    state.phase = "stand";
    seat.sitter.classList.remove("is-lean");
    seat.sitter.classList.add("is-standing");
    const windowMs = kind === "priority" ? 1250 : 900;
    later(220, () => {
      if (state.phase !== "stand") return;
      seat.sitter.classList.add("is-gone");
      seat.occupied = false;
      seat.el.classList.add("is-empty");
    });
    if (kind === "priority") {
      later(windowMs, () => {
        if (state.phase !== "stand") return;
        // Player correctly waited. Elder sits, bonus, continue.
        resolvePriorityWait(seat);
      });
    } else {
      later(320, () => {
        if (state.phase !== "stand") return;
        // rival starts moving toward the seat
        rushToSeat(el.seatRival, seat, false);
      });
      later(windowMs, () => {
        if (state.phase !== "stand") return;
        resolveSeat("seatLate", false, seat);
      });
    }
  }

  function seatPosition(seat) {
    const node = seat && seat.el;
    const aisleNode = el.aisle || $("aisle");
    if (!node || !aisleNode) return { left: "50%", bottom: "42%" };
    const r = node.getBoundingClientRect();
    const aisle = aisleNode.getBoundingClientRect();
    const mid = r.left + r.width / 2;
    const leftPct = aisle.width ? ((mid - aisle.left) / aisle.width) * 100 : 50;
    return { left: leftPct + "%", bottom: "42%" };
  }

  function rushToSeat(node, seat, isPlayer) {
    const pos = seatPosition(seat);
    node.style.left = pos.left;
    node.style.bottom = isPlayer ? "38%" : "36%";
    if (!isPlayer) node.classList.add("is-rushing");
  }

  function onSeatRush() {
    if (state.dashLocked) return;
    const ev = state.seatEvent;
    if (state.phase === "watch" || !ev) {
      say({ en: "Wait for a tell. Then wait for them to stand.", zh: "等提示。然後等佢企起身。" });
      return;
    }
    if (state.phase === "tell") {
      const failKind = (ev.type === "fake-bag" || ev.type === "fake-stretch") ? "seatFake" : "seatEarly";
      resolveSeat(failKind, false, ev.seat);
      return;
    }
    if (state.phase !== "stand") return;
    if (ev.type === "priority") {
      resolvePriorityFail(ev.seat);
      return;
    }
    resolveSeat("seatWin", true, ev.seat);
  }

  function resolveSeat(kind, success, seat) {
    if (state.phase === "result") return;
    state.phase = "result";
    armDash(false);
    const line = pickLine(kind);
    say(line);
    state.resultLine = line;
    if (success) {
      const pts = Math.round(400 + state.progress * 120 + Math.random() * 40);
      state.score += pts;
      state.progress += 1;
      setScoreHud();
      showVerdict(kind, pts, 0, true);
      rushToSeat(el.playerCabin, seat, true);
      el.playerCabin.classList.add("is-rushing", "is-sat");
      el.fx.className = "fx flash-good";
      sfxSuccess("seatWin");
      haptic(12);
      later(state.reducedMotion ? 400 : 750, () => {
        el.fx.className = "fx";
        const L = level();
        if (state.progress >= L.goal) return levelClear(line);
        nextSeatEvent();
      });
    } else {
      showVerdict(kind, 0, 0, false);
      if (kind === "seatLate") rushToSeat(el.seatRival, seat, false);
      else el.playerCabin.classList.add("is-fail");
      el.fx.className = "fx flash-bad shake";
      sfxFail();
      haptic([40, 40, 80]);
      later(state.reducedMotion ? 500 : 900, () => {
        el.fx.className = "fx";
        levelFail(line);
      });
    }
  }

  function resolvePriorityWait(seat) {
    state.phase = "result";
    armDash(false);
    const line = pickLine("priorityWait");
    say(line);
    const pts = 250;
    state.score += pts;
    setScoreHud();
    showVerdict("priorityWait", pts, 0, true);
    // Elder sits, dignified.
    el.elder.hidden = false;
    const pos = seatPosition(seat);
    el.elder.style.left = pos.left;
    el.elder.style.bottom = "36%";
    later(400, () => {
      seat.occupied = true;
      seat.el.classList.remove("is-empty");
      // hide sitter? elder is sitting visually by standing in the bay — keep seat tagged, no young sitter
      seat.sitter.classList.add("is-gone");
    });
    sfxSuccess("seatWin");
    later(900, () => {
      el.elder.style.left = "";
      el.elder.style.bottom = "";
      // Refill the priority seat with the elder "settled" — keep it occupied so it can happen again
      seat.sitter.className = "sitter is-gone";
      // Actually keep the seat occupied visually: show elder sitting then reset elder to aisle
      later(200, () => {
        // restore a sitter (the older passenger now sits — use silver hair)
        seat.sitter.className = "sitter";
        const hair = seat.sitter.querySelector(".npc-hair");
        const torso = seat.sitter.querySelector(".npc-torso");
        if (hair) hair.className = "npc-hair h-silver";
        if (torso) torso.className = "npc-torso t-navy-coat";
        el.elder.hidden = false; // elder stays in aisle if another priority remains; if they sat, hide aisle elder
        el.elder.hidden = true;
        nextSeatEvent();
        // If another priority event may happen, show a second dignified passenger later — keep one elder in aisle
        later(200, () => {
          if (level().includePriority) el.elder.hidden = false;
        });
      });
    });
  }

  function resolvePriorityFail(seat) {
    if (state.phase === "result") return;
    state.phase = "result";
    armDash(false);
    const line = pickLine("priorityFail");
    say(line);
    state.resultLine = line;
    rushToSeat(el.playerCabin, seat, true);
    el.playerCabin.classList.add("is-sat");
    showVerdict("priorityFail", 0, 0, false);
    const sc = SCOLD[Math.floor(Math.random() * SCOLD.length)];
    later(280, () => {
      el.elder.hidden = false;
      el.elder.classList.add("is-pointing");
      const pos = seatPosition(seat);
      el.elder.style.left = `calc(${pos.left} - 12%)`;
      el.elder.style.bottom = "20%";
      el.scoldEn.textContent = sc.en;
      el.scoldZh.textContent = sc.zh;
      el.scold.hidden = false;
      haptic([30, 40, 60]);
      tone(220, 0.18, 0, "square", 0.05);
    });
    later(700, () => {
      el.playerCabin.classList.remove("is-sat");
      el.playerCabin.classList.add("is-fall");
      sfxFail();
    });
    later(1800, () => {
      el.scold.hidden = true;
      levelFail(line);
    });
  }

  function maybeMoth() {
    if (state.mothUsed || Math.random() > 0.16) return;
    state.mothUsed = true;
    el.moth.hidden = false;
    el.carCabin.classList.add("is-moth-panic");
    later(1600, () => {
      el.carCabin.classList.remove("is-moth-panic");
      say(pickLine("moth"));
    });
    later(2300, () => { el.moth.hidden = true; });
  }

  // ---- verdict / end ----
  function showVerdict(kind, pts, ms, success) {
    const t = TIERS[kind] || TIERS.fail;
    el.verdict.hidden = false;
    el.verdict.classList.toggle("is-fail", !success);
    el.verdictTier.innerHTML = `<span class="en">${t.en}</span><span class="zh">${t.zh}</span>`;
    if (success && pts) {
      el.verdictPts.textContent = `+${formatNum(pts)}`;
      if (kind === "priorityWait") {
        el.verdictGap.innerHTML = `<span class="en">You left the priority seat</span><span class="zh">你讓咗關愛座</span>`;
      } else if (ms > 0) {
        const sec = Math.max(0, ms) / 1000;
        el.verdictGap.innerHTML =
          `<span class="en">${sec.toFixed(2)}s of gap left</span>` +
          `<span class="zh">仲有 ${sec.toFixed(2)} 秒空隙</span>`;
      } else {
        el.verdictGap.innerHTML = "";
      }
    } else {
      el.verdictPts.textContent = "";
      if (ms > 0 && (kind === "fail" || kind === "supplies")) {
        const sec = Math.max(0, ms) / 1000;
        el.verdictGap.innerHTML =
          `<span class="en">${sec.toFixed(2)}s too late</span>` +
          `<span class="zh">遲咗 ${sec.toFixed(2)} 秒</span>`;
      } else {
        el.verdictGap.innerHTML = "";
      }
    }
  }

  function recordScore() {
    const id = level().id;
    if (state.score > (state.bests[id] || 0)) {
      state.bests[id] = state.score;
      state.didNewBest = true;
    }
    saveProgress();
  }

  function levelFail(line) {
    clearTimers();
    recordScore();
    state.didClear = false;
    showOver(false, line);
  }

  function levelClear(line) {
    clearTimers();
    const L = level();
    state.cleared[L.id] = true;
    if (state.levelIndex + 1 < LEVELS.length && state.levelIndex + 1 > state.unlocked) {
      // only auto-unlock next if this level was in the campaign sequence (not a jump-ahead challenge unless previous cleared)
      const prevOk = LEVELS.slice(0, state.levelIndex).every((x) => state.cleared[x.id]);
      if (prevOk) state.unlocked = Math.max(state.unlocked, state.levelIndex + 1);
    } else if (state.levelIndex + 1 < LEVELS.length && state.levelIndex === state.unlocked) {
      state.unlocked = state.levelIndex + 1;
    }
    // If they played in order, unlock next
    if (state.levelIndex === 0 || LEVELS.slice(0, state.levelIndex).every((x) => state.cleared[x.id])) {
      state.unlocked = Math.max(state.unlocked, Math.min(state.levelIndex + 1, LEVELS.length - 1));
    }
    recordScore();
    state.didClear = true;
    const all = LEVELS.every((x) => state.cleared[x.id]);
    const endLine = all ? pickLine("campaign") : pickLine("cleared");
    const merged = line ? { en: `${line.en} ${endLine.en}`, zh: `${line.zh} ${endLine.zh}` } : endLine;
    showOver(true, merged, all);
  }

  function showOver(cleared, line, all) {
    state.screen = "over";
    state.phase = "idle";
    armDash(false);
    el.verdict.hidden = true;
    el.app.classList.add("is-title");
    const L = level();
    const allDone = !!all;
    if (cleared && allDone) {
      el.overKickEn.textContent = "Line complete";
      el.overKickZh.textContent = "坐完呢程";
    } else if (cleared) {
      el.overKickEn.textContent = "Level cleared";
      el.overKickZh.textContent = "過咗關";
    } else {
      el.overKickEn.textContent = L.act === "seat" ? "No seat" : "Doors closed";
      el.overKickZh.textContent = L.act === "seat" ? "坐唔到" : "車門已關閉";
    }
    el.overScore.textContent = formatNum(state.score);
    let meta =
      `<span class="en">${L.en} · ${state.progress}/${L.goal}</span>` +
      `<span class="zh">${L.zh} · ${state.progress}/${L.goal}</span>`;
    if (state.didNewBest && state.score > 0) {
      meta += `<span class="best-badge"><span class="en">NEW BEST</span><span class="zh">新紀錄</span></span>`;
    } else if (state.bests[L.id]) {
      meta +=
        `<span class="en">Best ${formatNum(state.bests[L.id])}</span>` +
        `<span class="zh">最高 ${formatNum(state.bests[L.id])}</span>`;
    }
    if (state.challenge && state.challenge.lv === L.id && state.challenge.beat) {
      const t = state.challenge.beat;
      if (state.score > t) {
        meta += `<span class="en">You beat the challenge of ${formatNum(t)}.</span><span class="zh">你贏咗 ${formatNum(t)} 分嘅挑戰。</span>`;
      } else if (state.score === t) {
        meta += `<span class="en">You tied the challenge of ${formatNum(t)}.</span><span class="zh">打和 ${formatNum(t)} 分嘅挑戰。</span>`;
      } else {
        meta += `<span class="en">Challenge was ${formatNum(t)}. Not this time.</span><span class="zh">挑戰係 ${formatNum(t)} 分。呢次未得。</span>`;
      }
    }
    el.overMeta.innerHTML = meta;
    if (state.didNewBest && state.score > 0 && !cleared) {
      const nb = pickLine("newBest");
      el.overEn.textContent = `${line.en} ${nb.en}`;
      el.overZh.textContent = `${line.zh} ${nb.zh}`;
    } else {
      el.overEn.textContent = line ? line.en : "";
      el.overZh.textContent = line ? line.zh : "";
    }
    const hasNext = cleared && state.levelIndex + 1 < LEVELS.length && canPlay(state.levelIndex + 1);
    el.nextBtn.hidden = !hasNext;
    el.retryBtn.hidden = false;
    resetCopyBtn();
    hideOverlays();
    el.overOverlay.hidden = false;
    setScoreHud();
  }

  // ---- share ----
  function challengeUrl(score, lv) {
    const u = new URL(location.href);
    u.search = "";
    u.hash = "";
    if (lv) u.searchParams.set("lv", lv);
    u.searchParams.set("beat", String(score));
    return u.toString();
  }
  function shareText(score) {
    const L = level();
    const url = challengeUrl(score, L.id);
    return (
      `I scored ${formatNum(score)} on ${L.en} / ${L.zh} in Please Stand Back / 請勿靠近車門.\n` +
      `我喺「請勿靠近車門」嘅「${L.zh}」入面拿咗 ${formatNum(score)} 分。你得唔得？\n` +
      url
    );
  }
  async function shareChallenge() {
    const text = shareText(state.score);
    const url = challengeUrl(state.score, level().id);
    if (navigator.share) {
      try {
        await navigator.share({ title: "Please Stand Back / 請勿靠近車門", text, url });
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
    const lv = params.get("lv");
    const n = raw ? parseInt(raw, 10) : 0;
    const known = LEVELS.find((L) => L.id === lv);
    if ((Number.isFinite(n) && n > 0) || known) {
      state.challenge = { beat: Number.isFinite(n) && n > 0 ? n : 0, lv: known ? known.id : null };
    }
    updateChallengeBanner();
  }
  function updateChallengeBanner() {
    const c = state.challenge;
    if (!c || (!c.beat && !c.lv)) {
      el.challengeBanner.hidden = true;
      return;
    }
    const L = c.lv ? LEVELS.find((x) => x.id === c.lv) : null;
    const scoreBit = c.beat ? formatNum(c.beat) : "";
    if (L && c.beat) {
      el.challengeEn.innerHTML = `Beat <strong>${scoreBit}</strong> on ${L.en}.`;
      el.challengeZh.innerHTML = `喺「${L.zh}」挑戰 <strong>${scoreBit}</strong> 分。你得唔得？`;
    } else if (L) {
      el.challengeEn.innerHTML = `A commuter challenged you on ${L.en}.`;
      el.challengeZh.innerHTML = `有人挑戰你玩「${L.zh}」。`;
    } else {
      el.challengeEn.innerHTML = `A commuter scored <strong>${scoreBit}</strong>. Beat them.`;
      el.challengeZh.innerHTML = `有人拿咗 <strong>${scoreBit}</strong> 分。你得唔得？`;
    }
    el.challengeBanner.hidden = false;
  }

  // ---- events ----
  function bindPointer(button, handler) {
    if (!button) return;
    let armed = false;
    button.addEventListener("pointerdown", (ev) => {
      if (ev.button != null && ev.button !== 0) return;
      armed = true;
      handler(ev);
    });
    button.addEventListener("click", (ev) => {
      if (armed) { ev.preventDefault(); armed = false; return; }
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

  bindPointer(el.startBtn, () => showSelect());
  bindPointer(el.backTitleBtn, () => showTitle());
  bindPointer(el.briefStartBtn, () => startLevel());
  bindPointer(el.briefBackBtn, () => showSelect());
  bindPointer(el.retryBtn, () => startLevel());
  bindPointer(el.nextBtn, () => {
    if (state.levelIndex + 1 < LEVELS.length) showBrief(state.levelIndex + 1);
    else showSelect();
  });
  bindPointer(el.levelsBtn, () => showSelect());
  bindPointer(el.dashBtn, onDash);
  bindPointer(el.leftBtn, () => stepLane(-1));
  bindPointer(el.rightBtn, () => stepLane(1));
  el.shareBtn.addEventListener("click", () => shareChallenge());
  el.copyBtn.addEventListener("click", () => copyChallenge());

  document.addEventListener("keydown", (ev) => {
    if (ev.repeat) return;
    if (ev.code === "ArrowLeft") { ev.preventDefault(); stepLane(-1); return; }
    if (ev.code === "ArrowRight") { ev.preventDefault(); stepLane(1); return; }
    if (ev.code !== "Space" && ev.code !== "Enter") return;
    if (ev.target && ev.target.tagName === "BUTTON") return;
    ev.preventDefault();
    if (state.screen === "title") showSelect();
    else if (state.screen === "brief") startLevel();
    else if (state.screen === "over") {
      if (!el.nextBtn.hidden) {
        if (state.levelIndex + 1 < LEVELS.length) showBrief(state.levelIndex + 1);
        else showSelect();
      } else startLevel();
    } else if (state.screen === "play") onDash(ev);
  });

  // ---- init ----
  state.reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  loadProgress();
  state.lang = detectLang();
  state.mute = localStorage.getItem(STORAGE.mute) === "1";
  state.stationIndex = Math.floor(Math.random() * STATIONS.length);
  state.boundIndex = Math.floor(Math.random() * BOUNDS.length);
  applyLang();
  applyMute();
  readChallenge();
  setScoreHud();
  showTitle();
})();
