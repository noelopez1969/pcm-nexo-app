// === CONTROL BLINDADO DE AVISOS VISTOS (UNA SOLA VEZ POR DISPOSITIVO) ===
const PCM_AVISOS_KEY = 'pcm_anuncios_vistos_ids_v1';
function _pcmGetVistosSet() {
    const s = new Set();
    try {
        const a = JSON.parse(localStorage.getItem(PCM_AVISOS_KEY) || '[]');
        if (Array.isArray(a)) a.forEach(x => s.add(String(x)));
    } catch (e) {}
    try {
        const b = JSON.parse(sessionStorage.getItem(PCM_AVISOS_KEY) || '[]');
        if (Array.isArray(b)) b.forEach(x => s.add(String(x)));
    } catch (e) {}
    try {
        const m = document.cookie.match(new RegExp('(^| )' + PCM_AVISOS_KEY + '=([^;]+)'));
        if (m) decodeURIComponent(m[2]).split(',').filter(Boolean).forEach(x => s.add(String(x)));
    } catch (e) {}
    return s;
}
function _pcmSaveVistoId(id) {
    if (id === undefined || id === null) return;
    const s = _pcmGetVistosSet();
    s.add(String(id));
    const arr = Array.from(s);
    const json = JSON.stringify(arr);
    try { localStorage.setItem(PCM_AVISOS_KEY, json); } catch (e) {}
    try { sessionStorage.setItem(PCM_AVISOS_KEY, json); } catch (e) {}
    try {
        const exp = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
        document.cookie = `${PCM_AVISOS_KEY}=${encodeURIComponent(arr.join(','))}; expires=${exp}; path=/; SameSite=Lax`;
    } catch (e) {}
}
(function() {
  if (window.__pcmAnunciosIniciado) return;
  window.__pcmAnunciosIniciado = true;

  const SUPABASE_URL = 'https://clhvcrztaxdopyelkmfl.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsaHZjcnp0YXhkb3B5ZWxrbWZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODg2NjAsImV4cCI6MjExMTk2NDY2MH0.8EpRN4DQurpcZwx7oc8oXUj_7PzWZHiy_sSs3u7RFXM';
  const STORAGE_KEY = 'pcm_anuncios_vistos_v1';

  const styleBlock = document.createElement('style');
  styleBlock.id = 'pcm-aviso-splash-blocker';
  styleBlock.textContent = '#pcmSplashScreen, #portadaSplash, #splashJumboWrap { opacity: 0 !important; visibility: hidden !important; animation-play-state: paused !important; } #pcmSplashScreen *, #portadaSplash * { animation-play-state: paused !important; }';
  (document.head || document.documentElement).appendChild(styleBlock);

  let _audioCtx = null;
  let _beepTimer = null;
  let _sonidoSilenciado = false;
  let _avisoActivo = false;
  let _esCargaInicial = true;

  function preDesbloquearAudioMovil() {
    try {
      const wavUrl = generarWavAlertaUrl();
      if (!window.__pcmHtmlAudio) {
        window.__pcmHtmlAudio = new Audio(wavUrl);
      }
      if (!_avisoActivo) {
        window.__pcmHtmlAudio.volume = 0.01;
        window.__pcmHtmlAudio.play().then(() => {
          window.__pcmHtmlAudio.pause();
          window.__pcmHtmlAudio.currentTime = 0;
          window.__pcmHtmlAudio.volume = 1.0;
          window.__pcmAudioDesbloqueado = true;
        }).catch(() => {});
      } else if (!_sonidoSilenciado) {
        window.__pcmHtmlAudio.volume = 1.0;
        window.__pcmHtmlAudio.play().catch(() => {});
      }
    } catch (e) {}
  }

  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(evt => {
    window.addEventListener(evt, preDesbloquearAudioMovil, { passive: true });
  });

  function liberarYReiniciarJumbo() {
    const blocker = document.getElementById('pcm-aviso-splash-blocker');
    if (blocker) blocker.remove();
    if (!_esCargaInicial) return;
    _esCargaInicial = false;

    const cinSplash = document.getElementById('pcmSplashScreen');
    const loginSplash = document.getElementById('portadaSplash');
    const jumboWrap = document.getElementById('splashJumboWrap');

    [cinSplash, loginSplash, jumboWrap].forEach(el => {
      if (!el) return;
      el.classList.remove('oculto', 'hidden', 'skip-anim');
      el.style.visibility = 'visible';
      el.style.opacity = '1';
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
      el.querySelectorAll('*').forEach(child => {
        child.classList.remove('skip-anim');
        const prevAnim = child.style.animation;
        child.style.animation = 'none';
        void child.offsetWidth;
        child.style.animation = prevAnim || '';
        child.style.animationPlayState = 'running';
      });
    });

    if (loginSplash && (!cinSplash || cinSplash.style.display === 'none')) {
      loginSplash.style.display = 'flex';
    }

    // Reinicia la secuencia escalonada de vuelo del jumbo y aparición de insignias
    const idsSecuencia = ['splashTopBar','splashRadarImg','splashFloorImg','splashBadge1','splashBadge2','splashBadge3','splashBottom'];
    idsSecuencia.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('visible');
    });

    if (jumboWrap) {
      jumboWrap.style.opacity = '0';
      requestAnimationFrame(() => {
        jumboWrap.style.opacity = '1';
      });
    }

    setTimeout(() => document.getElementById('splashTopBar')?.classList.add('visible'), 300);
    setTimeout(() => document.getElementById('splashRadarImg')?.classList.add('visible'), 700);
    setTimeout(() => document.getElementById('splashFloorImg')?.classList.add('visible'), 1100);
    setTimeout(() => document.getElementById('splashBadge1')?.classList.add('visible'), 1500);
    setTimeout(() => document.getElementById('splashBadge2')?.classList.add('visible'), 1800);
    setTimeout(() => document.getElementById('splashBadge3')?.classList.add('visible'), 2100);
    setTimeout(() => document.getElementById('splashBottom')?.classList.add('visible'), 2400);
  }

  function getVistosIds() {
    return Array.from(_pcmGetVistosSet());
})();

(function() {
  async function actualizarBannersDinamicos() {
    try {
      const sb = window.pcmsb || window.supabaseClient || (typeof pcmsb !== "undefined" ? pcmsb : null);
      if (!sb) return;
      const ahora = new Date().toISOString();
      const { data, error } = await sb
        .from('anuncios_globales')
        .select('*')
        .eq('activo', true)
        .lte('fecha_inicio', ahora)
        .gte('fecha_fin', ahora)
        .order('id', { ascending: false });
      if (error || !Array.isArray(data)) return;

      // A. Banner Principal de Indice PCMNEXO
      const bIndice = data.find(a => String(a.titulo || '').startsWith('[BANNER_INDICE]'));
      if (bIndice) {
        const cleanTitle = String(bIndice.titulo).replace('[BANNER_INDICE]', '').trim();
        const h2Idx = Array.from(document.querySelectorAll('h2')).find(el => /Índice PCMNEXO/i.test(el.textContent));
        if (h2Idx) {
          const card = h2Idx.closest('div[style*="border"], section, .card') || h2Idx.parentElement?.parentElement;
          if (card) {
            if (cleanTitle) h2Idx.textContent = cleanTitle;
            const pDesc = card.querySelector('p');
            if (pDesc && bIndice.mensaje) pDesc.textContent = bIndice.mensaje;
            const imgIdx = card.querySelector('img');
            if (imgIdx && bIndice.media_url) imgIdx.src = bIndice.media_url;
          }
        }
      }

      // B. Banner Evento / Convivencia en Pizarron y Avisos
      const bPiz = data.find(a => String(a.titulo || '').startsWith('[BANNER_PIZARRON]'));
      if (bPiz) {
        const cleanTitle = String(bPiz.titulo).replace('[BANNER_PIZARRON]', '').trim();
        const h2Ev = Array.from(document.querySelectorAll('h2')).find(el => /Gran Fiesta Navideña|Convivencia/i.test(el.textContent) || el.dataset.pcmBannerEv === '1');
        if (h2Ev) {
          h2Ev.dataset.pcmBannerEv = '1';
          if (cleanTitle) h2Ev.textContent = cleanTitle;
          const wrap = h2Ev.parentElement;
          if (wrap) {
            const ps = wrap.querySelectorAll('p');
            if (ps.length && bPiz.mensaje) {
              ps[0].innerHTML = bPiz.mensaje.replace(/\n/g, '<br>');
              for (let i = 1; i < ps.length; i++) ps[i].style.display = 'none';
            }
          }
          if (bPiz.media_url) {
            const modalImg = Array.from(document.querySelectorAll('img')).find(im => /Fiesta Navideña/i.test(im.alt || '') || im.dataset.pcmFlyerEv === '1');
            if (modalImg) {
              modalImg.dataset.pcmFlyerEv = '1';
              modalImg.src = bPiz.media_url;
            }
          }
        }
      }
    } catch (e) {}
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(actualizarBannersDinamicos, 1200);
    setInterval(actualizarBannersDinamicos, 10000);
  });
})();

