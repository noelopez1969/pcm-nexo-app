window.BRAND_ASSETS = { version: '20261230134859', logoOficial: 'logo-pcm.png?v=20261230142056', jumboVuelo: 'jumbo-vuelo.png?v=20261230142056', jumboFinal: 'jumbo-cad-final.png?v=20261230142056' };
window.APP_BRAND = JSON.parse(localStorage.getItem('NEXO_BRAND_CFG_V1') || 'null') || {
  appName: 'NEXUS OPS',
  appSubtitle: 'Plataforma Integral de Operaciones',
  companyName: 'Papeles y Conversiones de México S.A. de C.V.',
  plantName: 'Planta Papel Guadalupe, N.L.',
  primaryColor: '#d71920',
  secondaryColor: '#18181b',
  logoMode: 'PCM_SVG',
  logoCustomUrl: '',
  docHeaderCode: 'FO-OPS-GEN-01'
};
window.getBrandLogoHtml = function(w = 140, h = 90) {
  const b = window.APP_BRAND;
  if (b.logoMode === 'CUSTOM' && b.logoCustomUrl) return `<img src="${b.logoCustomUrl}" alt="${b.companyName}" style="max-width:${w}px;max-height:${h}px;object-fit:contain;display:block;">`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 360 240" xmlns="http://w3.org" style="display:block;"><path d="M52,96 C50,62 84,26 146,16 C204,7 268,26 306,56 C276,42 238,35 198,38 C236,48 258,72 250,96 C241,122 194,136 142,126 C125,123 111,117 101,111 C138,119 188,112 206,92 C219,77 206,57 172,50 C136,43 96,57 90,78 C87,88 92,96 102,101 L52,96 Z" fill="#d71920"/><ellipse cx="160" cy="80" rx="28" ry="17" transform="rotate(-4 160 80)" fill="#18181b"/><g fill="#18181b"><path d="M22,226 L44,142 L112,142 C136,142 148,154 143,174 C138,194 121,206 96,206 L64,206 L59,226 Z M71,182 L92,182 C102,182 108,178 110,171 C111,165 107,162 98,162 L76,162 Z"/><path d="M214,168 C208,163 200,160 190,160 C172,160 160,170 157,184 C154,198 164,208 182,208 C192,208 201,205 208,200 L203,222 C194,226 183,228 171,228 C136,228 116,210 122,184 C128,158 156,140 192,140 C205,140 216,142 224,146 Z"/><path d="M212,226 L232,142 L268,142 L276,188 L304,142 L340,142 L320,226 L290,226 L302,175 L273,222 L256,222 L249,175 L237,226 Z"/></g></svg>`;
};
// === [OVERRIDE: LOGO OFICIAL PCM BLANCO] ===
localStorage.removeItem('NEXO_CUSTOM_LOGO_V1');
window.BRAND_ASSETS = { version: '20261230134914', logoOficial: 'logo-pcm.png?v=20261230142056', jumboVuelo: 'jumbo-vuelo.png?v=20261230142056', jumboFinal: 'jumbo-cad-final.png?v=20261230142056' };
window.getBrandLogoHtml = function(w = 96, h = 58) {
  return '<div style="background:#ffffff;padding:2px 6px;border-radius:10px;overflow:hidden;border:1px solid #cbd5e1;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,0.3);"><img src="' + window.BRAND_ASSETS.logoOficial + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" alt="PCM" style="width:' + w + 'px;height:' + h + 'px;object-fit:contain;display:block;"><svg viewBox="0 0 220 135" style="width:' + w + 'px;height:' + h + 'px;display:none;"><path d="M22,46 C55,14 155,10 192,48 C158,28 72,28 45,52 C32,63 58,74 108,68 C148,63 172,46 164,34 C186,44 178,74 128,82 C68,91 8,70 22,46 Z" fill="#d71920"/><ellipse cx="104" cy="49" rx="22" ry="11" fill="#18181b"/><text x="110" y="124" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="48" letter-spacing="2" fill="#18181b">PCM</text></svg></div>';
};
window.getSelloFlotanteHtml = function() {
  return '<svg viewBox="0 0 220 135" style="width:100%;height:auto;display:block;filter:drop-shadow(0 4px 14px rgba(255,255,255,0.9));"><path d="M22,46 C55,14 155,10 192,48 C158,28 72,28 45,52 C32,63 58,74 108,68 C148,63 172,46 164,34 C186,44 178,74 128,82 C68,91 8,70 22,46 Z" fill="#d71920"/><ellipse cx="104" cy="49" rx="22" ry="11" fill="#18181b"/><text x="110" y="124" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="48" letter-spacing="2" fill="#18181b">PCM</text></svg>';
};
window.getSelloFlotanteHtml = function() {
  const v = (window.BRAND_ASSETS && window.BRAND_ASSETS.version) || Date.now();
  return '<img src="logo-inicio-pcm.png?v=' + v + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" style="width:100%;height:auto;display:block;filter:drop-shadow(0 4px 12px rgba(255,255,255,0.85));"><svg style="display:none;width:100%;height:auto;" viewBox="0 0 220 135"><path d="M22,46 C55,14 155,10 192,48 C158,28 72,28 45,52 C32,63 58,74 108,68 C148,63 172,46 164,34 C186,44 178,74 128,82 C68,91 8,70 22,46 Z" fill="#d71920"/><ellipse cx="104" cy="49" rx="22" ry="11" fill="#18181b"/><text x="110" y="124" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="48" letter-spacing="2" fill="#18181b">PCM</text></svg>';
};
// === [SEPARACION DEFINITIVA DE LOGOS: CABECERAS VS PORTADA] ===
window.BRAND_ASSETS = { version: '20261230142251', logoCabecera: 'logo-pcm.png?v=20261230142251', logoPortada: 'logo-inicio-pcm.png?v=20261230142251' };
window.getBrandLogoHtml = function(w = 96, h = 58) {
  return '<div style="background:#ffffff;padding:5px 12px;border-radius:10px;border:1px solid #cbd5e1;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,0.3);"><img src="' + window.BRAND_ASSETS.logoCabecera + '" onerror="this.src=\'logo-inicio-pcm.png\'" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" alt="PCM" style="width:' + w + 'px;height:' + h + 'px;object-fit:contain;display:block;"><svg viewBox="0 0 220 135" style="width:' + w + 'px;height:' + h + 'px;display:none;"><path d="M22,46 C55,14 155,10 192,48 C158,28 72,28 45,52 C32,63 58,74 108,68 C148,63 172,46 164,34 C186,44 178,74 128,82 C68,91 8,70 22,46 Z" fill="#d71920"/><ellipse cx="104" cy="49" rx="22" ry="11" fill="#18181b"/><text x="110" y="124" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="48" letter-spacing="2" fill="#18181b">PCM</text></svg></div>';
};
window.getSelloFlotanteHtml = function() {
  return '<img src="' + window.BRAND_ASSETS.logoPortada + '" alt="PCM" style="width:100%;height:auto;display:block;filter:drop-shadow(0 4px 12px rgba(255,255,255,0.85));">';
};