// === [ANCHOR: FX-ANIMACION-PORTADA-CLIPS] ===
(function () {
  // CONFIGURACION EDITABLE POR CLIP (Cambia tiempos o archivos aqui facilmente)
  const CONFIG_CLIPS = {
    clip1: { archivo: 'clip1-patio-dunas.png', duracion: 3.2, etiqueta: 'ORIGEN PCM // PATIO DE MATERIA PRIMA' },
    clip2: { archivo: 'clip2-transformer-carton.png', duracion: 3.6, etiqueta: 'INGENIERÍA CORRUGADA // TRANSFORMER KRAFT' },
    clip3: { duracion: 1.0, etiqueta: 'DESPLIEGUE AERODINÁMICO // JUMBO PCM' }
  };

  window.iniciarOrigenCarton = function (onTerminar) {
    const stage = document.querySelector('.stage') || document.body;
    let capa = document.getElementById('fxOrigenPortada');
    if (capa) capa.remove();

    capa = document.createElement('div');
    capa.id = 'fxOrigenPortada';
    Object.assign(capa.style, {
      position: 'fixed', inset: '0', width: '100vw', height: '100vh',
      zIndex: '8', overflow: 'hidden', background: '#050b18',
      pointerEvents: 'none', transition: 'opacity 0.85s ease'
    });

    capa.innerHTML = `
      <img id="fxImgClip1" src="${CONFIG_CLIPS.clip1.archivo}" alt="Clip 1 Patio PCM"
        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.08) translateX(-1.5%);will-change:transform,opacity;">
      <img id="fxImgClip2" src="${CONFIG_CLIPS.clip2.archivo}" alt="Clip 2 Transformer Carton"
        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.04) translateY(1.5%);will-change:transform,opacity;">
      <canvas id="fxVientoCanvas" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>
      <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 48%, transparent 52%, rgba(5,11,24,0.78) 100%);pointer-events:none;"></div>
      <div id="fxHudClip" style="position:absolute;bottom:22px;left:50%;transform:translateX(-50%);background:rgba(5,11,24,0.82);border:1px solid rgba(56,189,248,0.45);color:#e0f2fe;padding:6px 18px;border-radius:99px;font:800 12px 'Segoe UI',system-ui,sans-serif;letter-spacing:1.2px;box-shadow:0 8px 24px rgba(0,0,0,0.5);">
        ${CONFIG_CLIPS.clip1.etiqueta}
      </div>
    `;
    stage.appendChild(capa);

    const img1 = document.getElementById('fxImgClip1');
    const img2 = document.getElementById('fxImgClip2');
    const hud = document.getElementById('fxHudClip');
    const canvas = document.getElementById('fxVientoCanvas');
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const onResize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener('resize', onResize);

    // Particulas de viento y trozos de carton kraft
    const particulas = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: H * (0.35 + Math.random() * 0.6),
      vx: 3.5 + Math.random() * 6.5,
      vy: -0.6 - Math.random() * 1.4,
      w: 10 + Math.random() * 18,
      h: 7 + Math.random() * 12,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.14
    }));

    function renderViento(intensidad) {
      ctx.clearRect(0, 0, W, H);
      if (intensidad <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, intensidad);
      particulas.forEach(p => {
        p.x += p.vx * (0.7 + intensidad);
        p.y += p.vy + Math.sin(p.x * 0.015) * 1.2;
        p.rot += p.vrot;
        if (p.x > W + 40) { p.x = -30; p.y = H * (0.4 + Math.random() * 0.55); }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = '#c68b53';
        ctx.strokeStyle = '#5c3412';
        ctx.lineWidth = 1;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      ctx.restore();
    }

    let terminado = false;
    window.saltarOrigenCarton = function () {
      if (terminado) return;
      terminado = true;
      window.removeEventListener('resize', onResize);
      capa.style.opacity = '0';
      setTimeout(() => { if (capa.parentNode) capa.remove(); }, 850);
      if (typeof onTerminar === 'function') onTerminar();
    };

    const t1 = CONFIG_CLIPS.clip1.duracion;
    const t2 = t1 + CONFIG_CLIPS.clip2.duracion;
    const t3 = t2 + CONFIG_CLIPS.clip3.duracion;
    const t0 = performance.now();

    function animarClips(now) {
      if (terminado) return;
      const dt = (now - t0) / 1000;

      if (dt < t1) {
        // === [CLIP 1: EL VIENTO Y LAS DUNAS] ===
        const p = dt / t1;
        const fadeIn = Math.min(1, p * 4);
        img1.style.opacity = fadeIn.toFixed(3);
        const sc = 1.08 - p * 0.06;
        const tx = -1.5 + p * 3.0;
        img1.style.transform = `scale(${sc.toFixed(4)}) translateX(${tx.toFixed(2)}%)`;
        renderViento(Math.sin(p * Math.PI) * 0.95);
      } else if (dt < t2) {
        // === [CLIP 2: EL TRANSFORMER DE CARTON Y ALAMBRE] ===
        const p = (dt - t1) / CONFIG_CLIPS.clip2.duracion;
        const trans = Math.min(1, p * 3.2);
        img2.style.opacity = trans.toFixed(3);
        img1.style.opacity = (1 - trans).toFixed(3);
        const sc2 = 1.02 + p * 0.08;
        const ty2 = 1.5 - p * 2.2;
        img2.style.transform = `scale(${sc2.toFixed(4)}) translateY(${ty2.toFixed(2)}%)`;
        if (hud && hud.textContent !== CONFIG_CLIPS.clip2.etiqueta) hud.textContent = CONFIG_CLIPS.clip2.etiqueta;
        renderViento((1 - p) * 0.55);
      } else if (dt < t3) {
        // === [CLIP 3: DESPLIEGUE Y RELEVO AL JUMBO VOLADOR] ===
        const p = (dt - t2) / CONFIG_CLIPS.clip3.duracion;
        if (hud && hud.textContent !== CONFIG_CLIPS.clip3.etiqueta) hud.textContent = CONFIG_CLIPS.clip3.etiqueta;
        const sc3 = 1.10 + p * 0.16;
        img2.style.transform = `scale(${sc3.toFixed(4)}) translateY(-1%)`;
        img2.style.filter = `brightness(${(1 + p * 0.75).toFixed(2)}) blur(${(p * 6).toFixed(1)}px)`;
        capa.style.opacity = (1 - p).toFixed(3);
        renderViento(0);
      } else {
        window.saltarOrigenCarton();
        return;
      }
      requestAnimationFrame(animarClips);
    }
    requestAnimationFrame(animarClips);
  };
})();