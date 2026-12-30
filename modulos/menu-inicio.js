// === [ANCHOR: MENU_INICIO_ENGINE] ===
window.NEXO_MODULOS_HOME = [
  { id: 'comedor',   titulo: 'Comedor Industrial ANNA', desc: 'Menú diario, pedidos en vivo y estado de cuenta', url: 'comedor.html',        op: 'OP-EAT-01', priv: 'COMEDOR' },
  { id: 'mro',       titulo: 'Almacén MRO y Vales OT',  desc: 'Catálogo maestro, ubicaciones y vales de salida', url: 'almacen-mro.html',    op: 'OP-MRO-01', priv: 'MRO' },
  { id: 'req',       titulo: 'Requisiciones y Compras', desc: 'Folios de proyecto, autorizaciones y SLA',       url: 'requisiciones.html',  op: 'OP-REQ-01', priv: 'COMPRAS' },
  { id: 'ehs',       titulo: 'Bitácoras y Seguridad EHS',desc: 'Fallas de turno, rollos jumbo y reportes EHS',   url: 'bitacoras-ehs.html',  op: 'OP-EHS-01', priv: 'EHS' },
  { id: 'rrhh',      titulo: 'Pizarrón RRHH y Eventos', desc: 'Comunicados oficiales, vacantes y asistencia',   url: 'pizarron-rrhh.html',  op: 'OP-COM-03', priv: 'RRHH' },
  { id: 'admin',     titulo: 'Padrón y Auditoría',      desc: 'Control de accesos, PIN, móviles y bitácora',    url: 'admin-padron.html',   op: 'OP-ADM-01', priv: 'ADMIN' }
];

window.cargarInicioOperativo = function() {
  const ses = JSON.parse(localStorage.getItem('PCM_ACTIVE_SESSION_V1') || 'null');
  if (!ses) { location.href = 'index.html'; return null; }
  const esAdmin = ses.rol === 'ADMIN' || (ses.privilegios || []).includes('*');
  return { ses, esAdmin, modulos: window.NEXO_MODULOS_HOME.filter(m => esAdmin || m.id === 'comedor' || m.id === 'rrhh' || (ses.privilegios || []).includes(m.priv)) };
};
// === [END: MENU_INICIO_ENGINE] ===