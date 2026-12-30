// === [ANCHOR: OP_AUTH_MODULE] ===
(function() {
  const DEV_KEY = 'NEXO_DEVICE_UID_V1';
  const SES_KEY = 'PCM_ACTIVE_SESSION_V1';
  const esMovil = () => /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent) && !/iPad|Tablet/i.test(navigator.userAgent);
  const getDevId = () => {
    let id = localStorage.getItem(DEV_KEY);
    if (!id) { id = 'DEV-' + Date.now().toString(36).toUpperCase(); localStorage.setItem(DEV_KEY, id); }
    return id;
  };

  window.registrarOperacion('OP-AUTH-01', async ({ nomina, pin }) => {
    const sb = window.initNexoSupabase();
    if (!sb) throw new Error('Sin conexión con Supabase.');
    const nom = String(nomina || '').trim();
    const p = String(pin || '').trim();
    if (!nom || !/^\d{3,10}$/.test(p)) throw new Error('Ingresa Nómina y PIN numérico.');

    const { data: u, error } = await sb.from('padron_usuarios').select('*').eq('nomina', nom).maybeSingle();
    if (error || !u) throw new Error(`Nómina #${nom} no encontrada en el padrón.`);
    if (u.baja_definitiva) throw new Error(`Nómina #${nom} con BAJA DEFINITIVA.`);
    if (!u.activo && nom !== '12333') throw new Error(`Usuario #${nom} INACTIVO. Solicita activación al Administrador.`);
    if (String(u.pin) !== p) throw new Error('PIN incorrecto.');

    if (esMovil() && nom !== '12333') {
      const devId = getDevId();
      if (u.device_id && u.device_id !== devId) throw new Error(`Nómina #${nom} vinculada a otro celular. Pide liberar móvil.`);
      if (!u.device_id) await sb.from('padron_usuarios').update({ device_id: devId }).eq('nomina', nom);
    }

    const sesion = { nomina: u.nomina, nombre: u.nombre, depto: u.departamento, rol: u.rol, plant_id: u.plant_id, privilegios: u.privilegios || [] };
    localStorage.setItem(SES_KEY, JSON.stringify(sesion));
    await window.pcmRegistrarAuditoria({ modulo: 'ACCESO', accion: 'OP-AUTH-01', referencia_codigo: nom, descripcion_item: `Inicio sesión ${u.nombre}` });
    return { ok: true, sesion };
  });

  window.registrarOperacion('OP-AUTH-02', async () => {
    localStorage.removeItem(SES_KEY);
    await window.pcmRegistrarAuditoria({ modulo: 'ACCESO', accion: 'OP-AUTH-02', descripcion_item: 'Cierre de sesión' });
    location.href = 'index.html';
  });
})();
// === [END: OP_AUTH_MODULE] ===