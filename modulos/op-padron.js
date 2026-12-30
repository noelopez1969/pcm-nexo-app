// === [ANCHOR: OP_PADRON_ENGINE] ===
window.descargarPlantillaPadronCSV = function() {
  const filas = [
    ['nomina','nombre','departamento','rol','turno','privilegios'],
    ['30001','Ejemplo Juan Perez Lopez','PRODUCCION MOLINO','OPERADOR','1ER TURNO','COMEDOR|EHS'],
    ['30002','Ejemplo Maria Gomez Ruiz','MANTENIMIENTO INDUSTRIAL','TECNICO','2DO TURNO','COMEDOR|MRO|EHS'],
    ['30003','Ejemplo Luis Castro Vega','RECURSOS HUMANOS','RRHH','1ER TURNO','COMEDOR|RRHH']
  ];
  const csv = '\uFEFF' + filas.map(r => r.map(c => `"${c}"`).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `Plantilla_Padron_PCM_${new Date().toISOString().slice(0,10)}.csv`;
  a.click(); URL.revokeObjectURL(a.href);
};

window.parsearCsvPadron = function(texto) {
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lineas.length < 2) throw new Error('El archivo CSV está vacío o sin datos.');
  const sep = lineas[0].includes(';') ? ';' : ',';
  const cols = lineas[0].split(sep).map(c => c.replace(/^"|"$/g, '').trim().toLowerCase());
  const iNom = cols.indexOf('nomina'), iNombre = cols.indexOf('nombre');
  if (iNom === -1 || iNombre === -1) throw new Error('Faltan columnas: nomina, nombre.');
  const iDep = cols.indexOf('departamento'), iRol = cols.indexOf('rol'), iTur = cols.indexOf('turno'), iPriv = cols.indexOf('privilegios');
  const lote = [];
  for (let i = 1; i < lineas.length; i++) {
    const p = lineas[i].split(sep).map(c => c.replace(/^"|"$/g, '').trim());
    const nom = p[iNom], nombre = p[iNombre];
    if (!nom || !nombre || nombre.startsWith('Ejemplo ')) continue;
    const rawPriv = iPriv >= 0 && p[iPriv] ? p[iPriv] : 'COMEDOR';
    const privArr = rawPriv === '*' ? ['*'] : rawPriv.split(/[|,]/).map(x => x.trim().toUpperCase()).filter(Boolean);
    lote.push({ nomina: nom, nombre: nombre.toUpperCase(), departamento: (iDep >= 0 && p[iDep] ? p[iDep] : 'GENERAL').toUpperCase(), rol: (iRol >= 0 && p[iRol] ? p[iRol] : 'OPERADOR').toUpperCase(), turno: (iTur >= 0 && p[iTur] ? p[iTur] : '1ER TURNO').toUpperCase(), pin: nom, pin_inicial: true, activo: true, baja_definitiva: false, privilegios: privArr });
  }
  if (!lote.length) throw new Error('No hay filas reales válidas (se omitieron ejemplos).');
  return lote;
};

window.guardarColaboradorDirecto = async function(payload) {
  const reg = { nomina: String(payload.nomina).trim(), nombre: String(payload.nombre).trim().toUpperCase(), departamento: String(payload.departamento || 'GENERAL').trim().toUpperCase(), rol: String(payload.rol || 'OPERADOR').trim().toUpperCase(), turno: String(payload.turno || '1ER TURNO').trim().toUpperCase(), privilegios: payload.rol === 'ADMIN' ? ['*'] : (payload.privilegios || ['COMEDOR']), activo: payload.activo !== false, baja_definitiva: false };
  if (payload.esNuevo) { reg.pin = reg.nomina; reg.pin_inicial = true; }
  const { error } = await window.sb.from('padron_usuarios').upsert(reg, { onConflict: 'nomina' });
  if (error) throw new Error(error.message);
  return reg;
};

window.importarCsvDirecto = async function(csvTexto) {
  const lote = window.parsearCsvPadron(csvTexto);
  const { error } = await window.sb.from('padron_usuarios').upsert(lote, { onConflict: 'nomina' });
  if (error) throw new Error(error.message);
  return { total: lote.length };
};

window.resetPinDirecto = async function(nomina, modo) {
  const nuevoPin = modo === 'ALEATORIO' ? String(Math.floor(100000 + Math.random() * 900000)) : String(nomina);
  const { error } = await window.sb.from('padron_usuarios').update({ pin: nuevoPin, pin_inicial: modo !== 'ALEATORIO', activo: true }).eq('nomina', nomina);
  if (error) throw new Error(error.message);
  return { nomina, nuevoPin };
};
// === [END: OP_PADRON_ENGINE] ===