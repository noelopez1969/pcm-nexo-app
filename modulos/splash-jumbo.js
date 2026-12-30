// === [ANCHOR: SPLASH_JUMBO_ENGINE] ===
window.NEXO_SPLASH_LANG = 'es';
window.NEXO_TEXTS = {
  es: { sub: 'Plataforma Integral de Operaciones', skip: 'Omitir ➔', cont: 'Continuar al Acceso ➔', b1: '● Planta Activa', b2: '⚡ OEE 95%', b3: '🛡️ Safety Lock' },
  en: { sub: 'Integrated Operations Platform', skip: 'Skip ➔', cont: 'Continue to Login ➔', b1: '● Active Plant', b2: '⚡ OEE 95%', b3: '🛡️ Safety Lock' }
};

window.setSplashIdioma = function(lang) {
  window.NEXO_SPLASH_LANG = lang;
  const t = window.NEXO_TEXTS[lang] || window.NEXO_TEXTS.es;
  ['spSub','spSkip','spCont','spB1','spB2','spB3'].forEach((id,i) => { const k=['sub','skip','cont','b1','b2','b3'][i]; const el=document.getElementById(id); if(el) el.textContent = t[k]; });
};

window.iniciarVueloJumbo = function() {
  const rollo = document.getElementById('spJumboRoll');
  const sombra = document.getElementById('spRadarFloor');
  const sEl = document.getElementById('spSelloPcm');
  const jf = document.getElementById('imgJumboFinal');
  const bg = document.getElementById('spBackGlow');
  if (!rollo) return;
  if (sEl) sEl.innerHTML = window.getBrandLogoHtml('100%', 'auto');
  const DURACION = 2.6;
  const t0 = performance.now();

  function anim(now) {
    const dt = (now - t0) / 1000;
    const p = Math.min(1, dt / DURACION);
    const ease = 1 - Math.pow(1 - p, 2.2);
    const escala = 0.12 + (0.88 * p);
    const xVw = -44 * (1 - ease);
    const ySin = (-34 * (1 - ease)) + (Math.sin(p * Math.PI * 2.5) * 11 * Math.sin(p * Math.PI));
    const rot = -14 * (1 - ease) * Math.cos(p * Math.PI);

    rollo.style.transform = `translate3d(${xVw.toFixed(2)}vw, ${ySin.toFixed(2)}vh, 0) scale(${escala.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
    if (sombra) {
      sombra.style.transform = `translateX(${xVw.toFixed(2)}vw) scale(${escala.toFixed(3)})`;
      sombra.style.opacity = (0.15 + escala * 0.7).toFixed(2);
    }
    if (jf && p >= 0.88) {
      const kf = Math.min(1, (dt - (DURACION * 0.88)) / 2.2);
      const easeF = -(Math.cos(Math.PI * kf) - 1) / 2;
      jf.style.opacity = easeF.toFixed(3);
    }
    if (p >= 1 && sEl) {
      if (bg && bg.style.opacity !== '1') bg.style.opacity = '1';
      const tSello = dt - DURACION;
      if (tSello <= 0.75) {
        const k = tSello / 0.75;
        const easeGrow = 1 - Math.pow(1 - k, 2.2);
        const sc = 0.05 + (1.67 * easeGrow);
        sEl.style.opacity = Math.min(1, k * 1.2).toFixed(3);
        sEl.style.transform = `translate(-50%,-50%) rotate(-3deg) scale(${sc.toFixed(3)})`;
      } else if (tSello <= 1.20) {
        sEl.style.opacity = '1';
        sEl.style.transform = 'translate(-50%,-50%) rotate(-3deg) scale(1.720)';
      } else if (tSello <= 1.80) {
        const k2 = (tSello - 1.20) / 0.60;
        const easeBack = 1 - Math.pow(1 - k2, 2.5);
        const sc = 1.72 - (0.72 * easeBack);
        sEl.style.opacity = '1';
        sEl.style.transform = `translate(-50%,-50%) rotate(-3deg) scale(${sc.toFixed(3)})`;
      } else {
        sEl.style.opacity = '1';
        sEl.style.transform = 'translate(-50%,-50%) rotate(-3deg) scale(1)';
        const bp = document.getElementById('spBrandPill'), sk = document.getElementById('spSkip'), ct = document.getElementById('spCont');
        if (bp && bp.style.opacity !== '1') {
          bp.style.opacity = '1'; bp.style.transform = 'translateY(0)'; bp.style.pointerEvents = 'auto';
          [sk, ct].forEach(b => { if (b) { b.disabled = false; b.style.opacity = '1'; b.style.pointerEvents = 'auto'; } });
        }
      }
    }
    requestAnimationFrame(anim);
  }
  requestAnimationFrame(anim);
};
// === [END: SPLASH_JUMBO_ENGINE] ===