// === [ANCHOR: THEME_ENGINE_CONFIG] ===
window.NEXO_THEMES = {
  corporativo: { label: 'Corporativo Oficial', bg: 'linear-gradient(135deg,#1d4ed8,#2563eb)', border: '#60a5fa', color: '#ffffff' },
  navidad:     { label: 'Navidad / Fin de Año', bg: 'linear-gradient(135deg,#b91c1c,#15803d)', border: '#fde047', color: '#ffffff' },
  patrio:      { label: 'Fiestas Patrias MX', bg: 'linear-gradient(135deg,#15803d,#b91c1c)', border: '#ffffff', color: '#ffffff' },
  seguridad:   { label: 'Semana Seguridad EHS', bg: 'linear-gradient(135deg,#d97706,#b45309)', border: '#fef08a', color: '#ffffff' },
  banner:      { label: 'Banner Prefabricado', bg: '', border: '#38bdf8', color: '#ffffff' }
};
window.aplicarTemaBotones = function(temaKey, bannerDataUrl) {
  const cfg = window.NEXO_THEMES[temaKey] || window.NEXO_THEMES.corporativo;
  localStorage.setItem('NEXO_BTN_THEME_V1', JSON.stringify({ temaKey, bannerDataUrl: bannerDataUrl || '' }));
  document.querySelectorAll('.nexo-op-btn').forEach(btn => {
    if (temaKey === 'banner' && bannerDataUrl) {
      btn.style.backgroundImage = `linear-gradient(rgba(15,23,42,0.52),rgba(15,23,42,0.52)), url("${bannerDataUrl}")`;
      btn.style.backgroundSize = 'cover'; btn.style.backgroundPosition = 'center';
    } else { btn.style.backgroundImage = cfg.bg; btn.style.backgroundSize = ''; }
    btn.style.borderColor = cfg.border; btn.style.color = cfg.color;
  });
};
// === [END: THEME_ENGINE_CONFIG] ===
window.BTN_INDICE_STYLE = 'display:inline-flex;align-items:center;justify-content:center;gap:6px;width:128px;height:42px;min-width:128px;max-width:128px;min-height:42px;max-height:42px;background:#1e293b;color:#ffffff;border:2px solid #38bdf8;border-radius:10px;font-weight:800;font-size:13.5px;cursor:pointer;text-decoration:none;flex-shrink:0;';
