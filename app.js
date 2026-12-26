(() => {
  'use strict';

  // ===========================================================================
  // DOM
  // ===========================================================================
  const $ = (id) => document.getElementById(id);
  const canvas = $('world');
  const THREE = window.THREE;
  const startCard = $('start-card'), resultCard = $('result-card'), endingCard = $('ending-card');
  const settingsPanel = $('settings-panel');
  const stickZone = $('stick-zone'), stickKnob = $('stick-knob');
  const fireButton = $('fire-button'), pulseButton = $('pulse-button');
  const heartsEl = $('hearts'), advisorEl = $('advisor'), advisorTextEl = $('advisor-text');
  const damageFlashEl = $('damage-flash'), langToggle = $('lang-toggle');
  const toastEl = $('toast');

  // ===========================================================================
  // Campaign / named characters / real-world setting (Iraq — Operation Al-Fajr)
  // ===========================================================================
  const CAMPAIGN_WAVES = 8;

  const SQUAD = [
    { id: 'falcon', key: 'hawk',   callsignKey: 'squadFalcon', initials: 'AS', nameKey: 'operatorName', portrait: 'falcon' },
    { id: 'radio',  key: 'radio',  callsignKey: 'squadRadio',  initials: 'OA', nameKey: 'radioName',    portrait: 'radio' },
    { id: 'hammer', key: 'hammer', callsignKey: 'squadHammer', initials: 'HK', nameKey: 'hammerName',   portrait: 'hammer' },
    { id: 'ghost',  key: 'ghost',  callsignKey: 'squadGhost',  initials: 'ZR', nameKey: 'ghostName',    portrait: 'ghost' }
  ];
  const COMMANDERS = [
    { id: 'rashid',     en: 'WARLORD MARWAN AL-RASHID',        ar: 'زعيم الميليشيا مروان الرشيد',   groupEn: 'CRIMSON COLUMN · RASHID',     groupAr: 'العمود القرمزي · الرشيد',     signature: 'rifleman' },
    { id: 'dulaimi',    en: 'COMMANDER SAMIR AL-DULAIMI',      ar: 'القائد سمير الدليمي',             groupEn: 'CRIMSON COLUMN · DULAIMI',    groupAr: 'العمود القرمزي · الدليمي',    signature: 'runner' },
    { id: 'obeidi',     en: 'CAPTAIN FAISAL AL-OBEIDI',        ar: 'النقيب فيصل العبيدي',             groupEn: 'CRIMSON COLUMN · OBEIDI',     groupAr: 'العمود القرمزي · العبيدي',    signature: 'flanker' },
    { id: 'shammari',   en: 'COMMANDER NABIL AL-SHAMMARI',     ar: 'القائد نبيل الشمري',              groupEn: 'CRIMSON COLUMN · SHAMMARI',   groupAr: 'العمود القرمزي · الشمري',     signature: 'gunner' },
    { id: 'bayati',     en: 'CAPTAIN TARIQ AL-BAYATI',         ar: 'النقيب طارق البياتي',             groupEn: 'CRIMSON COLUMN · BAYATI',     groupAr: 'العمود القرمزي · البياتي',    signature: 'bomber' },
    { id: 'janabi',     en: 'COMMANDER HAMZA AL-JANABI',       ar: 'القائد حمزة الجنابي',             groupEn: 'CRIMSON COLUMN · JANABI',     groupAr: 'العمود القرمزي · الجنابي',    signature: 'heavy' },
    { id: 'mashhadani', en: 'CAPTAIN ZAID AL-MASHHADANI',      ar: 'النقيب زيد المشهداني',            groupEn: 'CRIMSON COLUMN · MASHHADANI', groupAr: 'العمود القرمزي · المشهداني',  signature: 'gunner' },
    { id: 'tikriti',    en: 'COLONEL SULTAN AL-TIKRITI',       ar: 'العقيد سلطان التكريتي',           groupEn: 'CRIMSON COLUMN · FINAL ASSAULT', groupAr: 'العمود القرمزي · الهجوم الأخير', signature: 'heavy' }
  ];

  // ===========================================================================
  // Advanced weapons (selectable in Settings)
  // ===========================================================================
  const WEAPONS = {
    m4:     { id: 'm4',     short: 'M4A1',   ammo: 14, damage: 1, cd: .19,  reload: 1.0, speed: 48, spread: .014, pierce: 0, blast: 0,   muzzle: 1.55, color: 0xffe3a2, kick: .08,
              stats: { dmg: 2, rate: 3, mag: 3, special: 'statBalanced' } },
    ak:     { id: 'ak',     short: 'AK-47',  ammo: 12, damage: 1, cd: .155, reload: 1.1, speed: 46, spread: .022, pierce: 1, blast: 0,   muzzle: 1.55, color: 0xffdf9a, kick: .10,
              stats: { dmg: 2, rate: 3, mag: 2, special: 'statPierce' } },
    sniper: { id: 'sniper', short: 'TABUK',  ammo: 6,  damage: 3, cd: .52,  reload: 1.5, speed: 74, spread: .004, pierce: 2, blast: 0,   muzzle: 1.95, color: 0xfff3cf, kick: .16,
              stats: { dmg: 4, rate: 1, mag: 1, special: 'statPierce3' } },
    rpg:    { id: 'rpg',    short: 'RPG-7',  ammo: 4,  damage: 3, cd: .72,  reload: 1.7, speed: 31, spread: .010, pierce: 0, blast: 3.4, muzzle: 1.75, color: 0xffb066, kick: .20,
              stats: { dmg: 4, rate: 1, mag: 1, special: 'statBlast' } },
    saw:    { id: 'saw',    short: 'M249',   ammo: 30, damage: 1, cd: .095, reload: 2.0, speed: 52, spread: .046, pierce: 0, blast: 0,   muzzle: 1.7,  color: 0xffdd96, kick: .05,
              stats: { dmg: 2, rate: 4, mag: 4, special: 'statSuppress' } }
  };
  const WEAPON_ORDER = ['m4', 'ak', 'sniper', 'rpg', 'saw'];

  const DIFFICULTY = {
    recruit: { lives: 4, speedMul: .88 },
    veteran: { lives: 3, speedMul: 1.0 },
    hero:    { lives: 2, speedMul: 1.10 }
  };

  // ===========================================================================
  // Settings persistence
  // ===========================================================================
  const SETTINGS_KEY = 'lastlight.alfajr.settings';
  const LEGACY_SETTINGS_KEY = 'lastlight.bastogne.settings';
  const DEFAULT_SETTINGS = { lang: 'en', difficulty: 'veteran', weapon: 'm4', sound: true, quality: 'high' };
  let settings = Object.assign({}, DEFAULT_SETTINGS);
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || localStorage.getItem(LEGACY_SETTINGS_KEY) || '{}');
    if (raw.lang === 'en' || raw.lang === 'ar') settings.lang = raw.lang;
    if (raw.difficulty in DIFFICULTY) settings.difficulty = raw.difficulty;
    if (raw.weapon in WEAPONS) settings.weapon = raw.weapon;
    if (typeof raw.sound === 'boolean') settings.sound = raw.sound;
    if (raw.quality === 'high' || raw.quality === 'perf') settings.quality = raw.quality;
  } catch (_) { settings = Object.assign({}, DEFAULT_SETTINGS); }
  function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {} }
  let currentLang = settings.lang;

  // ===========================================================================
  // Localization (English / Arabic)
  // ===========================================================================
  const LANG = {
    en: {
      subTitle: 'AL-FAJR · IRAQ',
      wave: 'WAVE', hostiles: 'HOSTILES', score: 'SCORE',
      secureTheRoad: 'HOLD CHECKPOINT FAJR', remaining: 'REMAINING', vitals: 'VITALS',
      move: 'MOVE', autoAim: 'AUTO AIM', fire: 'FIRE', ammoLabel: 'AMMO', ammoReload: 'RELOAD',
      operation: 'OPERATION AL-FAJR · IRAQ',
      operatorRole: 'SQUAD LEADER · IRAQI ARMY',
      operatorName: 'SGT. ALI "FALCON" AL-SAADI',
      operatorNote: 'CHECKPOINT FAJR · SALAHUDDIN',
      radioName: 'CPL. OMAR "RADIO" AL-JUBOURI',
      hammerName: 'SGT. HAIDER "HAMMER" AL-KAABI',
      ghostName: 'PVT. ZAHRA "GHOST" AL-RUBAIE',
      squadFalcon: 'FALCON', squadRadio: 'RADIO', squadHammer: 'HAMMER', squadGhost: 'GHOST',
      holdTheLine: 'HOLD<br><em>THE LINE.</em>',
      introCopy: 'Dusk on the Samarra highway. Armed columns are converging on Checkpoint Fajr. Lead Sgt. Al-Saadi\'s squad, hold the road, and stop every hostile wave before the flag falls.',
      primaryLabel: 'PRIMARY', threat: 'THREAT', bestLabel: 'BEST', status: 'STATUS', ready: 'READY',
      threatLow: 'LOW', threatModerate: 'MODERATE', threatHigh: 'HIGH', threatSevere: 'SEVERE',
      settingsLabel: 'SETTINGS', deploy: 'DEPLOY',
      controlsHint: 'MOVE WITH LEFT THUMB <span>·</span> HOLD RIGHT TO FIRE',
      advisorSpeaker: 'CPL. OMAR · RADIO',
      waveClearedKicker: 'WAVE CLEARED', enemyCommander: 'HOSTILE COMMANDER',
      waveClearedTitle: 'WAVE<br><em>CLEARED.</em>',
      waveClearedCopy: '{cmd}\'s column is broken. Regroup — the next wave is forming.',
      missionScore: 'MISSION SCORE', nextWave: 'NEXT WAVE', newBest: 'NEW BEST',
      resultIntel: 'AI Director · Ghost\'s accuracy {acc}% · threat {trend}',
      trendEscalate: 'escalating', trendEase: 'easing', trendSteady: 'steady',
      stayAlert: 'THE DIRECTOR ADAPTS · NEW COMMANDERS EVERY WAVE',
      livesRemaining: '{n} lives remaining',
      toastHold: 'HOLD CHECKPOINT FAJR',
      toastNoTargets: 'NO HOSTILES IN THE KILL ZONE',
      toastWaveInbound: 'WAVE {wave} · {cmd}',
      toastFinalWave: 'FINAL ASSAULT · {cmd}',
      toastReloading: 'RELOADING',
      toastStrikeNeutralized: 'AIRSTRIKE · {n} DOWN',
      toastStrikeClear: 'AIRSTRIKE · AREA CLEAR',
      toastPositionHit: 'POSITION HIT',
      toastWaveSecured: 'WAVE CLEARED',
      toastWeapon: 'LOADOUT · {weapon}',
      toastSaved: 'SETTINGS SAVED',
      advWave: 'Falcon, {cmd}\'s column is on the road — Ghost has eyes on.',
      advBomber: 'Suicide sapper closing! Hammer, drop him now!',
      advBreach: 'They\'re at the checkpoint — hold the line, Falcon!',
      advLowVitals: 'Falcon, vitals critical — keep moving!',
      advFlankerLeft: 'Contact LEFT flank — Ghost spots a runner, shift left!',
      advFlankerRight: 'Contact RIGHT flank — Ghost spots a runner, shift right!',
      advReloading: 'Reloading — break their line of fire!',
      advStrike: 'Cluster on the road — call Hammer\'s airstrike!',
      advGunner: 'Heavy gunner setting up — keep strafing, Falcon!',
      advShield: 'Shield unit advancing — sustained fire!',
      advClear: 'Sector calm. Hold the checkpoint.',
      victoryKicker: 'CAMPAIGN COMPLETE',
      victoryTitle: 'MISSION<br><em>ACCOMPLISHED.</em>',
      victoryCopy: 'The final column is broken. Checkpoint Fajr holds, and the Iraqi flag still flies over the highway. Iraq is safer tonight because of Sgt. Al-Saadi\'s squad.',
      defeatKicker: 'CHECKPOINT LOST',
      defeatTitle: 'LINE<br><em>BREACHED.</em>',
      defeatCopy: 'The checkpoint was overrun at wave {wave}. Regroup at Fajr and take the road back.',
      statWaves: 'WAVES CLEARED', statAccuracy: 'ACCURACY', statNeutralized: 'HOSTILES DOWN', statBest: 'BEST SCORE',
      playAgain: 'PLAY AGAIN', redeploy: 'REDEPLOY', holdingTheFlag: 'HOLDING THE FLAG:',
      settingsTitle: 'SETTINGS', languageLabel: 'LANGUAGE', difficultyLabel: 'DIFFICULTY',
      diffRecruit: 'RECRUIT', diffVeteran: 'VETERAN', diffHero: 'HERO',
      diffRecruitHint: 'More lives and slower attackers — learn the road.',
      diffVeteranHint: 'The standard 8-wave campaign.',
      diffHeroHint: 'Two lives, faster attackers, deadlier final assault.',
      weaponLabel: 'PRIMARY WEAPON', soundLabel: 'SOUND', onLabel: 'ON', offLabel: 'OFF',
      graphicsLabel: 'GRAPHICS', qualityHigh: 'HIGH', qualityPerf: 'PERFORMANCE',
      settingsNote: 'Changes save automatically.', resetBest: 'RESET BEST SCORE', doneLabel: 'DONE',
      statDmg: 'DMG', statRate: 'RATE', statMag: 'MAG', statPierce: 'PIERCE', statPierce3: 'PIERCE x3',
      statBlast: 'BLAST', statSuppress: 'SUPPRESSION', statBalanced: 'BALANCED',
      w_m4_name: 'M4A1 CARBINE', w_m4_tag: 'BALANCED', w_m4_desc: 'Reliable automatic rifle for any range.',
      w_ak_name: 'AK-47 TABUK', w_ak_tag: 'PIERCE', w_ak_desc: 'Heavy rounds punch through two targets.',
      w_sniper_name: 'TABUK SNIPER', w_sniper_tag: 'PRECISION', w_sniper_desc: 'Long-range rifle, huge damage, pierces three.',
      w_rpg_name: 'RPG-7 LAUNCHER', w_rpg_tag: 'BLAST', w_rpg_desc: 'Rockets clear clustered hostiles.',
      w_saw_name: 'M249 SAW', w_saw_tag: 'SUPPRESSION', w_saw_desc: 'Rapid fire with a 30-round belt.',
      turnYourPhone: 'TURN YOUR PHONE', portraitMode: 'Best played in portrait mode',
      settingNames: {
        'rashid': 'WARLORD MARWAN AL-RASHID', 'dulaimi': 'COMMANDER SAMIR AL-DULAIMI',
        'obeidi': 'CAPTAIN FAISAL AL-OBEIDI', 'shammari': 'COMMANDER NABIL AL-SHAMMARI',
        'bayati': 'CAPTAIN TARIQ AL-BAYATI', 'janabi': 'COMMANDER HAMZA AL-JANABI',
        'mashhadani': 'CAPTAIN ZAID AL-MASHHADANI', 'tikriti': 'COLONEL SULTAN AL-TIKRITI'
      },
      settingGroups: {
        'rashid': 'CRIMSON COLUMN · RASHID', 'dulaimi': 'CRIMSON COLUMN · DULAIMI',
        'obeidi': 'CRIMSON COLUMN · OBEIDI', 'shammari': 'CRIMSON COLUMN · SHAMMARI',
        'bayati': 'CRIMSON COLUMN · BAYATI', 'janabi': 'CRIMSON COLUMN · JANABI',
        'mashhadani': 'CRIMSON COLUMN · MASHHADANI', 'tikriti': 'CRIMSON COLUMN · FINAL ASSAULT'
      }
    },
    ar: {
      subTitle: 'الفجر · العراق',
      wave: 'الموجة', hostiles: 'الأعداء', score: 'النقاط',
      secureTheRoad: 'اصمدوا عند حاجز الفجر', remaining: 'متبقٍ', vitals: 'العلامات الحيوية',
      move: 'التحرك', autoAim: 'التوجيه التلقائي', fire: 'إطلاق النار', ammoLabel: 'الذخيرة', ammoReload: 'تعبئة',
      operation: 'عملية الفجر · العراق',
      operatorRole: 'قائد الفصيلة · الجيش العراقي',
      operatorName: 'الرقيب علي «فالكون» السعدي',
      operatorNote: 'حاجز الفجر · صلاح الدين',
      radioName: 'العريف عمر «راديو» الجبوري',
      hammerName: 'الرقيب حيدر «هامر» الكعبي',
      ghostName: 'الجندي زهرة «غوست» الربيعي',
      squadFalcon: 'فالكون', squadRadio: 'راديو', squadHammer: 'هامر', squadGhost: 'غوست',
      holdTheLine: 'اصمدوا على<br><em>الخط.</em>',
      introCopy: 'الغروب على طريق سامراء. أرتال مسلحة تتجه نحو حاجز الفجر. قُد فصيلة الرقيب السعدي، وأمسك الطريق، وأوقف كل موجة معادية قبل أن يسقط العلم.',
      primaryLabel: 'السلاح الأساسي', threat: 'التهديد', bestLabel: 'الأفضل', status: 'الحالة', ready: 'جاهز',
      threatLow: 'منخفض', threatModerate: 'متوسط', threatHigh: 'مرتفع', threatSevere: 'شديد',
      settingsLabel: 'الإعدادات', deploy: 'انطلق',
      controlsHint: 'تحرك بإبهام اليسار <span>·</span> اضغط اليمين لإطلاق النار',
      advisorSpeaker: 'العريف عمر · اللاسلكي',
      waveClearedKicker: 'تم صد الموجة', enemyCommander: 'القائد المعادي',
      waveClearedTitle: 'تم صد<br><em>الموجة.</em>',
      waveClearedCopy: 'تم كسر رتل {cmd}. أعدوا التجمع — الموجة التالية تتشكل.',
      missionScore: 'نقاط المهمة', nextWave: 'الموجة التالية', newBest: 'رقم قياسي',
      resultIntel: 'المدير الذكي · دقة غوست {acc}% · التهديد {trend}',
      trendEscalate: 'يتصاعد', trendEase: 'يتراجع', trendSteady: 'مستقر',
      stayAlert: 'المدير الذكي يتكيف · قادة جدد في كل موجة',
      livesRemaining: 'المحاولات المتبقية: {n}',
      toastHold: 'اصمدوا عند حاجز الفجر',
      toastNoTargets: 'لا يوجد أعداء في منطقة الاستهداف',
      toastWaveInbound: 'الموجة {wave} · {cmd}',
      toastFinalWave: 'الهجوم الأخير · {cmd}',
      toastReloading: 'إعادة التعبئة',
      toastStrikeNeutralized: 'ضربة جوية · {n} أعداء',
      toastStrikeClear: 'ضربة جوية · المنطقة آمنة',
      toastPositionHit: 'تم إصابة موقعك',
      toastWaveSecured: 'تم صد الموجة',
      toastWeapon: 'التسليح · {weapon}',
      toastSaved: 'تم حفظ الإعدادات',
      advWave: 'فالكون، رتل {cmd} على الطريق — غوست تراقبهم.',
      advBomber: 'مفخخ انتحاري يقترب! هامر، أوقفه فوراً!',
      advBreach: 'إنهم عند الحاجز — اصمدوا على الخط يا فالكون!',
      advLowVitals: 'فالكون، علاماتك الحيوية حرجة — استمر بالحركة!',
      advFlankerLeft: 'تماس من الجناح الأيسر — غوست ترصد متسللاً، تحرك يساراً!',
      advFlankerRight: 'تماس من الجناح الأيمن — غوست ترصد متسللاً، تحرك يميناً!',
      advReloading: 'إعادة تعبئة — ابتعد عن مرمى نيرانهم!',
      advStrike: 'تجمع على الطريق — استدعِ ضربة هامر الجوية!',
      advGunner: 'رشاش ثقيل يتمركز — استمر بالحركة الجانبية يا فالكون!',
      advShield: 'وحدة مدرّعة تتقدم — نيران متواصلة!',
      advClear: 'القطاع هادئ. حافظوا على الحاجز.',
      victoryKicker: 'اكتملت الحملة',
      victoryTitle: 'أُنجزت<br><em>المهمة.</em>',
      victoryCopy: 'تم سحق الرتل الأخير. حاجز الفجر صامد، والعلم العراقي ما زال يرفرف فوق الطريق. العراق أكثر أماناً الليلة بفضل فصيلة الرقيب السعدي.',
      defeatKicker: 'سقط الحاجز',
      defeatTitle: 'اختراق<br><em>الخط.</em>',
      defeatCopy: 'تم اجتياح الحاجز في الموجة {wave}. أعدوا التجمع في الفجر واستعيدوا الطريق.',
      statWaves: 'الموجات المصدودة', statAccuracy: 'الدقة', statNeutralized: 'أعداء تم تحييدهم', statBest: 'أفضل نتيجة',
      playAgain: 'العب مجدداً', redeploy: 'إعادة الانتشار', holdingTheFlag: 'حاملو العلم:',
      settingsTitle: 'الإعدادات', languageLabel: 'اللغة', difficultyLabel: 'الصعوبة',
      diffRecruit: 'مجنّد', diffVeteran: 'محترف', diffHero: 'بطل',
      diffRecruitHint: 'محاولات أكثر وأعداء أبطأ — تعلّم الطريق.',
      diffVeteranHint: 'الحملة القياسية المكوّنة من 8 موجات.',
      diffHeroHint: 'محاولتان، أعداء أسرع، وهجوم أخير أشد فتكاً.',
      weaponLabel: 'السلاح الأساسي', soundLabel: 'الصوت', onLabel: 'تشغيل', offLabel: 'إيقاف',
      graphicsLabel: 'الرسوميات', qualityHigh: 'عالية', qualityPerf: 'أداء',
      settingsNote: 'تُحفظ التغييرات تلقائياً.', resetBest: 'تصفير أفضل نتيجة', doneLabel: 'تم',
      statDmg: 'ضرر', statRate: 'سرعة', statMag: 'مخزن', statPierce: 'اختراق', statPierce3: 'اختراق ×3',
      statBlast: 'انفجار', statSuppress: 'إسناد ناري', statBalanced: 'متوازن',
      w_m4_name: 'كاربين M4A1', w_m4_tag: 'متوازن', w_m4_desc: 'بندقية آلية موثوقة لكل المديات.',
      w_ak_name: 'كلاشنكوف AK-47', w_ak_tag: 'اختراق', w_ak_desc: 'طلقات ثقيلة تخترق هدفين.',
      w_sniper_name: 'قناصة طابوق', w_sniper_tag: 'دقة', w_sniper_desc: 'بندقية بعيدة المدى، ضرر هائل، تخترق ثلاثة.',
      w_rpg_name: 'قاذفة RPG-7', w_rpg_tag: 'انفجار', w_rpg_desc: 'صواريخ تطهر تجمعات الأعداء.',
      w_saw_name: 'رشاش M249', w_saw_tag: 'إسناد', w_saw_desc: 'نيران سريعة بحزام 30 طلقة.',
      turnYourPhone: 'اقلب هاتفك', portraitMode: 'يُلعب بشكل أفضل بالوضع العمودي',
      settingNames: {
        'rashid': 'زعيم الميليشيا مروان الرشيد', 'dulaimi': 'القائد سمير الدليمي',
        'obeidi': 'النقيب فيصل العبيدي', 'shammari': 'القائد نبيل الشمري',
        'bayati': 'النقيب طارق البياتي', 'janabi': 'القائد حمزة الجنابي',
        'mashhadani': 'النقيب زيد المشهداني', 'tikriti': 'العقيد سلطان التكريتي'
      },
      settingGroups: {
        'rashid': 'العمود القرمزي · الرشيد', 'dulaimi': 'العمود القرمزي · الدليمي',
        'obeidi': 'العمود القرمزي · العبيدي', 'shammari': 'العمود القرمزي · الشمري',
        'bayati': 'العمود القرمزي · البياتي', 'janabi': 'العمود القرمزي · الجنابي',
        'mashhadani': 'العمود القرمزي · المشهداني', 'tikriti': 'العمود القرمزي · الهجوم الأخير'
      }
    }
  };
  function resolveParam(v) {
    if (v && typeof v === 'object') {
      if (v.cmdId) {
        const cmd = COMMANDERS.find(c => c.id === v.cmdId) || COMMANDERS[0];
        return commanderName(cmd);
      }
      if (v.weaponId) return t('w_' + v.weaponId + '_name');
    }
    return v;
  }
  function t(key, params) {
    let str = (LANG[currentLang] && LANG[currentLang][key]) || LANG.en[key] || key;
    if (params) Object.entries(params).forEach(([k, v]) => { str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(resolveParam(v))); });
    return str;
  }
  function commanderName(cmd) { return (LANG[currentLang].settingNames[cmd.id]) || cmd.en; }
  function commanderGroup(cmd) { return (LANG[currentLang].settingGroups[cmd.id]) || cmd.groupEn; }
  function squadName(member) { return t(member.nameKey); }

  // ===========================================================================
  // Small utilities
  // ===========================================================================
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad = (n, len) => String(Math.max(0, Math.floor(n))).padStart(len, '0');
  const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
  const $id = (id) => document.getElementById(id);

  // ===========================================================================
  // Best score persistence
  // ===========================================================================
  const BEST_KEY = 'lastlight.alfajr.best';
  let bestScore = 0;
  try { bestScore = Math.max(0, parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0); } catch (_) {}
  function saveBest() { try { localStorage.setItem(BEST_KEY, String(bestScore)); } catch (_) {} }

  // ===========================================================================
  // Painted art: Iraqi flag, named-character portraits, palm & road textures
  // ===========================================================================
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
  }

  // Iraqi flag — red/white/black with the green Takbir in the white band
  function drawIraqFlag(ctx, w, h) {
    const band = h / 3;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ce1126'; ctx.fillRect(0, 0, w, band);
    ctx.fillStyle = '#fbf7ef'; ctx.fillRect(0, band, w, band);
    ctx.fillStyle = '#0c0b0c'; ctx.fillRect(0, band * 2, w, band);
    // woven fabric streaks + soft dusk shading
    ctx.save();
    let g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,214,160,.22)'); g.addColorStop(.35, 'rgba(255,255,255,0)');
    g.addColorStop(.7, 'rgba(20,10,34,.12)'); g.addColorStop(1, 'rgba(16,8,28,.38)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.055; ctx.fillStyle = '#000';
    for (let x = 0; x < w; x += 7) ctx.fillRect(x, 0, 2, h);
    ctx.globalAlpha = 0.04; ctx.fillStyle = '#fff';
    for (let y = 0; y < h; y += 9) ctx.fillRect(0, y, w, 2);
    ctx.restore();
    // Takbir in green (Amiri keeps the calligraphic feel)
    const size = band * 0.64;
    ctx.save();
    ctx.font = `700 ${size}px "Amiri", "Noto Sans Arabic", "Times New Roman", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0b7a3f';
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = size * 0.05; ctx.shadowOffsetY = size * 0.03;
    ctx.fillText('الله أكبر', w / 2, band * 1.5 + size * 0.05);
    ctx.restore();
    // edge seams
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, w, h * 0.012); ctx.fillRect(0, h * 0.988, w, h * 0.012);
  }
  let flagDataUrl = '';
  function refreshFlagDataUrl() {
    const c = makeCanvas(900, 600); drawIraqFlag(c.getContext('2d'), 900, 600);
    flagDataUrl = c.toDataURL('image/png');
    document.querySelectorAll('.flag-hero-img').forEach(img => { img.src = flagDataUrl; });
  }

  // Named-character illustrated portraits (painted busts)
  const PORTRAIT_DEFS = {
    falcon:  { bg: ['#2d1b33', '#c4623f'], skin: '#c98f63', skinD: '#8f5c3a', uniform: '#b99a63', vest: '#7d6640', head: 'helmet', headColor: '#6c6843', headD: '#464325', beard: 'short', beardColor: '#2c1d16', brow: '#241611', scarf: '#c9433a', patch: true, rim: '#ffc27a', lip: '#7d4636' },
    radio:   { bg: ['#2a1c36', '#b8583f'], skin: '#b07a52', skinD: '#7a4f32', uniform: '#a98b5c', vest: '#6e6547', head: 'cap', headColor: '#55543e', headD: '#34331f', beard: 'mustache', beardColor: '#1e1410', brow: '#1e1410', headset: true, patch: true, rim: '#ffc27a', lip: '#6f4032' },
    hammer:  { bg: ['#301b2f', '#c9643c'], skin: '#a16c47', skinD: '#6f4629', uniform: '#8f7648', vest: '#4e4a32', head: 'boonie', headColor: '#5e5a3c', headD: '#38361f', beard: 'full', beardColor: '#1a1210', brow: '#1a1210', heavyVest: true, patch: true, rim: '#ffc27a', lip: '#5f382c' },
    ghost:   { bg: ['#241b37', '#a04f46'], skin: '#d6a077', skinD: '#96684a', uniform: '#a38a5e', vest: '#6a6047', head: 'wrap', headColor: '#8d7250', headD: '#5a4632', wrap: '#c2a678', wrapD: '#7e6846', brow: '#20130f', patch: true, rim: '#ffc78e', lip: '#8a5346' },
    rashid:   { bg: ['#1f1320', '#8f2f2c'], skin: '#b07c55', skinD: '#744a2f', uniform: '#43262b', vest: '#2a1518', head: 'keffiyeh', headColor: '#a53a30', headD: '#5c1c19', beard: 'full', beardColor: '#1b1211', brow: '#170f0d', scar: true, cape: '#7c2127', rim: '#ff9b6a', lip: '#5f352c' },
    dulaimi:  { bg: ['#1d1424', '#7d2c33'], skin: '#b8845c', skinD: '#7c5236', uniform: '#3c2228', vest: '#24131a', head: 'beret', headColor: '#a8322e', headD: '#651b1a', beard: 'goatee', beardColor: '#1d1412', brow: '#1d1412', rim: '#ff9b6a', lip: '#653a30' },
    obeidi:   { bg: ['#1c1526', '#6f2f3b'], skin: '#a9744e', skinD: '#70492e', uniform: '#40232a', vest: '#24141b', head: 'helmet', headColor: '#7e2a2b', headD: '#4a1719', beard: 'mustache', beardColor: '#1c1311', brow: '#1c1311', rim: '#ff9b6a', lip: '#62392f' },
    shammari: { bg: ['#171624', '#5d3140'], skin: '#9c6f4d', skinD: '#684630', uniform: '#33222c', vest: '#1f141e', head: 'cap', headColor: '#2e2230', headD: '#191220', sunglasses: true, beard: 'short', beardColor: '#1a1312', brow: '#1a1312', rim: '#ff9b6a', lip: '#573429' },
    bayati:   { bg: ['#1e1421', '#8a3a31'], skin: '#c08a5e', skinD: '#83583a', uniform: '#3f2327', vest: '#5d1f21', head: 'headband', headColor: '#b3352e', headD: '#1f1718', beard: 'stubble', beardColor: '#251a16', brow: '#1e1411', headband: '#a52e2a', tube: true, rim: '#ff9b6a', lip: '#6b3d32' },
    janabi:   { bg: ['#191420', '#6c2c31'], skin: '#a87854', skinD: '#704b33', uniform: '#3a2126', vest: '#23141a', head: 'heavyhelmet', headColor: '#4a3c42', headD: '#231b21', beard: 'wrap', wrap: '#33262b', brow: '#181110', armour: true, rim: '#ff9b6a', lip: '#5c372c' },
    mashhadani:{ bg: ['#1b1426', '#743440'], skin: '#bb8660', skinD: '#7d553a', uniform: '#3c222b', vest: '#22141e', head: 'beret', headColor: '#8f2d33', headD: '#591b20', sunglasses: true, beard: 'stubble', beardColor: '#211714', brow: '#1e1412', rim: '#ff9b6a', lip: '#62392f' },
    tikriti:  { bg: ['#171320', '#5f2a2e'], skin: '#a67858', skinD: '#6e4c38', uniform: '#2f1f27', vest: '#1b1119', head: 'peaked', headColor: '#3a242c', headD: '#1d1118', beard: 'grey', beardColor: '#8f8782', brow: '#271d1a', gold: true, cape: '#4c1a22', rim: '#ffa274', lip: '#593a31' }
  };

  function drawPortrait(ctx, d) {
    const W = 256, H = 256;
    // backdrop: dusk sky, sun and dunes
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, d.bg[0]); g.addColorStop(.62, d.bg[1]); g.addColorStop(1, '#1a1018');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sg = ctx.createRadialGradient(182, 92, 4, 182, 92, 72);
    sg.addColorStop(0, 'rgba(255,205,140,.7)'); sg.addColorStop(.45, 'rgba(255,150,90,.25)'); sg.addColorStop(1, 'rgba(255,150,90,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(20,12,20,.55)';
    ctx.beginPath(); ctx.moveTo(0, 196); ctx.quadraticCurveTo(70, 168, 150, 190); ctx.quadraticCurveTo(210, 204, 256, 182); ctx.lineTo(256, 256); ctx.lineTo(0, 256); ctx.fill();

    // cape / back cloth
    if (d.cape) {
      ctx.fillStyle = d.cape;
      ctx.beginPath(); ctx.moveTo(26, 256); ctx.quadraticCurveTo(34, 196, 92, 186); ctx.lineTo(164, 186); ctx.quadraticCurveTo(222, 196, 230, 256); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,190,110,.22)'; ctx.fillRect(26, 250, 204, 6);
    }
    // shoulders & uniform
    g = ctx.createLinearGradient(24, 200, 236, 256);
    g.addColorStop(0, d.uniform); g.addColorStop(.55, d.uniform); g.addColorStop(1, 'rgba(10,6,12,.75)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(10, 256); ctx.quadraticCurveTo(22, 206, 82, 192); ctx.lineTo(174, 192); ctx.quadraticCurveTo(234, 206, 246, 256); ctx.closePath(); ctx.fill();
    // shoulder highlight
    ctx.strokeStyle = 'rgba(255,205,140,.32)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, 228); ctx.quadraticCurveTo(44, 206, 78, 196); ctx.stroke();
    // vest / armour
    ctx.fillStyle = d.vest;
    roundRect(ctx, 72, 214, 112, 52, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,205,150,.10)';
    roundRect(ctx, 78, 218, 44, 18, 5); ctx.fill();
    if (d.heavyVest || d.armour) {
      ctx.fillStyle = d.armour ? '#3b3238' : d.vest;
      [ [76, 202, 34, 30], [146, 202, 34, 30] ].forEach(([x, y, w, h]) => { roundRect(ctx, x, y + 8, w, h - 8, 7); ctx.fill(); });
    }
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    roundRect(ctx, 98, 228, 26, 30, 4); ctx.fill(); roundRect(ctx, 132, 228, 26, 30, 4); ctx.fill();
    // straps
    ctx.strokeStyle = 'rgba(0,0,0,.42)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(94, 194); ctx.lineTo(86, 236); ctx.moveTo(162, 194); ctx.lineTo(170, 236); ctx.stroke();
    if (d.tube) { // bandolier tube for the sapper
      ctx.strokeStyle = '#b88a45'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(170, 194); ctx.lineTo(106, 250); ctx.stroke();
      ctx.strokeStyle = '#e8c27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(170, 194); ctx.lineTo(106, 250); ctx.stroke();
    }
    if (d.patch) { // small Iraqi flag on the shoulder
      ctx.save(); ctx.translate(36, 216); ctx.rotate(-.12);
      ctx.fillStyle = '#ce1126'; ctx.fillRect(0, 0, 18, 4); ctx.fillStyle = '#f5f1e8'; ctx.fillRect(0, 4, 18, 4); ctx.fillStyle = '#111'; ctx.fillRect(0, 8, 18, 4);
      ctx.fillStyle = '#1c8c4d'; ctx.fillRect(7, 5, 4, 2); ctx.restore();
    }

    // neck
    ctx.fillStyle = d.skinD; roundRect(ctx, 110, 166, 36, 36, 10); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.22)'; roundRect(ctx, 122, 176, 24, 22, 8); ctx.fill();

    // back of keffiyeh drape
    if (d.head === 'keffiyeh') {
      ctx.fillStyle = d.headD;
      ctx.beginPath(); ctx.moveTo(66, 150); ctx.quadraticCurveTo(52, 208, 66, 248); ctx.lineTo(98, 236); ctx.lineTo(96, 150); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(190, 150); ctx.quadraticCurveTo(204, 208, 190, 248); ctx.lineTo(158, 236); ctx.lineTo(160, 150); ctx.closePath(); ctx.fill();
    }

    // ears
    ctx.fillStyle = d.skinD;
    ctx.beginPath(); ctx.ellipse(84, 118, 9, 15, -.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(172, 118, 9, 15, .1, 0, TAU); ctx.fill();

    // head
    const hg = ctx.createRadialGradient(106, 92, 8, 132, 120, 86);
    hg.addColorStop(0, d.skin); hg.addColorStop(.62, d.skin); hg.addColorStop(1, d.skinD);
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.ellipse(128, 116, 46, 56, 0, 0, TAU); ctx.fill();
    // jaw shading
    ctx.fillStyle = 'rgba(20,10,10,.16)';
    ctx.beginPath(); ctx.ellipse(142, 152, 30, 20, .15, 0, TAU); ctx.fill();

    // beard layer
    if (d.beard && d.beard !== 'mustache' && d.beard !== 'wrap') {
      ctx.fillStyle = d.beardColor;
      ctx.globalAlpha = d.beard === 'stubble' ? .32 : d.beard === 'short' ? .62 : d.beard === 'goatee' ? .9 : .9;
      if (d.beard === 'goatee') {
        ctx.beginPath(); ctx.ellipse(128, 164, 16, 18, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(128, 152, 20, 6, 0, 0, TAU); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(128, 150, 44, 32, 0, 0, Math.PI); ctx.lineTo(82, 128); ctx.quadraticCurveTo(128, 150, 174, 128); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // lights on cheeks
    ctx.fillStyle = 'rgba(255,214,160,.22)';
    ctx.beginPath(); ctx.ellipse(102, 124, 12, 18, .2, 0, TAU); ctx.fill();

    // brows
    ctx.strokeStyle = d.brow; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const stern = d.id ? 1 : 0; // hostile commanders scowl
    ctx.beginPath(); ctx.moveTo(96, 106 - stern * -2); ctx.lineTo(120, 102 + (d.gold ? 2 : 0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(160, 106 - stern * -2); ctx.lineTo(136, 102 + (d.gold ? 2 : 0)); ctx.stroke();

    // eyes
    if (d.sunglasses) {
      ctx.fillStyle = '#0d0a10';
      roundRect(ctx, 88, 108, 36, 20, 7); ctx.fill(); roundRect(ctx, 132, 108, 36, 20, 7); ctx.fill();
      ctx.fillRect(122, 113, 12, 5);
      ctx.fillStyle = 'rgba(255,170,110,.35)';
      ctx.beginPath(); ctx.moveTo(92, 112); ctx.lineTo(106, 112); ctx.lineTo(96, 124); ctx.lineTo(90, 122); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(136, 112); ctx.lineTo(148, 112); ctx.lineTo(142, 124); ctx.lineTo(134, 122); ctx.closePath(); ctx.fill();
    } else {
      [[107, 117], [149, 117]].forEach(([ex, ey]) => {
        ctx.fillStyle = '#f4e7d8'; ctx.beginPath(); ctx.ellipse(ex, ey, 11, 6, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2a1810'; ctx.beginPath(); ctx.arc(ex, ey + .5, 5.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#120a08'; ctx.beginPath(); ctx.arc(ex, ey + .5, 2.6, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(ex - 1.6, ey - 1.6, 1.3, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(30,15,12,.6)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(ex, ey, 12, 6.6, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      });
    }
    // nose
    ctx.strokeStyle = 'rgba(60,30,20,.5)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(126, 116); ctx.quadraticCurveTo(122, 132, 128, 138); ctx.quadraticCurveTo(134, 140, 138, 136); ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,170,.28)'; ctx.beginPath(); ctx.ellipse(126, 126, 3, 9, .1, 0, TAU); ctx.fill();

    // mouth / moustache / mask
    if (d.beard === 'wrap' || d.beard === 'mask') {
      ctx.fillStyle = d.wrap || d.headD;
      roundRect(ctx, 86, 132, 84, 46, 18); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 4; i++) ctx.fillRect(92, 142 + i * 8, 72, 3);
      ctx.fillStyle = 'rgba(255,200,150,.16)'; roundRect(ctx, 96, 136, 30, 10, 5); ctx.fill();
    } else if (d.head === 'wrap') {
      // tactical face wrap
      ctx.fillStyle = d.wrap;
      ctx.beginPath(); ctx.moveTo(84, 132); ctx.quadraticCurveTo(128, 122, 172, 132); ctx.lineTo(168, 170); ctx.quadraticCurveTo(128, 188, 88, 170); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = d.wrapD; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(94, 146); ctx.quadraticCurveTo(128, 156, 162, 146); ctx.moveTo(96, 160); ctx.quadraticCurveTo(128, 170, 160, 160); ctx.stroke();
      ctx.fillStyle = 'rgba(255,210,160,.18)'; ctx.beginPath(); ctx.ellipse(108, 140, 16, 7, -.15, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = d.lip; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(114, 151); ctx.quadraticCurveTo(128, 146 + (d.id ? -2 : 2), 142, 151); ctx.stroke();
      ctx.fillStyle = 'rgba(255,210,170,.2)'; ctx.beginPath(); ctx.ellipse(128, 158, 14, 4, 0, 0, TAU); ctx.fill();
      if (d.beard === 'mustache' || d.beard === 'full' || d.beard === 'goatee' || d.beard === 'grey') {
        ctx.strokeStyle = d.beardColor; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(108, 142); ctx.quadraticCurveTo(128, 136, 148, 142); ctx.stroke();
      }
    }
    if (d.scar) {
      ctx.strokeStyle = 'rgba(120,40,34,.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(152, 96); ctx.lineTo(158, 130); ctx.stroke();
    }

    // goggles on brow (heavy janabi)
    if (d.armour) {
      ctx.fillStyle = '#16121a'; roundRect(ctx, 92, 88, 72, 16, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,150,90,.45)'; roundRect(ctx, 98, 91, 24, 7, 3.5); ctx.fill(); roundRect(ctx, 134, 91, 24, 7, 3.5); ctx.fill();
    }

    // headgear
    const hx = d.headColor, hd = d.headD;
    if (d.head === 'helmet' || d.head === 'heavyhelmet') {
      const hgrd = ctx.createLinearGradient(78, 50, 182, 112);
      hgrd.addColorStop(0, hx); hgrd.addColorStop(1, hd);
      ctx.fillStyle = hgrd;
      ctx.beginPath(); ctx.moveTo(80, 100); ctx.bezierCurveTo(78, 40, 178, 40, 176, 100); ctx.quadraticCurveTo(128, 112, 80, 100); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; roundRect(ctx, 78, 96, 100, 9, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,150,.3)';
      ctx.beginPath(); ctx.ellipse(108, 66, 24, 8, -.45, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.42)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(86, 104); ctx.quadraticCurveTo(92, 150, 112, 166); ctx.moveTo(170, 104); ctx.quadraticCurveTo(164, 150, 144, 166); ctx.stroke();
      if (d.head === 'heavyhelmet') {
        ctx.fillStyle = '#3a3037'; roundRect(ctx, 112, 56, 32, 26, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,140,90,.55)'; roundRect(ctx, 118, 62, 20, 8, 3); ctx.fill();
        ctx.fillStyle = hx; roundRect(ctx, 70, 84, 20, 34, 6); ctx.fill(); roundRect(ctx, 166, 84, 20, 34, 6); ctx.fill();
      }
      if (d.id) { // crimson trim for enemies
        ctx.fillStyle = '#b7382f'; ctx.fillRect(80, 100, 96, 5);
      }
    } else if (d.head === 'cap' || d.head === 'boonie') {
      const hgrd = ctx.createLinearGradient(80, 46, 180, 108);
      hgrd.addColorStop(0, hx); hgrd.addColorStop(1, hd);
      ctx.fillStyle = hgrd;
      ctx.beginPath(); ctx.moveTo(82, 96); ctx.quadraticCurveTo(84, 44, 128, 44); ctx.quadraticCurveTo(172, 44, 174, 96); ctx.closePath(); ctx.fill();
      if (d.head === 'boonie') {
        ctx.fillStyle = hd; ctx.beginPath(); ctx.ellipse(128, 98, 62, 13, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = hx; ctx.beginPath(); ctx.ellipse(128, 94, 46, 10, 0, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = hd; roundRect(ctx, 80, 88, 100, 12, 6); ctx.fill();
        ctx.fillStyle = hx; roundRect(ctx, 88, 78, 76, 14, 4); ctx.fill();
      }
      ctx.fillStyle = '#c9a052'; ctx.beginPath(); ctx.arc(128, 74, 6, 0, TAU); ctx.fill();
    } else if (d.head === 'beret') {
      ctx.fillStyle = hd; ctx.beginPath(); ctx.ellipse(120, 68, 58, 30, -.16, 0, TAU); ctx.fill();
      ctx.fillStyle = hx; ctx.beginPath(); ctx.ellipse(124, 62, 52, 24, -.16, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(128, 86, 44, 9, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = d.gold ? '#ffd27a' : '#e8c37c'; ctx.beginPath(); ctx.arc(150, 74, 7, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(150, 74, 3, 0, TAU); ctx.fill();
    } else if (d.head === 'keffiyeh') {
      const kg = ctx.createLinearGradient(70, 40, 186, 110);
      kg.addColorStop(0, hx); kg.addColorStop(1, hd);
      ctx.fillStyle = kg;
      ctx.beginPath(); ctx.moveTo(74, 108); ctx.bezierCurveTo(68, 34, 188, 34, 182, 108); ctx.quadraticCurveTo(128, 86, 74, 108); ctx.closePath(); ctx.fill();
      // checkered pattern hint
      ctx.save(); ctx.globalAlpha = .22; ctx.strokeStyle = '#120b0c'; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(84 + i * 20, 60); ctx.lineTo(92 + i * 20, 104); ctx.stroke(); }
      for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(80, 66 + j * 10); ctx.quadraticCurveTo(128, 52 + j * 10, 176, 66 + j * 10); ctx.stroke(); }
      ctx.restore();
      // agal cords
      ctx.strokeStyle = '#100c10'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(128, 62, 48, 15, 0, Math.PI * .04, Math.PI * .96); ctx.stroke();
      ctx.strokeStyle = '#2b1e22'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(128, 68, 50, 15, 0, Math.PI * .04, Math.PI * .96); ctx.stroke();
      // drape over shoulders
      ctx.fillStyle = d.headD;
      ctx.beginPath(); ctx.moveTo(74, 112); ctx.quadraticCurveTo(58, 168, 78, 214); ctx.lineTo(100, 192); ctx.quadraticCurveTo(88, 160, 92, 118); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(182, 112); ctx.quadraticCurveTo(198, 168, 178, 214); ctx.lineTo(156, 192); ctx.quadraticCurveTo(168, 160, 164, 118); ctx.closePath(); ctx.fill();
    } else if (d.head === 'wrap') {
      const wg = ctx.createLinearGradient(76, 40, 180, 116);
      wg.addColorStop(0, hx); wg.addColorStop(1, hd);
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(78, 116); ctx.bezierCurveTo(66, 36, 190, 36, 178, 116); ctx.quadraticCurveTo(128, 98, 78, 116); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = d.wrapD; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(86, 98); ctx.quadraticCurveTo(128, 78, 170, 98); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(96, 66); ctx.quadraticCurveTo(128, 54, 164, 72); ctx.stroke();
      ctx.fillStyle = 'rgba(255,210,160,.2)'; ctx.beginPath(); ctx.ellipse(108, 62, 22, 8, -.4, 0, TAU); ctx.fill();
      // wrap tail
      ctx.fillStyle = d.wrapD; ctx.beginPath(); ctx.moveTo(160, 96); ctx.quadraticCurveTo(194, 130, 172, 190); ctx.quadraticCurveTo(160, 150, 150, 112); ctx.closePath(); ctx.fill();
    } else if (d.head === 'headband') {
      ctx.fillStyle = d.headD; // hair
      ctx.beginPath(); ctx.moveTo(84, 98); ctx.bezierCurveTo(82, 52, 174, 52, 172, 98); ctx.quadraticCurveTo(128, 82, 84, 98); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = d.headband; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(82, 94); ctx.quadraticCurveTo(128, 78, 174, 94); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,210,160,.3)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(88, 90); ctx.quadraticCurveTo(128, 77, 168, 90); ctx.stroke();
      // tail
      ctx.fillStyle = d.headband; ctx.beginPath(); ctx.moveTo(170, 92); ctx.quadraticCurveTo(192, 110, 182, 140); ctx.lineTo(170, 128); ctx.closePath(); ctx.fill();
    } else if (d.head === 'peaked') {
      const pg = ctx.createLinearGradient(80, 38, 178, 104);
      pg.addColorStop(0, hx); pg.addColorStop(1, hd);
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.moveTo(82, 86); ctx.lineTo(90, 48); ctx.quadraticCurveTo(128, 34, 170, 48); ctx.lineTo(174, 86); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f0b10'; ctx.beginPath(); ctx.moveTo(80, 86); ctx.lineTo(176, 86); ctx.quadraticCurveTo(178, 102, 188, 106); ctx.lineTo(78, 100); ctx.closePath(); ctx.fill();
      // gold band + eagle
      ctx.fillStyle = d.gold ? '#e8b45a' : '#b8382f'; ctx.fillRect(84, 80, 88, 8);
      ctx.beginPath(); ctx.arc(128, 66, 11, 0, TAU); ctx.fillStyle = d.gold ? '#ffd27a' : '#c9a052'; ctx.fill();
      ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.moveTo(120, 66); ctx.lineTo(136, 66); ctx.lineTo(128, 74); ctx.closePath(); ctx.fill();
    }
    // radio headset
    if (d.headset) {
      ctx.strokeStyle = '#191419'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(128, 108, 58, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.fillStyle = '#221a22'; roundRect(ctx, 68, 102, 16, 34, 7); ctx.fill(); roundRect(ctx, 172, 102, 16, 34, 7); ctx.fill();
      ctx.fillStyle = '#3c2f3c'; roundRect(ctx, 72, 110, 8, 12, 3); ctx.fill();
      ctx.strokeStyle = '#191419'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(176, 132); ctx.quadraticCurveTo(186, 156, 160, 162); ctx.stroke();
      ctx.fillStyle = '#2a202a'; ctx.beginPath(); ctx.arc(157, 162, 6, 0, TAU); ctx.fill();
    }
    // warm rim light from the sunset
    ctx.strokeStyle = d.rim; ctx.globalAlpha = .5; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(62, 214); ctx.quadraticCurveTo(44, 190, 60, 152); ctx.stroke();
    ctx.globalAlpha = .34; ctx.beginPath(); ctx.moveTo(86, 96); ctx.quadraticCurveTo(84, 130, 94, 158); ctx.stroke();
    ctx.globalAlpha = 1;
    // lowered-visor vignette
    const vg = ctx.createRadialGradient(128, 128, 96, 128, 128, 190);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,4,10,.52)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  const PORTRAITS = {};
  function buildPortraits() {
    for (const key of Object.keys(PORTRAIT_DEFS)) {
      const def = Object.assign({ id: /^(rashid|dulaimi|obeidi|shammari|bayati|janabi|mashhadani|tikriti)$/.test(key) }, PORTRAIT_DEFS[key]);
      const c = makeCanvas(256, 256); drawPortrait(c.getContext('2d'), def);
      PORTRAITS[key] = c.toDataURL('image/png');
    }
  }
  function mountPortrait(el, key, fallback) {
    if (!el) return;
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    const span = el.tagName === 'IMG' ? null : el.querySelector('span');
    if (img && PORTRAITS[key]) {
      img.src = PORTRAITS[key]; img.style.display = 'block';
      if (span) span.style.display = 'none';
    } else if (span) { span.textContent = fallback || ''; span.style.display = 'grid'; if (img) img.style.display = 'none'; }
  }

  // ===========================================================================
  // Audio — small synthesized SFX (no external files)
  // ===========================================================================
  let audioCtx = null, noiseBuf = null;
  function initAudio() {
    if (!settings.sound) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        const len = Math.floor(audioCtx.sampleRate * 0.6);
        noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 0.6;
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (_) {}
  }
  function playNoise({ dur = .12, vol = .14, freq = 1200, q = .9, type = 'lowpass', delay = 0, rate = 1 }) {
    if (!audioCtx || !noiseBuf) return;
    const t = audioCtx.currentTime + delay;
    const src = audioCtx.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = rate;
    const f = audioCtx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = audioCtx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(audioCtx.destination);
    src.start(t); src.stop(t + dur + .02);
  }
  function playTone({ freq = 440, to = freq, dur = .15, type = 'sine', vol = .08, delay = 0 }) {
    if (!audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    const g = audioCtx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur + .03);
  }
  function sfx(name) {
    if (!audioCtx || !settings.sound) return;
    switch (name) {
      case 'shot': playNoise({ dur: .09, vol: .16, freq: 2600, q: .7, type: 'bandpass', rate: 1.5 }); playTone({ freq: 210, to: 60, dur: .09, type: 'square', vol: .07 }); break;
      case 'shotHeavy': playNoise({ dur: .2, vol: .24, freq: 1500, q: .6, type: 'bandpass', rate: 1.05 }); playTone({ freq: 120, to: 38, dur: .22, type: 'sawtooth', vol: .12 }); break;
      case 'shotFast': playNoise({ dur: .05, vol: .1, freq: 3000, q: .8, type: 'bandpass', rate: 1.8 }); playTone({ freq: 260, to: 90, dur: .05, type: 'square', vol: .045 }); break;
      case 'ally': playNoise({ dur: .06, vol: .05, freq: 2300, q: .8, type: 'bandpass', rate: 1.6 }); break;
      case 'enemy': playNoise({ dur: .08, vol: .06, freq: 1100, q: .8, type: 'bandpass', rate: .9 }); break;
      case 'hit': playTone({ freq: 880, to: 300, dur: .07, type: 'triangle', vol: .06 }); break;
      case 'kill': playTone({ freq: 520, to: 160, dur: .16, type: 'triangle', vol: .08 }); playNoise({ dur: .12, vol: .08, freq: 500, q: .5 }); break;
      case 'explode': playNoise({ dur: .65, vol: .38, freq: 320, q: .4, type: 'lowpass', rate: .55 }); playTone({ freq: 96, to: 26, dur: .55, type: 'sawtooth', vol: .2 }); break;
      case 'hurt': playTone({ freq: 140, to: 70, dur: .28, type: 'sawtooth', vol: .14 }); playNoise({ dur: .2, vol: .14, freq: 420, q: .6 }); break;
      case 'reload': playTone({ freq: 320, to: 260, dur: .06, type: 'square', vol: .05 }); playTone({ freq: 520, to: 680, dur: .07, type: 'square', vol: .05, delay: .16 }); break;
      case 'strike': playTone({ freq: 420, to: 1500, dur: .5, type: 'sawtooth', vol: .05 }); playNoise({ dur: .9, vol: .12, freq: 700, q: .5, rate: .7 }); break;
      case 'wave': playTone({ freq: 196, dur: .22, type: 'triangle', vol: .09 }); playTone({ freq: 294, dur: .3, type: 'triangle', vol: .09, delay: .2 }); break;
      case 'victory': [392, 494, 587, 784].forEach((f, i) => playTone({ freq: f, dur: .34, type: 'triangle', vol: .09, delay: i * .16 })); break;
      case 'defeat': [330, 262, 208, 156].forEach((f, i) => playTone({ freq: f, dur: .4, type: 'sawtooth', vol: .06, delay: i * .2 })); break;
      case 'ui': playTone({ freq: 660, to: 880, dur: .06, type: 'triangle', vol: .05 }); break;
      case 'uiBig': playTone({ freq: 392, to: 587, dur: .14, type: 'triangle', vol: .07 }); break;
    }
  }

  // ===========================================================================
  // THREE.JS — 3D battlefield (dusk on the Samarra highway, Checkpoint Fajr)
  // ===========================================================================
  let renderer, scene, camera, flagTex = null;
  const FLAGS = [];
  let shell = null;

  function canvasTex(w, h, draw, repeat) {
    const c = makeCanvas(w, h); draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    if (renderer && renderer.capabilities) t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }

  function radialGlowTex(inner, outer) {
    const c = makeCanvas(128, 128), g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner); gr.addColorStop(.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const TEX = {};

  function buildTextures() {
    // sky: twilight indigo → violet → sunset band at the horizon
    TEX.sky = canvasTex(16, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#090d24'); gr.addColorStop(.2, '#151b3d'); gr.addColorStop(.33, '#2c2249');
      gr.addColorStop(.41, '#5c3050'); gr.addColorStop(.465, '#a4484b'); gr.addColorStop(.49, '#e56b44');
      gr.addColorStop(.505, '#ffab5b'); gr.addColorStop(.53, '#ffc37c'); gr.addColorStop(.575, '#a05a4a');
      gr.addColorStop(.66, '#402534'); gr.addColorStop(1, '#1a101a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    // sand
    TEX.sand = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#a06b48'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = Math.random() < .5 ? 'rgba(255,205,150,' + rand(.02, .07) + ')' : 'rgba(50,20,14,' + rand(.03, .09) + ')';
        g.fillRect(rand(w), rand(h), rand(1, 5), rand(1, 3));
      }
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = 'rgba(255,210,160,' + rand(.02, .05) + ')'; g.lineWidth = rand(1, 3);
        g.beginPath(); const y = rand(h); g.moveTo(0, y); g.bezierCurveTo(60, y + rand(-14, 14), 170, y + rand(-14, 14), w, y + rand(-10, 10)); g.stroke();
      }
    }, [30, 30]);
    // asphalt highway
    TEX.road = canvasTex(256, 1024, (g, w, h) => {
      g.fillStyle = '#2b252c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,220,190,' + rand(.02, .06) + ')' : 'rgba(0,0,0,' + rand(.05, .16) + ')'; g.fillRect(rand(w), rand(h), rand(1, 3), rand(2, 8)); }
      // oil + tire streaks
      const tg = g.createLinearGradient(0, 0, w, 0);
      tg.addColorStop(0, 'rgba(0,0,0,.25)'); tg.addColorStop(.2, 'rgba(0,0,0,0)'); tg.addColorStop(.34, 'rgba(0,0,0,.16)'); tg.addColorStop(.5, 'rgba(0,0,0,0)');
      tg.addColorStop(.66, 'rgba(0,0,0,.16)'); tg.addColorStop(.8, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(0,0,0,.25)');
      g.fillStyle = tg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 22; i++) { g.strokeStyle = 'rgba(10,8,10,' + rand(.15, .4) + ')'; g.lineWidth = rand(2, 8); const x = rand(w), y = rand(h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-10, 10), y + rand(40, 180)); g.stroke(); }
      // worn edge lines
      ['#e9d9bb', '#e9d9bb'].forEach((c, i) => { g.fillStyle = c; g.globalAlpha = .82; const x = i === 0 ? 13 : w - 20; g.fillRect(x, 0, 7, h); for (let k = 0; k < 14; k++) { g.fillStyle = '#2b252c'; g.fillRect(x + rand(-1, 2), rand(h), rand(3, 8), rand(10, 40)); } g.globalAlpha = 1; });
      // dashed amber centre line
      for (let y = 0; y < h; y += 256) { g.fillStyle = '#e8b04c'; g.fillRect(w / 2 - 5, y + 40, 10, 120); }
      g.fillStyle = 'rgba(255,190,120,.05)'; g.fillRect(0, 0, w, h);
    }, [1, 9]);
    TEX.glow = radialGlowTex('rgba(255,255,255,1)', 'rgba(255,255,255,.55)');
    TEX.blob = radialGlowTex('rgba(0,0,0,.62)', 'rgba(0,0,0,.42)');
    TEX.ember = radialGlowTex('rgba(255,245,220,1)', 'rgba(255,170,80,.65)');
    // date palm silhouette billboard
    TEX.palm = canvasTex(256, 440, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const cx = 122, cy = 150;
      // trunk
      g.fillStyle = '#3c2a21';
      g.beginPath(); g.moveTo(112, 440); g.quadraticCurveTo(132, 300, 114, cy + 6); g.lineTo(132, cy + 6); g.quadraticCurveTo(150, 300, 138, 440); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,170,110,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(114, 438); g.quadraticCurveTo(132, 300, 116, cy + 8); g.stroke();
      g.strokeStyle = 'rgba(20,12,10,.5)'; g.lineWidth = 3;
      for (let y = 180; y < 438; y += 26) { g.beginPath(); g.moveTo(114 + (y - 150) * .02, y); g.lineTo(134 + (y - 150) * .02, y - 6); g.stroke(); }
      // fronds
      const fronds = [[-1, 9], [-1, 5], [-1, 1.5], [-1, -2], [-.72, 6.2], [-.4, -4], [0, 8.2], [.35, 5.2], [.72, 8.5], [1, 4.5], [.92, 0], [-.95, 2.8]];
      fronds.forEach(([dirx, lift], idx) => {
        const len = 118 - Math.abs(dirx) * 16 + (idx % 3) * 8;
        const ex = cx + dirx * len, ey = cy - lift * 8 + Math.abs(dirx) * 46;
        const mx = cx + dirx * len * .55, my = cy - 52 - lift * 3;
        const dark = idx % 2 === 0;
        g.strokeStyle = dark ? '#243724' : '#31492f'; g.lineWidth = 6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
        // leaflets
        g.strokeStyle = dark ? 'rgba(46,72,46,.95)' : 'rgba(74,104,62,.9)'; g.lineWidth = 4;
        for (let k = 1; k <= 9; k++) {
          const t = k / 10;
          const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * ex;
          const py = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * my + t * t * ey;
          const ll = 34 * Math.sin(Math.PI * Math.min(1, t + .15)) + 8;
          g.beginPath(); g.moveTo(px, py); g.lineTo(px + dirx * 6 + (k % 2 ? -4 : 5), py + ll * .78); g.stroke();
          g.beginPath(); g.moveTo(px, py); g.lineTo(px - dirx * 6 + (k % 2 ? 5 : -4), py + ll * .62); g.stroke();
        }
        g.strokeStyle = 'rgba(255,170,105,.22)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my - 2, ex, ey - 1); g.stroke();
      });
      g.fillStyle = '#2b2019'; g.beginPath(); g.arc(cx, cy + 2, 11, 0, TAU); g.fill();
    });
    TEX.palm.wrapS = TEX.palm.wrapT = THREE.ClampToEdgeWrapping;
    // flag texture
    const fc = makeCanvas(1024, 683); drawIraqFlag(fc.getContext('2d'), 1024, 683);
    flagTex = new THREE.CanvasTexture(fc); flagTex.colorSpace = THREE.SRGBColorSpace; flagTex.anisotropy = 8;
  }

  function buildSky() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 18), new THREE.MeshBasicMaterial({ map: TEX.sky, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.renderOrder = -10; scene.add(sky);
    // low sun + glow
    const mkSun = (x, y, z, sx, sy, color, op) => {
      const m = new THREE.SpriteMaterial({ map: TEX.glow, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const s = new THREE.Sprite(m); s.position.set(x, y, z); s.scale.set(sx, sy, 1); scene.add(s); return s;
    };
    mkSun(-46, 34, -258, 96, 96, 0xff7c3e, .55);
    mkSun(-46, 34, -257, 42, 42, 0xffb463, .8);
    mkSun(-46, 34, -256, 15, 15, 0xfff1cf, 1);
    // faint stars high in the indigo
    const starGeo = new THREE.BufferGeometry(); const pts = [];
    for (let i = 0; i < 90; i++) {
      const az = rand(-.8, .8), el = rand(.42, 1.2), R = 275;
      pts.push(Math.sin(az) * Math.cos(el) * R, Math.sin(el) * R, -Math.cos(az) * Math.cos(el) * R);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffe6cf, size: 1.6, sizeAttenuation: true, transparent: true, opacity: .75, fog: false, depthWrite: false }));
    scene.add(stars);
  }

  function buildTerrain() {
    // sand plain
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 560), new THREE.MeshLambertMaterial({ map: TEX.sand }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -130); scene.add(ground);
    // highway
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11, 400), new THREE.MeshLambertMaterial({ map: TEX.road }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, .03, -135); scene.add(road);
    // road shoulders (dusty strips)
    const shoulderMat = new THREE.MeshLambertMaterial({ color: 0x8d5c3f });
    [-6.7, 6.7].forEach(x => { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 400), shoulderMat); s.rotation.x = -Math.PI / 2; s.position.set(x, .02, -135); scene.add(s); });
    // dunes
    const duneMat = new THREE.MeshLambertMaterial({ color: 0xa56d49 });
    const duneGeo = new THREE.SphereGeometry(1, 18, 10);
    [[-30, -18, 22, 4.4, 14], [29, -30, 25, 5.2, 15], [-38, -62, 32, 6.5, 19], [40, -78, 34, 6, 20], [-19, -100, 20, 4.2, 14], [22, -112, 26, 5, 16], [-46, -128, 36, 7, 22], [48, -140, 38, 7.5, 24]].forEach(([x, z, sx, sy, sz]) => {
      const d = new THREE.Mesh(duneGeo, duneMat); d.position.set(x, -sy * .22, z); d.scale.set(sx, sy, sz); scene.add(d);
    });
    // distant mesas fading into haze
    const mesaMat = new THREE.MeshBasicMaterial({ color: 0x472a3d, fog: true });
    [[-62, -188, 34, 24], [-18, -205, 26, 17], [30, -200, 40, 21], [82, -184, 32, 27]].forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5, 1), mesaMat); m.position.set(x, h / 2 - 1, z); m.rotation.y = rand(TAU); m.scale.z = .55; scene.add(m);
    });
    // date palms (billboard planes)
    const palmMat = new THREE.MeshLambertMaterial({ map: TEX.palm, alphaTest: .28, side: THREE.DoubleSide, transparent: false, emissive: 0x1c1410, emissiveIntensity: .5 });
    const palmGeo = new THREE.PlaneGeometry(1, 1);
    [[-13.5, -14, 10.5], [-18, -32, 12.5], [-11.5, -47, 9.5], [-24, -60, 13], [-9.6, -74, 10], [15, -20, 11], [20, -40, 13.5], [13, -56, 10.5], [26, -74, 14], [-30, -95, 15], [32, -104, 15.5], [10.4, -86, 9]].forEach(([x, z, h], i) => {
      const p = new THREE.Mesh(palmGeo, palmMat); p.position.set(x, h / 2, z); p.scale.set(h * .62, h, 1); p.rotation.y = (i % 2 ? -1 : 1) * rand(.05, .32); scene.add(p);
    });
    // a few desert scrub tufts
    const scrubMat = new THREE.MeshLambertMaterial({ color: 0x6e5a3c });
    const scrubGeo = new THREE.ConeGeometry(.5, .55, 5);
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, x = side * rand(8.5, 26), z = rand(-110, 10);
      const s = new THREE.Mesh(scrubGeo, scrubMat); s.position.set(x, .22, z); s.scale.setScalar(rand(.6, 1.5)); scene.add(s);
    }
  }

  function buildCheckpoint() {
    // concrete jersey barriers across the road (gap in the middle)
    const bodyGeo = new THREE.BoxGeometry(1.5, .92, .5); const baseGeo = new THREE.BoxGeometry(1.5, .34, .92);
    const cMat = new THREE.MeshLambertMaterial({ color: 0xbaa78f }); const cMat2 = new THREE.MeshLambertMaterial({ color: 0xa08e78 });
    const bx = [-6.0, -4.4, -2.8, -1.45, 1.45, 2.8, 4.4, 6.0], bz = -1.85;
    const body = new THREE.InstancedMesh(bodyGeo, cMat, bx.length); const base = new THREE.InstancedMesh(baseGeo, cMat2, bx.length);
    const dummy = new THREE.Object3D();
    bx.forEach((x, i) => {
      dummy.position.set(x, .63, bz); dummy.rotation.y = 0; dummy.updateMatrix(); body.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, .17, bz); dummy.updateMatrix(); base.setMatrixAt(i, dummy.matrix);
    });
    scene.add(body, base);
    // red/white hazard chevrons on the four central barriers — small boxes
    const stripeRed = new THREE.MeshLambertMaterial({ color: 0xc5372c, emissive: 0x3a0e0a, emissiveIntensity: .6 });
    const stripeWhite = new THREE.MeshLambertMaterial({ color: 0xf0e6d2, emissive: 0x3a2f22, emissiveIntensity: .4 });
    [-4.4, -2.8, 2.8, 4.4].forEach((x, i) => {
      for (let k = 0; k < 3; k++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(.42, .5, .03), (k + i) % 2 ? stripeRed : stripeWhite);
        st.position.set(x - .5 + k * .5, .62, bz + .265); scene.add(st);
      }
    });
    // sandbag clusters flanking the road
    const bagGeo = new THREE.BoxGeometry(.86, .36, .5);
    const bagMat = new THREE.MeshLambertMaterial({ color: 0xb5976a });
    const bags = [[-7.6, -.8], [-7.0, -1.0], [-7.9, -1.05], [7.6, -.8], [7.0, -1.0], [7.9, -1.05], [-5.5, 2.1], [5.6, 2.2]];
    const rows = []; bags.forEach(([cx, cz], ci) => {
      const n = ci >= 6 ? 2 : 3;
      for (let r = 0; r < 3; r++) {
        const cnt = n - r;
        for (let k = 0; k < cnt; k++) {
          rows.push([cx + (k - (cnt - 1) / 2) * .88, .19 + r * .34, cz + (r % 2 ? .04 : -.04), (ci * 7 + r + k) % 2 ? .08 : -.08]);
        }
      }
    });
    const bagMesh = new THREE.InstancedMesh(bagGeo, bagMat, rows.length);
    rows.forEach(([x, y, z, ry], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.updateMatrix(); bagMesh.setMatrixAt(i, dummy.matrix); });
    scene.add(bagMesh);

    // checkpoint guard tower on the right
    const tower = new THREE.Group(); tower.position.set(6.9, 0, -9.5); scene.add(tower);
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x4a332c }); const woodDark = new THREE.MeshLambertMaterial({ color: 0x2e201d });
    const legGeo = new THREE.CylinderGeometry(.09, .12, 4.7, 6);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const leg = new THREE.Mesh(legGeo, woodMat); leg.position.set(sx, 2.35, sz); leg.rotation.z = -sx * .045; leg.rotation.x = sz * .045; tower.add(leg); });
    const braceGeo = new THREE.BoxGeometry(.09, 3.1, .09);
    [[-1, 0, .62], [1, 0, -.62], [0, -1, 0]].forEach(([sx, sz, rz], i) => { const b = new THREE.Mesh(braceGeo, woodDark); b.position.set(sx, 1.9, sz); b.rotation.z = rz + (i === 2 ? 0 : 0); if (i === 2) b.rotation.x = .62; tower.add(b); });
    const plat = new THREE.Mesh(new THREE.BoxGeometry(2.9, .2, 2.9), woodMat); plat.position.y = 4.75; tower.add(plat);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.3, .16, 3.3), new THREE.MeshLambertMaterial({ color: 0x3b3a2f })); roof.position.y = 6.75; tower.add(roof);
    const postGeo = new THREE.BoxGeometry(.1, 1.9, .1);
    [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([sx, sz]) => { const p = new THREE.Mesh(postGeo, woodMat); p.position.set(sx, 5.75, sz); tower.add(p); });
    // canvas walls of the cabin (four sides)
    const canvasMat = new THREE.MeshLambertMaterial({ color: 0x6b5d45 });
    const wallF = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, .1), canvasMat); wallF.position.set(0, 5.25, 1.3); tower.add(wallF);
    const wallB = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, .1), canvasMat); wallB.position.set(0, 5.25, -1.3); tower.add(wallB);
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.0, 2.6), canvasMat); wallL.position.set(-1.3, 5.25, 0); tower.add(wallL);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.0, 2.6), canvasMat); wallR.position.set(1.3, 5.25, 0); tower.add(wallR);
    // warm lantern glow in the cabin + emitter
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd28a })); lamp.position.set(-.4, 6.1, .2); tower.add(lamp);
    const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffb45e, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); lampGlow.position.set(-.4, 6.1, .35); lampGlow.scale.set(2.6, 2.6, 1); tower.add(lampGlow);
    // ladder
    for (let i = 0; i < 2; i++) { const rail = new THREE.Mesh(new THREE.BoxGeometry(.06, 5, .06), woodDark); rail.position.set(-.35 + i * .7, 2.5, 1.62); tower.add(rail); }
    for (let i = 0; i < 9; i++) { const rung = new THREE.Mesh(new THREE.BoxGeometry(.7, .05, .05), woodMat); rung.position.set(0, .5 + i * .52, 1.62); tower.add(rung); }
    // emitter strip
    const lens = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a8 })); lens.position.set(-1.5, 4.2, .9); tower.add(lens);
    const beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffc06a, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); beam.position.set(-1.5, 4.2, 1.0); beam.scale.set(2.2, 2.2, 1); tower.add(beam);

    // military crates & fuel drums on the left flank
    const crateMat = new THREE.MeshLambertMaterial({ color: 0x6d5a3a }); const crateDark = new THREE.MeshLambertMaterial({ color: 0x4f4129 });
    [[-7.9, .42, .6, 1.2, .84, .9, .2], [-7.6, 1.2, .55, .9, .72, .8, -.15], [-6.9, .36, 1.0, 1.0, .72, .8, .1]].forEach(([x, y, z, w, h, d, ry]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateMat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.03, .09, d * 1.03), crateDark); lid.position.set(x, y + h / 2 + .03, z); lid.rotation.y = ry; scene.add(lid); });
    const drumGeo = new THREE.CylinderGeometry(.42, .42, 1.05, 12);
    [[8.0, .53, .4, 0x9e3d2c], [8.6, .53, 1.0, 0x5a5a60], [7.7, .53, 1.1, 0x9e3d2c]].forEach(([x, y, z, col]) => { const d = new THREE.Mesh(drumGeo, new THREE.MeshLambertMaterial({ color: col })); d.position.set(x, y, z); scene.add(d); });

    // two Iraqi flags (hero flag left, companion right)
    FLAGS.push(createFlagRig({ poleX: -6.6, poleZ: -1.15, poleH: 12.4, flagW: 6.5, flagH: 4.33, dir: 1, phase: 0, topGap: .35 }));
    FLAGS.push(createFlagRig({ poleX: 5.35, poleZ: -1.65, poleH: 8.4, flagW: 3.5, flagH: 2.33, dir: -1, phase: 1.9, topGap: .28 }));
  }

  function createFlagRig({ poleX, poleZ, poleH, flagW, flagH, dir, phase, topGap }) {
    const grp = new THREE.Group(); scene.add(grp);
    const poleMat = new THREE.MeshLambertMaterial({ color: 0xd6cbbd });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.065, .11, poleH, 8), poleMat); pole.position.set(poleX, poleH / 2, poleZ); grp.add(pole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), new THREE.MeshLambertMaterial({ color: 0xe8b45a, emissive: 0x6b4312, emissiveIntensity: .6 })); finial.position.set(poleX, poleH + .1, poleZ); grp.add(finial);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, .55, 1.0), new THREE.MeshLambertMaterial({ color: 0x8e7d69 })); base.position.set(poleX, .275, poleZ); grp.add(base);
    const segX = 24, segY = 12;
    const geo = new THREE.PlaneGeometry(flagW, flagH, segX, segY);
    geo.translate((flagW / 2) * dir, 0, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide, emissive: 0x6e4a30, emissiveIntensity: .5 }));
    mesh.position.set(poleX, poleH - topGap - flagH / 2, poleZ + .02);
    mesh.frustumCulled = false;
    grp.add(mesh);
    const pos = geo.attributes.position; const baseXY = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { baseXY[i * 2] = pos.getX(i); baseXY[i * 2 + 1] = pos.getY(i); }
    const rig = { grp, mesh, geo, pos, baseXY, count: pos.count, flagW, flagH, dir, phase, amp: flagW / 6.5 };
    rig.wave = (t) => {
      const amp = rig.amp;
      for (let i = 0; i < rig.count; i++) {
        const bx = baseXY[i * 2], by = baseXY[i * 2 + 1];
        const u = (bx * dir) / flagW;
        const w = Math.sin(u * 6.4 - t * 3.6 + phase + (by / flagH) * 1.5);
        const w2 = Math.sin(u * 13.2 - t * 5.8 + phase * 1.7 + (by / flagH) * 3.1);
        const zoff = (w * .52 + w2 * .15) * amp * Math.pow(u, .82) + .12 * amp * u;
        pos.setXYZ(i, bx, by - u * u * .32 * amp, zoff);
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
    };
    rig.wave(phase);
    return rig;
  }

  function initThree() {
    shell = document.querySelector('.game-shell');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x1a1224, 1);
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xb5674c, 60, 245);
    camera = new THREE.PerspectiveCamera(68, 1, .1, 700);
    camera.position.set(0, 9, 21);
    // lights: warm low sun from the camera side, cool violet sky fill
    scene.add(new THREE.HemisphereLight(0xffb47c, 0x2c1a2c, 1.55));
    const key = new THREE.DirectionalLight(0xffb176, 2.5); key.position.set(-36, 30, 42); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7a68c4, .75); rim.position.set(34, 22, -40); scene.add(rim);
    const lampL = new THREE.PointLight(0xffa25a, 26, 22, 1.7); lampL.position.set(-4.2, 3.4, -2.6); scene.add(lampL);
    const lampR = new THREE.PointLight(0xffab62, 22, 20, 1.7); lampR.position.set(4.6, 3.0, -2.2); scene.add(lampR);
    buildTextures();
    buildSky();
    buildTerrain();
    buildCheckpoint();
    // dusk haze sprites near the road for atmosphere
    for (let i = 0; i < 5; i++) {
      const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xff9a5e, transparent: true, opacity: rand(.05, .11), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      haze.position.set(rand(-26, 26), rand(2, 6), rand(-120, -55)); haze.scale.set(rand(34, 58), rand(10, 18), 1); scene.add(haze);
    }
  }

  function resize() {
    if (!renderer) return;
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.quality === 'high' ? 2 : 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // widen slightly on very tall phones so the road stays generous
    camera.fov = w / h < .5 ? 72 : 68;
    camera.updateProjectionMatrix();
  }
  function setQuality(q) {
    if (!renderer) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : 1));
  }

  // ===========================================================================
  // 3D soldiers — squad, player and Crimson Column hostiles
  // ===========================================================================
  const GEO = {}, MAT = {};
  const matCache = new Map();
  function lam(hex, emissiveHex, emI = .5) {
    const key = hex + '|' + (emissiveHex || 0) + '|' + emI;
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: hex });
      if (emissiveHex) { m.emissive = new THREE.Color(emissiveHex); m.emissiveIntensity = emI; }
      matCache.set(key, m);
    }
    return m;
  }
  const _dummy = { o: null };
  function initCharacterAssets() {
    GEO.leg = new THREE.BoxGeometry(.27, .8, .3);
    GEO.boot = new THREE.BoxGeometry(.3, .2, .44);
    GEO.knee = new THREE.BoxGeometry(.29, .2, .12);
    GEO.torso = new THREE.BoxGeometry(.68, .7, .38);
    GEO.vest = new THREE.BoxGeometry(.76, .46, .46);
    GEO.vestBig = new THREE.BoxGeometry(.86, .56, .56);
    GEO.belt = new THREE.BoxGeometry(.72, .12, .42);
    GEO.pouch = new THREE.BoxGeometry(.18, .2, .1);
    GEO.pad = new THREE.BoxGeometry(.3, .16, .42);
    GEO.pack = new THREE.BoxGeometry(.5, .54, .24);
    GEO.roll = new THREE.CylinderGeometry(.1, .1, .56, 8);
    GEO.antenna = new THREE.CylinderGeometry(.015, .015, .8, 4);
    GEO.antTip = new THREE.SphereGeometry(.045, 6, 5);
    GEO.scarf = new THREE.TorusGeometry(.21, .085, 6, 14);
    GEO.head = new THREE.SphereGeometry(.23, 10, 8);
    GEO.hair = new THREE.SphereGeometry(.245, 8, 6, 0, TAU, 0, Math.PI * .55);
    GEO.helmet = new THREE.SphereGeometry(.29, 12, 8, 0, TAU, 0, Math.PI * .58);
    GEO.brim = new THREE.CylinderGeometry(.31, .1, .13, 12);
    GEO.crest = new THREE.BoxGeometry(.1, .22, .42);
    GEO.wrap = new THREE.BoxGeometry(.38, .2, .2);
    GEO.drape = new THREE.BoxGeometry(.56, .42, .2);
    GEO.arm = new THREE.BoxGeometry(.2, .6, .22);
    GEO.hand = new THREE.SphereGeometry(.1, 6, 5);
    GEO.gunBody = new THREE.BoxGeometry(.09, .14, .62);
    GEO.gunBodyHeavy = new THREE.BoxGeometry(.13, .19, .8);
    GEO.gunBarrel = new THREE.CylinderGeometry(.032, .032, 1, 6); GEO.gunBarrel.rotateX(Math.PI / 2);
    GEO.gunBarrelHeavy = new THREE.CylinderGeometry(.048, .048, 1, 6); GEO.gunBarrelHeavy.rotateX(Math.PI / 2);
    GEO.gunStock = new THREE.BoxGeometry(.08, .17, .3);
    GEO.mag = new THREE.BoxGeometry(.07, .26, .13);
    GEO.ammoBox = new THREE.BoxGeometry(.2, .26, .28);
    GEO.scope = new THREE.CylinderGeometry(.055, .055, .36, 6); GEO.scope.rotateX(Math.PI / 2);
    GEO.tube = new THREE.CylinderGeometry(.075, .075, 1, 8); GEO.tube.rotateX(Math.PI / 2);
    GEO.warhead = new THREE.ConeGeometry(.14, .34, 8); GEO.warhead.rotateX(-Math.PI / 2);
    GEO.tank = new THREE.CylinderGeometry(.17, .17, .66, 10);
    GEO.tankBand = new THREE.CylinderGeometry(.185, .185, .08, 10);
    GEO.shadow = new THREE.PlaneGeometry(1, 1);
    GEO.sash = new THREE.BoxGeometry(.1, .86, .5);
    MAT.shadow = new THREE.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false, opacity: .85 });
    MAT.gunMetal = new THREE.MeshLambertMaterial({ color: 0x242126 });
    MAT.gunWood = new THREE.MeshLambertMaterial({ color: 0x5a3a24 });
  }

  const GUN_SPECS = {
    rifle:  { len: .5,  tip: -.92, y: .02 },
    smg:    { len: .28, tip: -.66, y: .02 },
    lmg:    { len: .66, tip: -1.02, y: .03 },
    sniper: { len: .9,  tip: -1.2, y: .02 },
    rpg:    { len: .0,  tip: -1.16, y: .1 }
  };

  function makeRig(style) {
    const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
    const scale = style.scale || 1;
    const shadow = new THREE.Mesh(GEO.shadow, MAT.shadow); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .045; shadow.scale.setScalar(1.5 * scale); root.add(shadow);
    const mU = lam(style.uniform), mV = lam(style.vest), mS = lam(style.skin), mH = lam(style.helmet == null ? 0x1a1416 : style.helmet), mB = lam(style.boot || 0x2a201d), mDark = MAT.gunMetal;
    // legs
    const mkLeg = (x) => {
      const g = new THREE.Group(); g.position.set(x, .86, 0); body.add(g);
      const leg = new THREE.Mesh(GEO.leg, mU); leg.position.y = -.36; g.add(leg);
      const boot = new THREE.Mesh(GEO.boot, mB); boot.position.set(0, -.77, -.07); g.add(boot);
      const knee = new THREE.Mesh(GEO.knee, mV); knee.position.set(0, -.42, -.14); g.add(knee);
      return g;
    };
    const legL = mkLeg(-.19), legR = mkLeg(.19);
    // torso + vest + belt
    const torso = new THREE.Mesh(GEO.torso, mU); torso.position.y = 1.25; body.add(torso);
    const vest = new THREE.Mesh(style.heavy ? GEO.vestBig : GEO.vest, mV); vest.position.y = 1.27; body.add(vest);
    const belt = new THREE.Mesh(GEO.belt, mDark); belt.position.y = .94; body.add(belt);
    // pouches on the chest (front = -Z)
    [-.22, 0, .22].forEach(px => { const p = new THREE.Mesh(GEO.pouch, lam(style.pouch || style.vest)); p.position.set(px, 1.2, style.heavy ? -.31 : -.26); body.add(p); });
    if (style.armor) { [-.43, .43].forEach(x => { const p = new THREE.Mesh(GEO.pad, lam(style.armorColor || 0x3a3138)); p.position.set(x, 1.61, 0); body.add(p); }); }
    if (style.pack) {
      const pk = new THREE.Mesh(GEO.pack, lam(style.packColor || 0x6f6a4c)); pk.position.set(0, 1.3, .31); body.add(pk);
      const roll = new THREE.Mesh(GEO.roll, lam(style.rollColor || 0x8a7c59)); roll.position.set(0, 1.66, .3); roll.rotation.z = Math.PI / 2; body.add(roll);
      if (style.antenna) {
        const ant = new THREE.Mesh(GEO.antenna, mDark); ant.position.set(.17, 1.92, .36); body.add(ant);
        const tip = new THREE.Mesh(GEO.antTip, lam(0xc9433a, 0xc9433a, .9)); tip.position.set(.17, 2.33, .36); body.add(tip);
      }
    }
    if (style.sash) { const s = new THREE.Mesh(GEO.sash, lam(style.sash, style.sash, .25)); s.position.set(0, 1.28, -.01); s.rotation.z = .75; s.scale.set(1, 1, style.heavy ? 1.25 : .98); body.add(s); }
    if (style.scarf) { const sc = new THREE.Mesh(GEO.scarf, lam(style.scarf, style.scarf, .22)); sc.position.set(0, 1.61, .02); sc.rotation.x = Math.PI / 2; body.add(sc); }
    if (style.coat) {
      const coat = new THREE.Mesh(GEO.drape, lam(style.coat, style.coat, .15)); coat.position.set(0, 1.14, .3); coat.scale.set(1.5, 1.5, .42); body.add(coat);
      const trim = new THREE.Mesh(GEO.pad, lam(style.trim || 0xe3b25a, style.trim || 0xe3b25a, .45)); trim.position.set(0, 1.63, .26); trim.scale.set(3.0, .36, 1.0); body.add(trim);
    }
    // head & headgear
    const head = new THREE.Mesh(GEO.head, mS); head.position.y = 1.84; body.add(head);
    if (style.helmet != null) {
      const helmet = new THREE.Mesh(GEO.helmet, mH); helmet.position.y = 1.88; body.add(helmet);
      const brim = new THREE.Mesh(GEO.brim, lam(style.helmetBand || style.helmet, style.helmet, .1)); brim.position.y = 1.94; brim.scale.set(.98, .5, 1.06); body.add(brim);
    } else { const hair = new THREE.Mesh(GEO.hair, mH); hair.position.y = 1.87; body.add(hair); }
    if (style.crest) { const c = new THREE.Mesh(GEO.crest, lam(style.crest, style.crest, .45)); c.position.set(0, 2.13, .02); body.add(c); }
    if (style.wrap) { const w = new THREE.Mesh(GEO.wrap, lam(style.wrap)); w.position.set(0, 1.75, -.13); body.add(w); const dr = new THREE.Mesh(GEO.drape, lam(style.drape || style.wrap)); dr.position.set(0, 1.66, .17); dr.scale.set(.86, .66, 1); body.add(dr); }
    if (style.hood) { const hood = new THREE.Mesh(GEO.helmet, mH); hood.position.set(0, 1.86, .06); hood.scale.set(1.08, 1.05, 1.12); hood.rotation.x = .14; body.add(hood); }
    if (style.headset) {
      [-.26, .26].forEach(x => { const cup = new THREE.Mesh(GEO.pouch, mDark); cup.position.set(x, 1.86, 0); cup.scale.set(.55, 1.05, 1.15); body.add(cup); });
    }
    // arms
    const mkArm = (x, side) => {
      const g = new THREE.Group(); g.position.set(x, 1.52, 0); body.add(g);
      const a = new THREE.Mesh(GEO.arm, mU); a.position.y = -.28; g.add(a);
      const hand = new THREE.Mesh(GEO.hand, mS); hand.position.y = -.6; g.add(hand);
      return g;
    };
    const armL = mkArm(-.45, -1), armR = mkArm(.45, 1);
    armL.rotation.set(1.16, 0, .24); armR.rotation.set(.96, 0, -.2);
    // rifle / launcher group
    const gun = new THREE.Group(); gun.position.set(.2, 1.33, -.36); body.add(gun);
    const spec = GUN_SPECS[style.gun || 'rifle'];
    if (style.gun === 'rpg') {
      const tube = new THREE.Mesh(GEO.tube, lam(0x4b4a3a)); tube.scale.z = 1.15; tube.position.set(0, .12, -.16); gun.add(tube);
      const wh = new THREE.Mesh(GEO.warhead, lam(0x7f3026, 0x3a0f0a, .4)); wh.position.set(0, .12, -.95); gun.add(wh);
      const grip = new THREE.Mesh(GEO.gunStock, mDark); grip.position.set(0, -.04, .1); grip.scale.set(.7, .7, .6); gun.add(grip);
    } else if (style.gun === 'lmg') {
      const b = new THREE.Mesh(GEO.gunBodyHeavy, MAT.gunMetal); b.position.set(0, 0, -.08); gun.add(b);
      const barrel = new THREE.Mesh(GEO.gunBarrelHeavy, mDark); barrel.scale.z = spec.len; barrel.position.set(0, spec.y, -.4 - spec.len / 2); gun.add(barrel);
      const box = new THREE.Mesh(GEO.ammoBox, lam(0x4c4a3c)); box.position.set(0, -.2, -.08); gun.add(box);
    } else {
      const b = new THREE.Mesh(GEO.gunBody, style.gun === 'sniper' ? MAT.gunMetal : (style.gun === 'smg' ? mDark : (style.wood ? MAT.gunWood : MAT.gunMetal))); b.position.set(0, 0, -.08); gun.add(b);
      const barrel = new THREE.Mesh(GEO.gunBarrel, mDark); barrel.scale.z = spec.len; barrel.position.set(0, spec.y, -.4 - spec.len / 2); gun.add(barrel);
      if (style.gun !== 'smg') { const stock = new THREE.Mesh(GEO.gunStock, style.wood ? MAT.gunWood : mDark); stock.position.set(0, -.02, .3); gun.add(stock); }
      const mag = new THREE.Mesh(GEO.mag, mDark); mag.position.set(0, -.14, -.06); mag.rotation.x = style.gun === 'sniper' ? 0 : -.2; gun.add(mag);
      if (style.gun === 'sniper') { const scope = new THREE.Mesh(GEO.scope, mDark); scope.position.set(0, .14, -.08); gun.add(scope); }
    }
    const muzzle = new THREE.Object3D(); muzzle.position.set(0, spec.y + (style.gun === 'rpg' ? .1 : 0), spec.tip); gun.add(muzzle);
    // Iraqi flag patch on the left shoulder
    if (style.patch) {
      const patchMat = new THREE.MeshBasicMaterial({ map: flagTex || null, color: flagTex ? 0xffffff : 0xce1126 });
      if (!flagTex) patchMat.color = new THREE.Color(0xce1126);
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(.24, .16), patchMat); patch.position.set(-.56, 1.42, .02); patch.rotation.y = -Math.PI / 2; body.add(patch);
    }
    // explosive tank for the suicide bomber (own material for pulsing emissive)
    let tankMat = null;
    if (style.tank) {
      tankMat = new THREE.MeshLambertMaterial({ color: 0xc2452a, emissive: 0xff5a22, emissiveIntensity: 1.0 });
      const t = new THREE.Mesh(GEO.tank, tankMat); t.position.set(0, 1.3, .34); body.add(t);
      const b1 = new THREE.Mesh(GEO.tankBand, lam(0x241a1c)); b1.position.set(0, 1.46, .34); body.add(b1);
      const b2 = new THREE.Mesh(GEO.tankBand, lam(0x241a1c)); b2.position.set(0, 1.14, .34); body.add(b2);
      const cap = new THREE.Mesh(GEO.antTip, tankMat); cap.position.set(0, 1.66, .34); body.add(cap);
    }
    body.scale.setScalar(scale);
    root.userData = { body, legL, legR, armL, armR, gun, muzzle, shadow, tankMat, style, scale };
    return root;
  }

  const SOLDIER = {
    player: { uniform: 0xb99a63, vest: 0x7d6640, skin: 0xc98f63, helmet: 0x6c6843, scarf: 0xc9433a, pack: true, packColor: 0x776446, rollColor: 0x8f7f5c, patch: true, gun: 'rifle', scale: 1.07, wood: true },
    radio:  { uniform: 0xa98b5c, vest: 0x6c6144, skin: 0xb07a52, helmet: 0x55543e, scarf: 0xb6423a, pack: true, packColor: 0x5d5a45, antenna: true, headset: true, patch: true, gun: 'rifle', scale: 1.02 },
    hammer: { uniform: 0x90784a, vest: 0x4e4a32, skin: 0xa16c47, helmet: 0x5e5a3c, scarf: 0x2e2a22, pack: true, packColor: 0x54503a, heavy: true, patch: true, gun: 'lmg', scale: 1.14 },
    ghost:  { uniform: 0xa38a5e, vest: 0x5f5842, skin: 0xd6a077, helmet: 0x8d7250, wrap: 0xc2a678, drape: 0x7e6846, hood: true, scarf: 0x8e7450, patch: true, gun: 'sniper', scale: 1.0 },
    // Crimson Column hostiles
    rifleman:  { uniform: 0x45303a, vest: 0x6f252c, helmet: 0x241c24, helmetBand: 0x8a2a2a, skin: 0xa9784f, gun: 'rifle', scale: 1.0, sash: 0x8c2a2b },
    runner:    { uniform: 0x5a3a3c, vest: 0x7a2b2b, helmet: null, skin: 0xb07a52, gun: 'smg', scale: .94, sash: 0xb13630 },
    flanker:   { uniform: 0x322a37, vest: 0x4b2130, helmet: 0x1c1820, helmetBand: 0x6e242c, skin: 0x9a6c48, gun: 'smg', scale: .99, sash: 0x7c2430 },
    gunner:    { uniform: 0x40303a, vest: 0x6a2429, helmet: 0x5b1d22, skin: 0xa06f4a, gun: 'lmg', heavy: true, scale: 1.1, armor: true, armorColor: 0x563039 },
    bomber:    { uniform: 0x4b3038, vest: 0xb03a27, helmet: 0x7a2220, skin: 0xb07d55, gun: 'smg', tank: true, scale: 1.04, sash: 0xd14a2c },
    heavy:     { uniform: 0x2f2b34, vest: 0x3c3a45, helmet: 0x232028, helmetBand: 0x9a2f2c, skin: 0x9c6d48, gun: 'lmg', armor: true, armorColor: 0x4b4654, heavy: true, scale: 1.24, sash: 0xa9322e, pack: false },
    commander: { uniform: 0x2a1f28, vest: 0x191218, helmet: 0x8e2428, helmetBand: 0xe3b25a, skin: 0xb4815a, gun: 'rifle', armor: true, armorColor: 0x5a1c22, coat: 0x8e2428, trim: 0xe3b25a, crest: 0xe3b25a, scale: 1.2, wood: true }
  };

  // ===========================================================================
  // Effects pool — tracers, muzzle flashes, explosions, sparks, airstrike jet
  // ===========================================================================
  const FX = { tracers: [], flashes: [], booms: [], sparks: null, jet: null, sparkCursor: 0 };
  function initEffects() {
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
      FX.tracers.push({ mesh, life: 0, max: .08 });
    }
    for (let i = 0; i < 18; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.visible = false; scene.add(sp);
      FX.flashes.push({ sp, life: 0, max: .09, size: 1, grow: 0 });
    }
    for (let i = 0; i < 9; i++) {
      const grp = new THREE.Group(); grp.visible = false; scene.add(grp);
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      const ring = new THREE.Mesh(new THREE.RingGeometry(.7, 1, 30), new THREE.MeshBasicMaterial({ color: 0xffc06a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.ember, color: 0xffc27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      grp.add(sphere, ring, spr);
      FX.booms.push({ grp, sphere, ring, spr, life: 0, max: .6, size: 3, y: .7 });
    }
    const N = 200;
    const geo = new THREE.BufferGeometry();
    const arr = new Float32Array(N * 3); for (let i = 0; i < N; i++) { arr[i * 3 + 1] = -100; }
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    FX.sparkPos = geo.attributes.position;
    FX.sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffb45a, size: .24, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
    FX.sparks.frustumCulled = false; scene.add(FX.sparks);
    FX.sparkV = new Float32Array(N * 3); FX.sparkLife = new Float32Array(N); FX.sparkMax = new Float32Array(N);
    // airstrike jet
    const jet = new THREE.Group(); jet.visible = false; scene.add(jet);
    const jetMat = new THREE.MeshBasicMaterial({ color: 0x1b1522 });
    const fus = new THREE.Mesh(new THREE.ConeGeometry(.55, 6, 6), jetMat); fus.rotation.x = -Math.PI / 2; jet.add(fus);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(7.4, .14, 1.5), jetMat); wing.position.set(0, -.05, 1.3); jet.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.1, 1.2), jetMat); tail.position.set(0, .5, 2.5); jet.add(tail);
    const stab = new THREE.Mesh(new THREE.BoxGeometry(2.8, .12, .8), jetMat); stab.position.set(0, 0, 2.6); jet.add(stab);
    [-1, 1].forEach(sx => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.ember, color: 0xff9a4a, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); g.position.set(sx * .32, 0, 3.1); g.scale.set(2.4, 1.6, 1); jet.add(g); });
    FX.jet = { grp: jet, active: false, t: 0, side: 1 };
  }

  const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
  function spawnTracer(from, to, color, width, life) {
    const tr = FX.tracers.find(t => t.life <= 0); if (!tr) return;
    _v1.subVectors(to, from); const len = _v1.length(); if (len < .01) return;
    tr.mesh.visible = true; tr.mesh.material.color.setHex(color || 0xffd27a);
    tr.mesh.position.copy(from).addScaledVector(_v1, .5);
    tr.mesh.lookAt(to); tr.mesh.scale.set(width || .07, width || .07, len);
    tr.life = tr.max = life || .08; tr.mesh.material.opacity = 1;
  }
  function spawnFlash(pos, color, size, life, grow) {
    const f = FX.flashes.find(x => x.life <= 0); if (!f) return;
    f.sp.visible = true; f.sp.position.copy(pos); f.sp.material.color.setHex(color || 0xffd27a);
    f.size = size || 1; f.life = f.max = life || .09; f.grow = grow || 0; f.sp.material.opacity = 1;
    f.sp.scale.set(f.size, f.size, 1);
  }
  function emitSparks(pos, count, power) {
    const N = FX.sparkLife.length;
    for (let n = 0; n < count; n++) {
      let idx = -1;
      for (let k = 0; k < N; k++) { const i = (FX.sparkCursor + k) % N; if (FX.sparkLife[i] <= 0) { idx = i; FX.sparkCursor = (i + 1) % N; break; } }
      if (idx < 0) return;
      FX.sparkPos.setXYZ(idx, pos.x, pos.y, pos.z);
      const a = rand(TAU), sp = rand(.25, 1) * (power || 4), up = rand(.3, 1) * power * .8;
      FX.sparkV[idx * 3] = Math.cos(a) * sp; FX.sparkV[idx * 3 + 1] = up; FX.sparkV[idx * 3 + 2] = Math.sin(a) * sp;
      FX.sparkLife[idx] = FX.sparkMax[idx] = rand(.3, .75);
    }
  }
  function spawnBoom(pos, size, opts = {}) {
    const b = FX.booms.find(x => x.life <= 0); if (!b) return;
    const y = pos.y || .6;
    b.grp.visible = true; b.grp.position.set(pos.x, y + (opts.lift || 0), pos.z);
    b.y = y; b.size = size || 3.4; b.life = b.max = opts.life || .62;
    b.sphere.material.color.setHex(opts.color || 0xff9a40); b.sphere.material.opacity = .95;
    b.ring.material.opacity = .85; b.spr.material.opacity = 1;
    b.sphere.position.y = 0; b.spr.position.y = 0; b.ring.position.y = -.6;
  }
  function updateEffects(dt) {
    for (const tr of FX.tracers) {
      if (tr.life <= 0) continue;
      tr.life -= dt; const k = Math.max(0, tr.life / tr.max);
      tr.mesh.material.opacity = k; if (tr.life <= 0) tr.mesh.visible = false;
    }
    for (const f of FX.flashes) {
      if (f.life <= 0) continue;
      f.life -= dt; const k = Math.max(0, f.life / f.max);
      f.sp.material.opacity = k; if (f.grow) { const s = f.size * (1 + (1 - k) * f.grow); f.sp.scale.set(s, s, 1); }
      if (f.life <= 0) f.sp.visible = false;
    }
    for (const b of FX.booms) {
      if (b.life <= 0) continue;
      b.life -= dt; if (b.life <= 0) { b.grp.visible = false; continue; }
      const k = 1 - b.life / b.max, inv = 1 - k;
      b.sphere.scale.setScalar(b.size * (.22 + k * .72));
      b.sphere.material.opacity = inv * inv * .9;
      b.sphere.position.y = k * b.size * .35;
      b.ring.scale.setScalar(b.size * (.35 + k * 2.1));
      b.ring.material.opacity = inv * .8;
      b.spr.scale.set(b.size * (1.4 + k * 2.6), b.size * (1.4 + k * 2.6), 1);
      b.spr.material.opacity = inv * inv;
    }
    const N = FX.sparkLife.length;
    for (let i = 0; i < N; i++) {
      if (FX.sparkLife[i] <= 0) continue;
      FX.sparkLife[i] -= dt;
      if (FX.sparkLife[i] <= 0) { FX.sparkPos.setY(i, -100); continue; }
      const x = FX.sparkPos.getX(i) + FX.sparkV[i * 3] * dt;
      let y = FX.sparkPos.getY(i) + FX.sparkV[i * 3 + 1] * dt;
      const z = FX.sparkPos.getZ(i) + FX.sparkV[i * 3 + 2] * dt;
      FX.sparkV[i * 3 + 1] -= 12 * dt;
      if (y < .06) { y = .06; FX.sparkV[i * 3 + 1] *= -.35; FX.sparkV[i * 3] *= .6; FX.sparkV[i * 3 + 2] *= .6; }
      FX.sparkPos.setXYZ(i, x, y, z);
    }
    FX.sparkPos.needsUpdate = true;
    if (FX.jet.active) {
      const j = FX.jet; j.t += dt;
      j.grp.position.z -= 150 * dt; j.grp.position.y = 15.5 - j.t * 2.2; j.grp.position.x -= j.side * 1.5 * dt;
      if (j.grp.position.z < -140) { j.active = false; j.grp.visible = false; }
    }
  }

  // ===========================================================================
  // Game state
  // ===========================================================================
  const ATTACK_Z = -2.75;
  const ENEMY_TYPES = {
    rifleman:  { hp: 1, speed: 3.4, score: 100, xr: [-4.2, 4.2], attack: 1 },
    runner:    { hp: 1, speed: 5.1, score: 120, xr: [-5.4, 5.4], attack: 1 },
    flanker:   { hp: 1, speed: 4.2, score: 140, xr: [0, 0], edge: true, attack: 1 },
    gunner:    { hp: 2, speed: 2.9, score: 180, xr: [-3.6, 3.6], stopZ: -13, attack: 1 },
    bomber:    { hp: 2, speed: 4.4, score: 220, xr: [-5.0, 5.0], attack: 2, explode: true },
    heavy:     { hp: 4, speed: 2.3, score: 270, xr: [-3.4, 3.4], attack: 2, armor: .72 },
    commander: { hp: 6, speed: 2.9, score: 700, xr: [-2.2, 2.2], attack: 2, armor: .8 }
  };
  const WAVE_WEIGHTS = {
    1: [['rifleman', 9]],
    2: [['rifleman', 6], ['runner', 2.2], ['gunner', 1.2]],
    3: [['rifleman', 5], ['runner', 2.4], ['flanker', 2.2], ['gunner', 1.4]],
    4: [['rifleman', 4.2], ['runner', 2.4], ['flanker', 2.2], ['bomber', 1.7], ['gunner', 1.3]],
    5: [['rifleman', 3.8], ['runner', 2.2], ['flanker', 2.2], ['bomber', 1.8], ['heavy', 1.7], ['gunner', 1.2]],
    6: [['rifleman', 3.2], ['runner', 2.2], ['flanker', 2.2], ['bomber', 2.0], ['heavy', 2.1], ['gunner', 1.2]],
    7: [['rifleman', 2.8], ['runner', 2.2], ['flanker', 2.4], ['bomber', 2.2], ['heavy', 2.4], ['gunner', 1.2]],
    8: [['rifleman', 2.4], ['runner', 2.0], ['flanker', 2.4], ['bomber', 2.6], ['heavy', 3.0], ['gunner', 1.2]]
  };
  const DIFF_COUNT = { recruit: .85, veteran: 1, hero: 1.12 };
  const ALLY_DEFS = [
    { key: 'hammer', x: -6.3, z: -.55 },
    { key: 'radio', x: -3.7, z: -.35 },
    { key: 'ghost', x: 4.05, z: -.35 }
  ];
  const G = {
    mode: 'menu', paused: false, time: 0, visT: 0,
    wave: 0, score: 0, lives: 3, maxLives: 3, kills: 0, shots: 0, hits: 0, wavesCleared: 0,
    enemies: [], dying: [], spawnQueue: [], waveTime: 0, waveActive: false, allSpawned: false,
    commander: null, pulse: 2, maxPulse: 2,
    firing: false, fireCd: 0, ammo: 14, reloadT: 0,
    aimYaw: 0, targetYaw: 0, target: null,
    shake: 0, timers: [], hitStreak: 0, lastKillT: -9,
    bestAtWaveStart: 0, newBestThisWave: false,
    director: { countMul: 1, trend: 'steady', dmgWave: 0 },
    player: { x: 0, z: 6, vx: 0, vz: 0, phase: 0, moveAmt: 0 },
    allyRigs: [], playerRig: null, recoil: 0, hurtT: 0,
    joystick: { active: false, id: null, x: 0, y: 0 },
    keys: {},
    advisor: { queue: [], until: 0, active: false, cur: null, cool: {} },
    toastUntil: 0, toast: null
  };

  // ===========================================================================
  // Rigs
  // ===========================================================================
  function initRigs() {
    G.playerRig = makeRig(SOLDIER.player); scene.add(G.playerRig); G.playerRig.position.set(0, 0, 6);
    G.allyRigs.length = 0;
    for (const d of ALLY_DEFS) {
      const rig = makeRig(SOLDIER[d.key]); scene.add(rig);
      rig.position.set(d.x, 0, d.z); rig.rotation.y = d.x < 0 ? -.1 : .1;
      G.allyRigs.push({ def: d, rig, u: rig.userData, phase: rand(TAU), fireT: rand(.6, 1.5), recoil: 0, aimYaw: rig.rotation.y });
    }
  }

  function makeCommanderLabel(text) {
    const c = makeCanvas(768, 136), g = c.getContext('2d');
    const ar = currentLang === 'ar';
    g.clearRect(0, 0, 768, 136);
    g.fillStyle = 'rgba(26,10,14,.88)'; roundRect(g, 8, 16, 752, 92, 46); g.fill();
    g.strokeStyle = 'rgba(255,146,96,.92)'; g.lineWidth = 5; roundRect(g, 8, 16, 752, 92, 46); g.stroke();
    g.fillStyle = 'rgba(255,146,96,.92)';
    g.beginPath(); g.moveTo(360, 116); g.lineTo(336, 130); g.lineTo(384, 130); g.closePath(); g.fill();
    // small crimson diamond mark
    g.fillStyle = '#e0433a'; g.beginPath(); g.moveTo(60, 62); g.lineTo(78, 44); g.lineTo(96, 62); g.lineTo(78, 80); g.closePath(); g.fill();
    g.fillStyle = '#ffd58a'; g.beginPath(); g.arc(78, 62, 6, 0, TAU); g.fill();
    g.font = ar ? '700 43px "Noto Sans Arabic", "Amiri", sans-serif' : '800 39px "DM Sans", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff1e2';
    g.fillText(text, 404, 64, 600);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    spr.scale.set(4.1, .73, 1); spr.renderOrder = 20;
    return spr;
  }
  function cleanLabel(e) {
    if (e.label) {
      if (e.label.parent) e.label.parent.remove(e.label);
      if (e.label.material) { if (e.label.material.map) e.label.material.map.dispose(); e.label.material.dispose(); }
      e.label = null;
    }
  }

  // ===========================================================================
  // Wave director
  // ===========================================================================
  function pickWaveType(wave, cmd, i, total) {
    const table = WAVE_WEIGHTS[Math.min(8, wave)] || WAVE_WEIGHTS[8];
    // commanders always bring their signature unit in numbers (except wave 1)
    const opts = table.map(([t, wgt]) => [t, t === cmd.signature && wave > 1 ? wgt + 2.4 : wgt]);
    // opening part of the wave is lighter; closing part favours heavies/bombers
    const frac = i / Math.max(1, total - 1);
    const out = opts.map(([t, wgt]) => {
      let f = 1;
      if (frac > .62) { if (t === 'heavy' || t === 'bomber') f = 1.5; if (t === 'rifleman') f = .7; }
      if (frac < .25) { if (t === 'rifleman' || t === 'runner' || t === 'flanker') f = 1.3; if (t === 'heavy') f = .45; }
      return [t, wgt * f];
    });
    let sum = 0; out.forEach(([, wgt]) => { sum += wgt; });
    let r = Math.random() * sum;
    for (const [t, wgt] of out) { r -= wgt; if (r <= 0) return t; }
    return 'rifleman';
  }
  function buildWave(w) {
    const cmd = COMMANDERS[w - 1];
    const isFinal = w === CAMPAIGN_WAVES;
    let total = Math.round((6 + w * 2) * (DIFF_COUNT[settings.difficulty] || 1) * G.director.countMul);
    if (isFinal) total += 2;
    total = clamp(total, 6, 32);
    const types = [];
    for (let i = 0; i < total; i++) types.push(isFinal && i < 2 ? 'heavy' : pickWaveType(w, cmd, i, total));
    const cmdAt = Math.max(2, Math.floor(total * .52));
    types.splice(cmdAt, 0, 'commander');
    if (isFinal) types.splice(cmdAt + 1, 0, 'heavy');
    const gapBase = clamp(1.5 - w * .075, .6, 1.35) * (isFinal ? .84 : 1);
    const queue = [];
    let t = 1.5, side = 1;
    for (let i = 0; i < types.length; i++) {
      const type = types[i];
      let gap = gapBase * rand(.7, 1.34);
      if (type === 'commander') { t += .9; gap = 1.5; }
      if (type === 'heavy') gap *= 1.12;
      if (i > 0 && i % 6 === 0) t += .45;
      queue.push({ type, t, side });
      side = -side;
      t += gap;
    }
    return { queue, cmd, total: types.length };
  }

  function after(delay, fn) { G.timers.push({ t: delay, fn }); }

  function spawnEnemy(item) {
    const cfg = ENEMY_TYPES[item.type] || ENEMY_TYPES.rifleman;
    const rig = makeRig(SOLDIER[item.type] || SOLDIER.rifleman);
    const p = G.player;
    let x, tx;
    if (cfg.edge) { x = item.side * rand(5.6, 7.0); tx = clamp(p.x + rand(-3.6, 3.6), -4.4, 4.4) * .7; }
    else if (item.type === 'commander') { x = rand(-1.4, 1.4); tx = x; }
    else { x = rand(cfg.xr[0], cfg.xr[1]); tx = x; }
    const z = -60 - rand(0, 10) - (item.type === 'commander' ? 8 : 0);
    rig.position.set(x, 0, z); rig.rotation.y = Math.PI; scene.add(rig);
    let hp = cfg.hp;
    if (item.type === 'commander') hp = 6 + G.wave * .55;
    else if (G.wave >= 6 && cfg.hp >= 2) hp += 1;
    let label = null;
    if (item.type === 'commander') {
      label = makeCommanderLabel(commanderName(G.commander || COMMANDERS[G.wave - 1]));
      label.position.set(0, 3.5, 0); rig.add(label);
    }
    const e = {
      type: item.type, cfg, rig, parts: rig.userData, hp, maxHp: hp, x, z, tx, stopZ: cfg.stopZ || ATTACK_Z,
      state: 'advance', attackT: .85, fireT: -9, hitT: 0, phase: rand(TAU), step: cfg.speed * 1.75,
      speed: cfg.speed * DIFFICULTY[settings.difficulty].speedMul * (1 + (G.wave - 1) * .018),
      armor: cfg.armor || 1, label, dead: false
    };
    rig.position.set(x, 0, z);
    G.enemies.push(e); G.waveActive = true;
    // adaptive radio advisor reacts to each new threat type as it enters the road
    if (item.type === 'bomber') advisor('advBomber', null, { cooldown: 12, dur: 2.4, urgent: true });
    else if (item.type === 'flanker') advisor(item.side < 0 ? 'advFlankerLeft' : 'advFlankerRight', null, { cooldown: 10, dur: 2.3 });
    else if (item.type === 'gunner') advisor('advGunner', null, { cooldown: 16, dur: 2.3 });
    else if (item.type === 'heavy') advisor('advShield', null, { cooldown: 16, dur: 2.4, urgent: true });
    updateHud();
    return e;
  }

  // ===========================================================================
  // Combat
  // ===========================================================================
  function pickTarget() {
    const p = G.player; let best = null, bestS = Infinity;
    for (const e of G.enemies) {
      if (e.dead) continue;
      // Closer threats (higher z) score lower; bombers inside the danger lane
      // jump the queue so they are dropped before they can reach the checkpoint.
      let s = -e.z + Math.abs(e.x - p.x) * .42;
      if (e.state === 'attack') s -= 8;
      if (e.type === 'bomber' && e.z > -18) s -= 30;
      if (s < bestS) { bestS = s; best = e; }
    }
    return best;
  }

  function damageEnemy(e, dmg, opts = {}) {
    if (e.dead) return false;
    e.hp -= dmg * (opts.ignoreArmor ? 1 : e.armor);
    e.hitT = .16;
    if (e.hp <= 0) return killEnemy(e, opts);
    return false;
  }

  function startDying(e, opts = {}) {
    G.dying.push({ rig: e.rig, t: 0, x: e.x, z: e.z, yaw: e.rig.rotation.y, fall: Math.random() < .5 ? -1 : 1, twist: rand(-.45, .45), sink: opts.sink || 0 });
  }

  function killEnemy(e, opts = {}) {
    if (e.dead) return false;
    e.dead = true;
    const i = G.enemies.indexOf(e); if (i >= 0) G.enemies.splice(i, 1);
    cleanLabel(e);
    G.kills++;
    G.hitStreak = (G.time - G.lastKillT < 2.4) ? Math.min(6, G.hitStreak + 1) : 0; G.lastKillT = G.time;
    G.score += (e.cfg.score || 100) + G.hitStreak * 20;
    if (G.score > bestScore) { bestScore = G.score; saveBest(); G.newBestThisWave = true; }
    const sc = e.parts.scale || 1;
    const pos = new THREE.Vector3(e.x, 1.2 * sc, e.z);
    emitSparks(pos, e.type === 'heavy' || e.type === 'commander' ? 16 : 8, 5);
    spawnFlash(pos, 0xffb060, (e.type === 'heavy' || e.type === 'commander' ? 2.4 : 1.5) * sc, .12);
    if (e.type === 'commander') { spawnBoom(new THREE.Vector3(e.x, .8, e.z), 4.6); sfx('explode'); G.shake = Math.min(.9, G.shake + .4); }
    if (e.type === 'bomber' && !opts.noChain) {
      const cx = e.x, cz = e.z;
      after(.07, () => {
        const c = new THREE.Vector3(cx, .5, cz);
        spawnBoom(new THREE.Vector3(cx, .7, cz), 3.4); sfx('explode'); G.shake = Math.min(.8, G.shake + .18);
        blastDamage(c, 3.0, 2.2, { ignoreArmor: true });
      });
    }
    startDying(e);
    updateHud();
    return true;
  }

  function blastDamage(center, radius, dmg, opts = {}) {
    let kills = 0;
    const hits = G.enemies.filter(e => !e.dead && Math.hypot(e.x - center.x, e.z - center.z) <= radius);
    for (const e of hits) if (damageEnemy(e, dmg, { ignoreArmor: true })) kills++;
    return kills;
  }

  function bomberDetonate(e) {
    e.dead = true;
    const i = G.enemies.indexOf(e); if (i >= 0) G.enemies.splice(i, 1);
    cleanLabel(e);
    const ex = clamp(e.x, -4.4, 4.4);
    spawnBoom(new THREE.Vector3(ex, .8, -1.4), 4.6); emitSparks(new THREE.Vector3(ex, 1, -1.2), 26, 8);
    sfx('explode'); G.shake = Math.min(.95, G.shake + .5);
    startDying(e, { sink: 1.5 });
    updateHud();
    damagePlayer(settings.difficulty === 'hero' ? 3 : 2);
  }

  function startReload() {
    const w = WEAPONS[settings.weapon];
    if (G.reloadT > 0 || G.ammo >= w.ammo) return;
    if (G.ammo <= 0) G.ammo = 0;
    G.reloadT = w.reload;
    setReloadUi(true, G.reloadT);
    sfx('reload');
    advisor('advReloading', null, { cooldown: 6.5, dur: 2.2 });
  }

  function fireWeapon(w) {
    const p = G.player;
    G.fireCd = w.cd; G.ammo--; G.shots++; G.recoil = 1;
    G.playerRig.updateMatrixWorld(true);
    G.playerRig.userData.muzzle.getWorldPosition(_v2);
    const from = _v2.clone();
    sfx(w.id === 'sniper' || w.id === 'rpg' ? 'shotHeavy' : w.id === 'saw' ? 'shotFast' : 'shot');
    G.shake = Math.min(.45, G.shake + (w.id === 'rpg' ? .24 : w.id === 'saw' ? .03 : .07));
    const target = pickTarget();
    if (!target) {
      const to = new THREE.Vector3(p.x - Math.sin(G.aimYaw) * 46, .18, p.z - Math.cos(G.aimYaw) * 46);
      spawnTracer(from, to, w.color, .06, .07);
      spawnFlash(from, 0xffe2a8, w.id === 'rpg' ? 1.6 : 1.0, .07);
      updateAmmoUi();
      if (G.ammo <= 0) startReload();
      return;
    }
    const chest = new THREE.Vector3(target.x, 1.25 * (target.parts.scale || 1), target.z);
    spawnFlash(from, 0xffe2a8, w.id === 'rpg' ? 1.7 : 1.05, .07);
    let kills = 0;
    if (w.blast) {
      spawnTracer(from, chest, w.color, .1, .09);
      const center = new THREE.Vector3(target.x, .7, target.z);
      spawnBoom(center, w.blast + 1.5); sfx('explode'); G.shake = Math.min(.7, G.shake + .3);
      emitSparks(center, 14, 6);
      G.hits++;
      kills = blastDamage(center, w.blast + 1.1, w.damage, { ignoreArmor: true });
    } else {
      spawnTracer(from, chest, w.color, w.id === 'sniper' ? .065 : .075, .075);
      spawnFlash(chest, 0xffc27a, 1.0, .09);
      G.hits++;
      const victims = [{ e: target, dmg: w.damage }];
      if (w.pierce) {
        G.enemies.filter(e => !e.dead && e !== target)
          .sort((a, b) => ((a.x - target.x) ** 2 + (a.z - target.z) ** 2) - ((b.x - target.x) ** 2 + (b.z - target.z) ** 2))
          .slice(0, w.pierce)
          .forEach(e => { if (Math.hypot(e.x - target.x, e.z - target.z) < 3.6) victims.push({ e, dmg: w.damage }); });
      }
      victims.forEach((v, i) => {
        if (damageEnemy(v.e, v.dmg, { ignoreArmor: false })) kills++;
        if (i > 0) {
          const c2 = new THREE.Vector3(v.e.x, 1.25, v.e.z);
          spawnFlash(c2, 0xffc27a, .8, .08); spawnTracer(chest, c2, w.color, .05, .07);
        }
      });
      sfx(kills > 0 ? 'kill' : 'hit');
    }
    if (kills > 0) G.shake = Math.min(.55, G.shake + .03 * kills);
    updateAmmoUi();
    if (G.ammo <= 0) startReload();
  }

  function updateFiring(dt) {
    const w = WEAPONS[settings.weapon];
    if (G.reloadT > 0) {
      G.reloadT -= dt;
      if (G.reloadT <= 0) {
        G.reloadT = 0; G.ammo = w.ammo;
        setReloadUi(false); updateAmmoUi(); sfx('reload');
      } else setReloadUi(true, G.reloadT);
      return;
    }
    G.fireCd -= dt;
    if (!G.firing) { if (G.fireCd < 0) G.fireCd = 0; return; }
    if (G.fireCd > 0) return;
    if (G.ammo <= 0) { startReload(); return; }
    fireWeapon(w);
  }

  function damagePlayer(n) {
    if (G.mode !== 'playing' || G.lives <= 0) return;
    G.lives = Math.max(0, G.lives - n);
    G.director.dmgWave += n;
    G.shake = Math.min(.9, G.shake + .3 + n * .1);
    G.hurtT = .5;
    const df = $id('damage-flash');
    if (df) { df.classList.remove('flash'); void df.offsetWidth; df.classList.add('flash'); }
    sfx('hurt');
    updateHud();
    if (G.lives <= 0) { showEnding(false); return; }
    if (G.lives <= 1) advisor('advLowVitals', null, { urgent: true, dur: 3.2 });
    else advisor('advBreach', null, { cooldown: 8, dur: 2.4, urgent: true });
    showToast('toastPositionHit', null, 1.2);
  }

  function enemyShoot(e) {
    const sc = e.parts.scale || 1;
    const from = new THREE.Vector3(e.x, 1.38 * sc, e.z + .35 * sc);
    const to = new THREE.Vector3(G.player.x + rand(-.6, .6), rand(.6, 1.4), G.player.z);
    spawnFlash(from, 0xff8a5a, 1.1 * sc, .07);
    spawnTracer(from, to, 0xff6a4a, .055, .08);
    e.fireT = G.time;
    sfx('enemy');
    let dmg = e.cfg.attack;
    if (settings.difficulty === 'hero' && dmg > 1) dmg += 1;
    damagePlayer(dmg);
  }

  // ===========================================================================
  // Per-frame game logic (only while playing and not paused)
  // ===========================================================================
  function updatePlayer(dt) {
    const p = G.player, j = G.joystick, k = G.keys;
    let mx = j.active ? j.x : 0, my = j.active ? j.y : 0;
    if (k.KeyA || k.ArrowLeft) mx -= 1;
    if (k.KeyD || k.ArrowRight) mx += 1;
    if (k.KeyW || k.ArrowUp) my -= 1;
    if (k.KeyS || k.ArrowDown) my += 1;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    p.vx = damp(p.vx, mx * 6.6, 13, dt);
    p.vz = damp(p.vz, my * 5.2, 13, dt);
    p.x = clamp(p.x + p.vx * dt, -4.6, 4.6);
    p.z = clamp(p.z + p.vz * dt, 2.0, 9.8);
    const moving = Math.hypot(p.vx, p.vz) > .5;
    p.moveAmt = damp(p.moveAmt, moving ? 1 : 0, 11, dt);
    if (moving) p.phase += dt * (7.5 + Math.abs(p.vx) * .45);
  }

  const ATK_MUL = { recruit: .78, veteran: 1, hero: 1.18 };
  function updateEnemies(dt) {
    const atkMul = ATK_MUL[settings.difficulty] || 1;
    for (let i = G.enemies.length - 1; i >= 0; i--) {
      const e = G.enemies[i]; if (!e || e.dead) continue;
      if (e.hitT > 0) e.hitT = Math.max(0, e.hitT - dt);
      if (e.state === 'advance') {
        e.z += e.speed * dt;
        if (e.cfg.edge) e.x += clamp(e.tx - e.x, -2.2 * dt, 2.2 * dt);
        if (e.z >= e.stopZ) {
          e.z = e.stopZ;
          if (e.type === 'bomber') { bomberDetonate(e); if (G.mode !== 'playing') return; continue; }
          e.state = 'attack'; e.attackT = e.type === 'gunner' ? 1.15 : .8;
          if (e.type === 'commander') advisor('advWave', { cmd: { cmdId: COMMANDERS[G.wave - 1].id } }, { cooldown: 14, dur: 2.4, urgent: true });
          else advisor('advBreach', null, { cooldown: 11, dur: 2.2 });
        }
      } else {
        e.attackT -= dt;
        if (e.attackT <= 0) {
          e.attackT = ((e.type === 'gunner' ? 2.5 : 2.15) / atkMul) * rand(.9, 1.14);
          enemyShoot(e);
          if (G.mode !== 'playing') return;
        }
      }
    }
  }

  function updateAllies(dt) {
    const atkMul = ATK_MUL[settings.difficulty] || 1;
    for (const a of G.allyRigs) {
      const ax = a.def.x, az = a.def.z;
      a.fireT -= dt; a.recoil = Math.max(0, a.recoil - dt * 9);
      let best = null, bs = Infinity;
      for (const e of G.enemies) {
        if (e.dead) continue;
        let s = -e.z + Math.abs(e.x - ax) * .3;
        if (e.type === 'heavy' || e.type === 'commander') s += a.def.key === 'ghost' ? -8 : 3;
        if (e.type === 'bomber' && a.def.key === 'hammer') s -= 10;
        if (s < bs) { bs = s; best = e; }
      }
      let yaw = a.def.key === 'hammer' ? -.1 : a.def.x < 0 ? -.14 : .14;
      if (best) yaw = clamp(Math.atan2(-(best.x - ax), -(best.z - az)), -.8, .8);
      a.aimYaw = damp(a.aimYaw, yaw, 8, dt); a.rig.rotation.y = a.aimYaw;
      if (best && a.fireT <= 0 && best.z > -56) {
        a.fireT = (a.def.key === 'hammer' ? rand(.66, 1.1) : a.def.key === 'ghost' ? rand(1.6, 2.3) : rand(1.1, 1.9)) / atkMul;
        a.rig.updateMatrixWorld(true);
        a.rig.userData.muzzle.getWorldPosition(_v2);
        const from = _v2.clone();
        const chest = new THREE.Vector3(best.x, 1.25 * (best.parts.scale || 1), best.z);
        spawnTracer(from, chest, a.def.key === 'ghost' ? 0xfff3cf : 0xffe1a4, a.def.key === 'ghost' ? .065 : .05, .075);
        spawnFlash(from, 0xffd890, a.def.key === 'hammer' ? 1.15 : .85, .06);
        a.recoil = 1; sfx('ally');
        damageEnemy(best, a.def.key === 'hammer' ? .5 : a.def.key === 'ghost' ? 1.1 : .55, { ignoreArmor: false });
      }
    }
  }

  function updateDyingLogic(dt) {
    for (let i = G.dying.length - 1; i >= 0; i--) {
      const d = G.dying[i]; d.t += dt;
      if (d.t > 1.05) { scene.remove(d.rig); G.dying.splice(i, 1); }
    }
  }

  function stepGame(dt) {
    if (G.timers.length) {
      for (let i = G.timers.length - 1; i >= 0; i--) {
        const tm = G.timers[i]; tm.t -= dt;
        if (tm.t <= 0) { G.timers.splice(i, 1); try { tm.fn(); } catch (err) { console.error(err); } }
      }
    }
    if (G.mode !== 'playing') return;
    G.waveTime += dt;
    while (G.spawnQueue.length && G.spawnQueue[0].t <= G.waveTime) spawnEnemy(G.spawnQueue.shift());
    if (!G.spawnQueue.length) G.allSpawned = true;

    const tgt = pickTarget(); G.target = tgt;
    G.targetYaw = tgt ? clamp(Math.atan2(G.player.x - tgt.x, G.player.z - tgt.z), -.62, .62) : 0;
    G.aimYaw = damp(G.aimYaw, G.targetYaw, 10, dt);

    updatePlayer(dt);
    updateFiring(dt);
    if (G.mode !== 'playing') return;
    updateEnemies(dt);
    if (G.mode !== 'playing') return;
    updateAllies(dt);
    updateDyingLogic(dt);
    G.hurtT = Math.max(0, G.hurtT - dt);
    if (G.allSpawned && G.waveActive && G.enemies.length === 0) completeWave();
  }

  // ===========================================================================
  // Airstrike (tactical pulse)
  // ===========================================================================
  function spawnJetFlyby() {
    const j = FX.jet; j.active = true; j.t = 0; j.side = Math.random() < .5 ? -1 : 1;
    j.grp.visible = true; j.grp.position.set(j.side * 8.5, 15.5, 28);
  }
  function callAirstrike() {
    if (G.mode !== 'playing' || G.paused || G.pulse <= 0) return;
    if (!G.enemies.some(e => !e.dead)) { showToast('toastNoTargets', null, 1.4); return; }
    initAudio();
    G.pulse--; updateHud();
    sfx('strike'); G.shake = Math.min(.7, G.shake + .22);
    spawnJetFlyby();
    advisor('advStrike', null, { dur: 2.2, priority: true });
    const targets = G.enemies.filter(e => !e.dead).sort((a, b) => b.z - a.z).slice(0, 5);
    let kills = 0; const n = targets.length;
    targets.forEach((e, idx) => {
      const tx = e.x, tz = e.z;
      after(.3 + idx * .13, () => {
        const c = new THREE.Vector3(tx, .7, tz);
        spawnBoom(c, 5.4); sfx('explode'); G.shake = Math.min(.9, G.shake + .22);
        emitSparks(c, 16, 7);
        kills += blastDamage(c, 4.6, 4, { ignoreArmor: true });
        if (idx === n - 1) {
          after(.4, () => {
            if (kills > 0) showToast('toastStrikeNeutralized', { n: kills }, 2.2);
            else showToast('toastStrikeClear', null, 1.8);
          });
        }
      });
    });
  }

  // ===========================================================================
  // Battlefield reset & campaign flow
  // ===========================================================================
  function clearBattlefield() {
    for (const e of G.enemies) { cleanLabel(e); scene.remove(e.rig); }
    G.enemies.length = 0;
    for (const d of G.dying) scene.remove(d.rig);
    G.dying.length = 0;
    G.spawnQueue.length = 0; G.timers.length = 0;
    for (const tr of FX.tracers) { tr.life = 0; tr.mesh.visible = false; }
    for (const f of FX.flashes) { f.life = 0; f.sp.visible = false; }
    for (const b of FX.booms) { b.life = 0; b.grp.visible = false; }
    for (let i = 0; i < FX.sparkLife.length; i++) { FX.sparkLife[i] = 0; FX.sparkPos.setY(i, -100); }
    FX.sparkPos.needsUpdate = true;
    if (FX.jet) { FX.jet.active = false; FX.jet.grp.visible = false; }
    G.hitStreak = 0; G.lastKillT = -9; G.allSpawned = false; G.waveActive = false;
    hideAdvisor();
  }

  function setMode(mode) {
    G.mode = mode;
    shell.classList.remove('mode-menu', 'mode-playing', 'mode-result', 'mode-ending');
    shell.classList.add('mode-' + mode);
  }
  function hideCards() { startCard.classList.add('hidden'); resultCard.classList.add('hidden'); endingCard.classList.add('hidden'); }

  function startCampaign() {
    initAudio(); sfx('uiBig');
    if (settingsPanel && !settingsPanel.classList.contains('hidden')) closeSettings();
    hideCards(); hideAdvisor(); clearBattlefield();
    G.wave = 0; G.score = 0; G.kills = 0; G.shots = 0; G.hits = 0; G.wavesCleared = 0;
    G.director.countMul = 1; G.director.trend = 'steady'; G.director.dmgWave = 0;
    G.maxLives = DIFFICULTY[settings.difficulty].lives; G.lives = G.maxLives;
    G.player.x = 0; G.player.z = 6; G.player.vx = G.player.vz = 0; G.player.moveAmt = 0;
    G.aimYaw = 0; G.targetYaw = 0; G.target = null;
    G.shake = 0; G.recoil = 0; G.hurtT = 0; G.paused = false;
    G.bestAtWaveStart = bestScore; G.newBestThisWave = false; G.endingVictory = null;
    startWave(1);
  }

  function startWave(w) {
    hideCards(); setMode('playing');
    G.wave = w; G.commander = COMMANDERS[w - 1];
    G.pulse = G.maxPulse; G.waveTime = 0; G.waveActive = false; G.allSpawned = false;
    G.timers.length = 0; G.director.dmgWave = 0;
    const built = buildWave(w);
    G.spawnQueue = built.queue;
    G.bestAtWaveStart = bestScore; G.newBestThisWave = false;
    const wp = WEAPONS[settings.weapon];
    G.ammo = wp.ammo; G.reloadT = 0; G.fireCd = 0; G.firing = false;
    fireButton.classList.remove('pressed'); resetStick();
    setReloadUi(false);
    for (const a of G.allyRigs) { a.fireT = rand(.7, 1.6); }
    G.playerRig.position.set(G.player.x, 0, G.player.z);
    updateHud(); refreshThreat();
    sfx('wave');
    showToast(w === CAMPAIGN_WAVES ? 'toastFinalWave' : 'toastWaveInbound', { wave: w, cmd: { cmdId: G.commander.id } }, 2.4);
    advisor('advWave', { cmd: { cmdId: G.commander.id } }, { priority: true, dur: 3.6 });
  }

  function startNextWave() {
    if (G.mode !== 'result') return;
    initAudio(); sfx('uiBig');
    resultCard.classList.add('hidden');
    startWave(G.wave + 1);
  }

  function completeWave() {
    if (G.mode !== 'playing') return;
    G.waveActive = false; G.wavesCleared++;
    G.firing = false; resetStick(); fireButton.classList.remove('pressed');
    const noDmg = G.director.dmgWave === 0;
    const acc = G.shots ? G.hits / G.shots : 0;
    G.score += 200 + 150 * G.wave + (noDmg ? 200 : 0);
    if (G.score > bestScore) { bestScore = G.score; saveBest(); G.newBestThisWave = true; }
    const dir = G.director;
    if (noDmg && acc >= .5) { dir.countMul = Math.min(1.32, dir.countMul + .07); dir.trend = 'escalate'; }
    else if (!noDmg) { dir.countMul = Math.max(.8, dir.countMul - .06); dir.trend = 'ease'; }
    else dir.trend = 'steady';
    G.ammo = WEAPONS[settings.weapon].ammo; G.reloadT = 0; G.fireCd = 0; setReloadUi(false); updateAmmoUi();
    if (G.wave >= CAMPAIGN_WAVES) { showEnding(true); return; }
    hideAdvisor();
    setMode('result');
    renderResultCard();
    resultCard.classList.remove('hidden');
    sfx('wave');
  }

  function renderResultCard() {
    const cmd = G.commander; if (!cmd) return;
    $('result-title').innerHTML = t('waveClearedTitle');
    $('result-copy').textContent = t('waveClearedCopy', { cmd: { cmdId: cmd.id } });
    $('result-commander').textContent = commanderName(cmd);
    mountPortrait($('result-commander-portrait'), cmd.id, cmd.id.slice(0, 2).toUpperCase());
    setTxt($('final-score'), pad(G.score, 4));
    setTxt($('result-best'), pad(bestScore, 4));
    $('best-mark').classList.toggle('show', !!G.newBestThisWave);
    const acc = G.shots ? Math.round(G.hits / G.shots * 100) : 0;
    const trendKey = G.director.trend === 'escalate' ? 'trendEscalate' : G.director.trend === 'ease' ? 'trendEase' : 'trendSteady';
    setTxt($('result-intel'), t('resultIntel', { acc, trend: t(trendKey) }));
    setTxt($('continue-label'), t('nextWave'));
  }

  function renderEnding() {
    const victory = !!G.endingVictory;
    const acc = G.shots ? Math.round(G.hits / G.shots * 100) : 0;
    setTxt($('ending-kicker'), t(victory ? 'victoryKicker' : 'defeatKicker'));
    $('ending-title').innerHTML = t(victory ? 'victoryTitle' : 'defeatTitle');
    $('ending-copy').textContent = t(victory ? 'victoryCopy' : 'defeatCopy', { wave: G.wave });
    const stats = [[t('statWaves'), G.wavesCleared + ' / ' + CAMPAIGN_WAVES], [t('statAccuracy'), acc + '%'], [t('statNeutralized'), String(G.kills)], [t('statBest'), pad(bestScore, 4)]];
    $('ending-stats').innerHTML = stats.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
    $('ending-squad').innerHTML = `<span>${t('holdingTheFlag')}</span>` + SQUAD.map(m => `<b>${squadName(m)}</b>`).join('<span>·</span>');
    setTxt($('ending-button-label'), t(victory ? 'playAgain' : 'redeploy'));
  }

  function showEnding(victory) {
    G.endingVictory = !!victory;
    G.waveActive = false; G.firing = false; resetStick(); fireButton.classList.remove('pressed');
    if (victory) G.score += 1500;
    if (G.score > bestScore) { bestScore = G.score; saveBest(); }
    hideAdvisor(); G.timers.length = 0;
    hideCards(); renderEnding(); updateHud();
    setMode('ending');
    endingCard.classList.remove('hidden');
    sfx(victory ? 'victory' : 'defeat');
  }

  // ===========================================================================
  // UI refs & helpers
  // ===========================================================================
  const waveEl = $('wave'), hostilesEl = $('hostiles'), scoreEl = $('score'), missionCountEl = $('mission-count');
  const ammoChipEl = $('ammo-chip'), ammoLabelEl = ammoChipEl.querySelector('small[data-i18n="ammoLabel"]'), ammoCountEl = $('ammo-count'), weaponChipEl = $('weapon-chip');
  const pulseCountEl = $('pulse-count'), advisorSpeakerEl = $('advisor-speaker');
  function setTxt(el, v) { if (el && el.textContent !== String(v)) el.textContent = String(v); }

  function updateAmmoUi() {
    const w = WEAPONS[settings.weapon];
    setTxt(weaponChipEl, w.short);
    if (G.reloadT > 0) {
      ammoChipEl.classList.add('reloading');
      setTxt(ammoLabelEl, t('ammoReload'));
      setTxt(ammoCountEl, G.reloadT.toFixed(1));
    } else {
      ammoChipEl.classList.remove('reloading');
      setTxt(ammoLabelEl, t('ammoLabel'));
      setTxt(ammoCountEl, pad(G.ammo, 2));
    }
  }
  function setReloadUi(reloading, left) {
    ammoChipEl.classList.toggle('reloading', !!reloading);
    if (reloading) { setTxt(ammoLabelEl, t('ammoReload')); setTxt(ammoCountEl, (left || 0).toFixed(1)); }
    else { setTxt(ammoLabelEl, t('ammoLabel')); setTxt(ammoCountEl, pad(G.ammo, 2)); }
  }
  function updateHud() {
    const remaining = G.enemies.length + G.spawnQueue.length;
    setTxt(waveEl, pad(G.wave, 2));
    setTxt(hostilesEl, pad(remaining, 2));
    setTxt(missionCountEl, pad(remaining, 2));
    setTxt(scoreEl, pad(G.score, 4));
    const hk = G.lives + '/' + G.maxLives;
    if (heartsEl.dataset.key !== hk) {
      heartsEl.dataset.key = hk;
      let h = '';
      for (let i = 0; i < G.maxLives; i++) h += `<span class="heart${i < G.lives ? '' : ' lost'}">♥</span>`;
      heartsEl.innerHTML = h;
    }
    setTxt(pulseCountEl, pad(G.pulse, 2));
    pulseButton.classList.toggle('empty', G.pulse <= 0);
    updateAmmoUi();
  }
  function refreshThreat() {
    const w = WEAPONS[settings.weapon];
    setTxt($('start-weapon-name'), t('w_' + w.id + '_name'));
    let key;
    if (G.mode === 'playing' || G.mode === 'result') key = G.wave >= 7 ? 'threatSevere' : G.wave >= 5 ? 'threatHigh' : G.wave >= 3 ? 'threatModerate' : 'threatLow';
    else key = settings.difficulty === 'recruit' ? 'threatLow' : settings.difficulty === 'hero' ? 'threatHigh' : 'threatModerate';
    setTxt($('threat-level'), t(key));
  }
  function refreshStaticTexts() {
    setTxt($('best-score'), pad(bestScore, 4));
    refreshThreat();
    if (G.mode === 'result') renderResultCard();
    if (G.mode === 'ending') renderEnding();
  }

  // ---------- advisor radio line & toast ----------
  function hideAdvisor() {
    G.advisor.queue.length = 0; G.advisor.cur = null; G.advisor.until = 0;
    advisorEl.classList.remove('show', 'pop', 'urgent');
  }
  function advisor(key, params, opts = {}) {
    if (G.mode !== 'playing') return;
    const cool = opts.cooldown || 0;
    if (cool && G.time - (G.advisor.cool[key] === undefined ? -99 : G.advisor.cool[key]) < cool) return;
    if (G.advisor.cur && G.advisor.cur.key === key && G.time < G.advisor.until) return;
    G.advisor.cool[key] = G.time;
    const item = { key, params, dur: opts.dur || 3, urgent: !!opts.urgent };
    if (opts.priority) G.advisor.queue.unshift(item); else G.advisor.queue.push(item);
    if (G.advisor.queue.length > 4) G.advisor.queue.length = 4;
    pumpAdvisor();
  }
  function pumpAdvisor() {
    if (G.mode !== 'playing') { if (advisorEl.classList.contains('show')) advisorEl.classList.remove('show', 'urgent'); G.advisor.cur = null; return; }
    if (G.advisor.cur && G.time < G.advisor.until) return;
    const next = G.advisor.queue.shift();
    if (!next) { advisorEl.classList.remove('show', 'urgent'); G.advisor.cur = null; return; }
    G.advisor.cur = next; G.advisor.until = G.time + next.dur;
    advisorTextEl.textContent = t(next.key, next.params);
    advisorEl.classList.toggle('urgent', next.urgent);
    advisorEl.classList.remove('pop'); void advisorEl.offsetWidth;
    advisorEl.classList.add('show', 'pop');
  }
  function showToast(key, params = null, dur = 1.9) {
    G.toast = { key, params };
    toastEl.textContent = t(key, params); toastEl.classList.add('show'); G.toastUntil = G.time + dur;
  }
  function tickUi() {
    pumpAdvisor();
    if (toastEl.classList.contains('show') && G.time > G.toastUntil) toastEl.classList.remove('show');
  }

  // ---------- settings panel ----------
  function buildWeaponCards() {
    const grid = $('set-weapon'); if (!grid) return;
    grid.innerHTML = WEAPON_ORDER.map(id => {
      const w = WEAPONS[id], st = w.stats;
      const line = [[t('statDmg'), st.dmg], [t('statRate'), st.rate], [t('statMag'), st.mag], [t(st.special), '']]
        .map(([lab, val]) => `<span>${lab}${val !== '' ? ' ' + val : ''}</span>`).join('');
      return `<button class="weapon-card" data-weapon="${id}"><b><span>${t('w_' + id + '_name')}</span><i>${t('w_' + id + '_tag')}</i></b><small>${t('w_' + id + '_desc')}</small><div class="stat-line">${line}</div></button>`;
    }).join('');
  }
  function syncSettingsUi() {
    document.querySelectorAll('#set-language button').forEach(b => b.classList.toggle('active', b.dataset.lang === settings.lang));
    document.querySelectorAll('#set-difficulty button').forEach(b => b.classList.toggle('active', b.dataset.diff === settings.difficulty));
    document.querySelectorAll('#set-sound button').forEach(b => b.classList.toggle('active', (b.dataset.sound === 'on') === !!settings.sound));
    document.querySelectorAll('#set-quality button').forEach(b => b.classList.toggle('active', b.dataset.quality === settings.quality));
    document.querySelectorAll('#set-weapon .weapon-card').forEach(c => c.classList.toggle('active', c.dataset.weapon === settings.weapon));
    setTxt($('diff-hint'), t('diff' + settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1) + 'Hint'));
  }
  function openSettings() {
    initAudio();
    if (G.mode === 'playing') { G.paused = true; G.firing = false; resetStick(); fireButton.classList.remove('pressed'); }
    settingsPanel.classList.remove('hidden');
    syncSettingsUi();
    sfx('ui');
  }
  function closeSettings() {
    if (settingsPanel.classList.contains('hidden')) return;
    settingsPanel.classList.add('hidden');
    if (G.paused) G.paused = false;
    sfx('ui');
  }
  function selectWeapon(id) {
    if (!WEAPONS[id] || settings.weapon === id) return;
    settings.weapon = id; saveSettings();
    const w = WEAPONS[id];
    if (G.mode === 'playing') {
      G.ammo = w.ammo; G.reloadT = 0; G.fireCd = 0; setReloadUi(false); updateAmmoUi();
      showToast('toastWeapon', { weapon: { weaponId: id } }, 1.8);
      sfx('reload');
    } else sfx('ui');
    syncSettingsUi(); refreshThreat();
  }
  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'ar') return;
    if (settings.lang === lang) return;
    settings.lang = lang; saveSettings();
    applyLanguage();
    sfx('ui');
  }
  function applyLanguage() {
    currentLang = settings.lang === 'ar' ? 'ar' : 'en';
    const html = document.documentElement;
    html.lang = currentLang; html.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (LANG[currentLang][k] === undefined) return;
      if (el.hasAttribute('data-i18n-html')) el.innerHTML = t(k); else el.textContent = t(k);
    });
    buildWeaponCards();
    syncSettingsUi();
    updateAmmoUi();
    refreshThreat();
    setTxt($('best-score'), pad(bestScore, 4));
    if (G.toast && toastEl.classList.contains('show')) toastEl.textContent = t(G.toast.key, G.toast.params);
    if (G.advisor.cur) advisorTextEl.textContent = t(G.advisor.cur.key, G.advisor.cur.params);
    if (G.mode === 'result') renderResultCard();
    if (G.mode === 'ending') renderEnding();
  }
  function onSettingsClick(ev) {
    const b = ev.target.closest('button');
    if (!b) { if (ev.target === settingsPanel) closeSettings(); return; }
    if (b.dataset.lang) { setLanguage(b.dataset.lang); return; }
    if (b.dataset.diff) {
      if (DIFFICULTY[b.dataset.diff]) { settings.difficulty = b.dataset.diff; saveSettings(); syncSettingsUi(); refreshThreat(); sfx('ui'); }
      return;
    }
    if (b.dataset.weapon) { selectWeapon(b.dataset.weapon); return; }
    if (b.dataset.sound) {
      const on = b.dataset.sound === 'on';
      if (settings.sound !== on) { settings.sound = on; saveSettings(); syncSettingsUi(); if (on) { initAudio(); sfx('ui'); } }
      return;
    }
    if (b.dataset.quality) {
      if (settings.quality !== b.dataset.quality) { settings.quality = b.dataset.quality; saveSettings(); setQuality(settings.quality); syncSettingsUi(); sfx('ui'); }
      return;
    }
  }

  // ===========================================================================
  // Input — touch-first (joystick + hold-to-fire) with keyboard fallback
  // ===========================================================================
  function resetStick() {
    G.joystick.active = false; G.joystick.id = null; G.joystick.x = 0; G.joystick.y = 0;
    if (stickKnob) stickKnob.style.transform = 'translate(-50%, -50%)';
  }
  function bindInput() {
    const zone = stickZone;
    const updateStick = (ev) => {
      const r = zone.getBoundingClientRect();
      let dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
      const max = r.width * .33, d = Math.hypot(dx, dy), k = d > max ? max / d : 1;
      dx *= k; dy *= k;
      stickKnob.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`;
      G.joystick.x = dx / max; G.joystick.y = dy / max;
    };
    zone.addEventListener('pointerdown', (ev) => {
      if (G.mode !== 'playing' || G.paused) return;
      ev.preventDefault(); initAudio();
      G.joystick.active = true; G.joystick.id = ev.pointerId;
      try { zone.setPointerCapture(ev.pointerId); } catch (_) {}
      updateStick(ev);
    });
    zone.addEventListener('pointermove', (ev) => {
      if (!G.joystick.active || ev.pointerId !== G.joystick.id) return;
      ev.preventDefault(); updateStick(ev);
    });
    const endStick = (ev) => { if (ev && G.joystick.id != null && ev.pointerId !== G.joystick.id) return; resetStick(); };
    zone.addEventListener('pointerup', endStick);
    zone.addEventListener('pointercancel', endStick);
    zone.addEventListener('lostpointercapture', endStick);

    const startFire = (ev) => {
      if (G.mode !== 'playing' || G.paused) return;
      ev.preventDefault(); initAudio();
      G.firing = true; fireButton.classList.add('pressed');
      try { fireButton.setPointerCapture(ev.pointerId); } catch (_) {}
    };
    const stopFire = () => { G.firing = false; fireButton.classList.remove('pressed'); };
    fireButton.addEventListener('pointerdown', startFire);
    fireButton.addEventListener('pointerup', stopFire);
    fireButton.addEventListener('pointercancel', stopFire);
    fireButton.addEventListener('lostpointercapture', stopFire);
    fireButton.addEventListener('click', (ev) => ev.preventDefault());

    window.addEventListener('keydown', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const code = ev.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) ev.preventDefault();
      if (ev.repeat) return;
      if (code === 'Escape') {
        if (!settingsPanel.classList.contains('hidden')) closeSettings();
        else if (G.mode === 'playing') openSettings();
        return;
      }
      if (code === 'KeyQ' && G.mode === 'playing' && !G.paused) { initAudio(); callAirstrike(); return; }
      if (code === 'Enter' && settingsPanel.classList.contains('hidden')) {
        if (G.mode === 'menu' || G.mode === 'ending') { startCampaign(); return; }
        if (G.mode === 'result') { startNextWave(); return; }
      }
      if (G.mode !== 'playing' || G.paused) return;
      G.keys[code] = true;
      if (code === 'Space' || code === 'KeyJ') { initAudio(); G.firing = true; }
    });
    window.addEventListener('keyup', (ev) => {
      G.keys[ev.code] = false;
      if (ev.code === 'Space' || ev.code === 'KeyJ') { G.firing = false; }
    });
    window.addEventListener('blur', () => { G.keys = {}; G.firing = false; fireButton.classList.remove('pressed'); resetStick(); });
    document.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }

  // ===========================================================================
  // Visual posing, camera & render loop
  // ===========================================================================
  const camPosCur = new THREE.Vector3(0, 6.4, 17.6), camLookCur = new THREE.Vector3(-1, 4.4, -9);

  function posePlayer(dt, t) {
    const rig = G.playerRig; if (!rig) return;
    const u = rig.userData, p = G.player;
    rig.position.set(p.x, 0, p.z); rig.rotation.y = G.aimYaw;
    const mv = G.mode === 'playing' ? p.moveAmt : 0;
    const reloading = G.reloadT > 0;
    u.body.position.y = Math.abs(Math.sin(p.phase)) * .055 * mv + Math.sin(t * 1.9) * .014;
    u.legL.rotation.x = Math.sin(p.phase) * .64 * mv; u.legR.rotation.x = -Math.sin(p.phase) * .64 * mv;
    u.legL.rotation.z = 0; u.legR.rotation.z = 0;
    u.armL.rotation.x = 1.16 + Math.sin(t * 2.1) * .03 + (reloading ? -.42 : 0);
    u.armR.rotation.x = .96 - G.recoil * .16 + (reloading ? -.35 : 0);
    u.gun.rotation.x = reloading ? .6 + Math.sin(t * 12) * .08 : -G.recoil * .05;
    u.body.rotation.x = G.recoil * .05 + (reloading ? .12 : 0) + Math.sin(t * 2.1) * .008;
    u.body.rotation.z = clamp(-p.vx * .028, -.3, .3) + (G.hurtT > 0 ? Math.sin(t * 55) * .018 : 0);
  }

  function poseAlly(a, dt, t) {
    const u = a.u, rig = a.rig;
    rig.position.set(a.def.x, 0, a.def.z); rig.rotation.y = a.aimYaw;
    u.body.position.y = Math.sin(t * 1.8 + a.phase) * .016;
    u.legL.rotation.x = .12; u.legR.rotation.x = -.26;
    u.legL.rotation.z = .07; u.legR.rotation.z = -.06;
    u.armL.rotation.x = 1.16 + Math.sin(t * 2.0 + a.phase) * .03;
    u.armR.rotation.x = .96 - a.recoil * .16;
    u.gun.rotation.x = -a.recoil * .05;
    u.body.rotation.x = a.recoil * .05 + Math.sin(t * 2 + a.phase) * .01;
    u.body.rotation.z = 0;
  }

  function poseEnemy(e, dt, t) {
    const rig = e.rig, u = e.parts, sc = u.scale || 1;
    rig.position.set(e.x, 0, e.z);
    rig.rotation.y = Math.atan2(-(G.player.x - e.x), -(G.player.z - e.z));
    const advancing = e.state === 'advance';
    const sp = clamp(e.speed / 3.4, .6, 1.75);
    if (advancing) e.phase += dt * e.speed * 2.15;
    const amp = advancing ? sp : 0;
    const sin = Math.sin(e.phase);
    u.legL.rotation.x = sin * .62 * amp; u.legR.rotation.x = -sin * .62 * amp;
    u.legL.rotation.z = 0; u.legR.rotation.z = 0;
    u.body.position.y = Math.abs(Math.sin(e.phase)) * .06 * amp + Math.sin(t * 2 + e.hitT * 9) * .012;
    const kicked = t - (e.fireT || -9) < .16 ? -.08 : 0;
    const hitK = e.hitT > 0 ? Math.sin((e.hitT / .16) * Math.PI) : 0;
    u.body.rotation.x = (advancing ? .06 * sp : kicked) + hitK * .22;
    u.body.rotation.z = hitK * .12 * Math.sin(e.phase * 2 + 1);
    u.armL.rotation.x = advancing ? 1.16 + sin * .12 * amp : 1.36;
    u.armR.rotation.x = advancing ? .96 - sin * .1 * amp : .95 - (e.fireT && t - e.fireT < .16 ? .15 : 0);
    u.gun.rotation.x = 0;
    if (u.tankMat) u.tankMat.emissiveIntensity = .5 + Math.abs(Math.sin(t * 7.5 + e.phase)) * 1.4;
  }

  function updateCamera(dt, t) {
    let px, py, pz, lx, ly, lz, rate;
    if (G.mode === 'playing') {
      const p = G.player;
      px = p.x * .42; py = 9.0 + Math.abs(p.vz) * .05; pz = 21.0 + (p.z - 6) * .28;
      lx = p.x * .5 + G.aimYaw * 2.4; ly = 1.35; lz = -15 - (p.z - 6) * .35;
      rate = 5;
    } else {
      px = Math.sin(t * .17) * 2.4; py = 6.2 + Math.sin(t * .12) * .45; pz = 17.8 + Math.cos(t * .14) * 1.1;
      lx = -1.0 + Math.sin(t * .1) * 1.6; ly = 4.4; lz = -9;
      rate = 2;
    }
    const k = dt > 0 ? 1 - Math.exp(-rate * dt) : 0;
    camPosCur.x = lerp(camPosCur.x, px, k); camPosCur.y = lerp(camPosCur.y, py, k); camPosCur.z = lerp(camPosCur.z, pz, k);
    camLookCur.x = lerp(camLookCur.x, lx, k); camLookCur.y = lerp(camLookCur.y, ly, k); camLookCur.z = lerp(camLookCur.z, lz, k);
    camera.position.copy(camPosCur);
    camera.lookAt(camLookCur);
    if (G.shake > .002) {
      camera.position.x += (Math.random() - .5) * G.shake * .5;
      camera.position.y += (Math.random() - .5) * G.shake * .4;
      camera.rotation.z += (Math.random() - .5) * G.shake * .022;
    }
    G.shake = Math.max(0, G.shake - dt * 2.4) * Math.exp(-dt * 2.2);
    camera.rotation.z += Math.sin(t * .35) * .0028;
  }

  function updateVisuals(fxDt, t) {
    for (const f of FLAGS) f.wave(t);
    G.recoil = Math.max(0, G.recoil - fxDt * 11);
    posePlayer(fxDt, t);
    for (const a of G.allyRigs) poseAlly(a, fxDt, t);
    for (const e of G.enemies) if (!e.dead) poseEnemy(e, fxDt, t);
    for (const d of G.dying) {
      const k = clamp(d.t / .36, 0, 1), ease = k * k;
      d.rig.position.set(d.x, -Math.max(0, d.t - .4) * (1.8 + d.sink), d.z);
      d.rig.rotation.y = d.yaw;
      d.rig.userData.body.rotation.x = -d.fall * ease * 1.5;
      d.rig.userData.body.rotation.z = d.twist * ease;
      d.rig.userData.legL.rotation.x = Math.sin(d.t * 20) * .3 * (1 - k);
      d.rig.userData.legR.rotation.x = -Math.sin(d.t * 20) * .3 * (1 - k);
    }
    updateEffects(fxDt);
    updateCamera(fxDt, t);
  }

  let lastFrameT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!lastFrameT) lastFrameT = now;
    let raw = (now - lastFrameT) / 1000; lastFrameT = now;
    if (raw > .1) raw = .1; if (raw < 0) raw = 0;
    const dt = Math.min(raw, .066);
    G.visT += raw;
    if (!G.paused) {
      G.time += dt;
      stepGame(dt);
      if (G.mode === 'playing') tickUi();
      else { if (advisorEl.classList.contains('show')) hideAdvisor(); if (toastEl.classList.contains('show') && G.time > G.toastUntil) toastEl.classList.remove('show'); }
    }
    updateVisuals(G.paused ? 0 : dt, G.visT);
    renderer.render(scene, camera);
  }

  // ===========================================================================
  // Boot
  // ===========================================================================
  function redrawFlagTexture() {
    try {
      if (flagTex && flagTex.image && flagTex.image.getContext) {
        drawIraqFlag(flagTex.image.getContext('2d'), flagTex.image.width, flagTex.image.height);
        flagTex.needsUpdate = true;
      }
    } catch (_) {}
    refreshFlagDataUrl();
  }
  function initUi() {
    mountPortrait($('player-portrait'), 'falcon', 'AS');
    mountPortrait($('advisor-portrait'), 'radio', 'OA');
    const squadEls = document.querySelectorAll('#squad-strip .squad-member');
    SQUAD.forEach((m, i) => { if (squadEls[i]) mountPortrait(squadEls[i], m.portrait, m.initials); });
    buildWeaponCards();
    $('start-button').addEventListener('click', () => startCampaign());
    $('start-settings').addEventListener('click', openSettings);
    $('settings-open').addEventListener('click', openSettings);
    $('ending-settings').addEventListener('click', openSettings);
    $('continue-button').addEventListener('click', startNextWave);
    $('ending-button').addEventListener('click', () => startCampaign());
    $('settings-close').addEventListener('click', closeSettings);
    $('settings-done').addEventListener('click', closeSettings);
    $('reset-best').addEventListener('click', () => {
      bestScore = 0; G.newBestThisWave = false; saveBest();
      refreshStaticTexts(); updateHud(); sfx('ui');
      const b = $('reset-best'); b.disabled = true; setTimeout(() => { b.disabled = false; }, 500);
    });
    langToggle.addEventListener('click', () => { initAudio(); setLanguage(settings.lang === 'en' ? 'ar' : 'en'); });
    settingsPanel.addEventListener('click', onSettingsClick);
    pulseButton.addEventListener('click', (ev) => { ev.preventDefault(); if (G.paused) return; initAudio(); callAirstrike(); });
    bindInput();
    applyLanguage();
    syncSettingsUi();
    updateHud();
  }

  function boot() {
    buildPortraits();
    initThree();
    resize();
    initCharacterAssets();
    initEffects();
    initRigs();
    refreshFlagDataUrl();
    const redraw = () => redrawFlagTexture();
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('700 100px "Amiri"', 'الله أكبر'),
        document.fonts.load('800 40px "Noto Sans Arabic"', 'الله أكبر'),
        document.fonts.load('800 40px "DM Sans"', 'LAST LIGHT'),
        document.fonts.load('800 40px "Barlow Condensed"', 'LAST LIGHT')
      ]).then(redraw).catch(redraw);
      if (document.fonts.ready) document.fonts.ready.then(redraw).catch(() => {});
    }
    initUi();
    refreshStaticTexts();
    setMode('menu');
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));
    // test/debug handle (harmless in production)
    window.__alfajr = { G, settings, WEAPONS, ENEMIES: ENEMY_TYPES, startCampaign, startWave, startNextWave, callAirstrike, setLanguage, selectWeapon, openSettings, closeSettings, spawnEnemy, beginWave: (w) => { G.wave = w - 1; startWave(w); } };
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
