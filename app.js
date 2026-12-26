(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // DOM
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('world');
  const ctx = canvas.getContext('2d', { alpha: false });
  const $ = (id) => document.getElementById(id);
  const startCard = $('start-card'), resultCard = $('result-card');
  const stickZone = $('stick-zone'), stickKnob = $('stick-knob');
  const fireButton = $('fire-button'), pulseButton = $('pulse-button');
  const hearts = [...document.querySelectorAll('.heart')];
  const advisorEl = $('advisor'), advisorTextEl = $('advisor-text');
  const damageFlashEl = $('damage-flash');
  const langToggle = $('lang-toggle');

  // ---------------------------------------------------------------------------
  // Named characters & real-world setting (Ardennes, December 1944)
  // ---------------------------------------------------------------------------
  const SQUAD = {
    hawk:   { name: 'SGT. THOMAS "HAWK" CALLAHAN', short: 'HAWK',   initials: 'TC', role: 'SQUAD LEADER · 101ST AIRBORNE', note: '506TH PIR · ROADBLOCK NOVILLE' },
    radio:  { name: 'PTE. ELIAS "RADIO" NAVARRO',  short: 'RADIO',  initials: 'EN', role: 'RADIO OPERATOR · 506TH PIR',    note: 'TACTICAL ADVISOR' },
    hammer: { name: 'CPL. SAMUEL "HAMMER" OKAFOR', short: 'HAMMER', initials: 'SO', role: 'DEMOLITION · 506TH PIR',        note: 'SATCHEL CHARGES' },
    ghost:  { name: 'PTE. YOUSSEF "GHOST" HADDAD', short: 'GHOST',  initials: 'YH', role: 'SCOUT · 506TH PIR',             note: 'FORWARD SPOTTER' }
  };
  const COMMANDERS = [
    { id: 'voss',     name: 'HAUPTMANN ERICH VOSS',             group: 'KAMPFGRUPPE VOSS',       portrait: 'voss' },
    { id: 'brandt',   name: 'OBERLEUTNANT KARL BRANDT',         group: 'KAMPFGRUPPE BRANDT',     portrait: 'brandt' },
    { id: 'krueger',  name: 'MAJOR WILHELM KRÜGER',             group: 'KAMPFGRUPPE KRÜGER',     portrait: 'krueger' },
    { id: 'dietrich', name: 'OBERSTLEUTNANT FRIEDRICH DIETRICH',group: 'KAMPFGRUPPE DIETRICH',   portrait: 'dietrich' },
    { id: 'falken',   name: 'OBERST HANS VON FALKEN',           group: 'KAMPFGRUPPE VON FALKEN', portrait: 'falken' }
  ];
  const ENEMY_NAME = {
    volksgrenadier: 'VOLKSGRENADIER',
    sturmpionier: 'STURMPIONIER',
    mg42: 'MG42 GUNNER',
    fallschirmjaeger: 'FALLSCHIRMJÄGER',
    panzerschreck: 'PANZERSCHRECK',
    panzergrenadier: 'PANZERGRENADIER'
  };

  // ---------------------------------------------------------------------------
  // Localization (English / Arabic)
  // ---------------------------------------------------------------------------
  const LANG = {
    en: {
      wave: 'WAVE', hostiles: 'HOSTILES', score: 'SCORE',
      subTitle: 'BASTOGNE · DEC 1944',
      secureTheRoad: 'HOLD THE BASTOGNE ROAD', remaining: 'REMAINING',
      vitals: 'VITALS', move: 'MOVE', autoAim: 'AUTO AIM', fire: 'FIRE',
      operation: 'BATTLE OF THE BULGE · ARDENNES',
      operatorRole: 'SQUAD LEADER · 101ST AIRBORNE',
      operatorName: 'SGT. THOMAS "HAWK" CALLAHAN',
      operatorNote: '506TH PIR · ROADBLOCK NOVILLE',
      squadHawk: 'HAWK', squadRadio: 'RADIO', squadHammer: 'HAMMER', squadGhost: 'GHOST',
      holdTheLine: 'HOLD<br><em>THE LINE.</em>',
      introCopy: 'December 1944. German armour has broken through the Ardennes. Lead Callahan\'s airborne squad down the snowbound Bastogne road and stop each Kampfgruppe before it reaches the town.',
      threat: 'THREAT', status: 'STATUS', ready: 'READY', deploy: 'DEPLOY',
      controlsHint: 'MOVE WITH LEFT THUMB <span>·</span> HOLD RIGHT TO FIRE',
      afterAction: 'AFTER ACTION REPORT', enemyCommander: 'ENEMY COMMANDER',
      threatLow: 'LOW', threatModerate: 'MODERATE', threatHigh: 'HIGH', threatSevere: 'SEVERE',
      bestLabel: 'BEST', newBest: 'NEW BEST', ammoLabel: 'AMMO', ammoReload: 'RELOAD',
      roadSecuredTitle: 'ROAD<br><em>HELD.</em>', lineBreachedTitle: 'LINE<br><em>BREACHED.</em>',
      roadSecuredCopy: '{cmd} repulsed. Callahan\'s squad holds the Bastogne road — another Kampfgruppe is forming.',
      lineBreachedCopy: 'Callahan\'s squad held against {cmd} through wave {wave}. Regroup at the roadblock and go again.',
      missionScore: 'MISSION SCORE', nextWave: 'NEXT WAVE', redeploy: 'REDEPLOY',
      stayAlert: 'THE DIRECTOR ADAPTS · NEW KAMPFGRUPPEN EVERY WAVE',
      turnYourPhone: 'TURN YOUR PHONE', portraitMode: 'Best played in portrait mode',
      toastHoldTheRoad: 'HOLD THE BASTOGNE ROAD',
      toastWaveInbound: 'WAVE {wave} · {cmd}',
      toastReloading: 'RELOADING',
      toastPulseNeutralized: 'HAMMER\'S CHARGE · {n} DOWN',
      toastPulseClear: 'HAMMER\'S CHARGE · AREA CLEAR',
      toastPositionHit: 'POSITION HIT',
      toastRoadSecured: 'KAMPFGRUPPE REPULSED',
      resultIntel: 'AI Director · Ghost\'s accuracy {acc}% · threat {trend}',
      trendEscalate: 'escalating', trendEase: 'easing', trendSteady: 'steady',
      livesRemaining: '{n} lives remaining',
      advisorSpeaker: 'PTE. NAVARRO · RADIO',
      advWave: 'Callahan, {cmd} on the road — Ghost\'s spotting.',
      advBomber: 'Panzerschreck closing! Hammer, stop it now!',
      advBreach: 'They\'re hitting the roadblock — hold the line, Sarge!',
      advLowVitals: 'Sarge, you\'re pinned down — keep moving!',
      advFlankerLeft: 'Ghost spots Fallschirmjäger on the LEFT — shift position!',
      advFlankerRight: 'Ghost spots Fallschirmjäger on the RIGHT — cut them off!',
      advReloading: 'Reloading — break their line of fire!',
      advPulseReady: 'Cluster on the road — Hammer\'s charge is ready!',
      advGunnerAim: 'MG42 sighting in — strafe, Sarge!',
      advShield: 'Panzergrenadier shield ahead — sustained fire!',
      advClear: 'Sector stable. Hold the Bastogne road.'
    },
    ar: {
      wave: 'الموجة', hostiles: 'الأعداء', score: 'النقاط',
      subTitle: 'باستون · ديسمبر 1944',
      secureTheRoad: 'الصمود على طريق باستون', remaining: 'متبقٍ',
      vitals: 'العلامات الحيوية', move: 'التحرك', autoAim: 'التوجيه التلقائي', fire: 'إطلاق النار',
      operation: 'معركة الثغرة · آردين',
      operatorRole: 'قائد الفصيلة · الفرقة 101 المحمولة جوا',
      operatorName: 'الرقيب توماس «هوك» كالاهان',
      operatorNote: 'فوج المشاة 506 · حاجز نوفيل',
      squadHawk: 'هوك', squadRadio: 'راديو', squadHammer: 'هامر', squadGhost: 'غوست',
      holdTheLine: 'الصمود على<br><em>الخط.</em>',
      introCopy: 'ديسمبر 1944. اخترقت القوات الألمانية غابات آردين. قُد فصيلة كالاهان المحمولة جوا على طريق باستون الثلجي، وأوقف كل مجموعة قتال قبل وصولها إلى المدينة.',
      threat: 'التهديد', status: 'الحالة', ready: 'جاهز', deploy: 'انطلق',
      controlsHint: 'تحرك بإبهام اليسار <span>·</span> اضغط اليمين لإطلاق النار',
      afterAction: 'تقرير ما بعد المهمة', enemyCommander: 'القائد المعادي',
      threatLow: 'منخفض', threatModerate: 'متوسط', threatHigh: 'مرتفع', threatSevere: 'شديد',
      bestLabel: 'الأفضل', newBest: 'رقم قياسي', ammoLabel: 'الذخيرة', ammoReload: 'تعبئة',
      roadSecuredTitle: 'الطريق صامد<br><em>بنجاح.</em>', lineBreachedTitle: 'تم اختراق الخط<br><em>بالفشل.</em>',
      roadSecuredCopy: 'تم دحر {cmd}. لا تزال فصيلة كالاهان تسيطر على طريق باستون — مجموعة قتال جديدة تتشكل.',
      lineBreachedCopy: 'صمدت فصيلة كالاهان أمام {cmd} حتى الموجة {wave}. تجمعوا عند الحاجز وعودوا إلى القتال.',
      missionScore: 'نقاط المهمة', nextWave: 'الموجة التالية', redeploy: 'إعادة المحاولة',
      stayAlert: 'المدير الذكي يتكيف · مجموعات قتال جديدة في كل موجة',
      turnYourPhone: 'اقلب هاتفك', portraitMode: 'يُلعب بشكل أفضل بالوضع العمودي',
      toastHoldTheRoad: 'اصمدوا على طريق باستون',
      toastWaveInbound: 'الموجة {wave} · {cmd}',
      toastReloading: 'إعادة التعبئة',
      toastPulseNeutralized: 'شحنة هامر · {n} أعداء',
      toastPulseClear: 'شحنة هامر · المنطقة آمنة',
      toastPositionHit: 'تم إصابة موقعك',
      toastRoadSecured: 'دحر المجموعة القتالية',
      resultIntel: 'المدير الذكي · دقة غوست {acc}% · التهديد {trend}',
      trendEscalate: 'يتصاعد', trendEase: 'يتراجع', trendSteady: 'مستقر',
      livesRemaining: 'المحاولات المتبقية: {n}',
      advisorSpeaker: 'الجندي نافارو · اللاسلكي',
      advWave: 'كالاهان، {cmd} على الطريق — غوست يراقبهم.',
      advBomber: 'بانزرشريك يقترب! هامر، أوقفه فوراً!',
      advBreach: 'يضربون الحاجز — اصمدوا على الخط يا رقيب!',
      advLowVitals: 'يا رقيب، أنت محاصر — استمر بالحركة!',
      advFlankerLeft: 'غوست يرصد مظليين من اليسار — غيّر موقعك!',
      advFlankerRight: 'غوست يرصد مظليين من اليمين — اعترضهم!',
      advReloading: 'إعادة تعبئة — ابتعد عن مرمى النيران!',
      advPulseReady: 'تجمع للأعداء على الطريق — شحنة هامر جاهزة!',
      advGunnerAim: 'رشّاش MG42 يصوّب نحوك — تحرك جانبياً يا رقيب!',
      advShield: 'درع بانزرغرينادير أمامك — نيران متواصلة!',
      advClear: 'القطاع مستقر. اصمدوا على طريق باستون.'
    }
  };
  const PERSON_NAMES = {
    en: {
      'SGT. THOMAS "HAWK" CALLAHAN': SQUAD.hawk.name,
      'PTE. ELIAS "RADIO" NAVARRO': SQUAD.radio.name,
      'CPL. SAMUEL "HAMMER" OKAFOR': SQUAD.hammer.name,
      'PTE. YOUSSEF "GHOST" HADDAD': SQUAD.ghost.name,
      'HAUPTMANN ERICH VOSS': 'HAUPTMANN ERICH VOSS',
      'OBERLEUTNANT KARL BRANDT': 'OBERLEUTNANT KARL BRANDT',
      'MAJOR WILHELM KRÜGER': 'MAJOR WILHELM KRÜGER',
      'OBERSTLEUTNANT FRIEDRICH DIETRICH': 'OBERSTLEUTNANT FRIEDRICH DIETRICH',
      'OBERST HANS VON FALKEN': 'OBERST HANS VON FALKEN',
      'KAMPFGRUPPE VOSS': 'KAMPFGRUPPE VOSS',
      'KAMPFGRUPPE BRANDT': 'KAMPFGRUPPE BRANDT',
      'KAMPFGRUPPE KRÜGER': 'KAMPFGRUPPE KRÜGER',
      'KAMPFGRUPPE DIETRICH': 'KAMPFGRUPPE DIETRICH',
      'KAMPFGRUPPE VON FALKEN': 'KAMPFGRUPPE VON FALKEN'
    },
    ar: {
      hawk: 'الرقيب توماس «هوك» كالاهان',
      radio: 'الجندي إلياس «راديو» نافارو',
      hammer: 'العريف صمويل «هامر» أوكافور',
      ghost: 'الجندي يوسف «غوست» حداد',
      voss: 'هاوبتمان إريش فوس',
      brandt: 'أوبرلوينانت كارل براندت',
      krueger: 'مايور فيلهلم كروغر',
      dietrich: 'أوبرستلوينانت فريدرش ديتريش',
      falken: 'أوبرست هانس فون فالكن',
      'group-voss': 'مجموعة قتال فوس',
      'group-brandt': 'مجموعة قتال براندت',
      'group-krueger': 'مجموعة قتال كروغر',
      'group-dietrich': 'مجموعة قتال ديتريش',
      'group-falken': 'مجموعة قتال فون فالكن',
      'SGT. THOMAS "HAWK" CALLAHAN': 'الرقيب توماس «هوك» كالاهان',
      'PTE. ELIAS "RADIO" NAVARRO': 'الجندي إلياس «راديو» نافارو',
      'CPL. SAMUEL "HAMMER" OKAFOR': 'العريف صمويل «هامر» أوكافور',
      'PTE. YOUSSEF "GHOST" HADDAD': 'الجندي يوسف «غوست» حداد',
      'HAUPTMANN ERICH VOSS': 'هاوبتمان إريش فوس',
      'OBERLEUTNANT KARL BRANDT': 'أوبرلوينانت كارل براندت',
      'MAJOR WILHELM KRÜGER': 'مايور فيلهلم كروغر',
      'OBERSTLEUTNANT FRIEDRICH DIETRICH': 'أوبرستلوينانت فريدرش ديتريش',
      'OBERST HANS VON FALKEN': 'أوبرست هانس فون فالكن',
      'KAMPFGRUPPE VOSS': 'مجموعة قتال فوس',
      'KAMPFGRUPPE BRANDT': 'مجموعة قتال براندت',
      'KAMPFGRUPPE KRÜGER': 'مجموعة قتال كروغر',
      'KAMPFGRUPPE DIETRICH': 'مجموعة قتال ديتريش',
      'KAMPFGRUPPE VON FALKEN': 'مجموعة قتال فون فالكن'
    }
  };
  let currentLang = 'en';
  try { const saved = localStorage.getItem('lastlight.lang'); if (saved === 'en' || saved === 'ar') currentLang = saved; } catch (_) {}
  function nameOf(text) {
    if (currentLang === 'ar') return PERSON_NAMES.ar[text] || text;
    return text;
  }
  function t(key, params) {
    let str = (LANG[currentLang] && LANG[currentLang][key]) || (LANG.en[key]) || key;
    if (params) Object.entries(params).forEach(([k, v]) => { str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(v)); });
    return str;
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const pad2 = (n) => String(n).padStart(2, '0');
  const pad4 = (n) => String(n).padStart(4, '0');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const rand = (a, b) => a + Math.random() * (b - a);
  const roadBounds = (y) => { const spread = .18 + clamp(y, 0, 1) * .37; return [.5 - spread, .5 + spread]; };

  let w = 0, h = 0, dpr = 1, last = 0, time = 0, shake = 0;
  let mode = 'ready', wave = 1, score = 0, lives = 3;
  let ammo = 12, pulseAmmo = 2, spawnLeft = 0;
  let spawnClock = 0, fireClock = 0, reloadClock = 0, toastClock = 0, wavePause = 0;
  let bestScore = 0, lastResultWon = false, newBest = false;
  try { bestScore = parseInt(localStorage.getItem('lastlight.best') || '0', 10) || 0; } catch (_) { bestScore = 0; }
  const MAX_AMMO = 12;

  const player = { x: .5, y: .72, invuln: 0, recoil: 0, angle: -Math.PI / 2 };
  const enemies = [], bullets = [], ebullets = [], particles = [], pulses = [];
  const input = { x: 0, y: 0, fire: false, keys: Object.create(null), pointer: null };

  // ---------------------------------------------------------------------------
  // Real WWII German unit archetypes — each with its own AI behaviour
  // ---------------------------------------------------------------------------
  const ENEMY = {
    volksgrenadier:   { hp: 1, speed: .105, score: 100, radius: .038, danger: .10, coat: '#5c6159', alt: '#6c7065', helm: '#3a3f3b', accent: '#8f9b8c', scarf: '#a87860' },
    sturmpionier:     { hp: 1, speed: .148, score: 130, radius: .036, danger: .20, coat: '#6a6553', alt: '#7b7460', helm: '#414239', accent: '#c58a54', scarf: '#d4834e' },
    mg42:             { hp: 2, speed: .082, score: 180, radius: .040, danger: .30, coat: '#4e574e', alt: '#5f685c', helm: '#333a35', accent: '#c46b4e', scarf: '#cf704e' },
    panzergrenadier:  { hp: 5, speed: .055, score: 270, radius: .047, danger: .12, coat: '#4a5259', alt: '#596269', helm: '#2d3338', accent: '#9fb6c4', scarf: '#a8c4d4' },
    fallschirmjaeger: { hp: 2, speed: .120, score: 190, radius: .036, danger: .26, coat: '#636455', alt: '#777662', helm: '#3d413a', accent: '#b0a78a', scarf: '#c8a5d4' },
    panzerschreck:    { hp: 1, speed: .142, score: 200, radius: .039, danger: .34, coat: '#6c5145', alt: '#7e6050', helm: '#40332d', accent: '#e08b58', scarf: '#ff9d66' }
  };
  const TYPE_TO_ARCHETYPE = {
    rifle: 'volksgrenadier', runner: 'sturmpionier', gunner: 'mg42',
    shield: 'panzergrenadier', flanker: 'fallschirmjaeger', bomber: 'panzerschreck'
  };

  // ---------------------------------------------------------------------------
  // AI Director — profiles player performance and assigns a named commander
  // ---------------------------------------------------------------------------
  const director = {
    skill: .5, trend: 'steady', plan: null, lastAcc: 0, enemyShotsFired: 0,
    history: [], commander: COMMANDERS[0],
    waveStats: { shots: 0, hits: 0, kills: 0, damage: 0, pulses: 0 }
  };
  const THREAT_KEY = { low: 'threatLow', moderate: 'threatModerate', high: 'threatHigh', severe: 'threatSevere' };
  function threatText(label) { return t(THREAT_KEY[label] || 'threatModerate'); }
  function waveThreatLabel(waveNo, skill) {
    const intensity = waveNo * .55 + skill * 2.4;
    if (intensity < 1.5) return 'low';
    if (intensity < 3.0) return 'moderate';
    if (intensity < 4.8) return 'high';
    return 'severe';
  }
  function previewThreat() {
    if (director.plan && mode === 'playing') return director.plan.threat;
    return waveThreatLabel(wave, director.skill);
  }
  function commanderForWave(waveNo) {
    return COMMANDERS[(waveNo - 1) % COMMANDERS.length];
  }
  function commanderName(cmd) {
    return nameOf(cmd.name);
  }
  function groupName(cmd) {
    return nameOf(cmd.group);
  }
  function waveTotal(waveNo, skill) { return Math.max(8, Math.round(7 + (waveNo - 1) * 2.1 + skill * 2.2)); }
  function buildWavePlan(waveNo) {
    const skill = director.skill, cmd = commanderForWave(waveNo);
    const total = waveTotal(waveNo, skill);
    const shares = {
      sturmpionier: .12 + skill * .08,
      mg42: waveNo >= 2 ? .10 + skill * .08 : 0,
      fallschirmjaeger: waveNo >= 3 ? .08 + skill * .07 : 0,
      panzerschreck: waveNo >= 3 ? .07 + skill * .06 : 0,
      panzergrenadier: waveNo >= 4 ? .05 + skill * .04 : 0
    };
    // Commander specialisation: their signature unit is more common in their Kampfgruppe
    const signature = { voss: 'volksgrenadier', brandt: 'sturmpionier', krueger: 'fallschirmjaeger',
      dietrich: 'panzergrenadier', falken: 'panzerschreck' }[cmd.id];
    let specialSum = Object.values(shares).reduce((a, b) => a + b, 0);
    const cap = .54;
    if (specialSum > cap) { const k = cap / specialSum; for (const key in shares) shares[key] *= k; }
    const counts = { volksgrenadier: 0, sturmpionier: 0, mg42: 0, fallschirmjaeger: 0, panzerschreck: 0, panzergrenadier: 0 };
    let assigned = 0;
    for (const [type, share] of Object.entries(shares)) {
      const n = share > 0 ? Math.max(1, Math.round(total * share)) : 0;
      counts[type] = n; assigned += n;
    }
    counts.volksgrenadier = Math.max(2, total - assigned) + (signature === 'volksgrenadier' ? Math.max(0, Math.round(waveNo * .5)) : 0);
    if (signature !== 'volksgrenadier' && counts[signature] > 0) counts[signature] += 1;
    const queue = [];
    for (const [type, n] of Object.entries(counts)) for (let i = 0; i < n; i++) queue.push(type);
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
    for (let i = 0; i < 2 && i < queue.length; i++) {
      const idx = queue.indexOf('volksgrenadier', i);
      if (idx > i) { [queue[i], queue[idx]] = [queue[idx], queue[i]]; }
    }
    director.commander = cmd;
    return { queue, total: queue.length, counts, threat: waveThreatLabel(waveNo, skill), commander: cmd };
  }
  function directorFinishWave(cleared) {
    const ws = director.waveStats;
    const acc = ws.shots > 0 ? clamp(ws.hits / ws.shots, 0, 1) : 0;
    const health = clamp(lives / 3, 0, 1);
    const perf = clamp(acc * .45 + health * .4 + (cleared ? .15 : 0), 0, 1);
    const prev = director.skill;
    if (cleared) director.skill = clamp(director.skill * .55 + perf * .45 + .02, .08, 1);
    else director.skill = clamp(director.skill * .6 + perf * .4 - .04, .08, 1);
    director.trend = director.skill > prev + .02 ? 'escalate' : director.skill < prev - .02 ? 'ease' : 'steady';
    director.lastAcc = acc;
    director.history.push({ wave, cleared, acc, lives, skill: director.skill, commander: director.commander.name });
  }

  // ---------------------------------------------------------------------------
  // AI Tactical Advisor — Pte. Elias "Radio" Navarro on the field radio
  // ---------------------------------------------------------------------------
  const ADV = {
    wave: 'advWave', bomber: 'advBomber', breach: 'advBreach', vitals: 'advLowVitals',
    flankL: 'advFlankerLeft', flankR: 'advFlankerRight', reload: 'advReloading',
    pulse: 'advPulseReady', gunner: 'advGunnerAim', shield: 'advShield', clear: 'advClear'
  };
  const advisor = { scan: 0, hold: 0, key: '', shownKey: null, shownParams: null, showClock: 0 };

  function hideAdvisor() {
    advisorEl.classList.remove('show', 'urgent', 'pop');
    advisor.showClock = 0;
  }
  function advisorSay(key, urgent, seconds, params) {
    advisor.shownKey = key; advisor.shownParams = params || null;
    advisorTextEl.textContent = t(ADV[key] || 'advClear', params);
    advisorEl.classList.toggle('urgent', !!urgent);
    advisorEl.classList.add('show');
    advisor.showClock = seconds;
    advisorEl.classList.remove('pop'); void advisorEl.offsetWidth; advisorEl.classList.add('pop');
  }
  function analyzeSituation() {
    const minDim = Math.min(w, h) || 1;
    let flankL = false, flankR = false, bomberDist = Infinity, gunner = false, shield = false;
    let nearBreach = 0, cluster = 0;
    for (const e of enemies) {
      const d = Math.hypot((e.x - player.x) * w, (e.y - player.y) * h);
      if (e.type === 'fallschirmjaeger') { if (e.x < player.x) flankL = true; else flankR = true; }
      else if (e.type === 'panzerschreck') { if (d < bomberDist) bomberDist = d; }
      else if (e.type === 'mg42') gunner = true;
      else if (e.type === 'panzergrenadier') shield = true;
      if (e.y > .68) nearBreach++;
      if (d < minDim * .30) cluster++;
    }
    if (bomberDist < minDim * .25) return { key: 'bomber', urgent: true };
    if (lives <= 1 && (nearBreach > 0 || flankL || flankR || cluster > 0)) return { key: 'vitals', urgent: true };
    if (nearBreach >= 2) return { key: 'breach', urgent: true };
    if (flankL) return { key: 'flankL', urgent: true };
    if (flankR) return { key: 'flankR', urgent: true };
    if (ammo <= 0) return { key: 'reload', urgent: false };
    if (cluster >= 3 && pulseAmmo > 0) return { key: 'pulse', urgent: false };
    if (gunner) return { key: 'gunner', urgent: false };
    if (shield) return { key: 'shield', urgent: false };
    return null;
  }
  function updateAdvisor(dt) {
    if (advisor.showClock > 0) { advisor.showClock -= dt; if (advisor.showClock <= 0) hideAdvisor(); }
    if (mode !== 'playing') return;
    advisor.scan -= dt; advisor.hold = Math.max(0, advisor.hold - dt);
    if (advisor.scan > 0) return;
    advisor.scan = .35;
    const s = analyzeSituation();
    if (!s) {
      if (advisor.key && advisor.key !== 'clear') {
        advisor.key = 'clear'; advisor.hold = 5;
        advisorSay('clear', false, 3.0);
      } else if (!advisor.key) { advisor.key = 'clear'; }
      return;
    }
    if (s.key !== advisor.key || advisor.hold <= 0) {
      advisor.key = s.key;
      advisor.hold = 2.6;
      advisorSay(s.key, s.urgent, s.urgent ? 2.4 : 3.0);
    }
  }

  // ---------------------------------------------------------------------------
  // Character art engine — detailed procedurally painted WWII soldiers
  // Full-body sprites + named-character portraits, cached as offscreen canvases
  // ---------------------------------------------------------------------------
  const ART_W = 200, ART_H = 260;
  const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function lg(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    return g;
  }
  function poly(c, pts, fill, stroke, lw = 1) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
  }
  function ell(c, x, y, rx, ry, fill, rot = 0, stroke = null, lw = 1) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
  }
  function rr(c, x, y, w, h, r, fill, stroke = null, lw = 1) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
  }
  function seg(c, x1, y1, x2, y2, width, color, cap = 'round') {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.lineWidth = width; c.lineCap = cap; c.strokeStyle = color; c.stroke();
  }
  function camoPatches(c, x, y, w, h, seed, light = '#dfe1d7', dark = '#8d9188') {
    for (let i = 0; i < 14; i++) {
      const px = x + (((i * 47 + seed * 19) % 100) / 100) * w;
      const py = y + (((i * 71 + seed * 31) % 100) / 100) * h;
      const rx = 4 + ((i * 13 + seed) % 9), ry = 3 + ((i * 7 + seed) % 7);
      ell(c, px, py, rx, ry, i % 3 ? light : dark, ((i * 29) % 10 - 5) * .12);
    }
  }
  function drawFace(c, cx, cy, scale, skin, look = 'front', traits = {}) {
    c.save(); c.translate(cx, cy); c.scale(scale, scale);
    // neck shadow & throat
    ell(c, 0, 17, 7, 8, lg(c, -7, 10, 7, 25, [[0, '#8d644b'], [1, skin]]));
    // ears
    ell(c, -14, 1, 3.2, 5, '#a4775b'); ell(c, 14, 1, 3.2, 5, '#a4775b');
    // head / jaw
    const face = lg(c, -14, -16, 14, 14, [[0, '#f0d2b4'], [.38, skin], [1, '#9b6d52']]);
    c.beginPath();
    c.moveTo(-13, -11); c.quadraticCurveTo(-14, 8, -6, 15);
    c.quadraticCurveTo(0, 19, 6, 15); c.quadraticCurveTo(14, 8, 13, -11);
    c.quadraticCurveTo(0, -18, -13, -11); c.closePath();
    c.fillStyle = face; c.fill();
    // cheek & jaw shading
    ell(c, -8, 5, 5, 7, 'rgba(120,74,54,.16)');
    ell(c, 8, 5, 5, 7, 'rgba(70,45,34,.22)');
    // brow shadow
    ell(c, 0, -4, 12, 5, 'rgba(60,40,30,.18)');
    // stubble
    if (traits.stubble !== false) {
      c.beginPath(); c.moveTo(-10, 6); c.quadraticCurveTo(0, 20, 10, 6);
      c.quadraticCurveTo(0, 11, -10, 6); c.fillStyle = 'rgba(48,42,38,.28)'; c.fill();
    }
    if (traits.moustache) ell(c, 0, 8, 6.5, 2.2, '#3e322b');
    // eyes & brows
    for (const s of [-1, 1]) {
      seg(c, s * 3.5, -6, s * 10, -6.5, 1.8, traits.brow || '#3d3028');
      ell(c, s * 6.5, -2.5, 2.6, 1.5, '#e8ded0');
      ell(c, s * 6.5 + (look === 'left' ? -0.7 : look === 'right' ? .7 : 0), -2.5, 1.2, 1.3, '#26211d');
    }
    // nose
    seg(c, 0, -3, -0.8, 4, 1.5, 'rgba(125,78,56,.45)');
    ell(c, -0.8, 4.5, 2.4, 1.3, 'rgba(110,68,50,.32)');
    // mouth
    seg(c, -3.5, 10.5, 3.5, 10.5, 1.3, '#8b5a4b');
    c.restore();
  }
  function drawHelmet(c, cx, cy, scale, kind, tint, back = false) {
    c.save(); c.translate(cx, cy); c.scale(scale, scale);
    const steel = lg(c, -18, -24, 18, 2, [[0, '#8a918b'], [.35, tint], [1, '#222825']]);
    if (kind === 'm1') {
      // US M1 steel helmet with net & scrim
      c.beginPath(); c.moveTo(-19, -2); c.quadraticCurveTo(-20, -23, 0, -24);
      c.quadraticCurveTo(20, -23, 19, -2); c.quadraticCurveTo(0, 4, -19, -2); c.closePath();
      c.fillStyle = steel; c.fill();
      ell(c, 0, -2, 21, 5.5, lg(c, -21, -4, 21, 2, [[0, tint], [1, '#2b312b']]));
      // helmet net cross-hatch
      c.save(); c.clip(); c.strokeStyle = 'rgba(28,32,26,.42)'; c.lineWidth = .7;
      for (let i = -24; i <= 24; i += 4) {
        c.beginPath(); c.moveTo(i, -26); c.lineTo(i + 12, 4); c.stroke();
        c.beginPath(); c.moveTo(i, -26); c.lineTo(i - 12, 4); c.stroke();
      }
      c.restore();
      // camouflage scrim strips
      for (const [sx, sy, a] of [[-12, -16, -.4], [8, -19, .3], [-3, -10, .2], [13, -10, -.5]]) {
        ell(c, sx, sy, 5.5, 2, a < 0 ? '#5d6047' : '#c8c9b8', a);
      }
      if (back) ell(c, 0, -1, 19, 3, 'rgba(16,20,17,.35)');
    } else if (kind === 'fallschirm') {
      // Smooth dome Fallschirmjäger helmet
      c.beginPath(); c.moveTo(-17, -3); c.quadraticCurveTo(-18, -22, 0, -23);
      c.quadraticCurveTo(18, -22, 17, -3); c.quadraticCurveTo(0, 2, -17, -3); c.closePath();
      c.fillStyle = steel; c.fill();
      seg(c, -15, -4, 15, -4, 2.4, '#222725');
      camoPatches(c, -14, -20, 28, 16, 5, '#b7ac8f', '#4b4c3f');
    } else {
      // German Stahlhelm with flared skirt
      c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-21, -15, -13, -21);
      c.quadraticCurveTo(0, -27, 13, -21); c.quadraticCurveTo(21, -15, 20, 0);
      c.quadraticCurveTo(0, 4, -20, 0); c.closePath();
      c.fillStyle = steel; c.fill();
      c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(0, 6, 22, 0);
      c.lineTo(20, -3); c.quadraticCurveTo(0, 2, -20, -3); c.closePath();
      c.fillStyle = '#303630'; c.fill();
      // winter whitewash streaks
      for (const [sx, sy, rx, ry] of [[-9, -16, 5, 3], [7, -13, 6, 3.5], [-2, -8, 4, 2.5]]) {
        ell(c, sx, sy, rx, ry, 'rgba(226,228,218,.34)', .3);
      }
    }
    c.restore();
  }
  function drawWeapon(c, type, x, y, scale = 1, enemy = true) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const steel = lg(c, -4, -40, 4, 40, [[0, '#6c7372'], [.45, '#303634'], [1, '#161a18']]);
    const wood = lg(c, -4, -30, 5, 30, [[0, '#9d7048'], [.5, '#704b2e'], [1, '#432b1a']]);
    if (type === 'volksgrenadier') {
      // Kar98k / StG44 style rifle angled down
      seg(c, -8, -16, 6, 44, 5, wood); seg(c, 6, 32, 10, 56, 3.2, steel);
      rr(c, -10, -8, 12, 6, 1, '#343a36'); ell(c, -4, -14, 3, 3, '#282d29');
      seg(c, 4, 20, 8, 30, 2, '#202522');
    } else if (type === 'sturmpionier') {
      // MP40 submachine gun
      seg(c, -8, -12, 8, 44, 4.5, steel);
      rr(c, -6, 8, 8, 22, 2, '#222725');
      rr(c, -11, -6, 6, 14, 1, wood);
      seg(c, 8, 38, 10, 52, 2.6, '#1b201e');
    } else if (type === 'mg42') {
      // Bipod MG42 with drum & belt
      seg(c, -10, -18, 10, 50, 6, steel);
      rr(c, -12, 2, 10, 12, 2, '#4b514d');
      ell(c, -5, 16, 7, 5, '#303532');
      seg(c, 3, 34, -7, 48, 2.2, '#2a302c'); seg(c, 3, 34, 15, 48, 2.2, '#2a302c');
      for (let i = 0; i < 5; i++) ell(c, -7 + i * 2, 9 + i * 2, 1.4, 2.2, '#c29b5e');
    } else if (type === 'fallschirmjaeger') {
      // FG42 paratrooper rifle
      seg(c, -10, -14, 8, 46, 4.8, steel);
      rr(c, -12, -8, 8, 12, 2, wood);
      seg(c, -4, 12, 2, 24, 3, '#5b4a38');
      seg(c, 7, 38, 10, 54, 2.8, '#1c211f');
    } else if (type === 'panzerschreck') {
      // Large tubular rocket launcher
      seg(c, -14, -24, 10, 64, 9, lg(c, -8, -14, 8, 44, [[0, '#7d857a'], [.5, '#4b514a'], [1, '#232824']]));
      rr(c, -18, -28, 9, 12, 2, '#313632');
      ell(c, -15, -27, 5, 5, '#1c201d');
      seg(c, -8, 6, -14, 28, 2.4, '#282d29');
      rr(c, -10, 26, 8, 12, 2, '#5c6048');
    } else if (type === 'panzergrenadier') {
      // StG44 visible beside shield
      seg(c, 4, -12, 12, 40, 4.5, steel);
      rr(c, 0, 6, 7, 13, 1, '#2a2f2c');
      seg(c, 11, 34, 14, 48, 2.8, '#1b201e');
    } else {
      // US M1 Garand (aiming up when player)
      seg(c, 0, 14, 0, -42, 5.5, wood);
      seg(c, 0, -38, 0, -62, 3.3, steel);
      rr(c, -4, -6, 8, 18, 1.5, '#59422b');
      rr(c, -3, 14, 6, 8, 2, wood);
      ell(c, 0, -22, 3.5, 1.5, '#242926');
    }
    c.restore();
  }

  const FIGURES = {
    player:           { back: true,  coat: '#5d6448', alt: '#757c5b', dark: '#3a4030', helm: '#596048', helmKind: 'm1', skin: '#c69b79', scarf: '#b9c3a4', camo: true, weapon: 'player', gear: 'us' },
    volksgrenadier:   { back: false, coat: '#5e655c', alt: '#747b70', dark: '#3b413b', helm: '#4d544d', helmKind: 'stahl', skin: '#cba589', scarf: '#8c9488', camo: true, weapon: 'volksgrenadier', gear: 'de' },
    sturmpionier:     { back: false, coat: '#686450', alt: '#7f7a62', dark: '#413e31', helm: '#4d4d3e', helmKind: 'stahl', skin: '#c49a7c', scarf: '#c48252', camo: false, weapon: 'sturmpionier', gear: 'assault' },
    mg42:             { back: false, coat: '#545c52', alt: '#6b7467', dark: '#343b34', helm: '#424a43', helmKind: 'stahl', skin: '#c8a084', scarf: '#c96b4d', camo: true, weapon: 'mg42', gear: 'gunner' },
    panzergrenadier:  { back: false, coat: '#4d555c', alt: '#626c73', dark: '#2f353a', helm: '#3c4349', helmKind: 'stahl', skin: '#c2a088', scarf: '#a5c1d0', camo: false, weapon: 'panzergrenadier', gear: 'armour' },
    fallschirmjaeger: { back: false, coat: '#666756', alt: '#7d7d68', dark: '#3e3f34', helm: '#4d4f44', helmKind: 'fallschirm', skin: '#c9a68c', scarf: '#c4a9d2', camo: true, weapon: 'fallschirmjaeger', gear: 'camo' },
    panzerschreck:    { back: false, coat: '#6d5347', alt: '#836553', dark: '#42322b', helm: '#514038', helmKind: 'stahl', skin: '#c99e81', scarf: '#e08b58', camo: false, weapon: 'panzerschreck', gear: 'rocket' }
  };
  const PORTRAIT_TRAITS = {
    hawk:    { skin: '#c69b79', hair: '#4c3a2e', stubble: true, brow: '#3b2c23', cap: 'm1', scarf: '#b9c3a4', patch: 'us' },
    radio:   { skin: '#c19070', hair: '#2e2620', stubble: true, brow: '#2a211b', cap: 'm1', headset: true, scarf: '#9aa89a', patch: 'us' },
    hammer:  { skin: '#7c5342', hair: '#241b16', stubble: true, brow: '#1f1713', cap: 'm1', scarf: '#c79a6b', patch: 'us' },
    ghost:   { skin: '#ba8d6a', hair: '#33271f', stubble: false, brow: '#2d221b', cap: 'm1', scarf: '#a8b8ac', patch: 'us' },
    voss:    { skin: '#c8a288', hair: '#5b5146', stubble: false, moustache: true, brow: '#4a4036', cap: 'stahl', scarf: '#8c9488', patch: 'de' },
    brandt:  { skin: '#c2987e', hair: '#3d342c', stubble: true, brow: '#332b24', cap: 'stahl', scarf: '#c48252', patch: 'de' },
    krueger: { skin: '#cbab90', hair: '#6b6053', stubble: false, moustache: true, brow: '#54483c', cap: 'stahl', scarf: '#b0a78a', patch: 'de' },
    dietrich:{ skin: '#be967b', hair: '#42382f', stubble: true, brow: '#382e26', cap: 'stahl', scarf: '#9fb6c4', patch: 'de' },
    falken:  { skin: '#d0ad94', hair: '#7c7165', stubble: false, brow: '#61564b', cap: 'stahl', scarf: '#c8a5d4', patch: 'de' }
  };

  function drawFigure(c, cfg, frame, traits, portraitMode = false) {
    const st = frame ? 1 : -1, lean = st * 1.4, bob = frame ? 1 : 0;
    const viewBack = cfg.back && !portraitMode;
    const coat = lg(c, -28, 80, 28, 165, [[0, cfg.alt], [.42, cfg.coat], [1, cfg.dark]]);
    const trouser = lg(c, -22, 158, 22, 232, [[0, cfg.alt], [.5, cfg.coat], [1, cfg.dark]]);
    const boot = lg(c, -10, 220, 10, 245, [[0, '#4b4033'], [.5, '#2b241d'], [1, '#171310']]);

    c.save(); c.translate(100, 0); c.rotate(lean * Math.PI / 180); c.translate(-100, 0);

    // --- Legs & boots (walking stride) ---
    for (const side of [-1, 1]) {
      const swing = side * st * 9, hipX = 100 + side * 11, kneeX = hipX + swing * .6, footX = hipX + swing;
      // thigh
      seg(c, hipX, 162, kneeX, 199, 18, trouser);
      // shin
      seg(c, kneeX, 198, footX, 229, 15, trouser);
      // knee crease & trouser fold
      seg(c, kneeX - 6, 199, kneeX + 5, 201, 1.4, 'rgba(18,22,18,.38)');
      seg(c, kneeX - 5, 212, kneeX + 4, 214, 1, 'rgba(220,225,214,.16)');
      // boot + sole + laces
      rr(c, footX - 7, 226, 14, 16, 3, boot);
      rr(c, footX - 8, 238, 17, 4, 1.5, '#14110e');
      seg(c, footX - 3, 229, footX + 3, 233, 1, '#6a5c49');
      // snow dusting on boots
      ell(c, footX, 239, 7, 1.5, 'rgba(228,235,232,.24)');
    }

    // --- Torso / field jacket ---
    c.beginPath();
    c.moveTo(76, 85); c.quadraticCurveTo(100, 78, 124, 85);
    c.lineTo(131, 112); c.lineTo(122, 158);
    c.quadraticCurveTo(100, 164, 78, 158); c.lineTo(69, 112); c.closePath();
    c.fillStyle = coat; c.fill();
    c.strokeStyle = 'rgba(18,22,18,.55)'; c.lineWidth = 1; c.stroke();
    c.save(); c.clip();
    if (cfg.camo) camoPatches(c, 68, 82, 64, 78, frame + 2, '#d8dbd1', '#8b9086');
    // shoulder seams & folds
    seg(c, 76, 90, 72, 125, 1.2, 'rgba(20,24,20,.35)');
    seg(c, 124, 90, 128, 125, 1.2, 'rgba(20,24,20,.35)');
    seg(c, 82, 128, 118, 131, 1, 'rgba(20,24,20,.22)');
    c.restore();
    // collar
    poly(c, [[86, 80], [100, 90], [114, 80], [110, 75], [100, 82], [90, 75]], cfg.dark);
    // scarf / neck gaiter
    rr(c, 88, 77, 24, 8, 3, cfg.scarf);
    // button placket
    seg(c, 100, 90, 100, 154, 1.4, 'rgba(24,26,22,.5)');
    for (let i = 0; i < 4; i++) ell(c, 100, 98 + i * 14, 1.3, 1.3, '#c6c2ad');
    // chest pockets
    for (const s of [-1, 1]) {
      rr(c, 100 + s * 17 - 8, 104, 16, 13, 1.5, cfg.dark, 'rgba(18,22,18,.6)', .8);
      seg(c, 100 + s * 17 - 8, 108, 100 + s * 17 + 8, 108, 1, 'rgba(215,218,205,.25)');
    }
    // leather belt & pouches
    rr(c, 78, 151, 44, 8, 1.5, '#40362a');
    rr(c, 96, 151, 8, 8, 1, '#b0a88a');
    for (const px of [81, 112]) rr(c, px, 149, 10, 12, 1.5, '#4f4634', '#2a241b', .8);
    // unit patch on left shoulder
    if (cfg.gear === 'us') {
      poly(c, [[76, 91], [86, 89], [84, 99], [74, 99]], '#2c3f65', '#d7d9cd', .8);
      ell(c, 80, 94, 2.5, 2.5, '#e8e9de');
    } else {
      rr(c, 115, 90, 9, 5, 1, '#8c3b32');
    }
    // snow on shoulders
    ell(c, 83, 86, 11, 2.5, 'rgba(230,236,232,.34)', -.12);
    ell(c, 118, 86, 10, 2.2, 'rgba(230,236,232,.28)', .12);

    // --- Arms & gloved hands ---
    for (const s of [-1, 1]) {
      const sx = 100 + s * 27, ex = 100 + s * 24 - s * st * 2, hx = 100 + s * 14;
      const hy = 140 + (s === 1 ? bob : -bob);
      seg(c, sx, 90, ex, 123, 15, coat);
      seg(c, ex, 123, hx, hy, 12, cfg.coat);
      seg(c, ex, 123, hx, hy, 1.2, 'rgba(18,22,18,.3)');
      ell(c, hx, hy, 5.5, 5, '#3b342b');
      ell(c, hx, hy - 1, 4, 2, 'rgba(225,230,220,.16)');
    }

    // --- Head, face / back of head, helmet ---
    if (viewBack) {
      // Back of neck & helmet
      rr(c, 92, 66, 16, 13, 4, '#946f56');
      ell(c, 100, 54, 14, 16, lg(c, 86, 42, 114, 68, [[0, '#8c6a51'], [1, '#5b4434']]));
      drawHelmet(c, 100, 48, 1.05, cfg.helmKind, cfg.helm, true);
      // paratrooper harness & backpack
      rr(c, 82, 92, 36, 42, 5, '#4c523a', '#2a2e22', 1);
      rr(c, 86, 96, 28, 32, 3, '#5c6347');
      seg(c, 86, 106, 114, 106, 1.2, '#313528');
      seg(c, 86, 118, 114, 118, 1.2, '#313528');
      for (const s of [-1, 1]) seg(c, 100 + s * 18, 86, 100 + s * 20, 148, 5, '#3b3a2c');
      // 101st airborne tab on pack
      rr(c, 93, 108, 14, 9, 1, '#273653', '#d9d9cb', .8);
      ell(c, 100, 112.5, 2.8, 2.8, '#e6e7dc');
    } else {
      const skin = (traits && traits.skin) || cfg.skin;
      drawFace(c, 100, 57, 1, skin, frame ? 'left' : 'right', traits || {});
      drawHelmet(c, 100, 48, 1.05, cfg.helmKind, cfg.helm, false);
      // radio headset for Pte. Navarro
      if (traits && traits.headset) {
        seg(c, 84, 50, 100, 40, 2.5, '#3a3630'); seg(c, 100, 40, 116, 50, 2.5, '#3a3630');
        rr(c, 81, 50, 6, 10, 2, '#2d2a26'); rr(c, 113, 50, 6, 10, 2, '#2d2a26');
        seg(c, 114, 58, 122, 80, 1.8, '#24211e');
        ell(c, 109, 66, 2.2, 1.6, '#24211e');
      }
      // steel face shield for Panzerschreck crew
      if (!portraitMode && cfg.gear === 'rocket') {
        rr(c, 87, 52, 26, 18, 3, 'rgba(120,128,118,.45)', '#3b423a', 1);
        rr(c, 93, 58, 14, 5, 1, 'rgba(30,34,30,.55)');
      }
      // heavy steel shield for Panzergrenadier
      if (!portraitMode && cfg.gear === 'armour') {
        const sh = lg(c, 72, 118, 130, 190, [[0, '#98a4aa'], [.45, '#68747b'], [1, '#394146']]);
        rr(c, 70, 116, 60, 72, 3, sh, '#252c30', 2);
        rr(c, 76, 122, 48, 60, 2, 'rgba(20,26,28,.14)', 'rgba(220,230,235,.25)', 1);
        for (const [rx, ry] of [[76, 122], [124, 122], [76, 182], [124, 182], [100, 152]]) ell(c, rx, ry, 2, 2, '#c6ced0');
        seg(c, 78, 146, 122, 139, 1, 'rgba(24,28,30,.35)');
      }
      if (!portraitMode) drawWeapon(c, cfg.weapon, 100, 134, 1, true);
      // assault pack / MG ammo box on the back
      if (cfg.gear === 'assault') rr(c, 108, 94, 18, 26, 3, '#4b4837', '#2b2920', 1);
      if (cfg.gear === 'gunner') rr(c, 112, 138, 15, 14, 2, '#3d433c', '#222722', 1);
    }
    c.restore();
  }

  // Sprite cache: full-body frames + white hit-flash silhouette
  const SPRITES = {};
  function silhouetteOf(src) {
    const c = makeCanvas(src.width, src.height), g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff5e6'; g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function buildSprites() {
    for (const key of Object.keys(FIGURES)) {
      const frames = [];
      for (let f = 0; f < 2; f++) {
        const c = makeCanvas(ART_W, ART_H), g = c.getContext('2d');
        drawFigure(g, FIGURES[key], f, key === 'player' ? PORTRAIT_TRAITS.hawk : null, false);
        frames.push(c);
      }
      SPRITES[key] = { frames, flash: frames.map(silhouetteOf) };
    }
  }
  buildSprites();

  // Named-character portraits (head & shoulders, zoomed painterly rendering)
  const PORTRAITS = {};
  function buildPortrait(key) {
    const trait = PORTRAIT_TRAITS[key];
    const isUS = trait.patch === 'us';
    const c = makeCanvas(200, 200), g = c.getContext('2d');
    // atmospheric winter background
    const bg = lg(g, 0, 0, 0, 200, isUS
      ? [[0, '#5a6c78'], [.55, '#394a52'], [1, '#1d282b']]
      : [[0, '#67635c'], [.55, '#3e3d38'], [1, '#20211e']]);
    g.fillStyle = bg; g.fillRect(0, 0, 200, 200);
    for (let i = 0; i < 9; i++) {
      const x = i * 26 - 10, top = 30 + (i * 17 % 45);
      poly(g, [[x - 16, 200], [x, top], [x + 16, 200]], 'rgba(16,24,22,.42)');
      poly(g, [[x - 11, top + 26], [x, top], [x + 11, top + 26], [x, top + 34]], 'rgba(226,234,232,.34)');
    }
    for (let i = 0; i < 26; i++) {
      const sx = (i * 61) % 200, sy = (i * 37) % 135;
      ell(g, sx, sy, 1.3, 1.3, 'rgba(235,240,240,.4)');
    }
    // zoom to head and shoulders from the canonical figure
    g.save(); g.translate(100, -18); g.scale(2.35, 2.35); g.translate(-100, -42);
    const fig = Object.assign({}, isUS ? FIGURES.player : FIGURES.volksgrenadier, { back: false, camo: !isUS });
    drawFigure(g, fig, 0, trait, true);
    g.restore();
    // vignette for portrait framing
    const vg = g.createRadialGradient(100, 90, 50, 100, 100, 140);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,12,14,.5)');
    g.fillStyle = vg; g.fillRect(0, 0, 200, 200);
    return c.toDataURL('image/jpeg', .88);
  }
  for (const key of Object.keys(PORTRAIT_TRAITS)) PORTRAITS[key] = buildPortrait(key);
  function mountPortrait(el, key, fallback) {
    if (!el) return;
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    const span = el.tagName === 'IMG' ? null : el.querySelector('span');
    if (PORTRAITS[key]) { img.src = PORTRAITS[key]; img.style.display = 'block'; if (span) span.style.display = 'none'; }
    else if (span) { span.textContent = fallback || ''; span.style.display = 'grid'; img.style.display = 'none'; }
  }

  // ---------------------------------------------------------------------------
  // UI helpers
  // ---------------------------------------------------------------------------
  function updateAmmoUi() {
    const chip = $('ammo-chip'), el = $('ammo-count');
    if (ammo <= 0) { chip.classList.add('reloading'); el.textContent = t('ammoReload'); }
    else { chip.classList.remove('reloading'); el.textContent = pad2(ammo); }
  }
  function updatePulseUi() {
    $('pulse-count').textContent = pad2(pulseAmmo);
    pulseButton.classList.toggle('empty', pulseAmmo <= 0);
  }
  function updateHud() {
    const remaining = mode === 'ready' ? waveTotal(wave, director.skill) : Math.max(0, spawnLeft + enemies.length);
    $('hostiles').textContent = pad2(remaining);
    $('mission-count').textContent = pad2(remaining);
    $('score').textContent = pad4(score);
    $('wave').textContent = pad2(wave);
    $('best-score').textContent = pad4(bestScore);
    $('threat-level').textContent = threatText(previewThreat());
    hearts.forEach((heart, i) => heart.classList.toggle('lost', i >= lives));
    $('health-row').setAttribute('aria-label', t('livesRemaining', { n: lives }));
    updateAmmoUi(); updatePulseUi();
  }
  function toast(text) {
    const el = $('toast'); el.textContent = text; el.classList.add('show'); toastClock = 1.1;
  }
  function paintResultText() {
    const won = lastResultWon, cmd = director.commander;
    $('result-title').innerHTML = won ? t('roadSecuredTitle') : t('lineBreachedTitle');
    $('result-copy').textContent = won
      ? t('roadSecuredCopy', { cmd: groupName(cmd) })
      : t('lineBreachedCopy', { cmd: groupName(cmd), wave: pad2(wave) });
    $('continue-label').textContent = won ? t('nextWave') : t('redeploy');
    $('result-commander').textContent = commanderName(cmd);
    mountPortrait($('result-commander-portrait'), cmd.portrait, cmd.id.slice(0, 2).toUpperCase());
    const acc = Math.round((director.lastAcc || 0) * 100);
    const trendKey = director.trend === 'escalate' ? 'trendEscalate' : director.trend === 'ease' ? 'trendEase' : 'trendSteady';
    $('result-intel').textContent = t('resultIntel', { acc, trend: t(trendKey) });
  }
  function applyLang() {
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (el.getAttribute('data-i18n-html') === 'true') el.innerHTML = t(key);
      else el.textContent = t(key);
    });
    langToggle.setAttribute('aria-label', currentLang === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
    updateHud();
    if (!resultCard.classList.contains('hidden')) paintResultText();
    if (advisorEl.classList.contains('show') && advisor.shownKey) {
      advisorTextEl.textContent = t(ADV[advisor.shownKey] || 'advClear', advisor.shownParams);
    }
  }

  // ---------------------------------------------------------------------------
  // Wave flow
  // ---------------------------------------------------------------------------
  function resetRound() {
    score = 0; wave = 1; lives = 3;
    enemies.length = bullets.length = ebullets.length = particles.length = pulses.length = 0;
    player.x = .5; player.y = .72; player.invuln = 0; player.recoil = 0;
    director.skill = .5; director.trend = 'steady'; director.lastAcc = 0;
    director.history.length = 0; director.enemyShotsFired = 0; director.plan = null;
    director.commander = COMMANDERS[0];
    director.waveStats = { shots: 0, hits: 0, kills: 0, damage: 0, pulses: 0 };
    advisor.key = ''; advisor.hold = 0; advisor.scan = 0; advisor.shownKey = null;
    hideAdvisor();
  }
  function startWave() {
    mode = 'playing'; wavePause = 0;
    director.plan = buildWavePlan(wave);
    director.waveStats = { shots: 0, hits: 0, kills: 0, damage: 0, pulses: 0 };
    spawnLeft = director.plan.queue.length;
    spawnClock = .4;
    ammo = MAX_AMMO; reloadClock = 0;
    pulseAmmo = Math.min(2 + Math.floor((wave - 1) / 2), 4);
    startCard.classList.add('hidden'); resultCard.classList.add('hidden');
    advisor.key = 'clear'; advisor.hold = 0; advisor.scan = 0;
    updateHud();
    toast(wave === 1 ? t('toastHoldTheRoad') : t('toastWaveInbound', { wave: pad2(wave), cmd: groupName(director.commander) }));
    advisorSay('wave', false, 2.8, { cmd: groupName(director.commander) });
  }
  function showResult(won) {
    mode = won ? 'clear' : 'over';
    input.fire = false; fireButton.classList.remove('pressed');
    lastResultWon = won;
    newBest = score > 0 && score > bestScore;
    if (score > bestScore) {
      bestScore = score;
      try { localStorage.setItem('lastlight.best', String(bestScore)); } catch (_) {}
    }
    hideAdvisor();
    $('final-score').textContent = pad4(score);
    $('result-best').textContent = pad4(bestScore);
    $('best-mark').classList.toggle('show', newBest);
    paintResultText();
    updateHud();
    resultCard.classList.remove('hidden');
  }
  function startGame() { resetRound(); startWave(); }
  function continueGame() {
    if (mode === 'over') { startGame(); return; }
    wave++;
    startWave();
  }

  // ---------------------------------------------------------------------------
  // Spawning and targeting
  // ---------------------------------------------------------------------------
  function spawnEnemy() {
    if (!director.plan || !director.plan.queue.length) return;
    const type = director.plan.queue.shift();
    spawnLeft = director.plan.queue.length;
    const def = ENEMY[type];
    const y = rand(.12, .27), bounds = roadBounds(y);
    const hpBonus = type === 'panzergrenadier' && wave >= 7 ? 1 : 0;
    enemies.push({
      type, x: clamp(rand(bounds[0] + .045, bounds[1] - .045), .09, .91), y,
      hp: def.hp + hpBonus, maxHp: def.hp + hpBonus,
      speed: def.speed * (1 + Math.min(wave - 1, 8) * .018),
      phase: rand(0, Math.PI * 2), wobble: rand(0, 6), frame: 0, strideClock: rand(0, .4),
      hit: 0, flash: 0, fireClock: rand(.9, 1.9),
      lane: Math.random() < .5 ? -1 : 1
    });
    updateHud();
  }
  function chooseTarget() {
    let target = null, best = -Infinity;
    const minDim = Math.min(w, h) || 1;
    for (const e of enemies) {
      const def = ENEMY[e.type];
      const dx = (e.x - player.x) * w, dy = (e.y - player.y) * h;
      const dist = Math.hypot(dx, dy);
      const priority = e.y * 2.2 + def.danger * 1.8 - (dist / minDim) * .5;
      if (priority > best) { best = priority; target = e; }
    }
    return target;
  }
  function shoot() {
    if (mode !== 'playing' || ammo <= 0) return;
    const target = chooseTarget();
    if (!target) return;
    const sx = player.x * w, sy = player.y * h, tx = target.x * w, ty = target.y * h;
    const dx = tx - sx, dy = ty - sy;
    const a = Math.atan2(dy, dx) + rand(-.03, .03);
    bullets.push({ x: player.x, y: player.y - .025, vx: Math.cos(a) * 1.28 * h / w, vy: Math.sin(a) * 1.28, life: .85 });
    player.angle = Math.atan2(dy, dx); player.recoil = .12; ammo--; fireClock = .23;
    director.waveStats.shots++;
    sound('shot'); updateAmmoUi();
    if (ammo === 0) { reloadClock = .82; toast(t('toastReloading')); }
  }
  function usePulse() {
    if (mode !== 'playing' || pulseAmmo <= 0) return;
    pulseAmmo--; director.waveStats.pulses++;
    updatePulseUi();
    pulses.push({ x: player.x, y: player.y - .02, r: 0, life: .56, max: Math.min(w * .63, h * .43) });
    const range = Math.min(w * .6, h * .42), minDim = Math.min(w, h);
    let cleared = 0;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot((e.x - player.x) * w, (e.y - player.y) * h) < range + minDim * ENEMY[e.type].radius) {
        burst(e.x, e.y, '#dce993', 12); score += 100; cleared++;
        enemies.splice(i, 1);
      }
    }
    for (let i = ebullets.length - 1; i >= 0; i--) {
      const b = ebullets[i];
      if (Math.hypot((b.x - player.x) * w, (b.y - player.y) * h) < range) ebullets.splice(i, 1);
    }
    toast(cleared ? t('toastPulseNeutralized', { n: cleared }) : t('toastPulseClear'));
    sound('pulse'); updateHud();
  }
  function hurt() {
    if (mode !== 'playing' || player.invuln > 0) return;
    lives--; player.invuln = 1.15; director.waveStats.damage++;
    shake = 9; sound('hurt');
    damageFlashEl.classList.remove('flash'); void damageFlashEl.offsetWidth; damageFlashEl.classList.add('flash');
    updateHud();
    if (lives <= 0) { directorFinishWave(false); showResult(false); return; }
    toast(t('toastPositionHit'));
  }
  function burst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), speed = rand(.07, .32);
      particles.push({ x, y, vx: Math.cos(a) * speed / w, vy: Math.sin(a) * speed / h, life: rand(.2, .48), max: .48, color, size: rand(1.5, 3.8) });
    }
  }
  function killEnemy(j) {
    const e = enemies[j], def = ENEMY[e.type];
    enemies.splice(j, 1);
    score += def.score;
    director.waveStats.kills++;
    burst(e.x, e.y, '#e6e9df', 10);
    sound('kill');
    updateHud();
  }
  function fireEnemyShot(e) {
    e.flash = .16;
    const a = Math.atan2((player.y - e.y) * h, (player.x - e.x) * w);
    const speed = .5 + director.skill * .16;
    ebullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed * h / w, vy: Math.sin(a) * speed, life: 2.6 });
    director.enemyShotsFired++;
    sound('enemyShot');
  }

  // ---------------------------------------------------------------------------
  // Enemy AI — per-unit movement & attack state machines
  // ---------------------------------------------------------------------------
  function updateEnemy(e, dt) {
    e.hit = Math.max(0, e.hit - dt);
    if (e.flash > 0) e.flash -= dt;
    e.phase += dt * 4;
    e.strideClock -= dt;
    if (e.strideClock <= 0) { e.frame ^= 1; e.strideClock = .27 / (e.speed / .1); }
    const minDim = Math.min(w, h) || 1;
    const dx = (player.x - e.x) * w, dy = (player.y - e.y) * h;
    const dist = Math.hypot(dx, dy) || 1;
    let bounds = roadBounds(e.y);

    if (e.type === 'sturmpionier') {
      e.y += e.speed * (1 + Math.sin(e.phase * .9) * .14) * dt;
      e.x += Math.sin(e.phase * 2.6) * .14 * dt;
    } else if (e.type === 'panzerschreck') {
      e.y += e.speed * dt;
      const targetX = clamp(player.x + Math.sin(e.phase * 1.3) * .03, bounds[0] + .03, bounds[1] - .03);
      e.x += clamp(targetX - e.x, -dt * .16, dt * .16);
      if (dist < minDim * .10) return 'explode';
    } else if (e.type === 'mg42') {
      if (e.y < .34) e.y += e.speed * dt;
      else { e.y += e.speed * .22 * dt; e.x += Math.cos(e.phase * .8 + e.wobble) * .075 * dt; }
      e.fireClock -= dt;
      if (e.fireClock <= 0 && e.y > .2) {
        fireEnemyShot(e);
        e.fireClock = Math.max(.78, 1.9 - wave * .06 - director.skill * .45);
      }
    } else if (e.type === 'fallschirmjaeger') {
      const targetX = clamp(player.x + e.lane * .26, bounds[0] + .03, bounds[1] - .03);
      e.x += clamp(targetX - e.x, -dt * .13, dt * .13);
      e.y += e.speed * dt;
    } else if (e.type === 'panzergrenadier') {
      e.y += e.speed * dt;
      e.x += Math.sign(player.x - e.x) * dt * .018;
    } else {
      e.y += e.speed * dt;
      e.x += clamp(player.x - e.x, -dt * .05, dt * .05);
    }

    bounds = roadBounds(e.y);
    e.x = clamp(e.x, Math.max(.05, bounds[0] + .025), Math.min(.95, bounds[1] - .025));
    if (e.y > .84) return 'breach';
    return null;
  }
  function updateBullets(dt) {
    const minDim = Math.min(w, h);
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      let removed = b.life <= 0 || b.x < 0 || b.x > 1 || b.y < 0;
      for (let j = enemies.length - 1; !removed && j >= 0; j--) {
        const e = enemies[j], def = ENEMY[e.type];
        const dx = (b.x - e.x) * w, dy = (b.y - e.y) * h;
        if (Math.hypot(dx, dy) < minDim * def.radius) {
          removed = true;
          director.waveStats.hits++;
          e.hp--; e.hit = .13;
          burst(b.x, b.y, '#e6d5b0', 3);
          sound('impact');
          if (e.hp <= 0) killEnemy(j); else updateHud();
        }
      }
      if (removed) bullets.splice(i, 1);
    }
  }
  function updateEnemyBullets(dt) {
    const minDim = Math.min(w, h);
    for (let i = ebullets.length - 1; i >= 0; i--) {
      const b = ebullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      let removed = b.life <= 0 || b.x < -.06 || b.x > 1.06 || b.y < -.06 || b.y > 1.06;
      if (!removed) {
        const dx = (b.x - player.x) * w, dy = (b.y - player.y) * h;
        if (Math.hypot(dx, dy) < minDim * .032) {
          removed = true; burst(b.x, b.y, '#ffb48a', 6); hurt();
          if (mode !== 'playing') { ebullets.splice(i, 1); break; }
        }
      }
      if (removed) ebullets.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // Main update loop
  // ---------------------------------------------------------------------------
  function update(dt) {
    time += dt;
    shake = Math.max(0, shake - dt * 46);
    if (toastClock > 0 && (toastClock -= dt) <= 0) $('toast').classList.remove('show');
    player.invuln = Math.max(0, player.invuln - dt);
    player.recoil = Math.max(0, player.recoil - dt);

    if (mode === 'playing') {
      const kx = (input.keys.ArrowRight || input.keys.d ? 1 : 0) - (input.keys.ArrowLeft || input.keys.a ? 1 : 0);
      const ky = (input.keys.ArrowDown || input.keys.s ? 1 : 0) - (input.keys.ArrowUp || input.keys.w ? 1 : 0);
      const mx = clamp(input.x + kx, -1, 1), my = clamp(input.y + ky, -1, 1), mag = Math.hypot(mx, my) || 1;
      const speed = .48 * dt;
      player.x += mx / mag * speed; player.y += my / mag * speed * .75;
      const bounds = roadBounds(player.y);
      player.x = clamp(player.x, Math.max(.07, bounds[0] + .035), Math.min(.93, bounds[1] - .035));
      player.y = clamp(player.y, .38, .79);

      if (spawnLeft > 0) {
        spawnClock -= dt;
        if (spawnClock <= 0) {
          spawnEnemy();
          spawnClock = Math.max(.42, .90 - wave * .04 - director.skill * .16) + rand(0, .2);
        }
      }
      if (input.fire && ammo > 0) { fireClock -= dt; if (fireClock <= 0) shoot(); }
      if (ammo === 0 && reloadClock > 0 && (reloadClock -= dt) <= 0) {
        ammo = MAX_AMMO; updateAmmoUi(); sound('reload');
        if (input.fire) shoot();
      }
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const outcome = updateEnemy(e, dt);
        if (outcome) {
          enemies.splice(i, 1);
          if (outcome === 'breach') { burst(e.x, e.y, '#d9ded8', 9); sound('breach'); hurt(); }
          else if (outcome === 'explode') { burst(e.x, e.y, '#ff9a5e', 18); sound('explode'); hurt(); }
          if (mode !== 'playing') break;
        }
      }
      if (mode === 'playing') updateBullets(dt);
      if (mode === 'playing') updateEnemyBullets(dt);

      if (mode === 'playing' && spawnLeft === 0 && enemies.length === 0) {
        mode = 'between'; wavePause = 1.05; hideAdvisor();
        toast(t('toastRoadSecured'));
        directorFinishWave(true);
      }
    } else if (mode === 'between') {
      wavePause -= dt; if (wavePause <= 0) showResult(true);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .12 * dt / h; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.life -= dt; p.r = p.max * (1 - p.life / .56);
      if (p.life <= 0) pulses.splice(i, 1);
    }
    updateAdvisor(dt);
  }

  // ---------------------------------------------------------------------------
  // Rendering — snowbound Ardennes road, December 1944
  // ---------------------------------------------------------------------------
  const snow = Array.from({ length: 54 }, (_, i) => ({
    x: ((i * 73) % 100) / 100, y: ((i * 41) % 100) / 100,
    size: 1 + (i % 3) * .7, speed: .045 + (i % 5) * .016, drift: (i % 2 ? 1 : -1) * .02
  }));
  const roadside = Array.from({ length: 20 }, (_, i) => ({
    y: .12 + i * .048, side: i % 2 ? -1 : 1,
    offset: .06 + ((i * 17) % 31) / 100, scale: .55 + (i / 20) * .9
  }));
  const ruts = Array.from({ length: 22 }, (_, i) => ({
    y: .22 + (i * 37 % 75) / 100, x: ((i * 53) % 100) / 100,
    size: 2 + (i % 4), tone: i % 3
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  function drawPine(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#2a302c'; ctx.fillRect(-2.5, 0, 5, 20);
    for (let i = 0; i < 4; i++) {
      const yy = -i * 15, ww = 26 - i * 4;
      poly(ctx, [[-ww, yy + 14], [0, yy - 18], [ww, yy + 14]], '#1e2a26');
      poly(ctx, [[-ww * .78, yy + 8], [0, yy - 18], [ww * .78, yy + 8]], '#2b3a32');
      // snow on boughs
      poly(ctx, [[-ww * .72, yy + 5], [0, yy - 18], [ww * .72, yy + 5], [0, yy - 7]], 'rgba(224,233,232,.62)');
    }
    ctx.restore();
  }
  function drawBackground() {
    // Cold overcast winter sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * .42);
    sky.addColorStop(0, '#33404a'); sky.addColorStop(.5, '#5b6a73'); sky.addColorStop(1, '#98a3a6');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // Pale winter sun behind cloud bank
    const sun = ctx.createRadialGradient(w * .52, h * .19, 4, w * .52, h * .19, w * .58);
    sun.addColorStop(0, 'rgba(240,226,196,.34)'); sun.addColorStop(.45, 'rgba(220,206,184,.10)'); sun.addColorStop(1, 'rgba(220,206,184,0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, w, h * .55);
    // Distant Ardennes ridge & treeline
    poly(ctx, [[0, h * .18], [w * .12, h * .145], [w * .25, h * .17], [w * .38, h * .13], [w * .52, h * .155], [w * .67, h * .125], [w * .82, h * .165], [w, h * .14], [w, h * .32], [0, h * .32]], '#3e4b50');
    poly(ctx, [[0, h * .20], [w * .2, h * .18], [w * .42, h * .205], [w * .65, h * .175], [w * .85, h * .195], [w, h * .18], [w, h * .35], [0, h * .35]], '#2c3838');
    // Snow-covered fields flanking the road
    const field = ctx.createLinearGradient(0, h * .18, 0, h);
    field.addColorStop(0, '#8b9798'); field.addColorStop(.4, '#9aa5a3'); field.addColorStop(1, '#6f7b78');
    ctx.fillStyle = field; ctx.fillRect(0, h * .18, w, h * .82);

    // Perspective snow road
    poly(ctx, [[w * .355, h * .155], [w * .645, h * .155], [w * 1.04, h * 1.03], [-w * .04, h * 1.03]], '#aeb9b6');
    poly(ctx, [[w * .375, h * .165], [w * .625, h * .165], [w * .98, h], [w * .02, h]], 'rgba(132,141,136,.52)');
    // compaction tracks & muddy slush
    ctx.save(); ctx.strokeStyle = 'rgba(92,99,92,.24)'; ctx.lineWidth = Math.max(2, w * .012);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(w * (.5 + s * .065), h * .18); ctx.lineTo(w * (.5 + s * .22), h); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.setLineDash([h * .024, h * .042]); ctx.lineWidth = Math.max(1, w * .0035);
    ctx.strokeStyle = 'rgba(232,238,235,.28)'; ctx.beginPath(); ctx.moveTo(w * .5, h * .18); ctx.lineTo(w * .5, h); ctx.stroke(); ctx.restore();
    for (const stone of ruts) {
      const bounds = roadBounds(stone.y);
      const xx = w * (bounds[0] + stone.x * (bounds[1] - bounds[0]));
      ctx.fillStyle = stone.tone ? 'rgba(72,78,74,.25)' : 'rgba(236,240,236,.5)';
      ctx.beginPath(); ctx.ellipse(xx, h * stone.y, stone.size, stone.size * .45, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Snowbanks along road edges
    for (const s of [-1, 1]) {
      const b0 = roadBounds(.16)[s < 0 ? 0 : 1], b1 = roadBounds(1)[s < 0 ? 0 : 1];
      poly(ctx, [[w * b0, h * .16], [w * (b0 + s * .07), h * .16], [w * (b1 + s * .12), h * 1.03], [w * b1, h * 1.03]], '#ced8d5');
    }
    // Ruined stone farmhouse at mid-left & sandbag roadblock
    ctx.fillStyle = '#4b4e49'; ctx.fillRect(0, h * .28, w * .19, h * .16);
    poly(ctx, [[0, h * .28], [w * .09, h * .23], [w * .19, h * .28]], '#d5dedb');
    for (let i = 0; i < 3; i++) ctx.fillStyle = '#252a28', ctx.fillRect(w * (.03 + i * .05), h * .32, w * .025, h * .04);
    for (const s of [-1, 1]) {
      const bx = w * (s < 0 ? .31 : .69), by = h * .48;
      ctx.fillStyle = 'rgba(30,36,34,.3)'; ctx.fillRect(bx - w * .07, by + 8, w * .14, h * .022);
      for (let row = 0; row < 2; row++) for (let col = 0; col < 5; col++) {
        ell(ctx, bx - w * .065 + col * w * .027 + row * w * .013, by - row * 7, w * .016, 5, row ? '#9ea69d' : '#b3bab2');
      }
    }
    // Pine forest lining the road
    for (const t of roadside) {
      const bounds = roadBounds(t.y);
      const edge = t.side < 0 ? bounds[0] - t.offset : bounds[1] + t.offset;
      drawPine(w * edge, h * (t.y + .04), t.scale * Math.min(w, h) / 390);
    }
    // Cold haze near horizon
    const haze = ctx.createLinearGradient(0, h * .12, 0, h * .46);
    haze.addColorStop(0, 'rgba(196,208,210,.24)'); haze.addColorStop(1, 'rgba(196,208,210,0)');
    ctx.fillStyle = haze; ctx.fillRect(0, h * .12, w, h * .34);
    // Drifting snow
    for (const f of snow) {
      const px = ((f.x + time * f.drift + Math.sin(time + f.y * 9) * .012 + 1) % 1) * w;
      const py = ((f.y + time * f.speed) % 1) * h;
      ctx.fillStyle = `rgba(240,246,246,${.22 + f.size * .16})`;
      ctx.beginPath(); ctx.arc(px, py, f.size, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawSprite(key, x, y, ch, frame, flash, lean = 0) {
    const sp = SPRITES[key]; if (!sp) return;
    const img = sp.frames[frame & 1];
    const dw = ch * (ART_W / ART_H), dy = y - ch * .93;
    // snow contact shadow
    ctx.fillStyle = 'rgba(26,34,34,.34)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, dw * .34, dw * .10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(x, y); ctx.rotate(lean);
    ctx.drawImage(img, -dw / 2, -ch * .93, dw, ch);
    if (flash > 0) {
      ctx.globalAlpha = clamp(flash, 0, 1) * .85;
      ctx.drawImage(sp.flash[frame & 1], -dw / 2, -ch * .93, dw, ch);
    }
    ctx.restore();
  }
  function drawAimLines() {
    for (const e of enemies) {
      if (e.type !== 'mg42' || e.fireClock > .55 || e.y < .2) continue;
      const k = 1 - Math.max(0, e.fireClock) / .55;
      ctx.save();
      ctx.strokeStyle = `rgba(236,116,82,${.08 + k * .34})`;
      ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(e.x * w, e.y * h - 24); ctx.lineTo(player.x * w, player.y * h); ctx.stroke();
      ctx.restore();
    }
  }
  function drawTracer(b, color, glow) {
    ctx.save(); ctx.translate(b.x * w, b.y * h); ctx.rotate(Math.atan2(b.vy * h, b.vx * w));
    ctx.fillStyle = color; ctx.shadowColor = glow; ctx.shadowBlur = 8;
    ctx.fillRect(-7, -1.1, 14, 2.2); ctx.restore();
  }
  function drawReticle(target, ch) {
    const px = target.x * w, py = target.y * h - ch * .52;
    const r = ch * .24 + Math.sin(time * 8) * 1.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(188,224,236,.72)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4;
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(px + cx - Math.cos(a) * 4, py + cy - Math.sin(a) * 4);
      ctx.lineTo(px + cx, py + cy);
      ctx.lineTo(px + cx - Math.cos(a + Math.PI / 2) * 4, py + cy - Math.sin(a + Math.PI / 2) * 4);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawPlayerRifle(px, py, ch) {
    const hx = px, hy = py - ch * .46;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(player.angle + Math.PI / 2);
    // M1 Garand: wooden stock + barrel pointing toward target
    seg(ctx, 0, 4, 0, -ch * .30, Math.max(3, ch * .055), '#7c5636');
    seg(ctx, 0, -ch * .20, 0, -ch * .52, Math.max(2, ch * .036), '#3a4140');
    rr(ctx, -ch * .035, -ch * .10, ch * .07, ch * .10, 1, '#5c4029');
    if (player.recoil > .05) {
      const f = Math.max(4, ch * .11);
      const g = ctx.createRadialGradient(0, -ch * .54, 1, 0, -ch * .54, f * 1.7);
      g.addColorStop(0, 'rgba(255,242,200,.95)'); g.addColorStop(.4, 'rgba(255,180,90,.65)'); g.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -ch * .54, f * 1.7, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[0, -ch * .54 - f], [-f * .45, -ch * .54], [0, -ch * .54 + f * .2], [f * .45, -ch * .54]], '#ffe6a8');
    }
    ctx.restore();
  }
  function drawEnemyMuzzle(e, px, py, ch) {
    if (e.type !== 'mg42' || e.flash <= 0) return;
    ctx.save();
    const f = ch * .12;
    const g = ctx.createRadialGradient(px, py - ch * .34, 1, px, py - ch * .34, f * 1.6);
    g.addColorStop(0, 'rgba(255,238,190,.95)'); g.addColorStop(.45, 'rgba(255,155,80,.6)'); g.addColorStop(1, 'rgba(255,130,50,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py - ch * .34, f * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function draw() {
    ctx.fillStyle = '#1d262c'; ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (shake > .2) ctx.translate(rand(-shake, shake) * .5, rand(-shake, shake) * .5);
    drawBackground();
    drawAimLines();
    const chPlayer = Math.min(w * .21, h * .105), chEnemy = chPlayer * .87;
    // depth sort so nearer soldiers overlap farther ones
    const sorted = enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of sorted) {
      const py = e.y * h + Math.sin(time * 6 + e.wobble) * 1.2;
      const lean = Math.sin(e.phase * (e.type === 'sturmpionier' ? 2 : 1)) * .025;
      drawSprite(e.type, e.x * w, py, chEnemy, e.frame, e.hit / .13, lean);
      drawEnemyMuzzle(e, e.x * w, py, chEnemy);
      if (e.maxHp > 1) {
        const bw = chEnemy * .28, bx = e.x * w - bw / 2, by = py - chEnemy * .88;
        ctx.fillStyle = 'rgba(16,22,24,.72)'; ctx.fillRect(bx, by, bw, 3);
        ctx.fillStyle = '#e5a874'; ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 3);
      }
    }
    for (const b of ebullets) drawTracer(b, '#ffb48a', '#ff7040');
    for (const b of bullets) drawTracer(b, '#f4d8a4', '#f5bb70');
    for (const p of pulses) {
      ctx.strokeStyle = `rgba(206,234,178,${Math.max(0, p.life / .56)})`;
      ctx.lineWidth = 2 + p.life * 4;
      ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.stroke();
    }
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color;
      ctx.fillRect(p.x * w, p.y * h, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    const target = mode === 'playing' || mode === 'between' ? chooseTarget() : null;
    if (target) player.angle = Math.atan2((target.y - player.y) * h, (target.x - player.x) * w);
    const moving = Math.hypot(input.x, input.y) > .1;
    const pframe = moving ? Math.floor(time * 7) & 1 : 0;
    if (player.invuln <= 0 || Math.floor(time * 16) % 2 === 0) {
      const py = player.y * h + (moving ? Math.sin(time * 10) * 1.2 : Math.sin(time * 3) * .4);
      const lean = clamp(input.x * .035, -.035, .035);
      drawSprite('player', player.x * w, py, chPlayer, pframe, 0, lean);
      drawPlayerRifle(player.x * w, py, chPlayer);
    }
    if (target && mode === 'playing') drawReticle(target, chEnemy);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Audio — synthesized wartime cues, silently skipped when unavailable
  // ---------------------------------------------------------------------------
  let audio;
  function sound(kind) {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.connect(gain); gain.connect(audio.destination);
      const now = audio.currentTime;
      if (kind === 'shot') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(210, now); osc.frequency.exponentialRampToValueAtTime(75, now + .075);
        gain.gain.setValueAtTime(.055, now); gain.gain.exponentialRampToValueAtTime(.001, now + .08); osc.start(now); osc.stop(now + .085);
      } else if (kind === 'pulse') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(150, now); osc.frequency.exponentialRampToValueAtTime(520, now + .28);
        gain.gain.setValueAtTime(.08, now); gain.gain.exponentialRampToValueAtTime(.001, now + .35); osc.start(now); osc.stop(now + .36);
      } else if (kind === 'impact') {
        osc.type = 'square'; osc.frequency.setValueAtTime(320, now); osc.frequency.exponentialRampToValueAtTime(180, now + .05);
        gain.gain.setValueAtTime(.025, now); gain.gain.exponentialRampToValueAtTime(.001, now + .06); osc.start(now); osc.stop(now + .065);
      } else if (kind === 'enemyShot') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(140, now); osc.frequency.exponentialRampToValueAtTime(70, now + .12);
        gain.gain.setValueAtTime(.03, now); gain.gain.exponentialRampToValueAtTime(.001, now + .13); osc.start(now); osc.stop(now + .14);
      } else if (kind === 'kill') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(120, now + .1);
        gain.gain.setValueAtTime(.035, now); gain.gain.exponentialRampToValueAtTime(.001, now + .11); osc.start(now); osc.stop(now + .12);
      } else if (kind === 'explode') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(90, now); osc.frequency.exponentialRampToValueAtTime(35, now + .25);
        gain.gain.setValueAtTime(.07, now); gain.gain.exponentialRampToValueAtTime(.001, now + .27); osc.start(now); osc.stop(now + .28);
      } else if (kind === 'reload') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(760, now + .07);
        gain.gain.setValueAtTime(.03, now); gain.gain.exponentialRampToValueAtTime(.001, now + .09); osc.start(now); osc.stop(now + .1);
      } else {
        osc.type = 'square'; osc.frequency.setValueAtTime(110, now); osc.frequency.exponentialRampToValueAtTime(55, now + .1);
        gain.gain.setValueAtTime(.04, now); gain.gain.exponentialRampToValueAtTime(.001, now + .12); osc.start(now); osc.stop(now + .13);
      }
    } catch (_) { /* Audio is optional; the game remains fully playable when muted. */ }
  }

  // ---------------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------------
  function setStick(event) {
    const rect = stickZone.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    const dx = event.clientX - cx, dy = event.clientY - cy, max = rect.width * .35, dist = Math.hypot(dx, dy), m = Math.min(1, max / (dist || 1));
    const x = dx * m, y = dy * m; input.x = x / max; input.y = y / max;
    stickKnob.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
  }
  function resetStick() { input.x = input.y = 0; input.pointer = null; stickKnob.style.transform = 'translate(-50%,-50%)'; }
  stickZone.addEventListener('pointerdown', (e) => { e.preventDefault(); input.pointer = e.pointerId; stickZone.setPointerCapture(e.pointerId); setStick(e); });
  stickZone.addEventListener('pointermove', (e) => { if (input.pointer === e.pointerId) setStick(e); });
  stickZone.addEventListener('pointerup', (e) => { if (input.pointer === e.pointerId) resetStick(); });
  stickZone.addEventListener('pointercancel', resetStick);
  fireButton.addEventListener('pointerdown', (e) => { e.preventDefault(); input.fire = true; fireButton.classList.add('pressed'); fireButton.setPointerCapture(e.pointerId); if (mode === 'playing') { fireClock = 0; shoot(); } });
  const stopFire = () => { input.fire = false; fireButton.classList.remove('pressed'); };
  fireButton.addEventListener('pointerup', stopFire); fireButton.addEventListener('pointercancel', stopFire); fireButton.addEventListener('lostpointercapture', stopFire);
  pulseButton.addEventListener('pointerdown', (e) => { e.preventDefault(); usePulse(); });
  $('start-button').addEventListener('click', startGame);
  $('continue-button').addEventListener('click', continueGame);
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    input.keys[e.key] = true;
    if (e.key === ' ') { input.fire = true; if (mode === 'playing') { fireClock = 0; shoot(); } }
    if (e.key.toLowerCase() === 'q') usePulse();
    if (e.key === 'Enter' && mode === 'ready') startGame();
    if (e.key === 'Enter' && (mode === 'clear' || mode === 'over')) continueGame();
  });
  window.addEventListener('keyup', (e) => { input.keys[e.key] = false; if (e.key === ' ') input.fire = false; });
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  langToggle.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    try { localStorage.setItem('lastlight.lang', currentLang); } catch (_) {}
    applyLang();
  });

  // Mount painted named-character portraits
  mountPortrait($('player-portrait'), 'hawk', 'TC');
  mountPortrait($('advisor-portrait'), 'radio', 'EN');
  document.querySelectorAll('#squad-strip .squad-member').forEach((el, i) => {
    const key = ['hawk', 'radio', 'hammer', 'ghost'][i];
    mountPortrait(el, key, SQUAD[key].initials);
  });

  // QA hook for automated verification
  window.LastLightDebug = {
    state: () => ({
      mode, wave, score, lives, ammo, pulseAmmo, bestScore,
      enemyCount: enemies.length, enemyTypes: enemies.map(e => e.type),
      ebullets: ebullets.length, bullets: bullets.length,
      advisorKey: advisor.key, advisorShown: advisorEl.classList.contains('show'),
      advisorText: advisorTextEl.textContent,
      skill: Number(director.skill.toFixed(2)), trend: director.trend,
      threat: director.plan ? director.plan.threat : waveThreatLabel(wave, director.skill),
      commander: director.commander.name, group: director.commander.group,
      plan: director.plan ? director.plan.counts : null,
      history: director.history.length, enemyShots: director.enemyShotsFired,
      playerX: Number(player.x.toFixed(2)), playerY: Number(player.y.toFixed(2))
    }),
    startWaveAt: (n) => { wave = Math.max(1, n | 0); enemies.length = bullets.length = ebullets.length = particles.length = 0; startWave(); },
    setLives: (n) => { lives = clamp(n | 0, 1, 3); updateHud(); }
  };

  applyLang();
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .04); last = now;
    update(dt); draw(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
