// === [ANCHOR: OPERATIONS_INVENTORY_LIST] ===
window.NEXO_OPERATIONS_CATALOG = [
  { id: 'OP-AUTH-01', mod: 'Acceso y Admin', label: 'Continuar al Acceso', desc: 'Valida nomina+PIN, estatus y vincula movil 1:1', tablas: 'padron_usuarios' },
  { id: 'OP-AUTH-02', mod: 'Acceso y Admin', label: 'Salir / Auto-cierre', desc: 'Cierra sesion activa y limpia memoria local', tablas: 'localStorage' },
  { id: 'OP-ADM-01',  mod: 'Acceso y Admin', label: 'Guardar / Asignar PIN', desc: 'Alta o edicion individual con privilegios', tablas: 'padron_usuarios' },
  { id: 'OP-ADM-02',  mod: 'Acceso y Admin', label: 'Subir CSV Masivo (3,000)', desc: 'Importa padron en INACTIVO por defecto', tablas: 'padron_usuarios' },
  { id: 'OP-ADM-03',  mod: 'Acceso y Admin', label: 'Checkbox Activo/Inactivo', desc: 'Habilita o revoca acceso en vivo', tablas: 'padron_usuarios' },
  { id: 'OP-ADM-04',  mod: 'Acceso y Admin', label: 'Liberar Movil / Baja', desc: 'Desvincula telefono o registra baja definitiva', tablas: 'padron_usuarios' },
  { id: 'OP-ADM-05',  mod: 'Acceso y Admin', label: 'Exportar Auditoria CSV', desc: 'Descarga bitacora inmutable de eventos', tablas: 'auditoria_pcm_eventos' },
  { id: 'OP-COM-01',  mod: 'Comunicados RRHH', label: 'Publicar AHORA / Programado', desc: 'Sube media y publica alerta o banner dinamico', tablas: 'anuncios_globales' },
  { id: 'OP-COM-02',  mod: 'Comunicados RRHH', label: 'Receptor Alerta Flotante', desc: 'Despliega comunicado obligatorio con tono', tablas: 'anuncios_globales' },
  { id: 'OP-COM-03',  mod: 'Comunicados RRHH', label: 'Enviar / Autorizar Post', desc: 'Publica y aprueba avisos en pizarron RRHH', tablas: 'pcmnexo_estado' },
  { id: 'OP-COM-04',  mod: 'Comunicados RRHH', label: 'Confirmar Asistencia RSVP', desc: 'Registra asistencia a eventos corporativos', tablas: 'pcmnexo_estado' },
  { id: 'OP-EAT-01',  mod: 'Comedor ANNA', label: 'Enviar Pedido (PIN)', desc: 'Valida PIN, genera folio y soporta mensajero', tablas: 'pcmnexo_estado' },
  { id: 'OP-EAT-02',  mod: 'Comedor ANNA', label: 'En Preparacion -> Listo', desc: 'Cola secuencial TV 50 y alerta gigante movil', tablas: 'pcmnexo_estado' },
  { id: 'OP-EAT-03',  mod: 'Comedor ANNA', label: 'Entregado (Suma Saldo)', desc: 'Cierra turno y suma cargo al corte nomina', tablas: 'comedor_consumos' },
  { id: 'OP-EAT-04',  mod: 'Comedor ANNA', label: 'Aplicar Menu CSV / OCR', desc: 'Actualiza platillos semanales por CSV/OCR', tablas: 'pcmnexo_estado' },
  { id: 'OP-EAT-05',  mod: 'Comedor ANNA', label: 'Guardar Horarios / Corte', desc: 'Configura turnos 24/7 y exporta saldos CSV', tablas: 'comedor_consumos' },
  { id: 'OP-EHS-01',  mod: 'Bitacoras y EHS', label: 'Registrar Falla / Microparo', desc: 'Registra activo, minutos perdidos y motivo', tablas: 'pcmnexo_estado' },
  { id: 'OP-EHS-02',  mod: 'Bitacoras y EHS', label: 'Reportar Condicion Insegura', desc: 'Levanta alerta EHS por area y nivel riesgo', tablas: 'pcmnexo_estado' },
  { id: 'OP-EHS-03',  mod: 'Bitacoras y EHS', label: '+ Rollo Jumbo', desc: 'Registra produccion Kraft (gramaje, peso kg)', tablas: 'pcmnexo_estado' },
  { id: 'OP-EHS-04',  mod: 'Bitacoras y EHS', label: 'Relevo Doble Firma', desc: 'Valida nomina saliente y entrante de turno', tablas: 'pcmnexo_estado' },
  { id: 'OP-MRO-01',  mod: 'Almacen MRO', label: 'Buscador Maestro Voz/Texto', desc: 'Busqueda tokens, fracciones y cruce Alterno', tablas: 'rpc_buscar_materiales' },
  { id: 'OP-MRO-02',  mod: 'Almacen MRO', label: 'Registrar Refaccion ISO 22745', desc: 'Valida duplicados y da alta estandarizada', tablas: 'catalogo_materiales' },
  { id: 'OP-MRO-03',  mod: 'Almacen MRO', label: 'Arbol Maquinaria y Ubicacion', desc: 'Genera codigo jerarquico automatico sin colision', tablas: 'nodos_maquinaria' },
  { id: 'OP-MRO-04',  mod: 'Almacen MRO', label: 'Generar Vale OT', desc: 'Folio oficial consecutivo y descuento de stock', tablas: 'obtener_siguiente_folio_vale' },
  { id: 'OP-MRO-05',  mod: 'Almacen MRO', label: 'TV Almacen v3 (Surtido)', desc: 'Multi-sesion colores, 100%, candado 24h y clon', tablas: 'inventario_general' },
  { id: 'OP-MRO-06',  mod: 'Almacen MRO', label: 'Importar / Devolver CSV', desc: 'Carga masiva y retorno sobrantes proyecto', tablas: 'inventario_alterno' },
  { id: 'OP-REQ-01',  mod: 'Requisiciones', label: 'Cargar CSV / Generar Folio', desc: 'Valida 9 columnas y divide por familia', tablas: 'requisiciones_proyecto' },
  { id: 'OP-REQ-02',  mod: 'Requisiciones', label: 'Autorizar (PIN) / Revocar', desc: 'Firma digital gerencia con PIN o revocacion', tablas: 'requisiciones_proyecto' },
  { id: 'OP-REQ-03',  mod: 'Requisiciones', label: 'Enviar / Gestionar Compras', desc: 'Inicia reloj SLA, asigna comprador y # OC', tablas: 'requisiciones_proyecto_partidas' },
  { id: 'OP-REQ-04',  mod: 'Requisiciones', label: 'Registrar Recepcion % Surtido', desc: 'Calcula avance y dispara alerta solicitante', tablas: 'requisiciones_proyecto_recepciones' },
  { id: 'OP-REQ-05',  mod: 'Requisiciones', label: 'Exportar PDF / CSV Ejecutivo', desc: 'Genera formato horizontal oficial con firmas', tablas: 'DOM Print' },
  { id: 'OP-REQ-06',  mod: 'Requisiciones', label: 'Monitor TV 50 Compras', desc: 'Tablero panoramico vivo con semaforo SLA', tablas: 'vista_semaforo_sla_partidas' }
];
// === [END: OPERATIONS_INVENTORY_LIST] ===

// === [ANCHOR: OPERATIONS_EXECUTION_HOOKS] ===
window.NEXO_OP_LOCATIONS = JSON.parse(localStorage.getItem('NEXO_OP_LOCATIONS_V1') || '{}');
window.NEXO_OP_HANDLERS = {};

window.registrarOperacion = function(opId, handlerFn) {
  window.NEXO_OP_HANDLERS[opId] = handlerFn;
};

window.asignarUbicacionOperacion = function(opId, paginaDestino) {
  window.NEXO_OP_LOCATIONS[opId] = (paginaDestino || '').trim();
  localStorage.setItem('NEXO_OP_LOCATIONS_V1', JSON.stringify(window.NEXO_OP_LOCATIONS));
};

window.ejecutarOperacion = async function(opId, btnEl, payload = {}) {
  const opMeta = window.NEXO_OPERATIONS_CATALOG.find(o => o.id === opId);
  if (btnEl) {
    btnEl.classList.add('nexo-btn-pressed');
    setTimeout(() => btnEl.classList.remove('nexo-btn-pressed'), 420);
  }
  const auditEntry = {
    fecha_hora: new Date().toISOString(),
    modulo: opMeta ? opMeta.mod : 'INVENTARIO',
    accion: opId,
    descripcion_item: opMeta ? opMeta.label : opId,
    ubicacion_asignada: window.NEXO_OP_LOCATIONS[opId] || 'SIN_ASIGNAR',
    origen: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'MOVIL_WEB' : 'PC_WEB'
  };
  if (typeof window.pcmRegistrarAuditoria === 'function') {
    try { await window.pcmRegistrarAuditoria(auditEntry); } catch (e) {}
  }
  if (typeof window.NEXO_OP_HANDLERS[opId] === 'function') {
    return await window.NEXO_OP_HANDLERS[opId](payload, btnEl);
  }
  return { ok: true, mode: 'READY_TO_BIND', opId, meta: opMeta, audit: auditEntry };
};
// === [END: OPERATIONS_EXECUTION_HOOKS] ===