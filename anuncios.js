(() => {
  const POLL_INTERVAL_MS = 6000;
  const SEEN_STORAGE_KEY = 'PCM_ANNOUNCEMENTS_SEEN_V2';
  const initialSplashWasBlocked = document.documentElement.classList.contains('pcm-announcements-pending');
  const audio = new Audio();
  audio.preload = 'auto';
  audio.playsInline = true;
  audio.src = createAlertWav();
  let audioUnlocked = false;
  let overlay = null;
  let queue = [];
  let current = null;
  let sessionKey = '';
  let knownIds = null;
  let startupReplayPending = false;
  let previousBodyOverflow = '';

  function createAlertWav() {
    const sampleRate = 22050;
    const duration = 0.6;
    const samples = Math.floor(sampleRate * duration);
    const bytes = new Uint8Array(44 + samples * 2);
    const data = new DataView(bytes.buffer);
    const writeText = (offset, value) => {
      for (let index = 0; index < value.length; index++) bytes[offset + index] = value.charCodeAt(index);
    };
    writeText(0, 'RIFF');
    data.setUint32(4, 36 + samples * 2, true);
    writeText(8, 'WAVE');
    writeText(12, 'fmt ');
    data.setUint32(16, 16, true);
    data.setUint16(20, 1, true);
    data.setUint16(22, 1, true);
    data.setUint32(24, sampleRate, true);
    data.setUint32(28, sampleRate * 2, true);
    data.setUint16(32, 2, true);
    data.setUint16(34, 16, true);
    writeText(36, 'data');
    data.setUint32(40, samples * 2, true);
    for (let index = 0; index < samples; index++) {
      const time = index / sampleRate;
      const frequency = time < 0.2 ? 880 : time < 0.4 ? 660 : 880;
      const envelope = Math.min(1, time * 30, (duration - time) * 20);
      data.setInt16(44 + index * 2, Math.sin(2 * Math.PI * frequency * time) * 5200 * envelope, true);
    }
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
    }
    return `data:audio/wav;base64,${btoa(binary)}`;
  }

  function parseSession(value) {
    if (!value) return null;
    try {
      const session = typeof value === 'string' ? JSON.parse(value) : value;
      return session && (session.nomina || session.id) ? session : null;
    } catch (error) {
      console.error('No se pudo leer la sesión para consultar avisos:', error);
      return null;
    }
  }

  function getSession() {
    return parseSession(window.usuarioActual)
      || parseSession(window.currentUser)
      || parseSession(window.sesionUsuario)
      || parseSession(localStorage.getItem('PCM_ACTIVE_SESSION_V1'))
      || parseSession(sessionStorage.getItem('PCM_SESSION'))
      || parseSession(localStorage.getItem('PCM_USUARIO_ACTUAL'));
  }

  function getDb() {
    if (window.pcmSb) return window.pcmSb;
    if (!window.supabase) throw new Error('No está disponible el cliente de Supabase.');
    const key = document.documentElement.innerHTML.match(/eyJ[a-zA-Z0-9._-]+/);
    if (!key) throw new Error('No se encontró la configuración pública de Supabase.');
    window.pcmSb = window.supabase.createClient('https://clhvcrztaxdopyelkmfl.supabase.co', key[0]);
    return window.pcmSb;
  }

  function isActive(row) {
    for (const key of ['activo', 'active', 'is_active', 'publicado', 'vigente']) {
      if (row[key] === false || row[key] === 0 || String(row[key]).toLowerCase() === 'false') return false;
    }
    const status = String(row.estatus || row.estado || row.status || '').trim().toLowerCase();
    if (status && !['activo', 'active', 'publicado', 'published', 'vigente'].includes(status)) return false;
    const now = Date.now();
    const start = Date.parse(row.fecha_inicio || row.starts_at || row.start_at || '');
    const end = Date.parse(row.fecha_fin || row.fecha_expiracion || row.expires_at || row.expira_at || '');
    if (Number.isFinite(start) && start > now) return false;
    if (Number.isFinite(end) && end <= now) return false;
    return true;
  }

  function announcementId(row) {
    return String(row.id || row.uuid || row.created_at || `${row.titulo || row.title || ''}:${row.mensaje || row.contenido || ''}`);
  }

  function getSeen() {
    try {
      const result = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || '{}');
      return result && typeof result === 'object' ? result : {};
    } catch (error) {
      console.error('No se pudo leer el historial de avisos vistos:', error);
      return {};
    }
  }

  function markSeen(row) {
    const seen = getSeen();
    const key = sessionKey || 'anonymous';
    seen[key] = Array.isArray(seen[key]) ? seen[key] : [];
    const id = announcementId(row);
    if (!seen[key].includes(id)) seen[key].push(id);
    if (seen[key].length > 500) seen[key] = seen[key].slice(-500);
    try {
      localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(seen));
    } catch (error) {
      console.error('No se pudo guardar que el aviso fue leído:', error);
    }
  }

  function isSeen(row) {
    const seen = getSeen();
    return Array.isArray(seen[sessionKey]) && seen[sessionKey].includes(announcementId(row));
  }

  function safeMediaUrl(value) {
    if (!value) return '';
    try {
      const url = new URL(String(value), window.location.origin);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch (error) {
      return '';
    }
  }

  function vibrateAndPlay() {
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([300, 120, 300]);
      } catch (error) {
        console.warn('El dispositivo no permitió la vibración del aviso:', error);
      }
    }
    if (!audioUnlocked) return;
    audio.currentTime = 0;
    audio.play().catch(error => console.warn('El navegador bloqueó el audio del aviso:', error));
  }

  function unlockAudio() {
    if (audioUnlocked) return;
    audio.muted = true;
    audio.currentTime = 0;
    audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      audioUnlocked = true;
      if (current) vibrateAndPlay();
    }).catch(error => {
      audio.muted = false;
      console.warn('El navegador no permitió desbloquear el audio de avisos:', error);
    });
  }

  function showSplashAgain() {
    const splash = document.getElementById('pcmSplashScreen');
    const portada = document.getElementById('portadaSplash');
    if (!splash) return;
    splash.classList.remove('oculto');
    splash.style.display = 'flex';
    portada?.classList.add('hidden');
    if (portada) portada.style.display = 'none';
    document.body.style.overflow = 'hidden';
    ['splashTopBar', 'splashRadarImg', 'splashFloorImg', 'splashBadge1', 'splashBadge2', 'splashBadge3', 'splashBottom']
      .forEach(id => document.getElementById(id)?.classList.remove('visible'));
    document.getElementById('splashStampImg')?.classList.remove('skip-anim');
    (window._splashTimers || []).forEach(clearTimeout);
    window.pcmReiniciarSplashJumbo?.();
    window._splashTimers = [
      setTimeout(() => {
        document.getElementById('splashTopBar')?.classList.add('visible');
        document.getElementById('splashRadarImg')?.classList.add('visible');
        document.getElementById('splashFloorImg')?.classList.add('visible');
        document.getElementById('splashBadge1')?.classList.add('visible');
        document.getElementById('splashBottom')?.classList.add('visible');
      }, 3350),
      setTimeout(() => document.getElementById('splashBadge2')?.classList.add('visible'), 3470),
      setTimeout(() => document.getElementById('splashBadge3')?.classList.add('visible'), 3590)
    ];
  }

  function closeCurrent() {
    if (!current) return;
    markSeen(current);
    queue = queue.filter(row => announcementId(row) !== announcementId(current));
    if (queue.length) {
      current = queue[0];
      renderCurrent();
      return;
    }
    current = null;
    overlay?.remove();
    overlay = null;
    document.body.style.overflow = previousBodyOverflow;
    if (startupReplayPending) {
      startupReplayPending = false;
      showSplashAgain();
    }
  }

  function renderCurrent() {
    if (!current) return;
    if (!overlay) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      overlay = document.createElement('section');
      overlay.id = 'pcm-announcement-live-overlay';
      overlay.setAttribute('role', 'alertdialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'pcm-announcement-title');
      Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483647',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
        overflowY: 'auto',
        background: 'rgba(2, 6, 23, 0.96)',
        color: '#f8fafc',
        fontFamily: 'system-ui, sans-serif'
      });
      document.body.appendChild(overlay);
    }

    const card = document.createElement('article');
    Object.assign(card.style, {
      width: 'min(100%, 720px)',
      maxHeight: '100%',
      overflowY: 'auto',
      padding: '24px',
      border: '1px solid #475569',
      borderRadius: '18px',
      background: '#0f172a',
      boxShadow: '0 24px 80px rgba(0,0,0,.6)'
    });
    const label = document.createElement('p');
    label.textContent = '📢 AVISO PCM NEXO';
    label.style.cssText = 'margin:0 0 8px;color:#fca5a5;font-size:.85rem;font-weight:800;letter-spacing:.08em;';
    const title = document.createElement('h1');
    title.id = 'pcm-announcement-title';
    title.textContent = String(current.titulo || current.title || current.asunto || 'Aviso importante');
    title.style.cssText = 'margin:0 0 14px;font-size:clamp(1.4rem,5vw,2rem);line-height:1.2;';
    const message = document.createElement('p');
    message.textContent = String(current.mensaje || current.contenido || current.descripcion || current.body || current.description || '');
    message.style.cssText = 'margin:0;white-space:pre-wrap;line-height:1.65;font-size:1rem;';
    card.append(label, title, message);

    const imageUrl = safeMediaUrl(current.imagen_url || current.media_url || current.url_imagen || current.image_url || current.archivo_url);
    if (imageUrl) {
      const image = document.createElement('img');
      image.src = imageUrl;
      image.alt = '';
      image.loading = 'lazy';
      image.style.cssText = 'display:block;max-width:100%;max-height:45vh;object-fit:contain;margin:18px auto 0;border-radius:10px;';
      card.appendChild(image);
    }

    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = queue.length > 1 ? 'Cerrar aviso y continuar' : 'Cerrar aviso';
    close.style.cssText = 'display:block;width:100%;min-height:48px;margin-top:22px;border:0;border-radius:10px;background:#dc2626;color:#fff;font-size:1rem;font-weight:800;cursor:pointer;';
    close.addEventListener('click', closeCurrent);
    card.appendChild(close);
    overlay.replaceChildren(card);
    close.focus();
  }

  function addAnnouncements(rows, firstForSession) {
    const activeRows = rows.filter(isActive);
    const unseen = activeRows.filter(row => !isSeen(row));
    const newlyAdded = firstForSession
      ? unseen
      : activeRows.filter(row => !knownIds.has(announcementId(row)) && !isSeen(row));
    knownIds = new Set(activeRows.map(announcementId));
    if (firstForSession && initialSplashWasBlocked && unseen.length) startupReplayPending = true;
    const queuedIds = new Set(queue.map(announcementId));
    if (current) queuedIds.add(announcementId(current));
    newlyAdded.forEach(row => {
      if (queuedIds.has(announcementId(row))) return;
      queue.push(row);
      queuedIds.add(announcementId(row));
      vibrateAndPlay();
    });
    if (!current && queue.length) {
      current = queue[0];
      renderCurrent();
    }
  }

  async function pollAnnouncements() {
    const session = getSession();
    if (!session) {
      sessionKey = '';
      knownIds = null;
      queue = [];
      current = null;
      overlay?.remove();
      overlay = null;
      document.body.style.overflow = previousBodyOverflow;
      return;
    }
    const nextSessionKey = String(session.nomina || session.id);
    if (nextSessionKey !== sessionKey) {
      sessionKey = nextSessionKey;
      knownIds = null;
      queue = [];
      current = null;
      overlay?.remove();
      overlay = null;
      document.body.style.overflow = previousBodyOverflow;
    }

    try {
      let result;
      if (window.__pcmAnnouncementInitialFetch) {
        result = await window.__pcmAnnouncementInitialFetch;
        window.__pcmAnnouncementInitialFetch = null;
      } else {
        result = await getDb().from('anuncios_globales').select('*').limit(100);
      }
      if (result.error) throw result.error;
      const rows = Array.isArray(result.data) ? result.data : [];
      addAnnouncements(rows, knownIds === null);
    } catch (error) {
      console.error('No se pudieron consultar los avisos globales:', error);
    } finally {
      document.documentElement.classList.remove('pcm-announcements-pending');
    }
  }

  document.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) pollAnnouncements();
  });
  pollAnnouncements();
  setInterval(pollAnnouncements, POLL_INTERVAL_MS);
})();
