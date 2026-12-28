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
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch (e) { return window.__pcmVistosMem || []; }
  }

  function marcarVisto(id) {
    try {
      const vistos = getVistosIds();
      if (!vistos.includes(id)) {
        vistos.push(id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(vistos));
      }
    } catch (e) {
      window.__pcmVistosMem = window.__pcmVistosMem || [];
      if (!window.__pcmVistosMem.includes(id)) window.__pcmVistosMem.push(id);
    }
  }
  function generarWavAlertaUrl() {
    if (window.__pcmWavAlertUrl) return window.__pcmWavAlertUrl;
    const sampleRate = 22050;
    const duration = 0.55;
    const numSamples = Math.floor(sampleRate * duration);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const freq = t < 0.18 ? 987.77 : (t < 0.36 ? 1318.51 : 987.77);
      const env = Math.sin(Math.PI * ((t % 0.18) / 0.18));
      const sample = Math.max(-1, Math.min(1, Math.sin(2 * Math.PI * freq * t) * env * 0.85));
      view.setInt16(44 + i * 2, sample * 32767, true);
    }
    window.__pcmWavAlertUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
    return window.__pcmWavAlertUrl;
  }

  function tocarAlertaMovil() {
    if (_sonidoSilenciado || !_avisoActivo) return;
    try { if (navigator.vibrate) navigator.vibrate([300, 120, 300]); } catch (e) {}
    try {
      const wavUrl = generarWavAlertaUrl();
      if (!window.__pcmHtmlAudio) {
        window.__pcmHtmlAudio = new Audio(wavUrl);
        window.__pcmHtmlAudio.volume = 1.0;
      }
      window.__pcmHtmlAudio.currentTime = 0;
      window.__pcmHtmlAudio.play().catch(() => {});
    } catch (e) {}
  }

  function iniciarAlertaSonora() {
    _sonidoSilenciado = false;
    tocarAlertaMovil();
    clearInterval(_beepTimer);
    _beepTimer = setInterval(tocarAlertaMovil, 1500);
  }

  function detenerAlertaSonora() {
    _sonidoSilenciado = true;
    clearInterval(_beepTimer);
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
  }

  function mostrarSecuenciaAnuncios(cola, indice) {
    const prev = document.getElementById('pcm-aviso-overlay-fullscreen');
    if (prev) prev.remove();

    if (!cola || indice >= cola.length) {
      _avisoActivo = false;
      detenerAlertaSonora();
      liberarYReiniciarJumbo();
      return;
    }

    _avisoActivo = true;
    const aviso = cola[indice];
    const segundosTotal = Math.max(1, Number(aviso.segundos_obligatorios) || 8);

    const overlay = document.createElement('div');
    overlay.id = 'pcm-aviso-overlay-fullscreen';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0f172a;display:flex;align-items: flex-start; overflow-y: auto; padding-top: 24px; padding-bottom: 40px;justify-content:center;padding:16px;';

    let mediaHtml = '';
    if (aviso.media_url && aviso.media_tipo === 'video') {
      mediaHtml = '<video src="' + aviso.media_url + '" autoplay loop playsinline controls style="max-width:100%;max-height:300px;border-radius:12px;margin:12px auto;display:block;"></video>';
    } else if (aviso.media_url && aviso.media_tipo === 'imagen') {
      mediaHtml = '<img src="' + aviso.media_url + '" style="max-width:100%;max-height:300px;border-radius:12px;margin:12px auto;display:block;object-fit:contain;">';
    }

    const card = document.createElement('div');
    card.style.cssText = 'background:#ffffff;color:#0f172a;max-width:760px;width:100%;border-radius:20px;padding:24px;box-shadow:0 25px 60px rgba(0,0,0,0.6);text-align:center;border-top:6px solid #dc2626;';
    card.innerHTML =
      '<div style="display:inline-block;background:#fee2e2;color:#b91c1c;font-weight:800;font-size:0.78rem;padding:4px 12px;border-radius:999px;">&#128226; Comunicado Oficial PCM (' + (indice + 1) + ' de ' + cola.length + ')</div>' +
      '<h1 style="margin:12px 0 8px;font-size:1.5rem;font-weight:900;color:#0f172a;">' + (aviso.titulo || 'Aviso Oficial') + '</h1>' +
      mediaHtml +
      '<div style="font-size:1rem;line-height:1.55;white-space:pre-line;margin:12px 0 18px;text-align:left;background:#f8fafc;padding:14px 16px;border-radius:12px;border:1px solid #e2e8f0;max-height: 135px; overflow-y: auto;">' + (aviso.mensaje || '') + '</div>' +
      '<div id="pcm-aviso-sound-bar" style="margin-bottom:14px;padding:10px 14px;border-radius:10px;background:#fef3c7;color:#92400e;font-weight:700;font-size:0.85rem;cursor:pointer;">&#128276; Alerta sonora activa — Toca aquí para silenciar</div>' +
      '<button id="pcm-aviso-btn-continuar" type="button" disabled style="position:sticky;bottom:8px;z-index:20;box-shadow:0 6px 20px rgba(0,0,0,0.45);background:#94a3b8;color:#fff;border:none;border-radius:12px;padding:12px 24px;font-size:1rem;font-weight:800;cursor:not-allowed;width:100%;max-width:340px;">Espera ' + segundosTotal + 's para continuar...</button>';

    overlay.appendChild(card);
    document.body.appendChild(overlay);
    iniciarAlertaSonora();

    overlay.addEventListener('pointerdown', function() {
      preDesbloquearAudioMovil();
      if (!_sonidoSilenciado) tocarAlertaMovil();
    });

    const sBar = document.getElementById('pcm-aviso-sound-bar');
    if (sBar) {
      sBar.addEventListener('click', function(ev) {
        ev.stopPropagation();
        detenerAlertaSonora();
        sBar.style.background = '#dcfce7';
        sBar.style.color = '#166534';
        sBar.textContent = 'Alerta silenciada — Espera a que concluya el tiempo de lectura';
      });
    }

    let restantes = segundosTotal;
    const btnCont = document.getElementById('pcm-aviso-btn-continuar');

    const timer = setInterval(function() {
      restantes -= 1;
      if (restantes > 0) {
        btnCont.textContent = 'Espera ' + restantes + 's para continuar...';
      } else {
        clearInterval(timer);
        detenerAlertaSonora();
        btnCont.disabled = false;
        btnCont.style.background = 'linear-gradient(135deg,#15803d,#16a34a)';
        btnCont.style.cursor = 'pointer';
        btnCont.textContent = (indice + 1 < cola.length) ? 'Siguiente comunicado →' : 'Entendido, continuar a PCMNEXO ✓';
        btnCont.onclick = function(ev) {
          ev.stopPropagation();
          marcarVisto(aviso.id);
          overlay.remove();
          mostrarSecuenciaAnuncios(cola, indice + 1);
        };
      }
    }, 1000);
  }

  async function revisarAnunciosEnVivo() {
    if (!document.body) { setTimeout(revisarAnunciosEnVivo, 30); return; }
    if (_avisoActivo) return;

    try {
      const ahora = Date.now();
      const url = SUPABASE_URL + '/rest/v1/anuncios_globales?select=*&activo=eq.true&order=fecha_inicio.asc';
      const resp = await fetch(url, {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY }
      });

      if (!resp.ok) { if (_esCargaInicial) liberarYReiniciarJumbo(); return; }
      const data = await resp.json();
      if (!Array.isArray(data) || !data.length) { if (_esCargaInicial) liberarYReiniciarJumbo(); return; }

      const vistos = getVistosIds();
      const pendientes = data.filter(a => {
        if (vistos.includes(a.id)) return false;
        const ini = a.fecha_inicio ? new Date(a.fecha_inicio).getTime() : 0;
        const fin = a.fecha_fin ? new Date(a.fecha_fin).getTime() : Infinity;
        return ahora >= ini && ahora <= fin;
      });

      if (pendientes.length > 0) {
        mostrarSecuenciaAnuncios(pendientes, 0);
      } else if (_esCargaInicial) {
        liberarYReiniciarJumbo();
      }
    } catch (e) {
      if (_esCargaInicial) liberarYReiniciarJumbo();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', revisarAnunciosEnVivo);
  } else {
    revisarAnunciosEnVivo();
  }

  setInterval(revisarAnunciosEnVivo, 6000);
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

(function() {
  // Limpiar vistos masivos (1..500) si se guardaron por error
  try {
    const v = JSON.parse(localStorage.getItem('pcm_anuncios_vistos_v1') || '[]');
    if (Array.isArray(v) && v.length > 100) {
      localStorage.removeItem('pcm_anuncios_vistos_v1');
    }
  } catch (e) {}

  const stAl = document.createElement('style');
  stAl.id = 'pcm-alerta-movil-fix';
  stAl.textContent = `
    #pcm-aviso-overlay,
    div[style*="z-index: 99999"],
    div[style*="z-index:99999"] {
      align-items: flex-start !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important;
      padding: 20px 10px 60px 10px !important;
    }
    #pcm-aviso-overlay > div,
    div[style*="z-index: 99999"] > div,
    div[style*="z-index:99999"] > div {
      margin: 0 auto 30px auto !important;
      max-height: none !important;
    }
  `;
  document.head.appendChild(stAl);

  // Boton flotante rojo arriba a la derecha SOLO mientras haya un aviso visible
  setInterval(() => {
    const ov = document.getElementById('pcm-aviso-overlay') || Array.from(document.querySelectorAll('div')).find(d => getComputedStyle(d).position === 'fixed' && Number(getComputedStyle(d).zIndex) >= 9999 && d.offsetHeight > 200);
    let btnX = document.getElementById('pcm-btn-cerrar-rapido');
    if (ov && ov.style.display !== 'none') {
      if (!btnX) {
        btnX = document.createElement('button');
        btnX.id = 'pcm-btn-cerrar-rapido';
        btnX.textContent = '✕ Cerrar Aviso';
        btnX.style.cssText = 'position:fixed;top:12px;right:12px;z-index:100005;background:#dc2626;color:#fff;border:2px solid #fff;border-radius:999px;padding:6px 14px;font-weight:700;font-size:13px;box-shadow:0 4px 12px rgba(0,0,0,0.5);cursor:pointer;';
        btnX.onclick = () => {
          const btnInterno = ov.querySelector('button');
          if (btnInterno && /entendido|cerrar|aceptar|continuar/i.test(btnInterno.textContent || '')) {
            btnInterno.click();
          } else {
            ov.style.display = 'none';
            ov.remove();
          }
          if (window.__pcmHtmlAudio) { try { window.__pcmHtmlAudio.pause(); } catch(e){} }
          btnX.remove();
        };
        document.body.appendChild(btnX);
      }
    } else if (btnX) {
      btnX.remove();
    }
  }, 800);
})();