(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // Year in footer
  const yearEl = $('yearNow');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Sticky Nav
  const nav = $('nav');
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu
  const navToggle = $('navToggle');
  const mobileMenu = $('mobileMenu');
  if (navToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    navToggle.addEventListener('click', () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  }

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // ---------- AGENDA ----------
  const agendaTabs = $('agendaTabs');
  const tourList = $('tourList');
  let agendaMonths = [];
  let activeMonthIdx = 0;

  function parseEventLine(line) {
    // Format: "04/12 (19h) - Humaita Mall - Taubaté" ou "26/12 - Festa Particular - Taubaté" (sem horário)
    const m = /^(\d{2}\/\d{2})(?:\s*\(([^)]+)\))?\s*-\s*(.+)$/.exec(line.trim());
    if (!m) return { date: '', time: '', venue: line, city: '' };
    const parts = m[3].split(/\s+-\s+/);
    const venue = (parts[0] || m[3])
      .replace(/\s*\(\s*(?:in[ií]cio\s+)?\d{1,2}h(?:\d{2})?\s*\)/gi, '')
      .replace(/\bfesta\s+part[ií]cular\b/gi, 'Evento particular')
      .trim();
    const city = parts.slice(1).join(' · ') || 'Vale do Paraíba';
    return { date: m[1], time: m[2] || '—', venue, city };
  }

  function renderAgenda() {
    if (!agendaMonths.length) {
      tourList.innerHTML = '<div class="tour-loading">Consulte nossas redes sociais ou WhatsApp para a agenda atualizada.</div>';
      return;
    }
    agendaTabs.innerHTML = agendaMonths.map((m, idx) =>
      `<button type="button" class="tab-btn${idx === activeMonthIdx ? ' active' : ''}" role="tab" aria-selected="${idx === activeMonthIdx}" data-m="${idx}">${esc(m.month)} (${m.events.length})</button>`
    ).join('');
    agendaTabs.querySelectorAll('[data-m]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMonthIdx = Number(btn.dataset.m);
        renderAgenda();
      });
    });

    const cur = agendaMonths[activeMonthIdx] || agendaMonths[0];
    tourList.innerHTML = (cur.events || []).map((line) => {
      const ev = parseEventLine(line);
      const q = encodeURIComponent(`${ev.venue} ${ev.city}`);
      return `
        <article class="tour-row">
          <div class="tour-date">${esc(ev.date)}<small>${esc(cur.month)}</small></div>
          <div class="tour-time">${esc(ev.time)}</div>
          <div class="tour-venue">${esc(ev.venue)}</div>
          <div class="tour-city">${esc(ev.city)}</div>
          <a class="tour-action" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener noreferrer">Mapa ↗</a>
        </article>`;
    }).join('');
  }

  const LIVE_AGENDA_URL = 'https://todogs-palco.179.197.239.189.sslip.io/api/public/agenda';

  function applyAgenda(data) {
    agendaMonths = (data && data.months) || [];
    const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const curName = monthNames[new Date().getMonth()];
    const idx = agendaMonths.findIndex((m) => norm(m.month) === norm(curName));
    activeMonthIdx = idx >= 0 ? idx : 0;
    renderAgenda();
  }

  fetch(LIVE_AGENDA_URL)
    .then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then((data) => {
      if (!data || !Array.isArray(data.months) || !data.months.length) throw new Error('empty');
      applyAgenda(data);
    })
    .catch(() => {
      fetch('data/agenda.json')
        .then((r) => r.json())
        .then(applyAgenda)
        .catch(() => {
          tourList.innerHTML = '<div class="tour-loading">Consulte nosso Instagram @2dogsacustico para a agenda atualizada.</div>';
        });
    });

  // ---------- VIDEOS ----------
  const VIDEOS = [
    {
      title: 'More Than Words — Extreme',
      tag: 'ACÚSTICO AO VIVO',
      thumb: 'assets/img/studio-rehearsal.jpg',
      pos: '50% 4%',
      driveId: '1xQHHTzllEzSUKDOBFbny-xNcHtmnip2K',
      url: 'https://drive.google.com/file/d/1xQHHTzllEzSUKDOBFbny-xNcHtmnip2K/view'
    },
    {
      title: 'Wanted Dead or Alive — Bon Jovi',
      tag: 'CLASSIC ROCK',
      thumb: 'assets/img/video-bonjovi.jpg',
      pos: '50% 10%',
      driveId: '1_O1F0Si4nqokOZcTwSKW8-lx9R6N3-ZJ',
      url: 'https://drive.google.com/file/d/1_O1F0Si4nqokOZcTwSKW8-lx9R6N3-ZJ/view'
    },
    {
      title: 'House of the Rising Sun — The Animals',
      tag: 'BLUES & ROCK',
      thumb: 'assets/img/studio-mic.jpg',
      pos: '50% 4%',
      driveId: '1mEL5Z-IB7SkW6H0oxVJ1b65dCoBbaRG6',
      url: 'https://drive.google.com/file/d/1mEL5Z-IB7SkW6H0oxVJ1b65dCoBbaRG6/view'
    },
    {
      title: 'Compilado de Vídeos — Show Ao Vivo',
      tag: 'HIGHLIGHTS',
      thumb: 'assets/img/video-compilado.jpg',
      pos: '50% 14%',
      driveId: '1jyKx-ubuHmOQQdBNT9zKmKq0MKik2vGF',
      url: 'https://drive.google.com/file/d/1jyKx-ubuHmOQQdBNT9zKmKq0MKik2vGF/view'
    }
  ];

  const videoGrid = $('videoGrid');
  const videoModal = $('videoModal');
  const vmTitle = $('vmTitle');
  const vmIframe = $('vmIframe');
  const vmExternal = $('vmExternal');

  function openVideo(v) {
    if (typeof window.__todogsPauseBgForVideo === 'function') window.__todogsPauseBgForVideo();
    vmTitle.textContent = v.title;
    vmExternal.href = v.url;
    vmIframe.src = `https://drive.google.com/file/d/${v.driveId}/preview`;
    videoModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeVideo() {
    videoModal.hidden = true;
    vmIframe.src = '';
    document.body.style.overflow = '';
    if (typeof window.__todogsResumeBgAfterVideo === 'function') window.__todogsResumeBgAfterVideo();
  }

  if (videoGrid) {
    videoGrid.innerHTML = VIDEOS.map((v, i) => `
      <button type="button" class="video-card" data-vid="${i}">
        <div class="video-thumb">
          <img src="${esc(v.thumb)}" alt="${esc(v.title)}" style="object-position:${esc(v.pos)}" loading="lazy">
          <span class="play-badge" aria-hidden="true"></span>
        </div>
        <div class="video-meta">
          <h3>${esc(v.title)}</h3>
          <span>${esc(v.tag)}</span>
        </div>
      </button>
    `).join('');
    videoGrid.querySelectorAll('[data-vid]').forEach((btn) => {
      btn.addEventListener('click', () => openVideo(VIDEOS[Number(btn.dataset.vid)]));
    });
  }
  $('vmClose')?.addEventListener('click', closeVideo);
  videoModal?.addEventListener('click', (e) => { if (e.target === videoModal) closeVideo(); });

  // ---------- REPERTOIRE ----------
  const repTabs = $('repTabs');
  const repGrid = $('repGrid');
  const repSearch = $('repSearch');
  const repMore = $('repMore');
  const repTotalStat = $('repTotalStat');

  let repData = { internacional: [], nacional: [], sertanejo: [], forro: [] };
  let repCat = 'all';
  let repExpanded = false;

  const CAT_LABELS = [
    ['all', 'Todos'],
    ['internacional', 'Rock & Pop Internacional'],
    ['nacional', 'Nacional'],
    ['sertanejo', 'Sertanejo'],
    ['forro', 'Forró & Xote']
  ];

  function splitSong(raw) {
    const idx = raw.lastIndexOf(' - ');
    if (idx > 0) return [raw.slice(0, idx), raw.slice(idx + 3)];
    return [raw, ''];
  }

  function renderRepertoire() {
    const q = norm(repSearch ? repSearch.value.trim() : '');
    const allList = [...repData.internacional, ...repData.nacional, ...repData.sertanejo, ...repData.forro];
    const counts = {
      all: allList.length,
      internacional: repData.internacional.length,
      nacional: repData.nacional.length,
      sertanejo: repData.sertanejo.length,
      forro: repData.forro.length
    };

    repTabs.innerHTML = CAT_LABELS.map(([k, label]) =>
      `<button type="button" class="tab-btn${repCat === k ? ' active' : ''}" role="tab" aria-selected="${repCat === k}" data-cat="${k}">${esc(label)} (${counts[k]})</button>`
    ).join('');
    repTabs.querySelectorAll('[data-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        repCat = b.dataset.cat;
        repExpanded = false;
        renderRepertoire();
      });
    });

    const source = repCat === 'all' ? allList : (repData[repCat] || []);
    const filtered = q ? source.filter((s) => norm(s).includes(q)) : source;
    const limit = (repExpanded || q) ? filtered.length : 30;
    const shown = filtered.slice(0, limit);

    if (!shown.length) {
      repGrid.innerHTML = '<p style="color:var(--muted);grid-column:1/-1">Nenhuma música encontrada com esse filtro.</p>';
    } else {
      repGrid.innerHTML = shown.map((item) => {
        const [song, artist] = splitSong(item);
        return `<div class="rep-item"><b>${esc(song)}</b><span>${esc(artist)}</span></div>`;
      }).join('');
    }

    if (repMore) {
      const hasMore = !q && !repExpanded && filtered.length > 30;
      repMore.hidden = !hasMore;
      repMore.textContent = `Ver todas as ${filtered.length} músicas`;
    }
  }

  repSearch?.addEventListener('input', renderRepertoire);
  repMore?.addEventListener('click', () => { repExpanded = true; renderRepertoire(); });

  fetch('data/repertoire.json')
    .then((r) => r.json())
    .then((data) => {
      repData = {
        internacional: data.internacional || [],
        nacional: data.nacional || [],
        sertanejo: data.sertanejo || [],
        forro: data.forro || []
      };
      const total = repData.internacional.length + repData.nacional.length + repData.sertanejo.length + repData.forro.length;
      if (repTotalStat && total) repTotalStat.textContent = `${total}+`;
      renderRepertoire();
    })
    .catch(() => {});

  // ---------- GALLERY & LIGHTBOX ----------
  const GALLERY = [
    { src: 'assets/img/studio-cover.jpg', cap: "To Dog's Acoustic Duo · Editorial", cls: 'wide', pos: '50% 18%' },
    { src: 'assets/img/palco-the-fog.jpg', cap: 'Palco · Taubatexas & The Fog', cls: 'wide', pos: '50% 55%' },
    { src: 'assets/img/studio-mic.jpg', cap: 'Ao Vivo em Palco', cls: '', pos: '50% 4%' },
    { src: 'assets/img/studio-rehearsal.jpg', cap: 'Ensaio Acústico', cls: '', pos: '50% 4%' },
    { src: 'assets/img/studio-duo.jpg', cap: 'Iago & Roberto', cls: '', pos: '50% 6%' },
    { src: 'assets/img/palco-setup.jpg', cap: 'Setup de Palco · The Fog', cls: 'wide', pos: '50% 50%' },
    { src: 'assets/img/duo-live.jpg', cap: 'Show Ao Vivo · Vale do Paraíba', cls: 'wide', pos: '50% 20%' }
  ];

  const galleryGrid = $('galleryGrid');
  const lightbox = $('lightbox');
  const lbImg = $('lbImg');
  const lbCap = $('lbCap');
  const lbPrev = $('lbPrev');
  const lbNext = $('lbNext');
  let lbItems = GALLERY;
  let lbIdx = 0;

  function openLightbox(items, idx) {
    lbItems = items;
    lbIdx = idx;
    const item = lbItems[lbIdx];
    lbImg.src = item.src;
    lbImg.alt = item.cap;
    lbCap.textContent = item.cap;
    const single = lbItems.length <= 1;
    lbPrev.hidden = single;
    lbNext.hidden = single;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  function stepLightbox(dir) {
    lbIdx = (lbIdx + dir + lbItems.length) % lbItems.length;
    openLightbox(lbItems, lbIdx);
  }

  if (galleryGrid) {
    galleryGrid.innerHTML = GALLERY.map((g, i) => `
      <button type="button" class="gal-card ${g.cls}" data-gal="${i}">
        <img src="${esc(g.src)}" alt="${esc(g.cap)}" style="object-position:${esc(g.pos)}" loading="lazy">
        <span class="gal-cap">${esc(g.cap)}</span>
      </button>
    `).join('');
    galleryGrid.querySelectorAll('[data-gal]').forEach((b) => {
      b.addEventListener('click', () => openLightbox(GALLERY, Number(b.dataset.gal)));
    });
  }

  const RIDER_ITEM = [{ src: 'assets/img/stage-plot-rider.png', cap: "Stage Plot & Rider Técnico · To Dog's Acoustic Duo" }];
  $('riderCard')?.addEventListener('click', () => openLightbox(RIDER_ITEM, 0));
  $('openRiderBtn')?.addEventListener('click', () => openLightbox(RIDER_ITEM, 0));

  $('lbClose')?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => stepLightbox(-1));
  lbNext?.addEventListener('click', () => stepLightbox(1));
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft' && lbItems.length > 1) stepLightbox(-1);
      else if (e.key === 'ArrowRight' && lbItems.length > 1) stepLightbox(1);
    } else if (!videoModal.hidden && e.key === 'Escape') {
      closeVideo();
    }
  });

  // ---------- BACKGROUND MUSIC PLAYER (YouTube IFrame API - Shuffled Playlist) ----------
  const BG_TRACKS = [
    'UCn2c4j0Jwk',
    'wOCSldjP09E',
    'MW5MIx7HHVk',
    'jVLNB3d-2cA',
    'T80B7s7ekGo'
  ];

  function buildShuffledQueue() {
    const arr = BG_TRACKS.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    try {
      const last = localStorage.getItem('todogs.lastBgTrack');
      if (last && arr.length > 1 && arr[0] === last) {
        arr.push(arr.shift());
      }
      localStorage.setItem('todogs.lastBgTrack', arr[0]);
    } catch (e) {}
    return arr;
  }

  const bgQueue = buildShuffledQueue();
  let bgTrackIdx = 0;
  let failedTracks = 0;
  const BG_VIDEO_ID = bgQueue[0];
  const musicBtn = $('musicToggle');
  const enterSplash = $('enterSplash');
  const enterBtn = $('enterBtn');
  let ytPlayer = null;
  let ytReady = false;
  let isPlaying = false;
  let isMutedAutoplay = false;
  let userPaused = false;
  let wantUnmuteOnReady = false;
  let pausedForVideoModal = false;

  if (enterSplash) {
    document.body.style.overflow = 'hidden';
    const handleEnter = (e) => {
      if (e) e.stopPropagation();
      if (enterSplash.classList.contains('is-leaving')) return;
      startBgMusic();
      enterSplash.classList.add('is-leaving');
      document.body.style.overflow = '';
      setTimeout(() => { enterSplash.remove(); }, 650);
    };
    enterSplash.addEventListener('click', handleEnter);
    if (enterBtn) enterBtn.addEventListener('click', handleEnter);
  }

  function syncMusicUI() {
    if (!musicBtn) return;
    const audible = isPlaying && !isMutedAutoplay;
    musicBtn.classList.toggle('is-playing', audible);
    musicBtn.classList.toggle('needs-unlock', !audible && !userPaused);
    musicBtn.setAttribute('aria-pressed', audible ? 'true' : 'false');
    const lbl = audible ? 'Pausar música' : 'Continuar música';
    musicBtn.setAttribute('aria-label', lbl);
    musicBtn.setAttribute('title', lbl);
  }

  function removeUnlockListeners() {
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((evName) => {
      window.removeEventListener(evName, unlockAudio);
    });
  }

  function startBgMusic() {
    userPaused = false;
    isMutedAutoplay = false;
    if (ytReady && ytPlayer) {
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(55);
        ytPlayer.playVideo();
      } catch (e) {}
    } else {
      wantUnmuteOnReady = true;
    }
    syncMusicUI();
  }

  function pauseBgMusic(byUser) {
    if (byUser) userPaused = true;
    isMutedAutoplay = false;
    wantUnmuteOnReady = false;
    if (ytReady && ytPlayer) {
      try { ytPlayer.pauseVideo(); } catch (e) {}
    }
    isPlaying = false;
    syncMusicUI();
  }

  function unlockAudio(e) {
    if (e && e.target && musicBtn && musicBtn.contains(e.target)) return;
    if (userPaused || !videoModal.hidden) return;
    startBgMusic();
    if (ytReady) {
      setTimeout(() => {
        if (isPlaying && !isMutedAutoplay) removeUnlockListeners();
      }, 300);
    }
  }

  window.__todogsPauseBgForVideo = function () {
    if (isPlaying) {
      pausedForVideoModal = true;
      pauseBgMusic(false);
    }
  };
  window.__todogsResumeBgAfterVideo = function () {
    if (pausedForVideoModal && !userPaused) {
      pausedForVideoModal = false;
      startBgMusic();
    }
  };

  if (musicBtn) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isPlaying && !isMutedAutoplay) {
        pauseBgMusic(true);
      } else {
        startBgMusic();
      }
    });

    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((evName) => {
      window.addEventListener(evName, unlockAudio, { passive: true });
    });

    window.onYouTubeIframeAPIReady = function () {
      const hostEl = $('bgMusicHost');
      if (!hostEl) return;
      const ifr = document.createElement('iframe');
      ifr.id = 'bgMusicFrame';
      ifr.title = 'Trilha sonora de fundo';
      ifr.width = '240';
      ifr.height = '135';
      ifr.allow = 'autoplay; encrypted-media';
      ifr.referrerPolicy = 'strict-origin-when-cross-origin';
      const qs = new URLSearchParams({
        enablejsapi: '1',
        autoplay: '1',
        mute: '1',
        controls: '0',
        disablekb: '1',
        fs: '0',
        modestbranding: '1',
        playsinline: '1',
        rel: '0',
        origin: window.location.origin
      });
      ifr.src = `https://www.youtube.com/embed/${BG_VIDEO_ID}?${qs.toString()}`;
      ifr.addEventListener('load', () => {
        ytPlayer = new window.YT.Player('bgMusicFrame', {
          events: {
            onReady: (ev) => {
              ytReady = true;
              if (userPaused) {
                try { ev.target.pauseVideo(); } catch (e) {}
                return;
              }
              try {
                // Tenta desmutar imediatamente; se o navegador permitir autoplay com som, já toca audível
                ev.target.unMute();
                ev.target.setVolume(55);
                ev.target.playVideo();
                setTimeout(() => {
                  if (userPaused || !ytPlayer) return;
                  const st = ytPlayer.getPlayerState ? ytPlayer.getPlayerState() : -1;
                  const muted = ytPlayer.isMuted ? ytPlayer.isMuted() : false;
                  if (st === window.YT.PlayerState.PLAYING && !muted) {
                    isPlaying = true;
                    isMutedAutoplay = false;
                    removeUnlockListeners();
                    syncMusicUI();
                  } else if (wantUnmuteOnReady) {
                    ytPlayer.unMute();
                    ytPlayer.setVolume(55);
                    ytPlayer.playVideo();
                  } else {
                    // Navegador bloqueou som automático: mantém rodando no mudo para liberar em 0ms no 1º toque
                    isMutedAutoplay = true;
                    ytPlayer.mute();
                    ytPlayer.playVideo();
                    syncMusicUI();
                  }
                }, 700);
              } catch (e) {}
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                isPlaying = true;
                try { isMutedAutoplay = !!ytPlayer.isMuted(); } catch (e) {}
                if (!isMutedAutoplay) removeUnlockListeners();
                syncMusicUI();
              } else if (ev.data === window.YT.PlayerState.PAUSED) {
                isPlaying = false;
                syncMusicUI();
              } else if (ev.data === window.YT.PlayerState.ENDED) {
                if (!userPaused) {
                  bgTrackIdx = (bgTrackIdx + 1) % bgQueue.length;
                  try {
                    ytPlayer.loadVideoById(bgQueue[bgTrackIdx]);
                    ytPlayer.setVolume(55);
                  } catch (e) {}
                }
              }
            },
            onError: () => {
              failedTracks += 1;
              if (failedTracks < bgQueue.length && !userPaused) {
                bgTrackIdx = (bgTrackIdx + 1) % bgQueue.length;
                try {
                  ytPlayer.loadVideoById(bgQueue[bgTrackIdx]);
                  ytPlayer.unMute();
                  ytPlayer.setVolume(55);
                  ytPlayer.playVideo();
                } catch (e) {}
              }
            }
          }
        });
      }, { once: true });
      hostEl.appendChild(ifr);
    };

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);
  }
})();
