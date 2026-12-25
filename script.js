import { createRoboticsWorld } from './scene3d.js';
import { createSpaceAudio } from './audio.js';

(() => {
  'use strict';

  const audio = createSpaceAudio();

  // Reliably unlock Web Audio on valid user activation gestures (NEVER burn the listener on 'wheel'!)
  const gestureEvents = ['pointerdown', 'touchstart', 'click', 'keydown'];
  function tryUnlockAudio() {
    if (audio.isRunning()) {
      gestureEvents.forEach((ev) => window.removeEventListener(ev, tryUnlockAudio, true));
      return;
    }
    audio.unlock().then((ok) => {
      if (ok) {
        gestureEvents.forEach((ev) => window.removeEventListener(ev, tryUnlockAudio, true));
        if (!audio.isMuted()) audio.playSystemOnline();
      }
    });
  }
  gestureEvents.forEach((ev) => window.addEventListener(ev, tryUnlockAudio, { capture: true, passive: true }));

  // Attempt silent unlock on load too (succeeds automatically if browser allows autoplay)
  if (!audio.isMuted()) {
    audio.unlock().then((ok) => {
      if (ok) gestureEvents.forEach((ev) => window.removeEventListener(ev, tryUnlockAudio, true));
    });
  }

  // Audio Toggle Button in Header
  const sfxToggle = document.getElementById('sfxToggle');
  const sfxLabel = document.getElementById('sfxLabel');
  function syncSfxUi() {
    const m = audio.isMuted();
    if (sfxToggle) sfxToggle.classList.toggle('muted', m);
    if (sfxLabel) sfxLabel.textContent = m ? 'AUDIO OFF' : 'AUDIO ON';
  }
  syncSfxUi();
  if (sfxToggle) {
    sfxToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.toggleMute();
      syncSfxUi();
    });
  }

  const i18nId = {
    'nav.cv': 'CV ↗',
    'hero.eyebrow': 'ROBOTIKA OTONOM · ITB BANDUNG',
    'hero.lead': 'Mesin yang <em class="serif-accent">terbang, menyelam,</em> &amp; melihat — dirancang oleh <strong>Heidi Schan Andriana</strong>.',
    'hero.pilotHint': 'GESER MOUSE ATAU WASD UNTUK KENDALIKAN DRONE',
    'hero.cta': 'Masuk portofolio ↓',

    'safmc.title': 'Swarm kendali <em class="serif-accent">gestur.</em>',
    'safmc.lead': 'Dua drone semi-otonom dikendalikan lewat sarung tangan nirkabel — mengungguli universitas terbaik Asia di Singapura.',
    'safmc.btnGlove': 'Lihat glove →',
    'safmc.btnEvent': 'Foto lomba →',
    'safmc.btnCert': 'Sertifikat ↗',

    'krti.title': 'VTOL otonom <em class="serif-accent">11 kg.</em>',
    'krti.lead': 'Memimpin perangkat keras avionik & kontrol terbang dari lepas landas vertikal hingga jelajah sayap tetap di KRTI.',
    'krti.k1': 'Nasional KRTI',
    'krti.k2': 'Tingkat Regional',
    'krti.btnPlane': 'Foto lapangan →',
    'krti.btnAward': 'Foto podium →',

    'rov.title': 'Visi di kedalaman <em class="serif-accent">100 meter.</em>',
    'rov.lead': 'Deep Under ROV — menerapkan Image-Based Visual Servoing (IBVS) berbasis ROS 2 Jazzy & ArduSub untuk fotogrametri bawah air.',
    'rov.ibvsToggle': 'Kunci target IBVS: aktif',
    'rov.k1': 'Kedalaman Maks',
    'rov.btnPool': 'Uji kolam →',
    'rov.btnClose': 'Detail rangka →',

    'exp.title': 'Kepemimpinan <em class="serif-accent">lapangan.</em>',
    'exp.rovRole': 'Peneliti · Otonomi IBVS ROS 2 & ArduSub',
    'exp.aksRole': 'Head of Avionics Control · Membimbing 100+ engineer',
    'exp.pertRole': 'Magang Elektrikal & Instrumen (RU IV) · PLC Utilities',
    'exp.orgRole': 'Kepala Kesejahteraan · Kepala Media · Staf Proyek',
    'exp.btnPert': 'Sertifikat Pertamina ↗',
    'exp.btnCv': 'CV lengkap ↗',

    'awards.title': 'Terbukti di <em class="serif-accent">podium.</em>',
    'awards.a1': 'Singapura · Juara 1 Kategori D1 & Finalis D2',
    'awards.a2': 'Business Plan Internasional · HIPMI UI',
    'awards.a3': 'VTOL Otonom 11 kg · Technology Development',
    'awards.hint': 'Klik foto di ruang 3D atau daftar di atas untuk memperbesar',

    'skills.title': 'Hardware hingga <em class="serif-accent">otonomi.</em>',
    'skills.g1': 'Robotika & Visi',
    'skills.g2': 'Kode & Sistem',
    'skills.g3': 'Hardware & CAD',
    'skills.extra': '+ Sistem penjurian otomatis Lompat Jauh (OpenCV + sensor laser, 2026).',

    'contact.title': 'Bangun misi <em class="serif-accent">berikutnya.</em>',
    'contact.desc': 'Terbuka untuk posisi teknik robotika, riset UAV/ROV, dan kolaborasi mulai 2026.',
    'contact.copy': 'Salin email',
    'common.dragHint': 'Geser objek 3D untuk memutar · Klik untuk perbesar'
  };

  // --- Lightbox ---
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Portfolio photo';
    lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    audio.playModal(true);
  }

  function closeLightbox() {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    audio.playModal(false);
  }

  document.querySelectorAll('.lightbox-trigger').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.dataset.src || el.getAttribute('src');
      const caption = el.dataset.caption || '';
      if (src) openLightbox(src, caption);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // --- Initialize 3D Robotics World ---
  let world = null;
  const canvas = document.getElementById('worldCanvas');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !reducedMotion) {
    try {
      world = createRoboticsWorld(canvas, { onPhotoClick: openLightbox, audio });
      document.documentElement.setAttribute('data-gl', 'on');
    } catch (err) {
      console.warn('WebGL unavailable:', err);
      document.documentElement.setAttribute('data-gl', 'off');
    }
  } else {
    document.documentElement.setAttribute('data-gl', 'off');
  }

  // --- Robotics Boot / Loading Sequence (~1.7s) ---
  const bootLoader = document.getElementById('bootLoader');
  const bootPct = document.getElementById('bootPct');
  const bootStatus = document.getElementById('bootStatus');
  const bootRingArc = document.getElementById('bootRingArc');
  const bootSteps = [
    [0, 'INITIALIZING AVIONICS KERNEL'],
    [32, 'CALIBRATING GYRO & IMU'],
    [68, 'DEPLOYING BUILDER SWARM'],
    [94, 'SYSTEMS ONLINE']
  ];

  const startBoot = performance.now();
  const bootDuration = reducedMotion ? 100 : 1650;
  const ringCircumference = 326.7;

  function tickBoot(now) {
    const t = Math.min(1, (now - startBoot) / bootDuration);
    const eased = 1 - Math.pow(1 - t, 2.2);
    const pct = Math.round(eased * 100);

    if (bootPct) bootPct.textContent = `${String(pct).padStart(2, '0')}%`;
    if (bootRingArc) bootRingArc.style.strokeDashoffset = (ringCircumference * (1 - eased)).toFixed(1);

    for (let i = bootSteps.length - 1; i >= 0; i--) {
      if (pct >= bootSteps[i][0]) {
        if (bootStatus) bootStatus.textContent = bootSteps[i][1];
        break;
      }
    }

    if (t < 1) {
      requestAnimationFrame(tickBoot);
    } else {
      bootLoader.classList.add('done');
      document.body.classList.remove('is-loading');
      if (world) world.startNameBuild();
      audio.playSystemOnline();
    }
  }
  requestAnimationFrame(tickBoot);

  // --- Scroll-Synced 3D Rocket Launch -> Galaxy Warp (0..1) + Portfolio Flight (1..7) ---
  const stops = Array.from(document.querySelectorAll('.stop'));
  const railItems = Array.from(document.querySelectorAll('.rail-item'));
  const progressBar = document.getElementById('scrollProgressBar');
  let prevActiveStation = -1;

  // Ultra-fast precision avionics glyph-lock on the eyebrow label when a station locks in (~240ms)
  const glyphSet = '0123456789ABCDEF·/';
  function runAvionicsDecode(stopEl) {
    const eyebrow = stopEl.querySelector('.eyebrow');
    if (!eyebrow) return;
    const finalText = eyebrow.dataset.finalText || eyebrow.textContent;
    eyebrow.dataset.finalText = finalText;
    let frame = 0;
    const totalFrames = 9;
    clearInterval(eyebrow._decodeTimer);
    eyebrow._decodeTimer = setInterval(() => {
      frame++;
      const revealCount = Math.floor((frame / totalFrames) * finalText.length);
      let out = '';
      for (let idx = 0; idx < finalText.length; idx++) {
        if (idx < revealCount || finalText[idx] === ' ') {
          out += finalText[idx];
        } else {
          out += glyphSet[(idx + frame * 3) % glyphSet.length];
        }
      }
      eyebrow.textContent = out;
      if (frame >= totalFrames) {
        eyebrow.textContent = finalText;
        clearInterval(eyebrow._decodeTimer);
      }
    }, 26);
  }

  function updateScroll() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const totalPct = Math.max(0, Math.min(1, scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.width = `${(totalPct * 100).toFixed(2)}%`;
    }

    if (document.documentElement.getAttribute('data-gl') !== 'on') return;

    let activeStation = 0;
    let cameraProgress = 0;

    stops.forEach((stop, i) => {
      const rect = stop.getBoundingClientRect();
      const total = rect.height;
      const p = -rect.top / total;

      if (p >= 0 && p < 1) {
        activeStation = i;
        cameraProgress = i + Math.max(0, Math.min(1, p));
      } else if (i === stops.length - 1 && p >= 1) {
        activeStation = i;
        cameraProgress = i;
      }

      const panel = stop.querySelector('.panel');
      const inner = stop.querySelector('.panel-inner');
      if (!panel || !inner) return;

      const isFirst = i === 0;
      const isLast = i === stops.length - 1;
      let opacity = 0;
      let zOffset = -110;

      if (isFirst) {
        // Hero caption fades cleanly right as the 3D rocket ignites (p ~ 0.14..0.28)
        if (p <= 0.14) {
          opacity = 1;
          zOffset = 0;
        } else if (p < 0.28) {
          const t = (p - 0.14) / 0.14;
          opacity = 1 - t;
          zOffset = 75 * t;
        }
      } else if (isLast && p >= -0.02) {
        const t = Math.max(0, Math.min(1, (p + 0.04) / 0.10));
        opacity = t;
        zOffset = -90 * (1 - t);
      } else if (p > -0.06 && p < 0.50) {
        // Text appears cleanly once the rocket has descended INTO the Planet's City,
        // and fades away cleanly right as the rocket ignites for liftoff to the next planet (p ~ 0.38..0.50)!
        if (p < 0.05) {
          const t = Math.max(0, Math.min(1, (p + 0.06) / 0.11));
          opacity = t;
          zOffset = -100 * (1 - t);
        } else if (p <= 0.36) {
          opacity = 1;
          zOffset = 0;
        } else {
          const t = Math.max(0, Math.min(1, (p - 0.36) / 0.14));
          opacity = 1 - t;
          zOffset = 100 * t;
        }
      }

      panel.style.opacity = opacity.toFixed(3);
      panel.setAttribute('data-on', opacity > 0.35 ? 'true' : 'false');
      inner.style.transform = `translate3d(0px, 0px, ${zOffset.toFixed(1)}px)`;
    });

    if (world) {
      world.setScrollProgress(cameraProgress);
    }

    railItems.forEach((item, idx) => {
      item.setAttribute('data-active', idx === activeStation ? 'true' : 'false');
    });

    if (activeStation !== prevActiveStation) {
      prevActiveStation = activeStation;
      if (activeStation >= 1 && stops[activeStation]) {
        runAvionicsDecode(stops[activeStation]);
      }
    }
  }

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll);
  updateScroll();

  // Smooth jump to focal center on chapter rail / anchor click
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      audio.playClick();
      const idx = stops.indexOf(target);
      const offsetY = target.offsetTop + (idx <= 0 ? 0 : target.offsetHeight * 0.04);
      window.scrollTo({ top: offsetY, behavior: 'smooth' });
    });
  });

  // Subtle hover tick on chapter rail & action links
  document.querySelectorAll('.rail-item, .list-row-btn').forEach((el) => {
    el.addEventListener('mouseenter', () => audio.playHover());
  });

  // --- Interactive IBVS Lock Switch ---
  const ibvsToggle = document.getElementById('ibvsToggle');
  const ibvsLabel = document.querySelector('.switch-label');
  let currentLang = localStorage.getItem('heidi_lang') || 'en';

  if (ibvsToggle && world) {
    ibvsToggle.addEventListener('change', () => {
      const on = ibvsToggle.checked;
      world.setIbvsLocked(on);
      audio.playLockToggle(on);
      if (ibvsLabel) {
        ibvsLabel.textContent = currentLang === 'id'
          ? (on ? 'Kunci target IBVS: aktif' : 'Kunci target IBVS: siaga')
          : (on ? 'IBVS target lock: engaged' : 'IBVS target lock: standby');
      }
    });
  }

  // --- Bilingual Toggle ---
  const translatableEls = document.querySelectorAll('[data-i18n]');
  const enCache = {};
  translatableEls.forEach((el) => {
    enCache[el.getAttribute('data-i18n')] = el.innerHTML;
  });

  function applyLanguage(lang) {
    document.documentElement.lang = lang;
    translatableEls.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (lang === 'id' && i18nId[key]) {
        el.innerHTML = i18nId[key];
      } else if (enCache[key]) {
        el.innerHTML = enCache[key];
      }
    });
    document.querySelectorAll('.lang-opt').forEach((opt) => {
      opt.classList.toggle('active', opt.dataset.lang === lang);
    });
    localStorage.setItem('heidi_lang', lang);
  }

  if (currentLang === 'id') applyLanguage('id');

  document.getElementById('langToggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'id' : 'en';
    applyLanguage(currentLang);
    audio.playClick();
  });

  // --- Copy Email + Toast ---
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.getElementById('copyEmailBtn').addEventListener('click', async () => {
    audio.playClick();
    try {
      await navigator.clipboard.writeText('heidischanandriana@gmail.com');
      showToast(currentLang === 'id' ? 'Email disalin!' : 'Email copied to clipboard');
    } catch {
      showToast('heidischanandriana@gmail.com');
    }
  });
})();
