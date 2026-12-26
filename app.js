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
  // Localization (English / Arabic)
  // ---------------------------------------------------------------------------
  const LANG = {
    en: {
      wave: 'WAVE',
      hostiles: 'HOSTILES',
      score: 'SCORE',
      subTitle: 'TACTICAL AI · IRAQ',
      secureTheRoad: 'SECURE THE ROAD',
      remaining: 'REMAINING',
      vitals: 'VITALS',
      move: 'MOVE',
      autoAim: 'AUTO AIM',
      fire: 'FIRE',
      operation: 'OPERATION · AL-SAFRA',
      holdTheLine: 'HOLD<br><em>THE LINE.</em>',
      introCopy: 'The road is exposed. Keep moving, protect your position, and stop every hostile from breaking through.',
      threat: 'THREAT',
      status: 'STATUS',
      ready: 'READY',
      deploy: 'DEPLOY',
      controlsHint: 'MOVE WITH LEFT THUMB <span>·</span> HOLD RIGHT TO FIRE',
      afterAction: 'AFTER ACTION',
      threatLow: 'LOW',
      threatModerate: 'MODERATE',
      threatHigh: 'HIGH',
      threatSevere: 'SEVERE',
      bestLabel: 'BEST',
      newBest: 'NEW BEST',
      ammoLabel: 'AMMO',
      ammoReload: 'RELOAD',
      advisorTitle: 'AI ADVISOR',
      roadSecuredTitle: 'ROAD<br><em>SECURED.</em>',
      lineBreachedTitle: 'LINE<br><em>BREACHED.</em>',
      roadSecuredCopy: 'Wave {wave} cleared. The next group is already moving.',
      lineBreachedCopy: 'You held through wave {wave}. Take a breath, then head back in.',
      missionScore: 'MISSION SCORE',
      nextWave: 'NEXT WAVE',
      redeploy: 'REDEPLOY',
      stayAlert: 'STAY ALERT · THREATS ADAPT EVERY WAVE',
      turnYourPhone: 'TURN YOUR PHONE',
      portraitMode: 'Best played in portrait mode',
      toastHoldTheRoad: 'HOLD THE ROAD',
      toastWaveInbound: 'WAVE {wave} INBOUND',
      toastReloading: 'RELOADING',
      toastPulseNeutralized: 'PULSE · {n} NEUTRALIZED',
      toastPulseClear: 'PULSE · AREA CLEAR',
      toastPositionHit: 'POSITION HIT',
      toastRoadSecured: 'ROAD SECURED',
      resultIntel: 'AI Director · accuracy {acc}% · threat {trend}',
      trendEscalate: 'escalating',
      trendEase: 'easing',
      trendSteady: 'steady',
      livesRemaining: '{n} lives remaining',
      advWave: 'Wave {wave} inbound — scan the road.',
      advBomber: 'Bomber closing in — neutralize it now!',
      advBreach: 'Hostile breaching the line!',
      advLowVitals: 'Vitals critical — keep moving.',
      advFlankerLeft: 'Flanker moving on the left — shift position.',
      advFlankerRight: 'Flanker moving on the right — cut it off.',
      advReloading: 'Reloading — break line of fire.',
      advPulseReady: 'Cluster detected — tactical pulse advised.',
      advGunnerAim: 'Gunner aiming at you — keep strafing.',
      advShield: 'Shield unit ahead — sustained fire required.',
      advClear: 'Sector stable. Hold your position.'
    },
    ar: {
      wave: 'الموجة',
      hostiles: 'الأهداف المعادية',
      score: 'النقاط',
      subTitle: 'ذكاء تكتيكي · العراق',
      secureTheRoad: 'تأمين الطريق',
      remaining: 'متبقٍ',
      vitals: 'العلامات الحيوية',
      move: 'التحرك',
      autoAim: 'التوجيه التلقائي',
      fire: 'إطلاق النار',
      operation: 'عملية · الصفرة',
      holdTheLine: 'الصمود على<br><em>الخط.</em>',
      introCopy: 'الطريق مكشوف. استمر في الحركة، وحافظ على موقعك، وأوقف كل عدو يحاول اقتحام الطريق.',
      threat: 'التهديد',
      status: 'الحالة',
      ready: 'جاهز',
      deploy: 'انطلق',
      controlsHint: 'تحرك بإبهام اليسار <span>·</span> اضغط اليمين لإطلاق النار',
      afterAction: 'بعد المهمة',
      threatLow: 'منخفض',
      threatModerate: 'متوسط',
      threatHigh: 'مرتفع',
      threatSevere: 'شديد',
      bestLabel: 'الأفضل',
      newBest: 'رقم قياسي',
      ammoLabel: 'الذخيرة',
      ammoReload: 'تعبئة',
      advisorTitle: 'المستشار الذكي',
      roadSecuredTitle: 'الطريق مؤمن<br><em>بنجاح.</em>',
      lineBreachedTitle: 'تم اختراق الخط<br><em>بالفشل.</em>',
      roadSecuredCopy: 'تم تطهير الموجة {wave}. المجموعة التالية في طريقها بالفعل.',
      lineBreachedCopy: 'صمدت خلال الموجة {wave}. خذ نفسًا، ثم عد إلى القتال.',
      missionScore: 'نقاط المهمة',
      nextWave: 'الموجة التالية',
      redeploy: 'إعادة المحاولة',
      stayAlert: 'ابق متيقظاً · تتغير التهديدات مع كل موجة',
      turnYourPhone: 'اقلب هاتفك',
      portraitMode: 'يُلعب بشكل أفضل بالوضع العمودي',
      toastHoldTheRoad: 'تمسك بالطريق',
      toastWaveInbound: 'الموجة {wave} قادمة',
      toastReloading: 'إعادة التعبئة',
      toastPulseNeutralized: 'نبضة · تم تحييد {n}',
      toastPulseClear: 'نبضة · المنطقة آمنة',
      toastPositionHit: 'تم إصابة موقعك',
      toastRoadSecured: 'الطريق آمن',
      resultIntel: 'المدير الذكي · الدقة {acc}% · التهديد {trend}',
      trendEscalate: 'يتصاعد',
      trendEase: 'يتراجع',
      trendSteady: 'مستقر',
      livesRemaining: 'المحاولات المتبقية: {n}',
      advWave: 'الموجة {wave} قادمة — راقب الطريق.',
      advBomber: 'مفخخ يقترب — حيّده فوراً!',
      advBreach: 'عدو يقتحم الخط!',
      advLowVitals: 'العلامات الحيوية حرجة — استمر بالحركة.',
      advFlankerLeft: 'متسلل يقترب من اليسار — غيّر موقعك.',
      advFlankerRight: 'متسلل يقترب من اليمين — اعترضه.',
      advReloading: 'إعادة تعبئة — ابتعد عن مرمى النار.',
      advPulseReady: 'رصد تجمع أعداء — يُنصح بالنبضة التكتيكية.',
      advGunnerAim: 'رامٍ يصوّب نحوك — استمر بالحركة الجانبية.',
      advShield: 'وحدة درع أمامك — تحتاج نيراناً متواصلة.',
      advClear: 'القطاع مستقر. حافظ على موقعك.'
    }
  };
  let currentLang = 'en';
  try { const saved = localStorage.getItem('lastlight.lang'); if (saved === 'en' || saved === 'ar') currentLang = saved; } catch (_) {}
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

  const player = { x: .5, y: .71, invuln: 0, recoil: 0, angle: -Math.PI / 2 };
  const enemies = [], bullets = [], ebullets = [], particles = [], pulses = [];
  const input = { x: 0, y: 0, fire: false, keys: Object.create(null), pointer: null };

  // ---------------------------------------------------------------------------
  // Enemy archetypes — each drives a different AI behaviour profile
  // ---------------------------------------------------------------------------
  const ENEMY = {
    rifle:   { hp: 1, speed: .105, score: 100, radius: .033, danger: .10, body: '#655449', bodyAlt: '#776052', armor: '#34342e', scarf: '#9d4c3e' },
    runner:  { hp: 1, speed: .150, score: 130, radius: .030, danger: .20, body: '#7d6142', bodyAlt: '#8d6f4c', armor: '#3a3026', scarf: '#e07a45' },
    gunner:  { hp: 2, speed: .086, score: 170, radius: .035, danger: .30, body: '#48543f', bodyAlt: '#58664d', armor: '#262e22', scarf: '#d06a4a' },
    shield:  { hp: 5, speed: .058, score: 260, radius: .042, danger: .12, body: '#3f4c55', bodyAlt: '#4c5b66', armor: '#22292e', scarf: '#9fd0e0' },
    flanker: { hp: 2, speed: .122, score: 180, radius: .031, danger: .26, body: '#574760', bodyAlt: '#685675', armor: '#2a2430', scarf: '#c99be0' },
    bomber:  { hp: 1, speed: .150, score: 190, radius: .034, danger: .34, body: '#703f35', bodyAlt: '#84493c', armor: '#2c1d19', scarf: '#ff9a5e' }
  };

  // ---------------------------------------------------------------------------
  // AI Director — profiles player performance and adapts each wave
  // ---------------------------------------------------------------------------
  const director = {
    skill: .5,
    trend: 'steady',
    plan: null,
    lastAcc: 0,
    enemyShotsFired: 0,
    history: [],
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
  function waveTotal(waveNo, skill) { return Math.max(8, Math.round(7 + (waveNo - 1) * 2.1 + skill * 2.2)); }
  function buildWavePlan(waveNo) {
    const skill = director.skill;
    const total = waveTotal(waveNo, skill);
    const shares = {
      runner: .12 + skill * .08,
      gunner: waveNo >= 2 ? .10 + skill * .08 : 0,
      flanker: waveNo >= 3 ? .08 + skill * .07 : 0,
      bomber: waveNo >= 3 ? .07 + skill * .06 : 0,
      shield: waveNo >= 4 ? .05 + skill * .04 : 0
    };
    let specialSum = Object.values(shares).reduce((a, b) => a + b, 0);
    const cap = .52;
    if (specialSum > cap) { const k = cap / specialSum; for (const key in shares) shares[key] *= k; }
    const counts = { rifle: 0, runner: 0, gunner: 0, flanker: 0, bomber: 0, shield: 0 };
    let assigned = 0;
    for (const [type, share] of Object.entries(shares)) {
      const n = share > 0 ? Math.max(1, Math.round(total * share)) : 0;
      counts[type] = n; assigned += n;
    }
    counts.rifle = Math.max(2, total - assigned);
    const queue = [];
    for (const [type, n] of Object.entries(counts)) for (let i = 0; i < n; i++) queue.push(type);
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
    for (let i = 0; i < 2 && i < queue.length; i++) {
      const idx = queue.indexOf('rifle', i);
      if (idx > i) { [queue[i], queue[idx]] = [queue[idx], queue[i]]; }
    }
    return { queue, total: queue.length, counts, threat: waveThreatLabel(waveNo, skill) };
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
    director.history.push({ wave, cleared, acc, lives, skill: director.skill });
  }

  // ---------------------------------------------------------------------------
  // AI Tactical Advisor — expert-system battlefield analysis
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
      if (e.type === 'flanker') { if (e.x < player.x) flankL = true; else flankR = true; }
      else if (e.type === 'bomber') { if (d < bomberDist) bomberDist = d; }
      else if (e.type === 'gunner') gunner = true;
      else if (e.type === 'shield') shield = true;
      if (e.y > .68) nearBreach++;
      if (d < minDim * .30) cluster++;
    }
    if (bomberDist < minDim * .24) return { key: 'bomber', urgent: true };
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
    const won = lastResultWon;
    $('result-title').innerHTML = won ? t('roadSecuredTitle') : t('lineBreachedTitle');
    $('result-copy').textContent = won ? t('roadSecuredCopy', { wave: pad2(wave) }) : t('lineBreachedCopy', { wave: pad2(wave) });
    $('continue-label').textContent = won ? t('nextWave') : t('redeploy');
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
    player.x = .5; player.y = .71; player.invuln = 0; player.recoil = 0;
    director.skill = .5; director.trend = 'steady'; director.lastAcc = 0; director.history.length = 0; director.enemyShotsFired = 0;
    director.plan = null;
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
    toast(wave === 1 ? t('toastHoldTheRoad') : t('toastWaveInbound', { wave: pad2(wave) }));
    advisorSay('wave', false, 2.8, { wave: pad2(wave) });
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
  function startGame() {
    resetRound();
    startWave();
  }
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
    const hpBonus = type === 'shield' && wave >= 7 ? 1 : 0;
    enemies.push({
      type, x: clamp(rand(bounds[0] + .045, bounds[1] - .045), .09, .91), y,
      hp: def.hp + hpBonus, maxHp: def.hp + hpBonus,
      speed: def.speed * (1 + Math.min(wave - 1, 8) * .018),
      phase: rand(0, Math.PI * 2), wobble: rand(0, 6),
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
      // Smart targeting: threat near the line + dangerous archetype, slight distance discount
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
    const a = Math.atan2(dy, dx) + rand(-.035, .035);
    bullets.push({ x: player.x, y: player.y - .018, vx: Math.cos(a) * 1.28 * h / w, vy: Math.sin(a) * 1.28, life: .85 });
    player.angle = Math.atan2(dy, dx); player.recoil = .1; ammo--; fireClock = .23;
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
    burst(e.x, e.y, '#de9169', 10);
    sound('kill');
    updateHud();
  }
  function fireEnemyShot(e) {
    e.flash = .16;
    director.enemyShotsFired++;
    const a = Math.atan2((player.y - e.y) * h, (player.x - e.x) * w);
    const speed = .5 + director.skill * .16;
    ebullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed * h / w, vy: Math.sin(a) * speed, life: 2.6 });
    sound('enemyShot');
  }

  // ---------------------------------------------------------------------------
  // Enemy AI — per-archetype movement & attack state machines
  // ---------------------------------------------------------------------------
  function updateEnemy(e, dt) {
    e.hit = Math.max(0, e.hit - dt);
    if (e.flash > 0) e.flash -= dt;
    e.phase += dt * 4;
    const minDim = Math.min(w, h) || 1;
    const dx = (player.x - e.x) * w, dy = (player.y - e.y) * h;
    const dist = Math.hypot(dx, dy) || 1;
    let bounds = roadBounds(e.y);

    if (e.type === 'runner') {
      // Fast zig-zag rusher
      e.y += e.speed * (1 + Math.sin(e.phase * .9) * .14) * dt;
      e.x += Math.sin(e.phase * 2.6) * .14 * dt;
    } else if (e.type === 'bomber') {
      // Tracks the player and detonates at close range
      e.y += e.speed * dt;
      const targetX = clamp(player.x + Math.sin(e.phase * 1.3) * .03, bounds[0] + .03, bounds[1] - .03);
      e.x += clamp(targetX - e.x, -dt * .16, dt * .16);
      if (dist < minDim * .09) return 'explode';
    } else if (e.type === 'gunner') {
      // Advances to firing line, then strafes and shoots
      if (e.y < .34) e.y += e.speed * dt;
      else { e.y += e.speed * .22 * dt; e.x += Math.cos(e.phase * .8 + e.wobble) * .075 * dt; }
      e.fireClock -= dt;
      if (e.fireClock <= 0 && e.y > .2) {
        fireEnemyShot(e);
        e.fireClock = Math.max(.78, 1.9 - wave * .06 - director.skill * .45);
      }
    } else if (e.type === 'flanker') {
      // Seeks a lateral bypass lane to slip past the player
      const targetX = clamp(player.x + e.lane * .26, bounds[0] + .03, bounds[1] - .03);
      e.x += clamp(targetX - e.x, -dt * .13, dt * .13);
      e.y += e.speed * dt;
    } else if (e.type === 'shield') {
      // Slow armoured advance, minor homing
      e.y += e.speed * dt;
      e.x += Math.sign(player.x - e.x) * dt * .018;
    } else {
      // Rifleman: steady advance, slow tracking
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
          burst(b.x, b.y, '#efc48d', 3);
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
        if (Math.hypot(dx, dy) < minDim * .03) {
          removed = true; burst(b.x, b.y, '#ff9a6a', 6); hurt();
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

      // AI Director spawn pacing
      if (spawnLeft > 0) {
        spawnClock -= dt;
        if (spawnClock <= 0) {
          spawnEnemy();
          spawnClock = Math.max(.42, .90 - wave * .04 - director.skill * .16) + rand(0, .2);
        }
      }

      // Firing and reload cycle
      if (input.fire && ammo > 0) { fireClock -= dt; if (fireClock <= 0) shoot(); }
      if (ammo === 0 && reloadClock > 0 && (reloadClock -= dt) <= 0) {
        ammo = MAX_AMMO; updateAmmoUi(); sound('reload');
        if (input.fire) shoot();
      }

      // Enemies
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const outcome = updateEnemy(e, dt);
        if (outcome) {
          enemies.splice(i, 1);
          if (outcome === 'breach') { burst(e.x, e.y, '#c86a4a', 9); sound('breach'); hurt(); }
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
  // Rendering
  // ---------------------------------------------------------------------------
  const debris = Array.from({ length: 26 }, (_, i) => ({
    y: .22 + ((i * 37) % 71) / 100, side: i % 2 ? -1 : 1,
    offset: .035 + ((i * 19) % 75) / 1000, size: 2 + ((i * 13) % 7), tone: i % 3
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  function polygon(points, fill, stroke, lineWidth = 1) {
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#303a34'); sky.addColorStop(.25, '#4a4b3d'); sky.addColorStop(.45, '#575344'); sky.addColorStop(1, '#242a24'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * .52, h * .27, 3, w * .52, h * .27, w * .62); glow.addColorStop(0, 'rgba(202,154,94,.2)'); glow.addColorStop(1, 'rgba(202,154,94,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h * .75);
    for (let side = 0; side < 2; side++) {
      const x = side ? w * .68 : 0, width = w * .32;
      ctx.fillStyle = side ? '#272d28' : '#2d332d'; ctx.fillRect(x, h * .15, width, h * .46);
      for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
        const wx = side ? w * (.71 + col * .083) : w * (.035 + col * .083);
        const wy = h * (.18 + row * .105); ctx.fillStyle = (row + col) % 3 ? 'rgba(186,151,98,.15)' : 'rgba(18,24,21,.46)';
        ctx.fillRect(wx, wy, Math.max(3, w * .036), h * .047);
      }
    }
    polygon([[w * .34, h * .145], [w * .66, h * .145], [w * 1.03, h * 1.03], [-w * .03, h * 1.03]], '#57564a');
    polygon([[w * .365, h * .16], [w * .635, h * .16], [w * .98, h], [w * .02, h]], 'rgba(78,79,68,.62)');
    ctx.save(); ctx.setLineDash([h * .026, h * .037]); ctx.lineWidth = Math.max(1, w * .004); ctx.strokeStyle = 'rgba(202,194,156,.14)'; ctx.beginPath(); ctx.moveTo(w * .5, h * .18); ctx.lineTo(w * .5, h); ctx.stroke(); ctx.restore();
    for (const stone of debris) {
      const yy = h * stone.y, bounds = roadBounds(stone.y);
      const xx = w * (stone.side < 0 ? Math.max(.03, bounds[0] - stone.offset) : Math.min(.97, bounds[1] + stone.offset));
      ctx.fillStyle = stone.tone ? 'rgba(16,21,18,.33)' : 'rgba(193,158,102,.2)';
      ctx.beginPath(); ctx.ellipse(xx, yy, stone.size, stone.size * .42, stone.side * .25, 0, Math.PI * 2); ctx.fill();
    }
    for (const side of [-1, 1]) {
      const x = w * (side < 0 ? .24 : .76), y = h * .47;
      ctx.fillStyle = 'rgba(10,14,12,.4)'; ctx.fillRect(x - w * .07, y + 7, w * .14, h * .018);
      ctx.fillStyle = '#706652'; ctx.fillRect(x - w * .067, y, w * .134, h * .017);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#d29255' : '#292d27'; ctx.fillRect(x - w * .06 + i * w * .024, y, w * .012, h * .017); }
    }
    const haze = ctx.createLinearGradient(0, h * .35, 0, h * .75); haze.addColorStop(0, 'rgba(203,176,126,0)'); haze.addColorStop(1, 'rgba(190,157,105,.08)'); ctx.fillStyle = haze; ctx.fillRect(0, h * .35, w, h * .4);
  }

  function drawPlayer() {
    const px = player.x * w, py = player.y * h, s = Math.min(w, h) / 430;
    const moving = Math.hypot(input.x, input.y) > .1;
    const bob = moving ? Math.sin(time * 10) * 1.2 : Math.sin(time * 3) * .35;
    if (player.invuln > 0 && Math.floor(time * 16) % 2 === 0) return;
    ctx.save(); ctx.translate(px, py + bob); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(8,11,9,.45)'; ctx.beginPath(); ctx.ellipse(0, 13, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#354236'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-7, 11); ctx.moveTo(4, 4); ctx.lineTo(7, 11); ctx.stroke();
    ctx.strokeStyle = '#20241f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-7, 11); ctx.lineTo(-9, 12); ctx.moveTo(7, 11); ctx.lineTo(9, 12); ctx.stroke();
    ctx.fillStyle = '#687451'; ctx.beginPath(); ctx.roundRect(-8, -7, 16, 15, 4); ctx.fill();
    ctx.fillStyle = '#7d8960'; ctx.beginPath(); ctx.ellipse(-8, -1, 4, 6, -.2, 0, Math.PI * 2); ctx.fill();
    // Iraqi flag patch
    ctx.fillStyle = '#d75642'; ctx.fillRect(-6.5, -3.6, 5, 1.3);
    ctx.fillStyle = '#f3e9d5'; ctx.fillRect(-6.5, -2.3, 5, 1.3);
    ctx.fillStyle = '#282a24'; ctx.fillRect(-6.5, -1, 5, 1.3);
    ctx.fillStyle = '#ba9873'; ctx.beginPath(); ctx.arc(0, -10, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#69764e'; ctx.beginPath(); ctx.ellipse(0, -12.2, 6.5, 3.5, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.rotate(player.angle + Math.PI / 2);
    ctx.strokeStyle = '#242923'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(2, -15 + player.recoil * 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(218,210,177,.38)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(2, -7); ctx.lineTo(2, -13); ctx.stroke();
    if (player.recoil > .05) {
      ctx.fillStyle = 'rgba(255,214,140,.9)';
      ctx.beginPath(); ctx.arc(2, -18 - player.recoil * 14, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(220,234,147,.2)'; ctx.beginPath(); ctx.arc(0, -1, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawEnemy(e) {
    const def = ENEMY[e.type];
    const px = e.x * w, py = e.y * h, s = Math.min(w, h) / 430;
    const bob = Math.sin(time * 6 + e.wobble) * 1.1;
    const flash = e.hit > 0;
    ctx.save(); ctx.translate(px, py + bob); ctx.scale(s, s);
    // ground shadow
    ctx.fillStyle = 'rgba(8,11,9,.45)'; ctx.beginPath(); ctx.ellipse(0, 13, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    if (e.type === 'runner') ctx.rotate(Math.sin(e.phase * 2.6) * .09);
    // legs and boots
    ctx.strokeStyle = '#322c25'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-7, 11); ctx.moveTo(4, 4); ctx.lineTo(7, 11); ctx.stroke();
    ctx.strokeStyle = '#1c1f1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-7, 11); ctx.lineTo(-9, 12); ctx.moveTo(7, 11); ctx.lineTo(9, 12); ctx.stroke();
    // torso and arm
    ctx.fillStyle = flash ? '#f0e2c0' : def.body; ctx.beginPath(); ctx.roundRect(-8, -7, 16, 15, 4); ctx.fill();
    ctx.fillStyle = flash ? '#f0e2c0' : def.bodyAlt; ctx.beginPath(); ctx.ellipse(-8, -1, 4, 6, -.2, 0, Math.PI * 2); ctx.fill();
    // scarf / collar accent
    ctx.fillStyle = def.scarf; ctx.beginPath(); ctx.roundRect(-6, -7.4, 12, 3, 1.5); ctx.fill();
    // head and helmet
    ctx.fillStyle = flash ? '#fbf0d2' : '#ba9873'; ctx.beginPath(); ctx.arc(0, -10, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.armor; ctx.beginPath(); ctx.ellipse(0, -12.2, 6.5, 3.5, 0, Math.PI, Math.PI * 2); ctx.fill();
    // archetype details
    if (e.type === 'gunner') {
      ctx.fillStyle = '#e36a4f'; ctx.fillRect(-4.6, -11.4, 9.2, 2.2);
    } else if (e.type === 'runner') {
      ctx.fillStyle = '#e58b4c'; ctx.fillRect(-5.6, -14.4, 11.2, 2);
    } else if (e.type === 'flanker') {
      ctx.fillStyle = def.armor;
      ctx.beginPath(); ctx.moveTo(-6.5, -11); ctx.lineTo(0, -19); ctx.lineTo(6.5, -11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c99be0'; ctx.fillRect(-5, -10.4, 10, 1.8);
    } else if (e.type === 'bomber') {
      const pulse = .55 + Math.sin(time * 12 + e.wobble) * .45;
      ctx.fillStyle = `rgba(255,120,80,${.45 + pulse * .5})`;
      ctx.beginPath(); ctx.arc(0, -1.5, 4.2 + pulse * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd9b8'; ctx.beginPath(); ctx.arc(0, -1.5, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'shield') {
      ctx.fillStyle = flash ? '#f0e2c0' : '#7f93a0';
      ctx.beginPath(); ctx.roundRect(-12, 3, 24, 9, 3); ctx.fill();
      ctx.fillStyle = 'rgba(20,28,32,.45)';
      ctx.fillRect(-9, 5.5, 3, 4); ctx.fillRect(-1.5, 5.5, 3, 4); ctx.fillRect(6, 5.5, 3, 4);
    }
    // weapon
    ctx.strokeStyle = '#242923'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(2, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(218,210,177,.4)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(2, 3); ctx.lineTo(2, 9); ctx.stroke();
    if (e.type === 'gunner' && e.flash > 0) {
      ctx.fillStyle = '#ffd08a';
      ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(-2.5, 19); ctx.lineTo(2, 17); ctx.lineTo(6.5, 19); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    // pips for multi-hit units (screen space, crisp)
    if (e.maxHp > 1) {
      const bw = 18, bx = px - bw / 2, by = py - 27 * s;
      ctx.fillStyle = 'rgba(13,17,14,.7)'; ctx.fillRect(bx, by, bw, 3);
      ctx.fillStyle = '#e9a06f'; ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 3);
    }
  }

  function drawAimLines() {
    for (const e of enemies) {
      if (e.type !== 'gunner' || e.fireClock > .55 || e.y < .2) continue;
      const k = 1 - Math.max(0, e.fireClock) / .55;
      ctx.save();
      ctx.strokeStyle = `rgba(240,110,80,${.08 + k * .34})`;
      ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(e.x * w, e.y * h); ctx.lineTo(player.x * w, player.y * h); ctx.stroke();
      ctx.restore();
    }
  }
  function drawTracer(b, color, glow) {
    ctx.save(); ctx.translate(b.x * w, b.y * h); ctx.rotate(Math.atan2(b.vy * h, b.vx * w));
    ctx.fillStyle = color; ctx.shadowColor = glow; ctx.shadowBlur = 8;
    ctx.fillRect(-6, -1, 12, 2); ctx.restore();
  }
  function drawReticle(target) {
    const px = target.x * w, py = target.y * h + Math.sin(time * 6 + target.wobble) * 1.1;
    const r = 15 + Math.sin(time * 8) * 1.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(220,236,150,.62)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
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
  function draw() {
    ctx.fillStyle = '#131914'; ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (shake > .2) ctx.translate(rand(-shake, shake) * .5, rand(-shake, shake) * .5);
    drawBackground();
    // drifting sparks
    for (let i = 0; i < 8; i++) {
      const x = (i * 83 + Math.sin(time * .3 + i) * 10) % w, y = h * (.2 + (i * 31 % 52) / 100);
      ctx.fillStyle = `rgba(237,177,104,${.13 + .08 * Math.sin(time + i)})`; ctx.fillRect(x, y, 2, 2);
    }
    drawAimLines();
    for (const e of enemies) drawEnemy(e);
    for (const b of ebullets) drawTracer(b, '#ffb08a', '#ff7040');
    for (const b of bullets) drawTracer(b, '#f4d39a', '#f5bb70');
    for (const p of pulses) {
      ctx.strokeStyle = `rgba(218,236,148,${Math.max(0, p.life / .56)})`;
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
    drawPlayer();
    if (target && mode === 'playing') drawReticle(target);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Audio — synthesized cues, silently skipped when unavailable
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
        osc.type = 'sine'; osc.frequency.setValueAtTime(190, now); osc.frequency.exponentialRampToValueAtTime(680, now + .2);
        gain.gain.setValueAtTime(.08, now); gain.gain.exponentialRampToValueAtTime(.001, now + .3); osc.start(now); osc.stop(now + .31);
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

  // QA hook for automated verification (read-only state + wave jump)
  window.LastLightDebug = {
    state: () => ({
      mode, wave, score, lives, ammo, pulseAmmo, bestScore,
      enemyCount: enemies.length, enemyTypes: enemies.map(e => e.type),
      ebullets: ebullets.length, bullets: bullets.length,
      advisorKey: advisor.key, advisorShown: advisorEl.classList.contains('show'),
      advisorText: advisorTextEl.textContent,
      skill: Number(director.skill.toFixed(2)), trend: director.trend,
      threat: director.plan ? director.plan.threat : waveThreatLabel(wave, director.skill),
      plan: director.plan ? director.plan.counts : null,
      history: director.history.length,
      enemyShots: director.enemyShotsFired,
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
