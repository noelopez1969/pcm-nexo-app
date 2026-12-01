import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  TextInput,
  Modal,
  Platform,
} from 'react-native';

// ============================================================================
// PCM NEXO • COMEDOR INSTITUCIONAL FASE 10 (SISTEMA INTEGRAL DE ARCHIVO Y FLUJO)
// Novedades Fase 10:
//   1. Al enviar pedido por mensajero, vuelve de inmediato a la Página de Inicio.
//   2. Botón destacado '➕ Hacer Segundo Pedido' en la Página de Inicio (sin quedar atrapado en el pedido 1).
//   3. Al entregar el pedido en Comedor, desaparece de la lista activa y pasa al Archivo Histórico con status actualizado.
//   4. Archivo dedicado para el Mensajero (para auditar todas sus entregas pasadas).
//   5. Archivo dedicado para los Solicitantes (historial de consumo personal con firma y calificación).
//   6. Firma digital en teléfono, tope de 6 charolas, avisos de emergencia y platillos agotados.
// ============================================================================

const ALTO_STATUS = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 8 : 12;

// CATÁLOGO DE MENÚ OFICIAL ANNA CAFETERÍAS
const MENU_SEMANAL_BASE = {
  lunes: {
    nombreDia: 'Lunes 30 Nov',
    basicos: [
      { id: 'b1', cat: 'Básico 1 (Guisado)', plato: 'Asado de Cerdo' },
      { id: 'b2', cat: 'Básico 2 (Tacos)', plato: 'Tacos de Guisados (Maíz/Repollo)' },
      { id: 'b3', cat: 'Básico 3 (Ligero)', plato: 'Arma tu Ensalada Fresca' },
    ],
    especial: { id: 'esp', cat: 'Especial (Incluye Caldo + Postre)', plato: 'Campechanas c/ Cebollitas y Papa Toreada' },
    superEspecial: { id: 'sup', cat: 'Súper Especial (Sirloin)', plato: 'Hamburguesa de Sirloin c/ Papas' },
    caldo: 'Caldo Tlalpeño Casero',
    guarnicion1: 'Arroz al Cilantro',
    guarnicion2: 'Frijoles Guisados',
    postre: 'Arroz con Leche Cremoso',
  },
  martes: {
    nombreDia: 'Martes 01 Dic',
    basicos: [
      { id: 'b1', cat: 'Básico 1 (Pollo)', plato: 'Pollo Tipo KFC Crujiente' },
      { id: 'b2', cat: 'Básico 2 (Burritos)', plato: 'Burritos de Chicharrón Prensado' },
      { id: 'b3', cat: 'Básico 3 (Subway)', plato: 'Arma tu Subway de Jamón' },
    ],
    especial: { id: 'esp', cat: 'Especial (Siberia)', plato: 'Tostada Siberia con Pollo' },
    superEspecial: { id: 'sup', cat: 'Súper Especial (Milanesa)', plato: 'Milanesa de Pollo Empanizada' },
    caldo: 'Crema de Verduras Poblana',
    guarnicion1: 'Espagueti Italiano Rojo',
    guarnicion2: 'Puré de Papa c/ Gravy',
    postre: 'Gelatina Mosaico de Fresa',
  },
  miercoles: {
    nombreDia: 'Miércoles 02 Dic',
    basicos: [
      { id: 'b1', cat: 'Básico 1 (Carne)', plato: 'Discada Norteña Especial' },
      { id: 'b2', cat: 'Básico 2 (Flautas)', plato: 'Flautas de Pollo Crujientes' },
      { id: 'b3', cat: 'Básico 3 (Ligero)', plato: 'Arma tu Ensalada César' },
    ],
    especial: { id: 'esp', cat: 'Especial (Hamburguesa)', plato: 'Hamburguesa Clásica c/ Queso y Papas' },
    superEspecial: { id: 'sup', cat: 'Súper Especial (Asada)', plato: 'Tacos de Carne Asada c/ Complementos' },
    caldo: 'Sopa de Coditos Casera',
    guarnicion1: 'Arroz Poblano Verde',
    guarnicion2: 'Frijoles Negros Refritos',
    postre: 'Cóctel de Frutas Fresco',
  },
};

// PERSONAL REGISTRADO DEL COMEDOR / COCINA
const PERSONAL_COMEDOR = [
  { id: 'c1', nombre: 'Doña Mary', puesto: 'Jefa de Cocina' },
  { id: 'c2', nombre: 'Ramón Morales', puesto: 'Cocinero Turno 1' },
  { id: 'c3', nombre: 'Laura Sánchez', puesto: 'Atención en Barra' },
  { id: 'c4', nombre: 'Carlos Ortiz', puesto: 'Despacho de Lotes' },
];

// COMPAÑEROS / MENSAJEROS DESIGNADOS (DEMO PLANTA)
const COMPANEROS_PLANTA = [
  { nomina: '2088', nombre: 'Carlos Garza (Mecánico)', area: 'Molino de Papel' },
  { nomina: '1045', nombre: 'Juan Pérez (Instrumentista)', area: 'Taller Instrumentación' },
  { nomina: '3104', nombre: 'Luis Martínez (Operador)', area: 'Calderas y Vapor' },
  { nomina: '1150', nombre: 'Roberto Mendoza (Técnico)', area: 'Taller Eléctrico' },
];

export default function App() {
  // ROLES DEL SISTEMA: 'usuario' | 'comedor' | 'mensajero'
  const [rolActivo, setRolActivo] = useState('usuario');

  // SUB-PESTAÑAS POR ROL
  const [subTabUsuario, setSubTabUsuario] = useState('inicio'); // 'inicio' | 'pedidos' | 'archivo'
  const [subTabCocina, setSubTabCocina] = useState('activos'); // 'activos' | 'historico' | 'agotados'
  const [subTabMensajero, setSubTabMensajero] = useState('activos'); // 'activos' | 'archivo'

  // PERSONAL DE COCINA ACTIVO
  const [personalTurnoActivo, setPersonalTurnoActivo] = useState(PERSONAL_COMEDOR[0]);

  // GESTIÓN DE AGOTADOS Y EMERGENCIAS
  const [platillosAgotados, setPlatillosAgotados] = useState([]);
  const [avisoEmergencia, setAvisoEmergencia] = useState(
    'Fuga controlada en vapor de línea 2. Servicio de comedor se extiende 20 min.'
  );
  const [avisoEmergenciaActivo, setAvisoEmergenciaActivo] = useState(true);
  const [nuevoTextoEmergencia, setNuevoTextoEmergencia] = useState('');

  // MENSAJERO EN SESIÓN
  // PERFIL DEL EMPLEADO ACTIVO EN ESTE TELÉFONO (SOPORTA PRUEBAS MULTIUSUARIO)
  const [nominaSesionUsuario, setNominaSesionUsuario] = useState('1150');
  const [usuarioArchivoFiltro, setUsuarioArchivoFiltro] = useState('TODOS'); // 'TODOS' o nómina específica
  const [lotesLlamados, setLotesLlamados] = useState({}); // { [loteNumero]: true }

  const [nominaMensajeroSesion, setNominaMensajeroSesion] = useState('2088');

  // FORMULARIO SOLICITANTE
  const [nominaSolicitante, setNominaSolicitante] = useState('');
  const [nombreSolicitante, setNombreSolicitante] = useState('');
  const [areaEntrega, setAreaEntrega] = useState('');

  // FORMULARIO PEDIDO
  const [diaKey, setDiaKey] = useState('lunes');
  const menuDia = MENU_SEMANAL_BASE[diaKey];
  const [modalidad, setModalidad] = useState('MENSAJERO'); // 'INDIVIDUAL' | 'MENSAJERO'
  const [nominaMensajero, setNominaMensajero] = useState('');
  const [mensajeroSeleccionado, setMensajeroSeleccionado] = useState(null);

  // ELECCIÓN DE ALIMENTOS
  const [platilloElegido, setPlatilloElegido] = useState(MENU_SEMANAL_BASE.lunes.especial);
  const [llevaGuarn1, setLlevaGuarn1] = useState(true);
  const [llevaGuarn2, setLlevaGuarn2] = useState(true);
  const [llevaCaldo, setLlevaCaldo] = useState(true);
  const [llevaPostre, setLlevaPostre] = useState(true);
  const [notasCocina, setNotasCocina] = useState('');

  // CONTROL DE VISTAS DE USUARIO
  const [mostrarFormularioNuevo, setMostrarFormularioNuevo] = useState(false);
  const [pedidoDetalleId, setPedidoDetalleId] = useState(null);

  // MODAL DE FIRMA DIGITAL EN TELÉFONO
  // CONTROL DE LOTES DESPLEGADOS EN ARCHIVOS (ACORDEÓN EN LA MISMA PÁGINA)
  const [lotesDesplegados, setLotesDesplegados] = useState({});
  const toggleLoteDesplegado = (key) => {
    setLotesDesplegados((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const [modalFirmaVisible, setModalFirmaVisible] = useState(false);
  const [pedidoParaFirmar, setPedidoParaFirmar] = useState(null);
  const [firmaRealizada, setFirmaRealizada] = useState(false);
  const [codigoPinFirma, setCodigoPinFirma] = useState('');

  // MODAL EVALUACIÓN
  const [modalEvalVisible, setModalEvalVisible] = useState(false);
  const [pedidoEvaluando, setPedidoEvaluando] = useState(null);
  const [ratingComida, setRatingComida] = useState(5);
  const [ratingServicio, setRatingServicio] = useState(5);

  // SISTEMA DE NOTIFICACIONES TOAST (CERO CRASH EN WEB)
  const [toastMensaje, setToastMensaje] = useState('');
  const [toastTipo, setToastTipo] = useState('info');
  const lanzarToast = (msg, tipo = 'info') => {
    setToastMensaje(msg);
    setToastTipo(tipo);
    setTimeout(() => setToastMensaje(''), 4500);
  };

  // BASE DE DATOS DE PEDIDOS ACTIVOS (INICIA CON LOTE #15 CON 2 CHAROLAS DE PRUEBA)
  const [pedidos, setPedidos] = useState([
    {
      id: 'PED-101',
      modalidad: 'INDIVIDUAL',
      folioDisplay: 'IND-12',
      loteId: null,
      loteNumero: null,
      partidaLetra: null,
      dia: 'Lunes 30 Nov',
      solicitante: { nomina: '4099', nombre: 'Pedro Ramírez', area: 'Nave Conversión' },
      mensajero: null,
      platillo: { id: 'b1', cat: 'Básico 1 (Guisado)', plato: 'Asado de Cerdo' },
      guarniciones: ['Arroz al Cilantro', 'Frijoles Guisados'],
      caldo: null,
      postre: null,
      notas: 'Con tortillas de maíz calientes',
      estado: 'EN_PREPARACION', // 'SOLICITADO' | 'EN_PREPARACION' | 'LISTO_BARRA'
      t0_solicitud: Date.now() - 340000,
      t1_despacho: null,
      t2_recibido: null,
      cocineroConfirmo: 'Ramón Morales',
      cocineroDespacho: null,
      firmaDigital: null,
    },
    {
      id: 'PED-102',
      modalidad: 'MENSAJERO',
      folioDisplay: '#15-A',
      loteId: 'LOTE-15',
      loteNumero: 15,
      partidaLetra: 'A',
      dia: 'Lunes 30 Nov',
      solicitante: { nomina: '3104', nombre: 'Luis Martínez', area: 'Calderas y Vapor' },
      mensajero: { nomina: '2088', nombre: 'Carlos Garza (Mecánico)', area: 'Molino de Papel' },
      platillo: { id: 'sup', cat: 'Súper Especial (Sirloin)', plato: 'Hamburguesa de Sirloin c/ Papas' },
      guarniciones: ['Arroz al Cilantro', 'Frijoles Guisados'],
      caldo: 'Caldo Tlalpeño Casero',
      postre: 'Arroz con Leche Cremoso',
      notas: 'Sin mayonesa en las papas',
      estado: 'EN_PREPARACION',
      t0_solicitud: Date.now() - 210000,
      t1_despacho: null,
      t2_recibido: null,
      cocineroConfirmo: 'Doña Mary',
      cocineroDespacho: null,
      firmaDigital: null,
    },
    {
      id: 'PED-103',
      modalidad: 'MENSAJERO',
      folioDisplay: '#15-B',
      loteId: 'LOTE-15',
      loteNumero: 15,
      partidaLetra: 'B',
      dia: 'Lunes 30 Nov',
      solicitante: { nomina: '1045', nombre: 'Juan Pérez', area: 'Taller Instrumentación' },
      mensajero: { nomina: '2088', nombre: 'Carlos Garza (Mecánico)', area: 'Molino de Papel' },
      platillo: { id: 'esp', cat: 'Especial (Incluye Caldo + Postre)', plato: 'Campechanas c/ Cebollitas y Papa Toreada' },
      guarniciones: ['Arroz al Cilantro'],
      caldo: 'Caldo Tlalpeño Casero',
      postre: 'Arroz con Leche Cremoso',
      notas: 'Extra salsa verde picante',
      estado: 'SOLICITADO',
      t0_solicitud: Date.now() - 85000,
      t1_despacho: null,
      t2_recibido: null,
      cocineroConfirmo: null,
      cocineroDespacho: null,
      firmaDigital: null,
    },
  ]);

  // ARCHIVO HISTÓRICO GLOBAL (ENTREGADOS / DESPACHADOS)
  const [pedidosHistorico, setPedidosHistorico] = useState([
    {
      id: 'PED-098',
      modalidad: 'INDIVIDUAL',
      folioDisplay: 'IND-10',
      loteId: null,
      loteNumero: null,
      partidaLetra: null,
      dia: 'Viernes 27 Nov',
      solicitante: { nomina: '1150', nombre: 'Roberto Mendoza', area: 'Taller Instrumentación' },
      mensajero: null,
      platillo: { id: 'sup', cat: 'Súper Especial (Sirloin)', plato: 'Hamburguesa de Sirloin c/ Papas' },
      guarniciones: ['Arroz al Cilantro', 'Papas Francesas'],
      caldo: 'Caldo Tlalpeño Casero',
      postre: 'Gelatina Mosaico',
      notas: 'Sin cebolla',
      estado: 'ENTREGADO_EN_BARRA',
      t0_solicitud: Date.now() - 86400000,
      t1_despacho: Date.now() - 86400000 + 420000,
      t2_recibido: Date.now() - 86400000 + 430000,
      cocineroConfirmo: 'Doña Mary',
      cocineroDespacho: 'Ramón Morales',
      firmaDigital: { firmado: true, hora: '13:15 hrs', responsable: 'Roberto Mendoza (Nóm. 1150)' },
      calificacion: { comida: 5, servicio: 5 },
    },
    {
      id: 'PED-099',
      modalidad: 'MENSAJERO',
      folioDisplay: '#14-A',
      loteId: 'LOTE-14',
      loteNumero: 14,
      partidaLetra: 'A',
      dia: 'Viernes 27 Nov',
      solicitante: { nomina: '2088', nombre: 'Carlos Garza', area: 'Molino de Papel' },
      mensajero: { nomina: '2088', nombre: 'Carlos Garza (Mecánico)', area: 'Molino de Papel' },
      platillo: { id: 'b1', cat: 'Básico 1 (Guisado)', plato: 'Asado de Cerdo' },
      guarniciones: ['Arroz al Cilantro', 'Frijoles Guisados'],
      caldo: null,
      postre: null,
      notas: 'Doble tortilla',
      estado: 'ENTREGADO_A_MENSAJERO',
      t0_solicitud: Date.now() - 86400000,
      t1_despacho: Date.now() - 86400000 + 380000,
      t2_recibido: Date.now() - 86400000 + 400000,
      cocineroConfirmo: 'Ramón Morales',
      cocineroDespacho: 'Laura Sánchez',
      firmaDigital: { firmado: true, hora: '13:22 hrs', responsable: 'Carlos Garza (Nóm. 2088)' },
      calificacion: { comida: 5, servicio: 4 },
    },
  ]);

  // CRONÓMETRO GLOBAL TICK
  const [segundero, setSegundero] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSegundero((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // PEDIDOS ACTIVOS DEL USUARIO SELECCIONADO EN ESTE TELÉFONO
  const misPedidosActivos = pedidos.filter(
    (p) => p.solicitante.nomina === nominaSesionUsuario
  );

  const miPedidoDetalle = misPedidosActivos.find((p) => p.id === pedidoDetalleId) || misPedidosActivos[0] || null;

  // ARCHIVO HISTÓRICO DEL SOLICITANTE (FILTRABLE POR CADA USUARIO O TODOS)
  const misPedidosHistoricos = usuarioArchivoFiltro === 'TODOS'
    ? (nominaSesionUsuario ? pedidosHistorico.filter((h) => h.solicitante?.nomina === nominaSesionUsuario) : pedidosHistorico)
    : pedidosHistorico.filter((h) => h.solicitante?.nomina === usuarioArchivoFiltro);

  // AUTOCOMPLETAR SOLICITANTE
  const autoCompletarSolicitante = (texto) => {
    setNominaSolicitante(texto);
    const coincidencia = COMPANEROS_PLANTA.find((c) => c.nomina === texto.trim());
    if (coincidencia) {
      setNombreSolicitante(coincidencia.nombre);
      setAreaEntrega(coincidencia.area);
    }
  };

  // BUSCADOR PREDICTIVO DE MENSAJERO
  const buscarMensajero = (texto) => {
    setNominaMensajero(texto);
    const clean = (texto || '').trim();
    if (!clean) {
      setMensajeroSeleccionado(null);
      return;
    }
    const encontrado = COMPANEROS_PLANTA.find(
      (c) => c.nomina === clean || c.nombre.toLowerCase().includes(clean.toLowerCase())
    );
    if (encontrado) {
      setMensajeroSeleccionado(encontrado);
      setNominaMensajeroSesion(encontrado.nomina);
    } else if (clean.length >= 3) {
      // Permite cualquier nómina libre de planta aunque no esté en el catálogo demo
      const nuevoCompanero = {
        nomina: clean,
        nombre: 'Compañero #' + clean,
        area: 'Planta PCM',
      };
      setMensajeroSeleccionado(nuevoCompanero);
      setNominaMensajeroSesion(clean);
    } else {
      setMensajeroSeleccionado(null);
    }
  };

  // CÁLCULO DINÁMICO DE CUPO Y NÚMERO DE LOTE SECUENCIAL (+1 AUTOMÁTICO)
  const todosLotesNumeros = [
    ...pedidos.filter((p) => p.loteNumero).map((p) => Number(p.loteNumero)),
    ...pedidosHistorico.filter((h) => h.loteNumero).map((h) => Number(h.loteNumero)),
  ];
  const maxLoteNumero = todosLotesNumeros.length > 0 ? Math.max(...todosLotesNumeros) : 14;

  const pedidosActivosDelMensajero = mensajeroSeleccionado
    ? pedidos.filter((p) => p.mensajero?.nomina === mensajeroSeleccionado.nomina)
    : [];

  const totalCharolasLote = pedidosActivosDelMensajero.length;
  const esLoteLleno = totalCharolasLote >= 6;

  // Si el mensajero ya tiene un lote activo abierto en cocina (< 6 charolas), se suma a él.
  // Si no tiene lote activo (o su lote anterior ya fue entregado y archivado), genera el siguiente número secuencial (+1)
  const loteExistente = pedidosActivosDelMensajero.length > 0
    ? pedidosActivosDelMensajero[0].loteNumero
    : (maxLoteNumero + 1);

  const proximaLetra = String.fromCharCode(65 + totalCharolasLote);

  // ENVIAR PEDIDO
  const enviarPedido = () => {
    if (!nominaSolicitante.trim()) {
      lanzarToast('⚠️ Ingresa tu número de nómina (ej. 1150)', 'warning');
      return;
    }
    if (!nombreSolicitante.trim()) {
      lanzarToast('⚠️ Ingresa tu nombre o área para rotular tu comida', 'warning');
      return;
    }
    if (modalidad === 'MENSAJERO') {
      if (!mensajeroSeleccionado) {
        lanzarToast('⚠️ Indica la nómina del compañero mensajero (ej. 2088 Carlos Garza)', 'warning');
        return;
      }
      if (esLoteLleno) {
        lanzarToast('⛔ LOTE LLENO: Carlos Garza ya tiene el tope de 6 charolas.', 'warning');
        return;
      }
    }
    if (platillosAgotados.includes(platilloElegido.id)) {
      lanzarToast('⛔ PLATILLO AGOTADO: Selecciona otra opción del menú disponible.', 'warning');
      return;
    }

    const esEspecial = platilloElegido.id === 'esp' || platilloElegido.id === 'sup';
    let folioGenerado = '';
    let loteIdFinal = null;
    let loteNumFinal = null;
    let letraPartidaFinal = null;

    if (modalidad === 'INDIVIDUAL') {
      const totalIndiv = pedidos.filter((p) => p.modalidad === 'INDIVIDUAL').length + 12;
      folioGenerado = 'IND-' + totalIndiv;
    } else {
      loteNumFinal = loteExistente;
      letraPartidaFinal = proximaLetra;
      loteIdFinal = 'LOTE-' + loteNumFinal;
      folioGenerado = '#' + loteNumFinal + '-' + letraPartidaFinal;
    }

    const nuevo = {
      id: 'PED-' + Date.now().toString().slice(-4),
      modalidad,
      folioDisplay: folioGenerado,
      loteId: loteIdFinal,
      loteNumero: loteNumFinal,
      partidaLetra: letraPartidaFinal,
      dia: menuDia.nombreDia,
      solicitante: {
        nomina: nominaSolicitante.trim(),
        nombre: nombreSolicitante.trim(),
        area: areaEntrega.trim() || 'Planta PCM',
      },
      mensajero: modalidad === 'MENSAJERO' ? mensajeroSeleccionado : null,
      platillo: { id: platilloElegido.id, cat: platilloElegido.cat, plato: platilloElegido.plato },
      guarniciones: [
        llevaGuarn1 ? menuDia.guarnicion1 : null,
        llevaGuarn2 ? menuDia.guarnicion2 : null,
      ].filter(Boolean),
      caldo: esEspecial && llevaCaldo ? menuDia.caldo : null,
      postre: esEspecial && llevaPostre ? menuDia.postre : null,
      notas: notasCocina.trim(),
      estado: 'SOLICITADO',
      t0_solicitud: Date.now(),
      t1_despacho: null,
      t2_recibido: null,
      cocineroConfirmo: null,
      cocineroDespacho: null,
      firmaDigital: null,
    };

    // Al enviar, se guarda el pedido y se limpian 100% todos los cuadros de texto
    setPedidos([nuevo, ...pedidos]);
    setMostrarFormularioNuevo(true);
    setPedidoDetalleId(null);
    setSubTabUsuario('inicio'); // Cambia a la Página de Inicio garantizado

    // Mantiene la sesión del usuario para no perder sus pedidos activos en este teléfono
    const solicitanteNominaFinal = nominaSolicitante.trim();
    setNominaSesionUsuario(solicitanteNominaFinal);

    // LIMPIEZA DE CAMPOS DE ARMADO DE PEDIDO
    setNominaMensajero('');
    setMensajeroSeleccionado(null);
    setNotasCocina('');
    setLlevaGuarn1(true);
    setLlevaGuarn2(true);
    setLlevaCaldo(true);
    setLlevaPostre(true);

    if (modalidad === 'MENSAJERO') {
      setNominaMensajeroSesion(mensajeroSeleccionado.nomina);
      lanzarToast('✅ ¡Unido al LOTE #' + loteNumFinal + '! Charola ' + folioGenerado + ' en Inicio', 'success');
    } else {
      lanzarToast('✅ Pedido Individual Enviado: ' + folioGenerado + ' en Inicio', 'success');
    }
  };

  // CAMBIO DE ESTADO
  const cambiarEstado = (pedidoId, nuevoEstado, extraDatos = {}) => {
    setPedidos((prev) =>
      prev.map((p) => {
        if (p.id !== pedidoId) return p;
        const actual = { ...p, estado: nuevoEstado, ...extraDatos };
        if (nuevoEstado === 'LISTO_BARRA') {
          actual.t1_despacho = Date.now();
        }
        return actual;
      })
    );
  };

  // ENTREGAR Y ARCHIVAR DESDE COCINA (DESAPARECE DE ACTIVOS Y PASA AL HISTÓRICO)
  const entregarYArchivarPedidoIndividual = (pedidoId) => {
    const orden = pedidos.find((p) => p.id === pedidoId);
    if (!orden) return;

    const archivada = {
      ...orden,
      estado: 'ENTREGADO_EN_BARRA',
      t1_despacho: orden.t1_despacho || Date.now(),
      t2_recibido: Date.now(),
      cocineroDespacho: personalTurnoActivo.nombre,
      firmaDigital: { firmado: true, hora: new Date().toLocaleTimeString().slice(0, 5) + ' hrs', responsable: orden.solicitante.nombre },
    };

    // Desaparece de la lista activa y pasa al Archivo Histórico
    setPedidos((prev) => prev.filter((p) => p.id !== pedidoId));
    setPedidosHistorico((prev) => [archivada, ...prev]);
    lanzarToast('📦 ' + orden.folioDisplay + ' entregado en barra y movido al Archivo.', 'success');
  };

  // 1. CONFIRMAR PREPARACIÓN DEL LOTE EN COCINA
  const confirmarPreparacionLote = (loteNum) => {
    setPedidos((prev) =>
      prev.map((p) => {
        if (p.loteNumero === loteNum) {
          return {
            ...p,
            estado: 'EN_PREPARACION',
            cocineroConfirmo: personalTurnoActivo.nombre,
          };
        }
        return p;
      })
    );
    lanzarToast('👨‍🍳 LOTE #' + loteNum + ' en preparación por ' + personalTurnoActivo.nombre, 'info');
  };

  // 2. LLAMAR / AVISAR A MENSAJERO (LOTE LISTO EN BARRA)
  const llamarMensajeroLoteListo = (loteNum) => {
    const ahora = Date.now();
    setPedidos((prev) =>
      prev.map((p) => {
        if (p.loteNumero === loteNum) {
          return {
            ...p,
            estado: 'LISTO_BARRA',
            t1_despacho: p.t1_despacho || ahora,
          };
        }
        return p;
      })
    );
    setLotesLlamados((prev) => ({ ...prev, [loteNum]: true }));
    lanzarToast('📢 ¡LLAMADA ENVIADA AL MENSAJERO! LOTE #' + loteNum + ' listo en mostrador.', 'success');
  };

  // 3. CONFIRMAR RECEPCIÓN EN BARRA POR PARTE DEL MENSAJERO (CIERRA CICLO DE RECOLECCIÓN)
  const confirmarRecepcionMensajero = (loteNum) => {
    const pedidosDelLote = pedidos.filter((p) => p.loteNumero === loteNum);
    if (pedidosDelLote.length === 0) return;

    const ahora = Date.now();
    const horaTexto = new Date().toLocaleTimeString().slice(0, 5) + ' hrs';
    const nombreMensajero = pedidosDelLote[0].mensajero?.nombre || 'Mensajero';
    const nomMensajero = pedidosDelLote[0].mensajero?.nomina || '---';

    const archivados = pedidosDelLote.map((p) => ({
      ...p,
      estado: 'ENTREGADO_A_MENSAJERO',
      t1_despacho: p.t1_despacho || ahora,
      t2_recibido: ahora,
      cocineroDespacho: personalTurnoActivo.nombre,
      firmaDigital: {
        firmado: true,
        hora: horaTexto,
        responsable: 'Mensajero: ' + nombreMensajero + ' (Nóm. #' + nomMensajero + ')',
      },
    }));

    // Desaparece de activos y pasa al Archivo Histórico tanto de Comedor como de Mensajero y Usuarios
    setPedidos((prev) => prev.filter((p) => p.loteNumero !== loteNum));
    setPedidosHistorico((prev) => [...archivados, ...prev]);
    setLotesLlamados((prev) => {
      const copia = { ...prev };
      delete copia[loteNum];
      return copia;
    });
    lanzarToast('🛍️ ¡LOTE #' + loteNum + ' recibido por el mensajero! Trasladando a las áreas.', 'success');
  };

  // ENTREGAR LOTE COMPLETO A MENSAJERO Y ARCHIVAR DESDE COCINA
  const despacharYArchivarLoteCompleto = (loteNum) => {
    const pedidosDelLote = pedidos.filter((p) => p.loteNumero === loteNum);
    if (pedidosDelLote.length === 0) return;

    const ahora = Date.now();
    const horaTexto = new Date().toLocaleTimeString().slice(0, 5) + ' hrs';
    const nombreMensajero = pedidosDelLote[0].mensajero?.nombre || 'Mensajero';

    const archivados = pedidosDelLote.map((p) => ({
      ...p,
      estado: 'ENTREGADO_A_MENSAJERO',
      t1_despacho: p.t1_despacho || ahora,
      t2_recibido: ahora,
      cocineroDespacho: personalTurnoActivo.nombre,
      firmaDigital: { firmado: true, hora: horaTexto, responsable: 'Mensajero: ' + nombreMensajero },
    }));

    // Desaparecen de la lista activa y pasan al Archivo Histórico
    setPedidos((prev) => prev.filter((p) => p.loteNumero !== loteNum));
    setPedidosHistorico((prev) => [...archivados, ...prev]);
    lanzarToast('📦 LOTE #' + loteNum + ' (' + pedidosDelLote.length + ' charolas) entregado y archivado.', 'success');
  };

  // CONFIRMAR FIRMA DIGITAL EN TELÉFONO
  const confirmarFirmaDigital = () => {
    if (!pedidoParaFirmar) return;
    if (!firmaRealizada && !codigoPinFirma.trim()) {
      lanzarToast('⚠️ Estampa tu firma en el recuadro o teclea tu nómina', 'warning');
      return;
    }

    const horaTexto = new Date().toLocaleTimeString().slice(0, 5) + ' hrs';
    const firmaObj = {
      firmado: true,
      hora: horaTexto,
      responsable: pedidoParaFirmar.solicitante.nombre + ' (Nóm. #' + pedidoParaFirmar.solicitante.nomina + ')',
    };

    const ordenArchivada = {
      ...pedidoParaFirmar,
      estado: 'RECIBIDO_CONFORME',
      t2_recibido: Date.now(),
      firmaDigital: firmaObj,
      calificacion: { comida: ratingComida, servicio: ratingServicio },
    };

    // Retira de activos y mueve al archivo histórico definitivo
    setPedidos((prev) => prev.filter((p) => p.id !== pedidoParaFirmar.id));
    setPedidosHistorico((prev) => [ordenArchivada, ...prev]);

    setModalFirmaVisible(false);
    setPedidoParaFirmar(null);
    setFirmaRealizada(false);
    setCodigoPinFirma('');
    setPedidoDetalleId(null);
    setSubTabUsuario('inicio'); // Regresa a inicio tras firmar
    lanzarToast('✍️ ¡Firma registrada! Pedido cerrado y archivado con éxito.', 'success');
  };

  // TOGGLE PLATILLO AGOTADO
  const togglePlatilloAgotado = (platoId) => {
    if (platillosAgotados.includes(platoId)) {
      setPlatillosAgotados(platillosAgotados.filter((id) => id !== platoId));
      lanzarToast('🟢 Platillo habilitado nuevamente en el menú.', 'info');
    } else {
      setPlatillosAgotados([...platillosAgotados, platoId]);
      lanzarToast('⛔ Platillo marcado como AGOTADO para toda la planta.', 'warning');
    }
  };

  // AGRUPAR ARCHIVO HISTÓRICO POR LOTE O PEDIDO INDIVIDUAL (SOLO LOTE, FECHA/HORA Y MENSAJERO)
  const agruparHistoricoPorLote = (lista) => {
    const grupos = [];
    const mapLotes = {};

    lista.forEach((h) => {
      if (h.modalidad === 'MENSAJERO' && h.loteNumero) {
        const loteKey = 'LOTE-' + h.loteNumero;
        if (!mapLotes[loteKey]) {
          const itemLote = {
            tipo: 'LOTE',
            key: loteKey,
            loteNumero: h.loteNumero,
            dia: h.dia || 'Lunes 30 Nov',
            hora: h.firmaDigital?.hora || (h.t2_recibido ? new Date(h.t2_recibido).toLocaleTimeString().slice(0, 5) + ' hrs' : 'Entregado'),
            mensajero: h.mensajero || { nombre: 'Carlos Garza (Mecánico)', nomina: '2088', area: 'Molino de Papel' },
            cocineroDespacho: h.cocineroDespacho || 'Personal Comedor',
            charolas: [],
          };
          mapLotes[loteKey] = itemLote;
          grupos.push(itemLote);
        }
        mapLotes[loteKey].charolas.push(h);
      } else {
        grupos.push({
          tipo: 'INDIVIDUAL',
          key: 'IND-' + h.id,
          folioDisplay: h.folioDisplay,
          dia: h.dia || 'Lunes 30 Nov',
          hora: h.firmaDigital?.hora || (h.t2_recibido ? new Date(h.t2_recibido).toLocaleTimeString().slice(0, 5) + ' hrs' : 'Entregado'),
          solicitante: h.solicitante || { nombre: 'Empleado', nomina: '---', area: 'Planta' },
          mensajero: { nombre: 'Entrega en Fila / Barra', nomina: 'Fila' },
          cocineroDespacho: h.cocineroDespacho || 'Personal Comedor',
          charolas: [h],
        });
      }
    });

    return grupos;
  };

  // FORMATEAR TIEMPO
  const formatTiempo = (milisegundos) => {
    if (!milisegundos || milisegundos <= 0) return '00:00';
    const totalSeg = Math.floor(milisegundos / 1000);
    const min = Math.floor(totalSeg / 60);
    const seg = totalSeg % 60;
    return min.toString().padStart(2, '0') + ':' + seg.toString().padStart(2, '0');
  };

  const getTiempoTranscurrido = (t0, tFin) => {
    const fin = tFin || Date.now();
    return formatTiempo(fin - t0);
  };

  const getColorSemaforo = (t0, tFin) => {
    const fin = tFin || Date.now();
    const minutos = (fin - t0) / 60000;
    if (minutos < 5) return '#10B981'; // Verde (< 5 min)
    if (minutos < 10) return '#F59E0B'; // Amarillo (5-10 min)
    return '#EF4444'; // Rojo (> 10 min)
  };

  // AGRUPAR LOTES PARA COCINA
  const lotesDeMensajeros = pedidos
    .filter((p) => p.modalidad === 'MENSAJERO')
    .reduce((acc, p) => {
      const key = p.loteNumero || 15;
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});

  // PEDIDOS DEL MENSAJERO EN SESIÓN (ACTIVAS Y ARCHIVO)
  const pedidosActivosMensajero = pedidos.filter(
    (p) => p.mensajero?.nomina === nominaMensajeroSesion
  );

  const pedidosArchivoMensajero = pedidosHistorico.filter(
    (h) => h.mensajero?.nomina === nominaMensajeroSesion
  );

  const datosMensajeroSesion = COMPANEROS_PLANTA.find((c) => c.nomina === nominaMensajeroSesion) || {
    nombre: 'Mensajero Designado',
    area: 'Planta',
    nomina: nominaMensajeroSesion,
  };

  const loteActivoNum = pedidosActivosMensajero.length > 0 ? pedidosActivosMensajero[0].loteNumero : 15;

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />

      {/* TOAST FLOTANTE */}
      {toastMensaje ? (
        <View
          style={[
            styles.toastContainer,
            toastTipo === 'success' && styles.toastSuccess,
            toastTipo === 'warning' && styles.toastWarning,
          ]}
        >
          <Text style={styles.toastTxt}>{toastMensaje}</Text>
        </View>
      ) : null}

      {/* HORARIO FIJO Y ESTADO DE COMEDOR EN CABECERA */}
      <View style={styles.horarioBarTop}>
        <View style={styles.horarioLeft}>
          <Text style={styles.horarioIcon}>⏰</Text>
          <Text style={styles.horarioTxt}>
            HORARIO: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>T1: 12:00 - 14:30</Text> |{' '}
            <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>T2: 19:30 - 21:30</Text>
          </Text>
        </View>
        <View style={styles.badgeAbierto}>
          <Text style={styles.badgeAbiertoTxt}>🟢 ABIERTO</Text>
        </View>
      </View>

      {/* AVISO DE EMERGENCIA EN PANTALLA INICIAL (SI ESTÁ ACTIVO) */}
      {avisoEmergenciaActivo && avisoEmergencia ? (
        <View style={styles.bannerEmergenciaTop}>
          <Text style={styles.bannerEmergenciaIcon}>🚨</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerEmergenciaTitulo}>AVISO URGENTE DEL COMEDOR:</Text>
            <Text style={styles.bannerEmergenciaCuerpo}>{avisoEmergencia}</Text>
          </View>
        </View>
      ) : null}

      {/* CONMUTADOR PRINCIPAL DE ROLES */}
      <View style={styles.topRoleBar}>
        <View style={styles.brandRow}>
          <Text style={styles.brandTitle}>PCM NEXO • COMEDOR</Text>
          <View style={styles.badgeKpiLive}>
            <Text style={styles.badgeKpiText}>⏱️ Eficiencia en Vivo</Text>
          </View>
        </View>

        <View style={styles.roleTabs}>
          <TouchableOpacity
            style={[styles.roleTab, rolActivo === 'usuario' && styles.roleTabActive]}
            onPress={() => setRolActivo('usuario')}
          >
            <Text style={[styles.roleTabText, rolActivo === 'usuario' && styles.roleTabTextActive]}>
              📱 Mi Teléfono ({misPedidosActivos.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleTab, rolActivo === 'comedor' && styles.roleTabActive]}
            onPress={() => setRolActivo('comedor')}
          >
            <Text style={[styles.roleTabText, rolActivo === 'comedor' && styles.roleTabTextActive]}>
              👨‍🍳 Cocina ({pedidos.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleTab, rolActivo === 'mensajero' && styles.roleTabActive]}
            onPress={() => setRolActivo('mensajero')}
          >
            <Text style={[styles.roleTabText, rolActivo === 'mensajero' && styles.roleTabTextActive]}>
              🤝 Mensajero ({pedidosActivosMensajero.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* =================================================================== */}
      {/* VISTA 1: TELÉFONO PERSONAL DEL TRABAJADOR / SOLICITANTE             */}
      {/* =================================================================== */}
      {rolActivo === 'usuario' && (
        <ScrollView style={styles.scrollContent} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* SELECTOR DE EMPLEADO / SESIÓN ACTIVA EN ESTE TELÉFONO (MULTIUSUARIO) */}
          <View style={styles.selectorPerfilUsuarioBar}>
            <Text style={styles.selectorPerfilUsuarioLabel}>Empleado activo en este teléfono:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
              {COMPANEROS_PLANTA.concat([{ nomina: '4099', nombre: 'Pedro Ramírez', area: 'Nave Conversión' }]).map((c) => (
                <TouchableOpacity
                  key={c.nomina}
                  style={[
                    styles.chipPerfilUsuario,
                    nominaSesionUsuario === c.nomina && styles.chipPerfilUsuarioActivo,
                  ]}
                  onPress={() => {
                    setNominaSesionUsuario(c.nomina);
                    setNominaSolicitante(c.nomina);
                    setNombreSolicitante(c.nombre);
                    setAreaEntrega(c.area);
                    lanzarToast('👤 Sesión activa: ' + c.nombre + ' (Nóm. #' + c.nomina + ')', 'info');
                  }}
                >
                  <Text
                    style={[
                      styles.chipPerfilUsuarioTxt,
                      nominaSesionUsuario === c.nomina && styles.chipPerfilUsuarioTxtActivo,
                    ]}
                  >
                    #{c.nomina} {c.nombre.split(' ')[0]} ({pedidos.filter((p) => p.solicitante.nomina === c.nomina).length})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          {/* SUB-PESTAÑAS INDEPENDIENTES: INICIO / MENÚ vs MIS PEDIDOS vs MI HISTÓRICO */}
          <View style={styles.subTabUsuarioRow}>
            <TouchableOpacity
              style={[styles.subTabUsuarioBtn, subTabUsuario === 'inicio' && styles.subTabUsuarioBtnActivo]}
              onPress={() => {
                setSubTabUsuario('inicio');
                setPedidoDetalleId(null);
              }}
            >
              <Text style={[styles.subTabUsuarioTxt, subTabUsuario === 'inicio' && styles.subTabUsuarioTxtActivo]}>
                🏠 Inicio / Menú
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.subTabUsuarioBtn, subTabUsuario === 'pedidos' && styles.subTabUsuarioBtnActivo]}
              onPress={() => {
                setSubTabUsuario('pedidos');
                setPedidoDetalleId(null);
              }}
            >
              <Text style={[styles.subTabUsuarioTxt, subTabUsuario === 'pedidos' && styles.subTabUsuarioTxtActivo]}>
                🛎️ Mis Pedidos ({misPedidosActivos.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.subTabUsuarioBtn, subTabUsuario === 'archivo' && styles.subTabUsuarioBtnActivo]}
              onPress={() => {
                setSubTabUsuario('archivo');
                setPedidoDetalleId(null);
              }}
            >
              <Text style={[styles.subTabUsuarioTxt, subTabUsuario === 'archivo' && styles.subTabUsuarioTxtActivo]}>
                📂 Mi Histórico ({misPedidosHistoricos.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* ------------------------------------------------------------- */}
          {/* SUB-PÁGINA 1.A: INICIO / MENÚ DEL DÍA Y ARMADO DE PEDIDOS     */}
          {/* ------------------------------------------------------------- */}
          {subTabUsuario === 'inicio' && (
            <>
              {/* BANNER FESTIVO INSTITUCIONAL */}
              <View style={styles.bannerFestivo}>
                <Text style={styles.bannerFestivoTxt}>
                  🎄 Gran Fiesta Navideña PCM N.L. • Salón El Palacio de las Rosas • 18 Dic
                </Text>
              </View>

              {/* SI TIENE PEDIDOS EN CURSO: BANNER FLOTANTE EN INICIO */}
              {misPedidosActivos.length > 0 && (
                <View style={styles.bannerFlotanteInicio}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bannerFlotanteTitulo}>
                      🛎️ TIENES {misPedidosActivos.length} PEDIDO(S) ACTIVO(S) EN COCINA
                    </Text>
                    <Text style={styles.bannerFlotanteSub}>
                      Último folio: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{misPedidosActivos[0].folioDisplay}</Text> • {misPedidosActivos[0].platillo.plato}
                    </Text>
                    <Text style={styles.bannerFlotanteGuarnTxt}>
                      🥗 Guarnición: {misPedidosActivos[0].guarniciones?.join(' + ') || 'Sin guarnición'}
                      {misPedidosActivos[0].caldo ? ' • 🥣 ' + misPedidosActivos[0].caldo : ''}
                      {misPedidosActivos[0].postre ? ' • 🍮 ' + misPedidosActivos[0].postre : ''}
                    </Text>
                    <Text style={styles.bannerFlotanteStatusTxt}>
                      Estatus: {misPedidosActivos[0].estado === 'LISTO_BARRA' ? '🛎️ ¡LISTO PARA ENTREGA!' : misPedidosActivos[0].estado.replace('_', ' ')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.btnVerSeguimientoDesdeInicio}
                    onPress={() => setSubTabUsuario('pedidos')}
                  >
                    <Text style={styles.btnVerSeguimientoDesdeInicioTxt}>Ver Estatus y Firma ➔</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* FORMULARIO DE ARMADO DE PEDIDO (SIEMPRE DISPONIBLE EN INICIO) */}
              <View style={styles.formSection}>
                <View style={styles.formHeaderRow}>
                  <Text style={styles.sectionHeader}>
                    {misPedidosActivos.length > 0 ? '🍱 Armar Segundo Pedido / Extra' : '🍱 Armar Pedido de Comida'}
                  </Text>
                  {misPedidosActivos.length > 0 && (
                    <View style={styles.badgeSegundoPedidoTag}>
                      <Text style={styles.badgeSegundoPedidoTxt}>+ Extra</Text>
                    </View>
                  )}
                </View>

                {/* PASO 1: IDENTIFICACIÓN DEL SOLICITANTE */}
                <View style={styles.solicitanteBox}>
                  <Text style={styles.subHeader}>1. Identificación del Empleado Solicitante:</Text>
                  <View style={styles.solicitanteGrid}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.labelInput}>Tu Número de Nómina:</Text>
                      <TextInput
                        style={styles.textInputDark}
                        placeholder="Ej: 1150"
                        placeholderTextColor="#64748B"
                        value={nominaSolicitante}
                        onChangeText={autoCompletarSolicitante}
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={{ flex: 1.4 }}>
                      <Text style={styles.labelInput}>Tu Nombre Completo:</Text>
                      <TextInput
                        style={styles.textInputDark}
                        placeholder="Ej: Roberto Mendoza"
                        placeholderTextColor="#64748B"
                        value={nombreSolicitante}
                        onChangeText={setNombreSolicitante}
                      />
                    </View>
                  </View>
                  <Text style={[styles.labelInput, { marginTop: 6 }]}>Área o Taller en Planta:</Text>
                  <TextInput
                    style={styles.textInputDark}
                    placeholder="Ej: Taller de Instrumentación / Molino"
                    placeholderTextColor="#64748B"
                    value={areaEntrega}
                    onChangeText={setAreaEntrega}
                  />
                  <Text style={styles.autocompletarHelp}>
                    💡 Nóminas de prueba: 1150 (Roberto), 1045 (Juan), 2088 (Carlos) o 3104 (Luis).
                  </Text>
                </View>

                {/* PASO 2: DÍA DEL MENÚ */}
                <Text style={styles.subHeader}>2. Selecciona el Día de la Semana (ANNA Cafeterías):</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carruselDias}>
                  {Object.keys(MENU_SEMANAL_BASE).map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.btnDia, diaKey === d && styles.btnDiaActive]}
                      onPress={() => {
                        setDiaKey(d);
                        setPlatilloElegido(MENU_SEMANAL_BASE[d].especial);
                      }}
                    >
                      <Text style={[styles.btnDiaTxt, diaKey === d && styles.btnDiaTxtActive]}>
                        {MENU_SEMANAL_BASE[d].nombreDia}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* PASO 3: MODALIDAD DE RECOLECCIÓN */}
                <Text style={styles.subHeader}>3. Modalidad de Recolección (Presencial en Comedor):</Text>
                <View style={styles.modalidadGrid}>
                  <TouchableOpacity
                    style={[styles.modalidadCard, modalidad === 'INDIVIDUAL' && styles.modalidadCardActive]}
                    onPress={() => setModalidad('INDIVIDUAL')}
                  >
                    <Text style={styles.modalidadIcon}>🚶‍♂️</Text>
                    <Text style={styles.modalidadTitulo}>Pedido Individual</Text>
                    <Text style={styles.modalidadDesc}>Estoy en la fila física para recibir en mostrador</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalidadCard, modalidad === 'MENSAJERO' && styles.modalidadCardActive]}
                    onPress={() => setModalidad('MENSAJERO')}
                  >
                    <Text style={styles.modalidadIcon}>🤝</Text>
                    <Text style={styles.modalidadTitulo}>Por Mensajero</Text>
                    <Text style={styles.modalidadDesc}>Un compañero recoge mi paquete en el comedor</Text>
                  </TouchableOpacity>
                </View>

                {/* BUSCADOR DE MENSAJERO Y CONTROL DE TOPE 6 CHAROLAS */}
                {modalidad === 'MENSAJERO' && (
                  <View style={styles.mensajeroBox}>
                    <Text style={styles.labelInput}>Nómina o nombre del compañero que recoge:</Text>
                    <TextInput
                      style={styles.textInputDark}
                      placeholder="Escribe nómina (ej. 2088) o toca un compañero sugerido:"
                      placeholderTextColor="#64748B"
                      value={nominaMensajero}
                      onChangeText={buscarMensajero}
                      keyboardType="numeric"
                    />

                    {/* CHIPS RÁPIDOS DE MENSAJEROS SUGERIDOS PARA SELECCIONAR CON UN TOQUE */}
                    <View style={styles.chipsMensajerosSugeridosRow}>
                      {COMPANEROS_PLANTA.map((c) => (
                        <TouchableOpacity
                          key={c.nomina}
                          style={[
                            styles.chipMensajeroSugerido,
                            mensajeroSeleccionado?.nomina === c.nomina && styles.chipMensajeroSugeridoActivo,
                          ]}
                          onPress={() => buscarMensajero(c.nomina)}
                        >
                          <Text
                            style={[
                              styles.chipMensajeroSugeridoTxt,
                              mensajeroSeleccionado?.nomina === c.nomina && styles.chipMensajeroSugeridoTxtActivo,
                            ]}
                          >
                            #{c.nomina} {c.nombre.split(' ')[0]}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    {mensajeroSeleccionado ? (
                      <View style={[styles.loteDetectadoCard, esLoteLleno && styles.loteLlenoCard]}>
                        <View style={styles.loteDetectadoHeader}>
                          <Text style={styles.loteBadgeGrande}>📦 LOTE #{loteExistente}</Text>
                          <View style={styles.cupoCharolasBadge}>
                            <Text style={[styles.cupoCharolasTxt, esLoteLleno && { color: '#EF4444' }]}>
                              Ocupación: {totalCharolasLote} / 6 Charolas
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.loteMensajeroNombre}>
                          Mensajero: {mensajeroSeleccionado.nombre} ({mensajeroSeleccionado.area})
                        </Text>
                        {esLoteLleno ? (
                          <Text style={styles.loteLlenoAlertaTxt}>
                            ⛔ CUPO MÁXIMO ALCANZADO (6/6). Este mensajero ya no puede cargar más charolas por seguridad. Elige a otro compañero.
                          </Text>
                        ) : (
                          <Text style={styles.loteExplicacionTxt}>
                            {totalCharolasLote > 0
                              ? '🟢 ' + (mensajeroSeleccionado?.nombre ? mensajeroSeleccionado.nombre.split(' ')[0] : 'Compañero') + ' ya tiene ' + totalCharolasLote + ' encargo(s). Serás la Charola #' + loteExistente + '-' + proximaLetra + '.'
                              : '✨ Iniciarás el LOTE #' + loteExistente + ' para tu compañero con la Charola #' + loteExistente + '-A.'}
                          </Text>
                        )}
                      </View>
                    ) : (
                      <Text style={styles.mensajeroHelpTxt}>
                        💡 Escribe 2088 (Carlos Garza), 1045 (Juan Pérez) o 3104 (Luis Martínez).
                      </Text>
                    )}
                  </View>
                )}

                {/* PASO 4: PLATILLOS */}
                <Text style={[styles.subHeader, { marginTop: 14 }]}>4. Elige tu Platillo Fuerte:</Text>

                {/* BÁSICOS */}
                <Text style={styles.categoriaLabel}>🟢 PLATILLOS BÁSICOS (No incluyen caldo ni postre):</Text>
                {menuDia.basicos.map((b) => {
                  const estaAgotado = platillosAgotados.includes(b.id);
                  return (
                    <TouchableOpacity
                      key={b.id}
                      disabled={estaAgotado}
                      style={[
                        styles.cardPlatillo,
                        platilloElegido.id === b.id && styles.cardPlatilloSelected,
                        estaAgotado && styles.cardPlatilloAgotado,
                      ]}
                      onPress={() => setPlatilloElegido(b)}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={styles.platilloCatTag}>{b.cat}</Text>
                          {estaAgotado && <Text style={styles.agotadoBadge}>⛔ AGOTADO HOY</Text>}
                        </View>
                        <Text style={[styles.platilloTitulo, estaAgotado && styles.platilloTituloAgotado]}>
                          {b.plato}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.radioCheck,
                          platilloElegido.id === b.id && styles.radioCheckActive,
                          estaAgotado && { borderColor: '#475569' },
                        ]}
                      >
                        {platilloElegido.id === b.id && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}

                {/* ESPECIAL */}
                <Text style={styles.categoriaLabel}>🔵 PLATILLO ESPECIAL (Incluye Caldo + Postre):</Text>
                {(() => {
                  const b = menuDia.especial;
                  const estaAgotado = platillosAgotados.includes(b.id);
                  return (
                    <TouchableOpacity
                      disabled={estaAgotado}
                      style={[
                        styles.cardPlatillo,
                        platilloElegido.id === b.id && styles.cardPlatilloSelected,
                        estaAgotado && styles.cardPlatilloAgotado,
                      ]}
                      onPress={() => setPlatilloElegido(b)}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={styles.platilloCatTagEspecial}>{b.cat}</Text>
                          {estaAgotado && <Text style={styles.agotadoBadge}>⛔ AGOTADO HOY</Text>}
                        </View>
                        <Text style={[styles.platilloTitulo, estaAgotado && styles.platilloTituloAgotado]}>
                          {b.plato}
                        </Text>
                        <Text style={styles.platilloSub}>⭐ Incluye Caldo y Postre del día</Text>
                      </View>
                      <View
                        style={[
                          styles.radioCheck,
                          platilloElegido.id === b.id && styles.radioCheckActive,
                          estaAgotado && { borderColor: '#475569' },
                        ]}
                      >
                        {platilloElegido.id === b.id && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })()}

                {/* SÚPER ESPECIAL */}
                <Text style={styles.categoriaLabel}>🟣 SÚPER ESPECIAL (Recomendado del Chef):</Text>
                {(() => {
                  const b = menuDia.superEspecial;
                  const estaAgotado = platillosAgotados.includes(b.id);
                  return (
                    <TouchableOpacity
                      disabled={estaAgotado}
                      style={[
                        styles.cardPlatillo,
                        platilloElegido.id === b.id && styles.cardPlatilloSelected,
                        estaAgotado && styles.cardPlatilloAgotado,
                      ]}
                      onPress={() => setPlatilloElegido(b)}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={styles.platilloCatTagSuper}>{b.cat}</Text>
                          {estaAgotado && <Text style={styles.agotadoBadge}>⛔ AGOTADO HOY</Text>}
                        </View>
                        <Text style={[styles.platilloTitulo, estaAgotado && styles.platilloTituloAgotado]}>
                          {b.plato}
                        </Text>
                        <Text style={styles.platilloSub}>👑 Nivel Premium con Papas, Caldo y Postre</Text>
                      </View>
                      <View
                        style={[
                          styles.radioCheck,
                          platilloElegido.id === b.id && styles.radioCheckActive,
                          estaAgotado && { borderColor: '#475569' },
                        ]}
                      >
                        {platilloElegido.id === b.id && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })()}

                {/* PASO 5: GUARNICIONES Y COMPLEMENTOS */}
                <Text style={styles.subHeader}>5. Guarniciones de tu Charola (Ambas Incluidas):</Text>
                <Text style={styles.subHeaderGuarnDesc}>Toca para confirmar las guarniciones que deseas incluir:</Text>
                <View style={styles.guarnicionesSelectorGrid}>
                  <TouchableOpacity
                    style={[styles.guarnicionBoxCard, llevaGuarn1 && styles.guarnicionBoxCardActive]}
                    onPress={() => setLlevaGuarn1(!llevaGuarn1)}
                  >
                    <View style={[styles.guarnicionCheck, llevaGuarn1 && styles.guarnicionCheckActive]}>
                      {llevaGuarn1 ? <Text style={styles.guarnicionCheckTxt}>✓</Text> : null}
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                      <Text style={[styles.guarnicionTituloTxt, llevaGuarn1 && styles.guarnicionTituloTxtActive]}>
                        🥗 {menuDia.guarnicion1}
                      </Text>
                      <Text style={styles.guarnicionEstadoTxt}>
                        {llevaGuarn1 ? '🟢 Agregada a tu charola' : '⚪ Toca para agregar'}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.guarnicionBoxCard, llevaGuarn2 && styles.guarnicionBoxCardActive]}
                    onPress={() => setLlevaGuarn2(!llevaGuarn2)}
                  >
                    <View style={[styles.guarnicionCheck, llevaGuarn2 && styles.guarnicionCheckActive]}>
                      {llevaGuarn2 ? <Text style={styles.guarnicionCheckTxt}>✓</Text> : null}
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                      <Text style={[styles.guarnicionTituloTxt, llevaGuarn2 && styles.guarnicionTituloTxtActive]}>
                        🥗 {menuDia.guarnicion2}
                      </Text>
                      <Text style={styles.guarnicionEstadoTxt}>
                        {llevaGuarn2 ? '🟢 Agregada a tu charola' : '⚪ Toca para agregar'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {(platilloElegido.id === 'esp' || platilloElegido.id === 'sup') && (
                  <View style={{ marginTop: 8 }}>
                    <Text style={[styles.subHeader, { fontSize: 11, color: '#A5B4FC' }]}>
                      ⭐ Caldo y Postre Especiales (Incluidos):
                    </Text>
                    <View style={styles.complementosGrid}>
                      <TouchableOpacity
                        style={[styles.chipComp, llevaCaldo && styles.chipCompActive]}
                        onPress={() => setLlevaCaldo(!llevaCaldo)}
                      >
                        <Text style={styles.chipCompTxt}>{llevaCaldo ? '✓ ' : '+ '} 🥣 {menuDia.caldo}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.chipComp, llevaPostre && styles.chipCompActive]}
                        onPress={() => setLlevaPostre(!llevaPostre)}
                      >
                        <Text style={styles.chipCompTxt}>{llevaPostre ? '✓ ' : '+ '} 🍮 {menuDia.postre}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* NOTAS */}
                <Text style={styles.labelInput}>Notas de preparación (alérgenos, salsa aparte):</Text>
                <TextInput
                  style={styles.textInputDark}
                  placeholder="Ej: Sin cebolla, tortillas de maíz, salsa aparte"
                  placeholderTextColor="#64748B"
                  value={notasCocina}
                  onChangeText={setNotasCocina}
                />

                {/* BOTÓN ENVIAR */}
                <TouchableOpacity
                  style={[styles.btnEnviarMaestro, esLoteLleno && { backgroundColor: '#475569' }]}
                  disabled={esLoteLleno}
                  onPress={enviarPedido}
                >
                  <Text style={styles.btnEnviarMaestroTxt}>
                    {esLoteLleno
                      ? '⛔ MENSAJERO LLENO - ELIGE OTRO COMPAÑERO'
                      : '🚀 ENVIAR PEDIDO (' + (modalidad === 'INDIVIDUAL' ? 'FILA MOSTRADOR' : 'CON MENSAJERO') + ') ➔'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* ------------------------------------------------------------- */}
          {/* SUB-PÁGINA 1.B: MIS PEDIDOS ACTIVOS EN CURSO (SEGUIMIENTO)    */}
          {/* ------------------------------------------------------------- */}
          {subTabUsuario === 'pedidos' && (
            <View style={styles.pedidosActivosPaginaContainer}>
              <View style={styles.pedidosActivosHeaderRow}>
                <View>
                  <Text style={styles.sectionHeader}>🛎️ Mis Pedidos Activos en Planta</Text>
                  <Text style={styles.subCocinaTxt}>
                    Nómina #{nominaSolicitante || '---'} • {nombreSolicitante || 'Empleado'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.btnIrAInicioDesdePedidos}
                  onPress={() => {
                    setSubTabUsuario('inicio');
                    setPedidoDetalleId(null);
                  }}
                >
                  <Text style={styles.btnIrAInicioDesdePedidosTxt}>🏠 Volver al Inicio / Menú</Text>
                </TouchableOpacity>
              </View>

              {misPedidosActivos.length > 0 ? (
                misPedidosActivos.map((p, idx) => {
                  const esListoParaFirmar =
                    p.estado === 'LISTO_BARRA' || p.estado === 'ENTREGADO_MOSTRADOR' || p.estado === 'ENTREGADO_MENSAJERO';

                  return (
                    <View key={p.id} style={styles.cardPedidoActivoGrande}>
                      {/* ENCABEZADO DE LA TARJETA */}
                      <View style={styles.headerPedidoActivo}>
                        <View>
                          <Text style={styles.folioGrande}>CHAROLA {p.folioDisplay}</Text>
                          <Text style={styles.subFolio}>
                            {p.modalidad === 'INDIVIDUAL'
                              ? '🚶‍♂️ Pedido Individual en Barra'
                              : '📦 ' + (p.loteId || 'LOTE') + ' • Con: ' + (p.mensajero?.nombre || 'Mensajero')}
                          </Text>
                        </View>
                        <View style={styles.boxTimer}>
                          <Text style={styles.labelTimer}>Tiempo Cocina:</Text>
                          <Text
                            style={[
                              styles.valorTimer,
                              { color: getColorSemaforo(p.t0_solicitud, p.t1_despacho) },
                            ]}
                          >
                            ⏱️ {getTiempoTranscurrido(p.t0_solicitud, p.t1_despacho)}
                          </Text>
                        </View>
                      </View>

                      {/* ROTULADO CON PLUMÓN */}
                      <View style={styles.boxRotulacionGuia}>
                        <Text style={styles.rotulacionGuiaTxt}>
                          🖍️ ROTULADO EN DOMO:{' '}
                          <Text style={{ fontWeight: '900', color: '#F8FAFC' }}>
                            {p.folioDisplay} ({p.solicitante.nombre.split(' ')[0]})
                          </Text>
                        </Text>
                      </View>

                      {/* LÍNEA DE ESTADO VISUAL */}
                      <View style={styles.lineaPasos}>
                        <View style={styles.pasoItem}>
                          <Text style={styles.pasoIcon}>📥</Text>
                          <Text style={styles.pasoTxt}>Solicitado</Text>
                        </View>
                        <Text style={styles.pasoFlecha}>➔</Text>
                        <View style={styles.pasoItem}>
                          <Text style={styles.pasoIcon}>👨‍🍳</Text>
                          <Text style={styles.pasoTxt}>En Cocina</Text>
                        </View>
                        <Text style={styles.pasoFlecha}>➔</Text>
                        <View style={styles.pasoItem}>
                          <Text style={styles.pasoIcon}>{p.modalidad === 'INDIVIDUAL' ? '🛎️' : '🤝'}</Text>
                          <Text style={styles.pasoTxt}>{p.modalidad === 'INDIVIDUAL' ? 'En Barra' : 'Con Mensajero'}</Text>
                        </View>
                        <Text style={styles.pasoFlecha}>➔</Text>
                        <View style={styles.pasoItem}>
                          <Text style={styles.pasoIcon}>✅</Text>
                          <Text style={styles.pasoTxt}>Entregado</Text>
                        </View>
                      </View>

                      {/* DETALLE DEL CONTENIDO */}
                      <View style={styles.detallePlatoBox}>
                        <Text style={styles.platoNombreHighlight}>🍽️ {p.platillo.plato}</Text>
                        <Text style={styles.platoDetalleTxt}>
                          Guarnición: {p.guarniciones.join(' + ') || 'Sin guarnición'}
                        </Text>
                        {p.caldo ? <Text style={styles.platoDetalleTxt}>🥣 {p.caldo}</Text> : null}
                        {p.postre ? <Text style={styles.platoDetalleTxt}>🍮 {p.postre}</Text> : null}
                        {p.notas ? <Text style={styles.platoNotasTxt}>📝 "{p.notas}"</Text> : null}
                      </View>

                      {/* BOTONES DE ACCIÓN: FIRMAR CONFORMIDAD O HACER SEGUNDO PEDIDO */}
                      <View style={{ gap: 8, marginTop: 10 }}>
                        <TouchableOpacity
                          style={[
                            styles.btnFirmaMaestroGrande,
                            esListoParaFirmar && styles.btnFirmaMaestroGrandeLista,
                          ]}
                          onPress={() => {
                            setPedidoParaFirmar(p);
                            setModalFirmaVisible(true);
                          }}
                        >
                          <Text style={styles.btnFirmaMaestroGrandeTxt}>
                            ✍️ {esListoParaFirmar ? '¡RECIBÍ MI COMIDA! FIRMAR CONFORMIDAD' : 'FIRMAR CONFORMIDAD DE ENTREGA'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.btnRegresarInicioMaestro}
                          onPress={() => {
                            setSubTabUsuario('inicio');
                            setPedidoDetalleId(null);
                          }}
                        >
                          <Text style={styles.btnRegresarInicioMaestroTxt}>
                            🏠 IR A PÁGINA DE INICIO / HACER SEGUNDO PEDIDO
                          </Text>
                          <Text style={styles.btnRegresarInicioMaestroSub}>
                            (Tu pedido #{p.folioDisplay} seguirá activo en cocina y mensajería)
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.boxVacioHistorico}>
                  <Text style={styles.vacioIcon}>📭</Text>
                  <Text style={styles.vacioTitulo}>No tienes pedidos activos en curso</Text>
                  <Text style={styles.vacioSub}>
                    {nominaSolicitante
                      ? 'No hay pedidos pendientes para la nómina #' + nominaSolicitante + '.'
                      : 'Ingresa tu nómina en el Inicio para consultar tus pedidos.'}
                  </Text>
                  <TouchableOpacity
                    style={[styles.btnVolverMini, { marginTop: 14, paddingHorizontal: 16, paddingVertical: 10 }]}
                    onPress={() => setSubTabUsuario('inicio')}
                  >
                    <Text style={[styles.btnVolverMiniTxt, { fontSize: 13 }]}>
                      🏠 Ir al Inicio para Armar tu Pedido ➔
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* ------------------------------------------------------------- */}
          {/* SUB-PÁGINA 1.C: ARCHIVO HISTÓRICO PERSONAL DEL SOLICITANTE    */}
          {/* ------------------------------------------------------------- */}
          {subTabUsuario === 'archivo' && (
            <View style={styles.historicoSection}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={styles.sectionHeader}>📂 Mi Archivo de Consumos</Text>
                <TouchableOpacity
                  style={styles.btnVolverMini}
                  onPress={() => setSubTabUsuario('inicio')}
                >
                  <Text style={styles.btnVolverMiniTxt}>🏠 Volver al Inicio</Text>
                </TouchableOpacity>
              </View>

              {/* SELECTOR DE ARCHIVO POR CADA USUARIO (SE ABRE UNA PESTAÑA PARA CADA UNO) */}
              <View style={styles.selectorArchivoUsuarioFiltro}>
                <Text style={styles.subHistoricoTxt}>Selecciona el empleado para abrir su archivo:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
                  <TouchableOpacity
                    style={[
                      styles.chipFiltroArchivo,
                      usuarioArchivoFiltro === 'TODOS' && styles.chipFiltroArchivoActivo,
                    ]}
                    onPress={() => setUsuarioArchivoFiltro('TODOS')}
                  >
                    <Text style={[styles.chipFiltroArchivoTxt, usuarioArchivoFiltro === 'TODOS' && styles.chipFiltroArchivoTxtActivo]}>
                      🌐 Mi Sesión (#{nominaSesionUsuario})
                    </Text>
                  </TouchableOpacity>
                  {COMPANEROS_PLANTA.concat([{ nomina: '4099', nombre: 'Pedro Ramírez', area: 'Nave Conversión' }]).map((c) => {
                    const cant = pedidosHistorico.filter((h) => h.solicitante?.nomina === c.nomina).length;
                    return (
                      <TouchableOpacity
                        key={c.nomina}
                        style={[
                          styles.chipFiltroArchivo,
                          usuarioArchivoFiltro === c.nomina && styles.chipFiltroArchivoActivo,
                        ]}
                        onPress={() => setUsuarioArchivoFiltro(c.nomina)}
                      >
                        <Text style={[styles.chipFiltroArchivoTxt, usuarioArchivoFiltro === c.nomina && styles.chipFiltroArchivoTxtActivo]}>
                          👤 #{c.nomina} {c.nombre.split(' ')[0]} ({cant})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
              <Text style={styles.subHistoricoTxt}>
                Tus pedidos y lotes entregados. Presiona desplegar para ver cada charola completa:
              </Text>

              {agruparHistoricoPorLote(misPedidosHistoricos).length > 0 ? (
                agruparHistoricoPorLote(misPedidosHistoricos).map((item) => {
                  const estaDesplegado = lotesDesplegados[item.key];

                  return (
                    <View key={item.key} style={styles.cardArchivoLoteResumen}>
                      <View style={styles.archivoLoteHeaderRow}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.archivoLoteNumeroTxt}>
                              {item.tipo === 'LOTE' ? '📦 LOTE #' + item.loteNumero : '🚶‍♂️ PEDIDO ' + item.folioDisplay}
                            </Text>
                            <View style={styles.badgeCharolasCount}>
                              <Text style={styles.badgeCharolasCountTxt}>
                                {item.charolas.length} {item.charolas.length === 1 ? 'Charola' : 'Charolas'}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.archivoLoteFechaTxt}>
                            🗓️ Fecha y Hora: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{item.dia} • {item.hora}</Text>
                          </Text>

                          <Text style={styles.archivoLoteMensajeroTxt}>
                            🤝 Mensajero: <Text style={{ color: '#38BDF8', fontWeight: 'bold' }}>{item.mensajero?.nombre}</Text> (Nóm. #{item.mensajero?.nomina})
                          </Text>
                        </View>

                        {/* BOTÓN PARA DESPLEGAR EL LOTE COMPLETO EN LA MISMA PÁGINA */}
                        <TouchableOpacity
                          style={[styles.btnToggleDesplegarLote, estaDesplegado && styles.btnToggleDesplegarLoteActivo]}
                          onPress={() => toggleLoteDesplegado(item.key)}
                        >
                          <Text style={styles.btnToggleDesplegarLoteTxt}>
                            {estaDesplegado ? '▴ Ocultar Detalle' : '👁️ Desplegar Lote Completo ▾'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* CONTENIDO DESPLEGADO EN LA MISMA PÁGINA */}
                      {estaDesplegado && (
                        <View style={styles.loteDesplegadoBox}>
                          <Text style={styles.desplegadoSubTitulo}>
                            📋 Charolas Incluidas en este Registro ({item.charolas.length}):
                          </Text>
                          {item.charolas.map((c, idx) => (
                            <View key={c.id || idx} style={styles.charolaDetalleItem}>
                              <View style={styles.charolaItemTopRow}>
                                <Text style={styles.charolaFolioTxt}>{c.folioDisplay}</Text>
                                <Text style={styles.charolaPersonaTxt}>
                                  👤 Para: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{c.solicitante?.nombre}</Text> ({c.solicitante?.area})
                                </Text>
                              </View>
                              <Text style={styles.charolaPlatoTxt}>🍽️ {c.platillo?.plato}</Text>
                              <Text style={styles.charolaGuarnTxt}>
                                🥗 Guarnición: {c.guarniciones?.join(' + ') || 'Sin guarnición'}
                                {c.caldo ? ' • 🥣 ' + c.caldo : ''}
                                {c.postre ? ' • 🍮 ' + c.postre : ''}
                              </Text>
                              {c.notas ? <Text style={styles.charolaNotasAlert}>📝 "{c.notas}"</Text> : null}
                              <View style={styles.charolaAuditoriaRow}>
                                <Text style={styles.charolaAuditoriaTxt}>
                                  👨‍🍳 Despachó: <Text style={{ color: '#F8FAFC' }}>{c.cocineroDespacho || item.cocineroDespacho}</Text>
                                </Text>
                                {c.firmaDigital && (
                                  <Text style={styles.charolaAuditoriaTxt}>
                                    ✍️ Recibió: <Text style={{ color: '#38BDF8' }}>{c.firmaDigital.responsable} ({c.firmaDigital.hora})</Text>
                                  </Text>
                                )}
                              </View>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })
              ) : (
                <View style={styles.boxVacioHistorico}>
                  <Text style={styles.vacioIcon}>📭</Text>
                  <Text style={styles.vacioTitulo}>Sin consumos archivados aún</Text>
                  <Text style={styles.vacioSub}>Tus pedidos entregados aparecerán aquí con su Lote y fecha.</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      )}

      {/* =================================================================== */}
      {/* VISTA 2: ROL COMEDOR / COCINA (DESPACHO Y ARCHIVO HISTÓRICO)       */}
      {/* =================================================================== */}
      {rolActivo === 'comedor' && (
        <ScrollView style={styles.scrollContent} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* PERSONAL ACTIVO EN COCINA */}
          <View style={styles.barPersonalCocina}>
            <Text style={styles.personalLabel}>Atiende en este turno:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
              {PERSONAL_COMEDOR.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.chipPersonal, personalTurnoActivo.id === p.id && styles.chipPersonalActivo]}
                  onPress={() => setPersonalTurnoActivo(p)}
                >
                  <Text style={[styles.chipPersonalTxt, personalTurnoActivo.id === p.id && styles.chipPersonalTxtActivo]}>
                    👨‍🍳 {p.nombre} ({p.puesto})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* SUB-PESTAÑAS COCINA */}
          <View style={styles.subTabCocinaRow}>
            <TouchableOpacity
              style={[styles.subTabCocinaBtn, subTabCocina === 'activos' && styles.subTabCocinaBtnActivo]}
              onPress={() => setSubTabCocina('activos')}
            >
              <Text style={[styles.subTabCocinaTxt, subTabCocina === 'activos' && styles.subTabCocinaTxtActivo]}>
                🔥 Pedidos Activos ({pedidos.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.subTabCocinaBtn, subTabCocina === 'agotados' && styles.subTabCocinaBtnActivo]}
              onPress={() => setSubTabCocina('agotados')}
            >
              <Text style={[styles.subTabCocinaTxt, subTabCocina === 'agotados' && styles.subTabCocinaTxtActivo]}>
                ⛔ Agotados / Alerta ({platillosAgotados.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.subTabCocinaBtn, subTabCocina === 'historico' && styles.subTabCocinaBtnActivo]}
              onPress={() => setSubTabCocina('historico')}
            >
              <Text style={[styles.subTabCocinaTxt, subTabCocina === 'historico' && styles.subTabCocinaTxtActivo]}>
                📂 Archivo Comedor ({pedidosHistorico.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* PANEL AGOTADOS Y EMERGENCIAS */}
          {subTabCocina === 'agotados' && (
            <View style={styles.panelAgotadosEmergencia}>
              <Text style={styles.sectionHeader}>⛔ Control de Platillos Agotados</Text>
              <Text style={styles.subHeader}>Toca un platillo para bloquearlo o reactivarlo en los teléfonos:</Text>
              {menuDia.basicos.concat([menuDia.especial, menuDia.superEspecial]).map((item) => {
                const agotado = platillosAgotados.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.rowToggleAgotado, agotado && styles.rowToggleAgotadoActivo]}
                    onPress={() => togglePlatilloAgotado(item.id)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.togglePlatoNombre}>{item.plato}</Text>
                      <Text style={styles.togglePlatoCat}>{item.cat}</Text>
                    </View>
                    <View style={[styles.badgeAgotadoStatus, agotado && styles.badgeAgotadoStatusRojo]}>
                      <Text style={styles.badgeAgotadoStatusTxt}>
                        {agotado ? '⛔ AGOTADO' : '🟢 DISPONIBLE'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}

              <Text style={[styles.sectionHeader, { marginTop: 18 }]}>🚨 Publicar Aviso de Emergencia</Text>
              <TextInput
                style={styles.textInputDark}
                placeholder="Escribe aviso express (ej: retraso en caldos, gas, etc.)"
                placeholderTextColor="#64748B"
                value={nuevoTextoEmergencia}
                onChangeText={setNuevoTextoEmergencia}
              />
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <TouchableOpacity
                  style={styles.btnPublicarEmergencia}
                  onPress={() => {
                    if (nuevoTextoEmergencia.trim()) {
                      setAvisoEmergencia(nuevoTextoEmergencia.trim());
                      setAvisoEmergenciaActivo(true);
                      setNuevoTextoEmergencia('');
                      lanzarToast('🚨 Aviso de emergencia publicado en teléfonos.', 'warning');
                    }
                  }}
                >
                  <Text style={styles.btnPublicarEmergenciaTxt}>📢 PUBLICAR EN PANTALLA INICIAL</Text>
                </TouchableOpacity>
                {avisoEmergenciaActivo && (
                  <TouchableOpacity
                    style={styles.btnQuitarEmergencia}
                    onPress={() => {
                      setAvisoEmergenciaActivo(false);
                      lanzarToast('Aviso de emergencia retirado.', 'info');
                    }}
                  >
                    <Text style={styles.btnQuitarEmergenciaTxt}>✕ RETIRAR</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* PEDIDOS ACTIVOS EN COCINA */}
          {subTabCocina === 'activos' && (
            <>
              {/* COLUMNA 1: FILA RÁPIDA INDIVIDUAL */}
              <View style={styles.columnaSection}>
                <Text style={styles.columnaTitulo}>🚶‍♂️ FILA RÁPIDA (Pedidos Individuales en Barra)</Text>
                {pedidos
                  .filter((p) => p.modalidad === 'INDIVIDUAL')
                  .map((p) => (
                    <View key={p.id} style={styles.cardComedorOrder}>
                      <View style={styles.cardComedorTop}>
                        <View>
                          <Text style={styles.comedorFolio}>{p.folioDisplay} • {p.solicitante.nombre} (Nóm. #{p.solicitante.nomina})</Text>
                          <Text style={styles.comedorArea}>{p.solicitante.area}</Text>
                        </View>
                        <View style={styles.timerTagCocina}>
                          <Text
                            style={[
                              styles.timerTagTxt,
                              { color: getColorSemaforo(p.t0_solicitud, p.t1_despacho) },
                            ]}
                          >
                            ⏱️ {getTiempoTranscurrido(p.t0_solicitud, p.t1_despacho)}
                          </Text>
                        </View>
                      </View>

                      {/* GUÍA DE ROTULACIÓN */}
                      <View style={styles.tagRotulacionMini}>
                        <Text style={styles.tagRotulacionMiniTxt}>
                          🖍️ Rotular domo con plumón: <Text style={{ fontWeight: 'bold', color: '#F8FAFC' }}>{p.folioDisplay} ({p.solicitante.nombre.split(' ')[0]})</Text>
                        </Text>
                      </View>

                      <Text style={styles.platoCocinaNombre}>🍽️ {p.platillo.plato}</Text>
                      <Text style={styles.platoCocinaDetalle}>
                        {p.guarniciones.join(' | ')} {p.caldo ? '• 🥣 ' + p.caldo : ''} {p.postre ? '• 🍮 ' + p.postre : ''}
                      </Text>
                      {p.notas ? <Text style={styles.notasCocinaAlert}>⚠️ NOTA: "{p.notas}"</Text> : null}

                      {/* 3 BOTONES INDEPENDIENTES DE ACCIÓN EN COCINA */}
                      <View style={styles.cocinaAccionesRow}>
                        <TouchableOpacity
                          style={styles.btnPasoCocina}
                          onPress={() => {
                            cambiarEstado(p.id, 'EN_PREPARACION', { cocineroConfirmo: personalTurnoActivo.nombre });
                            lanzarToast('👨‍🍳 ' + p.folioDisplay + ' tomado por ' + personalTurnoActivo.nombre, 'info');
                          }}
                        >
                          <Text style={styles.btnPasoCocinaTxt}>1. Confirmar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.btnPasoBarra}
                          onPress={() => {
                            cambiarEstado(p.id, 'LISTO_BARRA');
                            lanzarToast('🛎️ ' + p.folioDisplay + ' listo en barra.', 'info');
                          }}
                        >
                          <Text style={styles.btnPasoBarraTxt}>2. En Barra</Text>
                        </TouchableOpacity>

                        {/* DESAPARECE DE ACTIVOS Y PASA AL ARCHIVO */}
                        <TouchableOpacity
                          style={styles.btnPasoEntregar}
                          onPress={() => entregarYArchivarPedidoIndividual(p.id)}
                        >
                          <Text style={styles.btnPasoEntregarTxt}>3. Entregar y Archivar ➔</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
              </View>

              {/* COLUMNA 2: LOTES MAESTROS DE MENSAJEROS */}
              <View style={styles.columnaSection}>
                <Text style={styles.columnaTitulo}>📦 LOTES MAESTROS DE MENSAJEROS (Recolección Consolidada)</Text>
                {Object.keys(lotesDeMensajeros).length > 0 ? (
                  Object.keys(lotesDeMensajeros).map((loteKey) => {
                    const grupo = lotesDeMensajeros[loteKey];
                    if (!Array.isArray(grupo) || grupo.length === 0) return null;
                    const mensajeroInfo = grupo[0]?.mensajero;
                    const tiempoMasAntiguo = Math.min(...grupo.map((g) => g.t0_solicitud || Date.now()));

                    return (
                      <View key={loteKey} style={styles.cajaLoteMaestroCard}>
                        <View style={styles.cajaLoteHeader}>
                          <View>
                            <Text style={styles.cajaLoteTitulo}>
                              📦 LOTE #{loteKey} ({grupo.length} / 6 CHAROLAS)
                            </Text>
                            <Text style={styles.cajaLoteSub}>
                              Mensajero: {mensajeroInfo?.nombre} (Nóm. #{mensajeroInfo?.nomina})
                            </Text>
                          </View>
                          <View style={styles.timerTagCocina}>
                            <Text
                              style={[
                                styles.timerTagTxt,
                                { color: getColorSemaforo(tiempoMasAntiguo) },
                              ]}
                            >
                              ⏱️ {getTiempoTranscurrido(tiempoMasAntiguo)}
                            </Text>
                          </View>
                        </View>

                        {/* LISTADO DE SUB-PARTIDAS ROTULADAS */}
                        <View style={styles.subPartidasBox}>
                          {grupo.map((p) => (
                            <View key={p.id} style={styles.subPartidaItem}>
                              <View style={styles.subPartidaRowTop}>
                                <Text style={styles.badgePartidaLetra}>{p.folioDisplay}</Text>
                                <Text style={styles.subPartidaPersona}>
                                  {p.solicitante.nombre} (Nóm. #{p.solicitante.nomina}) • {p.solicitante.area}
                                </Text>
                                <Text style={styles.subPartidaEstado}>{p.estado.replace('_', ' ')}</Text>
                              </View>
                              <Text style={styles.subPartidaComida}>
                                • {p.platillo.plato}
                              </Text>
                              <Text style={styles.subPartidaGuarnTxt}>
                                🥗 Guarnición: {p.guarniciones?.join(' + ') || 'Sin guarnición'}
                                {p.caldo ? ' • 🥣 ' + p.caldo : ''}
                                {p.postre ? ' • 🍮 ' + p.postre : ''}
                              </Text>
                              {p.notas ? <Text style={styles.subPartidaNota}>"{p.notas}"</Text> : null}
                            </View>
                          ))}
                        </View>

                        {/* ACCIONES DEL LOTE EN COCINA: PREPARAR, LLAMAR Y ENTREGAR */}
                        <View style={styles.cocinaAccionesRow}>
                          <TouchableOpacity
                            style={styles.btnPasoCocina}
                            onPress={() => confirmarPreparacionLote(Number(loteKey))}
                          >
                            <Text style={styles.btnPasoCocinaTxt}>1. Preparar</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[
                              styles.btnPasoBarra,
                              lotesLlamados[loteKey] && styles.btnPasoLlamadoActivo,
                            ]}
                            onPress={() => llamarMensajeroLoteListo(Number(loteKey))}
                          >
                            <Text style={styles.btnPasoBarraTxt}>
                              {lotesLlamados[loteKey] ? '📢 ¡Llamado!' : '2. 📢 Llamar Mensajero'}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.btnPasoEntregar}
                            onPress={() => despacharYArchivarLoteCompleto(Number(loteKey))}
                          >
                            <Text style={styles.btnPasoEntregarTxt}>3. Entregar ➔</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <Text style={styles.sinLotesTxt}>No hay lotes de mensajería pendientes en este momento.</Text>
                )}
              </View>
            </>
          )}

          {/* HISTÓRICO CON TRAZABILIDAD */}
          {subTabCocina === 'historico' && (
            <View style={styles.historicoSection}>
              <Text style={styles.sectionHeader}>📂 Archivo Histórico de Entregas del Comedor</Text>
              <Text style={styles.subHistoricoTxt}>
                Listado consolidado por LOTE, FECHA/HORA y MENSAJERO. Presiona desplegar para ver cada charola:
              </Text>

              {agruparHistoricoPorLote(pedidosHistorico).length > 0 ? (
                agruparHistoricoPorLote(pedidosHistorico).map((item) => {
                  const estaDesplegado = lotesDesplegados[item.key];

                  return (
                    <View key={item.key} style={styles.cardArchivoLoteResumen}>
                      <View style={styles.archivoLoteHeaderRow}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.archivoLoteNumeroTxt}>
                              {item.tipo === 'LOTE' ? '📦 LOTE #' + item.loteNumero : '🚶‍♂️ PEDIDO ' + item.folioDisplay}
                            </Text>
                            <View style={styles.badgeCharolasCount}>
                              <Text style={styles.badgeCharolasCountTxt}>
                                {item.charolas.length} {item.charolas.length === 1 ? 'Charola' : 'Charolas'}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.archivoLoteFechaTxt}>
                            🗓️ Fecha y Hora: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{item.dia} • {item.hora}</Text>
                          </Text>

                          <Text style={styles.archivoLoteMensajeroTxt}>
                            🤝 Mensajero: <Text style={{ color: '#38BDF8', fontWeight: 'bold' }}>{item.mensajero?.nombre}</Text> (Nóm. #{item.mensajero?.nomina})
                          </Text>
                        </View>

                        {/* BOTÓN PARA DESPLEGAR EL LOTE COMPLETO EN LA MISMA PÁGINA */}
                        <TouchableOpacity
                          style={[styles.btnToggleDesplegarLote, estaDesplegado && styles.btnToggleDesplegarLoteActivo]}
                          onPress={() => toggleLoteDesplegado(item.key)}
                        >
                          <Text style={styles.btnToggleDesplegarLoteTxt}>
                            {estaDesplegado ? '▴ Ocultar Detalle' : '👁️ Desplegar Lote Completo ▾'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* CONTENIDO DESPLEGADO EN LA MISMA PÁGINA */}
                      {estaDesplegado && (
                        <View style={styles.loteDesplegadoBox}>
                          <Text style={styles.desplegadoSubTitulo}>
                            📋 Charolas Entregadas en este Lote ({item.charolas.length}):
                          </Text>
                          {item.charolas.map((c, idx) => (
                            <View key={c.id || idx} style={styles.charolaDetalleItem}>
                              <View style={styles.charolaItemTopRow}>
                                <Text style={styles.charolaFolioTxt}>{c.folioDisplay}</Text>
                                <Text style={styles.charolaPersonaTxt}>
                                  👤 Para: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{c.solicitante?.nombre}</Text> ({c.solicitante?.area})
                                </Text>
                              </View>
                              <Text style={styles.charolaPlatoTxt}>🍽️ {c.platillo?.plato}</Text>
                              <Text style={styles.charolaGuarnTxt}>
                                🥗 Guarnición: {c.guarniciones?.join(' + ') || 'Sin guarnición'}
                                {c.caldo ? ' • 🥣 ' + c.caldo : ''}
                                {c.postre ? ' • 🍮 ' + c.postre : ''}
                              </Text>
                              {c.notas ? <Text style={styles.charolaNotasAlert}>📝 "{c.notas}"</Text> : null}
                              <View style={styles.charolaAuditoriaRow}>
                                <Text style={styles.charolaAuditoriaTxt}>
                                  👨‍🍳 Despachó Cocina: <Text style={{ color: '#F8FAFC' }}>{c.cocineroDespacho || item.cocineroDespacho}</Text>
                                </Text>
                                {c.firmaDigital && (
                                  <Text style={styles.charolaAuditoriaTxt}>
                                    ✍️ Responsable Recibió: <Text style={{ color: '#38BDF8' }}>{c.firmaDigital.responsable} ({c.firmaDigital.hora})</Text>
                                  </Text>
                                )}
                              </View>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })
              ) : (
                <View style={styles.boxVacioHistorico}>
                  <Text style={styles.vacioIcon}>📭</Text>
                  <Text style={styles.vacioTitulo}>Sin órdenes archivadas aún</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      )}

      {/* =================================================================== */}
      {/* VISTA 3: ROL MENSAJERO DESIGNADO (CON SU PROPIO ARCHIVO DE ENTREGAS)*/}
      {/* =================================================================== */}
      {rolActivo === 'mensajero' && (
        <ScrollView style={styles.scrollContent} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* SELECTOR DE PERFIL DE MENSAJERO */}
          <View style={styles.selectorPerfilMensajero}>
            <Text style={styles.labelSelectorMensajero}>Ver Bandeja del Mensajero:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
              {COMPANEROS_PLANTA.map((c) => (
                <TouchableOpacity
                  key={c.nomina}
                  style={[
                    styles.chipPerfilMensajero,
                    nominaMensajeroSesion === c.nomina && styles.chipPerfilMensajeroActivo,
                  ]}
                  onPress={() => setNominaMensajeroSesion(c.nomina)}
                >
                  <Text
                    style={[
                      styles.chipPerfilMensajeroTxt,
                      nominaMensajeroSesion === c.nomina && styles.chipPerfilMensajeroTxtActivo,
                    ]}
                  >
                    #{c.nomina} {c.nombre.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* SUB-PESTAÑAS DEL MENSAJERO: RECOLECCIÓN ACTIVA vs ARCHIVO DE ENTREGAS */}
          <View style={styles.subTabMensajeroRow}>
            <TouchableOpacity
              style={[styles.subTabMensajeroBtn, subTabMensajero === 'activos' && styles.subTabMensajeroBtnActivo]}
              onPress={() => setSubTabMensajero('activos')}
            >
              <Text style={[styles.subTabMensajeroTxt, subTabMensajero === 'activos' && styles.subTabMensajeroTxtActivo]}>
                📦 Recolección Activa ({pedidosActivosMensajero.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.subTabMensajeroBtn, subTabMensajero === 'archivo' && styles.subTabMensajeroBtnActivo]}
              onPress={() => setSubTabMensajero('archivo')}
            >
              <Text style={[styles.subTabMensajeroTxt, subTabMensajero === 'archivo' && styles.subTabMensajeroTxtActivo]}>
                📂 Archivo del Mensajero ({pedidosArchivoMensajero.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* ------------------------------------------------------------- */}
          {/* SECCIÓN 3.A: ARCHIVO HISTÓRICO DEL MENSAJERO                  */}
          {/* ------------------------------------------------------------- */}
          {subTabMensajero === 'archivo' && (
            <View style={styles.historicoSection}>
              <Text style={styles.sectionHeader}>📂 Archivo de Lotes Entregados por el Mensajero</Text>
              <Text style={styles.subHistoricoTxt}>
                Lotes recolectados por {datosMensajeroSesion.nombre}. Presiona desplegar para ver cada charola entregada:
              </Text>

              {agruparHistoricoPorLote(pedidosArchivoMensajero).length > 0 ? (
                agruparHistoricoPorLote(pedidosArchivoMensajero).map((item) => {
                  const estaDesplegado = lotesDesplegados[item.key];

                  return (
                    <View key={item.key} style={styles.cardArchivoLoteResumen}>
                      <View style={styles.archivoLoteHeaderRow}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.archivoLoteNumeroTxt}>
                              📦 LOTE #{item.loteNumero}
                            </Text>
                            <View style={styles.badgeCharolasCount}>
                              <Text style={styles.badgeCharolasCountTxt}>
                                {item.charolas.length} {item.charolas.length === 1 ? 'Charola' : 'Charolas'}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.archivoLoteFechaTxt}>
                            🗓️ Fecha y Hora: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{item.dia} • {item.hora}</Text>
                          </Text>

                          <Text style={styles.archivoLoteMensajeroTxt}>
                            🤝 Mensajero: <Text style={{ color: '#38BDF8', fontWeight: 'bold' }}>{item.mensajero?.nombre}</Text> (Nóm. #{item.mensajero?.nomina})
                          </Text>
                        </View>

                        {/* BOTÓN PARA DESPLEGAR EL LOTE COMPLETO EN LA MISMA PÁGINA */}
                        <TouchableOpacity
                          style={[styles.btnToggleDesplegarLote, estaDesplegado && styles.btnToggleDesplegarLoteActivo]}
                          onPress={() => toggleLoteDesplegado(item.key)}
                        >
                          <Text style={styles.btnToggleDesplegarLoteTxt}>
                            {estaDesplegado ? '▴ Ocultar Detalle' : '👁️ Desplegar Lote Completo ▾'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* CONTENIDO DESPLEGADO EN LA MISMA PÁGINA */}
                      {estaDesplegado && (
                        <View style={styles.loteDesplegadoBox}>
                          <Text style={styles.desplegadoSubTitulo}>
                            📋 Charolas Entregadas a Compañeros ({item.charolas.length}):
                          </Text>
                          {item.charolas.map((c, idx) => (
                            <View key={c.id || idx} style={styles.charolaDetalleItem}>
                              <View style={styles.charolaItemTopRow}>
                                <Text style={styles.charolaFolioTxt}>{c.folioDisplay}</Text>
                                <Text style={styles.charolaPersonaTxt}>
                                  👤 Para: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{c.solicitante?.nombre}</Text> ({c.solicitante?.area})
                                </Text>
                              </View>
                              <Text style={styles.charolaPlatoTxt}>🍽️ {c.platillo?.plato}</Text>
                              <Text style={styles.charolaGuarnTxt}>
                                🥗 Guarnición: {c.guarniciones?.join(' + ') || 'Sin guarnición'}
                                {c.caldo ? ' • 🥣 ' + c.caldo : ''}
                                {c.postre ? ' • 🍮 ' + c.postre : ''}
                              </Text>
                              {c.notas ? <Text style={styles.charolaNotasAlert}>📝 "{c.notas}"</Text> : null}
                              <View style={styles.charolaAuditoriaRow}>
                                <Text style={styles.charolaAuditoriaTxt}>
                                  👨‍🍳 Entregó Cocina: <Text style={{ color: '#F8FAFC' }}>{c.cocineroDespacho || item.cocineroDespacho}</Text>
                                </Text>
                                {c.firmaDigital && (
                                  <Text style={styles.charolaAuditoriaTxt}>
                                    ✍️ Recibió Compañero: <Text style={{ color: '#38BDF8' }}>{c.firmaDigital.responsable}</Text>
                                  </Text>
                                )}
                              </View>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })
              ) : (
                <View style={styles.boxVacioHistorico}>
                  <Text style={styles.vacioIcon}>📭</Text>
                  <Text style={styles.vacioTitulo}>Sin entregas archivadas</Text>
                  <Text style={styles.vacioSub}>Los paquetes completados aparecerán aquí con su Lote y fecha.</Text>
                </View>
              )}
            </View>
          )}

          {/* ------------------------------------------------------------- */}
          {/* SECCIÓN 3.B: RECOLECCIÓN ACTIVA DEL MENSAJERO                 */}
          {/* ------------------------------------------------------------- */}
          {subTabMensajero === 'activos' && (
            <>
              {pedidosActivosMensajero.length > 0 ? (
                <>
                  <View style={styles.ticketLoteBarraCard}>
                    <View style={styles.ticketLoteTop}>
                      <View>
                        <Text style={styles.ticketLoteTag}>RECOLECCIÓN CONSOLIDADA</Text>
                        <Text style={styles.ticketLoteNumeroGrande}>LOTE #{loteActivoNum}</Text>
                        <Text style={styles.ticketLoteMensajeroTxt}>
                          Responsable: {datosMensajeroSesion.nombre} (Nóm. #{datosMensajeroSesion.nomina})
                        </Text>
                      </View>
                      <View style={styles.badgeTotalCharolasLote}>
                        <Text style={styles.badgeTotalNum}>{pedidosActivosMensajero.length}/6</Text>
                        <Text style={styles.badgeTotalTxt}>Charolas</Text>
                      </View>
                    </View>

                    <View style={styles.alertaMostradorBarra}>
                      <Text style={styles.alertaMostradorTxt}>
                        🗣️ En mostrador solo di: <Text style={{ fontWeight: '900', color: '#F8FAFC' }}>"Vengo por el LOTE #{loteActivoNum}"</Text>
                      </Text>
                    </View>

                    {/* ALERTA DE LLAMADA DE COCINA SI YA ESTÁ LISTO EL LOTE */}
                    {(lotesLlamados[loteActivoNum] || pedidosActivosMensajero.some((p) => p.estado === 'LISTO_BARRA')) && (
                      <View style={styles.alertaLlamadaCocinaCard}>
                        <Text style={styles.alertaLlamadaCocinaTitulo}>
                          🔔 ¡COCINA TE ESTÁ LLAMANDO!
                        </Text>
                        <Text style={styles.alertaLlamadaCocinaSub}>
                          Tu LOTE #{loteActivoNum} ya está completamente servido en barra. Pasa a recogerlo.
                        </Text>
                      </View>
                    )}

                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <TouchableOpacity
                        style={[styles.btnAvisarTodos, { flex: 1 }]}
                        onPress={() => {
                          lanzarToast('📢 Aviso enviado: Vas en camino al comedor por el Lote #' + loteActivoNum, 'info');
                        }}
                      >
                        <Text style={styles.btnAvisarTodosTxt}>📢 VOY AL COMEDOR</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btnConfirmarRecepcionMensajeroMini, { flex: 1.4 }]}
                        onPress={() => confirmarRecepcionMensajero(loteActivoNum)}
                      >
                        <Text style={styles.btnConfirmarRecepcionMensajeroMiniTxt}>
                          🛍️ CONFIRMAR RECIBIDO
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.subHeader}>
                    📋 Charolas en el Paquete ({pedidosActivosMensajero.length} Rotuladas con Plumón):
                  </Text>

                  {pedidosActivosMensajero.map((p, idx) => (
                    <View key={p.id} style={styles.encargoItemCard}>
                      <View style={styles.encargoItemTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.encargoFolioTxt}>
                            #{idx + 1} • CHAROLA {p.folioDisplay}
                          </Text>
                          <Text style={styles.encargoCompaneroTxt}>
                            👤 Para: <Text style={{ color: '#F8FAFC', fontWeight: 'bold' }}>{p.solicitante.nombre} (Nóm. #{p.solicitante.nomina})</Text> ({p.solicitante.area})
                          </Text>
                        </View>
                        <View style={styles.badgeEstadoEncargo}>
                          <Text style={styles.badgeEstadoEncargoTxt}>{p.estado.replace('_', ' ')}</Text>
                        </View>
                      </View>

                      {/* GUÍA DE ROTULACIÓN PARA EL MENSAJERO */}
                      <View style={styles.tagRotulacionMini}>
                        <Text style={styles.tagRotulacionMiniTxt}>
                          🖍️ Plumón en domo: <Text style={{ fontWeight: 'bold', color: '#F8FAFC' }}>{p.folioDisplay} ({p.solicitante.nombre.split(' ')[0]})</Text>
                        </Text>
                      </View>

                      <View style={styles.encargoPlatoBox}>
                        <Text style={styles.encargoPlatoNombre}>🍽️ {p.platillo.plato}</Text>
                        <Text style={styles.encargoPlatoSub}>
                          • Guarnición: {p.guarniciones.join(' + ') || 'Sin guarnición'}
                        </Text>
                        {p.caldo ? <Text style={styles.encargoPlatoSub}>• Caldo: 🥣 {p.caldo}</Text> : null}
                        {p.postre ? <Text style={styles.encargoPlatoSub}>• Postre: 🍮 {p.postre}</Text> : null}
                        {p.notas ? <Text style={styles.encargoPlatoNotas}>⚠️ Nota: "{p.notas}"</Text> : null}
                      </View>
                    </View>
                  ))}

                  {/* BOTÓN MAESTRO DE RECEPCIÓN FÍSICA POR EL MENSAJERO */}
                  <TouchableOpacity
                    style={styles.btnConfirmarRecepcionMensajeroGrande}
                    onPress={() => confirmarRecepcionMensajero(loteActivoNum)}
                  >
                    <Text style={styles.btnConfirmarRecepcionMensajeroGrandeTxt}>
                      🛍️ CONFIRMAR RECEPCIÓN EN BARRA (RECIBÍ EL LOTE #{loteActivoNum} COMPLETO)
                    </Text>
                    <Text style={styles.btnConfirmarRecepcionMensajeroGrandeSub}>
                      (Cierra la recolección, archiva las charolas y las lleva a sus áreas)
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.boxVacioMensajero}>
                  <Text style={styles.vacioIcon}>📭</Text>
                  <Text style={styles.vacioTitulo}>Sin encargos activos para recolección</Text>
                  <Text style={styles.vacioSub}>
                    Los pedidos asignados a la nómina #{datosMensajeroSesion.nomina} ({datosMensajeroSesion.nombre}) se sumarán aquí automáticamente.
                  </Text>
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}

      {/* =================================================================== */}
      {/* MODAL: FIRMA DIGITAL EN TELÉFONO DE CONFORMIDAD                     */}
      {/* =================================================================== */}
      <Modal visible={modalFirmaVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCardFirma}>
            <Text style={styles.modalFirmaTitulo}>✍️ Firma de Conformidad de Entrega</Text>
            <Text style={styles.modalFirmaSub}>
              Folio: <Text style={{ color: '#38BDF8', fontWeight: 'bold' }}>{pedidoParaFirmar?.folioDisplay}</Text> • {pedidoParaFirmar?.platillo?.plato}
            </Text>
            <Text style={styles.modalFirmaDesc}>
              Confirmo que recibí mi charola completa y en temperatura adecuada.
            </Text>

            {/* ÁREA DE FIRMA TÁCTIL DIGITAL */}
            <Text style={styles.labelFirma}>Estampa tu firma digital con tu dedo:</Text>
            <TouchableOpacity
              style={[styles.boxCanvasFirma, firmaRealizada && styles.boxCanvasFirmaHecha]}
              onPress={() => setFirmaRealizada(true)}
            >
              {firmaRealizada ? (
                <View style={{ alignItems: 'center' }}>
                  <Text style={styles.firmaTrazoFake}>∿∿∿ Firma Registrada ∿∿∿</Text>
                  <Text style={styles.firmaHoraTxt}>
                    Registrada hoy a las {new Date().toLocaleTimeString().slice(0, 5)} hrs
                  </Text>
                </View>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Text style={styles.canvasPlaceholderIcon}>✍️</Text>
                  <Text style={styles.canvasPlaceholderTxt}>Toca aquí para firmar con tu dedo</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* O CONFIRMACIÓN POR NÓMINA / PIN */}
            <Text style={[styles.labelFirma, { marginTop: 10 }]}>O confirma tecleando tu Nómina / PIN:</Text>
            <TextInput
              style={styles.textInputDark}
              placeholder="Ej: 1150"
              placeholderTextColor="#64748B"
              value={codigoPinFirma}
              onChangeText={setCodigoPinFirma}
              keyboardType="numeric"
            />

            {/* BOTONES */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <TouchableOpacity
                style={styles.btnCancelarFirma}
                onPress={() => setModalFirmaVisible(false)}
              >
                <Text style={styles.btnCancelarFirmaTxt}>✕ Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnAceptarFirma}
                onPress={confirmarFirmaDigital}
              >
                <Text style={styles.btnAceptarFirmaTxt}>✓ CONFIRMAR Y ARCHIVAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // NUEVOS ESTILOS FASE 14
  selectorPerfilUsuarioBar: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  selectorPerfilUsuarioLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chipPerfilUsuario: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipPerfilUsuarioActivo: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  chipPerfilUsuarioTxt: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chipPerfilUsuarioTxtActivo: {
    color: '#FFFFFF',
  },
  selectorArchivoUsuarioFiltro: {
    backgroundColor: '#0B0F19',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  chipFiltroArchivo: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipFiltroArchivoActivo: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  chipFiltroArchivoTxt: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: 'bold',
  },
  chipFiltroArchivoTxtActivo: {
    color: '#FFFFFF',
  },
  btnPasoLlamadoActivo: {
    backgroundColor: '#D97706',
    borderColor: '#FBBF24',
  },
  alertaLlamadaCocinaCard: {
    backgroundColor: '#78350F',
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  alertaLlamadaCocinaTitulo: {
    color: '#FEF3C7',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  alertaLlamadaCocinaSub: {
    color: '#FDE68A',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
  btnConfirmarRecepcionMensajeroMini: {
    backgroundColor: '#059669',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#34D399',
  },
  btnConfirmarRecepcionMensajeroMiniTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 10,
  },
  btnConfirmarRecepcionMensajeroGrande: {
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#34D399',
  },
  btnConfirmarRecepcionMensajeroGrandeTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  btnConfirmarRecepcionMensajeroGrandeSub: {
    color: '#A7F3D0',
    fontSize: 9,
    marginTop: 2,
  },

  bannerFlotanteInicio: {
    backgroundColor: '#0F2537',
    borderWidth: 1.5,
    borderColor: '#0284C7',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerFlotanteTitulo: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '900',
  },
  bannerFlotanteSub: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
  },
  bannerFlotanteStatusTxt: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2,
  },
  btnVerSeguimientoDesdeInicio: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnVerSeguimientoDesdeInicioTxt: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  pedidosActivosPaginaContainer: {
    gap: 12,
  },
  pedidosActivosHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  btnIrAInicioDesdePedidos: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  btnIrAInicioDesdePedidosTxt: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardPedidoActivoGrande: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    marginBottom: 14,
  },
  btnFirmaMaestroGrandeLista: {
    backgroundColor: '#059669',
  },

  safeContainer: {
    flex: 1,
    backgroundColor: '#030712',
    paddingTop: ALTO_STATUS,
  },
  toastContainer: {
    position: 'absolute',
    top: ALTO_STATUS + 4,
    left: 14,
    right: 14,
    backgroundColor: '#0284C7',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  toastSuccess: {
    backgroundColor: '#059669',
  },
  toastWarning: {
    backgroundColor: '#D97706',
  },
  toastTxt: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
  },
  horarioBarTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  horarioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  horarioIcon: {
    fontSize: 12,
  },
  horarioTxt: {
    color: '#94A3B8',
    fontSize: 10,
  },
  badgeAbierto: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeAbiertoTxt: {
    color: '#34D399',
    fontSize: 9,
    fontWeight: 'bold',
  },
  bannerEmergenciaTop: {
    backgroundColor: '#450A0A',
    borderColor: '#EF4444',
    borderWidth: 1.5,
    borderRadius: 8,
    marginHorizontal: 12,
    marginTop: 6,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerEmergenciaIcon: {
    fontSize: 18,
  },
  bannerEmergenciaTitulo: {
    color: '#F87171',
    fontWeight: '900',
    fontSize: 11,
  },
  bannerEmergenciaCuerpo: {
    color: '#FEE2E2',
    fontSize: 11,
    fontWeight: '500',
  },
  topRoleBar: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0B0F19',
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#38BDF8',
    letterSpacing: 0.8,
  },
  badgeKpiLive: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeKpiText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: 'bold',
  },
  roleTabs: {
    flexDirection: 'row',
    gap: 6,
  },
  roleTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#1E293B',
  },
  roleTabActive: {
    backgroundColor: '#0284C7',
  },
  roleTabText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#94A3B8',
  },
  roleTabTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  subTabUsuarioRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  subTabUsuarioBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  subTabUsuarioBtnActivo: {
    backgroundColor: '#0284C7',
  },
  subTabUsuarioTxt: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  subTabUsuarioTxtActivo: {
    color: '#FFFFFF',
  },
  bannerFestivo: {
    backgroundColor: '#831843',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
    alignItems: 'center',
  },
  bannerFestivoTxt: {
    color: '#FBCFE8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  boxMultiplesPedidosActivos: {
    backgroundColor: '#0B1526',
    borderWidth: 1.5,
    borderColor: '#0284C7',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  boxMultiplesTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  boxMultiplesTitulo: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '900',
    flex: 1,
  },
  btnNuevoSegundoPedido: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnNuevoSegundoPedidoTxt: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardMiniPedidoActivo: {
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardMiniTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardMiniFolio: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardMiniModalidad: {
    color: '#94A3B8',
    fontSize: 10,
  },
  cardMiniTimerBox: {
    alignItems: 'flex-end',
  },
  cardMiniTimerVal: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardMiniEstadoBadge: {
    fontSize: 9,
    color: '#34D399',
    fontWeight: 'bold',
  },
  cardMiniPlatoTxt: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  cardMiniGuarnTxt: {
    color: '#94A3B8',
    fontSize: 10,
  },
  cardMiniAccionesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    gap: 6,
  },
  btnVerDetalleMini: {
    backgroundColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    flex: 1,
    alignItems: 'center',
  },
  btnVerDetalleMiniTxt: {
    color: '#E2E8F0',
    fontSize: 9,
    fontWeight: 'bold',
  },
  btnFirmaMini: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    flex: 1,
    alignItems: 'center',
  },
  btnFirmaMiniLista: {
    backgroundColor: '#059669',
  },
  btnFirmaMiniTxt: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  cardPedidoActivo: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#38BDF8',
  },
  topBarVolverInicio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  btnVolverMini: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  btnVolverMiniTxt: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  pillEnCursoMini: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pillEnCursoMiniTxt: {
    color: '#34D399',
    fontSize: 9,
    fontWeight: 'bold',
  },
  headerPedidoActivo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  folioGrande: {
    fontSize: 16,
    fontWeight: '900',
    color: '#38BDF8',
  },
  subFolio: {
    fontSize: 10,
    color: '#94A3B8',
  },
  boxTimer: {
    alignItems: 'flex-end',
  },
  labelTimer: {
    fontSize: 9,
    color: '#94A3B8',
  },
  valorTimer: {
    fontSize: 12,
    fontWeight: '900',
  },
  boxRotulacionGuia: {
    backgroundColor: '#78350F',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: 6,
    padding: 6,
    marginBottom: 8,
    alignItems: 'center',
  },
  rotulacionGuiaTxt: {
    color: '#FEF3C7',
    fontSize: 10,
    fontWeight: 'bold',
  },
  detallePlatoBox: {
    backgroundColor: '#1E293B',
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  platoNombreHighlight: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  platoDetalleTxt: {
    fontSize: 10,
    color: '#CBD5E1',
    marginTop: 2,
  },
  platoNotasTxt: {
    fontSize: 10,
    color: '#FBBF24',
    fontStyle: 'italic',
    marginTop: 4,
  },
  btnRegresarInicioMaestro: {
    backgroundColor: '#0F172A',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  btnRegresarInicioMaestroTxt: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '900',
  },
  btnRegresarInicioMaestroSub: {
    color: '#94A3B8',
    fontSize: 9,
    marginTop: 2,
  },
  btnFirmaMaestroGrande: {
    backgroundColor: '#059669',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnFirmaMaestroGrandeTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11,
  },
  formSection: {
    backgroundColor: '#0B0F19',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  formHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeSegundoPedidoTag: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeSegundoPedidoTxt: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subHeader: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94A3B8',
    marginTop: 8,
    marginBottom: 4,
  },
  solicitanteBox: {
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  solicitanteGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  labelInput: {
    fontSize: 9,
    color: '#CBD5E1',
    marginBottom: 2,
  },
  textInputDark: {
    backgroundColor: '#0F172A',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: '#FFFFFF',
    fontSize: 11,
    borderWidth: 1,
    borderColor: '#334155',
  },
  carruselDias: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  btnDia: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
  },
  btnDiaActive: {
    backgroundColor: '#0284C7',
  },
  btnDiaTxt: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: 'bold',
  },
  btnDiaTxtActive: {
    color: '#FFFFFF',
  },
  modalidadGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  modalidadCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
  },
  modalidadCardActive: {
    borderColor: '#38BDF8',
    backgroundColor: '#0B2545',
  },
  modalidadIcon: {
    fontSize: 16,
  },
  modalidadTitulo: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 2,
  },
  modalidadDesc: {
    fontSize: 8,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 2,
  },
  mensajeroBox: {
    backgroundColor: '#1E1B4B',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#4338CA',
  },
  loteDetectadoCard: {
    backgroundColor: '#064E3B',
    padding: 8,
    borderRadius: 6,
    marginTop: 6,
  },
  loteLlenoCard: {
    backgroundColor: '#450A0A',
    borderColor: '#EF4444',
    borderWidth: 1,
  },
  loteDetectadoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  loteBadgeGrande: {
    fontSize: 11,
    fontWeight: '900',
    color: '#34D399',
  },
  cupoCharolasBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cupoCharolasTxt: {
    fontSize: 9,
    color: '#34D399',
    fontWeight: 'bold',
  },
  loteMensajeroNombre: {
    fontSize: 10,
    color: '#E0E7FF',
    marginTop: 2,
  },
  loteExplicacionTxt: {
    fontSize: 9,
    color: '#A7F3D0',
    marginTop: 3,
  },
  loteLlenoAlertaTxt: {
    fontSize: 9,
    color: '#F87171',
    fontWeight: 'bold',
    marginTop: 3,
  },
  chipsMensajerosSugeridosRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    marginBottom: 4,
  },
  chipMensajeroSugerido: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipMensajeroSugeridoActivo: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  chipMensajeroSugeridoTxt: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chipMensajeroSugeridoTxtActivo: {
    color: '#FFFFFF',
  },
  mensajeroHelpTxt: {
    fontSize: 8,
    color: '#A5B4FC',
    marginTop: 4,
  },
  categoriaLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#E2E8F0',
    marginTop: 6,
    marginBottom: 4,
  },
  cardPlatillo: {
    backgroundColor: '#1E293B',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardPlatilloSelected: {
    borderColor: '#38BDF8',
    backgroundColor: '#0F2942',
  },
  cardPlatilloAgotado: {
    backgroundColor: '#261C1C',
    borderColor: '#7F1D1D',
    opacity: 0.7,
  },
  badgeAgotadoMini: {
    backgroundColor: '#7F1D1D',
    color: '#FCA5A5',
    fontSize: 8,
    fontWeight: 'bold',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  platilloCatTag: {
    fontSize: 8,
    color: '#34D399',
    fontWeight: 'bold',
  },
  platilloCatTagEspecial: {
    fontSize: 8,
    color: '#38BDF8',
    fontWeight: 'bold',
  },
  platilloCatTagSuper: {
    fontSize: 8,
    color: '#A855F7',
    fontWeight: 'bold',
  },
  platilloTitulo: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginTop: 1,
  },
  txtTachado: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  platilloSub: {
    fontSize: 8,
    color: '#94A3B8',
  },
  radioCheck: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCheckActive: {
    borderColor: '#38BDF8',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#38BDF8',
  },
  complementosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  chipComp: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipCompActive: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  chipCompTxt: {
    fontSize: 9,
    color: '#E2E8F0',
    fontWeight: '500',
  },
  btnEnviarMaestro: {
    backgroundColor: '#0284C7',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnEnviarMaestroTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 11,
  },
  barPersonalCocina: {
    backgroundColor: '#0F172A',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  personalLabel: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: 'bold',
  },
  chipPersonal: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 6,
  },
  chipPersonalActivo: {
    backgroundColor: '#0369A1',
  },
  chipPersonalTxt: {
    color: '#94A3B8',
    fontSize: 9,
  },
  chipPersonalTxtActivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  subTabCocinaRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  subTabCocinaBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  subTabCocinaBtnActivo: {
    backgroundColor: '#0369A1',
  },
  subTabCocinaTxt: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: 'bold',
  },
  subTabCocinaTxtActivo: {
    color: '#FFFFFF',
  },
  columnaSection: {
    marginBottom: 14,
  },
  columnaTitulo: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#38BDF8',
    marginBottom: 6,
  },
  cardComedorOrder: {
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardComedorTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comedorFolio: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#38BDF8',
  },
  comedorArea: {
    fontSize: 9,
    color: '#94A3B8',
  },
  timerTagCocina: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timerTagTxt: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  tagRotulacionMini: {
    backgroundColor: '#78350F',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 4,
  },
  tagRotulacionMiniTxt: {
    color: '#FEF3C7',
    fontSize: 9,
  },
  platoCocinaNombre: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginTop: 4,
  },
  platoCocinaDetalle: {
    fontSize: 9,
    color: '#94A3B8',
  },
  notasCocinaAlert: {
    fontSize: 9,
    color: '#FBBF24',
    fontStyle: 'italic',
    marginTop: 2,
  },
  cocinaAccionesRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  btnPasoCocina: {
    flex: 1,
    backgroundColor: '#0284C7',
    paddingVertical: 5,
    borderRadius: 4,
    alignItems: 'center',
  },
  btnPasoCocinaTxt: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  btnPasoBarra: {
    flex: 1,
    backgroundColor: '#8B5CF6',
    paddingVertical: 5,
    borderRadius: 4,
    alignItems: 'center',
  },
  btnPasoBarraTxt: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  btnPasoEntregar: {
    flex: 1.4,
    backgroundColor: '#059669',
    paddingVertical: 5,
    borderRadius: 4,
    alignItems: 'center',
  },
  btnPasoEntregarTxt: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  cajaLoteMaestroCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#6366F1',
  },
  cajaLoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cajaLoteTitulo: {
    fontSize: 12,
    fontWeight: '900',
    color: '#C7D2FE',
  },
  cajaLoteSub: {
    fontSize: 9,
    color: '#A5B4FC',
  },
  subPartidasBox: {
    backgroundColor: '#0F0E2A',
    borderRadius: 6,
    padding: 6,
    marginBottom: 8,
  },
  subPartidaItem: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#2E2B6B',
  },
  subPartidaRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgePartidaLetra: {
    backgroundColor: '#4338CA',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 9,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  subPartidaPersona: {
    color: '#E0E7FF',
    fontSize: 9,
    flex: 1,
  },
  subPartidaEstado: {
    color: '#38BDF8',
    fontSize: 8,
  },
  subPartidaComida: {
    color: '#CBD5E1',
    fontSize: 9,
    marginTop: 2,
  },
  subPartidaNota: {
    color: '#FBBF24',
    fontSize: 8,
    fontStyle: 'italic',
  },
  btnDespacharLoteMaestro: {
    backgroundColor: '#6366F1',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnDespacharLoteMaestroTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 9,
  },
  sinLotesTxt: {
    color: '#64748B',
    fontSize: 10,
    fontStyle: 'italic',
  },
  panelAgotadosEmergencia: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
  },
  rowToggleAgotado: {
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 6,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowToggleAgotadoActivo: {
    backgroundColor: '#381A1A',
  },
  togglePlatoNombre: {
    color: '#F8FAFC',
    fontWeight: 'bold',
    fontSize: 11,
  },
  togglePlatoCat: {
    color: '#94A3B8',
    fontSize: 8,
  },
  badgeAgotadoStatus: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeAgotadoStatusRojo: {
    backgroundColor: '#7F1D1D',
  },
  badgeAgotadoStatusTxt: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  btnPublicarEmergencia: {
    flex: 1,
    backgroundColor: '#DC2626',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnPublicarEmergenciaTxt: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 9,
  },
  btnQuitarEmergencia: {
    backgroundColor: '#475569',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnQuitarEmergenciaTxt: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 9,
  },
  historicoSection: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
  },
  subHistoricoTxt: {
    color: '#94A3B8',
    fontSize: 9,
    marginBottom: 8,
  },
  cardHistoricoItem: {
    backgroundColor: '#1E293B',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  historicoItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historicoFolioTxt: {
    color: '#38BDF8',
    fontWeight: 'bold',
    fontSize: 11,
  },
  historicoAreaTxt: {
    color: '#94A3B8',
    fontSize: 9,
  },
  historicoGuarnTxt: {
    color: '#94A3B8',
    fontSize: 8,
    marginTop: 1,
  },
  badgeFirmadoConformidad: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeFirmadoConformidadTxt: {
    color: '#34D399',
    fontSize: 8,
    fontWeight: '900',
  },
  historicoPlatoTxt: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 2,
  },
  historicoAuditoriaBox: {
    backgroundColor: '#0B0F19',
    padding: 5,
    borderRadius: 4,
    marginTop: 4,
    gap: 1,
  },
  historicoAuditoriaTxt: {
    color: '#94A3B8',
    fontSize: 8,
  },
  boxVacioHistorico: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  vacioIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  vacioTitulo: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#CBD5E1',
  },
  vacioSub: {
    fontSize: 9,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
  },
  selectorPerfilMensajero: {
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  labelSelectorMensajero: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: 'bold',
  },
  chipPerfilMensajero: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 6,
  },
  chipPerfilMensajeroActivo: {
    backgroundColor: '#6366F1',
  },
  chipPerfilMensajeroTxt: {
    color: '#94A3B8',
    fontSize: 9,
  },
  chipPerfilMensajeroTxtActivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  subTabMensajeroRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  subTabMensajeroBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  subTabMensajeroBtnActivo: {
    backgroundColor: '#6366F1',
  },
  subTabMensajeroTxt: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: 'bold',
  },
  subTabMensajeroTxtActivo: {
    color: '#FFFFFF',
  },
  ticketLoteBarraCard: {
    backgroundColor: '#1E1B4B',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#4338CA',
  },
  ticketLoteTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  ticketLoteTag: {
    fontSize: 8,
    color: '#A5B4FC',
    fontWeight: 'bold',
  },
  ticketLoteNumeroGrande: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  ticketLoteMensajeroTxt: {
    fontSize: 9,
    color: '#E0E7FF',
  },
  badgeTotalCharolasLote: {
    backgroundColor: '#4338CA',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  badgeTotalNum: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  badgeTotalTxt: {
    fontSize: 7,
    color: '#C7D2FE',
  },
  alertaMostradorBarra: {
    backgroundColor: '#0F0E2A',
    padding: 6,
    borderRadius: 4,
    marginBottom: 6,
  },
  alertaMostradorTxt: {
    fontSize: 9,
    color: '#C7D2FE',
    textAlign: 'center',
  },
  btnAvisarTodos: {
    backgroundColor: '#4F46E5',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnAvisarTodosTxt: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 9,
  },
  encargoItemCard: {
    backgroundColor: '#1E293B',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  encargoItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  encargoFolioTxt: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#38BDF8',
  },
  encargoCompaneroTxt: {
    fontSize: 9,
    color: '#94A3B8',
  },
  badgeEstadoEncargo: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeEstadoEncargoTxt: {
    fontSize: 8,
    color: '#38BDF8',
  },
  encargoPlatoBox: {
    backgroundColor: '#0F172A',
    borderRadius: 4,
    padding: 6,
    marginTop: 4,
  },
  encargoPlatoNombre: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  encargoPlatoSub: {
    fontSize: 8,
    color: '#94A3B8',
    marginTop: 1,
  },
  encargoPlatoNotas: {
    fontSize: 8,
    color: '#FBBF24',
    fontStyle: 'italic',
    marginTop: 2,
  },
  boxVacioMensajero: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCardFirma: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 14,
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
  },
  modalFirmaTitulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  modalFirmaSub: {
    fontSize: 10,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 2,
  },
  modalFirmaDesc: {
    fontSize: 9,
    color: '#CBD5E1',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  labelFirma: {
    fontSize: 9,
    color: '#94A3B8',
    marginBottom: 3,
  },
  boxCanvasFirma: {
    backgroundColor: '#1E293B',
    borderRadius: 6,
    height: 70,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  boxCanvasFirmaHecha: {
    borderColor: '#10B981',
    backgroundColor: '#064E3B',
    borderStyle: 'solid',
  },
  firmaTrazoFake: {
    fontSize: 13,
    color: '#34D399',
    fontWeight: 'bold',
  },
  firmaHoraTxt: {
    fontSize: 8,
    color: '#A7F3D0',
    marginTop: 2,
  },
  canvasPlaceholderIcon: {
    fontSize: 18,
  },
  canvasPlaceholderTxt: {
    fontSize: 9,
    color: '#94A3B8',
  },
  btnCancelarFirma: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnCancelarFirmaTxt: {
    color: '#CBD5E1',
    fontWeight: 'bold',
    fontSize: 10,
  },
  btnAceptarFirma: {
    flex: 1.6,
    backgroundColor: '#059669',
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnAceptarFirmaTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 10,
  },
  // ESTILOS NUEVOS FASE 13: GUARNICIONES Y ARCHIVO RESUMIDO
  bannerFlotanteGuarnTxt: {
    color: '#CBD5E1',
    fontSize: 10,
    marginTop: 2,
    fontStyle: 'italic',
  },
  subHeaderGuarnDesc: {
    color: '#94A3B8',
    fontSize: 10,
    marginBottom: 8,
  },
  guarnicionesSelectorGrid: {
    gap: 8,
    marginBottom: 8,
  },
  guarnicionBoxCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  guarnicionBoxCardActive: {
    backgroundColor: '#0F2942',
    borderColor: '#38BDF8',
  },
  guarnicionCheck: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guarnicionCheckActive: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  guarnicionCheckTxt: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  guarnicionTituloTxt: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: 'bold',
  },
  guarnicionTituloTxtActive: {
    color: '#F8FAFC',
  },
  guarnicionEstadoTxt: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 1,
  },
  subPartidaGuarnTxt: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 2,
  },
  cardArchivoLoteResumen: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  archivoLoteHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  archivoLoteNumeroTxt: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '900',
  },
  badgeCharolasCount: {
    backgroundColor: '#0F2942',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeCharolasCountTxt: {
    color: '#7DD3FC',
    fontSize: 9,
    fontWeight: 'bold',
  },
  archivoLoteFechaTxt: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 3,
  },
  archivoLoteMensajeroTxt: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  btnToggleDesplegarLote: {
    backgroundColor: '#0F2537',
    borderWidth: 1,
    borderColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    alignSelf: 'center',
  },
  btnToggleDesplegarLoteActivo: {
    backgroundColor: '#0369A1',
    borderColor: '#38BDF8',
  },
  btnToggleDesplegarLoteTxt: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  loteDesplegadoBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    gap: 8,
  },
  desplegadoSubTitulo: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  charolaDetalleItem: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  charolaItemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  charolaFolioTxt: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '900',
  },
  charolaPersonaTxt: {
    color: '#94A3B8',
    fontSize: 10,
  },
  charolaPlatoTxt: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: 'bold',
  },
  charolaGuarnTxt: {
    color: '#A5B4FC',
    fontSize: 10,
    marginTop: 2,
  },
  charolaNotasAlert: {
    color: '#FBBF24',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 2,
  },
  charolaAuditoriaRow: {
    marginTop: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    gap: 2,
  },
  charolaAuditoriaTxt: {
    color: '#64748B',
    fontSize: 9,
  },
});
