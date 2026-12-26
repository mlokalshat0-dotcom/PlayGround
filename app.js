(() => {
  'use strict';
  const canvas = document.getElementById('world');
  const ctx = canvas.getContext('2d', { alpha: false });
  const $ = (id) => document.getElementById(id);
  const startCard = $('start-card'), resultCard = $('result-card');
  const stickZone = $('stick-zone'), stickKnob = $('stick-knob');
  const fireButton = $('fire-button'), pulseButton = $('pulse-button');
  const hearts = [...document.querySelectorAll('.heart')];
  let w = 0, h = 0, dpr = 1, last = 0, time = 0;
  let mode = 'ready', wave = 1, score = 0, lives = 3, ammo = 12, pulseAmmo = 2;
  let spawnLeft = 8, spawnClock = 0, fireClock = 0, reloadClock = 0, toastClock = 0, wavePause = 0;
  let player = { x: .5, y: .71, invuln: 0, recoil: 0, angle: -Math.PI / 2 };
  const enemies = [], bullets = [], particles = [], pulses = [];
  const input = { x: 0, y: 0, fire: false, keys: Object.create(null), pointer: null };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const LANG = {
    en: {
      wave: 'WAVE',
      hostiles: 'HOSTILES',
      score: 'SCORE',
      subTitle: 'FIELD DEFENSE · IRAQ',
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
      rising: 'RISING',
      support: 'SUPPORT',
      none: 'NONE',
      status: 'STATUS',
      ready: 'READY',
      deploy: 'DEPLOY',
      controlsHint: 'MOVE WITH LEFT THUMB <span>·</span> HOLD RIGHT TO FIRE',
      afterAction: 'AFTER ACTION',
      roadSecuredTitle: 'ROAD<br><em>SECURED.</em>',
      lineBreachedTitle: 'LINE<br><em>BREACHED.</em>',
      roadSecuredCopy: 'Wave {wave} clear. The next group is already moving.',
      lineBreachedCopy: 'You held through wave {wave}. Take a breath, then head back in.',
      missionScore: 'MISSION SCORE',
      nextWave: 'NEXT WAVE',
      redeploy: 'REDEPLOY',
      stayAlert: 'STAY ALERT · THREATS INCREASE EACH WAVE',
      turnYourPhone: 'TURN YOUR PHONE',
      portraitMode: 'Best played in portrait mode',
      toastHoldTheRoad: 'HOLD THE ROAD',
      toastWaveInbound: 'WAVE {wave} INBOUND',
      toastReloading: 'RELOADING',
      toastPulseNeutralized: 'PULSE · {n} NEUTRALIZED',
      toastPulseClear: 'PULSE · AREA CLEAR',
      toastPositionHit: 'POSITION HIT',
      toastRoadSecured: 'ROAD SECURED'
    },
    ar: {
      wave: 'الموجة',
      hostiles: 'الأهداف المعادية',
      score: 'النقاط',
      subTitle: 'دفاع ميداني · العراق',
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
      rising: 'متصاعد',
      support: 'الدعم',
      none: 'لا شيء',
      status: 'الحالة',
      ready: 'جاهز',
      deploy: 'انشر',
      controlsHint: 'تحرك بإبهام اليسار <span>·</span> اضغط اليمين لإطلاق النار',
      afterAction: 'بعد الإجراء',
      roadSecuredTitle: 'الطريق مؤمن<br><em>بنجاح.</em>',
      lineBreachedTitle: 'تم اختراق الخط<br><em>بالفشل.</em>',
      roadSecuredCopy: 'تم تطهير الموجة {wave}. المجموعة التالية في طريقها بالفعل.',
      lineBreachedCopy: 'صمدت خلال الموجة {wave}. خذ نفسًا، ثم عد إلى القتال.',
      missionScore: 'نقاط المهمة',
      nextWave: 'الموجة التالية',
      redeploy: 'إعادة النشر',
      stayAlert: 'ابق متيقظاً · تزداد التهديدات مع كل موجة',
      turnYourPhone: 'قلب هاتفك',
      portraitMode: 'يُلعب بشكل أفضل في وضع الرأسية',
      toastHoldTheRoad: 'تمسك بالطريق',
      toastWaveInbound: 'موجة {wave} قادمة',
      toastReloading: 'إعادة التحميل',
      toastPulseNeutralized: 'نبضة · تم تحييد {n}',
      toastPulseClear: 'نبضة · المنطقة آمنة',
      toastPositionHit: 'تم إصابة الموقع',
      toastRoadSecured: 'الطريق مؤمن'
    }
  };
  let currentLang = 'en';
  function t(key, params) {
    let str = (LANG[currentLang] && LANG[currentLang][key]) || (LANG.en[key]) || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => { str = str.replace(new RegExp('{' + k + '}', 'g'), String(v)); });
    }
    return str;
  }
  function applyLang() {
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    [...document.querySelectorAll('[data-i18n]')].forEach(el => {
      const key = el.getAttribute('data-i18n');
      const useHtml = el.getAttribute('data-i18n-html') === 'true';
      if (useHtml) el.innerHTML = t(key);
      else el.textContent = t(key);
    });
    $('wave').textContent = String(wave).padStart(2, '0');
    $('hostiles').textContent = String(Math.max(0, spawnLeft + enemies.length)).padStart(2, '0');
    $('mission-count').textContent = String(Math.max(0, spawnLeft + enemies.length)).padStart(2, '0');
    $('score').textContent = String(score).padStart(4, '0');
    $('pulse-count').textContent = String(pulseAmmo).padStart(2, '0');
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  const roadBounds = (y) => { const spread = .18 + clamp(y, 0, 1) * .37; return [.5 - spread, .5 + spread]; };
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
  window.addEventListener('resize', resize, { passive: true }); resize();

  function startWave() {
    mode = 'playing'; wavePause = 0; spawnLeft = 8 + (wave - 1) * 3;
    spawnClock = .4; ammo = 12; pulseAmmo = Math.min(2 + Math.floor((wave - 1) / 2), 4);
    $('pulse-count').textContent = String(pulseAmmo).padStart(2, '0');
    pulseButton.classList.remove('empty');
    startCard.classList.add('hidden'); resultCard.classList.add('hidden');
    $('wave').textContent = String(wave).padStart(2, '0'); updateHud();
    toast(wave === 1 ? t('toastHoldTheRoad') : t('toastWaveInbound', { wave: String(wave).padStart(2, '0') }));
  }
  function showResult(won) {
    mode = won ? 'clear' : 'over'; input.fire = false; fireButton.classList.remove('pressed');
    $('result-title').innerHTML = won ? t('roadSecuredTitle') : t('lineBreachedTitle');
    $('result-copy').textContent = won ? t('roadSecuredCopy', { wave: String(wave).padStart(2, '0') }) : t('lineBreachedCopy', { wave: String(wave).padStart(2, '0') });
    $('final-score').textContent = String(score).padStart(4, '0');
    $('continue-label').textContent = won ? t('nextWave') : t('redeploy');
    resultCard.classList.remove('hidden');
  }
  function updateHud() {
    const remaining = Math.max(0, spawnLeft + enemies.length);
    $('hostiles').textContent = String(remaining).padStart(2, '0');
    $('mission-count').textContent = String(remaining).padStart(2, '0');
    $('score').textContent = String(score).padStart(4, '0');
    hearts.forEach((heart, i) => heart.classList.toggle('lost', i >= lives));
    $('health-row').setAttribute('aria-label', `${lives} lives remaining`);
  }
  function toast(text) {
    const el = $('toast'); el.textContent = text; el.classList.add('show'); toastClock = 1.1;
  }
  function spawnEnemy() {
    if (spawnLeft <= 0) return;
    const y = rand(.11, .28), bounds = roadBounds(y);
    const tough = wave > 1 && Math.random() < Math.min(.12 + wave * .035, .42);
    enemies.push({ x: rand(bounds[0] + .025, bounds[1] - .025), y, hp: tough ? 2 : 1, tough,
      speed: rand(.095, .14) + Math.min(wave * .006, .055), phase: rand(0, Math.PI * 2), hit: 0, wobble: rand(0, 8) });
    spawnLeft--; updateHud();
  }
  function closestEnemy() {
    let target = null, best = Infinity;
    for (const e of enemies) {
      const dx = (e.x - player.x) * w, dy = (e.y - player.y) * h;
      const dist = Math.hypot(dx, dy);
      if (dist < best) { best = dist; target = e; }
    }
    return target;
  }
  function shoot() {
    if (!enemies.length || ammo <= 0) return;
    const target = closestEnemy(); if (!target) return;
    const sx = player.x * w, sy = player.y * h, tx = target.x * w, ty = target.y * h;
    const dx = tx - sx, dy = ty - sy, length = Math.hypot(dx, dy) || 1;
    const spread = rand(-.035, .035);
    const a = Math.atan2(dy, dx) + spread;
    bullets.push({ x: player.x, y: player.y - .018, vx: Math.cos(a) * 1.28 * h / w, vy: Math.sin(a) * 1.28, life: .85 });
    player.angle = Math.atan2(dy, dx); player.recoil = .1; ammo--; fireClock = .23;
    sound('shot');
    if (ammo === 0) { reloadClock = .82; toast(t('toastReloading')); }
  }
  function usePulse() {
    if (mode !== 'playing' || pulseAmmo <= 0) return;
    pulseAmmo--; $('pulse-count').textContent = String(pulseAmmo).padStart(2, '0');
    pulseButton.classList.toggle('empty', pulseAmmo === 0);
    pulses.push({ x: player.x, y: player.y - .02, r: 0, life: .56, max: Math.min(w * .63, h * .43) });
    const range = Math.min(w * .6, h * .42);
    let cleared = 0;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.hypot((e.x - player.x) * w, (e.y - player.y) * h) < range) {
        burst(e.x, e.y, '#dce993', 12); enemies.splice(i, 1); score += 100; cleared++;
      }
    }
    toast(cleared ? t('toastPulseNeutralized', { n: cleared }) : t('toastPulseClear'));
    sound('pulse'); updateHud();
  }

  function hurt() {
    lives--; player.invuln = 1.1; updateHud(); sound('hurt');
    if (lives <= 0) { showResult(false); return; }
    toast(t('toastPositionHit'));
  }
  function burst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), speed = rand(.07, .32);
      particles.push({ x, y, vx: Math.cos(a) * speed / w, vy: Math.sin(a) * speed / h, life: rand(.2, .48), max: .48, color, size: rand(1.5, 3.8) });
    }
  }
  function update(dt) {
    time += dt;
    if (toastClock > 0 && (toastClock -= dt) <= 0) $('toast').classList.remove('show');
    player.invuln = Math.max(0, player.invuln - dt); player.recoil = Math.max(0, player.recoil - dt);
    if (mode === 'playing') {
      const kx = (input.keys.ArrowRight || input.keys.d ? 1 : 0) - (input.keys.ArrowLeft || input.keys.a ? 1 : 0);
      const ky = (input.keys.ArrowDown || input.keys.s ? 1 : 0) - (input.keys.ArrowUp || input.keys.w ? 1 : 0);
      const mx = clamp(input.x + kx, -1, 1), my = clamp(input.y + ky, -1, 1), mag = Math.hypot(mx, my) || 1;
      const speed = .48 * dt;
      player.x += mx / mag * speed; player.y += my / mag * speed * .75;
      const bounds = roadBounds(player.y);
      player.x = clamp(player.x, Math.max(.07, bounds[0] + .035), Math.min(.93, bounds[1] - .035));
      player.y = clamp(player.y, .38, .79);
      if (spawnLeft > 0) { spawnClock -= dt; if (spawnClock <= 0) { spawnEnemy(); spawnClock = Math.max(.48, .92 - wave * .035) + rand(0, .22); } }
      if (input.fire && ammo > 0) { fireClock -= dt; if (fireClock <= 0) shoot(); }
      if (ammo === 0 && reloadClock > 0 && (reloadClock -= dt) <= 0) { ammo = 12; if (input.fire) shoot(); }
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i]; e.phase += dt * 4; e.hit = Math.max(0, e.hit - dt);
        const dx = player.x - e.x;
        e.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * .055);
        e.x += Math.sin(e.phase) * .007 * dt;
        e.y += e.speed * dt;
        if (e.y > .84) { enemies.splice(i, 1); hurt(); if (mode !== 'playing') break; }
      }
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        let removed = b.life <= 0 || b.x < 0 || b.x > 1 || b.y < 0;
        for (let j = enemies.length - 1; !removed && j >= 0; j--) {
          const e = enemies[j], dx = (b.x - e.x) * w, dy = (b.y - e.y) * h;
          if (Math.hypot(dx, dy) < Math.min(w, h) * (e.tough ? .037 : .032)) {
            e.hp--; e.hit = .12; removed = true; burst(b.x, b.y, '#efc48d', 3); sound('impact');
            if (e.hp <= 0) { burst(e.x, e.y, '#de9169', 9); enemies.splice(j, 1); score += e.tough ? 180 : 100; updateHud(); }
          }
        }
        if (removed) bullets.splice(i, 1);
      }
      if (spawnLeft === 0 && enemies.length === 0) { mode = 'between'; wavePause = 1.05; toast(t('toastRoadSecured')); }
    } else if (mode === 'between') {
      wavePause -= dt; if (wavePause <= 0) showResult(true);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .12 * dt / h; p.life -= dt; if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = pulses.length - 1; i >= 0; i--) { const p = pulses[i]; p.life -= dt; p.r = p.max * (1 - p.life / .56); if (p.life <= 0) pulses.splice(i, 1); }
  }

  function polygon(points, fill, stroke, lineWidth = 1) {
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#303a34'); sky.addColorStop(.25, '#4a4b3d'); sky.addColorStop(.45, '#575344'); sky.addColorStop(1, '#242a24'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * .52, h * .27, 3, w * .52, h * .27, w * .62); glow.addColorStop(0, 'rgba(202,154,94,.2)'); glow.addColorStop(1, 'rgba(202,154,94,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h * .75);
    // Distant block silhouettes
    for (let side = 0; side < 2; side++) {
      const x = side ? w * .68 : 0, width = w * .32;
      ctx.fillStyle = side ? '#272d28' : '#2d332d'; ctx.fillRect(x, h * .15, width, h * .46);
      for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
        const wx = side ? w * (.71 + col * .083) : w * (.035 + col * .083);
        const wy = h * (.18 + row * .105); ctx.fillStyle = (row + col) % 3 ? 'rgba(186,151,98,.15)' : 'rgba(18,24,21,.46)';
        ctx.fillRect(wx, wy, Math.max(3, w * .036), h * .047);
      }
    }
    // Narrowing asphalt road
    polygon([[w * .34, h * .145], [w * .66, h * .145], [w * 1.03, h * 1.03], [-w * .03, h * 1.03]], '#57564a');
    polygon([[w * .365, h * .16], [w * .635, h * .16], [w * .98, h], [w * .02, h]], 'rgba(78,79,68,.62)');
    // Broken center markings
    ctx.save(); ctx.setLineDash([h * .026, h * .037]); ctx.lineWidth = Math.max(1, w * .004); ctx.strokeStyle = 'rgba(202,194,156,.14)'; ctx.beginPath(); ctx.moveTo(w * .5, h * .18); ctx.lineTo(w * .5, h); ctx.stroke(); ctx.restore();
    // Rubble and road scars, fixed in screen space for a textured painted feel
    for (const stone of debris) {
      const yy = h * stone.y, bounds = roadBounds(stone.y);
      const xx = w * (stone.side < 0 ? Math.max(.03, bounds[0] - stone.offset) : Math.min(.97, bounds[1] + stone.offset));
      ctx.fillStyle = stone.tone ? 'rgba(16,21,18,.33)' : 'rgba(193,158,102,.2)';
      ctx.beginPath(); ctx.ellipse(xx, yy, stone.size, stone.size * .42, stone.side * .25, 0, Math.PI * 2); ctx.fill();
    }
    // Barriers and burning debris at the shoulders
    for (const side of [-1, 1]) {
      const x = w * (side < 0 ? .24 : .76), y = h * .47;
      ctx.fillStyle = 'rgba(10,14,12,.4)'; ctx.fillRect(x - w * .07, y + 7, w * .14, h * .018);
      ctx.fillStyle = '#706652'; ctx.fillRect(x - w * .067, y, w * .134, h * .017);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#d29255' : '#292d27'; ctx.fillRect(x - w * .06 + i * w * .024, y, w * .012, h * .017); }
    }
    // Foreground haze
    const haze = ctx.createLinearGradient(0, h * .35, 0, h * .75); haze.addColorStop(0, 'rgba(203,176,126,0)'); haze.addColorStop(1, 'rgba(190,157,105,.08)'); ctx.fillStyle = haze; ctx.fillRect(0, h * .35, w, h * .4);
  }

  function drawSoldier(x, y, scale, isPlayer, angle = -Math.PI / 2, hit = false) {
    const px = x * w, py = y * h, s = scale, bob = isPlayer ? Math.sin(time * 10) * (Math.hypot(input.x, input.y) > .1 ? 1.2 : .35) : Math.sin(time * 6 + x * 12) * 1.1;
    ctx.save(); ctx.translate(px, py + bob); ctx.scale(s, s);
    // Ground shadow
    ctx.fillStyle = 'rgba(8,11,9,.45)'; ctx.beginPath(); ctx.ellipse(0, 13, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Legs, boots
    ctx.strokeStyle = isPlayer ? '#354236' : '#41382f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-7, 11); ctx.moveTo(4, 4); ctx.lineTo(7, 11); ctx.stroke();
    ctx.strokeStyle = '#20241f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-7, 11); ctx.lineTo(-9, 12); ctx.moveTo(7, 11); ctx.lineTo(9, 12); ctx.stroke();
    // Torso and arm
    ctx.fillStyle = hit ? '#e4d4aa' : (isPlayer ? '#687451' : '#655449'); ctx.beginPath(); ctx.roundRect(-8, -7, 16, 15, 4); ctx.fill();
    ctx.fillStyle = isPlayer ? '#7d8960' : '#776052'; ctx.beginPath(); ctx.ellipse(-8, -1, 4, 6, -.2, 0, Math.PI * 2); ctx.fill();
    // Iraqi flag patch (red, white, black)
    if (isPlayer) { ctx.fillStyle = '#d75642'; ctx.fillRect(-6.5, -3.6, 5, 1.3); ctx.fillStyle = '#f3e9d5'; ctx.fillRect(-6.5, -2.3, 5, 1.3); ctx.fillStyle = '#282a24'; ctx.fillRect(-6.5, -1, 5, 1.3); }
    // Head / helmet and scarf
    ctx.fillStyle = '#ba9873'; ctx.beginPath(); ctx.arc(0, -10, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isPlayer ? '#69764e' : '#34342e'; ctx.beginPath(); ctx.ellipse(0, -12.2, 6.5, 3.5, 0, Math.PI, Math.PI * 2); ctx.fill();
    if (!isPlayer) { ctx.fillStyle = '#9d4c3e'; ctx.fillRect(-4.4, -7, 8.8, 2.5); }
    // Rifle points toward the assisted target
    ctx.rotate(angle + Math.PI / 2); ctx.strokeStyle = '#242923'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(2, -15 + (isPlayer ? player.recoil * 22 : 0)); ctx.stroke();
    ctx.strokeStyle = 'rgba(218,210,177,.38)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, -7); ctx.lineTo(2, -13); ctx.stroke();
    if (isPlayer) { ctx.fillStyle = 'rgba(220,234,147,.24)'; ctx.beginPath(); ctx.arc(0, -1, 15, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, w, h); drawBackground();
    // Tiny drifting sparks in the warm haze
    for (let i = 0; i < 8; i++) { const x = (i * 83 + Math.sin(time * .3 + i) * 10) % w, y = h * (.2 + (i * 31 % 52) / 100); ctx.fillStyle = `rgba(237,177,104,${.13 + .08 * Math.sin(time + i)})`; ctx.fillRect(x, y, 2, 2); }
    // Enemies and their small health pips
    for (const e of enemies) {
      drawSoldier(e.x, e.y, Math.min(w, h) / 430, false, Math.atan2(player.y - e.y, player.x - e.x), e.hit > 0);
      if (e.tough && e.hp > 0) { ctx.fillStyle = 'rgba(13,17,14,.65)'; ctx.fillRect(e.x * w - 8, e.y * h - 22, 16, 2); ctx.fillStyle = '#dfa170'; ctx.fillRect(e.x * w - 8, e.y * h - 22, e.hp * 8, 2); }
    }
    // Projectiles
    for (const b of bullets) { ctx.save(); ctx.translate(b.x * w, b.y * h); ctx.rotate(Math.atan2(b.vy * h, b.vx * w)); ctx.fillStyle = '#f4d39a'; ctx.shadowColor = '#f5bb70'; ctx.shadowBlur = 8; ctx.fillRect(-6, -1, 12, 2); ctx.restore(); }
    // Pulse rings
    for (const p of pulses) { ctx.strokeStyle = `rgba(218,236,148,${Math.max(0, p.life / .56)})`; ctx.lineWidth = 2 + p.life * 4; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.stroke(); }
    // Impact fragments
    for (const p of particles) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color; ctx.fillRect(p.x * w, p.y * h, p.size, p.size); } ctx.globalAlpha = 1;
    const target = closestEnemy(); if (target && mode === 'playing') player.angle = Math.atan2((target.y - player.y) * h, (target.x - player.x) * w);
    if (player.invuln <= 0 || Math.floor(time * 15) % 2 === 0) drawSoldier(player.x, player.y, Math.min(w, h) / 430, true, player.angle);
  }
  let audio;
  function sound(kind) {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const osc = audio.createOscillator(), gain = audio.createGain(); osc.connect(gain); gain.connect(audio.destination);
      const now = audio.currentTime;
      if (kind === 'shot') { osc.type = 'triangle'; osc.frequency.setValueAtTime(210, now); osc.frequency.exponentialRampToValueAtTime(75, now + .075); gain.gain.setValueAtTime(.055, now); gain.gain.exponentialRampToValueAtTime(.001, now + .08); osc.start(now); osc.stop(now + .085); }
      else if (kind === 'pulse') { osc.type = 'sine'; osc.frequency.setValueAtTime(190, now); osc.frequency.exponentialRampToValueAtTime(680, now + .2); gain.gain.setValueAtTime(.08, now); gain.gain.exponentialRampToValueAtTime(.001, now + .3); osc.start(now); osc.stop(now + .31); }
      else { osc.type = 'square'; osc.frequency.setValueAtTime(110, now); osc.frequency.exponentialRampToValueAtTime(55, now + .1); gain.gain.setValueAtTime(.035, now); gain.gain.exponentialRampToValueAtTime(.001, now + .12); osc.start(now); osc.stop(now + .13); }
    } catch (_) { /* Audio is optional; the game remains fully playable when muted. */ }
  }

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
  $('start-button').addEventListener('click', () => { score = 0; wave = 1; lives = 3; enemies.length = bullets.length = particles.length = 0; player.x = .5; player.y = .71; startWave(); });
  $('continue-button').addEventListener('click', () => { if (mode === 'over') { score = 0; wave = 1; lives = 3; enemies.length = bullets.length = particles.length = 0; player.x = .5; player.y = .71; } else wave++; startWave(); });
  window.addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault(); input.keys[e.key] = true; if (e.key === ' ') { input.fire = true; if (mode === 'playing') shoot(); } if (e.key.toLowerCase() === 'q') usePulse(); if (e.key === 'Enter' && mode === 'ready') $('start-button').click(); });
  window.addEventListener('keyup', (e) => { input.keys[e.key] = false; if (e.key === ' ') input.fire = false; });
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  applyLang();
  $('lang-toggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    applyLang();
  });

  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .04); last = now;
    update(dt); draw(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
