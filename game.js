(() => {
  "use strict";

  const STORAGE = {
    lang: "psb-lang-v1",
    mute: "psb-mute-v1",
    unlock: "psb-v3-unlock",
    unlockV2: "psb-v2-unlock",
    bests: "psb-v2-bests",
    cleared: "psb-v2-cleared",
  };

  const LEGACY_LEVEL_IDS = ["gap", "faster", "packed", "rival", "bags", "priority"];


  const LEVELS = [
    {
      id: "gap",
      act: "board",
      en: "Mind the Gap",
      zh: "請小心月台空隙",
      actEn: "Boarding",
      actZh: "上車",
      howEn: "Dash at the last possible moment after letting passengers off first — later scores more, but too late is humiliation.",
      howZh: "最後一刻先衝上車，但要先讓乘客下車；愈遲愈高分，太遲就出醜。",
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
      howEn: "Close speed varies a little from train to train — some ordinary, some only mildly faster — so let people off first, stay late, but the window is fair.",
      howZh: "每班車關門速度會有啲變化——大多正常，有啲只係快少少——仍然要先讓人落車，可以遲，但唔會離譜。",
      goal: 4,
      closeStart: 980,
      closeStep: 35,
      closeMin: 700,
      varyClose: true,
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
      howEn: "People keep getting off as the doors close, so step into a real gap before you dash; a late clumsy exit can block your path, and you must not dash into a person.",
      howZh: "車門關閉時仲有人落車，要踏入空隙再衝；遲一步、手腳慢嘅落車客可以堵住你，所以唔好撞到人。",
      goal: 3,
      closeStart: 1480,
      closeStep: 40,
      closeMin: 1100,
      packed: true,
      alight: true,
      threshold: 0.86,
      argueChance: 0.6,
    },
    {
      id: "bags",
      act: "seat",
      en: "Watch the Bags",
      zh: "睇實個袋",
      actEn: "Seat rush",
      actZh: "搶位",
      howEn: "Tells — a look at the door, a bag lifted, a lean — only mean get ready, so wait until they actually stand before you rush; rivals each have their own reaction and speed, first to the seat wins, and a fake will embarrass you.",
      howZh: "有提示（望門口、拎袋、傾前）只係叫你準備，要等佢真係企起身先好搶；對手各有反應同速度，誰先到誰贏，假動作會令你出醜。",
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
      howEn: "Same rush, but do not take a 關愛座 / priority seat; if you do, you will be scolded — and you will deserve it.",
      howZh: "一樣係搶位，但千祈唔好坐關愛座，坐咗就會被人罵——而且罵得應份。",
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
      { en: "The doors will close, and you will not be ready.", zh: "車門會關，而你唔會準備好。" },
      { en: "Let passengers off first, though you will not always remember.", zh: "請先讓乘客下車，不過你唔會每次都記得。" },
      { en: "Later is better, but too late is art, then humiliation.", zh: "愈遲愈高分，但太遲就變成藝術，然後出醜。" },
    ],
    early: [
      { en: "You dashed while the doors had barely yawned — brave.", zh: "車門先開咗一條縫你就衝，好勇敢喔。" },
      { en: "On time, in this game, is an insult.", zh: "準時喺呢個遊戲入面係侮辱。" },
      { en: "Safe, early, and extremely un-Hong Kong.", zh: "安全、準時、完全唔香港。" },
      { en: "Congratulations, you commute like a tourist.", zh: "恭喜你，搭車好似遊客咁。" },
    ],
    safe: [
      { en: "Fine, you made the train, but nobody will write a song about it.", zh: "得啦，趕上喇，唔會有人寫歌讚你。" },
      { en: "A clean board makes a boring story.", zh: "上得乾淨，故事就好悶。" },
      { en: "You left two whole seconds on the table, so sleep well.", zh: "你仲有兩秒冇用完，早唞啦。" },
    ],
    tight: [
      { en: "Better — you almost looked like you live here.", zh: "好啲，睇落好似真係呢度長大。" },
      { en: "The gap was getting personal, and I like it.", zh: "條縫愈嚟愈貼身，我鍾意。" },
      { en: "The doors considered you, then allowed it.", zh: "車門睇過你一眼，然後放行。" },
    ],
    late: [
      { en: "There it is: that ugly, beautiful last second.", zh: "就係咁，醜陋又美麗嘅最後一秒。" },
      { en: "Your bag made it, but your dignity is in a meeting.", zh: "你個袋上到車，你個面子就去咗開會。" },
      { en: "That was late enough to brag about at dinner, but only barely.", zh: "遲得可以喺飯局吹水，不過僅僅啱啱夠。" },
    ],
    insane: [
      { en: "You are a public menace, and I am proud of you.", zh: "你危害公眾安全，我仲以你為榮。" },
      { en: "The doors tasted your jacket and let you through — respect.", zh: "車門咬咗你件外套一下然後放行，佩服。" },
      { en: "Disgusting and perfect — do it again.", zh: "噁心得嚟又完美，再嚟一次。" },
      { en: "Please never do that with a real train, but here it is exquisite.", zh: "真係搭車就唔好咁做，不過喺呢度係精彩。" },
    ],
    fail: [
      { en: "The train left, and so did your dignity.", zh: "車走咗，你個面子都一齊走咗。" },
      { en: "Please wait for the next train, though it will also not wait for you.", zh: "請等下一班車，不過佢都唔會等你。" },
      { en: "You hesitated, and the city noticed.", zh: "你猶豫咗，成個城市都見到。" },
      { en: "The doors have spoken, and they said no.", zh: "車門已經表態，話唔得。" },
    ],
    alightFail: [
      { en: "Let passengers off first — that was not a suggestion.", zh: "請先讓乘客下車，呢句唔係建議。" },
      { en: "You boarded through a person, and they have notes.", zh: "你穿過一個人上車，佢有嘢想講。" },
    ],
    packedFail: [
      { en: "That was a person, and they would like their ribs back.", zh: "嗰度係一個人，佢想要返佢條肋骨。" },
      { en: "The gap was the empty one on the other side — try looking.", zh: "空隙係另一邊冇人嗰度，試下睇清楚。" },
      { en: "They got off late, blocked your path, and left you on the platform.", zh: "佢遲咗落車，堵住你，結果你留喺月台。" },
    ],
    rivalFail: [
      { en: "They took your sliver, and you watched it happen.", zh: "佢搶咗你嗰條縫，而你睇住呢單嘢發生。" },
      { en: "Second place at a closing door is just the platform.", zh: "關門爭第二，就係留喺月台。" },
    ],
    supplies: [
      { en: "Supplies go first — 糧草先行: your dinner made the train, and you did not.", zh: "糧草先行：你份晚餐上到車，你就冇。" },
      { en: "The takeaway found the gap, and you found the platform.", zh: "外賣搵到條縫，你就搵到月台。" },
      { en: "The bag is now a door ornament, and you are not invited.", zh: "個袋而家掛喺車門度當裝飾，你就唔喺嘉賓名單。" },
    ],
    sung: [
      { en: "The captain is singing the doors closed, so stay focused.", zh: "車長唱住關門，你仲係要集中。" },
    ],
    silentRow: [
      { en: "The doors closed, and so did the debate.", zh: "車門一關，辯論亦都完。" },
      { en: "Whatever they were arguing about has been adjourned.", zh: "佢哋嘈緊嘅嘢，而家休會。" },
    ],
    moth: [
      { en: "It was a moth, and everyone has barely recovered.", zh: "只係隻飛蛾，大家都恢復咗，不過係勉強恢復。" },
      { en: "The car briefly starred in an action film, and it was a moth.", zh: "車廂短暫變成動作片，原來只係隻飛蛾。" },
    ],
    food: [
      { en: "That commuter is holding dinner, not eating it, and the by-laws are watching.", zh: "嗰個乘客只係拎住晚餐冇食，附例喺度睇住。" },
    ],
    seatEarly: [
      { en: "They had not stood up yet, and you tackled a rumour.", zh: "佢都未企起身，你就撲咗個傳聞。" },
      { en: "The tell means get ready, not get violent.", zh: "提示係叫你準備，唔係叫你撲過去。" },
    ],
    seatFake: [
      { en: "They were adjusting a bag, not leaving their life.", zh: "佢執緊個袋，唔係要離開呢個世界。" },
      { en: "That was a stretch, not a vacancy.", zh: "嗰下係伸懶腰，唔係有位出。" },
      { en: "It was a fake stand, you went for it, and the whole car noticed.", zh: "嗰下係假動作，你認真撲過去，全卡都見到。" },
    ],
    seatLate: [
      { en: "They reached the seat first, and you can see that from here.", zh: "佢先到個位，你喺呢度都睇到。" },
      { en: "You watched the vacancy become someone else's evening.", zh: "你睇住個空位，變成別人今晚嘅座位。" },
    ],
    seatWin: [
      { en: "A seat in this city — imagine that.", zh: "喺呢個城市都有位坐，誇張。" },
      { en: "You sat like you had been training.", zh: "坐得幾專業。" },
      { en: "Claimed, fairly, at the last decent moment.", zh: "喺最後一個像樣嘅時刻，名正言順坐低。" },
    ],
    priorityWait: [
      { en: "You let the priority seat go, and civilization continues.", zh: "你冇搶關愛座，文明仲喺度。" },
      { en: "Correct — that seat was not a prize.", zh: "啱，嗰個位唔係獎品。" },
    ],
    priorityFail: [
      { en: "You sat down, fell over, and earned the lecture.", zh: "你一坐低就跌咗，呢餐罵得應份。" },
      { en: "The cane was very accurate, and so was the point.", zh: "支拐杖指得幾準，講得都準。" },
    ],
    newBest: [
      { en: "New personal best — tell no one, or tell everyone.", zh: "新紀錄，唔好同人講，又或者同全世界講。" },
    ],
    cleared: [
      { en: "Level cleared, though the next one will not be kinder.", zh: "過咗關，不過下一關唔會更好人。" },
    ],
    campaign: [
      { en: "You finished the line, and the city is not safer, but it is funnier.", zh: "你坐完呢程，城市冇因此更安全，但係好笑啲。" },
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
    rivalFail: { en: "BEATEN TO IT", zh: "俾人搶閘" },
    supplies: { en: "SUPPLIES FIRST", zh: "糧草先行" },
    seatEarly: { en: "TOO SOON", zh: "太早" },
    seatFake: { en: "FAKE STAND", zh: "假動作" },
    seatLate: { en: "TOO LATE", zh: "坐唔到" },
    seatWin: { en: "SEATED", zh: "坐到" },
    priorityWait: { en: "WELL LEFT", zh: "有讓" },
    priorityFail: { en: "PRIORITY SEAT", zh: "關愛座" },
  };

  const SCOLD = [
    { en: "This is a priority seat, and it is not yours.", zh: "呢個係關愛座，唔係你嘅。" },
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
    selectChallenge: $("selectChallenge"), selectChallengeEn: $("selectChallengeEn"), selectChallengeZh: $("selectChallengeZh"),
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
    carBg: $("carBg"), boardSeatRow: $("boardSeatRow"), cabinBg: $("cabinBg"),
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
    blockedLanes: new Set(),
    closeBucket: "",
    recentCloses: [],
    race: null,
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
  function campaignComplete() {
    return LEVELS.every((x) => state.cleared[x.id]);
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
    stopBoardingSfx(0.08);
  }

  function randBetween(lo, hi) {
    return lo + Math.random() * (hi - lo);
  }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function npcInner(hair, torso, extras) {
    return `<div class="npc-body">${extras || ""}<div class="npc-head"></div><div class="npc-hair ${hair}"></div><div class="npc-torso ${torso}"></div><div class="npc-arm l"></div><div class="npc-arm r"></div><div class="npc-legs"></div></div>`;
  }

  const BG_HAIR = ["h-black", "h-brown", "h-dark", "h-silver"];
  const BG_TORSO = ["t-sky", "t-plum", "t-grey", "t-olive", "t-sand", "t-teal", "t-wine", "t-navy-coat"];

  function populateCarBg(opts) {
    if (!el.carBg || !el.boardSeatRow) return;
    const packed = !!(opts && opts.packed) || !!(state.screen === "play" && level() && level().packed);
    el.boardSeatRow.innerHTML = "";
    const sitN = packed ? 4 : 3;
    for (let i = 0; i < sitN; i++) {
      const s = document.createElement("div");
      s.className = "bg-sitter npc";
      s.innerHTML = npcInner(BG_HAIR[i % BG_HAIR.length], BG_TORSO[(i + 2) % BG_TORSO.length]);
      el.boardSeatRow.appendChild(s);
    }
    el.carBg.innerHTML = "";
    const stands = packed
      ? [[20, 14, true], [34, 10, false], [60, 10, true], [76, 14, false]]
      : [[22, 12, true], [72, 12, true]];
    stands.forEach(([left, bottom, pole], i) => {
      const n = document.createElement("div");
      n.className = "bg-standee npc" + (pole ? " is-pole" : "");
      n.style.left = left + "%";
      n.style.bottom = bottom + "%";
      n.innerHTML = npcInner(BG_HAIR[(i + 1) % BG_HAIR.length], BG_TORSO[(i + 4) % BG_TORSO.length]);
      el.carBg.appendChild(n);
    });
  }

  function populateCabinBg() {
    if (!el.cabinBg) return;
    el.cabinBg.innerHTML = "";
    const poles = [20, 50, 80];
    poles.forEach((left) => {
      const p = document.createElement("div");
      p.className = "cabin-pole";
      p.style.left = left + "%";
      el.cabinBg.appendChild(p);
    });
    const stands = [[10, "t-plum", "h-black"], [22, "t-grey", "h-brown"], [88, "t-olive", "h-dark"]];
    stands.forEach(([left, torso, hair], i) => {
      const n = document.createElement("div");
      n.className = "cabin-standee npc" + (i === 1 ? " is-phone" : "");
      n.style.left = left + "%";
      n.innerHTML = npcInner(hair, torso, i === 1 ? `<div class="npc-phone"></div>` : "");
      el.cabinBg.appendChild(n);
    });
  }

  const RIVAL_TYPES = [
    {
      id: "kid",
      cls: "is-kid",
      hair: "h-black",
      torso: "t-school",
      pack: true,
      react: [480, 560],
      move: [720, 840],
      win: { en: "You beat a kid to a seat, and the city builds character.", zh: "你搶贏個細路，呢個城市真係磨練人。" },
      lose: { en: "A child walked there first, so sit with that on the floor.", zh: "個細路行快過你，你坐地下慢慢諗。" },
    },
    {
      id: "office",
      cls: "is-office",
      hair: "h-brown",
      torso: "t-grey",
      pack: false,
      react: [230, 300],
      move: [390, 480],
      win: { en: "You sat like you had been training.", zh: "坐得幾專業。" },
      lose: { en: "The office stride had somewhere to be, and you only had a thought.", zh: "上班族有地方要去，你淨係有個念頭。" },
    },
    {
      id: "bolt",
      cls: "is-bolt",
      hair: "h-dark",
      torso: "t-olive",
      pack: false,
      react: [80, 130],
      move: [190, 240],
      win: { en: "You beat Platform Lightning, and the carriage felt that.", zh: "你贏咗月台閃電，成卡都感受到。" },
      lose: { en: "Platform Lightning had somewhere to be, and you were still hesitating.", zh: "月台閃電有地方要去，你仲喺度猶豫。" },
    },
  ];

  function migrateUnlockFromV2(raw) {
    const oldIdx = parseInt(raw, 10);
    if (!Number.isFinite(oldIdx) || oldIdx <= 0) return 0;
    const had = new Set(LEGACY_LEVEL_IDS.slice(0, Math.min(oldIdx, LEGACY_LEVEL_IDS.length - 1) + 1));
    // Map the old highest playable index onto the five-level campaign (Queue-Cutter dropped).
    if (had.has("priority")) return LEVELS.findIndex((L) => L.id === "priority");
    if (had.has("bags")) return LEVELS.findIndex((L) => L.id === "bags");
    if (had.has("rival")) return LEVELS.findIndex((L) => L.id === "bags"); // packed was cleared
    if (had.has("packed")) return LEVELS.findIndex((L) => L.id === "packed");
    if (had.has("faster")) return LEVELS.findIndex((L) => L.id === "faster");
    return 0;
  }

  function loadProgress() {
    try { state.bests = JSON.parse(localStorage.getItem(STORAGE.bests) || "{}") || {}; }
    catch (_) { state.bests = {}; }
    try { state.cleared = JSON.parse(localStorage.getItem(STORAGE.cleared) || "{}") || {}; }
    catch (_) { state.cleared = {}; }
    const v3 = localStorage.getItem(STORAGE.unlock);
    if (v3 != null && v3 !== "") {
      const u = parseInt(v3, 10);
      state.unlocked = Number.isFinite(u) && u > 0 ? Math.min(u, LEVELS.length - 1) : 0;
    } else {
      state.unlocked = migrateUnlockFromV2(localStorage.getItem(STORAGE.unlockV2) || "0");
      saveProgress();
    }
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
    el.langBtn.setAttribute("aria-label", zhFirst ? "Switch to English first" : "轉做中文優先");
    updateLed();
    if (state.screen === "select") renderLevelList();
  }
  function applyMute() {
    el.muteBtn.setAttribute("aria-pressed", state.mute ? "true" : "false");
    el.muteBtnLabel.textContent = state.mute ? "×" : "♪";
    el.muteBtnSub.textContent = state.mute ? "OFF" : "ON";
    if (masterGain && audioCtx) {
      const t = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(t);
      masterGain.gain.setValueAtTime(state.mute ? 0 : 1, t);
    }
    if (state.mute) stopBoardingSfx(0.04);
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
  // All door/PA SFX are original typified sounds (Web Audio + generated TTS),
  // not official MTR recordings or rips.
  let audioCtx = null;
  let masterGain = null;
  let paBytes = null;
  let paBuffer = null;
  let paFetch = null;
  let paSource = null;
  let paGainNode = null;
  let doorMotorSrc = null;
  let lastDoorSfx = null;

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (!masterGain) {
      masterGain = audioCtx.createGain();
      masterGain.gain.value = state.mute ? 0 : 1;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    decodeDoorPa();
    return audioCtx;
  }
  function unlockAudio() { ensureAudio(); }
  function ctx() {
    if (state.mute) return null;
    return ensureAudio();
  }
  function outNode() {
    return ensureAudio() ? masterGain : null;
  }
  function prefetchDoorPa() {
    if (paFetch || paBytes || paBuffer) return paFetch;
    paFetch = fetch(new URL("sfx/stand-back.mp3", location.href).href)
      .then((r) => {
        if (!r.ok) throw new Error("pa-fetch");
        return r.arrayBuffer();
      })
      .then((buf) => { paBytes = buf; return decodeDoorPa(); })
      .catch(() => { paFetch = null; });
    return paFetch;
  }
  function decodeDoorPa() {
    if (paBuffer || !audioCtx) return Promise.resolve(paBuffer);
    if (!paBytes) { prefetchDoorPa(); return paFetch || Promise.resolve(null); }
    const copy = paBytes.slice(0);
    return audioCtx.decodeAudioData(copy).then((decoded) => {
      paBuffer = decoded;
      return decoded;
    }).catch(() => null);
  }
  function tone(freq, dur, when, type, gain) {
    const c = ctx();
    const dest = outNode();
    if (!c || !dest) return;
    const t0 = (when || 0) + c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.07, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  function chimeClose() {
    // Original typified door-warning beeps — not an official MTR door melody.
    tone(988, 0.08, 0.00, "square", 0.045);
    tone(988, 0.08, 0.13, "square", 0.045);
    tone(784, 0.16, 0.26, "triangle", 0.055);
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
    let t = 0.42;
    while (t < duration / 1000 - 0.04) {
      tone(1180, 0.035, t, "square", 0.024);
      interval = Math.max(0.065, interval * 0.84);
      t += interval;
    }
  }
  function stopPa(fade) {
    if (!paSource) return;
    const src = paSource;
    const g = paGainNode;
    paSource = null;
    paGainNode = null;
    try {
      if (g && audioCtx && fade) {
        const t = audioCtx.currentTime;
        const v = Math.max(0.0001, g.gain.value);
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + fade);
        later(Math.round(fade * 1000) + 30, () => { try { src.stop(); } catch (_) { /* already stopped */ } });
      } else {
        src.stop();
      }
    } catch (_) { /* already stopped */ }
  }
  function playDoorPa() {
    const c = ctx();
    const dest = outNode();
    if (!c || !dest) return;
    const start = () => {
      if (state.mute || !paBuffer) return;
      stopPa(0);
      const src = c.createBufferSource();
      src.buffer = paBuffer;
      const g = c.createGain();
      g.gain.value = 0.95;
      src.connect(g);
      g.connect(dest);
      src.start();
      paSource = src;
      paGainNode = g;
      src.onended = () => { if (paSource === src) { paSource = null; paGainNode = null; } };
    };
    if (paBuffer) start();
    else decodeDoorPa().then(() => start());
  }
  function stopDoorMotor() {
    if (!doorMotorSrc) return;
    try { doorMotorSrc.stop(); } catch (_) { /* already stopped */ }
    doorMotorSrc = null;
  }
  function playDoorMotor(durationMs) {
    const c = ctx();
    const dest = outNode();
    if (!c || !dest) return;
    stopDoorMotor();
    const dur = Math.max(0.35, (durationMs || 1500) / 1000);
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const t = i / c.sampleRate;
      const env = Math.min(1, t / 0.07) * Math.min(1, (dur - t) / 0.1);
      last = last * 0.93 + (Math.random() * 2 - 1) * 0.08;
      data[i] = last * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 250;
    filt.Q.value = 0.85;
    const g = c.createGain();
    g.gain.value = 0.2;
    src.connect(filt);
    filt.connect(g);
    g.connect(dest);
    src.start();
    doorMotorSrc = src;
    src.onended = () => { if (doorMotorSrc === src) doorMotorSrc = null; };
  }
  function playDoorSlam() {
    if (!ctx()) return;
    tone(78, 0.16, 0, "sine", 0.11);
    tone(46, 0.28, 0.02, "sine", 0.13);
    tone(160, 0.07, 0, "square", 0.03);
    lastDoorSfx = Object.assign({}, lastDoorSfx || {}, { slam: true, slamAt: performance.now() });
  }
  function playBoardingCloseSfx(durationMs, sung) {
    if (!ctx()) {
      lastDoorSfx = { name: "muted", at: performance.now(), pa: false, sung: false, slam: false };
      return;
    }
    playDoorPa();
    playDoorMotor(durationMs);
    if (sung) sungClose();
    else {
      chimeClose();
      closeTicks(durationMs);
    }
    lastDoorSfx = {
      name: sung ? "pa-sung" : "pa-chime",
      at: performance.now(),
      durationMs: durationMs,
      pa: true,
      sung: !!sung,
      slam: false,
    };
  }
  function stopBoardingSfx(fade) {
    stopPa(fade || 0);
    stopDoorMotor();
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
    if (el.arguers) el.arguers.hidden = true;
    el.boardRival.hidden = true;
    setOpen(1);
    populateCarBg({ packed: false });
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
    el.train.className = "train";
    el.player.className = "player";
    el.boardRival.hidden = true;
    el.takeaway.hidden = true;
    if (el.arguers) el.arguers.hidden = true;
    setOpen(1);
    populateCarBg({ packed: false });
    updateLed();
    el.selectOverlay.hidden = false;
    armDash(false);
    el.verdict.hidden = true;
    setScoreHud();
    updateChallengeBanner();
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
    state.recentCloses = [];
    state.closeBucket = "";
    state.race = null;
    state.blockedLanes = new Set();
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
    populateCarBg();
    arrive(true);
  }

  function openLanes() {
    return [0, 1, 2].filter((lane) => !state.blockedLanes.has(lane));
  }

  // Lanes already taken or being walked into. In-flight alighters count,
  // so a later wave or the clumsy trap cannot seal the last gap.
  function reservedLanes() {
    const reserved = new Set(state.blockedLanes);
    if (!el.alighters) return reserved;
    for (const n of el.alighters.querySelectorAll(".alighter")) {
      if (n.hidden) continue;
      if (n.classList.contains("exit-left") || n.classList.contains("exit-right")) continue;
      if (n.dataset.blocker !== "1") continue;
      const raw = n.dataset.lane;
      if (raw === "0" || raw === "1" || raw === "2") reserved.add(Number(raw));
    }
    return reserved;
  }

  function openDirections() {
    const reserved = reservedLanes();
    return [0, 1, 2].filter((lane) => !reserved.has(lane));
  }

  function wouldSealLastGap(lane) {
    const reserved = reservedLanes();
    return !reserved.has(lane) && reserved.size >= 2;
  }

  function refreshGapLane() {
    const open = openLanes();
    state.gapLane = open.includes(state.lane) ? state.lane : (open[0] ?? -1);
    el.app.dataset.blockedLanes = [...state.blockedLanes].join(",") || "";
    el.app.dataset.gapLane = String(state.gapLane);
  }

  function setupPacked() {
    state.blockedLanes = new Set();
    state.packedKeptOpen = null;
    el.crowd.innerHTML = "";
    el.alighters.innerHTML = "";
    if (!level().packed) {
      el.crowd.hidden = true;
      refreshGapLane();
      return;
    }
    el.crowd.hidden = false;
    refreshGapLane();
    if (!el.player.classList.contains("is-dashing")) {
      el.player.classList.remove("lane-0", "lane-1", "lane-2");
      el.player.classList.add("player", `lane-${state.lane}`);
    }
  }

  function spawnAlighter(opts) {
    const lane = opts.lane;
    const clumsy = !!opts.clumsy;
    const becomeBlocker = !!opts.becomeBlocker;
    if (becomeBlocker && (lane === 0 || lane === 1 || lane === 2) && !opts.force && wouldSealLastGap(lane)) {
      return null;
    }
    const atMs = opts.atMs || 0;
    const walkMs = opts.walkMs || 450;
    const telegraph = clumsy ? 340 : (opts.telegraph || 70);
    const a = document.createElement("div");
    a.className = "alighter is-in-door" + (clumsy ? " is-clumsy" : "");
    if (becomeBlocker && (lane === 0 || lane === 1 || lane === 2)) {
      a.dataset.blocker = "1";
      a.dataset.lane = String(lane);
    }
    a.style.left = (opts.startLeft != null ? opts.startLeft : 50) + "%";
    a.innerHTML = npcInner(
      BG_HAIR[Math.floor(Math.random() * BG_HAIR.length)],
      BG_TORSO[Math.floor(Math.random() * BG_TORSO.length)],
      clumsy ? `<div class="clumsy-bag"></div>` : ""
    );
    el.alighters.appendChild(a);
    later(atMs, () => {
      if (state.phase === "result") return;
      a.hidden = false;
    });
    later(atMs + telegraph, () => {
      if (state.phase === "result") return;
      a.classList.remove("is-in-door");
      if (becomeBlocker) {
        a.classList.add("is-walking", "lane-" + lane);
        a.style.transitionDuration = walkMs + "ms";
        a.style.left = "";
        a.style.bottom = "42%";
      } else {
        a.classList.add(opts.side === "right" ? "exit-right" : "exit-left");
      }
    });
    later(atMs + telegraph + walkMs, () => {
      if (!becomeBlocker) {
        a.remove();
        return;
      }
      if (state.phase === "result") return;
      a.classList.remove("is-clumsy", "is-walking", "is-in-door");
      a.classList.add("is-blocking", "lane-" + lane);
      state.blockedLanes.add(lane);
      refreshGapLane();
    });
  }

  function schedulePackedWave(atMs, count, pool) {
    later(atMs, () => {
      if (state.phase !== "closing") return;
      const allowed = (pool || [0, 1, 2]).filter((lane) => lane !== state.packedKeptOpen);
      const open = openDirections().filter((lane) => allowed.includes(lane) && !wouldSealLastGap(lane));
      const n = Math.min(count, open.length);
      if (!n) return;
      const lanes = shuffle(open).slice(0, n);
      lanes.forEach((lane, i) => {
        spawnAlighter({
          lane,
          becomeBlocker: true,
          atMs: i * 70,
          walkMs: 400 + Math.random() * 80,
          startLeft: 46 + i * 8,
        });
      });
    });
  }

  function schedulePackedWaves() {
    if (!level().packed) return;
    if (window.__PSB__ && window.__PSB__.holdWaves) return;
    const dur = state.closeDuration;
    // Pin one dashable direction for this train, then budget waves and the
    // clumsy trap into the other two so the last gap is never sealed and the
    // late clumsy passenger still appears on most trains.
    const keptOpen = [0, 1, 2][Math.floor(Math.random() * 3)];
    state.packedKeptOpen = keptOpen;
    const blockable = [0, 1, 2].filter((lane) => lane !== keptOpen);
    const forceClumsy = !!(window.__PSB__ && window.__PSB__.forceClumsy);
    const wantClumsy = forceClumsy || Math.random() < 0.72;
    let clumsyLane = null;
    if (wantClumsy) {
      const preferPlayer = blockable.includes(state.lane) && Math.random() < 0.75;
      clumsyLane = preferPlayer ? state.lane : blockable[Math.floor(Math.random() * blockable.length)];
    }
    const wavePool = blockable.filter((lane) => lane !== clumsyLane);

    const w1t = dur * (0.06 + Math.random() * 0.10);
    const w1n = Math.min(wavePool.length, 1 + (Math.random() < 0.7 ? 1 : 0));
    if (w1n) schedulePackedWave(w1t, w1n, wavePool);
    const w2t = dur * (0.26 + Math.random() * 0.14);
    const w2n = Math.random() < 0.3 ? 0 : (Math.random() < 0.55 ? 1 : 2);
    if (w2n && wavePool.length) schedulePackedWave(w2t, w2n, wavePool);

    if (clumsyLane != null) {
      const telegraph = 340;
      const walk = 420;
      const need = telegraph + walk;
      const latest = Math.max(160, dur - need - 100);
      const earliest = Math.max(200, dur * 0.34);
      const start = earliest <= latest
        ? earliest + Math.random() * (latest - earliest)
        : Math.max(120, dur - need - 80);
      later(start, () => {
        if (state.phase !== "closing") return;
        if (wouldSealLastGap(clumsyLane) || clumsyLane === state.packedKeptOpen) return;
        spawnAlighter({
          lane: clumsyLane,
          clumsy: true,
          becomeBlocker: true,
          atMs: 0,
          walkMs: walk,
          telegraph,
          startLeft: 50,
        });
      });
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
    populateCarBg();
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

  function pickCloseDuration(L) {
    if (!L.varyClose) {
      state.closeBucket = "fixed";
      el.app.dataset.closeBucket = "fixed";
      return Math.max(L.closeMin || 720, (L.closeStart || 1500) - state.progress * (L.closeStep || 50));
    }
    let bucket;
    const forced = (window.__PSB__ && window.__PSB__.forceClose) || "";
    if (forced === "normal" || forced === "fast" || forced === "super") {
      bucket = forced;
    } else if (state.progress === 0) {
      bucket = "normal";
    } else {
      const r = Math.random();
      if (r < 0.62) bucket = "normal";
      else if (r < 0.95) bucket = "fast";
      else bucket = "super"; // rare mild-brisk, not a brutal slam
      const hist = state.recentCloses || [];
      if (hist.length >= 2 && hist[hist.length - 1] === bucket && hist[hist.length - 2] === bucket) {
        bucket = "normal";
      }
    }
    state.closeBucket = bucket;
    state.recentCloses = (state.recentCloses || []).concat(bucket);
    el.app.dataset.closeBucket = bucket;
    if (bucket === "normal") return 1450 + Math.random() * 230; // 1450-1680
    if (bucket === "fast") return 1150 + Math.random() * 170;  // 1150-1320, mildly faster
    return 1000 + Math.random() * 120; // rare "brisk" 1000-1120 — never the old 560-680 super
  }

  function startClosing() {
    if (state.phase !== "wait" || state.screen !== "play") return;
    const L = level();
    state.phase = "closing";
    state.closeDuration = pickCloseDuration(L);
    state.closeStart = performance.now();
    const sungChance = L.sungChance || 0.09;
    state.sungThisClose = Math.random() < sungChance;
    el.ledBoard.classList.toggle("is-sung", state.sungThisClose);
    playBoardingCloseSfx(state.closeDuration, state.sungThisClose);
    if (state.sungThisClose && !state.sungOnceLine) {
      state.sungOnceLine = true;
      say(pickLine("sung"));
    }
    if (L.rival) scheduleRival();
    if (L.packed) schedulePackedWaves();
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

  function rectsOverlap(a, b, shrink) {
    const s = shrink == null ? 6 : shrink;
    return a.left + s < b.right && a.right - s > b.left && a.top + s < b.bottom && a.bottom - s > b.top;
  }

  function packedDashBlocked() {
    if (!level() || !level().packed) return false;
    const player = el.player && el.player.getBoundingClientRect();
    const doors = el.doors && el.doors.getBoundingClientRect();
    if (!player || player.width < 2) {
      return state.blockedLanes.has(state.lane);
    }
    // Only the player's chosen lane, from the doorway down the dash path.
    // The whole door gap is not a hitbox — people in other lanes, still
    // peeling off to the side, or walking away must not count.
    const inset = 4;
    const path = {
      left: player.left + inset,
      right: player.right - inset,
      top: doors ? doors.top + doors.height * 0.12 : player.top - 180,
      bottom: player.bottom - 4,
    };
    const people = el.alighters ? [...el.alighters.querySelectorAll(".alighter")] : [];
    for (const n of people) {
      if (n.hidden) continue;
      if (n.classList.contains("exit-left") || n.classList.contains("exit-right")) continue;
      const r = n.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (rectsOverlap(r, path, 2)) return true;
    }
    return state.blockedLanes.has(state.lane);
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
    if (L.packed && packedDashBlocked()) {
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
    stopDoorMotor();
    stopPa(success ? 0.1 : 0.18);
    if (!success) playDoorSlam();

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
    el.alighters.innerHTML = "";
    el.crowd.innerHTML = "";
    el.takeaway.hidden = true;
    state.blockedLanes = new Set();
    resetCabinRacers();
    pickStation(true);
    populateCabinBg();
    renderSeats();
    buildSeatQueue();
    armDash(true);
    state.phase = "watch";
    say({
      en: "Watch the tells, and rush only when they stand.",
      zh: "睇實提示，等佢企起身先好搶。",
    });
    later(700, () => {
      if (!state.foodLineUsed && Math.random() < 0.4) {
        state.foodLineUsed = true;
        say(pickLine("food"));
      }
    });
    later(1400, () => nextSeatEvent());
  }

  function makeSeatNode(i, priority, hair, torso) {
    const node = document.createElement("div");
    node.className = "seat" + (priority ? " is-priority" : "");
    node.innerHTML =
      (priority ? `<div class="priority-sign"><span class="en">PRIORITY</span><span class="zh">關愛座</span></div>` : "") +
      `<div class="sitter" data-seat="${i}"><div class="sitter-bag"></div>${npcInner(hair, torso)}</div>`;
    return node;
  }

  function renderSeats() {
    const colors = ["t-sky", "t-plum", "t-grey", "t-olive", "t-sand"];
    const hairs = ["h-black", "h-brown", "h-dark", "h-silver", "h-black"];
    el.seatBank.innerHTML = "";
    state.seats = [];
    // Sectioned urban-line bays: [關愛座]  [3 regular]  [關愛座]
    // Rear poles behind the benches (between seats and windows) are omitted.
    const layout = [
      { type: "seat", priority: true },
      { type: "seat", priority: false },
      { type: "seat", priority: false },
      { type: "seat", priority: false },
      { type: "seat", priority: true },
    ];
    let seatIndex = 0;
    let bay = null;
    const flushBay = () => {
      if (bay && bay.childNodes.length) el.seatBank.appendChild(bay);
      bay = null;
    };
    layout.forEach((item) => {
      if (item.type === "pole") {
        flushBay();
        const pole = document.createElement("div");
        pole.className = "seat-pole";
        pole.setAttribute("aria-hidden", "true");
        el.seatBank.appendChild(pole);
        return;
      }
      if (!bay) {
        bay = document.createElement("div");
        bay.className = "seat-bay";
      }
      const i = seatIndex++;
      const node = makeSeatNode(i, item.priority, hairs[i], colors[i]);
      bay.appendChild(node);
      state.seats.push({
        i, priority: item.priority, occupied: true, wonByPlayer: false, el: node, sitter: node.querySelector(".sitter"),
      });
    });
    flushBay();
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

  function occupyWonSeat(seat) {
    if (!seat || !seat.el) return;
    seat.occupied = true;
    seat.wonByPlayer = true;
    seat.el.classList.remove("is-empty");
    const sitter = seat.sitter || seat.el.querySelector(".sitter");
    if (!sitter) return;
    seat.sitter = sitter;
    sitter.className = "sitter is-player-won";
    sitter.hidden = false;
    const hair = sitter.querySelector(".npc-hair");
    const torso = sitter.querySelector(".npc-torso");
    if (hair) hair.className = "npc-hair h-black";
    if (torso) torso.className = "npc-torso t-sky";
    // Match the player's navy coat more closely
    if (torso) torso.style.background = "#1c3a5a";
    const bag = sitter.querySelector(".sitter-bag");
    if (bag) bag.style.display = "";
  }

  function pickSeat(kind) {
    const occupied = state.seats.filter((s) => s.occupied && !s.wonByPlayer);
    const pool = kind === "priority"
      ? occupied.filter((s) => s.priority)
      : occupied.filter((s) => !s.priority);
    const list = pool.length ? pool : occupied;
    if (!list.length) {
      state.seats.forEach((s) => {
        if (!s.occupied && !s.wonByPlayer) {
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
    resetCabinRacers();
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
    if (kind === "real") {
      dressSeatRival(RIVAL_TYPES[Math.min(state.progress, RIVAL_TYPES.length - 1)]);
      el.seatRival.hidden = false;
    } else {
      el.seatRival.hidden = kind === "priority";
    }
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
    state.seatEvent = null;
    el.app.dataset.event = "";
    later(600, () => nextSeatEvent());
  }

  function beginStand(kind, seat) {
    state.phase = "stand";
    seat.sitter.classList.remove("is-lean");
    seat.sitter.classList.add("is-standing");
    later(220, () => {
      if (state.phase !== "stand" && state.phase !== "result") return;
      if (state.seatEvent && state.seatEvent.seat !== seat) return;
      seat.sitter.classList.add("is-gone");
      seat.occupied = false;
      seat.el.classList.add("is-empty");
    });
    if (kind === "priority") {
      later(1250, () => {
        if (state.phase !== "stand") return;
        resolvePriorityWait(seat);
      });
      return;
    }
    startSeatRace(seat);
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

  function resetCabinRacers() {
    state.race = null;
    el.playerCabin.className = "player player-cabin";
    el.playerCabin.style.left = "";
    el.playerCabin.style.bottom = "";
    el.playerCabin.style.transition = "";
    el.seatRival.hidden = false;
    el.seatRival.className = "npc seat-rival";
    el.seatRival.style.left = "";
    el.seatRival.style.bottom = "";
    el.seatRival.style.transition = "";
    el.app.dataset.rivalType = "";
  }

  function dressSeatRival(type) {
    el.seatRival.hidden = false;
    el.seatRival.className = "npc seat-rival " + type.cls;
    el.seatRival.style.left = "";
    el.seatRival.style.bottom = "";
    el.seatRival.style.transition = "none";
    const extra = (type.pack ? `<div class="rival-pack"></div>` : "") +
      (type.id === "bolt" ? `<div class="bolt-stripe"></div>` : "");
    el.seatRival.innerHTML = npcInner(type.hair, type.torso, extra);
    el.app.dataset.rivalType = type.id;
  }

  function moveToSeat(node, seat, isPlayer, duration) {
    const pos = seatPosition(seat);
    const ms = Math.max(0, duration || 0);
    node.style.transition = ms
      ? `left ${ms}ms linear, bottom ${ms}ms linear`
      : "none";
    // Force style flush so the transition applies from the current spot.
    void node.offsetWidth;
    node.style.left = pos.left;
    node.style.bottom = isPlayer ? "38%" : "36%";
    if (!isPlayer) node.classList.add("is-racing");
    else node.classList.add("is-rushing");
  }

  function rushToSeat(node, seat, isPlayer) {
    moveToSeat(node, seat, isPlayer, isPlayer ? 240 : 200);
  }

  function startSeatRace(seat) {
    const type = RIVAL_TYPES[Math.min(state.progress, RIVAL_TYPES.length - 1)];
    dressSeatRival(type);
    const react = Math.round(randBetween(type.react[0], type.react[1]));
    const move = Math.round(randBetween(type.move[0], type.move[1]));
    const playerMove = 250;
    state.race = {
      start: performance.now(),
      type,
      seat,
      react,
      move,
      playerMove,
      rivalStarted: false,
      rivalArrived: false,
      playerStarted: false,
      playerArrived: false,
      playerArriveAt: null,
      resolved: false,
    };
    el.app.dataset.rivalReact = String(react);
    el.app.dataset.rivalMove = String(move);
    later(react, () => {
      if (!state.race || state.race.resolved || state.phase !== "stand") return;
      state.race.rivalStarted = true;
      moveToSeat(el.seatRival, seat, false, move);
    });
    later(react + move, () => {
      if (!state.race || state.race.resolved) return;
      if (state.phase !== "stand") return;
      state.race.rivalArrived = true;
      finishSeatRace("rival");
    });
  }

  function startPlayerSeatMove() {
    const race = state.race;
    if (!race || race.resolved || race.playerStarted) return;
    const elapsed = performance.now() - race.start;
    race.playerStarted = true;
    race.playerArriveAt = elapsed + race.playerMove;
    moveToSeat(el.playerCabin, race.seat, true, race.playerMove);
    later(race.playerMove, () => {
      if (!state.race || state.race.resolved) return;
      state.race.playerArrived = true;
      finishSeatRace("player");
    });
  }

  function finishSeatRace(who) {
    const race = state.race;
    if (!race || race.resolved) return;
    const rivalAt = race.react + race.move;
    let winner = who;
    if (who === "player" && race.rivalArrived) {
      winner = (race.playerArriveAt != null && race.playerArriveAt <= rivalAt) ? "player" : "rival";
    } else if (who === "rival" && race.playerArrived) {
      winner = (race.playerArriveAt != null && race.playerArriveAt <= rivalAt) ? "player" : "rival";
    } else if (who === "rival" && race.playerStarted && race.playerArriveAt != null && race.playerArriveAt <= rivalAt) {
      winner = "player";
    }
    race.resolved = true;
    if (winner === "player") resolveSeat("seatWin", true, race.seat, race.type);
    else resolveSeat("seatLate", false, race.seat, race.type);
  }

  function onSeatRush() {
    if (state.dashLocked) return;
    const ev = state.seatEvent;
    if (state.phase === "watch" || !ev) {
      say({ en: "Wait for a tell, then wait for them to stand.", zh: "先等提示，再等佢企起身。" });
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
    if (!state.race || state.race.resolved) return;
    if (state.race.rivalArrived) {
      finishSeatRace("rival");
      return;
    }
    startPlayerSeatMove();
  }

  function resolveSeat(kind, success, seat, rivalType) {
    if (state.phase === "result") return;
    state.phase = "result";
    armDash(false);
    let line;
    if (rivalType && success && rivalType.win) line = rivalType.win;
    else if (rivalType && !success && kind === "seatLate" && rivalType.lose) line = rivalType.lose;
    else line = pickLine(kind);
    say(line);
    state.resultLine = line;
    if (success) {
      const pts = Math.round(400 + state.progress * 120 + Math.random() * 40);
      state.score += pts;
      state.progress += 1;
      setScoreHud();
      showVerdict(kind, pts, 0, true);
      if (state.race && state.race.playerStarted) {
        el.playerCabin.classList.add("is-sat");
      } else {
        moveToSeat(el.playerCabin, seat, true, 180);
        later(180, () => el.playerCabin.classList.add("is-sat"));
      }
      occupyWonSeat(seat);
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
      if (kind === "seatLate") {
        // Rival should already be at the seat if they arrived first. Snap if needed.
        if (!state.race || !state.race.rivalArrived) {
          moveToSeat(el.seatRival, seat, false, 0);
        }
        el.seatRival.classList.add("is-racing");
      } else {
        el.playerCabin.classList.add("is-fail");
      }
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
    const all = campaignComplete();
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
        `<span class="zh">最佳 ${formatNum(state.bests[L.id])}</span>`;
    }
    if (state.challenge && state.challenge.lv === L.id && state.challenge.beat) {
      const t = state.challenge.beat;
      if (state.score > t) {
        meta += `<span class="en">You beat the challenge of ${formatNum(t)}.</span><span class="zh">你贏咗呢個 ${formatNum(t)} 分挑戰。</span>`;
      } else if (state.score === t) {
        meta += `<span class="en">You tied the challenge of ${formatNum(t)}.</span><span class="zh">同呢個 ${formatNum(t)} 分挑戰打和。</span>`;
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
      `我喺「請勿靠近車門」嘅「${L.zh}」攞到 ${formatNum(score)} 分。你得唔得？\n` +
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
    // Dropped levels (e.g. Queue-Cutter / rival) must not auto-start or appear. Fall back to the menu.
    const dropped = lv && !LEVELS.some((L) => L.id === lv);
    const known = LEVELS.find((L) => L.id === lv);
    if (dropped) {
      state.challenge = null;
    } else if ((Number.isFinite(n) && n > 0) || known) {
      state.challenge = { beat: Number.isFinite(n) && n > 0 ? n : 0, lv: known ? known.id : null };
    }
    updateChallengeBanner();
  }
  function setChallengeText(enNode, zhNode, en, zh) {
    if (!enNode || !zhNode) return;
    enNode.innerHTML = en;
    zhNode.innerHTML = zh;
  }
  function updateChallengeBanner() {
    const c = state.challenge;
    const banners = [el.challengeBanner, el.selectChallenge].filter(Boolean);
    if (!c || (!c.beat && !c.lv)) {
      banners.forEach((n) => { n.hidden = true; });
      return;
    }
    const L = c.lv ? LEVELS.find((x) => x.id === c.lv) : null;
    const scoreBit = c.beat ? formatNum(c.beat) : "";
    let en, zh;
    if (L && c.beat) {
      en = `Beat <strong>${scoreBit}</strong> on ${L.en}.`;
      zh = `喺「${L.zh}」挑戰 <strong>${scoreBit}</strong> 分。你得唔得？`;
    } else if (L) {
      en = `A commuter challenged you on ${L.en}.`;
      zh = `有人挑戰你玩「${L.zh}」。`;
    } else {
      en = `A commuter scored <strong>${scoreBit}</strong>. Beat them.`;
      zh = `有人攞到 <strong>${scoreBit}</strong> 分。你得唔得？`;
    }
    setChallengeText(el.challengeEn, el.challengeZh, en, zh);
    setChallengeText(el.selectChallengeEn, el.selectChallengeZh, en, zh);
    banners.forEach((n) => { n.hidden = false; });
  }

  // ---- events ----
  function bindPointer(button, handler) {
    if (!button) return;
    let armed = false;
    button.addEventListener("pointerdown", (ev) => {
      if (ev.button != null && ev.button !== 0) return;
      armed = true;
      unlockAudio();
      handler(ev);
    });
    button.addEventListener("click", (ev) => {
      if (armed) { ev.preventDefault(); armed = false; return; }
      handler(ev);
    });
  }

  el.langBtn.addEventListener("click", () => {
    unlockAudio();
    state.lang = state.lang === "en" ? "zh" : "en";
    localStorage.setItem(STORAGE.lang, state.lang);
    applyLang();
  });
  el.muteBtn.addEventListener("click", () => {
    unlockAudio();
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

  document.addEventListener("pointerdown", unlockAudio, { passive: true });
  document.addEventListener("keydown", (ev) => {
    if (ev.repeat) return;
    unlockAudio();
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
  // Plain load / refresh always opens the level-select menu. Never auto-start a level.
  showSelect();
  prefetchDoorPa();

  window.__PSB__ = {
    forceClose: "",
    forceClumsy: false,
    holdWaves: false,
    unlockAudio() { unlockAudio(); },
    get() {
      return {
        screen: state.screen,
        phase: state.phase,
        progress: state.progress,
        score: state.score,
        level: level() && level().id,
        closeBucket: state.closeBucket,
        closeDuration: Math.round(state.closeDuration || 0),
        blocked: [...state.blockedLanes],
        lane: state.lane,
        gapLane: state.gapLane,
        open: Math.round((state.open || 0) * 1000) / 1000,
        event: state.seatEvent && state.seatEvent.type,
        race: state.race && {
          type: state.race.type && state.race.type.id,
          react: state.race.react,
          move: state.race.move,
          playerMove: state.race.playerMove,
          rivalStarted: state.race.rivalStarted,
          rivalArrived: state.race.rivalArrived,
          playerStarted: state.race.playerStarted,
          playerArrived: state.race.playerArrived,
          resolved: state.race.resolved,
          playerArriveAt: state.race.playerArriveAt,
          elapsed: Math.round(performance.now() - state.race.start),
        },
        bgBoard: !!(el.carBg && el.carBg.childElementCount),
        bgCabin: !!(el.cabinBg && el.cabinBg.querySelector(".cabin-standee")),
        seats: el.seatBank ? el.seatBank.querySelectorAll(".seat").length : 0,
        poles: el.seatBank ? el.seatBank.querySelectorAll(".seat-pole").length : 0,
        yellow: !!document.querySelector(".seat.is-active"),
        clumsy: !!document.querySelector(".alighter.is-clumsy"),
        alighters: document.querySelectorAll(".alighter").length,
        blockers: document.querySelectorAll(".alighter.is-blocking, .crowd-npc.is-blocking").length,
        scold: !!(el.scold && !el.scold.hidden),
        fall: !!(el.playerCabin && el.playerCabin.classList.contains("is-fall")),
        dashBlocked: packedDashBlocked(),
        reserved: [...reservedLanes()],
        openDirs: openDirections(),
        keptOpen: state.packedKeptOpen,
        mute: !!state.mute,
        paLoaded: !!paBuffer,
        audioState: audioCtx ? audioCtx.state : "none",
        lastDoorSfx: lastDoorSfx && {
          name: lastDoorSfx.name,
          pa: !!lastDoorSfx.pa,
          sung: !!lastDoorSfx.sung,
          slam: !!lastDoorSfx.slam,
          age: Math.round(performance.now() - lastDoorSfx.at),
        },
        paPlaying: !!paSource,
        wonSeats: (state.seats || []).filter((s) => s.wonByPlayer).map((s) => s.i),
        unlocked: state.unlocked,
        levelIds: LEVELS.map((L) => L.id),
      };
    },
    blockedNow() { return packedDashBlocked(); },
    start(id, opts) {
      const i = LEVELS.findIndex((L) => L.id === id);
      if (i < 0) return false;
      opts = opts || {};
      state.levelIndex = i;
      startLevel();
      if (typeof opts.progress === "number") state.progress = opts.progress;
      if (opts.queue) state.seatQueue = opts.queue.slice();
      return true;
    },
    dash() { onDash(); },
    step(dir) { stepLane(dir); },
    spawnAlighter(opts) { spawnAlighter(opts || {}); },
  };
})();
