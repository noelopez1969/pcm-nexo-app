import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform,
  StatusBar,
  SafeAreaView,
  Dimensions,
  Image,
  Animated,
  Easing,
  Linking,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import {
  VERSION_APP,
  ALTO_STATUS_BAR,
  USUARIOS_ROLES,
  LISTA_7_ENERGIAS,
  CONFIG_ESTADOS_AVANCE,
  CATALOGO_MATERIALES_PLANTA,
  ORDENES_INICIALES,
  PLANTAS_PCM,
  SOLICITUDES_SURTIDO_INICIALES,
  VALES_HISTORICOS_ARCHIVADOS,
  SOBRANTES_INICIALES,
  HERRAMIENTAS_INICIALES,
  ACTIVIDADES_PARO_INICIALES,
  TARIFAS_COSTEO,
  ACTIVOS_GUADALUPE_INICIALES,
  CONDICIONES_INSEGURAS_INICIALES,
  REGISTROS_PARO_GPE_INICIALES,
  I18N,
  normalizarTexto,
  busquedaDifusaMaterial,
  formatearTiempo,
  obtenerTextoI18N,
  obtenerIniciales,
  URL_APPS_SCRIPT_UAT,
  stylesSplash,
} from './data/initialData';

import {
  LOGO_PCM_BASE64,
  JUMBO_SIN_TEXTO_BASE64,
  LOGO_STAMP_TIGHT_BASE64,
  JUMBO_KRAFT_BASE64,
} from './data/assets';

import ComedorIndustrial from './modules/ComedorIndustrial';

export default function App() {
  // Garantizar fondo oscuro completo en monitores de PC y navegadores web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      try {
        if (document.body) {
          document.body.style.backgroundColor = '#050B14';
          document.body.style.margin = '0';
          document.body.style.padding = '0';
        }
        let styleTag = document.getElementById('pcm-nexo-web-layout');
        if (!styleTag && document.head) {
          styleTag = document.createElement('style');
          styleTag.id = 'pcm-nexo-web-layout';
          styleTag.innerHTML =
            'html, body { background-color: #050B14 !important; margin: 0 !important; padding: 0 !important; width: 100% !important; min-height: 100% !important; display: flex !important; justify-content: center !important; } ' +
            '#root, #__next, div[data-testid="root"] { background-color: #050B14 !important; display: flex !important; flex-direction: column !important; align-items: center !important; width: 100% !important; min-height: 100% !important; margin: 0 auto !important; }';
          document.head.appendChild(styleTag);
        }
      } catch (e) {}
    }
  }, []);

  const [historialVistas, setHistorialVistas] = useState(['LOGIN']);

  const volverAtras = () => {
    setHistorialVistas((prev) => {
      if (prev.length > 1) {
        const nuevo = [...prev];
        nuevo.pop();
        const anterior = nuevo[nuevo.length - 1];
        setVistaActual(anterior);
        return nuevo;
      } else {
        if (
          [
            'TALLER_MANTENIMIENTO',
            'ALMACEN_ALTERNO',
            'ALMACEN_OPERATIVO',
            'HERRAMIENTAS',
            'SEGURIDAD_EHS',
            'AUDITORIA_SEGURIDAD',
            'PARO_MAQUINA',
            'FORMULARIO_EVALUACION',
            'DASHBOARD_EVALUACIONES',
            'BITACORA_GENERAL_MENU',
            'BITACORA_PRODUCCION_MENU',
            'BITACORA_PRODUCCION_DETALLE',
            'BITACORA_PLACEHOLDER',
            'BITACORA_MANTENIMIENTO',
          ].includes(vistaActual)
        ) {
          setVistaActual('MENU');
        } else if (vistaActual === 'MENU' || vistaActual === 'ALMACEN_EN_DISENO') {
          setVistaActual('ALMACEN_PLANTAS');
        } else {
          setVistaActual('LOGIN');
        }
        return ['LOGIN'];
      }
    });
  };

  const salirAInicio = () => {
    setHistorialVistas(['LOGIN']);
    setVistaActual('LOGIN');
  };

  if (vistaActual === 'COMEDOR_INDUSTRIAL') {
    return (
      <ComedorIndustrial
        usuarioActivo={usuarioActivo}
        onVolver={volverAtras}
        onIrAMenu={() => setVistaActual('MENU')}
      />
    );
  }

  // NAVEGACIÓN GENERAL:
  // 'LOGIN' | 'MENU' | 'TALLER_MANTENIMIENTO' | 'ALMACEN_PLANTAS' | 'ALMACEN_OPERATIVO' | 
  // 'ALMACEN_EN_DISENO' | 'ALMACEN_ALTERNO' | 'HERRAMIENTAS' | 'PARO_MAQUINA' | 'AUDITORIA_SEGURIDAD'
  const [mostrarSplash, setMostrarSplash] = useState(true);
  const [vistaActual, setVistaActual] = useState('PIZARRON_MURAL');
  const esAlmacenGeneral = vistaActual === 'ALMACEN_OPERATIVO';
  const [idioma, setIdioma] = useState('ES'); // 'ES' | 'EN'
  const [nominaInput, setNominaInput] = useState('');
  const [nipInput, setNipInput] = useState('');
  const t = I18N[(idioma || 'ES').toString().toUpperCase()] || I18N.ES;

  // --------------------------------------------------------------------------
  // LÓGICA Y ESTADOS DE OPERACIONES EN PLANTA (MÓDULO 1)
  // --------------------------------------------------------------------------
  const [usuarioActivo, setUsuarioActivo] = useState(USUARIOS_ROLES[0]);
  const [sesionIniciada, setSesionIniciada] = useState(false);
  const [modalCambioRolVisible, setModalCambioRolVisible] = useState(false);

  // BASE DE DATOS DE ÓRDENES
  const [ordenes, setOrdenes] = useState(ORDENES_INICIALES);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(ORDENES_INICIALES[0]);

  // NAVEGACIÓN DE ETAPAS: 0: TABLERO, 1: SOLICITUD, 2: LOTO, 3: EJECUCIÓN & HH, 4: CIERRE
  const [etapaPantalla, setEtapaPantalla] = useState(0);

  // CATÁLOGO DINÁMICO DE ESPECIALIDADES
  const [especialidades, setEspecialidades] = useState([
    'Técnico Mecánico',
    'Técnico en Instrumentación',
    'Técnico en Lubricación',
    'Sistemas',
    'Técnico Eléctrico',
    'Ingeniería',
  ]);
  const [nuevaEspecialidadInput, setNuevaEspecialidadInput] = useState('');
  const [filtroEspecialidadTablero, setFiltroEspecialidadTablero] = useState('TODAS');

  // ============================================================================
  // ESTADOS DEL MÓDULO DE BITÁCORA GENERAL MULTIDIVISIÓN (PRD PCM)
  // ============================================================================
  const [divisionPlaceholder, setDivisionPlaceholder] = useState('PTAR');
  const [origenPlaceholder, setOrigenPlaceholder] = useState('BITACORA_GENERAL_MENU');
  const [maquinaActiva, setMaquinaActiva] = useState('PM1'); // 'PM1' | 'PM2' | 'PM3'
  const [subpestanaBitacora, setSubpestanaBitacora] = useState('PRODUCCION_TERMINADA'); // 'PRODUCCION_TERMINADA' | 'PAROS_MAQUINA' | 'MICROPAROS'
  const [filtroEspecialidadBitacora, setFiltroEspecialidadBitacora] = useState('TODAS');

  // --------------------------------------------------------------------------
  // ESTADOS DEL MÓDULO DE EVALUACIÓN Y ACEPTACIÓN UAT (FEEDBACK DE PLANTA)
  // --------------------------------------------------------------------------
  const [evaluacionesUAT, setEvaluacionesUAT] = useState([
    {
      id: 'EVAL-2026-001',
      evaluador: 'Carlos Mendoza',
      nomina: '1024',
      rol: 'Técnico Especialista',
      fechaHora: '26/11/2026 14:30',
      estrellasVelocidad: 5,
      estrellasNavegacion: 5,
      estrellasUtilidad: 5,
      promedio: 5.0,
      moduloEvaluado: 'Taller de Instrumentación',
      dictamen: 'ACEPTADA_SIN_CAMBIOS',
      fallas: '',
      mejoras: 'Sería excelente que en la siguiente versión se pueda exportar la orden en PDF directo desde el teléfono.',
      comentarios: 'El flujo de las 5 etapas está muy claro y el cálculo de errores As-Found y As-Left ayuda bastante en la calibración.',
    },
    {
      id: 'EVAL-2026-002',
      evaluador: 'Laura Gómez',
      nomina: '1012',
      rol: 'Segurista / EHS',
      fechaHora: '26/11/2026 14:45',
      estrellasVelocidad: 5,
      estrellasNavegacion: 4,
      estrellasUtilidad: 5,
      promedio: 4.7,
      moduloEvaluado: 'Seguridad LOTO',
      dictamen: 'ACEPTADA_CON_OBSERVACIONES',
      fallas: '',
      mejoras: 'Agregar un campo opcional para número de candado maestro de planta.',
      comentarios: 'Muy buena segregación de funciones, me parece correcto que el técnico no pueda auto-aprobarse la libranza LOTO.',
    },
  ]);

  const [evalEstrellasVelocidad, setEvalEstrellasVelocidad] = useState(5);
  const [evalEstrellasNavegacion, setEvalEstrellasNavegacion] = useState(5);
  const [evalEstrellasUtilidad, setEvalEstrellasUtilidad] = useState(5);
  const [evalModulo, setEvalModulo] = useState('Toda la Plataforma');
  const [evalDictamen, setEvalDictamen] = useState('ACEPTADA_SIN_CAMBIOS');
  const [evalFallas, setEvalFallas] = useState('');
  const [evalMejoras, setEvalMejoras] = useState('');
  const [evalComentarios, setEvalComentarios] = useState('');
  const [filtroDictamenDashboard, setFiltroDictamenDashboard] = useState('TODAS');
  const [cargandoMuroUAT, setCargandoMuroUAT] = useState(false);
  const [enviandoEvaluacionUAT, setEnviandoEvaluacionUAT] = useState(false);

  const cargarEvaluacionesNube = async (mostrarAlerta = false) => {
    setCargandoMuroUAT(true);
    try {
      const res = await fetch(`${URL_APPS_SCRIPT_UAT}?accion=OBTENER_EVALUACIONES`);
      const data = await res.json();
      if (data && data.exito && Array.isArray(data.evaluaciones)) {
        if (data.evaluaciones.length > 0) {
          setEvaluacionesUAT(data.evaluaciones);
        }
        if (mostrarAlerta) {
          Alert.alert('☁️ Nube Sincronizada', `Se cargaron ${data.evaluaciones.length} evaluaciones desde Google Sheets.`);
        }
      } else if (mostrarAlerta) {
        Alert.alert('Aviso', 'No se encontraron evaluaciones registradas en Google Sheets.');
      }
    } catch (err) {
      console.log('Error sincronizando muro UAT:', err);
      if (mostrarAlerta) {
        Alert.alert('Conexión', 'No se pudo conectar con Google Sheets. Se muestran las evaluaciones en memoria.');
      }
    } finally {
      setCargandoMuroUAT(false);
    }
  };

  useEffect(() => {
    if (vistaActual === 'DASHBOARD_EVALUACIONES') {
      cargarEvaluacionesNube(false);
    }
  }, [vistaActual]);


  // ==========================================================================
  // ESTADOS Y DATOS: PIZARRON DIGITAL PCM (MURAL, CUMPLEAÑOS & CLASIFICADOS)
  // ==========================================================================
  const ANUNCIOS_MURAL_INICIALES = [
    {
      id: 'ANUN-NAV-2026',
      tipo: 'EMPRESA',
      categoria: 'EVENTO',
      titulo: '🎄 INVITACIÓN OFICIAL: Gran Fiesta Navideña PCM Nuevo León 🎅',
      descripcion: 'Te invitamos cordialmente a nuestra Fiesta Navideña este 06 de Diciembre a las 12:00 p.m. en el Salón El Palacio de las Rosas (Av. las Américas Nte. 402, Valles de Linda Vista, Guadalupe, N.L.). Ven con tu familia a celebrar un gran año de logros con banquete de gala, música y la tradicional Gran Rifa de Fin de Año. PCM • ¡Te esperamos!',
      autor: 'Dirección General & Recursos Humanos',
      nomina: 'PCM-CORP',
      depto: 'Corporativo & Planta Guadalupe / Nuevo León',
      fecha: '27/11/2026',
      icono: 'gift-outline',
      colorBadge: '#DC2626',
      categoriaLabel: '🎄 Fiesta Navideña',
      esNavidad: true,
    },

    {
      id: 'ANUN-001',
      tipo: 'EMPRESA',
      categoria: 'CUMPLEANOS',
      titulo: '🎂 ¡Feliz Cumpleaños a los compañeros de Noviembre!',
      descripcion: 'Felicidades de parte de toda la familia PCM a: Pedro Ramírez (Operador MP-1 Turno 1), Juan Pérez (Almacén General) y Martín Garza (Instrumentación y Control). ¡Que tengan un excelente turno y día!',
      autor: 'Recursos Humanos PCM',
      nomina: 'RH-OFICIAL',
      depto: 'Relaciones Laborales & Comunicación',
      fecha: '25/11/2026',
      icono: 'gift-outline',
      colorBadge: '#8B5CF6',
      categoriaLabel: '🎂 Cumpleaños',
    },
    {
      id: 'ANUN-002',
      tipo: 'EMPRESA',
      categoria: 'EVENTO',
      titulo: '🏆 Jornada Anual de Calidad y Cero Incidentes PCM',
      descripcion: 'Del 1 al 5 de Diciembre arranca la jornada anual de concientización y prevención en planta. Habrá entrega de nuevos guantes anticorte, playeras conmemorativas y pláticas de seguridad en auditorio.',
      autor: 'Ing. Alejandro Silva',
      nomina: '9999',
      depto: 'Supervisión EHS & Planta',
      fecha: '26/11/2026',
      icono: 'shield-checkmark-outline',
      colorBadge: '#10B981',
      categoriaLabel: '📢 Evento Corporativo',
    },
    {
      id: 'ANUN-003',
      tipo: 'EMPRESA',
      categoria: 'EVENTO',
      titulo: '⚽ Convocatoria: Torneo Inter-Turnos de Fútbol Rápido 2026',
      descripcion: 'Abierta la inscripción de equipos para MP-1, MP-2, Taller de Instrumentación, Mantenimiento Mecánico y PTAR. Partidos los sábados en cambio de turno. Registro con delegado sindical.',
      autor: 'Comité Deportivo PCM',
      nomina: 'SIND-01',
      depto: 'Integración Laboral',
      fecha: '24/11/2026',
      icono: 'football-outline',
      colorBadge: '#0284C7',
      categoriaLabel: '⚽ Integración & Deportes',
    },
    {
      id: 'ANUN-004',
      tipo: 'CLASIFICADO',
      categoria: 'AUTOS',
      titulo: '🚗 Vendo Nissan Versa 2019 - Trato Directo Compañeros',
      descripcion: 'Transmisión automática, clima helado, 85,000 km, factura original, placas de NL al corriente. Se puede ver en el estacionamiento de planta en cambio de turno de 2 a 3 PM.',
      precio: '$148,000 MXN',
      autor: 'Carlos Mendoza',
      nomina: '1024',
      depto: 'Taller de Instrumentación',
      telefono: 'Ext. 1024 / Cel. 81-1500-1024',
      fecha: '26/11/2026',
      icono: 'car-outline',
      colorBadge: '#F59E0B',
      categoriaLabel: '🚗 Vehículos',
    },
    {
      id: 'ANUN-005',
      tipo: 'CLASIFICADO',
      categoria: 'RENTAS',
      titulo: '🏠 Renta: Casa 2 Recámaras cerca de Planta Guadalupe',
      descripcion: 'Fraccionamiento privado con vigilancia 24/7, cerca de Av. Ruiz Cortines y Miguel Alemán. Cuenta con boiler, estufa y protectores. Trato directo y facilidad para compañeros de PCM.',
      precio: '$6,800 / mes',
      autor: 'Roberto Mendoza',
      nomina: '1150',
      depto: 'Programación & Planeación',
      telefono: 'Ext. 1150 / Cel. 81-2300-1150',
      fecha: '25/11/2026',
      icono: 'home-outline',
      colorBadge: '#06D6A0',
      categoriaLabel: '🏠 Vivienda',
    },
    {
      id: 'ANUN-006',
      tipo: 'CLASIFICADO',
      categoria: 'BAZAR',
      titulo: '🔧 Venta de Juego de Herramientas Husky & Manómetros',
      descripcion: 'Juego de autoclé milimétrico y estándar nuevo en estuche, más 2 manómetros de glicerina carátula 2.5 pulgadas de 0-100 PSI acero inoxidable sin uso.',
      precio: '$1,800 MXN',
      autor: 'Miguel Ángel Torres',
      nomina: '1030',
      depto: 'Operación Máquina MP-1',
      telefono: 'Ext. 1030 / Planta',
      fecha: '27/11/2026',
      icono: 'cube-outline',
      colorBadge: '#EC4899',
      categoriaLabel: '🏷️ Bazar & Herramientas',
    },
  ];

  
  // ==========================================================================
  // ESTADOS Y ANIMACIÓN: FESTEJO NAVIDEÑO PCM 2026
  // ==========================================================================
  // ============================================================================
// CONFIGURACIÓN PERSONALIZABLE DE LA INVITACIÓN & ANIMACIÓN NAVIDEÑA PCM 2026
// Modifica aquí los textos, sede, horarios, premios de rifa y colores para personalizar
// ============================================================================
// ============================================================================
// ASSET VISUAL OFICIAL: INVITACIÓN FIESTA NAVIDEÑA NUEVO LEÓN (PCM 2026)
// ============================================================================
const INVITACION_NUEVO_LEON_BASE64 = 'data:image/jpeg;base64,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';

// IMAGEN OFICIAL JUMBO KRAFT NAVIDEÑO CON MOÑO ROJO (PCM 2026)
const IMAGEN_JUMBO_KRAFT_NAVIDAD_BASE64 = 'data:image/jpeg;base64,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';


// ============================================================================
// 📢 CONFIGURACIÓN EDITABLE DEL PIZARRÓN Y FESTEJO / EFEMÉRIDE ACTIVA (MODO MANUAL)
// Puedes cambiar estos valores en cualquier momento para proyectar fotos del proceso o motivos festivos
// ============================================================================
const TEMAS_FESTEJOS_PRECONFIGURADOS = [
  {
    id: 'NAVIDAD',
    nombre: '🎄 Fiesta Navideña & Fin de Año',
    icono: '🎄',
    empresa: 'PAPEL Y EMPAQUE PCM • NUEVO LEÓN',
    titulo: 'GRAN FIESTA NAVIDEÑA PCM NUEVO LEÓN',
    subtitulo: 'Convivencia Oficial • Salón El Palacio de las Rosas',
    fecha: '06 de Diciembre de 2026',
    horario: '12:00 p.m.',
    lugar: 'Salón: El Palacio de las Rosas',
    direccion: 'Av. las Américas Nte. 402, Valles de Linda Vista, Guadalupe, N.L.',
    programa: 'Fiesta Navideña oficial, banquete de gala, música en vivo, reconocimientos y Gran Rifa de Fin de Año.',
    mensajeAgradecimiento: '¡Te invitamos a nuestra Fiesta Navideña! PCM • ¡Te esperamos con toda tu familia!',
    imagenPortada: null, // null usa el Jumbo festivo con moño rojo original sin alteración
    colorTema: '#0284C7',
    colorAcento: '#F59E0B',
    badgeTexto: 'CONVIVENCIA FAMILIAR OFICIAL',
  },
  {
    id: 'DIA_DEL_NINO',
    nombre: '🎈 Día de la Niñez (Familias PCM)',
    icono: '🎈',
    empresa: 'PAPEL Y EMPAQUE PCM • COMUNIDAD',
    titulo: 'CELEBRACIÓN DEL DÍA DE LA NIÑEZ PCM',
    subtitulo: 'Concurso de Dibujo Infantil & Festival de Familias',
    fecha: '30 de Abril de 2027',
    horario: '10:00 a.m. a 02:00 p.m.',
    lugar: 'Deportivo PCM / Explanada Central Guadalupe',
    direccion: 'Instalaciones Recreativas Planta Guadalupe, N.L.',
    programa: 'Show infantil, entrega de kits escolares, merienda y premiación del concurso infantil "El Papel de mi Familia".',
    mensajeAgradecimiento: '¡Homenaje a los pequeños gigantes que inspiran nuestro esfuerzo diario en PCM!',
    imagenPortada: null,
    colorTema: '#0284C7',
    colorAcento: '#EC4899',
    badgeTexto: 'FESTIVAL FAMILIAR PCM',
  },
  {
    id: 'DIA_DEL_MAESTRO',
    nombre: '📐 Día del Maestro & Mentor Técnico',
    icono: '📐',
    empresa: 'PCM • TALLERES & INGENIERÍA',
    titulo: 'RECONOCIMIENTO A INSTRUCTORES Y MENTORES',
    subtitulo: 'Agradecimiento a quienes comparten conocimiento técnico en Planta',
    fecha: '15 de Mayo de 2027',
    horario: '11:00 a.m.',
    lugar: 'Sala de Capacitación Técnica / Auditorio Planta',
    direccion: 'Centro de Formación y Calibración PCM',
    programa: 'Entrega de reconocimientos a maestros de taller en mecánica, eléctrica, instrumentación y LOTO. Desayuno de honor.',
    mensajeAgradecimiento: 'Enseñar es dejar huella en la seguridad y excelencia de nuestra gente. ¡Felicidades, maestros de PCM!',
    imagenPortada: null,
    colorTema: '#4F46E5',
    colorAcento: '#F59E0B',
    badgeTexto: 'EXCELENCIA TÉCNICA PCM',
  },
  {
    id: 'DIA_DEL_MEDICO',
    nombre: '🩺 Día del Médico y Salud Ocupacional',
    icono: '🩺',
    empresa: 'PCM • SEGURIDAD & SALUD EHS',
    titulo: 'HOMENAJE AL SERVICIO MÉDICO Y BRIGADISTAS',
    subtitulo: 'Compromiso incansable con la salud de toda la planta',
    fecha: '23 de Octubre de 2027',
    horario: '10:30 a.m.',
    lugar: 'Servicio Médico & Salud Ocupacional PCM',
    direccion: 'Módulo de Atención Preventiva Planta Guadalupe',
    programa: 'Reconocimiento a enfermeros, médicos laborales y brigadistas de primeros auxilios. Jornada preventiva de salud.',
    mensajeAgradecimiento: 'Su vocación cuida lo más valioso de PCM: la vida y bienestar de cada compañero.',
    imagenPortada: null,
    colorTema: '#0D9488',
    colorAcento: '#10B981',
    badgeTexto: 'SALUD & PREVENCIÓN EHS',
  },
  {
    id: 'REVOLUCION',
    nombre: '🇲🇽 Revolución Mexicana & Fiestas Patrias',
    icono: '🇲🇽',
    empresa: 'PAPEL Y EMPAQUE PCM • TRADICIÓN',
    titulo: 'ORGULLO MEXICANO & FUERZA INDUSTRIAL',
    subtitulo: 'Conmemoración Cívica y Tradición Mexicana en Planta',
    fecha: '20 de Noviembre de 2027',
    horario: 'Turnos Rolados',
    lugar: 'Comedores de Planta en las 6 Sedes Nacionales',
    direccion: 'Planta Guadalupe, Monterrey, San Jerónimo y Siderúrgica',
    programa: 'Menú mexicano tradicional en comedor industrial, honores y cápsula histórica de la manufactura nacional.',
    mensajeAgradecimiento: '¡Con el trabajo diario de nuestras manos construimos la grandeza de México!',
    imagenPortada: null,
    colorTema: '#DC2626',
    colorAcento: '#16A34A',
    badgeTexto: 'ORGULLO Y TRADICIÓN PCM',
  },
  {
    id: 'PROCESO_KRAFT',
    nombre: '🏭 Orgullo del Proceso Papelero MP-1',
    icono: '🏭',
    empresa: 'PCM • OPERACIONES PAPELERAS',
    titulo: 'PRODUCCIÓN HISTÓRICA DE PAPEL KRAFT',
    subtitulo: 'Reconocimiento a los Equipos de Máquina de Papel MP-1 y Servicios',
    fecha: 'Campaña Permanente de Excelencia',
    horario: '24/7 Operación Continua',
    lugar: 'Nave de Fabricación & Bobinadoras',
    direccion: 'Línea de Formación y Secadores Kraft',
    programa: 'Meta de toneladas lograda con Cero Accidentes y máxima eficiencia energética en vapor y condensados.',
    mensajeAgradecimiento: 'El rollo Jumbo Kraft es el corazón de nuestro empaque y testimonio de nuestro talento industrial.',
    imagenPortada: null,
    colorTema: '#0284C7',
    colorAcento: '#D97706',
    badgeTexto: 'CALIDAD Y EXCELENCIA KRAFT',
  },
];

const CONFIG_NAVIDAD_DEFAULT = TEMAS_FESTEJOS_PRECONFIGURADOS[0];


  const [modalNavidadVisible, setModalNavidadVisible] = useState(false);
  
  // --- MEJORAS VISUALES v34.0: CUENTA REGRESIVA & AFORO EN TIEMPO REAL ---
  const [tiempoNavidad, setTiempoNavidad] = useState({ dias: 0, horas: 0, minutos: 0, segundos: 0, finalizado: false });
  const [aforoConfirmadosCount, setAforoConfirmadosCount] = useState(186);

  useEffect(() => {
    const tick = () => {
      // Fecha objetivo: 06 de Diciembre de 2026 a las 12:00 hrs (Salón El Palacio de las Rosas)
      const objetivo = new Date('2026-12-06T12:00:00').getTime();
      const actual = new Date().getTime();
      const diff = objetivo - actual;
      if (diff <= 0) {
        setTiempoNavidad({ dias: 0, horas: 0, minutos: 0, segundos: 0, finalizado: true });
        return;
      }
      const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
      const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const segundos = Math.floor((diff % (1000 * 60)) / 1000);
      setTiempoNavidad({ dias, horas, minutos, segundos, finalizado: false });
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const [configNavidad, setConfigNavidad] = useState(CONFIG_NAVIDAD_DEFAULT);
  const [modalPersonalizarNavidadVisible, setModalPersonalizarNavidadVisible] = useState(false);
  const [modalVideoNavidadVisible, setModalVideoNavidadVisible] = useState(false);
  const [editNavidadVideoUrl, setEditNavidadVideoUrl] = useState(CONFIG_NAVIDAD_DEFAULT.videoUrl);
  const [editNavidadTitulo, setEditNavidadTitulo] = useState(CONFIG_NAVIDAD_DEFAULT.titulo);
  const [editNavidadSubtitulo, setEditNavidadSubtitulo] = useState(CONFIG_NAVIDAD_DEFAULT.subtitulo);
  const [editNavidadFecha, setEditNavidadFecha] = useState(CONFIG_NAVIDAD_DEFAULT.fecha);
  const [editNavidadHorario, setEditNavidadHorario] = useState(CONFIG_NAVIDAD_DEFAULT.horario);
  const [editNavidadLugar, setEditNavidadLugar] = useState(CONFIG_NAVIDAD_DEFAULT.lugar);
  const [editNavidadPrograma, setEditNavidadPrograma] = useState(CONFIG_NAVIDAD_DEFAULT.programa);
  const [editNavidadMensaje, setEditNavidadMensaje] = useState(CONFIG_NAVIDAD_DEFAULT.mensajeAgradecimiento);

  const aplicarTemaPreconfigurado = (tema) => {
    setEditNavidadTitulo(tema.titulo);
    setEditNavidadSubtitulo(tema.subtitulo);
    setEditNavidadFecha(tema.fecha);
    setEditNavidadHorario(tema.horario);
    setEditNavidadLugar(tema.lugar);
    setEditNavidadPrograma(tema.programa);
    setEditNavidadMensaje(tema.mensajeAgradecimiento);
    setConfigNavidad((prev) => ({
      ...prev,
      ...tema,
    }));
    Alert.alert('🎉 Tema Aplicado', `Plantilla "${tema.nombre}" cargada en el formulario y en pantalla.`);
  };

  const guardarPersonalizacionNavidad = () => {
    const nuevaCfg = {
      ...configNavidad,
      titulo: editNavidadTitulo.trim() || configNavidad.titulo,
      subtitulo: editNavidadSubtitulo.trim() || configNavidad.subtitulo,
      fecha: editNavidadFecha.trim() || configNavidad.fecha,
      horario: editNavidadHorario.trim() || configNavidad.horario,
      lugar: editNavidadLugar.trim() || configNavidad.lugar,
      programa: editNavidadPrograma.trim() || configNavidad.programa,
      mensajeAgradecimiento: editNavidadMensaje.trim() || configNavidad.mensajeAgradecimiento,
      videoUrl: editNavidadVideoUrl.trim() || configNavidad.videoUrl,
    };
    setConfigNavidad(nuevaCfg);
    setModalPersonalizarNavidadVisible(false);
    Alert.alert('🎄 Festejo Personalizado', 'Los datos del Festejo Navideño han sido actualizados exitosamente en pantalla.');
  };

  const abrirUbicacionSalon = () => {
    const url = configNavidad.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=El+Palacio+de+las+Rosas+Av+las+Americas+Nte+402+Guadalupe+NL';
    try {
      if (typeof Linking !== 'undefined' && Linking.openURL) {
        Linking.openURL(url).catch(() => {
          if (typeof window !== 'undefined' && window.open) {
            window.open(url, '_blank');
          } else {
            Alert.alert('Ubicación del Evento', `Salón: ${configNavidad.lugar}\nDirección: ${configNavidad.direccion}`);
          }
        });
      } else if (typeof window !== 'undefined' && window.open) {
        window.open(url, '_blank');
      } else {
        Alert.alert('Ubicación del Evento', `Salón: ${configNavidad.lugar}\nDirección: ${configNavidad.direccion}`);
      }
    } catch (e) {
      Alert.alert('Ubicación del Evento', `Salón: ${configNavidad.lugar}\nDirección: ${configNavidad.direccion}`);
    }
  };

  const confirmarAsistenciaNavidad = () => {
    setAforoConfirmadosCount((prev) => prev + 1);
    const numBoleto = Math.floor(1000 + Math.random() * 9000);
    const folioRifa = `RIFA-PCM-NL-${numBoleto}`;
    Alert.alert(
      '🎄 ¡LUGAR RESERVADO & BOLETO ASIGNADO!',
      `¡Excelente ${usuarioActivo?.nombre || 'Colaborador'} (#${usuarioActivo?.nomina || 'S/N'})!\n\nTu lugar ha sido confirmado para la Gran Fiesta Navideña PCM Nuevo León.\n\n📍 Sede: ${configNavidad.lugar}\n📅 Fecha: ${configNavidad.fecha} • ${configNavidad.horario}\n\n🎟️ TU FOLIO DE RIFA OFICIAL ES:\n👉 ${folioRifa}\n\nGuarda este número o tómale captura; participa en la gran rifa de fin de año.`,
      [{ text: '¡Excelente, muchas gracias!', style: 'default' }]
    );
  };
  const animNieve = useRef(new Animated.Value(0)).current;
  const animBrillo = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animNieve, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(animNieve, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(animBrillo, {
          toValue: 1.05,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animBrillo, {
          toValue: 0.95,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);
const [anunciosMural, setAnunciosMural] = useState(ANUNCIOS_MURAL_INICIALES);
  const [filtroCategoriaMural, setFiltroCategoriaMural] = useState('TODOS');
  const [modalPublicarAnuncioVisible, setModalPublicarAnuncioVisible] = useState(false);
  const [nuevoAnuncioTipo, setNuevoAnuncioTipo] = useState('CLASIFICADO');
  const [nuevoAnuncioCat, setNuevoAnuncioCat] = useState('BAZAR');
  const [nuevoAnuncioTitulo, setNuevoAnuncioTitulo] = useState('');
  const [nuevoAnuncioDesc, setNuevoAnuncioDesc] = useState('');
  const [nuevoAnuncioPrecio, setNuevoAnuncioPrecio] = useState('');
  const [nuevoAnuncioTelefono, setNuevoAnuncioTelefono] = useState('');

  // ==========================================================================
  // ESTADOS: REINGRESO MASIVO DE EXCEDENTES DE PROYECTO (ALMACÉN)
  // ==========================================================================
  const [modalReingresoProyectoVisible, setModalReingresoProyectoVisible] = useState(false);
  const [proyOrigenDevolucion, setProyOrigenDevolucion] = useState('Modernización Prensa MP-1');
  const [deptoEmisorDevolucion, setDeptoEmisorDevolucion] = useState('Instrumentación y Control');
  const [responsableEntregaDevolucion, setResponsableEntregaDevolucion] = useState('Ing. Fernando Ruiz (#1005)');
  const [textoMasivoDevolucion, setTextoMasivoDevolucion] = useState('');
  const [partidasValidadasDevolucion, setPartidasValidadasDevolucion] = useState([]);
  const [modalComprobanteVisible, setModalComprobanteVisible] = useState(false);
  const [comprobanteActivo, setComprobanteActivo] = useState(null);
  const [historialDevoluciones, setHistorialDevoluciones] = useState([]);

  // ==========================================================================
  // HANDLERS: PIZARRÓN MURAL & EXCEDENTES
  // ==========================================================================
  const publicarAnuncioMural = () => {
    if (!nuevoAnuncioTitulo.trim() || !nuevoAnuncioDesc.trim()) {
      Alert.alert('Campos Incompletos', 'Por favor ingresa un título y la descripción de tu anuncio.');
      return;
    }

    let catLabel = '🏷️ Bazar General';
    let colBadge = '#EC4899';
    let ico = 'megaphone-outline';

    if (nuevoAnuncioCat === 'AUTOS') { catLabel = '🚗 Vehículos'; colBadge = '#F59E0B'; ico = 'car-outline'; }
    else if (nuevoAnuncioCat === 'RENTAS') { catLabel = '🏠 Vivienda'; colBadge = '#06D6A0'; ico = 'home-outline'; }
    else if (nuevoAnuncioCat === 'CUMPLEANOS') { catLabel = '🎂 Cumpleaños'; colBadge = '#8B5CF6'; ico = 'gift-outline'; }
    else if (nuevoAnuncioCat === 'EVENTO') { catLabel = '📢 Evento'; colBadge = '#10B981'; ico = 'calendar-outline'; }

    const ahora = new Date();
    const fechaStr = `${ahora.getDate().toString().padStart(2, '0')}/${(ahora.getMonth() + 1).toString().padStart(2, '0')}/${ahora.getFullYear()}`;

    const nuevo = {
      id: `ANUN-${String(anunciosMural.length + 1).padStart(3, '0')}`,
      tipo: nuevoAnuncioTipo,
      categoria: nuevoAnuncioCat,
      titulo: nuevoAnuncioTitulo.trim(),
      descripcion: nuevoAnuncioDesc.trim(),
      precio: nuevoAnuncioPrecio.trim() ? nuevoAnuncioPrecio.trim() : null,
      autor: usuarioActivo?.nombre || 'Colaborador PCM',
      nomina: usuarioActivo?.nomina || 'S/N',
      depto: usuarioActivo?.rolLabel || usuarioActivo?.rol || 'Planta',
      telefono: nuevoAnuncioTelefono.trim() ? nuevoAnuncioTelefono.trim() : null,
      fecha: fechaStr,
      icono: ico,
      colorBadge: colBadge,
      categoriaLabel: catLabel,
    };

    setAnunciosMural([nuevo, ...anunciosMural]);
    setNuevoAnuncioTitulo('');
    setNuevoAnuncioDesc('');
    setNuevoAnuncioPrecio('');
    setNuevoAnuncioTelefono('');
    setModalPublicarAnuncioVisible(false);

    Alert.alert('✅ ¡Anuncio Publicado!', 'Tu publicación ya está visible para todos los compañeros en el Pizarrón PCM.');
  };

  const contactarAnuncianteMural = (contacto, autor, titulo) => {
    if (!contacto) {
      Alert.alert('Sin contacto registrado', 'El anunciante no proporcionó número o extensión.');
      return;
    }

    Alert.alert(
      '💬 Contactar al Anunciante',
      `Compañero: ${autor}\nPublicación: "${titulo}"\n\nContacto registrado:\n📞 ${contacto}\n\nPuedes comunicarte con él por la extensión interna de planta o mensaje telefónico.`,
      [{ text: 'Entendido', style: 'cancel' }]
    );
  };

  const cargarEjemploMasivoExcedentes = () => {
    const ejemplo =
      'SWG-600-1-4, Conector Recto Swagelok 1/4" Inox 316, 25, PZA, NUEVO_CAJA\n' +
      'TUB-316-035, Tubing Acero Inoxidable 3/8" OD x 0.035", 18, MTS, EXCEDENTE_LIMPIO\n' +
      'VLV-NDL-SS-12, Válvula de Aguja 1/2" NPT 6000 PSI Swagelok, 4, PZA, NUEVO_CAJA\n' +
      'CLM-PHX-25, Clemas de Paso Phoenix Contact UT 2.5 Gris, 60, PZA, NUEVO_CAJA\n' +
      'CBL-BLD-8760, Cable Blindado Instrumentación 1 Par Cal 18 Belden, 45, MTS, EXCEDENTE_LIMPIO';
    setTextoMasivoDevolucion(ejemplo);
  };

  const procesarTextoMasivoExcedentes = () => {
    if (!textoMasivoDevolucion.trim()) {
      Alert.alert('Sin datos', 'Por favor escribe o pega las partidas desde Excel o usa el botón de cargar plantilla.');
      return;
    }

    const lineas = textoMasivoDevolucion.trim().split('\n');
    const partidas = [];

    lineas.forEach((linea, index) => {
      const fila = linea.trim();
      if (!fila) return;

      const partes = fila.includes('\t') ? fila.split('\t') : fila.split(',');
      if (partes.length >= 2) {
        const codigo = partes[0] ? partes[0].trim() : `SOB-${index + 1}`;
        const desc = partes[1] ? partes[1].trim() : 'Material Remanente';
        const cant = partes[2] ? parseFloat(partes[2].trim()) || 1 : 1;
        const unidad = partes[3] ? partes[3].trim().toUpperCase() : 'PZA';
        const estado = partes[4] ? partes[4].trim() : 'EXCEDENTE_LIMPIO';

        partidas.push({
          id: `DEV-ITEM-${index + 1}`,
          codigo: codigo,
          descripcion: desc,
          cantidad: cant,
          unidad: unidad,
          estado: estado,
        });
      }
    });

    if (partidas.length === 0) {
      Alert.alert('Formato no reconocido', 'Verifica que cada línea tenga al menos: CÓDIGO, DESCRIPCIÓN, CANTIDAD.');
      return;
    }

    setPartidasValidadasDevolucion(partidas);
    Alert.alert('✅ Validación Exitosa', `Se reconocieron ${partidas.length} partidas listas para integrarse al stock.`);
  };

  const confirmarIngresoStockExcedentes = () => {
    if (partidasValidadasDevolucion.length === 0) {
      Alert.alert('Sin partidas', 'Primero presiona "Validar y Previsualizar" antes de ingresar.');
      return;
    }

    const ahora = new Date();
    const fechaHoraStr = `${ahora.getDate().toString().padStart(2, '0')}/${(ahora.getMonth() + 1).toString().padStart(2, '0')}/${ahora.getFullYear()} ${ahora.getHours().toString().padStart(2, '0')}:${ahora.getMinutes().toString().padStart(2, '0')}`;
    const folioDev = `DEV-2026-${String(historialDevoluciones.length + 1).padStart(3, '0')}`;

    const nuevosSobrantesItems = partidasValidadasDevolucion.map((p, idx) => ({
      id: `SOB-${Date.now().toString().slice(-4)}-${idx + 1}`,
      codigo: p.codigo,
      material: p.descripcion,
      proyecto: proyOrigenDevolucion,
      cantidad: p.cantidad,
      unidad: p.unidad,
      estado: p.estado,
      fechaIngreso: fechaHoraStr,
    }));

    setSobrantes((prev) => [...nuevosSobrantesItems, ...prev]);

    const nuevoComprobante = {
      folio: folioDev,
      fechaHora: fechaHoraStr,
      proyectoOrigen: proyOrigenDevolucion,
      deptoEmisor: deptoEmisorDevolucion,
      responsableEntrega: responsableEntregaDevolucion,
      almacenistaRecibe: `${usuarioActivo?.nombre || 'Juan Pérez'} (#${usuarioActivo?.nomina || '1088'} - Almacén)`,
      totalPartidas: partidasValidadasDevolucion.length,
      partidas: partidasValidadasDevolucion,
    };

    setHistorialDevoluciones((prev) => [nuevoComprobante, ...prev]);
    setComprobanteActivo(nuevoComprobante);
    setPartidasValidadasDevolucion([]);
    setTextoMasivoDevolucion('');
    setModalReingresoProyectoVisible(false);
    setModalComprobanteVisible(true);

    Alert.alert(
      '📦 ¡Material Ingresado a Stock!',
      `Se agregaron las partidas al catálogo y se generó el Comprobante Oficial ${folioDev}.`
    );
  };

  const copiarComprobanteDevolucion = () => {
    if (!comprobanteActivo) return;
    const txt =
      `==========================================\n` +
      `COMPROBANTE OFICIAL DE RETORNO DE MATERIAL\n` +
      `PCM NEXO • ALMACÉN GENERAL DE PLANTA\n` +
      `==========================================\n` +
      `Folio: ${comprobanteActivo.folio}\n` +
      `Fecha y Hora: ${comprobanteActivo.fechaHora}\n` +
      `Proyecto de Origen: ${comprobanteActivo.proyectoOrigen}\n` +
      `Departamento Emisor: ${comprobanteActivo.deptoEmisor}\n` +
      `Entregó: ${comprobanteActivo.responsableEntrega}\n` +
      `Recibió en Almacén: ${comprobanteActivo.almacenistaRecibe}\n` +
      `Total de Partidas: ${comprobanteActivo.totalPartidas}\n\n` +
      `PARTIDAS RECIBIDAS EN STOCK:\n` +
      comprobanteActivo.partidas
        .map((p, i) => `${i + 1}. [${p.codigo}] ${p.descripcion} • ${p.cantidad} ${p.unidad} (${p.estado})`)
        .join('\n') +
      `\n==========================================\n` +
      `Estado: INGRESADO CONFORME A INVENTARIO\n` +
      `Plataforma PCM NEXO • Monterrey / Guadalupe`;

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(txt);
      Alert.alert('📋 Copiado al Portapapeles', 'El comprobante oficial se copió correctamente para compartir.');
    } else {
      Alert.alert('Comprobante Generado', txt);
    }
  };
  const copiarReporteEvaluaciones = () => {
    if (evaluacionesUAT.length === 0) {
      Alert.alert('Sin evaluaciones', 'Aún no se han registrado evaluaciones en el muro.');
      return;
    }
    const textoResumen = evaluacionesUAT.map((ev, i) => (
      `#${i + 1} [${ev.dictamen}] ${ev.evaluador} (${ev.nomina} - ${ev.rol})\n` +
      `Fecha: ${ev.fechaHora} | Módulo: ${ev.moduloEvaluado}\n` +
      `Calificación: ${ev.promedio}/5.0 (Vel: ${ev.estrellasVelocidad}⭐, Nav: ${ev.estrellasNavegacion}⭐, Utilidad: ${ev.estrellasUtilidad}⭐)\n` +
      (ev.fallas ? `Fallas: ${ev.fallas}\n` : '') +
      (ev.mejoras ? `Mejoras: ${ev.mejoras}\n` : '') +
      (ev.comentarios ? `Comentarios: ${ev.comentarios}\n` : '')
    )).join('\n----------------------------------------\n');

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textoResumen);
        Alert.alert('📋 Copiado al Portapapeles', `Se copiaron ${evaluacionesUAT.length} evaluaciones. Puedes pegarlas en WhatsApp, correo o Excel.`);
      } else {
        Alert.alert('Reporte Consolidado UAT', `Se han consolidado ${evaluacionesUAT.length} evaluaciones registradas en el muro.`);
      }
    } catch (err) {
      Alert.alert('Reporte Consolidado UAT', `Se han consolidado ${evaluacionesUAT.length} evaluaciones registradas en el muro.`);
    }
  };

  const registrarEvaluacionUAT = async () => {
    if (evalDictamen === 'REQUIERE_AJUSTES' && !evalFallas.trim()) {
      Alert.alert(
        'Falla requerida',
        'Al indicar que la aplicación requiere ajustes, por favor detalla la falla o problema detectado en el campo correspondiente.'
      );
      return;
    }

    const prom = Number(((evalEstrellasVelocidad + evalEstrellasNavegacion + evalEstrellasUtilidad) / 3).toFixed(1));
    const nueva = {
      id: `EVAL-2026-${String(evaluacionesUAT.length + 1).padStart(3, '0')}`,
      evaluador: usuarioActivo?.nombre || 'Colaborador de Planta',
      nomina: usuarioActivo?.nomina || 'S/N',
      rol: usuarioActivo?.rolCorto || usuarioActivo?.rol || 'Evaluador',
      fechaHora: new Date().toLocaleDateString('es-MX') + ' ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      estrellasVelocidad: evalEstrellasVelocidad,
      estrellasNavegacion: evalEstrellasNavegacion,
      estrellasUtilidad: evalEstrellasUtilidad,
      promedio: prom,
      moduloEvaluado: evalModulo,
      dictamen: evalDictamen,
      fallas: evalFallas.trim(),
      mejoras: evalMejoras.trim(),
      comentarios: evalComentarios.trim(),
    };

    // Actualización local inmediata
    setEvaluacionesUAT([nueva, ...evaluacionesUAT]);
    setEvalFallas('');
    setEvalMejoras('');
    setEvalComentarios('');
    setEvalDictamen('ACEPTADA_SIN_CAMBIOS');
    setEvalEstrellasVelocidad(5);
    setEvalEstrellasNavegacion(5);
    setEvalEstrellasUtilidad(5);

    setVistaActual('DASHBOARD_EVALUACIONES');
    Alert.alert(
      '✅ ¡Evaluación Registrada!',
      'Tu evaluación se ha guardado y se está sincronizando con la nube de Google Sheets para que todos los teléfonos la vean en vivo.'
    );

    // Envío en segundo plano al backend en Google Apps Script
    setEnviandoEvaluacionUAT(true);
    try {
      await fetch(URL_APPS_SCRIPT_UAT, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          accion: 'REGISTRAR_EVALUACION',
          evaluacion: nueva,
        }),
      });
      cargarEvaluacionesNube(false);
    } catch (err) {
      console.log('Error enviando a Apps Script:', err);
    } finally {
      setEnviandoEvaluacionUAT(false);
    }
  };

  // Cálculo automático de tiempo entre hora inicial y final
  const calcularDiferenciaTiempos = (inicioStr, terminoStr) => {
    if (!inicioStr || !terminoStr) return null;
    try {
      const extraerMinutos = (str) => {
        const m = str.match(/(\d{1,2}):(\d{2})/);
        if (m) {
          return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
        }
        return null;
      };
      const tInicio = extraerMinutos(inicioStr);
      const tTermino = extraerMinutos(terminoStr);
      if (tInicio !== null && tTermino !== null) {
        let diff = tTermino - tInicio;
        if (diff < 0) {
          diff += 24 * 60; // cruce de medianoche
        }
        const horas = Math.floor(diff / 60);
        const minutos = diff % 60;
        let label = '';
        if (horas > 0) {
          label = `${horas} h ${minutos > 0 ? `${minutos} min` : ''} (${diff} min totales)`;
        } else {
          label = `${minutos} min`;
        }
        return { minutosTotales: diff, label };
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  // Registros de Producción Terminada
  const [registrosProduccion, setRegistrosProduccion] = useState([
    {
      id: 'PROD-PM1-001',
      maquina: 'PM1',
      lote: 'LOTE-PM1-2026-114',
      tipoPapel: 'Kraft Liner 125g',
      toneladas: '24.50',
      metros: '14,200',
      turno: 'Turno 1 (07:00 - 15:00)',
      operador: 'Ing. Fernando Ruiz',
      fechaHora: '26/11/2026 09:30',
      observaciones: 'Gramaje 125 g/m², humedad 7.2%, calidad conforme.',
    },
    {
      id: 'PROD-PM2-001',
      maquina: 'PM2',
      lote: 'LOTE-PM2-2026-088',
      tipoPapel: 'Papel Onda Medium 110g',
      toneladas: '18.20',
      metros: '11,800',
      turno: 'Turno 1 (07:00 - 15:00)',
      operador: 'Ing. Fernando Ruiz',
      fechaHora: '26/11/2026 09:45',
      observaciones: 'Cumple prueba de compresión concora y mullen.',
    },
    {
      id: 'PROD-PM3-001',
      maquina: 'PM3',
      lote: 'LOTE-PM3-2026-042',
      tipoPapel: 'Cartoncillo Reciclado 180g',
      toneladas: '31.00',
      metros: '16,500',
      turno: 'Turno 1 (07:00 - 15:00)',
      operador: 'Roberto Mendoza',
      fechaHora: '26/11/2026 10:00',
      observaciones: 'Bobina terminada sin empalmes en embobinadora.',
    },
  ]);

  // Registros de Paros de Máquina
  const [registrosParos, setRegistrosParos] = useState([
    {
      id: 'PARO-PM1-001',
      maquina: 'PM1',
      inicio: '26/11/2026 07:15',
      termino: '26/11/2026 08:45',
      duracionMinutos: 90,
      duracionTexto: '1 h 30 min (90 min totales)',
      motivo: 'Rotura de tela formadora en mesa plana y cambio de regleta desgotadora.',
      causa: 'Mecánica',
      reporto: 'Carlos Mendoza (Nómina 1024)',
      turno: 'Turno 1',
    },
    {
      id: 'PARO-PM2-001',
      maquina: 'PM2',
      inicio: '26/11/2026 06:30',
      termino: '26/11/2026 07:10',
      duracionMinutos: 40,
      duracionTexto: '40 min',
      motivo: 'Falla en transmisor de presión de vapor en sección de secadores.',
      causa: 'Instrumentación',
      reporto: 'Carlos Mendoza (Nómina 1024)',
      turno: 'Turno 1',
    },
  ]);

  // Registros de Microparos
  const [registrosMicroparos, setRegistrosMicroparos] = useState([
    {
      id: 'MICRO-PM1-001',
      maquina: 'PM1',
      inicio: '26/11/2026 09:12',
      termino: '26/11/2026 09:19',
      duracionMinutos: 7,
      duracionTexto: '7 min',
      motivo: 'Reventón de tira de orilla en sección de prensa 2 durante enhebrado.',
      causa: 'Operación / Enhebrado',
      reporto: 'Carlos Mendoza',
      turno: 'Turno 1',
    },
    {
      id: 'MICRO-PM1-002',
      maquina: 'PM1',
      inicio: '26/11/2026 10:05',
      termino: '26/11/2026 10:11',
      duracionMinutos: 6,
      duracionTexto: '6 min',
      motivo: 'Atoramiento ligero de viruta en cuchilla de rebobinadora.',
      causa: 'Ajuste Mecánico',
      reporto: 'Roberto Mendoza',
      turno: 'Turno 1',
    },
  ]);

  // Formularios de captura de Bitácora (Inicializados en vacío con sugerencias)
  const [formProdLote, setFormProdLote] = useState('');
  const [formProdTipo, setFormProdTipo] = useState('');
  const [formProdToneladas, setFormProdToneladas] = useState('');
  const [formProdMetros, setFormProdMetros] = useState('');
  const [formProdTurno, setFormProdTurno] = useState('Turno 1 (07:00 - 15:00)');
  const [formProdNotas, setFormProdNotas] = useState('');

  const [formBitacoraParoInicio, setFormBitacoraParoInicio] = useState('');
  const [formBitacoraParoTermino, setFormBitacoraParoTermino] = useState('');
  const [formBitacoraParoMotivo, setFormBitacoraParoMotivo] = useState('');
  const [formBitacoraParoCausa, setFormBitacoraParoCausa] = useState('Mecánica');

  const [formBitacoraMicroInicio, setFormBitacoraMicroInicio] = useState('');
  const [formBitacoraMicroTermino, setFormBitacoraMicroTermino] = useState('');
  const [formBitacoraMicroMotivo, setFormBitacoraMicroMotivo] = useState('');
  const [formBitacoraMicroCausa, setFormBitacoraMicroCausa] = useState('Operación / Enhebrado');

  // Acciones de guardado de Bitácora
  const registrarProduccionTerminada = () => {
    if (!formProdLote.trim() || !formProdToneladas.trim()) {
      Alert.alert('Campos requeridos', 'Ingresa al menos el Número de Lote y las Toneladas producidas.');
      return;
    }
    const nuevo = {
      id: `PROD-${maquinaActiva}-${Date.now().toString().slice(-4)}`,
      maquina: maquinaActiva,
      lote: formProdLote.trim(),
      tipoPapel: formProdTipo.trim() || 'Papel Kraft / Liner',
      toneladas: formProdToneladas.trim(),
      metros: formProdMetros.trim() || 'N/A',
      turno: formProdTurno,
      operador: usuarioActivo?.nombre || 'Operador en Turno',
      fechaHora: new Date().toLocaleDateString('es-MX') + ' ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      observaciones: formProdNotas.trim() || 'Producción conforme en especificación.',
    };
    setRegistrosProduccion([nuevo, ...registrosProduccion]);
    setFormProdLote('');
    setFormProdTipo('');
    setFormProdToneladas('');
    setFormProdMetros('');
    setFormProdNotas('');
    Alert.alert('✅ Lote Registrado', `Se guardó el lote ${nuevo.lote} para la máquina ${maquinaActiva}.`);
  };

  const registrarBitacoraParo = () => {
    if (!formBitacoraParoInicio.trim() || !formBitacoraParoTermino.trim() || !formBitacoraParoMotivo.trim()) {
      Alert.alert('Campos requeridos', 'Debes ingresar Hora de Inicio, Hora de Término y el Motivo del paro.');
      return;
    }
    const calc = calcularDiferenciaTiempos(formBitacoraParoInicio, formBitacoraParoTermino);
    const durMin = calc ? calc.minutosTotales : 0;
    const durTxt = calc ? calc.label : 'Tiempo no calculado';

    const nuevo = {
      id: `PARO-${maquinaActiva}-${Date.now().toString().slice(-4)}`,
      maquina: maquinaActiva,
      inicio: formBitacoraParoInicio.trim(),
      termino: formBitacoraParoTermino.trim(),
      duracionMinutos: durMin,
      duracionTexto: durTxt,
      motivo: formBitacoraParoMotivo.trim(),
      causa: formBitacoraParoCausa,
      reporto: `${usuarioActivo?.nombre} (Nómina ${usuarioActivo?.nomina})`,
      turno: formProdTurno,
    };
    setRegistrosParos([nuevo, ...registrosParos]);
    setFormBitacoraParoInicio('');
    setFormBitacoraParoTermino('');
    setFormBitacoraParoMotivo('');
    Alert.alert('⏱️ Paro Registrado', `Paro guardado con duración calculada de ${durTxt}.`);
  };

  const registrarBitacoraMicroparo = () => {
    if (!formBitacoraMicroInicio.trim() || !formBitacoraMicroTermino.trim() || !formBitacoraMicroMotivo.trim()) {
      Alert.alert('Campos requeridos', 'Debes ingresar Hora de Inicio, Hora de Término y el Motivo del microparo.');
      return;
    }
    const calc = calcularDiferenciaTiempos(formBitacoraMicroInicio, formBitacoraMicroTermino);
    const durMin = calc ? calc.minutosTotales : 0;
    const durTxt = calc ? calc.label : 'Tiempo no calculado';

    const nuevo = {
      id: `MICRO-${maquinaActiva}-${Date.now().toString().slice(-4)}`,
      maquina: maquinaActiva,
      inicio: formBitacoraMicroInicio.trim(),
      termino: formBitacoraMicroTermino.trim(),
      duracionMinutos: durMin,
      duracionTexto: durTxt,
      motivo: formBitacoraMicroMotivo.trim(),
      causa: formBitacoraMicroCausa,
      reporto: `${usuarioActivo?.nombre} (Nómina ${usuarioActivo?.nomina})`,
      turno: formProdTurno,
    };
    setRegistrosMicroparos([nuevo, ...registrosMicroparos]);
    setFormBitacoraMicroInicio('');
    setFormBitacoraMicroTermino('');
    setFormBitacoraMicroMotivo('');
    Alert.alert('⚡ Microparo Registrado', `Microparo guardado con duración calculada de ${durTxt}.`);
  };

  // FORMULARIO ETAPA 1: SOLICITUD (CREACIÓN)
  const [formTag, setFormTag] = useState('');
  const [formArea, setFormArea] = useState('');
  const [formEspecialidad, setFormEspecialidad] = useState('Instrumentación');
  const [formFalla, setFormFalla] = useState('');
  const [formCondicion, setFormCondicion] = useState('');
  const [formPrioridad, setFormPrioridad] = useState('Alta');

  // ESTADOS ETAPA 3: EJECUCIÓN, ACTIVIDADES Y REPORTE
  const [actividadSeleccionadaId, setActividadSeleccionadaId] = useState(null);
  const [nuevaActividadTexto, setNuevaActividadTexto] = useState('');
  const [patronInput, setPatronInput] = useState('');
  const [errorAsFoundInput, setErrorAsFoundInput] = useState('');
  const [errorAsLeftInput, setErrorAsLeftInput] = useState('');
  const [diagnosticoMecanicoInput, setDiagnosticoMecanicoInput] = useState('');

  // ESTADOS SECCIÓN C: MATERIALES CON BUSCADOR DIFUSO (FUZZY SEARCH)
  const [busquedaMaterialQuery, setBusquedaMaterialQuery] = useState('');
  const [mostrarSugerenciasMaterial, setMostrarSugerenciasMaterial] = useState(false);
  const [matNombre, setMatNombre] = useState('');
  const [matCantidad, setMatCantidad] = useState('1 PZA');
  const [matCodigo, setMatCodigo] = useState('');

  // ESTADOS FLUJO DE SEGURIDAD (PREVIO A LOTO EN EJECUCIÓN Y HH)
  const [lotoPermisoInput, setLotoPermisoInput] = useState('');
  const [lotoUbicacionInput, setLotoUbicacionInput] = useState('');
  const [lotoAprInput, setLotoAprInput] = useState('');
  const [lotoEnergiasInput, setLotoEnergiasInput] = useState({});

  // ESTADOS ETAPA 2: VALIDACIÓN DOBLE CHECK EXCLUSIVA DEL SEGURISTA
  const [lotoDobleChecksSegurista, setLotoDobleChecksSegurista] = useState({});

  // ESTADOS ETAPA 4: CIERRE Y RELEVO DE TURNO
  const [checkRetiroLoto, setCheckRetiroLoto] = useState(false);
  const [checkLimpieza, setCheckLimpieza] = useState(false);
  const [condicionEntrega, setCondicionEntrega] = useState('TOTAL'); // 'TOTAL' | 'PENDIENTES'
  const [comentariosPendientes, setComentariosPendientes] = useState('');
  const [modalRelevoVisible, setModalRelevoVisible] = useState(false);
  const [solicitanteRelevoSeleccionado, setSolicitanteRelevoSeleccionado] = useState(null);

  // MANTENER LA ORDEN SELECCIONADA SINCRONIZADA CON LA LISTA PRINCIPAL
  const ordenActual = useMemo(() => {
    return ordenes.find((o) => o.id === ordenSeleccionada?.id) || ordenSeleccionada;
  }, [ordenes, ordenSeleccionada?.id]);

  // REGLA DE VISIBILIDAD DE PESTAÑAS POR ROL:
  // Técnico únicamente tiene visibles Tablero y Ejecución y HH (oculta Solicitud, LOTO y Cierre)
  useEffect(() => {
    if (usuarioActivo?.rol === 'TECNICO') {
      if (etapaPantalla !== 0 && etapaPantalla !== 3) {
        setEtapaPantalla(3);
      }
    }
  }, [usuarioActivo?.rol, etapaPantalla]);

  // SINCRONIZAR CAMPOS CUANDO CAMBIA LA ORDEN SELECCIONADA
  useEffect(() => {
    if (!ordenActual) return;

    // Ejecución y Reporte
    setPatronInput(ordenActual.ejecucion?.patronTrazable || '');
    setErrorAsFoundInput(ordenActual.ejecucion?.errorAsFound || '');
    setErrorAsLeftInput(ordenActual.ejecucion?.errorAsLeft || '');
    setDiagnosticoMecanicoInput(ordenActual.ejecucion?.diagnosticoMecanico || '');

    // Seguridad LOTO
    const seg = ordenActual.seguridadLOTO || {};
    setLotoPermisoInput(seg.permisoTrabajo || '');
    setLotoUbicacionInput(seg.ubicacionEncuentro || '');
    setLotoAprInput(seg.aprRiesgos || '');
    setLotoEnergiasInput(seg.energias || {});
    setLotoDobleChecksSegurista(seg.dobleCheckSegurista || {});

    // Cierre
    const cie = ordenActual.cierre || {};
    setCheckRetiroLoto(cie.checkLotoRetirado || false);
    setCheckLimpieza(cie.checkLimpiezaArea || false);
    setCondicionEntrega(cie.condicionEntrega || 'TOTAL');
    setComentariosPendientes(cie.comentarioPendientes || '');
  }, [ordenActual?.id]);

  // CRONÓMETRO INDIVIDUAL POR CADA OT (INCREMENTO SEGUNDO A SEGUNDO)
  useEffect(() => {
    let timer = null;
    const hayCronometroCorriendo = ordenes.some((o) => o.cronometro?.activo);
    if (hayCronometroCorriendo) {
      timer = setInterval(() => {
        setOrdenes((prevOrdenes) =>
          prevOrdenes.map((ord) => {
            if (ord.cronometro?.activo) {
              return {
                ...ord,
                cronometro: {
                  ...ord.cronometro,
                  segundosTotales: (ord.cronometro.segundosTotales || 0) + 1,
                },
              };
            }
            return ord;
          })
        );
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [ordenes]);

  // FORMATEADOR DE SEGUNDOS A HH:MM:SS
  const formatearHHMMSS = (totalSegundos) => {
    const s = totalSegundos || 0;
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const segs = s % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
  };

  const formatearDecimalHH = (totalSegundos) => {
    const s = totalSegundos || 0;
    return (s / 3600).toFixed(2);
  };

  // FECHA Y HORA OFICIAL ACTUAL
  const fechaHoraActual = () => {
    const ahora = new Date();
    const dia = String(ahora.getDate()).padStart(2, '0');
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const anio = ahora.getFullYear();
    const hrs = String(ahora.getHours()).padStart(2, '0');
    const mins = String(ahora.getMinutes()).padStart(2, '0');
    return `${dia}/${mes}/${anio} ${hrs}:${mins}`;
  };

  // 1. GESTIÓN DE ESPECIALIDADES DINÁMICAS
  const agregarEspecialidad = () => {
    const nombre = nuevaEspecialidadInput.trim();
    if (!nombre) {
      Alert.alert('Especialidad Vacía', 'Escribe el nombre de la nueva disciplina técnica.');
      return;
    }
    if (especialidades.includes(nombre)) {
      Alert.alert('Especialidad Existente', 'Esa especialidad ya se encuentra en la lista.');
      return;
    }
    setEspecialidades([...especialidades, nombre]);
    setFormEspecialidad(nombre);
    setNuevaEspecialidadInput('');
    Alert.alert('✅ Especialidad Agregada', `"${nombre}" fue añadida al catálogo en tiempo real.`);
  };

  // 2. CREACIÓN DE OT (ETAPA 1 - SOLICITUD)
  // Único rol habilitado: Personal de Programación (#1150)
  const generarNuevaOT = () => {
    if (usuarioActivo.rol !== 'PROGRAMADOR' && usuarioActivo.rol !== 'ADMIN' && usuarioActivo.rol !== 'SUPER_ADMIN') {
      Alert.alert('🔒 Privilegios Insuficientes', 'Únicamente el Personal de Programación (#1150) está autorizado para crear y autorizar solicitudes.');
      return;
    }

    if (!formTag.trim() || !formArea.trim() || !formFalla.trim()) {
      Alert.alert('Campos Incompletos', 'Completa los campos obligatorios: Tag del Activo, Área Solicitante y Falla observada.');
      return;
    }

    const nuevaId = `OT-2026-00${ordenes.length + 1}`;
    const ahoraStr = fechaHoraActual();

    const nuevaOT = {
      id: nuevaId,
      tag: formTag.trim().toUpperCase(),
      area: formArea.trim(),
      especialidad: formEspecialidad,
      falla: formFalla.trim(),
      condicionRecepcion: formCondicion.trim() || 'Activo recibido en taller para evaluación.',
      prioridad: formPrioridad,
      estadoAvance: 'APROBADA', // Aprobada directamente por Programación
      etapaActual: 3,
      solicitanteOriginal: {
        nombre: usuarioActivo.nombre,
        nomina: usuarioActivo.nomina,
        rol: usuarioActivo.rolLabel,
        fechaHora: ahoraStr,
      },
      solicitanteAsignado: {
        nombre: 'Ing. Fernando Ruiz',
        nomina: '1005',
        rol: 'Solicitante / Producción',
      },
      historialRelevos: [],
      tecnicoAsignado: {
        nombre: 'Carlos Mendoza',
        nomina: '1024',
        rol: 'Técnico Especialista',
      },
      cronometro: {
        activo: false,
        segundosTotales: 0,
      },
      seguridadLOTO: {
        permisoTrabajo: '',
        ubicacionEncuentro: '',
        aprRiesgos: '',
        energias: {},
        informadoSegurista: false,
        bloqueadoModoEdicion: false,
        seguristaValidado: false,
        dobleCheckSegurista: {},
        auditoriaSegurista: null,
      },
      ejecucion: {
        patronTrazable: formEspecialidad === 'Instrumentación' ? 'Fluke 754 HART' : '',
        errorAsFound: '',
        errorAsLeft: '',
        diagnosticoMecanico: '',
        actividades: [],
        materiales: [],
        firmaTecnico: null,
      },
      cierre: null,
    };

    setOrdenes([nuevaOT, ...ordenes]);
    setOrdenSeleccionada(nuevaOT);
    setFormTag('');
    setFormArea('');
    setFormFalla('');
    setFormCondicion('');
    setEtapaPantalla(0); // Volver al Tablero con la OT aprobada
    Alert.alert('✅ Solicitud Registrada', `La orden ${nuevaOT.id} (${nuevaOT.tag}) fue aprobada por Programación y está lista para asignar.`);
  };

  // 3. INICIAR / PAUSAR CRONÓMETRO INDIVIDUAL DE LA OT
  const alternarCronometroIndividualOT = (ordenId) => {
    // Validar si el usuario es el técnico asignado
    const ord = ordenes.find((o) => o.id === ordenId);
    if (!ord) return;

    if (usuarioActivo.rol === 'TECNICO' && ord.tecnicoAsignado && ord.tecnicoAsignado.nomina !== usuarioActivo.nomina) {
      Alert.alert('🔒 Técnico No Autorizado', `Esta OT está asignada a ${ord.tecnicoAsignado.nombre} (#${ord.tecnicoAsignado.nomina}). Solo el técnico asignado puede operar el cronómetro.`);
      return;
    }

    setOrdenes((prev) =>
      prev.map((o) => {
        if (o.id === ordenId) {
          const yaActivo = o.cronometro?.activo;
          const nuevoActivo = !yaActivo;
          let nuevoEstado = o.estadoAvance;
          if (nuevoActivo && (o.estadoAvance === 'APROBADA' || o.estadoAvance === 'ASEGURADA')) {
            nuevoEstado = 'ATENDIDA';
          }
          const tecnicoFijado = o.tecnicoAsignado || {
            nombre: usuarioActivo.nombre,
            nomina: usuarioActivo.nomina,
            rol: usuarioActivo.rolLabel,
          };
          return {
            ...o,
            estadoAvance: nuevoEstado,
            tecnicoAsignado: tecnicoFijado,
            cronometro: {
              activo: nuevoActivo,
              segundosTotales: o.cronometro?.segundosTotales || 0,
            },
          };
        }
        return o;
      })
    );
  };

  // 4. FLUJO DE SEGURIDAD PREVIO A LOTO (EN EJECUCIÓN Y HH)
  const alternarEnergiaTecnico = (idEnergia, opcion) => {
    if (ordenActual?.seguridadLOTO?.bloqueadoModoEdicion) {
      Alert.alert('🔒 Bloqueado', 'Los campos de seguridad están en solo lectura mientras el Segurista valida en sitio.');
      return;
    }
    setLotoEnergiasInput((prev) => ({
      ...prev,
      [idEnergia]: opcion,
    }));
  };

  // BOTÓN "INFORMAR AL SEGURISTA" Y BLOQUEO DE EDICIÓN
  const informarAlSegurista = () => {
    if (!lotoPermisoInput.trim()) {
      Alert.alert('Permiso Requerido', 'Ingresa el Número de Permiso de Trabajo (ej. PT-2026-0842).');
      return;
    }
    if (!lotoUbicacionInput.trim()) {
      Alert.alert('Ubicación Requerida', 'Ingresa la ubicación del punto de encuentro con el Segurista.');
      return;
    }
    if (!lotoAprInput.trim()) {
      Alert.alert('APR Obligatorio', 'Debes describir el Análisis Previo de Riesgos y EPP requerido.');
      return;
    }

    // Verificar que las 7 energías tengan selección
    const energiasFaltantes = LISTA_7_ENERGIAS.filter((e) => !lotoEnergiasInput[e.id]);
    if (energiasFaltantes.length > 0) {
      Alert.alert(
        'Matriz de Energías Incompleta',
        `Debes marcar explícitamente "Bloquear" o "No Aplica" en las 7 energías. Faltan: ${energiasFaltantes.map((ef) => ef.nombre).join(', ')}.`
      );
      return;
    }

    const ahoraStr = fechaHoraActual();

    // Actualizar la orden y bloquear modo edición
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            estadoAvance: 'ATENDIDA',
            seguridadLOTO: {
              ...ord.seguridadLOTO,
              permisoTrabajo: lotoPermisoInput.trim(),
              ubicacionEncuentro: lotoUbicacionInput.trim(),
              aprRiesgos: lotoAprInput.trim(),
              energias: lotoEnergiasInput,
              informadoSegurista: true,
              bloqueadoModoEdicion: true, // Bloqueo estricto para el técnico
              fechaHoraInformado: ahoraStr,
            },
          };
        }
        return ord;
      })
    );

    Alert.alert(
      '📢 Segurista Notificado',
      `Se envió la alerta a Laura Gómez (#1012). Los campos han pasado a modo solo lectura mientras se realiza la validación física en ${lotoUbicacionInput.trim()}.`
    );
  };

  // 5. VALIDACIÓN EXCLUSIVA DEL SEGURISTA EN PESTAÑA LOTO (DOBLE CHECK)
  const alternarDobleCheckSegurista = (idEnergia) => {
    if (usuarioActivo.rol !== 'SEGURISTA' && usuarioActivo.rol !== 'ADMIN' && usuarioActivo.rol !== 'SUPER_ADMIN') {
      Alert.alert('🔒 Solo Segurista', 'Únicamente el Segurista / EHS (#1012) está autorizado para validar los doble checks de desenergización.');
      return;
    }
    setLotoDobleChecksSegurista((prev) => ({
      ...prev,
      [idEnergia]: !prev[idEnergia],
    }));
  };

  const autorizarLotoSegurista = () => {
    if (usuarioActivo.rol !== 'SEGURISTA' && usuarioActivo.rol !== 'ADMIN' && usuarioActivo.rol !== 'SUPER_ADMIN') {
      Alert.alert('🔒 Privilegios Insuficientes', 'Solo el Segurista / EHS (#1012) puede autorizar y certificar el bloqueo LOTO.');
      return;
    }

    // Verificar que todas las energías marcadas tengan su doble check
    const energiasSinValidar = LISTA_7_ENERGIAS.filter((e) => !lotoDobleChecksSegurista[e.id]);
    if (energiasSinValidar.length > 0) {
      Alert.alert(
        'Doble Check Incompleto',
        'El Segurista debe confirmar la verificación física en sitio (doble check) en todas las energías antes de liberar el equipo.'
      );
      return;
    }

    const ahoraStr = fechaHoraActual();

    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            estadoAvance: 'ASEGURADA', // Pasa a Asegurada
            seguridadLOTO: {
              ...ord.seguridadLOTO,
              seguristaValidado: true,
              dobleCheckSegurista: lotoDobleChecksSegurista,
              auditoriaSegurista: {
                nombre: usuarioActivo.nombre,
                nomina: usuarioActivo.nomina,
                rol: usuarioActivo.rolLabel,
                fechaHora: ahoraStr,
              },
            },
          };
        }
        return ord;
      })
    );

    Alert.alert(
      '🔒 Equipo Asegurado',
      `El protocolo LOTO fue validado por ${usuarioActivo.nombre}. La orden pasa a estado ASEGURADA para trabajar con seguridad.`
    );
  };

  const solicitarCorreccionSegurista = () => {
    // Desbloquear campos al técnico para corregir
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            seguridadLOTO: {
              ...ord.seguridadLOTO,
              informadoSegurista: false,
              bloqueadoModoEdicion: false, // Desbloqueado
            },
          };
        }
        return ord;
      })
    );
    Alert.alert('⚠️ Corrección Solicitada', 'Se desbloquearon los campos de seguridad al técnico en Ejecución y HH para realizar ajustes.');
  };

  // 6. GESTIÓN DE MATERIALES CON BUSCADOR DIFUSO (FUZZY SEARCH)
  const materialesSugeridos = useMemo(() => {
    if (!busquedaMaterialQuery.trim()) return [];
    return CATALOGO_MATERIALES_PLANTA.filter(
      (m) =>
        busquedaDifusaMaterial(busquedaMaterialQuery, m.nombre) ||
        busquedaDifusaMaterial(busquedaMaterialQuery, m.id) ||
        busquedaDifusaMaterial(busquedaMaterialQuery, m.categoria)
    ).slice(0, 5);
  }, [busquedaMaterialQuery]);

  const seleccionarSugerenciaMaterial = (mat) => {
    setMatNombre(mat.nombre);
    setMatCodigo(mat.id);
    setMatCantidad(`1 ${mat.unidad}`);
    setBusquedaMaterialQuery(mat.nombre);
    setMostrarSugerenciasMaterial(false);
  };

  const agregarRefaccion = () => {
    if (!matNombre.trim()) {
      Alert.alert('Material Requerido', 'Busca o escribe el nombre del material.');
      return;
    }
    const nuevoMat = {
      id: matCodigo.trim() || `MAT-${Date.now().toString().slice(-4)}`,
      nombre: matNombre.trim(),
      cantidad: matCantidad.trim() || '1 PZA',
      codigo: matCodigo.trim() || 'S/C',
    };

    // 1. Agregar material a la OT activa
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          const mats = ord.ejecucion?.materiales || [];
          return {
            ...ord,
            ejecucion: {
              ...ord.ejecucion,
              materiales: [...mats, nuevoMat],
            },
          };
        }
        return ord;
      })
    );

    // 2. INTEGRACIÓN DIRECTA ENTRE MÓDULOS:
    // Descontar automáticamente 1 unidad del inventario en Almacén Alterno (Sobrantes)
    setSobrantes((prevSobrantes) =>
      prevSobrantes.map((item) => {
        if (
          item.id === nuevoMat.id ||
          item.codigo === nuevoMat.codigo ||
          item.nombre.toLowerCase().includes(nuevoMat.nombre.toLowerCase()) ||
          nuevoMat.nombre.toLowerCase().includes(item.nombre.toLowerCase())
        ) {
          const nuevoStock = Math.max(0, item.stock - 1);
          return { ...item, stock: nuevoStock };
        }
        return item;
      })
    );

    setMatNombre('');
    setMatCodigo('');
    setMatCantidad('1 PZA');
    setBusquedaMaterialQuery('');
    setMostrarSugerenciasMaterial(false);
    Alert.alert(
      '📦 Refacción Agregada & Stock Actualizado',
      `${nuevoMat.nombre} (${nuevoMat.cantidad}) asignado a la ${ordenActual.id}.\n\nSe sincronizó y descontó del Almacén de Planta en tiempo real.`
    );
  };

  const eliminarRefaccion = (idMat, nombreMat = '') => {
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            ejecucion: {
              ...ord.ejecucion,
              materiales: ord.ejecucion.materiales.filter((m) => m.id !== idMat),
            },
          };
        }
        return ord;
      })
    );
    // Devolver al stock del Almacén Alterno
    setSobrantes((prevSobrantes) =>
      prevSobrantes.map((item) => {
        if (item.id === idMat || (nombreMat && item.nombre.toLowerCase().includes(nombreMat.toLowerCase()))) {
          return { ...item, stock: item.stock + 1 };
        }
        return item;
      })
    );
  };

  // 7. CIERRE TÉCNICO (CONCLUIR TRABAJOS Y CAPTURAR FIRMA TÉCNICA)
  const concluirTrabajosYPasarACierre = () => {
    const ahoraStr = fechaHoraActual();
    const tecNombre = usuarioActivo.nombre;
    const tecNomina = usuarioActivo.nomina;

    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            cronometro: {
              ...ord.cronometro,
              activo: false, // Detener cronómetro
            },
            ejecucion: {
              ...ord.ejecucion,
              patronTrazable: patronInput,
              errorAsFound: errorAsFoundInput,
              errorAsLeft: errorAsLeftInput,
              diagnosticoMecanico: diagnosticoMecanicoInput,
              firmaTecnico: {
                nombre: tecNombre,
                nomina: tecNomina,
                fechaHora: ahoraStr,
              },
            },
          };
        }
        return ord;
      })
    );

    Alert.alert(
      '✅ Firma Técnica Capturada',
      `Firma de entrega técnica registrada por ${tecNombre} (#${tecNomina}). Se habilitó la verificación de Cierre para el Solicitante.`
    );
    if (usuarioActivo.rol !== 'TECNICO') {
      setEtapaPantalla(4);
    } else {
      setEtapaPantalla(0); // El técnico regresa al Tablero porque Cierre está restringido
    }
  };

  // 8. LÓGICA DE RELEVO DE TURNO DEL SOLICITANTE (ETAPA 4 - CIERRE)
  const ejecutarRelevoTurno = () => {
    if (!solicitanteRelevoSeleccionado) {
      Alert.alert('Selecciona un Relevo', 'Elige al solicitante entrante de la lista de personal activo.');
      return;
    }

    const ahoraStr = fechaHoraActual();
    const anterior = ordenActual.solicitanteAsignado?.nombre || 'Fernando Ruiz';
    const nuevo = solicitanteRelevoSeleccionado;

    const entradaHistorial = {
      de: anterior,
      a: `${nuevo.nombre} (#${nuevo.nomina})`,
      fechaHora: ahoraStr,
      motivo: 'Relevo de Turno / Salida de Jornada',
    };

    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            solicitanteAsignado: {
              nombre: nuevo.nombre,
              nomina: nuevo.nomina,
              rol: nuevo.rolLabel,
            },
            historialRelevos: [...(ord.historialRelevos || []), entradaHistorial],
          };
        }
        return ord;
      })
    );

    setModalRelevoVisible(false);
    Alert.alert(
      '🔄 Relevo de Turno Aplicado',
      `Los permisos de firma y cierre de esta OT fueron transferidos a ${nuevo.nombre} (#${nuevo.nomina}).`
    );
  };

  // 9. FIRMA Y CIERRE FINAL DE LA OT (ETAPA 4)
  const firmarYCerrarOT = () => {
    // Validar si el usuario activo es el solicitante asignado
    const solicitantePermitido = ordenActual.solicitanteAsignado?.nomina;
    const esSolicitanteAutorizado =
      usuarioActivo.nomina === solicitantePermitido ||
      usuarioActivo.rol === 'ADMIN' ||
      usuarioActivo.rol === 'SUPER_ADMIN';

    if (!esSolicitanteAutorizado) {
      Alert.alert(
        '🔒 Privilegios de Cierre Insuficientes',
        `Solo el Solicitante titular asignado (${ordenActual.solicitanteAsignado?.nombre} #${solicitantePermitido}) puede firmar el cierre conforme.`
      );
      return;
    }

    if (!checkRetiroLoto || !checkLimpieza) {
      Alert.alert('Checklist Incompleto', 'Debes confirmar obligatoriamente el retiro físico de candado/tarjeta LOTO y el orden/limpieza.');
      return;
    }

    if (condicionEntrega === 'PENDIENTES' && !comentariosPendientes.trim()) {
      Alert.alert(
        'Justificación Obligatoria',
        'Al entregar "Operativo con Pendientes", es OBLIGATORIO detallar los motivos (ej. Falta de refacción X, pendiente de llegada de almacén).'
      );
      return;
    }

    const ahoraStr = fechaHoraActual();
    const nuevoCierre = {
      condicionEntrega,
      comentarioPendientes: condicionEntrega === 'PENDIENTES' ? comentariosPendientes.trim() : 'Entrega total conforme al 100%.',
      checkLotoRetirado: true,
      checkLimpiezaArea: true,
      recibeNombre: usuarioActivo.nombre,
      recibeNomina: usuarioActivo.nomina,
      fechaHora: ahoraStr,
    };

    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id === ordenActual.id) {
          return {
            ...ord,
            estadoAvance: 'RECIBIDA_CONFORME', // Verde oscuro / Esmeralda
            etapaActual: 4,
            cierre: nuevoCierre,
          };
        }
        return ord;
      })
    );

    Alert.alert(
      '✅ OT Recibida de Conformidad',
      `La orden ${ordenActual.id} (${ordenActual.tag}) fue cerrada formalmente con estatus RECIBIDA DE CONFORMIDAD.`
    );
    setEtapaPantalla(0); // Volver al Tablero
  };

  // CÁLCULO DE KPIS DEL TABLERO
  const kpisTablero = useMemo(() => {
    const total = ordenes.length;
    const enProceso = ordenes.filter((o) => o.estadoAvance !== 'RECIBIDA_CONFORME').length;
    const conformes = ordenes.filter((o) => o.estadoAvance === 'RECIBIDA_CONFORME').length;
    return { total, enProceso, conformes };
  }, [ordenes]);

  // FILTRADO DINÁMICO DE ÓRDENES POR ESPECIALIDAD
  const ordenesFiltradasTablero = useMemo(() => {
    if (filtroEspecialidadTablero === 'TODAS') return ordenes;
    return ordenes.filter((o) => o.especialidad === filtroEspecialidadTablero);
  }, [ordenes, filtroEspecialidadTablero]);

  // RECUADRO DE AUDITORÍA FORMAL EN CADA ETAPA
  const RecuadroAuditoria = ({ responsable, nomina, rol, fechaHora, titulo = 'AUDITORÍA Y TRAZABILIDAD OFICIAL' }) => (
    <View style={styles.cajaAuditoria}>
      <View style={styles.cajaAuditoriaHeader}>
        <Ionicons name="shield-checkmark" size={14} color="#06D6A0" />
        <Text style={styles.cajaAuditoriaTitulo}>{titulo}</Text>
      </View>
      <View style={styles.cajaAuditoriaCuerpo}>
        <Text style={styles.cajaAuditoriaTexto}>
          👤 Responsable: <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>{responsable || 'Sin registro'}</Text>
        </Text>
        <Text style={styles.cajaAuditoriaTexto}>
          🆔 Nómina: <Text style={{ color: '#00A8E8', fontWeight: 'bold' }}>#{nomina || 'S/N'}</Text> • Rol: {rol || 'N/A'}
        </Text>
        {fechaHora && (
          <Text style={styles.cajaAuditoriaFecha}>
            🕒 Registro Formal: {fechaHora}
          </Text>
        )}
      </View>
    </View>
  );
// ESTADOS DE ALMACÉN GENERAL MULTI-PLANTA (MÓDULO 2)
  // --------------------------------------------------------------------------
  const [plantaSeleccionada, setPlantaSeleccionada] = useState(PLANTAS_PCM[0]);
  const [divisionSeleccionada, setDivisionSeleccionada] = useState(null);

  // --------------------------------------------------------------------------
  // ESTADOS DE TELEMETRÍA ALLEN-BRADLEY & MONITOREO (PLANTA GUADALUPE)
  // --------------------------------------------------------------------------
  const [activosGuadalupe, setActivosGuadalupe] = useState(ACTIVOS_GUADALUPE_INICIALES);
  const [registrosParoGuadalupe, setRegistrosParoGuadalupe] = useState(REGISTROS_PARO_GPE_INICIALES);
  const [modalJustificarParoVisible, setModalJustificarParoVisible] = useState(false);
  const [modalBitacoraParosVisible, setModalBitacoraParosVisible] = useState(false);
  const [activoSeleccionadoParo, setActivoSeleccionadoParo] = useState(null);

  // Formulario del modal de justificación de paro:
  const [formParoEstado, setFormParoEstado] = useState('MICROPARO'); // 'EN_MARCHA' | 'MICROPARO' | 'PARO_MAYOR'
  const [formParoMinutos, setFormParoMinutos] = useState('5');
  const [formParoDisciplina, setFormParoDisciplina] = useState('Instrumentación');
  const [formParoMotivo, setFormParoMotivo] = useState('');
  const [formParoAccion, setFormParoAccion] = useState('');
  const [formParoRequiereOT, setFormParoRequiereOT] = useState(false);

  // KPIs calculados dinámicamente para Planta Guadalupe:
  const statsGuadalupe = useMemo(() => {
    let minutosTotales = 0;
    let microparosTotales = 0;
    let activosParados = 0;

    activosGuadalupe.forEach((a) => {
      minutosTotales += a.minutosParoTurno || 0;
      microparosTotales += a.microparosTurno || 0;
      if (a.estado !== 'EN_MARCHA') activosParados++;
    });

    const horas = Math.floor(minutosTotales / 60);
    const mins = minutosTotales % 60;
    const tiempoMuertoStr = `${String(horas).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;

    return {
      minutosTotales,
      tiempoMuertoStr,
      microparosTotales,
      activosParados,
    };
  }, [activosGuadalupe]);

  // Apertura del modal de justificación
  const abrirJustificacionParo = (activo) => {
    setActivoSeleccionadoParo(activo);
    setFormParoEstado(activo.estado === 'EN_MARCHA' ? 'MICROPARO' : activo.estado);
    setFormParoMinutos(activo.estado === 'PARO_MAYOR' ? '30' : '5');
    setFormParoDisciplina('Instrumentación');
    setFormParoMotivo(activo.ultimoMotivo || '');
    setFormParoAccion('');
    setFormParoRequiereOT(false);
    setModalJustificarParoVisible(true);
  };

  // Guardar registro de paro y actualizar estado
  const guardarJustificacionParo = () => {
    if (!formParoMotivo.trim()) {
      Alert.alert('Motivo Obligatorio', 'Describe brevemente el motivo de la detención o microparo.');
      return;
    }

    const minutos = parseInt(formParoMinutos, 10) || 0;
    const ahora = new Date();
    const fechaHoraStr = `${ahora.getDate()}/${ahora.getMonth() + 1}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;

    const nuevoRegistro = {
      id: `REG-GPE-${Date.now().toString().slice(-4)}`,
      fechaHora: fechaHoraStr,
      activoId: activoSeleccionadoParo.id,
      activoNombre: activoSeleccionadoParo.nombre,
      tipoEvento: formParoEstado,
      duracionMinutos: minutos,
      disciplina: formParoDisciplina,
      motivo: formParoMotivo.trim(),
      accion: formParoAccion.trim() || 'Monitoreo de variable en SCADA',
      requiereOT: formParoRequiereOT,
      reportoNombre: usuarioActivo?.nombre || 'Técnico Especialista',
      reportoNomina: usuarioActivo?.nomina || '1024',
      fuentePLC: `Allen-Bradley 1756-EN2T [${activoSeleccionadoParo.tagPLC}]`,
    };

    setRegistrosParoGuadalupe((prev) => [nuevoRegistro, ...prev]);

    setActivosGuadalupe((prev) =>
      prev.map((a) => {
        if (a.id === activoSeleccionadoParo.id) {
          return {
            ...a,
            estado: formParoEstado,
            minutosParoTurno: a.minutosParoTurno + (formParoEstado !== 'EN_MARCHA' ? minutos : 0),
            microparosTurno: a.microparosTurno + (formParoEstado === 'MICROPARO' ? 1 : 0),
            ultimoMotivo: formParoMotivo.trim(),
          };
        }
        return a;
      })
    );

    setModalJustificarParoVisible(false);
    Alert.alert(
      '✅ Evento Registrado',
      `Se actualizó el estado de ${activoSeleccionadoParo.nombre} y se archivó la justificación en la bitácora de Planta Guadalupe.`
    );
  };



  // --------------------------------------------------------------------------
  // ESTADOS DE ALMACÉN ALTERNO (SOBRANTES DE PROYECTOS - MÓDULO 3)
  // --------------------------------------------------------------------------
  const [sobrantes, setSobrantes] = useState(SOBRANTES_INICIALES);
  const [busquedaSobrante, setBusquedaSobrante] = useState('');
  const [carritoSobrantes, setCarritoSobrantes] = useState([]);
  const [modalCargaSobranteVisible, setModalCargaSobranteVisible] = useState(false);
  const [nuevoSobranteDesc, setNuevoSobranteDesc] = useState('');
  const [nuevoSobranteProy, setNuevoSobranteProy] = useState('');
  const [nuevoSobranteCant, setNuevoSobranteCant] = useState('');
  const [nuevoSobranteUnidad, setNuevoSobranteUnidad] = useState('PZA');
  const [solicitudesSurtido, setSolicitudesSurtido] = useState(SOLICITUDES_SURTIDO_INICIALES);
  const [filtroSurtido, setFiltroSurtido] = useState('TODOS');
  const [modalBovedaVisible, setModalBovedaVisible] = useState(false);
  const anioActualSistema = new Date().getFullYear();
  const [bovedaAnioSeleccionado, setBovedaAnioSeleccionado] = useState(String(new Date().getFullYear())); // Año actual o seleccionado
  const listaAniosBoveda = useMemo(() => {
    const arr = [{ id: 'TODOS', label: '🌐 Todos' }];
    for (let y = anioActualSistema; y >= anioActualSistema - 10; y--) {
      arr.push({
        id: String(y),
        label: `📅 ${y}${y === anioActualSistema ? ' (Actual)' : ''}`,
      });
    }
    return arr;
  }, [anioActualSistema]);
  const [busquedaBoveda, setBusquedaBoveda] = useState(''); // 'TODOS' | 'ENTREGADOS' | 'PENDIENTES'
  const [subpantallaAlterno, setSubpantallaAlterno] = useState('CATALOGO'); // 'CATALOGO' | 'CARRITO' | 'SURTIDO'
  const [filtroOtCarrito, setFiltroOtCarrito] = useState('TODAS');
  // ESTADOS DE ENLACE RELACIONAL CASADO: ORDEN DE TRABAJO ➔ PROYECTO ➔ CUENTA DE CARGO ➔ NÓMINA
  const [otCasadaAlmacenId, setOtCasadaAlmacenId] = useState('OT-2026-001');
  const [modalPrevaleVisible, setModalPrevaleVisible] = useState(false);
  const [modalReporteValeVisible, setModalReporteValeVisible] = useState(false);
  const [valeVisualizado, setValeVisualizado] = useState(null);
  const setPestañaAlterno = setSubpantallaAlterno;
  const setSubpestañaAlterno = setSubpantallaAlterno;
  const setPestañaParo = setSubpestañaParo;

  // --------------------------------------------------------------------------
  // ESTADOS DE PRÉSTAMO Y RESGUARDO DE HERRAMIENTAS (MÓDULO 4)
  // --------------------------------------------------------------------------
  const [herramientas, setHerramientas] = useState(HERRAMIENTAS_INICIALES);
  const [busquedaHerramienta, setBusquedaHerramienta] = useState('');
  const [modalAltaHerramientaVisible, setModalAltaHerramientaVisible] = useState(false);
  const [modalDevolucionVisible, setModalDevolucionVisible] = useState(false);
  const [herramientaParaDevolver, setHerramientaParaDevolver] = useState(null);
  const [checklistDevolucion, setChecklistDevolucion] = useState({});
  const [nuevaHerrNombre, setNuevaHerrNombre] = useState('');
  const [nuevaHerrSerie, setNuevaHerrSerie] = useState('');
  const [nuevaHerrResguardante, setNuevaHerrResguardante] = useState('');
  const [nuevaHerrPiezas, setNuevaHerrPiezas] = useState('');

  // --------------------------------------------------------------------------
  // ESTADOS DE CONTROL DE PAROS DE MÁQUINA MP-1 (MÓDULO 5)
  // --------------------------------------------------------------------------
  const [actividadesParo, setActividadesParo] = useState(ACTIVIDADES_PARO_INICIALES);
  const [subpestañaParo, setSubpestañaParo] = useState('ACTIVIDADES');
  const [filtroCuadrillaParo, setFiltroCuadrillaParo] = useState('TODOS');
  const [modalAlertaParoVisible, setModalAlertaParoVisible] = useState(false);
  const [mensajeAlertaBroadcast, setMensajeAlertaBroadcast] = useState('');
  const [alertaParoActiva, setAlertaParoActiva] = useState(null);

  // --------------------------------------------------------------------------
  // ESTADOS DE ADMINISTRACIÓN & SEGURIDAD INDUSTRIAL (MÓDULO 6)
  // --------------------------------------------------------------------------
  const [usuarios, setUsuarios] = useState(USUARIOS_ROLES);
    // ESTADOS DE GESTIÓN DE SEGURIDAD & CONDICIONES INSEGURAS (EHS)
  const [condicionesInseguras, setCondicionesInseguras] = useState(CONDICIONES_INSEGURAS_INICIALES);
  const [filtroEstatusSeguridad, setFiltroEstatusSeguridad] = useState('TODAS'); // 'TODAS' | 'REPORTADA' | 'EN_ATENCION' | 'RESUELTA_EHS' | 'CERRADA_CONFORME'
  
  // Modal para levantar nuevo reporte
  const [modalNuevoReporteVisible, setModalNuevoReporteVisible] = useState(false);
  const [nuevoReporteArea, setNuevoReporteArea] = useState('Máquina MP-1 • Prensa');
  const [nuevoReportePeligro, setNuevoReportePeligro] = useState('Derrame de Químico / Aceite');
  const [nuevoReporteRiesgo, setNuevoReporteRiesgo] = useState('ALTO');
  const [nuevoReporteDesc, setNuevoReporteDesc] = useState('');

  // Modal para registrar mitigación EHS
  const [modalMitigacionEhsVisible, setModalMitigacionEhsVisible] = useState(false);
  const [condicionSeleccionadaEhs, setCondicionSeleccionadaEhs] = useState(null);
  const [textoMitigacionEhs, setTextoMitigacionEhs] = useState('');

  // Modal para visto bueno y cierre por el solicitante
  const [modalCierreSolicitanteVisible, setModalCierreSolicitanteVisible] = useState(false);
  const [condicionParaCierre, setCondicionParaCierre] = useState(null);
  const [comentarioCierreSolicitante, setComentarioCierreSolicitante] = useState('');

  // 1. Levantar reporte de condición insegura (cualquier trabajador)
  const levantarNuevaCondicionInsegura = () => {
    if (!nuevoReporteDesc.trim()) {
      Alert.alert('Descripción Requerida', 'Por favor describe con claridad la condición insegura o peligro detectado.');
      return;
    }
    const ahora = new Date();
    const fechaHora = `${String(ahora.getDate()).padStart(2, '0')}/${String(ahora.getMonth() + 1).padStart(2, '0')}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    const nuevoId = `CI-${ahora.getFullYear()}-${String(condicionesInseguras.length + 1).padStart(3, '0')}`;

    const nueva = {
      id: nuevoId,
      fechaHora: fechaHora,
      area: nuevoReporteArea,
      tipoPeligro: nuevoReportePeligro,
      nivelRiesgo: nuevoReporteRiesgo,
      descripcion: nuevoReporteDesc.trim(),
      solicitanteNomina: usuarioActivo?.nomina || '1024',
      solicitanteNombre: `${usuarioActivo?.nombre || 'Personal Planta'} (${usuarioActivo?.rolCorto || 'Solicitante'})`,
      estatus: 'REPORTADA',
      seguristaNomina: null,
      seguristaNombre: null,
      fechaAtencionEhs: '',
      accionMitigacionEhs: '',
      fechaResolucionEhs: '',
      conformidadSolicitante: null,
      fechaCierre: '',
      comentarioCierre: '',
    };

    setCondicionesInseguras([nueva, ...condicionesInseguras]);
    setNuevoReporteDesc('');
    setModalNuevoReporteVisible(false);
    Alert.alert(
      '🚨 Condición Insegura Levantada',
      `Se registró el folio ${nuevoId} para el área ${nuevoReporteArea}. El personal de Seguridad EHS ha sido notificado para acudir a sitio.`
    );
  };

  // 2. Tomar para atención por parte del Segurista EHS
  const tomarAtencionEhs = (idCondicion) => {
    const ahora = new Date();
    const fechaHora = `${String(ahora.getDate()).padStart(2, '0')}/${String(ahora.getMonth() + 1).padStart(2, '0')}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    setCondicionesInseguras((prev) =>
      prev.map((c) => {
        if (c.id === idCondicion) {
          return {
            ...c,
            estatus: 'EN_ATENCION',
            seguristaNomina: usuarioActivo?.nomina || '1012',
            seguristaNombre: `${usuarioActivo?.nombre || 'Jorge Salcedo'} (${usuarioActivo?.rolCorto || 'Segurista EHS'})`,
            fechaAtencionEhs: fechaHora,
          };
        }
        return c;
      })
    );
    Alert.alert(
      '🛡️ Atención EHS Iniciada',
      `Has tomado la condición ${idCondicion}. Acude al área reportada para inspección física y mitigación del peligro.`
    );
  };

  // 3. Documentar acción de mitigación EHS y enviar a visto bueno del solicitante
  const confirmarResolucionEhs = () => {
    if (!textoMitigacionEhs.trim()) {
      Alert.alert('Acción Requerida', 'Describe la medida correctiva o de mitigación aplicada por Seguridad EHS.');
      return;
    }
    if (!condicionSeleccionadaEhs) return;
    const ahora = new Date();
    const fechaHora = `${String(ahora.getDate()).padStart(2, '0')}/${String(ahora.getMonth() + 1).padStart(2, '0')}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;

    setCondicionesInseguras((prev) =>
      prev.map((c) => {
        if (c.id === condicionSeleccionadaEhs.id) {
          return {
            ...c,
            estatus: 'RESUELTA_EHS',
            seguristaNomina: usuarioActivo?.nomina || c.seguristaNomina || '1012',
            seguristaNombre: c.seguristaNombre || `${usuarioActivo?.nombre || 'Jorge Salcedo'} (Segurista EHS)`,
            fechaResolucionEhs: fechaHora,
            accionMitigacionEhs: textoMitigacionEhs.trim(),
          };
        }
        return c;
      })
    );
    setModalMitigacionEhsVisible(false);
    setTextoMitigacionEhs('');
    setCondicionSeleccionadaEhs(null);
    Alert.alert(
      '✅ Mitigación EHS Registrada',
      'La condición pasa a estado "Por Validar". El solicitante original debe inspeccionar en sitio y otorgar el visto bueno de cierre de conformidad.'
    );
  };

  // 4. Visto bueno y cierre definitivo por el solicitante en sitio
  const confirmarCierreSolicitante = () => {
    if (!condicionParaCierre) return;
    const ahora = new Date();
    const fechaHora = `${String(ahora.getDate()).padStart(2, '0')}/${String(ahora.getMonth() + 1).padStart(2, '0')}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;

    setCondicionesInseguras((prev) =>
      prev.map((c) => {
        if (c.id === condicionParaCierre.id) {
          return {
            ...c,
            estatus: 'CERRADA_CONFORME',
            conformidadSolicitante: true,
            fechaCierre: fechaHora,
            comentarioCierre: comentarioCierreSolicitante.trim() || 'Verificado en sitio: peligro mitigado satisfactoriamente.',
          };
        }
        return c;
      })
    );
    setModalCierreSolicitanteVisible(false);
    setCondicionParaCierre(null);
    setComentarioCierreSolicitante('');
    Alert.alert(
      '🎉 Condición Cerrada de Conformidad',
      'El ciclo de seguridad se ha completado con éxito. Se cuenta con la doble certificación: mitigación de Seguridad EHS y visto bueno del Solicitante en sitio.'
    );
  };

  // 5. Rechazo por el solicitante si el riesgo persiste
  const rechazarResolucionSolicitante = (condicion) => {
    Alert.alert(
      '⚠️ ¿Rechazar Solución?',
      'Si el riesgo físico aún persiste en el área de trabajo, la condición regresará inmediatamente al departamento de Seguridad EHS para una nueva intervención.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sí, Riesgo Persiste',
          style: 'destructive',
          onPress: () => {
            setCondicionesInseguras((prev) =>
              prev.map((c) => {
                if (c.id === condicion.id) {
                  return {
                    ...c,
                    estatus: 'EN_ATENCION',
                    conformidadSolicitante: false,
                    accionMitigacionEhs: c.accionMitigacionEhs + ' [RECHAZADO EN SITIO: Riesgo aún persistente]',
                  };
                }
                return c;
              })
            );
            Alert.alert('Rechazo Registrado', 'Se notificó a Seguridad EHS que la condición requiere trabajo adicional.');
          },
        },
      ]
    );
  };

const [reportesSeguridad, setReportesSeguridad] = useState([
    {
      id: 'COND-001',
      fechaHora: '23/11/2026 06:45',
      nominaAfectada: '1024',
      tipo: 'Condición Insegura de Acceso',
      descripcion: 'Intento de registro de nómina ya existente detectado. Bloqueo preventivo ejecutado.',
      estatus: 'PENDIENTE_EVALUACION',
    },
  ]);
  const [modalRegistroVisible, setModalRegistroVisible] = useState(false);
  const [nuevaNomina, setNuevaNomina] = useState('');
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoNip, setNuevoNip] = useState('');
  const [nuevoRol, setNuevoRol] = useState('TECNICO');
  const [nuevaPlanta, setNuevaPlanta] = useState('Guadalupe / Monterrey');
  const [modalPermisosVisible, setModalPermisosVisible] = useState(false);

  // --------------------------------------------------------------------------
  // HANDLERS GENERALES
  // --------------------------------------------------------------------------

  const iniciarSesion = (nominaDirecta = null, nipDirecto = null) => {
    // Si no se especifica nómina, por defecto se ingresa como Roberto Mendoza (#1150 - Planeador / Admin)
    const nom = (nominaDirecta || nominaInput || '1150').trim();
    const pass = (nipDirecto || nipInput || '').trim();

    const usuario = usuarios.find((u) => u.nomina === nom) || USUARIOS_ROLES.find((u) => u.nomina === nom) || USUARIOS_ROLES[0];

    if (pass && usuario.nip && pass !== usuario.nip && !nominaDirecta) {
      Alert.alert('NIP Incorrecto', 'Verifica tu clave de seguridad de 4 dígitos.');
      return;
    }

    setUsuarioActivo(usuario);
    setSesionIniciada(true);
    // AVANCE A LA PÁGINA DE PLANTAS TRAS INICIAR SESIÓN
    setVistaActual('ALMACEN_PLANTAS');
  };


const registrarNuevoUsuario = () => {
    const nomLimpia = nuevaNomina.trim();
    const nombLimpio = nuevoNombre.trim();
    const nipLimpio = nuevoNip.trim();

    if (!nomLimpia || !nombLimpio || !nipLimpio) {
      Alert.alert('Formulario Incompleto', 'Ingresa la nómina, el nombre completo y el NIP de 4 dígitos.');
      return;
    }

    // VALIDACIÓN CRÍTICA: VERIFICAR SI LA NÓMINA YA EXISTE
    const usuarioExistente = usuarios.find((u) => u.nomina === nomLimpia);
    if (usuarioExistente) {
      const ahora = new Date();
      const fechaHoraStr = `${ahora.getDate()}/${ahora.getMonth() + 1}/${ahora.getFullYear()} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;

      const nuevoReporte = {
        id: `COND-${Date.now().toString().slice(-4)}`,
        fechaHora: fechaHoraStr,
        nominaAfectada: nomLimpia,
        tipo: 'Condición Insegura de Acceso',
        descripcion: `Intento de reutilización o duplicidad de nómina #${nomLimpia} (ya asignada a ${usuarioExistente.nombre} - ${usuarioExistente.rol}). Registro cancelado de inmediato por protocolo de ciberseguridad industrial.`,
        estatus: 'PENDIENTE_EVALUACION',
      };

      setReportesSeguridad((prev) => [nuevoReporte, ...prev]);

      Alert.alert(
        '🚨 CONDICIÓN INSEGURA DE ACCESO DETECTADA',
        `El número de nómina #${nomLimpia} YA ESTÁ ASIGNADO a ${usuarioExistente.nombre} (${usuarioExistente.rol}).\n\nPor política de seguridad industrial de PCM, el registro ha sido bloqueado y se emitió una 'Condición Insegura de Acceso' en la Bitácora Forense para evaluación de Gerencia.`
      );
      return;
    }

    // REGISTRO EXITOSO POR PARTE DEL ADMINISTRADOR
    const nuevo = {
      id: `USER-${nomLimpia}`,
      nomina: nomLimpia,
      nombre: nombLimpio,
      nip: nipLimpio,
      rol: nuevoRol,
      rolLabel: nuevoRol === 'ADMIN' ? 'Planeador / Admin' : nuevoRol === 'SOLICITANTE' ? 'Solicitante / Producción' : nuevoRol === 'SEGURISTA' ? 'Segurista / EHS' : 'Técnico Especialista',
      rolCorto: nuevoRol,
      icono: nuevoRol === 'ADMIN' ? 'speedometer-outline' : nuevoRol === 'SOLICITANTE' ? 'business-outline' : nuevoRol === 'SEGURISTA' ? 'shield-checkmark-outline' : 'construct-outline',
      color: nuevoRol === 'ADMIN' ? '#EF476F' : nuevoRol === 'SOLICITANTE' ? '#00A8E8' : nuevoRol === 'SEGURISTA' ? '#FFD166' : '#06D6A0',
      puedeSolicitar: nuevoRol === 'ADMIN' || nuevoRol === 'SOLICITANTE' || nuevoRol === 'SUPER_ADMIN',
      puedeSeguridad: nuevoRol === 'ADMIN' || nuevoRol === 'SEGURISTA' || nuevoRol === 'SUPER_ADMIN',
      puedeEjecutar: nuevoRol === 'ADMIN' || nuevoRol === 'TECNICO' || nuevoRol === 'SUPER_ADMIN',
      puedeCerrar: nuevoRol === 'ADMIN' || nuevoRol === 'SOLICITANTE' || nuevoRol === 'SUPER_ADMIN',
      planta: nuevaPlanta,
    };

    setUsuarios((prev) => [...prev, nuevo]);
    setModalRegistroVisible(false);
    setNuevaNomina('');
    setNuevoNombre('');
    setNuevoNip('');

    Alert.alert(
      '✅ Personal Enrolado con Éxito',
      `El colaborador ${nombLimpio} (Nómina #${nomLimpia}) ha sido dado de alta oficialmente en ${nuevaPlanta} con el rol ${nuevoRol}.`
    );
  };

  // --------------------------------------------------------------------------
  // REGLA 2: ALMACÉN GENERAL MULTI-PLANTA Y DIVISIONES
  // --------------------------------------------------------------------------

const abrirDivision = (division) => {
    setDivisionSeleccionada(division);
    if (division.activa) {
      setSubpantallaAlterno('CATALOGO');
      setVistaActual('ALMACEN_OPERATIVO');
    } else {
      setVistaActual('ALMACEN_EN_DISENO');
    }
  };

  // --------------------------------------------------------------------------
  // REGLA 3: ALMACÉN ALTERNO (SOBRANTES, CARRITO & DESCUENTO AUTOMÁTICO)
  // --------------------------------------------------------------------------

const darAltaSobranteManual = () => {
    if (!nuevoSobranteDesc.trim() || !nuevoSobranteCant.trim()) {
      Alert.alert('Datos Incompletos', 'Ingresa la descripción y la cantidad del material.');
      return;
    }

    const nuevoCodigo = `SOB-2026-${String(sobrantes.length + 1).padStart(3, '0')}`;
    const nuevoItem = {
      id: nuevoCodigo,
      descripcion: nuevoSobranteDesc.trim(),
      proyectoOrigen: nuevoSobranteProy.trim() || 'Proyecto General de Planta',
      stock: parseInt(nuevoSobranteCant, 10) || 1,
      unidad: nuevoSobranteUnidad,
      estado: 'DISPONIBLE',
    };

    setSobrantes((prev) => [nuevoItem, ...prev]);
    setModalCargaSobranteVisible(false);
    setNuevoSobranteDesc('');
    setNuevoSobranteProy('');
    setNuevoSobranteCant('');

    Alert.alert('✅ Material Codificado', `Se asignó el código oficial único: ${nuevoCodigo}`);
  };

const ajustarStockSobrante = (id, delta) => {
    setSobrantes((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nuevoStock = Math.max(0, item.stock + delta);
          return { ...item, stock: nuevoStock };
        }
        return item;
      })
    );
  };

const agregarAlCarrito = (item) => {
    const otRef = ordenes.find((o) => o.id === otCasadaAlmacenId) || ordenes[0];
    const otIdActual = otRef.id;

    const yaEnCarrito = carritoSobrantes.find((c) => c.id === item.id && (c.otId || otCasadaAlmacenId) === otIdActual);
    if (yaEnCarrito) {
      if (yaEnCarrito.cantidadPedida >= item.stock) {
        Alert.alert('Stock Máximo', 'No puedes solicitar más de la existencia física disponible.');
        return;
      }
      setCarritoSobrantes((prev) =>
        prev.map((c) =>
          c.id === item.id && (c.otId || otCasadaAlmacenId) === otIdActual
            ? { ...c, cantidadPedida: c.cantidadPedida + 1 }
            : c
        )
      );
    } else {
      if (item.stock <= 0) {
        Alert.alert('Sin Stock', 'Este ítem no tiene existencias disponibles actualmente.');
        return;
      }
      const nuevoItem = {
        ...item,
        cantidadPedida: 1,
        otId: otIdActual,
        otTag: otRef.tag,
        proyecto: otRef.proyecto,
        cuentaCargo: otRef.cuentaCargo,
      };
      setCarritoSobrantes((prev) => [...prev, nuevoItem]);
    }
  };

  const modificarCantidadCarrito = (id, otIdOrDelta, maybeDelta) => {
    const delta = typeof maybeDelta === 'number' ? maybeDelta : (typeof otIdOrDelta === 'number' ? otIdOrDelta : 0);
    const otId = typeof maybeDelta === 'number' ? otIdOrDelta : null;
    setCarritoSobrantes((prev) =>
      prev
        .map((c) => {
          if (c.id === id && (!otId || (c.otId || otCasadaAlmacenId) === otId)) {
            const nuevaCant = c.cantidadPedida + delta;
            return nuevaCant > 0 ? { ...c, cantidadPedida: nuevaCant } : null;
          }
          return c;
        })
        .filter(Boolean)
    );
  };

  const eliminarItemCarrito = (id, otId) => {
    setCarritoSobrantes((prev) =>
      prev.filter((c) => !(c.id === id && (!otId || (c.otId || otCasadaAlmacenId) === otId)))
    );
  };

  const gruposOtCarrito = useMemo(() => {
    const mapa = {};
    carritoSobrantes.forEach((it) => {
      const oId = it.otId || otCasadaAlmacenId || 'OT-2026-001';
      if (!mapa[oId]) {
        const otObj = ordenes.find((o) => o.id === oId) || {
          id: oId,
          tag: it.otTag || 'Equipo',
          proyecto: it.proyecto || 'General',
          cuentaCargo: it.cuentaCargo || 'CC-General',
        };
        mapa[oId] = {
          otId: oId,
          ot: otObj,
          items: [],
          totalCosto: 0,
        };
      }
      mapa[oId].items.push(it);
      mapa[oId].totalCosto += (it.cantidadPedida * (it.costoUnitario || 0));
    });
    return Object.values(mapa);
  }, [carritoSobrantes, ordenes, otCasadaAlmacenId]);

  const otCasadaAlmacenActual = ordenes.find((o) => o.id === otCasadaAlmacenId) || ordenes[0];

  const totalCostoCarritoActual = carritoSobrantes.reduce(
    (acc, it) => acc + (it.cantidadPedida * (it.costoUnitario || 0)),
    0
  );

  // ==========================================================================
  // FUNCIONES UNIVERSALES: EXPORTACIÓN DE VALES (PDF, WHATSAPP, PORTAPAPELES)
  // ==========================================================================
  const compartirValeWhatsApp = (texto) => {
    try {
      const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
      if (typeof window !== 'undefined' && window.open) {
        window.open(url, '_blank');
      } else if (typeof Linking !== 'undefined' && Linking.openURL) {
        Linking.openURL(url).catch(() => {
          Alert.alert('WhatsApp', 'No se pudo abrir WhatsApp.');
        });
      }
    } catch (e) {
      Alert.alert('WhatsApp', 'No se pudo abrir el enlace de WhatsApp.');
    }
  };

  const imprimirOPdfVale = (textoVale, tituloDoc = 'Vale de Materiales PCM Nexo') => {
    try {
      if (typeof window !== 'undefined' && window.open) {
        const printWin = window.open('', '_blank');
        if (printWin) {
          printWin.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8"/>
              <title>${tituloDoc}</title>
              <style>
                body { font-family: monospace, Courier, sans-serif; padding: 25px; line-height: 1.45; color: #000; background: #fff; }
                pre { white-space: pre-wrap; font-size: 13px; font-weight: 500; border: 1.5px solid #222; padding: 20px; border-radius: 8px; background: #fafafa; }
                @media print {
                  body { padding: 0; }
                  pre { border: none; background: transparent; padding: 0; }
                }
              </style>
            </head>
            <body>
              <pre>${textoVale}</pre>
              <script>
                window.onload = function() {
                  window.focus();
                  window.print();
                };
              </script>
            </body>
            </html>
          `);
          printWin.document.close();
        } else if (window.print) {
          window.print();
        }
      } else {
        Alert.alert('Impresión / PDF', 'Utiliza la versión web en navegador para guardar e imprimir en PDF.');
      }
    } catch (e) {
      Alert.alert('Impresión / PDF', 'No se pudo abrir la ventana de impresión.');
    }
  };

  const copiarValePortapapeles = (texto) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(() => {
          Alert.alert('📋 Copiado Exitoso', 'El vale oficial fue copiado al portapapeles listo para pegarse en WhatsApp, correo o reporte.');
        }).catch(() => {
          Alert.alert('📋 Vale Generado', texto);
        });
      } else {
        Alert.alert('📋 Vale Generado', texto);
      }
    } catch (e) {
      Alert.alert('📋 Vale Generado', texto);
    }
  };

  
  // ==========================================================================
  // BÓVEDA HISTÓRICA & CONSULTA MULTI-AÑO (PREPARADO PARA GOOGLE SHEETS)
  // ==========================================================================
  // PENDIENTE GUARDADO: Integración bidireccional automática con Google Sheets
  // (BD_Historico_Vales) vía Google Apps Script al confirmar entregas en piso.
  const todosLosValesHistoricos = useMemo(() => {
    // Combinar vales activos de la sesión con los vales históricos archivados
    const activosMapeados = solicitudesSurtido.map((s) => {
      let anioDetectado = String(new Date().getFullYear());
      const strFecha = (s.fechaEntrega || s.fechaHora || '');
      const match = strFecha.match(/\b(20\d{2})\b/);
      if (match) anioDetectado = match[1];
      return { ...s, anio: s.anio || anioDetectado };
    });
    return [...activosMapeados, ...VALES_HISTORICOS_ARCHIVADOS];
  }, [solicitudesSurtido]);

  const valesBovedaFiltrados = useMemo(() => {
    let lista = todosLosValesHistoricos;
    if (bovedaAnioSeleccionado !== 'TODOS') {
      lista = lista.filter((v) => (v.anio || '2026') === bovedaAnioSeleccionado);
    }
    if (busquedaBoveda.trim()) {
      const q = busquedaBoveda.trim().toLowerCase();
      lista = lista.filter((v) =>
        (v.folioVale || '').toLowerCase().includes(q) ||
        (v.otId || '').toLowerCase().includes(q) ||
        (v.otTag || '').toLowerCase().includes(q) ||
        (v.proyecto || '').toLowerCase().includes(q) ||
        (v.cuentaCargo || '').toLowerCase().includes(q) ||
        (v.solicitante || '').toLowerCase().includes(q) ||
        (v.items || []).some((it) => (it.descripcion || '').toLowerCase().includes(q) || (it.id || '').toLowerCase().includes(q))
      );
    }
    return lista;
  }, [todosLosValesHistoricos, bovedaAnioSeleccionado, busquedaBoveda]);

  const totalGastoBovedaFiltrado = useMemo(() => {
    return valesBovedaFiltrados.reduce((acc, v) => acc + (v.totalCosto || 0), 0);
  }, [valesBovedaFiltrados]);

  const exportarReporteCSVBoveda = () => {
    const anioStr = bovedaAnioSeleccionado === 'TODOS' ? 'TODOS_LOS_ANIOS' : `ANIO_${bovedaAnioSeleccionado}`;
    const escapeCSV = (val) => {
      if (val === null || val === undefined) return '""';
      const s = String(val).replace(/"/g, '""');
      return `"${s}"`;
    };

    const encabezados = [
      'FOLIO VALE',
      'FECHA ENTREGA',
      'AÑO',
      'ORDEN DE TRABAJO (OT)',
      'TAG DE EQUIPO',
      'PROYECTO',
      'CUENTA DE CARGO (CeCo)',
      'SOLICITANTE',
      'NÓMINA',
      'TIPO DE ALMACÉN',
      'CANTIDAD DE PARTIDAS',
      'DESCRIPCIÓN DE PARTIDAS',
      'IMPORTE TOTAL ($ MXN)',
      'ESTATUS',
    ];

    const filasCSV = valesBovedaFiltrados.map((v) => {
      const resumenItems = (v.items || []).map((it) => `${it.cantidadPedida || it.cantidad || 1}x ${it.descripcion || ''}`).join(' | ');
      return [
        escapeCSV(v.folioVale || v.id),
        escapeCSV(v.fechaEntrega || v.fechaHora || ''),
        escapeCSV(v.anio || '2026'),
        escapeCSV(v.otId || 'OT-2026-001'),
        escapeCSV(v.otTag || 'Equipo'),
        escapeCSV(v.proyecto || 'General'),
        escapeCSV(v.cuentaCargo || 'CC-General'),
        escapeCSV(v.solicitante || 'Técnico'),
        escapeCSV(v.nomina || '1024'),
        escapeCSV(v.almacen || (v.almacenTipo === 'GENERAL' ? 'Almacén General (MRO)' : 'Almacén Especializado / Técnico')),
        escapeCSV((v.items || []).length),
        escapeCSV(resumenItems),
        escapeCSV(v.totalCosto || 0),
        escapeCSV(v.estatus === 'SURTIDO_Y_DESCONTADO' ? 'ENTREGADO' : 'PENDIENTE'),
      ].join(',');
    });

    const contenidoCSV = '\uFEFF' + [encabezados.map(escapeCSV).join(','), ...filasCSV].join('\r\n');

    let descargado = false;
    try {
      if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.createElement) {
        const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `vales_almacen_pcm_${anioStr.toLowerCase()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        descargado = true;
      }
    } catch (err) {
      descargado = false;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(contenidoCSV).catch(() => {});
    }

    Alert.alert(
      '📥 Archivo CSV Generado',
      descargado
        ? `Se descargó exitosamente el archivo CSV con ${valesBovedaFiltrados.length} registros del periodo (${bovedaAnioSeleccionado === 'TODOS' ? 'Todos los años' : bovedaAnioSeleccionado}).\n\nTotal acumulado: $${totalGastoBovedaFiltrado.toLocaleString('es-MX')} MXN.\n\nTambién fue copiado al portapapeles listo para abrirse en Excel o Google Sheets.`
        : `Se compilaron ${valesBovedaFiltrados.length} registros en formato CSV y fueron copiados al portapapeles.\n\nPégalo directamente en Excel o Google Sheets con Ctrl + V.`
    );
  };

const abrirPreValeParaOT = (otId) => {
    const itemsOT = carritoSobrantes.filter((c) => (c.otId || otCasadaAlmacenId) === otId);
    if (itemsOT.length === 0) {
      Alert.alert('Carrito Vacío', `No hay materiales en el carrito para la orden ${otId}.`);
      return;
    }
    const otRef = ordenes.find((o) => o.id === otId) || ordenes[0];
    const totalCostoOT = itemsOT.reduce(
      (acc, it) => acc + (it.cantidadPedida * (it.costoUnitario || 0)),
      0
    );

    const lineas = itemsOT.map((it, idx) =>
      `${idx + 1}. [${it.id}] ${it.descripcion}\n   • Cant: ${it.cantidadPedida} ${it.unidad} | Ubic: ${it.ubicacion || 'Almacén'}\n   • P.Unit: $${(it.costoUnitario || 0).toLocaleString('es-MX')} MXN | Subtotal: $${((it.costoUnitario || 0) * it.cantidadPedida).toLocaleString('es-MX')} MXN`
    ).join('\n');

    const folioPre = `PRE-VALE-${otRef.id}-${Date.now().toString().slice(-4)}`;
    const fechaHoraStr = `${new Date().toLocaleDateString('es-MX')} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const textoVale =
      `=======================================================\n` +
      `PCM NEXO • PRE-VALE OFICIAL DE MATERIALES (PRE-DESPACHO)\n` +
      `=======================================================\n` +
      `📄 FOLIO PRE-VALE   : ${folioPre}\n` +
      `📋 ORDEN DE TRABAJO : ${otRef.id} (${otRef.tag})\n` +
      `📁 PROYECTO         : ${otRef.proyecto}\n` +
      `🏷️ CUENTA DE CARGO  : ${otRef.cuentaCargo}\n` +
      `👤 SOLICITANTE / NÓM: #${usuarioActivo?.nomina || (otRef.tecnicoAsignado && otRef.tecnicoAsignado.nomina) || '1024'} - ${usuarioActivo?.nombre || (otRef.tecnicoAsignado && otRef.tecnicoAsignado.nombre) || 'Técnico'}\n` +
      `🏭 SEDE / PLANTA    : ${plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.'}\n` +
      `📦 TIPO DE ALMACÉN  : ${esAlmacenGeneral ? 'Almacén General (MRO & Mayor)' : 'Almacén Especializado / Técnico'}\n` +
      `📅 FECHA Y HORA     : ${fechaHoraStr}\n` +
      `📌 ESTATUS          : ⏳ PRE-VALE EN ESPERA DE REVISIÓN Y DESPACHO FÍSICO\n` +
      `-------------------------------------------------------\n` +
      `DETALLE DE PARTIDAS SOLICITADAS:\n${lineas}\n` +
      `-------------------------------------------------------\n` +
      `💰 COSTO TOTAL ESTIMADO: $${totalCostoOT.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN\n` +
      `IMPUTACIÓN CONTABLE: PREVISTA A ${otRef.cuentaCargo} (${otRef.proyecto})\n` +
      `=======================================================`;

    setValeVisualizado({
      tipo: 'PRE_VALE',
      titulo: `Pre-Vale Oficial • ${otRef.id}`,
      folio: folioPre,
      otId: otRef.id,
      otTag: otRef.tag,
      proyecto: otRef.proyecto,
      cuentaCargo: otRef.cuentaCargo,
      solicitante: `#${usuarioActivo?.nomina || (otRef.tecnicoAsignado && otRef.tecnicoAsignado.nomina) || '1024'} - ${usuarioActivo?.nombre || (otRef.tecnicoAsignado && otRef.tecnicoAsignado.nombre) || 'Técnico'}`,
      planta: plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.',
      fechaHora: fechaHoraStr,
      fechaEntrega: 'Pendiente de Surtido',
      almacenTipo: esAlmacenGeneral ? 'Almacén General (MRO & Mayor)' : 'Almacén Especializado / Técnico',
      items: itemsOT.map((it) => ({
        id: it.id,
        descripcion: it.descripcion,
        cantidad: it.cantidadPedida,
        unidad: it.unidad,
        ubicacion: it.ubicacion || 'Almacén',
        costoUnitario: it.costoUnitario || 0,
        subtotal: (it.costoUnitario || 0) * it.cantidadPedida,
      })),
      totalCosto: totalCostoOT,
      esEntregado: false,
      estatusTexto: '⏳ PRE-VALE EN ESPERA DE REVISIÓN Y DESPACHO FÍSICO',
      textoPlano: textoVale,
    });
    setModalReporteValeVisible(true);
  };

  const abrirPreValeCarrito = () => {
    if (carritoSobrantes.length === 0) {
      Alert.alert('Carrito Vacío', 'Agrega refacciones al carrito antes de previsualizar el pre-vale.');
      return;
    }
    const otTargetId = gruposOtCarrito.length > 0 ? gruposOtCarrito[0].otId : otCasadaAlmacenId;
    abrirPreValeParaOT(otTargetId);
  };

  const confirmarSurtidoOT = (otId) => {
    const itemsOT = carritoSobrantes.filter((c) => (c.otId || otCasadaAlmacenId) === otId);
    if (itemsOT.length === 0) {
      Alert.alert('Carrito Vacío', `No hay materiales en el carrito para la orden ${otId}.`);
      return;
    }

    const otRef = ordenes.find((o) => o.id === otId) || ordenes[0];
    const totalCosto = itemsOT.reduce(
      (acc, it) => acc + (it.cantidadPedida * (it.costoUnitario || 0)),
      0
    );

    const folId = `VALE-ENT-${Date.now().toString().slice(-4)}`;
    const fechaHoraStr = `${new Date().toLocaleDateString('es-MX')} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // 1. DESCUENTO AUTOMÁTICO EN EL INVENTARIO FÍSICO
    setSobrantes((prevSobrantes) =>
      prevSobrantes.map((itemStock) => {
        const itemSurtido = itemsOT.find((si) => si.id === itemStock.id);
        if (itemSurtido) {
          const stockFinal = Math.max(0, itemStock.stock - itemSurtido.cantidadPedida);
          return { ...itemStock, stock: stockFinal };
        }
        return itemStock;
      })
    );

    // 2. SUMAR COSTO DIRECTAMENTE A LA ORDEN DE TRABAJO CASADA Y AGREGAR MATERIALES A EJECUCIÓN
    const nuevosMats = itemsOT.map(
      (it) => `${it.cantidadPedida}x ${it.descripcion} ($${((it.costoUnitario || 0) * it.cantidadPedida).toLocaleString('es-MX')} MXN)`
    );
    setOrdenes((prevOrdenes) =>
      prevOrdenes.map((ot) => {
        if (ot.id === otRef.id) {
          const costoPrev = ot.costoMateriales || 0;
          return {
            ...ot,
            costoMateriales: costoPrev + totalCosto,
            ejecucion: {
              ...(ot.ejecucion || {}),
              materiales: [...((ot.ejecucion && ot.ejecucion.materiales) || []), ...nuevosMats],
            },
          };
        }
        return ot;
      })
    );

    // 3. REGISTRAR EN SOLICITUDES DE SURTIDO COMO ENTREGADO
    const nuevaSolicitud = {
      id: `SOL-SURT-${Date.now().toString().slice(-4)}`,
      folioVale: folId,
      fechaHora: fechaHoraStr,
      fechaEntrega: fechaHoraStr,
      otId: otRef.id,
      otTag: otRef.tag,
      proyecto: otRef.proyecto,
      cuentaCargo: otRef.cuentaCargo,
      solicitante: usuarioActivo ? `${usuarioActivo.nombre} (#${usuarioActivo.nomina})` : (otRef.tecnicoAsignado ? `${otRef.tecnicoAsignado.nombre} (#${otRef.tecnicoAsignado.nomina})` : 'Técnico de Planta'),
      nomina: usuarioActivo?.nomina || (otRef.tecnicoAsignado && otRef.tecnicoAsignado.nomina) || '1024',
      almacenTipo: esAlmacenGeneral ? 'GENERAL' : 'ESPECIALIZADO',
      almacen: esAlmacenGeneral ? 'Almacén General (MRO)' : 'Almacén Especializado / Técnico',
      items: [...itemsOT],
      totalCosto: totalCosto,
      estatus: 'SURTIDO_Y_DESCONTADO',
    };

    setSolicitudesSurtido((prev) => [nuevaSolicitud, ...prev]);

    // 4. RETIRAR SOLO LOS ÍTEMS DE ESTA OT DEL CARRITO
    setCarritoSobrantes((prev) => prev.filter((c) => (c.otId || otCasadaAlmacenId) !== otId));

    // CERRAR MODAL SI ESTABA ABIERTO
    setModalReporteValeVisible(false);

    // CAMBIAR AUTOMÁTICAMENTE A LA PESTAÑA DE SURTIDO PARA VER EL VALE ENTREGADO
    setSubpantallaAlterno('SURTIDO');

    Alert.alert(
      '✅ Entrega y Surtido Exitoso',
      `Materiales despachados y descontados de stock para la orden ${otRef.id} (${otRef.tag}).\n\n💰 Se cargaron $${totalCosto.toLocaleString('es-MX')} MXN a la cuenta ${otRef.cuentaCargo} (${otRef.proyecto}).`
    );
  };

  const crearSolicitudSurtido = () => {
    if (carritoSobrantes.length === 0) {
      Alert.alert('Carrito Vacío', 'Agrega materiales antes de generar la solicitud.');
      return;
    }
    const otTargetId = gruposOtCarrito.length > 0 ? gruposOtCarrito[0].otId : otCasadaAlmacenId;
    confirmarSurtidoOT(otTargetId);
  };

  const abrirValeEntregado = (sol) => {
    const lineas = (sol.items || []).map((it, idx) =>
      `${idx + 1}. [${it.id}] ${it.descripcion}\n   • Cant: ${it.cantidadPedida || it.cantidad} ${it.unidad} | Ubic: ${it.ubicacion || 'Almacén'}\n   • P.Unit: $${(it.costoUnitario || 0).toLocaleString('es-MX')} MXN | Subtotal: $${((it.costoUnitario || 0) * (it.cantidadPedida || it.cantidad)).toLocaleString('es-MX')} MXN`
    ).join('\n');

    const esEnt = sol.estatus === 'SURTIDO_Y_DESCONTADO';
    const folioV = sol.folioVale || sol.id;

    const textoVale =
      `=======================================================\n` +
      `PCM NEXO • ${esEnt ? 'VALE OFICIAL DE ENTREGA DE MATERIALES' : 'SOLICITUD DE SURTIDO EN PROCESO'}\n` +
      `=======================================================\n` +
      `📄 FOLIO OFICIAL     : ${folioV}\n` +
      `📋 ORDEN DE TRABAJO : ${sol.otId || 'OT-2026-001'} (${sol.otTag || 'Equipo'})
` +
      `📁 PROYECTO         : ${sol.proyecto || 'General'}\n` +
      `🏷️ CUENTA DE CARGO  : ${sol.cuentaCargo || 'CC-General'}\n` +
      `👤 SOLICITANTE      : ${sol.solicitante}\n` +
      `🏭 SEDE / PLANTA    : ${plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.'}\n` +
      `📦 ALMACÉN          : ${sol.almacen || (sol.almacenTipo === 'GENERAL' ? 'Almacén General (MRO)' : 'Almacén Especializado / Técnico')}\n` +
      `📅 FECHA SOLICITUD  : ${sol.fechaHora}\n` +
      `⏱️ FECHA ENTREGA    : ${sol.fechaEntrega || sol.fechaHora}\n` +
      `📌 ESTATUS          : ${esEnt ? '✅ MATERIALES ENTREGADOS Y DESCONTADOS DE STOCK' : '⏳ PENDIENTE DE DESPACHO'}\n` +
      `-------------------------------------------------------\n` +
      `DETALLE DE PARTIDAS SURTIDAS:\n${lineas}\n` +
      `-------------------------------------------------------\n` +
      `💰 IMPORTE TOTAL LIQUIDADO: $${(sol.totalCosto || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN\n` +
      `IMPUTACIÓN CONTABLE: ${esEnt ? 'LIQUIDADO EN FIRME A LA OT Y CENTRO DE COSTOS' : 'PREVISTO A LA OT'}\n` +
      `=======================================================`;

    setValeVisualizado({
      tipo: esEnt ? 'VALE_ENTREGADO' : 'PRE_VALE',
      titulo: esEnt ? 'Vale Oficial de Entrega de Materiales' : 'Solicitud de Surtido en Proceso',
      folio: folioV,
      otId: sol.otId,
      otTag: sol.otTag,
      proyecto: sol.proyecto,
      cuentaCargo: sol.cuentaCargo,
      solicitante: sol.solicitante,
      planta: plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.',
      fechaHora: sol.fechaHora,
      fechaEntrega: sol.fechaEntrega || sol.fechaHora,
      almacenTipo: sol.almacen || (sol.almacenTipo === 'GENERAL' ? 'Almacén General (MRO)' : 'Almacén Especializado / Técnico'),
      items: (sol.items || []).map((it) => ({
        id: it.id,
        descripcion: it.descripcion,
        cantidad: it.cantidadPedida || it.cantidad,
        unidad: it.unidad,
        ubicacion: it.ubicacion || 'Almacén',
        costoUnitario: it.costoUnitario || 0,
        subtotal: (it.costoUnitario || 0) * (it.cantidadPedida || it.cantidad),
      })),
      totalCosto: sol.totalCosto || 0,
      esEntregado: esEnt,
      estatusTexto: esEnt ? '✅ MATERIALES ENTREGADOS Y DESCONTADOS DE STOCK' : '⏳ PENDIENTE DE DESPACHO FÍSICO',
      textoPlano: textoVale,
    });
    setModalReporteValeVisible(true);
  };

  const abrirReporteValeOT = (orden) => {
    const valesOT = solicitudesSurtido.filter((s) => s.otId === orden.id && s.estatus === 'SURTIDO_Y_DESCONTADO');

    let itemsReporte = [];
    if (valesOT.length > 0) {
      valesOT.forEach((v) => {
        (v.items || []).forEach((it) => {
          itemsReporte.push({
            id: it.id,
            descripcion: it.descripcion,
            cantidad: it.cantidadPedida || it.cantidad,
            unidad: it.unidad,
            ubicacion: it.ubicacion || 'Almacén',
            costoUnitario: it.costoUnitario || 0,
            subtotal: (it.costoUnitario || 0) * (it.cantidadPedida || it.cantidad),
            valeFolio: v.folioVale || v.id,
          });
        });
      });
    } else if ((orden.ejecucion?.materiales || []).length > 0) {
      itemsReporte = orden.ejecucion.materiales.map((m) => ({
        id: m.id || m.codigo || 'MAT-S/C',
        descripcion: m.nombre,
        cantidad: typeof m.cantidad === 'string' ? (parseInt(m.cantidad) || 1) : (m.cantidad || 1),
        unidad: typeof m.cantidad === 'string' && m.cantidad.includes(' ') ? m.cantidad.split(' ')[1] : 'PZA',
        ubicacion: m.ubicacion || 'Almacén',
        costoUnitario: m.costoUnitario || 0,
        subtotal: m.subtotal || (m.costoUnitario ? m.costoUnitario * (parseInt(m.cantidad) || 1) : 0),
        valeFolio: m.valeId || 'VALE-ASIG',
      }));
    }

    if (itemsReporte.length === 0) {
      Alert.alert(
        'Sin Vales Entregados',
        `La orden ${orden.id} (${orden.tag}) aún no tiene vales de refacciones entregados por almacén. Solicita materiales desde el carrito de almacén primero.`
      );
      return;
    }

    const totalCosto = orden.costoMateriales || itemsReporte.reduce((acc, it) => acc + (it.subtotal || 0), 0);
    const fechaHoraHoy = `${new Date().toLocaleDateString('es-MX')} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const lineas = itemsReporte.map((it, idx) =>
      `${idx + 1}. [${it.id}] ${it.descripcion}\n   • Cant: ${it.cantidad} ${it.unidad} | Ubic: ${it.ubicacion}\n   • P.Unit: $${(it.costoUnitario || 0).toLocaleString('es-MX')} MXN | Subtotal: $${(it.subtotal || 0).toLocaleString('es-MX')} MXN\n   • Ref Vale: ${it.valeFolio}`
    ).join('\n');

    const folioRep = `REP-OT-${orden.id}`;

    const textoVale =
      `=======================================================\n` +
      `PCM NEXO • REPORTE OFICIAL DE MATERIALES ENTREGADOS\n` +
      `=======================================================\n` +
      `📄 FOLIO REPORTE     : ${folioRep}\n` +
      `📋 ORDEN DE TRABAJO : ${orden.id} (${orden.tag})\n` +
      `📁 PROYECTO         : ${orden.proyecto}\n` +
      `🏷️ CUENTA DE CARGO  : ${orden.cuentaCargo}\n` +
      `👤 RESPONSABLE      : #${orden.tecnicoAsignado?.nomina || '1024'} - ${orden.tecnicoAsignado?.nombre || 'Técnico Especialista'}\n` +
      `🏭 PLANTA / SEDE    : ${plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.'}\n` +
      `📅 FECHA CONSULTA   : ${fechaHoraHoy}\n` +
      `📌 ESTATUS          : ✅ MATERIALES DESPACHADOS E IMPUTADOS A LA OT\n` +
      `-------------------------------------------------------\n` +
      `PARTIDAS ENTREGADAS EN ESTA OT (${itemsReporte.length}):\n${lineas}\n` +
      `-------------------------------------------------------\n` +
      `💰 COSTO TOTAL ACUMULADO: $${totalCosto.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN\n` +
      `IMPUTACIÓN CONTABLE: LIQUIDADO EN FIRME AL CENTRO DE COSTOS\n` +
      `=======================================================`;

    setValeVisualizado({
      tipo: 'REPORTE_OT',
      titulo: `Reporte de Materiales • ${orden.id}`,
      folio: folioRep,
      otId: orden.id,
      otTag: orden.tag,
      proyecto: orden.proyecto,
      cuentaCargo: orden.cuentaCargo,
      solicitante: `#${orden.tecnicoAsignado?.nomina || '1024'} - ${orden.tecnicoAsignado?.nombre || 'Técnico'}`,
      planta: plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.',
      fechaHora: fechaHoraHoy,
      fechaEntrega: new Date().toLocaleDateString('es-MX'),
      almacenTipo: 'Almacenes PCM (General & Técnico)',
      items: itemsReporte,
      totalCosto: totalCosto,
      esEntregado: true,
      estatusTexto: '✅ MATERIALES ENTREGADOS E IMPUTADOS A LA ORDEN DE TRABAJO',
      textoPlano: textoVale,
    });
    setModalReporteValeVisible(true);
  };



  const confirmarSurtidoYDescontar = (solicitudId) => {
    const solicitud = solicitudesSurtido.find((s) => s.id === solicitudId);
    if (!solicitud) return;

    // DESCUENTO AUTOMÁTICO EN EL INVENTARIO FÍSICO
    setSobrantes((prevSobrantes) =>
      prevSobrantes.map((itemStock) => {
        const itemSurtido = solicitud.items.find((si) => si.id === itemStock.id);
        if (itemSurtido) {
          const stockFinal = Math.max(0, itemStock.stock - itemSurtido.cantidadPedida);
          return { ...itemStock, stock: stockFinal };
        }
        return itemStock;
      })
    );

    const folioEnt = solicitud.folioVale || `VALE-ENT-${Date.now().toString().slice(-4)}`;
    const fechaHoraEnt = `${new Date().toLocaleDateString('es-MX')} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // SUMAR COSTO DIRECTAMENTE A LA ORDEN DE TRABAJO CASADA Y AGREGAR MATERIALES A EJECUCIÓN
    if (solicitud.otId) {
      setOrdenes((prevOrdenes) =>
        prevOrdenes.map((ot) => {
          if (ot.id === solicitud.otId) {
            const costoPrev = ot.costoMateriales || 0;
            const nuevoCosto = costoPrev + (solicitud.totalCosto || 0);
            const nuevosMats = solicitud.items.map((it) => ({
              id: it.id,
              nombre: it.descripcion,
              cantidad: `${it.cantidadPedida} ${it.unidad}`,
              codigo: it.id,
              costoUnitario: it.costoUnitario || 0,
              subtotal: (it.costoUnitario || 0) * it.cantidadPedida,
              ubicacion: it.ubicacion || 'Almacén',
              valeId: folioEnt,
            }));
            const matsPrev = (ot.ejecucion && ot.ejecucion.materiales) || [];
            return {
              ...ot,
              costoMateriales: nuevoCosto,
              ejecucion: {
                ...(ot.ejecucion || {}),
                materiales: [...matsPrev, ...nuevosMats],
              },
            };
          }
          return ot;
        })
      );
    }

    // MARCAR SOLICITUD COMO ENTREGADA
    setSolicitudesSurtido((prev) =>
      prev.map((s) => (s.id === solicitudId ? {
        ...s,
        folioVale: folioEnt,
        fechaEntrega: fechaHoraEnt,
        almacenistaEntrega: usuarioActivo ? `${usuarioActivo.nombre} (#${usuarioActivo.nomina})` : 'Almacén Central',
        estatus: 'SURTIDO_Y_DESCONTADO',
      } : s))
    );

    Alert.alert(
      '✅ Despacho Conforme',
      `Materiales entregados y descontados de stock.\n\nFolio Oficial: ${folioEnt}\nSe cargaron $${(solicitud.totalCosto || 0).toLocaleString('es-MX')} MXN a la OT ${solicitud.otId || 'OT-2026-001'} (${solicitud.cuentaCargo}) para el proyecto ${solicitud.proyecto}.`
    );
  };

  // --------------------------------------------------------------------------
  // REGLA 4: PRÉSTAMO Y RESGUARDO DE HERRAMIENTAS (VALIDACIÓN CONFORME VS INCOMPLETO)
  // --------------------------------------------------------------------------

const registrarNuevaHerramienta = () => {
    if (!nuevaHerrNombre.trim() || !nuevaHerrSerie.trim()) {
      Alert.alert('Datos Incompletos', 'Ingresa el nombre y el número de serie de la herramienta.');
      return;
    }

    const piezasArr = nuevaHerrPiezas.trim()
      ? nuevaHerrPiezas.split(',').map((p) => p.trim())
      : ['Equipo principal', 'Accesorios', 'Estuche rígido'];

    const nuevoId = `HERR-${String(herramientas.length + 1).padStart(3, '0')}`;
    const nueva = {
      id: nuevoId,
      nombre: nuevaHerrNombre.trim(),
      serie: nuevaHerrSerie.trim(),
      resguardanteActual: nuevaHerrResguardante.trim() || 'Banco Central de Taller',
      estadoPrestamo: nuevaHerrResguardante.trim() ? 'EN_PRESTAMO' : 'DISPONIBLE',
      fechaSalida: nuevaHerrResguardante.trim() ? new Date().toLocaleDateString() : null,
      piezasRequeridas: piezasArr,
      notas: 'Alta registrada en el sistema de resguardos PCM.',
    };

    setHerramientas((prev) => [nueva, ...prev]);
    setModalAltaHerramientaVisible(false);
    setNuevaHerrNombre('');
    setNuevaHerrSerie('');
    setNuevaHerrResguardante('');
    setNuevaHerrPiezas('');

    Alert.alert('🧰 Herramienta Registrada', `${nueva.nombre} agregada al catálogo público.`);
  };

const abrirDevolucionHerramienta = (herr) => {
    setHerramientaParaDevolver(herr);
    const checksIniciales = {};
    herr.piezasRequeridas.forEach((p, idx) => {
      checksIniciales[idx] = true; // Por defecto marcamos para inspección
    });
    setChecklistDevolucion(checksIniciales);
    setModalDevolucionVisible(true);
  };

const confirmarDevolucionHerramienta = (marcarComoConforme) => {
    if (!herramientaParaDevolver) return;

    if (marcarComoConforme) {
      // VERIFICACIÓN ESTRICTA: TODAS LAS PIEZAS DEBEN ESTAR MARCADAS
      const faltanPiezas = herramientaParaDevolver.piezasRequeridas.some((_, idx) => !checklistDevolucion[idx]);
      if (faltanPiezas) {
        Alert.alert(
          '⚠️ Piezas Faltantes Detectadas',
          'No puedes marcar como "Entregado / Conformidad" si faltan componentes en el checklist. Debes marcarla como "Incompleto" para seguimiento de responsabilidad.'
        );
        return;
      }

      setHerramientas((prev) =>
        prev.map((h) =>
          h.id === herramientaParaDevolver.id
            ? { ...h, estadoPrestamo: 'DISPONIBLE', resguardanteActual: 'Banco Central de Taller', fechaSalida: null }
            : h
        )
      );
      setModalDevolucionVisible(false);
      Alert.alert('✅ Devolución Conforme', 'Herramienta recibida completa y liberada al catálogo disponible.');
    } else {
      // MARCAR COMO INCOMPLETO (NO PERMITIR LIBERACIÓN)
      setHerramientas((prev) =>
        prev.map((h) =>
          h.id === herramientaParaDevolver.id
            ? { ...h, estadoPrestamo: 'INCOMPLETO', notas: `Devolución incompleta reportada el ${new Date().toLocaleDateString()}. Piezas pendientes de entregar.` }
            : h
        )
      );
      setModalDevolucionVisible(false);
      Alert.alert('⚠️ Registrado como INCOMPLETO', 'El préstamo NO fue cerrado. Se mantiene asignada la responsabilidad al técnico resguardante.');
    }
  };

  // ALIASES Y UTILIDADES DE INTEGRACIÓN PARA ALMACÉN Y HERRAMIENTAS
  const ajustarStockManual = (id, delta) => ajustarStockSobrante(id, delta);
  const agregarAlCarritoSobrante = (item) => agregarAlCarrito(item);
  const confirmarRecepcionEntrega = (solicitudId) => confirmarSurtidoYDescontar(solicitudId);
  const abrirModalDevolucion = (herr) => abrirDevolucionHerramienta(herr);
  const procesarDevolucionHerramienta = (tipo) => confirmarDevolucionHerramienta(tipo === 'CONFORME');


  // --------------------------------------------------------------------------
  // LÓGICA DE MANTENIMIENTO: CRONÓMETRO DE OT EN VIVO Y PAUSAS
  // --------------------------------------------------------------------------

const sobrantesFiltrados = useMemo(() => {
    if (!busquedaSobrante.trim()) return sobrantes;
    const q = busquedaSobrante.trim().toLowerCase();
    return sobrantes.filter(
      (s) =>
        s.descripcion.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.proyectoOrigen.toLowerCase().includes(q)
    );
  }, [sobrantes, busquedaSobrante]);

const herramientasOrdenadas = useMemo(() => {
    return [...herramientas]
      .filter((h) => {
        if (!busquedaHerramienta.trim()) return true;
        const q = busquedaHerramienta.trim().toLowerCase();
        return (
          h.nombre.toLowerCase().includes(q) ||
          h.serie.toLowerCase().includes(q) ||
          h.resguardanteActual.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const ordenPrioridad = { INCOMPLETO: 1, EN_PRESTAMO: 2, DISPONIBLE: 3 };
        return (ordenPrioridad[a.estadoPrestamo] || 4) - (ordenPrioridad[b.estadoPrestamo] || 4);
      });
  }, [herramientas, busquedaHerramienta]);

const promedioAvanceParo = useMemo(() => {
    if (actividadesParo.length === 0) return 0;
    const suma = actividadesParo.reduce((acc, a) => acc + a.avance, 0);
    return Math.round(suma / actividadesParo.length);
  }, [actividadesParo]);

  const emitirAlertaBroadcast = () => {
    if (!mensajeAlertaBroadcast.trim()) {
      Alert.alert('Mensaje Requerido', 'Escribe el aviso de seguridad o paro para la planta.');
      return;
    }
    const ahora = new Date();
    const alerta = {
      id: `ALERTA-${Date.now().toString().slice(-4)}`,
      mensaje: mensajeAlertaBroadcast.trim(),
      emisor: usuarioActivo ? `${usuarioActivo.nombre} (${usuarioActivo.rol})` : 'Control de Paros',
      hora: ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAlertaParoActiva(alerta);
    setModalAlertaParoVisible(false);
    setMensajeAlertaBroadcast('');
    Alert.alert('📢 Alerta Emitida', 'El mensaje fue transmitido en tiempo real a todos los módulos activos.');
  };

  // ==========================================================================
  // RENDER 1: PANTALLA DE ACCESO (LOGIN & ENLACE DE SEGURIDAD)
  // ==========================================================================
  // PANTALLA 0: INTRO ANIMADA (JUMBO KRAFT + BANDERAS)
  if (mostrarSplash) {
    return (
      <SplashScreenAnimado
        onFinalizar={() => {
          setMostrarSplash(false);
          setVistaActual('PIZARRON_MURAL');
        }}
        idiomaActual={idioma}
        onCambiarIdioma={(nuevoIdioma) => setIdioma(nuevoIdioma)}
      />
    );
  }

  if (vistaActual === 'LOGIN') {
    return (
      <SafeAreaView style={styles.contenedorLogin}>
        <StatusBar barStyle="light-content" backgroundColor="#0B132B" />

        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('PIZARRON_MURAL')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Pizarrón</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🔑 Control de Acceso</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('PIZARRON_MURAL')}
          >
            <Ionicons name="newspaper-outline" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Pizarrón</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollLoginUnified} keyboardShouldPersistTaps="handled">
          
          {/* =================================================================== */}
          {/* CABECERA CORPORATIVA & LOGO PCM                                      */}
          {/* =================================================================== */}
          <View style={styles.headerLoginUnified}>
            <View style={styles.badgeMarcaPcmLogin}>
              <Text style={styles.badgeMarcaPcmLoginTexto}>PCM</Text>
            </View>
            <Text style={styles.tituloPlataformaUnified}>PCM NEXO</Text>
            <Text style={styles.subtituloPlataformaUnified}>{t.marcaSub}</Text>
            <View style={styles.badgeSedeLogin}>
              <Ionicons name="location-outline" size={12} color="#00A8E8" style={{ marginRight: 4 }} />
              <Text style={styles.badgeSedeLoginTexto}>{t.sedeActiva}</Text>
            </View>
          </View>

          {/* =================================================================== */}
          {/* SELECTOR DE IDIOMA (ESPAÑOL / ENGLISH)                              */}
          {/* =================================================================== */}
          <View style={styles.cajaSelectorIdioma}>
            <Text style={styles.labelSelectorIdioma}>{t.idiomaTitulo}</Text>
            <View style={styles.filaSelectorIdiomaBtns}>
              <TouchableOpacity
                style={[styles.btnIdiomaPill, idioma === 'ES' && styles.btnIdiomaPillActivo]}
                activeOpacity={0.8}
                onPress={() => setIdioma('ES')}
              >
                <Text style={[styles.textoBtnIdiomaPill, idioma === 'ES' && styles.textoBtnIdiomaPillActivo]}>
                  🇲🇽 Español (ES)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnIdiomaPill, idioma === 'EN' && styles.btnIdiomaPillActivo]}
                activeOpacity={0.8}
                onPress={() => setIdioma('EN')}
              >
                <Text style={[styles.textoBtnIdiomaPill, idioma === 'EN' && styles.textoBtnIdiomaPillActivo]}>
                  🇺🇸 English (EN)
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* TARJETA DE CONTROL DE ACCESO (DARK MODE INDUSTRIAL)                 */}
          {/* =================================================================== */}
          <View style={styles.cardLoginUnified}>
            <View style={styles.cardLoginHeaderFila}>
              <View style={styles.iconoEscudoLogin}>
                <Ionicons name="shield-checkmark" size={20} color="#00A8E8" />
              </View>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.cardLoginTituloUnified}>{t.accesoTitulo}</Text>
                <Text style={styles.cardLoginSubUnified}>{t.accesoSub}</Text>
              </View>
            </View>

            {/* CAMPO 1: NÓMINA OFICIAL */}
            <Text style={styles.labelInputLogin}>{t.labelNomina}</Text>
            <View style={styles.inputConIconoBox}>
              <Ionicons name="person-outline" size={18} color="#00A8E8" style={{ marginLeft: 12, marginRight: 8 }} />
              <TextInput
                style={styles.inputLoginTexto}
                placeholder={t.placeholderNomina}
                placeholderTextColor="#8D99AE"
                keyboardType="numeric"
                value={nominaInput}
                onChangeText={setNominaInput}
              />
            </View>

            {/* CAMPO 2: CÓDIGO ADICIONAL DE ACCESO (NIP) */}
            <Text style={styles.labelInputLogin}>{t.labelCodigo}</Text>
            <View style={styles.inputConIconoBox}>
              <Ionicons name="lock-closed-outline" size={18} color="#00A8E8" style={{ marginLeft: 12, marginRight: 8 }} />
              <TextInput
                style={styles.inputLoginTexto}
                placeholder={t.placeholderCodigo}
                placeholderTextColor="#8D99AE"
                secureTextEntry
                keyboardType="numeric"
                value={nipInput}
                onChangeText={setNipInput}
              />
            </View>

            {/* BOTÓN PRINCIPAL: INGRESAR A PÁGINA DE PLANTAS */}
            <TouchableOpacity
              style={styles.btnIngresarLoginUnified}
              activeOpacity={0.85}
              onPress={() => iniciarSesion()}
            >
              <Ionicons name="log-in-outline" size={20} color="#0B132B" style={{ marginRight: 8 }} />
              <Text style={styles.btnIngresarLoginTextoUnified}>{t.btnIngresar}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: '#0369A1',
                borderColor: '#38BDF8',
                borderWidth: 1.5,
                borderRadius: 10,
                paddingVertical: 12,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                marginTop: 12,
                width: '100%',
              }}
              onPress={() => {
                iniciarSesion();
                setVistaActual('COMEDOR_INDUSTRIAL');
              }}
            >
              <Text style={{ fontSize: 18 }}>🍱</Text>
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 }}>
                Acceso Rápido al Comedor Industrial (ANNA Cafeterías)
              </Text>
            </TouchableOpacity>

            {/* ACCESO RÁPIDO PARA EVALUADORES (SELECCIÓN DIRECTA DE ROL) */}
            <View style={{ marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#1E293B', width: '100%' }}>
              <Text style={{ color: '#FBBF24', fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 8, textAlign: 'center' }}>
                ⚡ PERFILES DE PRUEBA RÁPIDA (MODO EVALUACIÓN):
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                {USUARIOS_ROLES.slice(0, 4).map((u) => (
                  <TouchableOpacity
                    key={u.id}
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.85)',
                      borderColor: u.color,
                      borderWidth: 1,
                      paddingHorizontal: 8,
                      paddingVertical: 6,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                    }}
                    onPress={() => {
                      setNominaInput(u.nomina);
                      setNipInput(u.nip || '1234');
                      iniciarSesion(u.nomina, u.nip);
                    }}
                  >
                    <Ionicons name={u.icono} size={12} color={u.color} />
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>
                      {u.nombre.split(' ')[0]} (#{u.nomina})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* BOTÓN PARA RE-VER LA ENTRADA ANIMADA (JUMBO KRAFT & BANDERAS) */}
            <TouchableOpacity
              style={styles.btnReverIntro}
              activeOpacity={0.8}
              onPress={() => setMostrarSplash(true)}
            >
              <Ionicons name="film-outline" size={15} color="#00A8E8" style={{ marginRight: 6 }} />
              <Text style={styles.btnReverIntroTexto}>🎬 Ver Entrada Animada (Jumbo Kraft & Banderas)</Text>
            </TouchableOpacity>

            {/* BOTÓN PARA REGRESAR AL PIZARRÓN */}
            <TouchableOpacity
              style={{ marginTop: 12, paddingVertical: 10, alignItems: 'center' }}
              activeOpacity={0.8}
              onPress={() => setVistaActual('PIZARRON_MURAL')}
            >
              <Text style={{ color: '#38BDF8', fontWeight: 'bold', fontSize: 13 }}>
                📢 Regresar al Pizarrón PCM (Sin Iniciar Sesión)
              </Text>
            </TouchableOpacity>

            </View>

          {/* =================================================================== */}
          {/* PIE INSTITUCIONAL DE SEGURIDAD                                      */}
          {/* =================================================================== */}
          <View style={styles.footerSeguridadLogin}>
            <Text style={styles.footerSeguridadLoginTexto}>
              {t.seguridadAviso}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (vistaActual === 'MENU') {
    const esAdmin = usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const esProgramador = usuarioActivo?.rol === 'PROGRAMADOR' || esAdmin;
    const esJefatura = esAdmin || esProgramador || usuarioActivo?.rol === 'SOLICITANTE';
    const esTecnico = usuarioActivo?.rol === 'TECNICO';
    const esSegurista = usuarioActivo?.rol === 'SEGURISTA';
    const esAlmacen = usuarioActivo?.rol === 'ALMACEN';
    const esPersonalTaller = esTecnico || esSegurista || esAlmacen || esJefatura;
    const esOperadorGeneral = usuarioActivo?.rol === 'OPERADOR' || (!esPersonalTaller && !esJefatura);

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('ALMACEN_PLANTAS')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>⚙️ Pág. 4: Operaciones</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* CABECERA PRINCIPAL */}
        <View style={styles.headerPrincipal}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.badgePcmMarca}>
              <Text style={styles.badgePcmTexto}>PCM</Text>
            </View>
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.headerTitulo}>PCM NEXO</Text>
              <Text style={styles.headerSub}>Planta: {usuarioActivo?.planta || 'Guadalupe / Monterrey'}</Text>
            </View>
          </View>

          {/* SELECTOR DE ROL RÁPIDO */}
          <TouchableOpacity
            style={[styles.btnPillSesionMenu, { borderColor: usuarioActivo?.color || '#00A8E8' }]}
            onPress={() => setModalCambioRolVisible(true)}
          >
            <Ionicons name={usuarioActivo?.icono || 'person-circle-outline'} size={16} color={usuarioActivo?.color || '#00A8E8'} />
            <Text style={[styles.pillSesionNombreMenu, { color: usuarioActivo?.color || '#00A8E8' }]}>
              {usuarioActivo?.nombre?.split(' ')[0]} ({usuarioActivo?.nomina})
            </Text>
            <Ionicons name="chevron-down" size={12} color="#94A3B8" />
          </TouchableOpacity>

          
        </View>

        {/* CINTILLO USUARIO CON MATRIZ DE PERMISOS */}
        <View style={styles.cintilloUsuario}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cintilloNombre}>{usuarioActivo?.nombre}</Text>
            <Text style={styles.cintilloRol}>Nómina #{usuarioActivo?.nomina} • {usuarioActivo?.rol}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TouchableOpacity
              style={styles.btnVerPermisosCintillo}
              onPress={() => setModalPermisosVisible(true)}
            >
              <Text style={styles.btnVerPermisosCintilloTexto}>📋 Permisos</Text>
            </TouchableOpacity>
            {esAdmin && reportesSeguridad.length > 0 && (
              <TouchableOpacity
                style={styles.badgeAlertasSeguridad}
                onPress={() => setVistaActual('AUDITORIA_SEGURIDAD')}
              >
                <Text style={styles.badgeAlertasTexto}>🚨 {reportesSeguridad.length} Auditoría</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.badgeAlertasSeguridad, { backgroundColor: 'rgba(239, 71, 111, 0.15)', borderColor: '#EF476F' }]}
              onPress={() => setVistaActual('SEGURIDAD_EHS')}
            >
              <Text style={[styles.badgeAlertasTexto, { color: '#EF476F' }]}>
                ⚠️ {condicionesInseguras.filter((c) => c.estatus !== 'CERRADA_CONFORME').length} Riesgos EHS
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ALERTA BROADCAST ACTIVA SI EXISTE */}
        {alertaParoActiva && (
          <View style={styles.bannerAlertaBroadcast}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerAlertaTitulo}>🚨 ALERTA GENERAL DE PLANTA ({alertaParoActiva.hora}):</Text>
              <Text style={styles.bannerAlertaMensaje}>{alertaParoActiva.mensaje}</Text>
              <Text style={styles.bannerAlertaEmisor}>Emitido por: {alertaParoActiva.emisor}</Text>
            </View>
            <TouchableOpacity onPress={() => setAlertaParoActiva(null)}>
              <Text style={{ color: '#ffffff', fontSize: 18, paddingLeft: 8 }}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        <ScrollView contentContainerStyle={styles.scrollMenu}>
          {/* CARD COMEDOR INDUSTRIAL ANNA CAFETERÍAS */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#0284C7', borderWidth: 2, backgroundColor: 'rgba(2, 132, 199, 0.08)' }]}
            activeOpacity={0.85}
            onPress={() => setVistaActual('COMEDOR_INDUSTRIAL')}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#0284C7' }]}>
                <Text style={{ fontSize: 24 }}>🍱</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={[styles.cardModuloTitulo, { color: '#38BDF8' }]}>COMEDOR INDUSTRIAL</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#0284C7' }]}>
                    <Text style={[styles.badgePermisoTexto, { color: '#FFFFFF', fontWeight: 'bold' }]}>🟢 ANNA Cafeterías</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Menú del Día • Charolas Individuales • Lotes de Mensajería</Text>
              </View>
            </View>
            <Text style={styles.cardModuloDesc}>
              Gestión operativa de alimentos para planta con pedidos individuales en mostrador, acumulación consolidada de hasta 6 charolas por mensajero y confirmación digital.
            </Text>
          </TouchableOpacity>

          {/* =============================================================== */}
          {/* CARD DESTACADA: PIZARRÓN DIGITAL PCM (MURAL, CUMPLEAÑOS & BAZAR)*/}
          {/* =============================================================== */}
          <View style={[styles.cardModuloMenu, { borderColor: '#00A8E8', borderWidth: 2, backgroundColor: 'rgba(0, 168, 232, 0.08)' }]}>
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#00A8E8' }]}>
                <Ionicons name="megaphone" size={24} color="#071224" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={[styles.cardModuloTitulo, { color: '#00A8E8' }]}>PIZARRÓN DIGITAL PCM</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#00A8E8' }]}>
                    <Text style={[styles.badgePermisoTexto, { color: '#071224', fontWeight: 'bold' }]}>📌 Todo el Personal</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Mural • Cumpleaños • Eventos • Clasificados de Autos, Vivienda y Bazar</Text>
              </View>
            </View>
            <Text style={styles.cardModuloDesc}>
              Espacio oficial y comunitario de convivencia en planta. Consulta avisos de empresa, felicita a los cumpleañeros o publica clasificados entre compañeros con contacto directo.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#00A8E8',
                  paddingVertical: 10,
                  borderRadius: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
                activeOpacity={0.8}
                onPress={() => setVistaActual('PIZARRON_MURAL')}
              >
                <Ionicons name="newspaper-outline" size={17} color="#071224" />
                <Text style={{ color: '#071224', fontWeight: 'bold', fontSize: 13 }}>📌 Ver Pizarrón</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#1E293B',
                  borderWidth: 1,
                  borderColor: '#00A8E8',
                  paddingVertical: 10,
                  borderRadius: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
                activeOpacity={0.8}
                onPress={() => {
                  setNuevoAnuncioTipo(esJefatura ? 'EMPRESA' : 'CLASIFICADO');
                  setModalPublicarAnuncioVisible(true);
                }}
              >
                <Ionicons name="add-circle-outline" size={17} color="#00A8E8" />
                <Text style={{ color: '#00A8E8', fontWeight: 'bold', fontSize: 13 }}>+ Publicar Anuncio</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* =============================================================== */}
          {/* BANNER DESTACADO: EVALUACIÓN DE ACEPTACIÓN UAT (FEEDBACK PLANTA)*/}
          {/* =============================================================== */}
          <View style={[styles.cardModuloMenu, { borderColor: '#F59E0B', borderWidth: 2, backgroundColor: 'rgba(245, 158, 11, 0.08)' }]}>
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#F59E0B' }]}>
                <Ionicons name="star" size={24} color="#071224" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={[styles.cardModuloTitulo, { color: '#F59E0B' }]}>EVALUACIÓN DE ACEPTACIÓN (UAT)</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#F59E0B' }]}>
                    <Text style={[styles.badgePermisoTexto, { color: '#071224', fontWeight: 'bold' }]}>⭐ En Evaluación</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Prueba de Usuario • Calificación • Reporte de Fallas y Mejoras</Text>
              </View>
            </View>
            <Text style={styles.cardModuloDesc}>
              Tu retroalimentación técnica es fundamental para la liberación de PCM NEXO. Evalúa rapidez, navegación y registra cualquier falla o sugerencia.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#F59E0B',
                  paddingVertical: 10,
                  borderRadius: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
                activeOpacity={0.8}
                onPress={() => setVistaActual('FORMULARIO_EVALUACION')}
              >
                <Ionicons name="create-outline" size={17} color="#071224" />
                <Text style={{ color: '#071224', fontWeight: 'bold', fontSize: 13 }}>⭐ Evaluar App</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#1E293B',
                  borderWidth: 1,
                  borderColor: '#38BDF8',
                  paddingVertical: 10,
                  borderRadius: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
                activeOpacity={0.8}
                onPress={() => setVistaActual('DASHBOARD_EVALUACIONES')}
              >
                <Ionicons name="stats-chart-outline" size={17} color="#38BDF8" />
                <Text style={{ color: '#38BDF8', fontWeight: 'bold', fontSize: 13 }}>
                  📊 Muro UAT ({evaluacionesUAT.length})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {esOperadorGeneral ? (
            <>
              {/* CARD EXCLUSIVA OPERADOR: LEVANTAR SOLICITUD DE SERVICIO */}
              <TouchableOpacity
                style={[styles.cardModuloMenu, { borderColor: '#10B981', borderWidth: 2 }]}
                activeOpacity={0.85}
                onPress={() => {
                  setEtapaPantalla(1);
                  setVistaActual('TALLER_MANTENIMIENTO');
                }}
              >
                <View style={styles.filaCardHeader}>
                  <View style={[styles.iconoBox, { backgroundColor: '#10B981' }]}>
                    <Ionicons name="create-outline" size={24} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={[styles.cardModuloTitulo, { color: '#10B981' }]}>📝 SOLICITUD DE SERVICIO TÉCNICO</Text>
                      <View style={[styles.badgePermisoModulo, { backgroundColor: '#10B981' }]}>
                        <Text style={styles.badgePermisoTexto}>✍️ Reportar Falla</Text>
                      </View>
                    </View>
                    <Text style={styles.cardModuloSub}>Máquinas MP-1, MP-2, MP-3 • PTAR • Servicios de Planta</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#10B981" />
                </View>
                <Text style={styles.cardModuloDesc}>
                  Reporta oportunamente fallas mecánicas, eléctricas o de instrumentación (válvulas, manómetros, transmisores de presión y flujo) para atención directa de la cuadrilla técnica en turno.
                </Text>
              </TouchableOpacity>

              {/* CARD EXCLUSIVA OPERADOR: REPORTE DE CONDICIÓN INSEGURA */}
              <TouchableOpacity
                style={styles.cardModuloMenu}
                activeOpacity={0.85}
                onPress={() => setVistaActual('SEGURIDAD_EHS')}
              >
                <View style={styles.filaCardHeader}>
                  <View style={[styles.iconoBox, { backgroundColor: '#EF4444' }]}>
                    <Ionicons name="warning-outline" size={24} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={styles.cardModuloTitulo}>🚨 REPORTE DE CONDICIÓN INSEGURA (EHS)</Text>
                      <View style={[styles.badgePermisoModulo, { backgroundColor: '#EF4444' }]}>
                        <Text style={styles.badgePermisoTexto}>🛡️ Seguridad</Text>
                      </View>
                    </View>
                    <Text style={styles.cardModuloSub}>Protocolo Cero Incidentes • Notificación en Piso</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </View>
                <Text style={styles.cardModuloDesc}>
                  Notifica de inmediato derrames, fugas, guardas faltantes o cables expuestos para que el equipo de Seguridad Industrial EHS acuda a mitigar el riesgo.
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
{/* MÓDULO NUEVO: BITÁCORA GENERAL MULTIDIVISIÓN (PRD PCM) */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#818CF8', borderWidth: 2 }]}
            activeOpacity={0.85}
            onPress={() => setVistaActual('BITACORA_GENERAL_MENU')}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#4F46E5' }]}>
                <Ionicons name="book-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={[styles.cardModuloTitulo, { color: '#818CF8' }]}>NUEVO: BITÁCORA GENERAL DE PLANTA</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#818CF8' }]}>
                    <Text style={styles.badgePermisoTexto}>📖 Multi-División</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Producción (PM1, PM2, PM3) • Mantenimiento • PTAR • Cogeneración</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#818CF8" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Bitácora integral: registro de lotes de producción terminada, cálculo automático de tiempos de paros y microparos, y consolidación dinámica de reportes técnicos de mantenimiento por especialidad.
            </Text>
          </TouchableOpacity>

          {/* MÓDULO 1: MANTENIMIENTO DE PLANTA PCM */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => {
              setEtapaPantalla(0);
              setVistaActual('TALLER_MANTENIMIENTO');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#00A8E8' }]}>
                <Ionicons name="construct-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>1. MANTENIMIENTO & OPERACIONES EN PLANTA</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#06D6A0' }]}>
                    <Text style={styles.badgePermisoTexto}>✅ Operativo</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Bitácora 4 Etapas • Cronómetro HH casado a Nómina</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Tablero de OTs, Solicitud con especialidades dinámicas, Seguridad & LOTO (7 Energías), Ejecución técnica con cronómetro casado a nómina y Cierre con conformidad.
            </Text>
          </TouchableOpacity>

                    {/* MÓDULO 2: ALMACÉN GENERAL & INSUMOS (INTEGRADO CON ALMACÉN ALTERNO) */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => {
              setSubpantallaAlterno('CATALOGO');
              setVistaActual('ALMACEN_OPERATIVO');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#0284c7' }]}>
                <Text style={{ fontSize: 24 }}>📦</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>2. ALMACÉN GENERAL DE PLANTA (MRO)</Text>
                <Text style={styles.cardModuloSub}>Mecánica, Tubería, Lubricación, Seguridad & Consumibles</Text>
              </View>
              <Text style={styles.flechaModulo}>➔</Text>
            </View>
            <Text style={styles.cardModuloDesc}>
              Buscador predictivo, surtido de vales, inventario de planta y descuento automático sincronizado con OTs.
            </Text>
          </TouchableOpacity>

          {/* MÓDULO 3: ALMACÉN ALTERNO (SOBRANTES DE PROYECTOS) */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => {
              setSubpantallaAlterno('CATALOGO');
              setVistaActual('ALMACEN_ALTERNO');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#10b981' }]}>
                <Text style={{ fontSize: 24 }}>♻️</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>3. ALMACÉN ESPECIALIZADO / TÉCNICO</Text>
                <Text style={styles.cardModuloSub}>Instrumentación, Automatización PLC, Eléctrica & Remanentes</Text>
              </View>
              <Text style={styles.flechaModulo}>➔</Text>
            </View>
            <Text style={styles.cardModuloDesc}>
              Carga masiva, codificación única, ajuste (+ / -), carrito predictivo y descuento automático al confirmar recepción.
            </Text>
          </TouchableOpacity>

          {/* MÓDULO 4: PRÉSTAMO Y RESGUARDO DE HERRAMIENTAS */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => setVistaActual('HERRAMIENTAS')}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#f59e0b' }]}>
                <Text style={{ fontSize: 24 }}>🧰</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>4. CONTROL Y RESGUARDO DE HERRAMIENTA</Text>
                <Text style={styles.cardModuloSub}>Catálogo Público y Registro de Devoluciones</Text>
              </View>
              <Text style={styles.flechaModulo}>➔</Text>
            </View>
            <Text style={styles.cardModuloDesc}>
              Consulta de resguardantes en tiempo real, priorización de pendientes y validación de entrega: "Conforme" vs "Incompleto".
            </Text>
          </TouchableOpacity>

          {/* MÓDULO 5: CONTROL DE PAROS DE MÁQUINA MP-1 */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => {
              setSubpestañaParo('ACTIVIDADES');
              setVistaActual('PARO_MAQUINA');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#8b5cf6' }]}>
                <Text style={{ fontSize: 24 }}>⏱️</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>5. CONTROL DE PAROS DE MÁQUINA MP-1</Text>
                <Text style={styles.cardModuloSub}>Avance Ponderado 0-100% • Alertas • Costeo</Text>
              </View>
              <Text style={styles.flechaModulo}>➔</Text>
            </View>
            <Text style={styles.cardModuloDesc}>
              Semáforo de OTs, cuadrillas PCM vs Contratistas, transmisión de alertas y desglose financiero de paro.
            </Text>
          </TouchableOpacity>

          {/* MÓDULO 6: SEGURIDAD INDUSTRIAL & CONDICIONES INSEGURAS (EHS) */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => setVistaActual('SEGURIDAD_EHS')}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#ef4444' }]}>
                <Ionicons name="shield-alert-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>6. SEGURIDAD & CONDICIONES INSEGURAS</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#ef4444' }]}>
                    <Text style={styles.badgePermisoTexto}>🛡️ Protocolo EHS</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Reporte en Piso • Mitigación EHS • Cierre por Solicitante</Text>
              </View>
              <Text style={styles.flechaModulo}>➔</Text>
            </View>
            <Text style={styles.cardModuloDesc}>
              Levanta condiciones inseguras en planta, asigna cuadrilla de mitigación con visto bueno de Seguridad y cierra con validación en sitio del solicitante.
            </Text>
          </TouchableOpacity>

          {/* MÓDULO 7: PANEL DE ADMINISTRACIÓN & AUDITORÍA FORENSE */}
          <TouchableOpacity
            style={styles.cardModuloMenu}
            activeOpacity={0.85}
            onPress={() => {
              if (!esAdmin) {
                Alert.alert(
                  '⛔ Acceso Restringido',
                  'El Panel de Administración, Auditoría Forense y Enrolamiento de Personal es exclusivo para Administradores de Planta y Gerencia.'
                );
                return;
              }
              setVistaActual('AUDITORIA_SEGURIDAD');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: esAdmin ? '#ef4444' : '#334155' }]}>
                <Text style={{ fontSize: 24 }}>🛡️</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>7. PANEL DE ADMINISTRACIÓN</Text>
                  {!esAdmin && <View style={styles.chipRestringido}><Text style={styles.chipRestringidoTexto}>🔒 Solo Admin</Text></View>}
                  {esAdmin && <View style={styles.chipHabilitado}><Text style={styles.chipHabilitadoTexto}>👑 Admin Total</Text></View>}
                </View>
                <Text style={styles.cardModuloSub}>Enrolamiento • Censo de Personal • Auditoría Forense</Text>
              </View>
              <Text style={styles.flechaModulo}>➔</Text>
            </View>
            <Text style={styles.cardModuloDesc}>
              Enrolamiento de nuevos técnicos con validación de nómina única, catálogo de usuarios registrados y reportes de condiciones inseguras.
            </Text>
          </TouchableOpacity>
            </>
          )}

        </ScrollView>

        {/* MODAL INSTITUCIONAL: MATRIZ DE PERMISOS POR ROL (RBAC) */}
        <Modal
          visible={modalPermisosVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalPermisosVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View>
                  <Text style={styles.modalTitulo}>Matriz de Permisos & Jerarquía</Text>
                  <Text style={styles.modalSub}>
                    {usuarioActivo?.nombre} • #{usuarioActivo?.nomina} ({usuarioActivo?.rol})
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setModalPermisosVisible(false)}>
                  <Text style={{ color: '#94a3b8', fontSize: 20 }}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 380 }}>
                {[
                  {
                    modulo: '🛠️ Taller de Mantenimiento',
                    estado: esAlmacen ? '❌ Restringido' : esProgramador ? '👁️ Solo Consulta' : '✅ Habilitado',
                    color: esAlmacen ? '#f87171' : esProgramador ? '#38bdf8' : '#4ade80',
                    desc: esAlmacen ? 'Reservado para ejecución técnica operativa.' : esProgramador ? 'Modo planeación y revisión de OTs.' : 'Ejecución de las 5 etapas y cronómetro.'
                  },
                  {
                    modulo: '🏭 Almacén General Multi-Planta',
                    estado: '✅ Habilitado',
                    color: '#4ade80',
                    desc: 'Consulta de stock en las 6 sedes de PCM.'
                  },
                  {
                    modulo: '♻️ Almacén Alterno (Sobrantes)',
                    estado: esAlmacen || esAdmin ? '✅ Gestión Total' : '👁️ Consulta y Carrito',
                    color: '#4ade80',
                    desc: esAlmacen || esAdmin ? 'Altas, codificación, ajustes y surtido con descuento.' : 'Búsqueda de materiales y solicitud.'
                  },
                  {
                    modulo: '🧰 Control de Herramientas',
                    estado: esAlmacen || esAdmin ? '✅ Control Total' : '👁️ Consulta Pública',
                    color: '#4ade80',
                    desc: 'Verificación de estado completo vs incompleto.'
                  },
                  {
                    modulo: '⏱️ Paros de Máquina MP-1',
                    estado: esAdmin ? '✅ Control Total & Costos ($)' : '👁️ Avance Físico (Costos $ Ocultos)',
                    color: esAdmin ? '#4ade80' : '#38bdf8',
                    desc: esAdmin ? 'Acceso a tarifas de mano de obra y lucro cesante.' : 'Seguimiento porcentual de OTs y alertas.'
                  },
                  {
                    modulo: '🛡️ Panel de Administración',
                    estado: esAdmin ? '✅ Habilitado' : '❌ Restringido',
                    color: esAdmin ? '#4ade80' : '#f87171',
                    desc: 'Exclusivo para Supervisores y Gerencia de Planta.'
                  },
                  {
                    modulo: '👤 Enrolamiento de Técnicos',
                    estado: esAdmin ? '✅ Habilitado' : '❌ Restringido',
                    color: esAdmin ? '#4ade80' : '#f87171',
                    desc: 'Validación única de nómina y prevención de duplicados.'
                  },
                ].map((item, idx) => (
                  <View key={idx} style={styles.filaPermisoItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.nombreModuloPermiso}>{item.modulo}</Text>
                      <Text style={styles.descPermisoModulo}>{item.desc}</Text>
                    </View>
                    <View style={[styles.tagPermisoEstado, { borderColor: item.color }]}>
                      <Text style={{ color: item.color, fontSize: 11, fontWeight: 'bold' }}>{item.estado}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity
                style={[styles.btnModal, { backgroundColor: '#0284c7', marginTop: 14 }]}
                onPress={() => setModalPermisosVisible(false)}
              >
                <Text style={styles.btnModalTexto}>Entendido</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL CAMBIO DE ROL RÁPIDO */}
        <Modal
          visible={modalCambioRolVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalCambioRolVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardRoles}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTituloRoles}>CAMBIAR SESIÓN ACTIVA</Text>
                <TouchableOpacity onPress={() => setModalCambioRolVisible(false)}>
                  <Ionicons name="close" size={22} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubRoles}>
                Selecciona el perfil para evaluar los permisos y trazabilidad de cada etapa:
              </Text>

              {USUARIOS_ROLES.map((u) => {
                const seleccionado = u.id === usuarioActivo.id;
                return (
                  <TouchableOpacity
                    key={u.id}
                    style={[styles.itemRolModal, seleccionado && styles.itemRolModalActivo]}
                    onPress={() => {
                      setUsuarioActivo(u);
                      setModalCambioRolVisible(false);
                      Alert.alert('Sesión Actualizada', `Ahora operas como: ${u.nombre} (${u.rolLabel || u.rolCorto})`);
                    }}
                  >
                    <View style={[styles.iconoRolCirculo, { backgroundColor: u.color }]}>
                      <Ionicons name={u.icono} size={20} color="#0B132B" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.nombreRolModal}>{u.nombre}</Text>
                      <Text style={styles.cargoRolModal}>
                        {u.rolLabel || u.rolCorto} • Nómina #{u.nomina}
                      </Text>
                    </View>
                    {seleccionado && <Ionicons name="checkmark-circle" size={22} color={u.color} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ==========================================================================
  // RENDER 3: MÓDULO 1 - MANTENIMIENTO DE PLANTA PCM (BITÁCORA 5 ETAPAS)
  // ==========================================================================
  
  // ==========================================================================
  // PANTALLA: PIZARRÓN DIGITAL PCM (MURAL, CUMPLEAÑOS & CLASIFICADOS)
  // ==========================================================================
  if (vistaActual === 'PIZARRON_MURAL') {
    const esJefatura = usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN' || usuarioActivo?.rol === 'PROGRAMADOR' || usuarioActivo?.rol === 'SOLICITANTE';
    const esAdmin = usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const esAlmacen = usuarioActivo?.rol === 'ALMACEN';
    const esProgramador = usuarioActivo?.rol === 'PROGRAMADOR';
    
    const anunciosFiltrados = filtroCategoriaMural === 'TODOS'
      ? anunciosMural
      : filtroCategoriaMural === 'EMPRESA'
      ? anunciosMural.filter((a) => a.tipo === 'EMPRESA')
      : filtroCategoriaMural === 'CLASIFICADOS'
      ? anunciosMural.filter((a) => a.tipo === 'CLASIFICADO')
      : anunciosMural.filter((a) => a.categoria === filtroCategoriaMural);

    return (
      <SafeAreaView style={[styles.safeContainer, styles.safeContainerPizarronLuminoso]}>
        <StatusBar barStyle={Platform.OS === 'android' ? 'light-content' : 'dark-content'} backgroundColor="#FFFFFF" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (PIZARRÓN PCM LUMINOSO)      */}
        {/* =================================================================== */}
        <View style={[styles.barraNavGlobalUniversal, styles.barraNavPizarronLuminoso]}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name={sesionIniciada ? "person-circle-outline" : "log-in-outline"} size={16} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>
              {sesionIniciada ? 'Cuenta' : 'Ingresar'}
            </Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>📢 Pizarrón PCM</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => {
              if (sesionIniciada) {
                setSesionIniciada(false);
              }
              setMostrarSplash(true);
              setVistaActual('PIZARRON_MURAL');
            }}
          >
            <Ionicons name="power-outline" size={16} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>
              {sesionIniciada ? 'Salir' : 'Inicio'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* =================================================================== */}
        {/* CINTILLO DE USUARIO: MODO DEMO O SESIÓN AUTENTICADA                */}
        {/* =================================================================== */}
        {sesionIniciada ? (
          <View style={[styles.cintilloUsuario, styles.cintilloUsuarioLuminoso]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cintilloNombre, styles.cintilloNombreLuminoso]}>{usuarioActivo?.nombre}</Text>
              <Text style={[styles.cintilloRol, styles.cintilloRolLuminoso]}>
                Nómina #{usuarioActivo?.nomina} • {usuarioActivo?.rolLabel || usuarioActivo?.rolCorto || usuarioActivo?.rol} • {usuarioActivo?.planta || 'Guadalupe / Monterrey'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TouchableOpacity
                style={styles.btnVerPermisosCintillo}
                onPress={() => setModalPermisosVisible(true)}
              >
                <Text style={styles.btnVerPermisosCintilloTexto}>📋 Permisos</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnPillSesionMenu, { borderColor: usuarioActivo?.color || '#00A8E8' }]}
                onPress={() => setModalCambioRolVisible(true)}
              >
                <Ionicons name={usuarioActivo?.icono || 'person-circle-outline'} size={15} color={usuarioActivo?.color || '#00A8E8'} />
                <Ionicons name="chevron-down" size={12} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={[styles.cintilloUsuario, { backgroundColor: '#0B192C', borderBottomColor: '#00A8E8' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cintilloNombre, { color: '#38BDF8' }]}>👋 Modo Demostración & Evaluación</Text>
              <Text style={styles.cintilloRol}>
                Inicia sesión con tu nómina para acceder a Plantas, Bitácoras y Taller
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.btnVerPermisosCintillo, { backgroundColor: '#00A8E8', borderColor: '#38BDF8', paddingHorizontal: 12, paddingVertical: 6 }]}
              onPress={() => setVistaActual('LOGIN')}
            >
              <Text style={[styles.btnVerPermisosCintilloTexto, { color: '#071224', fontWeight: 'bold' }]}>
                🔑 Ingresar
              </Text>
            </TouchableOpacity>
          </View>
        )}

                {/* BOTÓN DIRECTO AL COMEDOR INDUSTRIAL (ANNA CAFETERÍAS) */}
        <TouchableOpacity
          style={[styles.bannerAvanceOperacionesPizarron, { backgroundColor: '#0284C7', borderColor: '#38BDF8', marginTop: 10, marginBottom: 12 }]}
          activeOpacity={0.85}
          onPress={() => setVistaActual('COMEDOR_INDUSTRIAL')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            <View style={[styles.iconoAvanceOperacionesCircle, { backgroundColor: '#0369A1' }]}>
              <Text style={{ fontSize: 18 }}>🍱</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerAvanceTitulo, { color: '#FFFFFF' }]}>COMEDOR INDUSTRIAL (ANNA CAFETERÍAS)</Text>
              <Text style={[styles.bannerAvanceSub, { color: '#E0F2FE' }]}>
                Menú del día • Pedidos individuales y múltiples por mensajero • Estado en vivo
              </Text>
            </View>
            <Ionicons name="arrow-forward-circle" size={24} color="#38BDF8" />
          </View>
        </TouchableOpacity>


        {/* =================================================================== */}
        {/* BOTÓN PROMINENTE DE AVANCE A ACCESO CON NÓMINA (PÁGINA SIGUIENTE)    */}
        {/* =================================================================== */}
        <TouchableOpacity
          style={[styles.bannerAvanceOperacionesPizarron, styles.bannerAvanceLuminoso]}
          activeOpacity={0.85}
          onPress={() => {
            if (!sesionIniciada) {
              setVistaActual('LOGIN');
            } else {
              setVistaActual('ALMACEN_PLANTAS');
            }
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            <View style={styles.iconoAvanceOperacionesCircle}>
              <Ionicons name={sesionIniciada ? "business" : "key"} size={20} color="#071224" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tituloAvanceOperaciones}>
                {sesionIniciada ? 'Avanzar a Página de Plantas' : 'Ingresar con tu Nómina'}
              </Text>
              <Text style={styles.subAvanceOperaciones}>
                {sesionIniciada ? 'Directorio de 6 Plantas, Bitácoras y Mantenimiento ➔' : 'Control de acceso oficial para personal de Planta y Taller ➔'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#00A8E8" />
        </TouchableOpacity>

        {/* CABECERA DEL PIZARRÓN */}
        <View style={[styles.headerPizarronContainer, styles.headerPizarronLuminoso]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerTitulo, { color: '#00A8E8', fontSize: 17 }]}>
                Pizarrón Digital & Clasificados PCM
              </Text>
              <Text style={styles.headerSub}>
                Mural oficial de convivencia, avisos institucionales, cumpleaños y clasificados:
              </Text>
            </View>
            <TouchableOpacity
              style={styles.btnPublicarPizarronHeader}
              onPress={() => {
                setNuevoAnuncioTipo(esJefatura ? 'EMPRESA' : 'CLASIFICADO');
                setModalPublicarAnuncioVisible(true);
              }}
            >
              <Ionicons name="add" size={16} color="#071224" />
              <Text style={{ color: '#071224', fontWeight: 'bold', fontSize: 12 }}>+ Publicar</Text>
            </TouchableOpacity>
          </View>

          {/* FILTROS HORIZONTALES */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 12 }}>
            {[
              { id: 'TODOS', label: `Todos (${anunciosMural.length})` },
              { id: 'EMPRESA', label: `📢 Empresa (${anunciosMural.filter((a) => a.tipo === 'EMPRESA').length})` },
              { id: 'CUMPLEANOS', label: `🎂 Cumpleaños (${anunciosMural.filter((a) => a.categoria === 'CUMPLEANOS').length})` },
              { id: 'CLASIFICADOS', label: `🏷️ Clasificados (${anunciosMural.filter((a) => a.tipo === 'CLASIFICADO').length})` },
              { id: 'AUTOS', label: `🚗 Autos (${anunciosMural.filter((a) => a.categoria === 'AUTOS').length})` },
              { id: 'RENTAS', label: `🏠 Rentas (${anunciosMural.filter((a) => a.categoria === 'RENTAS').length})` },
              { id: 'BAZAR', label: `📦 Bazar (${anunciosMural.filter((a) => a.categoria === 'BAZAR').length})` },
            ].map((f) => {
              const activo = filtroCategoriaMural === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[
                    styles.chipEspecialidad,
                    activo && { backgroundColor: '#00A8E8', borderColor: '#38BDF8' },
                  ]}
                  onPress={() => setFiltroCategoriaMural(f.id)}
                >
                  <Text style={[styles.textoChipEspecialidad, activo && { color: '#071224', fontWeight: 'bold' }]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* CONTENIDO DEL PIZARRÓN */}
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {/* =============================================================== */}
          {/* CARD ANIMADA DEL FESTEJO NAVIDEÑO PCM 2026 (PERSONALIZABLE)      */}
          {/* =============================================================== */}
          {/* =============================================================== */}
          {/* TARJETA ANIMADA & HERO: FESTEJO NAVIDEÑO & JUMBO KRAFT PCM (v34)  */}
          {/* =============================================================== */}
          <Animated.View
            style={[
              styles.cardAnimadaNavidadPizarron,
              styles.cardAnimadaFestejoLuminoso,
              {
                transform: [{ scale: animBrillo }],
              },
            ]}
          >
            {/* Copos de nieve animados flotantes */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 8,
                right: 14,
                flexDirection: 'row',
                gap: 6,
                zIndex: 10,
                transform: [
                  {
                    translateY: animNieve.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-3, 5],
                    }),
                  },
                ],
              }}
            >
              <Text style={{ fontSize: 16 }}>❄️</Text>
              <Text style={{ fontSize: 20 }}>✨</Text>
              <Text style={{ fontSize: 14 }}>❄️</Text>
            </Animated.View>

            {/* ENCABEZADO CON BADGE INSTITUCIONAL */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Text style={{ fontSize: 22 }}>🎄</Text>
              <View style={styles.badgeNavidadPizarron}>
                <Text style={styles.badgeNavidadPizarronTexto}>
                  {configNavidad.empresa}
                </Text>
              </View>
              <Text style={{ fontSize: 22 }}>🎅</Text>
            </View>

            <Text style={styles.tituloNavidadPizarron}>
              {configNavidad.titulo}
            </Text>
            <Text style={styles.subtituloNavidadPizarron}>
              {configNavidad.subtitulo}
            </Text>

            {/* IMAGEN HERO: ROLLO JUMBO KRAFT NAVIDEÑO CON MOÑO ROJO & LUCES CÁLIDAS */}
            <View style={styles.contenedorJumboHeroNavidad}>
              <Image
                source={{ uri: IMAGEN_JUMBO_KRAFT_NAVIDAD_BASE64 }}
                style={styles.imagenJumboHeroNavidad}
                resizeMode="cover"
              />
              <View style={styles.badgeOverlayJumboNavidad}>
                <Ionicons name="gift" size={13} color="#FBBF24" style={{ marginRight: 4 }} />
                <Text style={styles.badgeOverlayJumboNavidadTexto}>EDICIÓN ESPECIAL KRAFT • PCM 2026</Text>
              </View>
            </View>

            {/* MEJORA 1: CUENTA REGRESIVA DIGITAL EN VIVO HACIA EL 06 DE DICIEMBRE */}
            <View style={styles.cajaCuentaRegresivaNavidad}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
                <Ionicons name="time" size={15} color="#FBBF24" />
                <Text style={styles.tituloCuentaRegresivaTexto}>CUENTA REGRESIVA PARA LA FIESTA</Text>
              </View>
              <View style={styles.filaDigitosRelojNavidad}>
                <View style={styles.cajaDigitoReloj}>
                  <Text style={styles.numeroDigitoReloj}>{String(tiempoNavidad.dias).padStart(2, '0')}</Text>
                  <Text style={styles.labelDigitoReloj}>DÍAS</Text>
                </View>
                <Text style={styles.separadorPuntosReloj}>:</Text>
                <View style={styles.cajaDigitoReloj}>
                  <Text style={styles.numeroDigitoReloj}>{String(tiempoNavidad.horas).padStart(2, '0')}</Text>
                  <Text style={styles.labelDigitoReloj}>HORAS</Text>
                </View>
                <Text style={styles.separadorPuntosReloj}>:</Text>
                <View style={styles.cajaDigitoReloj}>
                  <Text style={styles.numeroDigitoReloj}>{String(tiempoNavidad.minutos).padStart(2, '0')}</Text>
                  <Text style={styles.labelDigitoReloj}>MIN</Text>
                </View>
                <Text style={styles.separadorPuntosReloj}>:</Text>
                <View style={styles.cajaDigitoReloj}>
                  <Text style={[styles.numeroDigitoReloj, { color: '#EF4444' }]}>{String(tiempoNavidad.segundos).padStart(2, '0')}</Text>
                  <Text style={styles.labelDigitoReloj}>SEG</Text>
                </View>
              </View>
            </View>

            {/* CAJA DE DETALLES DEL EVENTO */}
            <View style={styles.cajaDetallesNavidadPizarron}>
              <View style={styles.filaDetalleNavidadItem}>
                <Ionicons name="calendar" size={16} color="#FBBF24" />
                <Text style={styles.textoDetalleNavidadItem}>
                  <Text style={{ fontWeight: 'bold', color: '#FBBF24' }}>Fecha: </Text>
                  {configNavidad.fecha}
                </Text>
              </View>

              <View style={styles.filaDetalleNavidadItem}>
                <Ionicons name="time" size={16} color="#38BDF8" />
                <Text style={styles.textoDetalleNavidadItem}>
                  <Text style={{ fontWeight: 'bold', color: '#38BDF8' }}>Horario: </Text>
                  {configNavidad.horario}
                </Text>
              </View>

              <View style={styles.filaDetalleNavidadItem}>
                <Ionicons name="location" size={16} color="#34D399" />
                <Text style={styles.textoDetalleNavidadItem}>
                  <Text style={{ fontWeight: 'bold', color: '#34D399' }}>Lugar: </Text>
                  {configNavidad.lugar}
                </Text>
              </View>

              <View style={[styles.filaDetalleNavidadItem, { marginBottom: 0 }]}>
                <Ionicons name="trophy" size={16} color="#F472B6" />
                <Text style={styles.textoDetalleNavidadItem}>
                  <Text style={{ fontWeight: 'bold', color: '#F472B6' }}>Programa: </Text>
                  {configNavidad.programa}
                </Text>
              </View>
            </View>

            {/* MEJORA 3: BARRA DE AFORO EN TIEMPO REAL */}
            <View style={styles.cajaAforoProgresoNavidad}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Ionicons name="people" size={15} color="#38BDF8" />
                  <Text style={styles.labelAforoProgresoTexto}>Aforo Confirmado:</Text>
                </View>
                <Text style={styles.valorAforoProgresoTexto}>
                  <Text style={{ color: '#10B981', fontWeight: 'bold' }}>{aforoConfirmadosCount}</Text> / 250 colaboradores ({Math.min(100, Math.round((aforoConfirmadosCount / 250) * 100))}%)
                </Text>
              </View>
              <View style={styles.trackBarraAforo}>
                <View style={[styles.fillBarraAforo, { width: `${Math.min(100, Math.round((aforoConfirmadosCount / 250) * 100))}%` }]} />
              </View>
            </View>

            {/* BOTONES INTERACTIVOS CON EFECTO GLOW / RESPLANDOR */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                style={[styles.btnVerInvitacionNavidad, { flex: 1.2 }]}
                activeOpacity={0.85}
                onPress={() => setModalNavidadVisible(true)}
              >
                <Ionicons name="sparkles" size={16} color="#FDE047" />
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 }}>
                  🎁 Invitación Oficial
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnMapsNavidad}
                activeOpacity={0.85}
                onPress={abrirUbicacionSalon}
              >
                <Ionicons name="map-outline" size={16} color="#34D399" />
                <Text style={styles.btnMapsNavidadTexto}>
                  📍 Ver Mapa
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnRsvpNavidad}
                activeOpacity={0.85}
                onPress={confirmarAsistenciaNavidad}
              >
                <Ionicons name="checkmark-circle" size={16} color="#071224" />
                <Text style={{ color: '#071224', fontWeight: 'bold', fontSize: 12 }}>
                  🎟️ Boleto
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* LISTADO DE ANUNCIOS Y CLASIFICADOS */}
          {anunciosFiltrados.length === 0 ? (
            <View style={{ padding: 30, alignItems: 'center' }}>
              <Text style={{ fontSize: 32, marginBottom: 8 }}>📋</Text>
              <Text style={{ color: '#94A3B8', fontSize: 14, textAlign: 'center' }}>
                No hay publicaciones registradas en esta categoría.
              </Text>
            </View>
          ) : (
            anunciosFiltrados.map((anuncio) => (
              <View key={anuncio.id} style={[styles.cardAnuncioMural, styles.cardAnuncioMuralLuminoso]}>
                {/* MEJORA 4: CABECERA CON AVATAR CON INICIALES & BADGE CATEGORÍA */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <View style={[styles.avatarMuralCirculo, { backgroundColor: anuncio.colorBadge || '#00A8E8' }]}>
                    <Text style={styles.avatarMuralInicialesTexto}>
                      {obtenerIniciales(anuncio.autor)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.anuncioAutorTextoNuevo} numberOfLines={1}>
                      {anuncio.autor}
                    </Text>
                    <Text style={styles.anuncioDeptoSubNuevo} numberOfLines={1}>
                      #{anuncio.nomina} • {anuncio.depto || 'Planta Guadalupe'}
                    </Text>
                  </View>
                  <View style={[styles.badgeAnuncioCat, { backgroundColor: anuncio.colorBadge }]}>
                    <Ionicons name={anuncio.icono} size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                    <Text style={styles.badgeAnuncioCatTexto}>{anuncio.categoriaLabel}</Text>
                  </View>
                </View>

                <Text style={styles.anuncioTituloTexto}>{anuncio.titulo}</Text>
                <Text style={styles.anuncioDescTexto}>{anuncio.descripcion}</Text>

                {anuncio.precio && (
                  <View style={styles.anuncioPrecioTag}>
                    <Text style={styles.anuncioPrecioTexto}>🏷️ Precio: {anuncio.precio}</Text>
                  </View>
                )}

                {anuncio.esNavidad && (
                  <TouchableOpacity
                    style={styles.btnVerInvitacionNavidad}
                    activeOpacity={0.85}
                    onPress={() => setModalNavidadVisible(true)}
                  >
                    <Ionicons name="sparkles" size={18} color="#FDE047" />
                    <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 }}>
                      🎁 Ver Invitación Navideña Animada
                    </Text>
                  </TouchableOpacity>
                )}

                {anuncio.telefono && (
                  <TouchableOpacity
                    style={styles.btnContactoMural}
                    activeOpacity={0.8}
                    onPress={() => contactarAnuncianteMural(anuncio.telefono, anuncio.autor, anuncio.titulo)}
                  >
                    <Ionicons name="call-outline" size={16} color="#0B132B" />
                    <Text style={styles.btnContactoMuralTexto}>
                      💬 Contactar ({anuncio.telefono})
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
        </ScrollView>

        {/* =============================================================== */}
        {/* MODAL 1: PUBLICAR ANUNCIO EN EL PIZARRÓN                         */}
        {/* =============================================================== */}
        <Modal visible={modalPublicarAnuncioVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <Text style={styles.modalTitulo}>Publicar en el Pizarrón PCM</Text>
              <Text style={styles.modalSub}>
                Comparte avisos, felicitaciones o clasificados de compra, venta y renta con toda la planta.
              </Text>

              <Text style={styles.inputLabel}>TIPO DE PUBLICACIÓN</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                <TouchableOpacity
                  style={[
                    styles.chipEspecialidad,
                    nuevoAnuncioTipo === 'CLASIFICADO' && { backgroundColor: '#00A8E8', borderColor: '#38BDF8' },
                  ]}
                  onPress={() => setNuevoAnuncioTipo('CLASIFICADO')}
                >
                  <Text style={[styles.textoChipEspecialidad, nuevoAnuncioTipo === 'CLASIFICADO' && { color: '#071224', fontWeight: 'bold' }]}>
                    🏷️ Clasificado Particular
                  </Text>
                </TouchableOpacity>

                {esJefatura && (
                  <TouchableOpacity
                    style={[
                      styles.chipEspecialidad,
                      nuevoAnuncioTipo === 'EMPRESA' && { backgroundColor: '#10B981', borderColor: '#34D399' },
                    ]}
                    onPress={() => setNuevoAnuncioTipo('EMPRESA')}
                  >
                    <Text style={[styles.textoChipEspecialidad, nuevoAnuncioTipo === 'EMPRESA' && { color: '#071224', fontWeight: 'bold' }]}>
                      📢 Comunicado Empresa
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.inputLabel}>CATEGORÍA *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 10 }}>
                {[
                  { id: 'BAZAR', label: '🏷️ Bazar / Venta' },
                  { id: 'AUTOS', label: '🚗 Vehículos' },
                  { id: 'RENTAS', label: '🏠 Vivienda / Renta' },
                  { id: 'CUMPLEANOS', label: '🎂 Cumpleaños' },
                  { id: 'EVENTO', label: '🏆 Evento de Planta' },
                ].map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.chipEspecialidad,
                      nuevoAnuncioCat === c.id && { backgroundColor: '#F59E0B', borderColor: '#FBBF24' },
                    ]}
                    onPress={() => setNuevoAnuncioCat(c.id)}
                  >
                    <Text style={[styles.textoChipEspecialidad, nuevoAnuncioCat === c.id && { color: '#071224', fontWeight: 'bold' }]}>
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                ))}</ScrollView>

              <Text style={styles.inputLabel}>TÍTULO DEL ANUNCIO *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. Vendo Camioneta Ford 2018 / Renta cuarto amueblado"
                placeholderTextColor="#64748B"
                value={nuevoAnuncioTitulo}
                onChangeText={setNuevoAnuncioTitulo}
              />

              <Text style={styles.inputLabel}>DESCRIPCIÓN DETALLADA *</Text>
              <TextInput
                style={[styles.textInput, { height: 75, textAlignVertical: 'top' }]}
                placeholder="Detalla las características, estado físico, ubicación o mensaje..."
                placeholderTextColor="#64748B"
                multiline
                value={nuevoAnuncioDesc}
                onChangeText={setNuevoAnuncioDesc}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>PRECIO (OPCIONAL)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Ej. $4,500 MXN"
                    placeholderTextColor="#64748B"
                    value={nuevoAnuncioPrecio}
                    onChangeText={setNuevoAnuncioPrecio}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>CONTACTO (EXT / CEL)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Ej. Ext. 1024 / Cel"
                    placeholderTextColor="#64748B"
                    value={nuevoAnuncioTelefono}
                    onChangeText={setNuevoAnuncioTelefono}
                  />
                </View>
              </View>

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalPublicarAnuncioVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#00A8E8' }]}
                  onPress={publicarAnuncioMural}
                >
                  <Text style={[styles.btnModalTexto, { color: '#071224', fontWeight: 'bold' }]}>
                    📢 Publicar en Pizarrón
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* =============================================================== */}
        {/* MODAL 2: PERSONALIZAR FESTEJO NAVIDEÑO (EDITABLE POR USUARIO)     */}
        <Modal
          visible={modalPersonalizarNavidadVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalPersonalizarNavidadVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCardGrande, { maxHeight: '90%' }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={styles.modalTitulo}>✏️ Personalizar Festejo Navideño</Text>
                  <TouchableOpacity onPress={() => setModalPersonalizarNavidadVisible(false)}>
                    <Text style={{ color: '#94A3B8', fontSize: 20 }}>✕</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.modalSub}>
                  Ajusta los datos del evento oficial (fecha, horario, sede y programa de rifa). Se reflejarán de inmediato en el Pizarrón y en la invitación animada:
                </Text>

                <Text style={[styles.inputLabel, { color: '#38BDF8', marginTop: 10 }]}>⚡ PLANTILLAS RÁPIDAS DE FESTEJOS & EFEMÉRIDES PCM:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginVertical: 8 }}>
                  {TEMAS_FESTEJOS_PRECONFIGURADOS.map((tema) => {
                    const esSel = configNavidad.id === tema.id;
                    return (
                      <TouchableOpacity
                        key={tema.id}
                        style={[
                          styles.chipTemaFestejo,
                          esSel && styles.chipTemaFestejoActivo,
                        ]}
                        onPress={() => aplicarTemaPreconfigurado(tema)}
                      >
                        <Text style={[styles.chipTemaFestejoTexto, esSel && styles.chipTemaFestejoTextoActivo]}>
                          {tema.nombre}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <Text style={styles.inputLabel}>TÍTULO DEL FESTEJO *</Text>
                <TextInput
                  style={styles.textInput}
                  value={editNavidadTitulo}
                  onChangeText={setEditNavidadTitulo}
                  placeholder="Ej. GRAN FESTEJO NAVIDEÑO PCM 2026"
                  placeholderTextColor="#64748B"
                />

                <Text style={styles.inputLabel}>SUBTÍTULO / DESCRIPCIÓN BREVE</Text>
                <TextInput
                  style={styles.textInput}
                  value={editNavidadSubtitulo}
                  onChangeText={setEditNavidadSubtitulo}
                  placeholder="Ej. Cena de Fin de Año, Convivencia & Gran Rifa de Planta"
                  placeholderTextColor="#64748B"
                />

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>FECHA DEL EVENTO *</Text>
                    <TextInput
                      style={styles.textInput}
                      value={editNavidadFecha}
                      onChangeText={setEditNavidadFecha}
                      placeholder="Ej. Viernes 18 de Diciembre de 2026"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>HORARIO *</Text>
                    <TextInput
                      style={styles.textInput}
                      value={editNavidadHorario}
                      onChangeText={setEditNavidadHorario}
                      placeholder="Ej. A partir de las 18:30 hrs"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                </View>

                <Text style={styles.inputLabel}>LUGAR / SALÓN / SEDE *</Text>
                <TextInput
                  style={styles.textInput}
                  value={editNavidadLugar}
                  onChangeText={setEditNavidadLugar}
                  placeholder="Ej. Salón Gran Salón Real • Área Guadalupe / Monterrey"
                  placeholderTextColor="#64748B"
                />

                <Text style={styles.inputLabel}>PROGRAMA & PREMIOS DE RIFA *</Text>
                <TextInput
                  style={[styles.textInput, { height: 70, textAlignVertical: 'top' }]}
                  multiline
                  value={editNavidadPrograma}
                  onChangeText={setEditNavidadPrograma}
                  placeholder="Ej. Cena navideña, reconocimientos, mariachi y rifa de pantallas y regalos."
                  placeholderTextColor="#64748B"
                />

                <Text style={styles.inputLabel}>MENSAJE DE AGRADECIMIENTO CORPORATIVO</Text>
                <TextInput
                  style={[styles.textInput, { height: 70, textAlignVertical: 'top' }]}
                  multiline
                  value={editNavidadMensaje}
                  onChangeText={setEditNavidadMensaje}
                  placeholder="Mensaje de felicitación para todos los turnos..."
                  placeholderTextColor="#64748B"
                />

                <View style={styles.filaBotonesModal}>
                  <TouchableOpacity
                    style={[styles.btnModal, { backgroundColor: '#334155' }]}
                    onPress={() => setModalPersonalizarNavidadVisible(false)}
                  >
                    <Text style={styles.btnModalTexto}>Cancelar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btnModal, { backgroundColor: '#10B981' }]}
                    onPress={guardarPersonalizacionNavidad}
                  >
                    <Text style={[styles.btnModalTexto, { color: '#071224', fontWeight: 'bold' }]}>
                      💾 Guardar Cambios
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* ============================================================= */}
        {/* MODAL REPRODUCTOR DE VIDEO NAVIDEÑO PCM 2026                 */}
        {/* ============================================================= */}
        <Modal
          visible={modalVideoNavidadVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVideoNavidadVisible(false)}
        >
          <View style={styles.modalNavidadOverlay}>
            <View style={[styles.cardModalNavidad, { maxWidth: 440 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontSize: 22 }}>🎬</Text>
                  <Text style={[styles.modalTituloRoles, { fontSize: 15 }]}>VIDEO NAVIDEÑO PCM 2026</Text>
                </View>
                <TouchableOpacity onPress={() => setModalVideoNavidadVisible(false)}>
                  <Ionicons name="close" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {/* CONTENEDOR DE REPRODUCCIÓN */}
              <View style={styles.contenedorVideoPlayer}>
                <Ionicons name="play-circle-outline" size={54} color="#FBBF24" />
                <Text style={{ color: '#F1F5F9', fontWeight: 'bold', fontSize: 14, marginTop: 8, textAlign: 'center' }}>
                  {configNavidad.videoTitulo || 'Video Conmemorativo de Fin de Año'}
                </Text>
                <Text style={{ color: '#38BDF8', fontSize: 11, textAlign: 'center', marginTop: 4, paddingHorizontal: 12 }} numberOfLines={1}>
                  {configNavidad.videoUrl}
                </Text>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#F59E0B', marginTop: 14, paddingHorizontal: 20 }]}
                  onPress={() => {
                    Alert.alert(
                      '🎬 Video Navideño PCM 2026',
                      `Enlace de reproducción configurado:\n${configNavidad.videoUrl}\n\nPuedes cambiar este video en cualquier momento desde el botón "Personalizar".`
                    );
                  }}
                >
                  <Text style={[styles.btnModalTexto, { color: '#0B132B', fontWeight: 'bold' }]}>
                    ▶️ Abrir Video Oficial
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={{ color: '#94A3B8', fontSize: 11, textAlign: 'center', marginTop: 12, marginBottom: 14 }}>
                💡 Enlace multimedia personalizable para toda la planta.
              </Text>

              <TouchableOpacity
                style={[styles.btnModal, { backgroundColor: '#334155', width: '100%' }]}
                onPress={() => setModalVideoNavidadVisible(false)}
              >
                <Text style={styles.btnModalTexto}>Cerrar Reproductor</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>


        {/* =============================================================== */}
        {/* MODAL 3: INVITACIÓN DE GALA NAVIDEÑA (CINEMÁTICA CON NIEVE)       */}
        {/* =============================================================== */}
        <Modal
          visible={modalNavidadVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalNavidadVisible(false)}
        >
          <View style={styles.modalNavidadOverlay}>
            <Animated.View
              style={[
                styles.cardModalNavidad,
                {
                  transform: [
                    { scale: animBrillo },
                    {
                      translateY: animNieve.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-4, 4],
                      }),
                    },
                  ],
                },
              ]}
            >
              {/* COPOS DE NIEVE FLOTANTES EN CABECERA */}
              <Animated.View
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 16,
                  flexDirection: 'row',
                  gap: 8,
                  zIndex: 10,
                  transform: [
                    {
                      translateY: animNieve.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-6, 6],
                      }),
                    },
                  ],
                }}
              >
                <Text style={{ fontSize: 18 }}>❄️</Text>
                <Text style={{ fontSize: 22 }}>✨</Text>
                <Text style={{ fontSize: 16 }}>❄️</Text>
              </Animated.View>

              {/* CABECERA FESTIVA CON MOÑO Y BADGE OFICIAL */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Text style={{ fontSize: 26 }}>🎀</Text>
                <View style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', borderWidth: 1, borderColor: '#DC2626', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 }}>
                  <Text style={{ color: '#F87171', fontWeight: 'bold', fontSize: 11, letterSpacing: 1 }}>
                    {configNavidad.empresa}
                  </Text>
                </View>
                <Text style={{ fontSize: 26 }}>🎄</Text>
              </View>

              {/* IMAGEN OFICIAL NUEVO LEÓN CON ANIMACIÓN DE MARCO DORADO */}
              <ScrollView style={{ maxHeight: 420, width: '100%' }} showsVerticalScrollIndicator={false}>
                <View style={styles.contenedorImagenInvitacionAnimada}>
                  <Image
                    source={{ uri: INVITACION_NUEVO_LEON_BASE64 }}
                    style={styles.imagenInvitacionOficialModal}
                    resizeMode="contain"
                  />
                </View>

                {/* DETALLES DE LOGÍSTICA & SEDE */}
                <View style={[styles.cajaDetallesNavidad, { marginTop: 10, marginBottom: 10 }]}>
                  <View style={styles.filaDetalleNavidad}>
                    <Ionicons name="calendar" size={17} color="#FBBF24" />
                    <Text style={styles.textoDetalleNavidad}>
                      <Text style={{ fontWeight: 'bold', color: '#FBBF24' }}>Fecha: </Text>
                      {configNavidad.fecha} • {configNavidad.horario}
                    </Text>
                  </View>

                  <View style={styles.filaDetalleNavidad}>
                    <Ionicons name="location" size={17} color="#34D399" />
                    <Text style={styles.textoDetalleNavidad}>
                      <Text style={{ fontWeight: 'bold', color: '#34D399' }}>Lugar: </Text>
                      {configNavidad.lugar}
                    </Text>
                  </View>

                  <View style={[styles.filaDetalleNavidad, { marginBottom: 0 }]}>
                    <Ionicons name="navigate-outline" size={17} color="#38BDF8" />
                    <Text style={styles.textoDetalleNavidad}>
                      <Text style={{ fontWeight: 'bold', color: '#38BDF8' }}>Dirección: </Text>
                      {configNavidad.direccion}
                    </Text>
                  </View>
                </View>
              </ScrollView>

              {/* BOTONES DE ACCIÓN: MAPA / ASISTENCIA / CERRAR */}
              <View style={{ flexDirection: 'row', gap: 8, width: '100%', marginTop: 8 }}>
                <TouchableOpacity
                  style={[styles.btnMapsNavidad, { flex: 1, paddingVertical: 11 }]}
                  activeOpacity={0.85}
                  onPress={abrirUbicacionSalon}
                >
                  <Ionicons name="map" size={17} color="#34D399" />
                  <Text style={[styles.btnMapsNavidadTexto, { fontSize: 12 }]}>Google Maps</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    flex: 1.2,
                    backgroundColor: '#10B981',
                    paddingVertical: 11,
                    borderRadius: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                  activeOpacity={0.8}
                  onPress={() => {
                    setModalNavidadVisible(false);
                    confirmarAsistenciaNavidad();
                  }}
                >
                  <Ionicons name="checkmark-circle" size={17} color="#FFFFFF" />
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 }}>¡Ahí estaré!</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    flex: 0.7,
                    backgroundColor: '#334155',
                    paddingVertical: 11,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  activeOpacity={0.8}
                  onPress={() => setModalNavidadVisible(false)}
                >
                  <Text style={{ color: '#E2E8F0', fontWeight: 'bold', fontSize: 12 }}>Cerrar</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </Modal>

        {/* =============================================================== */}
        {/* MODAL 4: MATRIZ DE PERMISOS INSTITUCIONAL (RBAC)                 */}
        {/* =============================================================== */}
        <Modal
          visible={modalPermisosVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalPermisosVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View>
                  <Text style={styles.modalTitulo}>Matriz de Permisos & Jerarquía</Text>
                  <Text style={styles.modalSub}>
                    {usuarioActivo?.nombre} • #{usuarioActivo?.nomina} ({usuarioActivo?.rol})
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setModalPermisosVisible(false)}>
                  <Text style={{ color: '#94a3b8', fontSize: 20 }}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 380 }}>
                {[
                  {
                    modulo: '📢 Pizarrón PCM & Mural Comunitario',
                    estado: '✅ Habilitado',
                    color: '#4ade80',
                    desc: 'Consulta general de avisos, felicitaciones y clasificados.',
                  },
                  {
                    modulo: '🛠️ Taller de Mantenimiento',
                    estado: esAlmacen ? '❌ Restringido' : esProgramador ? '👁️ Solo Consulta' : usuarioActivo?.rol === 'OPERADOR' ? '📝 Solicitud de Falla' : '✅ Habilitado',
                    color: esAlmacen ? '#f87171' : usuarioActivo?.rol === 'OPERADOR' ? '#38bdf8' : '#4ade80',
                    desc: 'Ejecución técnica de las 5 etapas y cronómetro en planta.',
                  },
                  {
                    modulo: '🏭 Almacén General Multi-Planta',
                    estado: usuarioActivo?.rol === 'OPERADOR' ? '👁️ Consulta Básica' : '✅ Habilitado',
                    color: '#4ade80',
                    desc: 'Consulta de stock en las 6 sedes de PCM.',
                  },
                  {
                    modulo: '♻️ Almacén Alterno (Sobrantes)',
                    estado: esAlmacen || esAdmin ? '✅ Gestión Total' : '👁️ Consulta y Carrito',
                    color: '#4ade80',
                    desc: 'Altas, codificación, ajustes y surtido con descuento.',
                  },
                  {
                    modulo: '🛡️ Seguridad Industrial (EHS)',
                    estado: '✅ Reporte Abierto',
                    color: '#4ade80',
                    desc: 'Notificación de condiciones inseguras y protocolo Cero Incidentes.',
                  },
                ].map((item, idx) => (
                  <View key={idx} style={styles.filaPermisoItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.nombreModuloPermiso}>{item.modulo}</Text>
                      <Text style={styles.descPermisoModulo}>{item.desc}</Text>
                    </View>
                    <View style={[styles.tagPermisoEstado, { borderColor: item.color }]}>
                      <Text style={{ color: item.color, fontSize: 11, fontWeight: 'bold' }}>{item.estado}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity
                style={[styles.btnModal, { backgroundColor: '#0284c7', marginTop: 14 }]}
                onPress={() => setModalPermisosVisible(false)}
              >
                <Text style={styles.btnModalTexto}>Entendido</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* =============================================================== */}
        {/* MODAL 5: SELECTOR DE ROL RÁPIDO (CAMBIAR SESIÓN ACTIVA)         */}
        {/* =============================================================== */}
        <Modal
          visible={modalCambioRolVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalCambioRolVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardRoles}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTituloRoles}>CAMBIAR SESIÓN ACTIVA</Text>
                <TouchableOpacity onPress={() => setModalCambioRolVisible(false)}>
                  <Ionicons name="close" size={22} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubRoles}>
                Selecciona el perfil para evaluar los permisos y pantallas de la app:
              </Text>

              {USUARIOS_ROLES.map((u) => {
                const seleccionado = u.id === usuarioActivo?.id;
                return (
                  <TouchableOpacity
                    key={u.id}
                    style={[styles.itemRolModal, seleccionado && styles.itemRolModalActivo]}
                    onPress={() => {
                      setUsuarioActivo(u);
                      setModalCambioRolVisible(false);
                      Alert.alert('Sesión Actualizada', `Ahora operas como: ${u.nombre} (${u.rolLabel || u.rolCorto})`);
                    }}
                  >
                    <View style={[styles.iconoRolCirculo, { backgroundColor: u.color }]}>
                      <Ionicons name={u.icono} size={20} color="#0B132B" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.nombreRolModal}>{u.nombre}</Text>
                      <Text style={styles.cargoRolModal}>
                        {u.rolLabel || u.rolCorto} • Nómina #{u.nomina}
                      </Text>
                    </View>
                    {seleccionado && <Ionicons name="checkmark-circle" size={22} color={u.color} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  if (vistaActual === 'TALLER_MANTENIMIENTO') {
    // Pestañas visibles según rol:
    // Técnico: únicamente Tablero (0) y Ejecución y HH (3)
    // Otros roles: Tablero (0), Solicitud (1), LOTO (2), Ejecución & HH (3), Cierre (4)
    const tabsVisibles = usuarioActivo?.rol === 'TECNICO'
      ? [
          { id: 0, label: '0. Tablero', icon: 'grid-outline' },
          { id: 3, label: '3. Ejecución y HH', icon: 'speedometer-outline' },
        ]
      : [
          { id: 0, label: '0. Tablero', icon: 'grid-outline' },
          { id: 1, label: '1. Solicitud', icon: 'document-text-outline' },
          { id: 2, label: '2. LOTO', icon: 'shield-lock-outline' },
          { id: 3, label: '3. Ejecución y HH', icon: 'speedometer-outline' },
          { id: 4, label: '4. Cierre', icon: 'checkmark-done-circle-outline' },
        ];

    // Permisos en la etapa actual
    const esProgramador = usuarioActivo?.rol === 'PROGRAMADOR' || usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const esSegurista = usuarioActivo?.rol === 'SEGURISTA' || usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const esTecnicoCasado = !ordenActual?.tecnicoAsignado || ordenActual?.tecnicoAsignado?.nomina === usuarioActivo?.nomina || usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const esSolicitanteAutorizado = usuarioActivo?.nomina === ordenActual?.solicitanteAsignado?.nomina || usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';

    // Estado visual actual de la orden
    const cfgEstado = CONFIG_ESTADOS_AVANCE[ordenActual?.estadoAvance] || CONFIG_ESTADOS_AVANCE.SOLICITADA;

    return (
      <SafeAreaView style={styles.contenedorApp}>
        <StatusBar barStyle="light-content" backgroundColor="#0B132B" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>📐 Taller de Operaciones</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* =================================================================== */}
        {/* ENCABEZADO SUPERIOR: MARCA PCM + SELECTOR DE SESIÓN ACTIVA         */}
        {/* =================================================================== */}
        <View style={styles.headerApp}>
          <View style={styles.marcaContainer}>
            
            <View style={styles.badgeMarcaPcm}>
              <Text style={styles.badgeMarcaTexto}>PCM</Text>
            </View>
            <View>
              <Text style={styles.headerTitulo}>PCM NEXO</Text>
              <Text style={styles.headerSubtitulo}>Bitácora de Operaciones & Taller</Text>
            </View>
          </View>

          {/* SELECTOR RÁPIDO DE ROL ENCABEZADO */}
          <TouchableOpacity
            style={styles.btnSelectorRolHeader}
            activeOpacity={0.8}
            onPress={() => setModalCambioRolVisible(true)}
          >
            <Ionicons name={usuarioActivo.icono} size={16} color={usuarioActivo.color} />
            <View style={{ marginLeft: 6 }}>
              <Text style={[styles.textoRolHeader, { color: usuarioActivo.color }]}>
                {usuarioActivo.rolCorto}
              </Text>
              <Text style={styles.textoNominaHeader}>#{usuarioActivo.nomina} ▾</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* =================================================================== */}
        {/* BARRA DE NAVEGACIÓN DE ETAPAS (TABS DINÁMICOS POR ROL)              */}
        {/* =================================================================== */}
        <View style={styles.barraEtapas}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollBarraEtapas}>
            {tabsVisibles.map((tab) => {
              const activo = etapaPantalla === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.btnTabEtapa, activo && styles.btnTabEtapaActivo]}
                  onPress={() => setEtapaPantalla(tab.id)}
                >
                  <Ionicons
                    name={tab.icon}
                    size={14}
                    color={activo ? '#00A8E8' : '#8D99AE'}
                    style={{ marginRight: 4 }}
                  />
                  <Text style={[styles.textoTabEtapa, activo && styles.textoTabEtapaActivo]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* =================================================================== */}
        {/* CARROUSEL DE ORDEN ACTIVA (VISIBLE EN ETAPAS 1 A 4)                 */}
        {/* =================================================================== */}
        {etapaPantalla !== 0 && (
          <View style={styles.barraSelectorOT}>
            <Text style={styles.labelSelectorOT}>ORDEN SELECCIONADA:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {ordenes.map((ord) => {
                const esActiva = ord.id === ordenActual.id;
                const cfg = CONFIG_ESTADOS_AVANCE[ord.estadoAvance] || CONFIG_ESTADOS_AVANCE.SOLICITADA;
                return (
                  <TouchableOpacity
                    key={ord.id}
                    style={[styles.chipOT, esActiva && styles.chipOTActivo, { borderColor: cfg.borde }]}
                    onPress={() => setOrdenSeleccionada(ord)}
                  >
                    <Ionicons name={cfg.icono} size={12} color={cfg.color} style={{ marginRight: 4 }} />
                    <Text style={[styles.chipOTTexto, esActiva && styles.chipOTTextoActivo]}>
                      {ord.tag} ({cfg.label})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* =================================================================== */}
        {/* PANTALLA 0: TABLERO GENERAL DE ÓRDENES                              */}
        {/* =================================================================== */}
        {etapaPantalla === 0 && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>

          {/* BANNER ANIMADO DEL FESTEJO NAVIDEÑO PCM 2026 */}
          <Animated.View
            style={[
              styles.cardNavidenaDestacada,
              {
                transform: [{ scale: animBrillo }],
              },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <View style={styles.badgeNavidenoPill}>
                <Ionicons name="snow-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 11 }}>DICIEMBRE 2026 • PCM</Text>
              </View>
              <Text style={{ color: '#FDE047', fontSize: 13, fontWeight: 'bold' }}>❄️ ¡Temporada Navideña!</Text>
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 }}>
              🎄 Gran Festejo y Posada Navideña de Planta
            </Text>
            <Text style={{ color: '#CBD5E1', fontSize: 12, lineHeight: 18, marginBottom: 10 }}>
              Ya está disponible la invitación formal para todos los colaboradores de PCM Papel y Empaque. Convivencia, rifa de regalos y cena de fin de año.
            </Text>
            <TouchableOpacity
              style={[styles.btnVerInvitacionNavidad, { alignSelf: 'flex-start', marginTop: 0 }]}
              activeOpacity={0.85}
              onPress={() => setModalNavidadVisible(true)}
            >
              <Ionicons name="gift" size={17} color="#FDE047" />
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 }}>
                🎁 Abrir Invitación Animada
              </Text>
            </TouchableOpacity>
          </Animated.View>

            {/* KPIS DE OPERACIONES */}
            <View style={styles.filaKPIs}>
              <View style={[styles.cardKPI, { borderLeftColor: '#00A8E8' }]}>
                <Text style={styles.kpiNumero}>{kpisTablero.total}</Text>
                <Text style={styles.kpiLabel}>Total OTs</Text>
              </View>
              <View style={[styles.cardKPI, { borderLeftColor: '#F59E0B' }]}>
                <Text style={styles.kpiNumero}>{kpisTablero.enProceso}</Text>
                <Text style={styles.kpiLabel}>En Proceso</Text>
              </View>
              <View style={[styles.cardKPI, { borderLeftColor: '#059669' }]}>
                <Text style={styles.kpiNumero}>{kpisTablero.conformes}</Text>
                <Text style={styles.kpiLabel}>Conformes</Text>
              </View>
            </View>

            {/* ALERTA VISUAL DE OTS CERRADAS CON PENDIENTES */}
            {ordenes.some((o) => o.cierre?.condicionEntrega === 'PENDIENTES') && (
              <View style={styles.bannerAlertaPendientes}>
                <Ionicons name="warning" size={20} color="#FFD166" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerAlertaPendientesTitulo}>ALERTA DE EQUIPOS CON CONDICIONAMIENTO:</Text>
                  <Text style={styles.bannerAlertaPendientesTexto}>
                    Existen OTs concluidas como "Operativas con Pendientes". Requieren seguimiento de refacciones o rectificación programada.
                  </Text>
                </View>
              </View>
            )}

            {/* FILTROS POR ESPECIALIDAD DINÁMICA */}
            <View style={styles.contenedorFiltros}>
              <Text style={styles.labelFiltros}>FILTRAR POR ESPECIALIDAD TÉCNICA:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFiltros}>
                {['TODAS', ...especialidades].map((esp) => {
                  const seleccionado = filtroEspecialidadTablero === esp;
                  return (
                    <TouchableOpacity
                      key={esp}
                      style={[styles.btnFiltro, seleccionado && styles.btnFiltroActivo]}
                      onPress={() => setFiltroEspecialidadTablero(esp)}
                    >
                      <Text style={[styles.textoFiltro, seleccionado && styles.textoFiltroActivo]}>
                        {esp}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* BOTÓN NUEVA SOLICITUD DE ORDEN DE TRABAJO */}
            {/* Habilitado ÚNICAMENTE si el usuario es Personal de Programación (#1150) o Admin */}
            <TouchableOpacity
              style={[
                styles.btnNuevaOT,
                !esProgramador && { backgroundColor: '#1C2541', borderColor: '#3A506B', opacity: 0.7 },
              ]}
              activeOpacity={0.85}
              onPress={() => {
                if (!esProgramador) {
                  Alert.alert(
                    '🔒 Acceso Restringido',
                    'Únicamente el Personal de Programación (#1150) está facultado para dar de alta nuevas solicitudes de trabajo.'
                  );
                  return;
                }
                setFormTag('');
                setFormArea('');
                setFormFalla('');
                setFormCondicion('');
                setEtapaPantalla(1); // Navegar a Solicitud
              }}
            >
              <Ionicons
                name={esProgramador ? 'add-circle-outline' : 'lock-closed-outline'}
                size={20}
                color={esProgramador ? '#ffffff' : '#8D99AE'}
                style={{ marginRight: 8 }}
              />
              <Text style={[styles.btnNuevaOTTexto, !esProgramador && { color: '#8D99AE' }]}>
                {esProgramador ? '+ NUEVA ORDEN DE TRABAJO (OT)' : '🔒 + Nueva OT (Solo Personal de Programación #1150)'}
              </Text>
            </TouchableOpacity>

            {/* LISTA DINÁMICA DE ÓRDENES CON LOS 5 ESTADOS VISUALES */}
            <Text style={styles.subtituloTablero}>
              Órdenes de Trabajo en Planta ({ordenesFiltradasTablero.length}):
            </Text>

            {ordenesFiltradasTablero.map((ord) => {
              const cfg = CONFIG_ESTADOS_AVANCE[ord.estadoAvance] || CONFIG_ESTADOS_AVANCE.SOLICITADA;
              const tienePendientes = ord.cierre?.condicionEntrega === 'PENDIENTES';
              const cronoSegs = ord.cronometro?.segundosTotales || 0;
              const cronoCorriendo = ord.cronometro?.activo || false;

              return (
                <View
                  key={ord.id}
                  style={[
                    styles.cardOT,
                    { borderLeftColor: cfg.color, borderLeftWidth: 4, borderColor: cfg.borde },
                  ]}
                >
                  {/* CABECERA DE LA TARJETA CON BADGE DE ESTADO */}
                  <View style={styles.cardOTHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardOTTag}>{ord.tag}</Text>
                      <Text style={styles.cardOTId}>{ord.id} • {ord.area}</Text>
                    </View>
                    <View style={[styles.badgeEstadoGeneral, { backgroundColor: cfg.fondo, borderColor: cfg.borde }]}>
                      <Ionicons name={cfg.icono} size={12} color={cfg.color} style={{ marginRight: 4 }} />
                      <Text style={[styles.badgeEstadoGeneralTexto, { color: cfg.color }]}>
                        {cfg.label}
                      </Text>
                    </View>
                  </View>

                  {/* ALERTA DE PENDIENTES SI APLICA */}
                  {tienePendientes && (
                    <View style={styles.cajaAlertaCardOT}>
                      <Ionicons name="warning-outline" size={14} color="#FFD166" />
                      <Text style={styles.cajaAlertaCardOTTexto}>
                        Concluida con pendientes: {ord.cierre.comentarioPendientes}
                      </Text>
                    </View>
                  )}

                  {/* DETALLES DE FALLA Y ESPECIALIDAD */}
                  <Text style={styles.cardOTFalla} numberOfLines={2}>
                    📝 {ord.falla}
                  </Text>

                  {/* CINTILLO DEL CRONÓMETRO INDIVIDUAL DE ESTA OT */}
                  <View style={styles.cintilloCronoIndividualOT}>
                    <Ionicons name="stopwatch-outline" size={14} color={cronoCorriendo ? '#06D6A0' : '#8D99AE'} />
                    <Text style={styles.cintilloCronoIndividualTexto}>
                      Tiempo OT: <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>{formatearHHMMSS(cronoSegs)}</Text>{' '}
                      {cronoCorriendo ? '🟢 (En curso)' : '⏸️ (Detenido)'}
                    </Text>
                  </View>

                  {/* INFORMACIÓN DE RESPONSABLES (SOLICITANTE, TÉCNICO, SEGURISTA) */}
                  <View style={styles.cardOTFooter}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardOTResponsableTexto}>
                        👤 Solicitante: {ord.solicitanteAsignado?.nombre || ord.solicitanteOriginal?.nombre}
                        {ord.historialRelevos?.length > 0 ? ' (Relevo)' : ''}
                      </Text>
                      <Text style={styles.cardOTResponsableTexto}>
                        🛠️ Técnico: {ord.tecnicoAsignado?.nombre || 'Sin asignar'}
                      </Text>
                    </View>

                    {/* BOTÓN DE ACCIÓN SEGÚN EL ROL */}
                    <TouchableOpacity
                      style={styles.btnAbrirOTCard}
                      onPress={() => {
                        setOrdenSeleccionada(ord);
                        if (usuarioActivo?.rol === 'TECNICO') {
                          setEtapaPantalla(3); // El técnico va directo a Ejecución y HH
                        } else {
                          setEtapaPantalla(ord.etapaActual || 1);
                        }
                      }}
                    >
                      <Text style={styles.btnAbrirOTCardTexto}>
                        {usuarioActivo?.rol === 'TECNICO' ? 'Ejecución ➔' : 'Abrir ➔'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}

        {/* =================================================================== */}
        {/* PANTALLA 1: SOLICITUD DE SERVICIO (RECEPCIÓN)                       */}
        {/* =================================================================== */}
        {etapaPantalla === 1 && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* CONTROL DE PRIVILEGIOS: SOLO PROGRAMACIÓN PUEDE EDITAR */}
            {!esProgramador && (
              <View style={styles.bannerModoLectura}>
                <Ionicons name="lock-closed" size={18} color="#FFD166" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerModoLecturaTitulo}>MODO SOLO LECTURA ACTIVADO:</Text>
                  <Text style={styles.bannerModoLecturaTexto}>
                    Únicamente el Personal de Programación (#1150) está facultado para dar de alta y editar solicitudes. Tu perfil actual solo tiene permisos de consulta.
                  </Text>
                </View>
              </View>
            )}

            {/* ESTATUS DE AVANCE EN PLANTA (NOTIFICACIÓN DE SEGURIDAD) */}
            {ordenActual?.seguridadLOTO?.informadoSegurista && (
              <View style={styles.bannerAvanceSeguridad}>
                <Ionicons name="shield-checkmark" size={18} color="#06D6A0" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerAvanceSeguridadTitulo}>AVANCE DE SEGURIDAD INDUSTRIAL:</Text>
                  <Text style={styles.bannerAvanceSeguridadTexto}>
                    El técnico ya notificó el Permiso {ordenActual.seguridadLOTO.permisoTrabajo}. En espera de validación de libranza por el Segurista en {ordenActual.seguridadLOTO.ubicacionEncuentro}.
                  </Text>
                </View>
              </View>
            )}

            {/* FORMULARIO DE SOLICITUD */}
            <View style={styles.cardFormulario}>
              <Text style={styles.tituloSeccion}>Etapa 1: Solicitud de Servicio (Recepción)</Text>
              <Text style={styles.subtituloSeccionTexto}>
                Información del activo reportado para ingreso a mantenimiento.
              </Text>

              <Text style={styles.labelCampo}>TAG DEL EQUIPO / INSTRUMENTO *</Text>
              <TextInput
                style={[styles.inputTexto, !esProgramador && styles.inputBloqueado]}
                placeholder="Ej: FIT-102_CALDERA3"
                placeholderTextColor="#8D99AE"
                editable={esProgramador}
                value={esProgramador ? formTag : ordenActual?.tag}
                onChangeText={setFormTag}
              />

              <Text style={styles.labelCampo}>ÁREA SOLICITANTE DE PLANTA *</Text>
              <TextInput
                style={[styles.inputTexto, !esProgramador && styles.inputBloqueado]}
                placeholder="Ej: Generación de Vapor / Máquina MP-1"
                placeholderTextColor="#8D99AE"
                editable={esProgramador}
                value={esProgramador ? formArea : ordenActual?.area}
                onChangeText={setFormArea}
              />

              {/* SELECTOR DINÁMICO DE ESPECIALIDAD */}
              <Text style={styles.labelCampo}>ESPECIALIDAD TÉCNICA REQUERIDA *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                {especialidades.map((esp) => {
                  const seleccionada = (esProgramador ? formEspecialidad : ordenActual?.especialidad) === esp;
                  return (
                    <TouchableOpacity
                      key={esp}
                      disabled={!esProgramador}
                      style={[styles.chipEspecialidad, seleccionada && styles.chipEspecialidadActiva]}
                      onPress={() => setFormEspecialidad(esp)}
                    >
                      <Text style={[styles.chipEspecialidadTexto, seleccionada && styles.chipEspecialidadTextoActivo]}>
                        {esp}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* BARRA PARA ADICIONAR NUEVA ESPECIALIDAD EN TIEMPO REAL */}
              {esProgramador && (
                <View style={styles.filaAdicionarEspecialidad}>
                  <TextInput
                    style={styles.inputAdicionarEspecialidad}
                    placeholder="Escribir nueva disciplina técnica..."
                    placeholderTextColor="#8D99AE"
                    value={nuevaEspecialidadInput}
                    onChangeText={setNuevaEspecialidadInput}
                  />
                  <TouchableOpacity style={styles.btnAdicionarEspecialidad} onPress={agregarEspecialidad}>
                    <Ionicons name="add" size={18} color="#ffffff" />
                    <Text style={styles.btnAdicionarEspecialidadTexto}>+</Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text style={styles.labelCampo}>DESCRIPCIÓN DE LA FALLA O MOTIVO DE INGRESO *</Text>
              <TextInput
                style={[styles.inputTextoMultilinea, !esProgramador && styles.inputBloqueado]}
                placeholder="Detalla la avería observada, síntomas en piso o necesidad de calibración..."
                placeholderTextColor="#8D99AE"
                multiline
                numberOfLines={3}
                editable={esProgramador}
                value={esProgramador ? formFalla : ordenActual?.falla}
                onChangeText={setFormFalla}
              />

              <Text style={styles.labelCampo}>CONDICIÓN FÍSICA DE RECEPCIÓN</Text>
              <TextInput
                style={[styles.inputTexto, !esProgramador && styles.inputBloqueado]}
                placeholder="Ej. Desmontado en banco, limpio con cables completos"
                placeholderTextColor="#8D99AE"
                editable={esProgramador}
                value={esProgramador ? formCondicion : ordenActual?.condicionRecepcion}
                onChangeText={setFormCondicion}
              />

              <Text style={styles.labelCampo}>NIVEL DE PRIORIDAD OPERATIVA</Text>
              <View style={styles.filaPrioridades}>
                {['Baja', 'Media', 'Alta'].map((prio) => {
                  const activa = (esProgramador ? formPrioridad : ordenActual?.prioridad) === prio;
                  const colorPrio = prio === 'Alta' ? '#EF476F' : prio === 'Media' ? '#FFD166' : '#06D6A0';
                  return (
                    <TouchableOpacity
                      key={prio}
                      disabled={!esProgramador}
                      style={[styles.btnPrioridad, activa && { backgroundColor: colorPrio, borderColor: colorPrio }]}
                      onPress={() => setFormPrioridad(prio)}
                    >
                      <Text style={[styles.btnPrioridadTexto, activa && { color: '#0B132B', fontWeight: 'bold' }]}>
                        {prio}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* BOTÓN GENERAR OT (SOLO PROGRAMACIÓN) */}
              {esProgramador && (
                <TouchableOpacity style={styles.btnAccionPrincipalVerde} activeOpacity={0.85} onPress={generarNuevaOT}>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#0B132B" style={{ marginRight: 8 }} />
                  <Text style={styles.btnAccionPrincipalVerdeTexto}>
                    GENERAR OT Y APROBAR POR PROGRAMACIÓN
                  </Text>
                </TouchableOpacity>
              )}

              {/* AUDITORÍA VISUAL DEL SOLICITANTE */}
              <RecuadroAuditoria
                titulo="SOLICITUD FORMAL DE LA OT"
                responsable={ordenActual?.solicitanteOriginal?.nombre}
                nomina={ordenActual?.solicitanteOriginal?.nomina}
                rol={ordenActual?.solicitanteOriginal?.rol}
                fechaHora={ordenActual?.solicitanteOriginal?.fechaHora}
              />
            </View>
          </ScrollView>
        )}

        {/* =================================================================== */}
        {/* PANTALLA 2: SEGURIDAD INDUSTRIAL, PERMISO & LOTO                    */}
        {/* =================================================================== */}
        {etapaPantalla === 2 && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* CONTROL DE PRIVILEGIOS: SOLO SEGURISTA PUEDE VALIDAR */}
            {!esSegurista && (
              <View style={styles.bannerModoLectura}>
                <Ionicons name="lock-closed" size={18} color="#FFD166" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerModoLecturaTitulo}>MODO SOLO LECTURA ACTIVADO:</Text>
                  <Text style={styles.bannerModoLecturaTexto}>
                    Únicamente el Segurista / EHS (#1012) está facultado para certificar los doble checks de desenergización física.
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.cardFormulario}>
              <Text style={styles.tituloSeccion}>Etapa 2: Validación LOTO & Permiso de Trabajo</Text>
              <Text style={styles.subtituloSeccionTexto}>
                El Segurista verifica y valida los parámetros de seguridad ingresados por el técnico antes de liberar el equipo.
              </Text>

              {/* DATOS PRECARGADOS DESDE EJECUCIÓN Y HH */}
              <View style={styles.cajaDatosPrecargadosSeguridad}>
                <Text style={styles.labelPrecargado}>📄 NÚMERO DE PERMISO DE TRABAJO:</Text>
                <Text style={styles.valorPrecargado}>{ordenActual?.seguridadLOTO?.permisoTrabajo || 'No especificado aún'}</Text>

                <Text style={[styles.labelPrecargado, { marginTop: 8 }]}>📍 PUNTO DE ENCUENTRO CON SEGURISTA:</Text>
                <Text style={styles.valorPrecargado}>{ordenActual?.seguridadLOTO?.ubicacionEncuentro || 'No especificado aún'}</Text>

                <Text style={[styles.labelPrecargado, { marginTop: 8 }]}>⚠️ ANÁLISIS PREVIO DE RIESGOS (APR):</Text>
                <Text style={styles.valorPrecargado}>{ordenActual?.seguridadLOTO?.aprRiesgos || 'No especificado aún'}</Text>
              </View>

              {/* MATRIZ DE LAS 7 ENERGÍAS CON CASILLAS DE DOBLE CHECK EXCLUSIVAS DEL SEGURISTA */}
              <Text style={[styles.labelCampo, { marginTop: 14 }]}>
                VALIDACIÓN DE LAS 7 ENERGÍAS INDUSTRIALES (DOBLE CHECK DEL SEGURISTA):
              </Text>
              <Text style={styles.subtituloChecklist}>
                Confirma la verificación física en sitio de cada energía:
              </Text>

              {LISTA_7_ENERGIAS.map((item) => {
                const seleccionTecnico = ordenActual?.seguridadLOTO?.energias?.[item.id] || 'NO_APLICA';
                const verificadoSegurista = lotoDobleChecksSegurista[item.id] || false;
                const esBloqueo = seleccionTecnico === 'BLOQUEAR';

                return (
                  <View key={item.id} style={styles.filaEnergiaDobleCheck}>
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={styles.nombreEnergia}>{item.nombre}</Text>
                      <Text style={styles.descEnergia}>{item.desc}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <Text style={{ color: '#8D99AE', fontSize: 11 }}>Técnico indicó: </Text>
                        <Text style={{ color: esBloqueo ? '#EF476F' : '#06D6A0', fontWeight: 'bold', fontSize: 11 }}>
                          {esBloqueo ? '🔒 BLOQUEAR' : '⚪ NO APLICA'}
                        </Text>
                      </View>
                    </View>

                    {/* BOTÓN DOBLE CHECK DEL SEGURISTA */}
                    <TouchableOpacity
                      disabled={!esSegurista}
                      style={[
                        styles.btnDobleCheckSegurista,
                        verificadoSegurista && styles.btnDobleCheckSeguristaActivo,
                        !esSegurista && { opacity: 0.7 },
                      ]}
                      onPress={() => alternarDobleCheckSegurista(item.id)}
                    >
                      <Ionicons
                        name={verificadoSegurista ? 'checkmark-circle' : 'ellipse-outline'}
                        size={20}
                        color={verificadoSegurista ? '#06D6A0' : '#8D99AE'}
                      />
                      <Text
                        style={[
                          styles.textoDobleCheckSegurista,
                          verificadoSegurista && styles.textoDobleCheckSeguristaActivo,
                        ]}
                      >
                        {verificadoSegurista ? 'Verificado en Sitio' : 'Pendiente Doble Check'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}

              {/* BOTONES DE ACCIÓN PARA EL SEGURISTA */}
              {esSegurista && (
                <View style={{ marginTop: 14 }}>
                  <TouchableOpacity
                    style={styles.btnAccionPrincipalVerde}
                    activeOpacity={0.85}
                    onPress={autorizarLotoSegurista}
                  >
                    <Ionicons name="shield-checkmark" size={20} color="#0B132B" style={{ marginRight: 8 }} />
                    <Text style={styles.btnAccionPrincipalVerdeTexto}>
                      VALIDAR PROTOCOLO LOTO Y ASEGURAR EQUIPO
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.btnSolicitarCorreccion}
                    onPress={solicitarCorreccionSegurista}
                  >
                    <Ionicons name="alert-circle-outline" size={16} color="#FFD166" style={{ marginRight: 6 }} />
                    <Text style={styles.btnSolicitarCorreccionTexto}>
                      Solicitar Corrección / Desbloquear Campos al Técnico
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* AUDITORÍA VISUAL DEL SEGURISTA */}
              <RecuadroAuditoria
                titulo="CERTIFICACIÓN LOTO & LIBRANZA EHS"
                responsable={ordenActual?.seguridadLOTO?.auditoriaSegurista?.nombre || 'Laura Gómez'}
                nomina={ordenActual?.seguridadLOTO?.auditoriaSegurista?.nomina || '1012'}
                rol="Segurista / EHS"
                fechaHora={ordenActual?.seguridadLOTO?.auditoriaSegurista?.fechaHora}
              />
            </View>
          </ScrollView>
        )}

        {/* =================================================================== */}
        {/* PANTALLA 3: EJECUCIÓN TÉCNICA, CRONÓMETRO DE HH & MATERIALES       */}
        {/* =================================================================== */}
        {etapaPantalla === 3 && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* CONTROL DE PRIVILEGIOS: SOLO TÉCNICO CASADO PUEDE OPERAR */}
            {!esTecnicoCasado && (
              <View style={styles.bannerModoLectura}>
                <Ionicons name="lock-closed" size={18} color="#FFD166" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerModoLecturaTitulo}>ORDEN ASIGNADA A OTRO ESPECIALISTA:</Text>
                  <Text style={styles.bannerModoLecturaTexto}>
                    Esta OT está casada con {ordenActual?.tecnicoAsignado?.nombre} (#{ordenActual?.tecnicoAsignado?.nomina}). Solo el técnico titular puede registrar avances y operar el cronómetro.
                  </Text>
                </View>
              </View>
            )}

            {/* TARJETA CRONÓMETRO INDIVIDUAL DE LA ORDEN DE TRABAJO */}
            <View style={styles.cardCronometroIndividual}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.labelCronometroIndividual}>CRONÓMETRO INDIVIDUAL DE LA ORDEN:</Text>
                <View style={[styles.badgeEstadoOTHeader, { backgroundColor: cfgEstado.fondo, borderColor: cfgEstado.borde }]}>
                  <Text style={[styles.badgeEstadoOTHeaderTexto, { color: cfgEstado.color }]}>
                    {cfgEstado.label}
                  </Text>
                </View>
              </View>

              <Text style={styles.tagCronoGrande}>{ordenActual?.tag}</Text>
              <Text style={styles.relojGrandeIndividual}>
                {formatearHHMMSS(ordenActual?.cronometro?.segundosTotales || 0)}
              </Text>

              <Text style={styles.subtextoCronoIndividual}>
                Técnico Titular: <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>{ordenActual?.tecnicoAsignado?.nombre || 'Carlos Mendoza (#1024)'}</Text>
              </Text>

              {/* BOTÓN INICIAR / PAUSAR ORDEN DE TRABAJO */}
              <TouchableOpacity
                disabled={!esTecnicoCasado}
                style={[
                  styles.btnIniciarOrdenIndividual,
                  ordenActual?.cronometro?.activo && styles.btnPausarOrdenIndividual,
                  !esTecnicoCasado && { opacity: 0.6 },
                ]}
                onPress={() => alternarCronometroIndividualOT(ordenActual.id)}
              >
                <Ionicons
                  name={ordenActual?.cronometro?.activo ? 'pause-circle' : 'play-circle'}
                  size={24}
                  color="#ffffff"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.btnIniciarOrdenIndividualTexto}>
                  {ordenActual?.cronometro?.activo ? 'PAUSAR CRONÓMETRO OT' : 'INICIAR ORDEN DE TRABAJO'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* SECCIÓN A: ACTIVIDADES TÉCNICAS CASADAS A NÓMINA */}
            <View style={styles.cardFormulario}>
              <Text style={styles.tituloSeccion}>Sección A: Actividades & Cronómetro Casado a Nómina</Text>
              <Text style={styles.subtituloSeccionTexto}>
                Cada tarea acumula tiempo y queda vinculada al especialista en turno.
              </Text>

              {/* AGREGAR NUEVA ACTIVIDAD */}
              {esTecnicoCasado && (
                <View style={styles.filaAgregarActividad}>
                  <TextInput
                    style={styles.inputAgregarActividad}
                    placeholder="Descripción de la tarea técnica..."
                    placeholderTextColor="#8D99AE"
                    value={nuevaActividadTexto}
                    onChangeText={setNuevaActividadTexto}
                  />
                  <TouchableOpacity
                    style={styles.btnAgregarActividad}
                    onPress={() => {
                      if (!nuevaActividadTexto.trim()) return;
                      const nueva = {
                        id: `ACT-${Date.now().toString().slice(-4)}`,
                        descripcion: nuevaActividadTexto.trim(),
                        tecnicoNombre: usuarioActivo.nombre,
                        tecnicoNomina: usuarioActivo.nomina,
                        segundos: 0,
                        estado: 'EN_CURSO',
                      };
                      setOrdenes((prev) =>
                        prev.map((ord) => {
                          if (ord.id === ordenActual.id) {
                            return {
                              ...ord,
                              ejecucion: {
                                ...ord.ejecucion,
                                actividades: [...(ord.ejecucion?.actividades || []), nueva],
                              },
                            };
                          }
                          return ord;
                        })
                      );
                      setNuevaActividadTexto('');
                    }}
                  >
                    <Ionicons name="add" size={20} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              )}

              {/* LISTA DE ACTIVIDADES */}
              {(ordenActual?.ejecucion?.actividades || []).map((act) => {
                const esFinalizada = act.estado === 'FINALIZADA';
                return (
                  <View key={act.id} style={styles.cardItemActividad}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actividadDesc}>{act.descripcion}</Text>
                      <Text style={styles.actividadTecnico}>
                        👤 Casado a: {act.tecnicoNombre} (#{act.tecnicoNomina}) • {formatearHHMMSS(act.segundos)} ({formatearDecimalHH(act.segundos)} HH)
                      </Text>
                    </View>
                    <View style={[styles.badgeEstadoAct, esFinalizada ? styles.badgeVerdeAct : styles.badgeAmbarAct]}>
                      <Text style={styles.badgeEstadoActTexto}>{act.estado}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {/* SECCIÓN B: REPORTE TÉCNICO SEGÚN ESPECIALIDAD (IDÉNTICO A VERSIÓN ANTERIOR) */}
            <View style={styles.cardFormulario}>
              <Text style={styles.tituloSeccion}>Sección B: Reporte Técnico ({ordenActual?.especialidad})</Text>

              {ordenActual?.especialidad === 'Instrumentación' ? (
                <View>
                  <Text style={styles.labelCampo}>PATRÓN METROLÓGICO TRAZABLE:</Text>
                  <TextInput
                    style={[styles.inputTexto, !esTecnicoCasado && styles.inputBloqueado]}
                    editable={esTecnicoCasado}
                    value={patronInput}
                    onChangeText={setPatronInput}
                    placeholder="Fluke 754 HART (FLK-754-8921)"
                    placeholderTextColor="#8D99AE"
                  />
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.labelCampo}>ERROR AS-FOUND (%):</Text>
                      <TextInput
                        style={[styles.inputTexto, !esTecnicoCasado && styles.inputBloqueado]}
                        editable={esTecnicoCasado}
                        value={errorAsFoundInput}
                        onChangeText={setErrorAsFoundInput}
                        placeholder="+2.40"
                        placeholderTextColor="#8D99AE"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.labelCampo}>ERROR AS-LEFT (%):</Text>
                      <TextInput
                        style={[styles.inputTexto, !esTecnicoCasado && styles.inputBloqueado]}
                        editable={esTecnicoCasado}
                        value={errorAsLeftInput}
                        onChangeText={setErrorAsLeftInput}
                        placeholder="+0.05"
                        placeholderTextColor="#8D99AE"
                      />
                    </View>
                  </View>
                </View>
              ) : (
                <View>
                  <Text style={styles.labelCampo}>DIAGNÓSTICO TÉCNICO, MEDICIONES Y TRABAJOS EJECUTADOS:</Text>
                  <TextInput
                    style={[styles.inputTextoMultilinea, !esTecnicoCasado && styles.inputBloqueado]}
                    editable={esTecnicoCasado}
                    multiline
                    numberOfLines={4}
                    value={diagnosticoMecanicoInput}
                    onChangeText={setDiagnosticoMecanicoInput}
                    placeholder="Describe los desgastes encontrados, ajustes mecánicos y pruebas realizadas..."
                    placeholderTextColor="#8D99AE"
                  />
                </View>
              )}
            </View>

            {/* SECCIÓN C: MATERIALES CON BUSCADOR DIFUSO (FUZZY SEARCH) */}
            <View style={styles.cardFormulario}>
              <Text style={styles.tituloSeccion}>Sección C: Lista de Refacciones y Materiales Integrada</Text>
              <Text style={styles.subtituloSeccionTexto}>
                Buscador difuso de refacciones (ignora acentos y errores ortográficos).
              </Text>

              {/* BANNER DE COSTOS Y EXPORTACIÓN DE VALES DE LA OT */}
              <View style={styles.bannerCostosMaterialesOT}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tituloGastoMaterialesOT}>
                    💰 TOTAL MATERIALES: ${(ordenActual?.costoMateriales || 0).toLocaleString('es-MX')} MXN
                  </Text>
                  <Text style={styles.subGastoMaterialesOT}>
                    Imputado a: {ordenActual?.cuentaCargo || 'CC-General'} • {ordenActual?.proyecto || 'General'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.btnExportarValesOT}
                  activeOpacity={0.85}
                  onPress={() => abrirReporteValeOT(ordenActual)}
                >
                  <Ionicons name="document-text-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.btnExportarValesOTTexto}>📑 Vales Entregados</Text>
                </TouchableOpacity>
              </View>

              {/* BUSCADOR DIFUSO DE MATERIALES */}
              {esTecnicoCasado && (
                <View style={{ marginBottom: 10 }}>
                  <Text style={styles.labelCampo}>BUSCAR MATERIAL EN CATÁLOGO DE PLANTA:</Text>
                  <TextInput
                    style={styles.inputBuscadorMaterialFuzzy}
                    placeholder="Escribe para autocompletar (ej. oring, viton, skf, swagelok)..."
                    placeholderTextColor="#8D99AE"
                    value={busquedaMaterialQuery}
                    onChangeText={(txt) => {
                      setBusquedaMaterialQuery(txt);
                      setMostrarSugerenciasMaterial(txt.trim().length > 0);
                    }}
                  />

                  {/* SUGERENCIAS FLOTANTES POR FUZZY SEARCH */}
                  {mostrarSugerenciasMaterial && materialesSugeridos.length > 0 && (
                    <View style={styles.cajaSugerenciasMateriales}>
                      {materialesSugeridos.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.itemSugerenciaMaterial}
                          onPress={() => seleccionarSugerenciaMaterial(item)}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemSugerenciaTexto}>{item.nombre}</Text>
                            <Text style={styles.itemSugerenciaCat}>{item.categoria} • Código: {item.id}</Text>
                          </View>
                          <Ionicons name="add-circle" size={20} color="#06D6A0" />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                    <View style={{ flex: 2 }}>
                      <Text style={styles.labelCampo}>MATERIAL SELECCIONADO:</Text>
                      <TextInput
                        style={styles.inputTexto}
                        value={matNombre}
                        onChangeText={setMatNombre}
                        placeholder="Nombre de la refacción..."
                        placeholderTextColor="#8D99AE"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.labelCampo}>CANTIDAD:</Text>
                      <TextInput
                        style={styles.inputTexto}
                        value={matCantidad}
                        onChangeText={setMatCantidad}
                        placeholder="1 PZA"
                        placeholderTextColor="#8D99AE"
                      />
                    </View>
                  </View>

                  <TouchableOpacity style={styles.btnAgregarRefaccionOT} onPress={agregarRefaccion}>
                    <Ionicons name="cart-outline" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.btnAgregarRefaccionOTTexto}>+ AGREGAR MATERIAL A LA OT</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* LISTA DE MATERIALES ASIGNADOS */}
              {(ordenActual?.ejecucion?.materiales || []).map((m, idx) => (
                <View key={m.id || idx} style={styles.filaMaterialAsignado}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.materialNombre}>{m.nombre}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <Text style={styles.materialCodigo}>Código: {m.codigo || m.id} • Cant: {m.cantidad}</Text>
                      {m.subtotal ? (
                        <Text style={{ color: '#10B981', fontSize: 11, fontWeight: 'bold' }}>
                          • ${(m.subtotal).toLocaleString('es-MX')} MXN
                        </Text>
                      ) : null}
                    </View>
                    {m.valeId ? (
                      <Text style={{ color: '#38BDF8', fontSize: 10, marginTop: 2 }}>
                        🏷️ Ref. Vale: {m.valeId} [📍 {m.ubicacion || 'Almacén'}]
                      </Text>
                    ) : null}
                  </View>
                  {esTecnicoCasado && (
                    <TouchableOpacity onPress={() => eliminarRefaccion(m.id)}>
                      <Ionicons name="trash-outline" size={18} color="#EF476F" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {(ordenActual?.ejecucion?.materiales || []).length > 0 && (
                <TouchableOpacity
                  style={[styles.btnExportarValesOT, { marginTop: 10, alignSelf: 'stretch', justifyContent: 'center', backgroundColor: '#0284C7', paddingVertical: 10 }]}
                  activeOpacity={0.85}
                  onPress={() => abrirReporteValeOT(ordenActual)}
                >
                  <Ionicons name="share-social-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.btnExportarValesOTTexto}>
                    📤 Exportar Vale Oficial de Materiales (PDF / WhatsApp / Copiar)
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* FLUJO DE SEGURIDAD (PREVIO A LOTO): PERMISO, UBICACIÓN, ENERGÍAS Y APR */}
            <View style={styles.cardFormularioSeguridadLotoTecnico}>
              <View style={styles.headerTarjetaSeguridad}>
                <Ionicons name="shield-lock" size={20} color="#FFD166" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.tituloTarjetaSeguridad}>
                    Flujo de Seguridad Industrial (Previo a LOTO)
                  </Text>
                  <Text style={styles.subtituloTarjetaSeguridad}>
                    Captura los datos requeridos para solicitar la validación del Segurista en sitio.
                  </Text>
                </View>
              </View>

              {/* AVISO DE MODO SOLO LECTURA CUANDO YA FUE INFORMADO AL SEGURISTA */}
              {ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && (
                <View style={styles.cajaBloqueoSeguridadInfo}>
                  <Ionicons name="lock-closed" size={16} color="#06D6A0" style={{ marginRight: 6 }} />
                  <Text style={styles.cajaBloqueoSeguridadTexto}>
                    Datos informados al Segurista ({ordenActual.seguridadLOTO.auditoriaSegurista?.nombre || 'Laura Gómez'}). Campos en modo solo lectura mientras se valida en sitio.
                  </Text>
                </View>
              )}

              {/* 1. NÚMERO DE PERMISO DE TRABAJO */}
              <Text style={styles.labelCampo}>1. NÚMERO DE PERMISO DE TRABAJO *</Text>
              <TextInput
                style={[styles.inputTexto, ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && styles.inputBloqueado]}
                editable={!ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && esTecnicoCasado}
                placeholder="Ej: PT-2026-0842"
                placeholderTextColor="#8D99AE"
                value={lotoPermisoInput}
                onChangeText={setLotoPermisoInput}
              />

              {/* 2. UBICACIÓN DE ENCUENTRO CON SEGURISTA */}
              <Text style={styles.labelCampo}>2. UBICACIÓN DE ENCUENTRO CON SEGURISTA *</Text>
              <TextInput
                style={[styles.inputTexto, ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && styles.inputBloqueado]}
                editable={!ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && esTecnicoCasado}
                placeholder="Ej: Subestación eléctrica Norte, tablero 4"
                placeholderTextColor="#8D99AE"
                value={lotoUbicacionInput}
                onChangeText={setLotoUbicacionInput}
              />

              {/* 3. BLOQUES DE ENERGÍA */}
              <Text style={styles.labelCampo}>3. MATRIZ DE BLOQUEO DE ENERGÍAS *</Text>
              <Text style={styles.subtituloChecklist}>
                Marca explícitamente "Bloquear" o "No Aplica" en las 7 energías:
              </Text>

              {LISTA_7_ENERGIAS.map((item) => {
                const seleccion = lotoEnergiasInput[item.id];
                const estaBloqueado = ordenActual?.seguridadLOTO?.bloqueadoModoEdicion;

                return (
                  <View key={item.id} style={styles.itemEnergiaTecnico}>
                    <View style={{ flex: 1, paddingRight: 6 }}>
                      <Text style={styles.nombreEnergia}>{item.nombre}</Text>
                      <Text style={styles.descEnergia}>{item.desc}</Text>
                    </View>
                    <View style={styles.filaOpcionesChecklistEnergia}>
                      <TouchableOpacity
                        disabled={estaBloqueado || !esTecnicoCasado}
                        style={[
                          styles.btnOpcionChecklist,
                          seleccion === 'BLOQUEAR' && styles.btnOpcionBloquearActiva,
                          estaBloqueado && { opacity: 0.7 },
                        ]}
                        onPress={() => alternarEnergiaTecnico(item.id, 'BLOQUEAR')}
                      >
                        <Text style={[styles.textoOpcionChecklist, seleccion === 'BLOQUEAR' && { color: '#ffffff', fontWeight: 'bold' }]}>
                          🔒 Bloquear
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        disabled={estaBloqueado || !esTecnicoCasado}
                        style={[
                          styles.btnOpcionChecklist,
                          seleccion === 'NO_APLICA' && styles.btnOpcionNoAplicaActiva,
                          estaBloqueado && { opacity: 0.7 },
                        ]}
                        onPress={() => alternarEnergiaTecnico(item.id, 'NO_APLICA')}
                      >
                        <Text style={[styles.textoOpcionChecklist, seleccion === 'NO_APLICA' && { color: '#ffffff', fontWeight: 'bold' }]}>
                          ⚪ No Aplica
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}

              {/* 4. APR (ANÁLISIS PREVIO DE RIESGOS) */}
              <Text style={[styles.labelCampo, { marginTop: 12 }]}>4. APR (ANÁLISIS PREVIO DE RIESGOS) *</Text>
              <TextInput
                style={[styles.inputTextoMultilinea, ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && styles.inputBloqueado]}
                editable={!ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && esTecnicoCasado}
                placeholder="Ej: Riesgo eléctrico, uso de guantes dieléctricos Clase 00 y careta de arco eléctrico..."
                placeholderTextColor="#8D99AE"
                multiline
                numberOfLines={3}
                value={lotoAprInput}
                onChangeText={setLotoAprInput}
              />

              {/* BOTÓN "INFORMAR AL SEGURISTA" */}
              {!ordenActual?.seguridadLOTO?.bloqueadoModoEdicion && esTecnicoCasado && (
                <TouchableOpacity
                  style={styles.btnInformarSegurista}
                  activeOpacity={0.85}
                  onPress={informarAlSegurista}
                >
                  <Ionicons name="notifications-outline" size={20} color="#0B132B" style={{ marginRight: 8 }} />
                  <Text style={styles.btnInformarSeguristaTexto}>
                    INFORMAR AL SEGURISTA Y SOLICITAR LOTO
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* BOTÓN CONCLUIR TRABAJOS Y PASAR A CIERRE */}
            {esTecnicoCasado && (
              <TouchableOpacity
                style={styles.btnConcluirTrabajosCierre}
                activeOpacity={0.85}
                onPress={concluirTrabajosYPasarACierre}
              >
                <Ionicons name="checkmark-done-circle" size={20} color="#ffffff" style={{ marginRight: 8 }} />
                <Text style={styles.btnConcluirTrabajosCierreTexto}>
                  CONCLUIR TRABAJOS Y PASAR A CIERRE
                </Text>
              </TouchableOpacity>
            )}

            {/* AUDITORÍA VISUAL DEL TÉCNICO */}
            <RecuadroAuditoria
              titulo="RESPONSABLE TÉCNICO ASIGNADO"
              responsable={ordenActual?.tecnicoAsignado?.nombre || 'Carlos Mendoza'}
              nomina={ordenActual?.tecnicoAsignado?.nomina || '1024'}
              rol="Técnico Especialista"
              fechaHora={ordenActual?.ejecucion?.firmaTecnico?.fechaHora}
            />
          </ScrollView>
        )}

        {/* =================================================================== */}
        {/* PANTALLA 4: CIERRE DE ORDEN & CONFORMIDAD DEL CLIENTE               */}
        {/* =================================================================== */}
        {etapaPantalla === 4 && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* CONTROL DE PRIVILEGIOS: SOLO SOLICITANTE TITULAR O RELEVO PUEDE REGISTRAR */}
            {!esSolicitanteAutorizado && (
              <View style={styles.bannerModoLectura}>
                <Ionicons name="lock-closed" size={18} color="#FFD166" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerModoLecturaTitulo}>MODO SOLO LECTURA ACTIVADO:</Text>
                  <Text style={styles.bannerModoLecturaTexto}>
                    Únicamente el Solicitante titular asignado ({ordenActual?.solicitanteAsignado?.nombre} #{ordenActual?.solicitanteAsignado?.nomina}) está autorizado para firmar la recepción de conformidad.
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.cardFormulario}>
              {/* CABECERA DE CIERRE CON BOTÓN DE RELEVO DE TURNO */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tituloSeccion}>Etapa 4: Cierre & Conformidad</Text>
                  <Text style={styles.subtituloSeccionTexto}>
                    Validación formal de retiro de LOTO y conformidad del solicitante.
                  </Text>
                </View>

                {/* BOTÓN RELEVO DE TURNO / SALIDA DE JORNADA */}
                {esSolicitanteAutorizado && (
                  <TouchableOpacity
                    style={styles.btnRelevoTurno}
                    onPress={() => setModalRelevoVisible(true)}
                  >
                    <Ionicons name="swap-horizontal" size={16} color="#00A8E8" style={{ marginRight: 4 }} />
                    <Text style={styles.btnRelevoTurnoTexto}>Relevo de Turno</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* HISTORIAL DE RELEVOS SI SE HA TRANSFERIDO */}
              {ordenActual?.historialRelevos?.length > 0 && (
                <View style={styles.cajaHistorialRelevo}>
                  <Text style={styles.cajaHistorialRelevoTitulo}>🔄 HISTORIAL DE RELEVOS DE TURNO:</Text>
                  {ordenActual.historialRelevos.map((rel, idx) => (
                    <Text key={idx} style={styles.textoHistorialRelevo}>
                      • {rel.de} ➔ {rel.a} el {rel.fechaHora}
                    </Text>
                  ))}
                </View>
              )}

              {/* RESUMEN DE LA ORDEN DE TRABAJO */}
              <View style={styles.cajaResumenOT}>
                <Text style={styles.labelResumen}>TAG: <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>{ordenActual?.tag}</Text></Text>
                <Text style={styles.labelResumen}>Especialidad: <Text style={{ color: '#00A8E8' }}>{ordenActual?.especialidad}</Text></Text>
                <Text style={styles.labelResumen}>
                  Tiempo Total Acumulado: <Text style={{ color: '#06D6A0', fontWeight: 'bold' }}>
                    {formatearHHMMSS(ordenActual?.cronometro?.segundosTotales || 0)} ({formatearDecimalHH(ordenActual?.cronometro?.segundosTotales || 0)} HH)
                  </Text>
                </Text>
                <Text style={styles.labelResumen}>
                  Materiales Asignados: <Text style={{ color: '#cbd5e1' }}>
                    {ordenActual?.ejecucion?.materiales?.map((m) => `${m.cantidad} ${m.nombre}`).join(', ') || 'Ninguno'}
                  </Text>
                </Text>
                {(ordenActual?.ejecucion?.materiales || []).length > 0 && (
                  <TouchableOpacity
                    style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(2, 132, 199, 0.15)', borderWidth: 1, borderColor: '#0284C7', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start', marginTop: 6 }}
                    onPress={() => abrirReporteValeOT(ordenActual)}
                  >
                    <Ionicons name="document-text-outline" size={14} color="#38BDF8" style={{ marginRight: 4 }} />
                    <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: 'bold' }}>
                      📄 Consultar / Exportar Vale Liquidado (${(ordenActual?.costoMateriales || 0).toLocaleString('es-MX')} MXN)
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* FIRMA DE ENTREGA TÉCNICA CAPTURADA AUTOMÁTICAMENTE */}
              <View style={styles.cajaFirmaTecnicaCapturada}>
                <Ionicons name="ribbon-outline" size={20} color="#06D6A0" style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.firmaTecnicaTitulo}>FIRMA DE ENTREGA TÉCNICA:</Text>
                  <Text style={styles.firmaTecnicaNombre}>
                    {ordenActual?.ejecucion?.firmaTecnico?.nombre || 'Carlos Mendoza'} (#{ordenActual?.ejecucion?.firmaTecnico?.nomina || '1024'})
                  </Text>
                  <Text style={styles.firmaTecnicaFecha}>
                    Fecha: {ordenActual?.ejecucion?.firmaTecnico?.fechaHora || 'Trabajo concluido'}
                  </Text>
                </View>
              </View>

              {/* CHECKLIST OBLIGATORIO DE SEGURIDAD DE CIERRE */}
              <Text style={[styles.labelCampo, { marginTop: 14 }]}>CHECKLIST DE SEGURIDAD DE CIERRE *</Text>

              <TouchableOpacity
                disabled={!esSolicitanteAutorizado}
                style={styles.filaChecklistCierre}
                onPress={() => setCheckRetiroLoto(!checkRetiroLoto)}
              >
                <Ionicons
                  name={checkRetiroLoto ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={checkRetiroLoto ? '#06D6A0' : '#8D99AE'}
                />
                <Text style={styles.textoChecklistCierre}>
                  Confirmo el retiro físico total de candado(s) y tarjeta(s) LOTO.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={!esSolicitanteAutorizado}
                style={styles.filaChecklistCierre}
                onPress={() => setCheckLimpieza(!checkLimpieza)}
              >
                <Ionicons
                  name={checkLimpieza ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={checkLimpieza ? '#06D6A0' : '#8D99AE'}
                />
                <Text style={styles.textoChecklistCierre}>
                  Confirmo limpieza y orden completo en el área de trabajo.
                </Text>
              </TouchableOpacity>

              {/* CONDICIÓN OPERATIVA DE ENTREGA */}
              <Text style={[styles.labelCampo, { marginTop: 14 }]}>CONDICIÓN OPERATIVA DE ENTREGA *</Text>
              <View style={styles.filaCondicionesEntrega}>
                <TouchableOpacity
                  disabled={!esSolicitanteAutorizado}
                  style={[
                    styles.btnCondicionEntrega,
                    condicionEntrega === 'TOTAL' && styles.btnCondicionEntregaTotalActivo,
                  ]}
                  onPress={() => setCondicionEntrega('TOTAL')}
                >
                  <Ionicons name="checkmark-done" size={16} color={condicionEntrega === 'TOTAL' ? '#ffffff' : '#8D99AE'} style={{ marginRight: 6 }} />
                  <Text style={[styles.textoCondicionEntrega, condicionEntrega === 'TOTAL' && { color: '#ffffff', fontWeight: 'bold' }]}>
                    Equipo Operativo al 100% (Entrega Total)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={!esSolicitanteAutorizado}
                  style={[
                    styles.btnCondicionEntrega,
                    condicionEntrega === 'PENDIENTES' && styles.btnCondicionEntregaPendienteActivo,
                  ]}
                  onPress={() => setCondicionEntrega('PENDIENTES')}
                >
                  <Ionicons name="warning" size={16} color={condicionEntrega === 'PENDIENTES' ? '#ffffff' : '#8D99AE'} style={{ marginRight: 6 }} />
                  <Text style={[styles.textoCondicionEntrega, condicionEntrega === 'PENDIENTES' && { color: '#ffffff', fontWeight: 'bold' }]}>
                    Equipo Operativo con Pendientes (Parcial)
                  </Text>
                </TouchableOpacity>
              </View>

              {/* CAMPO OBLIGATORIO DE JUSTIFICACIÓN DE PENDIENTES */}
              {condicionEntrega === 'PENDIENTES' && (
                <View style={{ marginTop: 10 }}>
                  <Text style={[styles.labelCampo, { color: '#FFD166' }]}>
                    JUSTIFICACIÓN OBLIGATORIA DE PENDIENTES Y CONDICIÓN SEGURA: *
                  </Text>
                  <TextInput
                    style={[styles.inputTextoMultilinea, { borderColor: '#FFD166' }]}
                    placeholder="Ej: Falta de refacción X, pendiente de llegada de almacén..."
                    placeholderTextColor="#8D99AE"
                    multiline
                    numberOfLines={3}
                    editable={esSolicitanteAutorizado}
                    value={comentariosPendientes}
                    onChangeText={setComentariosPendientes}
                  />
                </View>
              )}

              {/* BOTÓN FIRMAR Y ARCHIVAR CIERRE */}
              {esSolicitanteAutorizado && (
                <TouchableOpacity
                  style={styles.btnAccionPrincipalVerde}
                  activeOpacity={0.85}
                  onPress={firmarYCerrarOT}
                >
                  <Ionicons name="checkmark-done-circle" size={20} color="#0B132B" style={{ marginRight: 8 }} />
                  <Text style={styles.btnAccionPrincipalVerdeTexto}>
                    FIRMAR Y ARCHIVAR CIERRE DE OT
                  </Text>
                </TouchableOpacity>
              )}

              {/* AUDITORÍA VISUAL DEL SOLICITANTE DE CIERRE */}
              <RecuadroAuditoria
                titulo="RECEPCIÓN CONFORME DEL CLIENTE"
                responsable={ordenActual?.cierre?.recibeNombre || ordenActual?.solicitanteAsignado?.nombre}
                nomina={ordenActual?.cierre?.recibeNomina || ordenActual?.solicitanteAsignado?.nomina}
                rol="Solicitante / Producción"
                fechaHora={ordenActual?.cierre?.fechaHora}
              />
            </View>
          </ScrollView>
        )}

        {/* =================================================================== */}
        {/* MODAL 1: RELEVO DE TURNO / SALIDA DE JORNADA DEL SOLICITANTE       */}
        {/* =================================================================== */}
        <Modal
          visible={modalRelevoVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalRelevoVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardRelevo}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTituloRelevo}>🔄 Relevo de Turno / Salida de Jornada</Text>
                <TouchableOpacity onPress={() => setModalRelevoVisible(false)}>
                  <Ionicons name="close" size={22} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubRoles}>
                Selecciona al nuevo Solicitante que asumirá la titularidad de firma y cierre para esta OT:
              </Text>

              {USUARIOS_ROLES.filter((u) => u.rol === 'SOLICITANTE' && u.nomina !== ordenActual?.solicitanteAsignado?.nomina).map((u) => (
                <TouchableOpacity
                  key={u.id}
                  style={styles.itemUsuarioRelevo}
                  onPress={() => setSolicitanteRelevoSeleccionado(u)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nombreUsuarioRelevo}>{u.nombre}</Text>
                    <Text style={styles.cargoUsuarioRelevo}>Nómina #{u.nomina} • {u.rolLabel}</Text>
                  </View>
                  <Ionicons
                    name={solicitanteRelevoSeleccionado?.nomina === u.nomina ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color="#00A8E8"
                  />
                </TouchableOpacity>
              ))}

              <View style={styles.filaBotonesModalRelevo}>
                <TouchableOpacity
                  style={styles.btnCancelarModal}
                  onPress={() => setModalRelevoVisible(false)}
                >
                  <Text style={styles.btnCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnConfirmarRelevo}
                  onPress={ejecutarRelevoTurno}
                >
                  <Text style={styles.btnConfirmarRelevoTexto}>Transferir Titularidad</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* =================================================================== */}
        {/* MODAL 2: SELECTOR RÁPIDO DE ROLES PRECONFIGURADOS                   */}
        {/* =================================================================== */}
        <Modal
          visible={modalCambioRolVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalCambioRolVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardRoles}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTituloRoles}>CAMBIAR SESIÓN ACTIVA</Text>
                <TouchableOpacity onPress={() => setModalCambioRolVisible(false)}>
                  <Ionicons name="close" size={22} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSubRoles}>
                Selecciona el perfil para evaluar los permisos y trazabilidad de cada etapa:
              </Text>

              {USUARIOS_ROLES.map((u) => {
                const seleccionado = u.id === usuarioActivo.id;
                return (
                  <TouchableOpacity
                    key={u.id}
                    style={[styles.itemRolModal, seleccionado && styles.itemRolModalActivo]}
                    onPress={() => {
                      setUsuarioActivo(u);
                      setModalCambioRolVisible(false);
                      Alert.alert('Sesión Actualizada', `Ahora operas como: ${u.nombre} (${u.rolLabel || u.rolCorto})`);
                    }}
                  >
                    <View style={[styles.iconoRolCirculo, { backgroundColor: u.color }]}>
                      <Ionicons name={u.icono} size={20} color="#0B132B" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.nombreRolModal}>{u.nombre}</Text>
                      <Text style={styles.cargoRolModal}>
                        {u.rolLabel || u.rolCorto} • Nómina #{u.nomina}
                      </Text>
                    </View>
                    {seleccionado && <Ionicons name="checkmark-circle" size={22} color={u.color} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </Modal>
              {/* =============================================================== */}
        {/* MODAL UNIVERSAL v46: EXPORTACIÓN DE VALES (PDF, WHATSAPP, COPIA) */}
        {/* =============================================================== */}
        <Modal visible={modalReporteValeVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCardGrande, { maxHeight: '92%', backgroundColor: '#0B132B', borderColor: valeVisualizado?.esEntregado ? '#10B981' : '#0284C7' }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* CABECERA */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                    <Text style={{ fontSize: 22 }}>{valeVisualizado?.esEntregado ? '✅' : '📤'}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.modalTitulo, { color: valeVisualizado?.esEntregado ? '#10B981' : '#00A8E8', fontSize: 16 }]}>
                        {valeVisualizado?.titulo || 'Comprobante de Materiales'}
                      </Text>
                      <Text style={{ color: '#94A3B8', fontSize: 11 }}>Folio: {valeVisualizado?.folio || 'S/F'}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => setModalReporteValeVisible(false)}>
                    <Text style={{ color: '#94A3B8', fontSize: 22, padding: 4 }}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* BADGE DE ESTATUS */}
                <View style={[
                  styles.badgeEstatusValeModal,
                  { backgroundColor: valeVisualizado?.esEntregado ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', borderColor: valeVisualizado?.esEntregado ? '#10B981' : '#F59E0B' }
                ]}>
                  <Text style={[styles.badgeEstatusValeModalTexto, { color: valeVisualizado?.esEntregado ? '#34D399' : '#FBBF24' }]}>
                    {valeVisualizado?.estatusTexto || 'REGISTRO DE MATERIALES'}
                  </Text>
                </View>

                {/* TICKET / COMPROBANTE OFICIAL */}
                <View style={styles.ticketPrevaleContainer}>
                  <Text style={styles.ticketPrevaleHeader}>=================================================</Text>
                  <Text style={styles.ticketPrevaleTitulo}>PCM NEXO • {valeVisualizado?.titulo ? valeVisualizado.titulo.toUpperCase() : 'VALE OFICIAL'}</Text>
                  <Text style={styles.ticketPrevaleHeader}>=================================================</Text>
                  <Text style={styles.ticketDatoTexto}>📄 FOLIO OFICIAL     : {valeVisualizado?.folio}</Text>
                  <Text style={styles.ticketDatoTexto}>📋 ORDEN DE TRABAJO : {valeVisualizado?.otId} ({valeVisualizado?.otTag})</Text>
                  <Text style={styles.ticketDatoTexto}>📁 PROYECTO ASOCIADO: {valeVisualizado?.proyecto}</Text>
                  <Text style={styles.ticketDatoTexto}>🏷️ CUENTA DE CARGO  : {valeVisualizado?.cuentaCargo}</Text>
                  <Text style={styles.ticketDatoTexto}>👤 SOLICITANTE / NÓM: {valeVisualizado?.solicitante}</Text>
                  <Text style={styles.ticketDatoTexto}>🏭 PLANTA / SEDE    : {valeVisualizado?.planta}</Text>
                  <Text style={styles.ticketDatoTexto}>📦 ALMACÉN          : {valeVisualizado?.almacenTipo}</Text>
                  <Text style={styles.ticketDatoTexto}>📅 FECHA SOLICITUD  : {valeVisualizado?.fechaHora}</Text>
                  {valeVisualizado?.fechaEntrega ? (
                    <Text style={styles.ticketDatoTexto}>⏱️ FECHA ENTREGA    : {valeVisualizado.fechaEntrega}</Text>
                  ) : null}
                  <Text style={styles.ticketPrevaleDivider}>-------------------------------------------------</Text>
                  <Text style={[styles.ticketDatoTexto, { fontWeight: 'bold', color: '#F59E0B' }]}>
                    PARTIDAS ({valeVisualizado?.items ? valeVisualizado.items.length : 0}):
                  </Text>

                  {(valeVisualizado?.items || []).map((it, idx) => (
                    <View key={idx} style={{ marginVertical: 4 }}>
                      <Text style={styles.ticketItemTexto}>
                        {idx + 1}. [{it.id}] {it.descripcion}
                      </Text>
                      <Text style={styles.ticketItemSubTexto}>
                        • Cant: {it.cantidad} {it.unidad} | Ubic: {it.ubicacion || 'Almacén'}
                      </Text>
                      <Text style={styles.ticketItemSubTexto}>
                        • P.Unit: ${(it.costoUnitario || 0).toLocaleString('es-MX')} MXN | Subtotal: ${(it.subtotal || 0).toLocaleString('es-MX')} MXN
                      </Text>
                    </View>
                  ))}

                  <Text style={styles.ticketPrevaleDivider}>-------------------------------------------------</Text>
                  <Text style={styles.ticketTotalTexto}>
                    💰 TOTAL: ${(valeVisualizado?.totalCosto || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                  </Text>
                  <Text style={styles.ticketPrevaleHeader}>=================================================</Text>
                </View>

                {/* OPCIONES DE EXPORTACIÓN */}
                <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: 'bold', marginTop: 12, marginBottom: 8, textAlign: 'center' }}>
                  OPCIONES DE EXPORTACIÓN & ENVÍO:
                </Text>

                <View style={{ gap: 8 }}>
                  {/* BOTÓN 1: WHATSAPP */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#128C7E', borderColor: '#25D366' }]}
                    activeOpacity={0.85}
                    onPress={() => compartirValeWhatsApp(valeVisualizado?.textoPlano || '')}
                  >
                    <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.btnModalAccionExportTexto}>💬 Enviar por WhatsApp</Text>
                  </TouchableOpacity>

                  {/* BOTÓN 2: PDF / IMPRIMIR */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#0284C7', borderColor: '#38BDF8' }]}
                    activeOpacity={0.85}
                    onPress={() => imprimirOPdfVale(valeVisualizado?.textoPlano || '', valeVisualizado?.titulo || 'Vale de Materiales')}
                  >
                    <Ionicons name="print-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.btnModalAccionExportTexto}>📄 Imprimir / Guardar en PDF</Text>
                  </TouchableOpacity>

                  {/* BOTÓN 3: COPIAR AL PORTAPAPELES */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#4F46E5', borderColor: '#818CF8' }]}
                    activeOpacity={0.85}
                    onPress={() => copiarValePortapapeles(valeVisualizado?.textoPlano || '')}
                  >
                    <Ionicons name="copy-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.btnModalAccionExportTexto}>📋 Copiar al Portapapeles</Text>
                  </TouchableOpacity>

                  {/* BOTÓN 4: CERRAR */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#334155', borderColor: '#475569', marginTop: 4 }]}
                    activeOpacity={0.85}
                    onPress={() => setModalReporteValeVisible(false)}
                  >
                    <Text style={styles.btnModalAccionExportTexto}>Cerrar Comprobante</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
if (vistaActual === 'ALMACEN_PLANTAS') {
    return (
      <SafeAreaView style={styles.contenedorApp}>
        <StatusBar barStyle="light-content" backgroundColor="#0B132B" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('PIZARRON_MURAL')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Pizarrón</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🏭 Pág. 3: Sedes PCM</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* =================================================================== */}
        {/* ENCABEZADO SUPERIOR DARK MODE UNIFICADO                             */}
        {/* =================================================================== */}
        <View style={styles.headerApp}>
          <View style={styles.marcaContainer}>
            
            <View style={styles.badgeMarcaPcm}>
              <Text style={styles.badgeMarcaTexto}>PCM</Text>
            </View>
            <View>
              <Text style={styles.headerTitulo}>{t.headerPlantasTitulo}</Text>
              <Text style={styles.headerSubtitulo}>{t.headerPlantasSub}</Text>
            </View>
          </View>

          {/* SELECTOR RÁPIDO DE ROL ENCABEZADO */}
          <TouchableOpacity
            style={styles.btnSelectorRolHeader}
            activeOpacity={0.8}
            onPress={() => setModalCambioRolVisible(true)}
          >
            <Ionicons name={usuarioActivo?.icono || 'person'} size={16} color={usuarioActivo?.color || '#00A8E8'} />
            <View style={{ marginLeft: 6 }}>
              <Text style={[styles.textoRolHeader, { color: usuarioActivo?.color || '#00A8E8' }]}>
                {usuarioActivo?.rolCorto || 'Usuario'}
              </Text>
              <Text style={styles.textoNominaHeader}>#{usuarioActivo?.nomina} ▾</Text>
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContenido}>
          {/* PASO 1: SELECCIÓN DE SUCURSAL */}
          <View style={styles.seccionTituloRow}>
            <Text style={styles.seccionTitulo}>DIRECTORIO NACIONAL DE PLANTAS PCM</Text>
            <Text style={styles.seccionDesc}>Selecciona la sede mediante la casilla de selección (checkbox):</Text>
          </View>

          {/* LISTADO DE PLANTAS PCM CON CHECKBOXES */}
          {PLANTAS_PCM.map((planta) => {
            const esSeleccionada = plantaSeleccionada.id === planta.id;
            const esGpe = planta.id === 'GPE';
            return (
              <TouchableOpacity
                key={planta.id}
                style={[styles.itemPlantaCheckbox, esSeleccionada && styles.itemPlantaActivo]}
                activeOpacity={0.8}
                onPress={() => {
                  setPlantaSeleccionada(planta);
                  setDivisionSeleccionada(null);
                }}
              >
                <View style={[styles.checkboxCuadro, esSeleccionada && styles.checkboxActivo]}>
                  {esSeleccionada && <Text style={styles.checkIcono}>✓</Text>}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={[styles.nombrePlanta, esSeleccionada && styles.textoPlantaActiva]}>
                      {planta.nombre}
                    </Text>
                    {esGpe ? (
                      <View style={styles.badgePlantaMatriz}>
                        <Text style={styles.badgePlantaMatrizTexto}>MATRIZ • SCADA ACTIVO</Text>
                      </View>
                    ) : (
                      <View style={styles.badgePlantaDiseno}>
                        <Text style={styles.badgePlantaDisenoTexto}>EN DISEÑO</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.subPlanta}>
                    Estado: {planta.estado} • {esGpe ? '3 Máquinas Papeleras + Cogen + PTAR' : 'En diseño y construcción'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* =================================================================== */}
          {/* SI LA PLANTA ES GUADALUPE: MOSTRAR QUICK-VIEW DE TELEMETRÍA Y 5 ACTIVOS */}
          {/* =================================================================== */}
          {plantaSeleccionada.id === 'GPE' ? (
            <View style={styles.contenedorGuadalupeQuickView}>
              {/* CABECERA TELEMETRÍA */}
              <View style={styles.cardHeaderTelemetria}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="hardware-chip-outline" size={18} color="#00A8E8" style={{ marginRight: 6 }} />
                    <Text style={styles.tituloTelemetria}>MONITOREO OPERATIVO • PLANTA GUADALUPE</Text>
                  </View>
                  <Text style={styles.subTelemetria}>
                    Telemetría PLC Allen-Bradley (EtherNet/IP) • Enlace SCADA en Tiempo Real
                  </Text>
                </View>
                <View style={styles.badgePlcOnline}>
                  <View style={styles.dotVerdeOnline} />
                  <Text style={styles.badgePlcOnlineTexto}>PLC ONLINE</Text>
                </View>
              </View>

              {/* KPIS DE TIEMPOS MUERTOS & MICROPAROS */}
              <View style={styles.filaKPIsGuadalupe}>
                <View style={styles.cardKPIGpe}>
                  <Ionicons name="time-outline" size={18} color="#EF476F" />
                  <Text style={styles.kpiNumeroGpe}>{statsGuadalupe.tiempoMuertoStr}</Text>
                  <Text style={styles.kpiLabelGpe}>Tiempos Muertos Turno</Text>
                </View>
                <View style={styles.cardKPIGpe}>
                  <Ionicons name="flash-outline" size={18} color="#F59E0B" />
                  <Text style={styles.kpiNumeroGpe}>{statsGuadalupe.microparosTotales}</Text>
                  <Text style={styles.kpiLabelGpe}>Microparos Registrados</Text>
                </View>
                <View style={styles.cardKPIGpe}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={statsGuadalupe.activosParados > 0 ? '#F59E0B' : '#06D6A0'}
                  />
                  <Text style={styles.kpiNumeroGpe}>{statsGuadalupe.activosParados}</Text>
                  <Text style={styles.kpiLabelGpe}>Activos en Atención</Text>
                </View>
              </View>

              {/* FICHAS DE LOS 5 ACTIVOS (MP-1, MP-2, MP-3, COGENERACIÓN, PTAR) */}
              <View style={styles.seccionTituloRow}>
                <Text style={styles.subtituloActivosGpe}>
                  MONITOREO DE LOS 5 ACTIVOS INDUSTRIALES • TELEMETRÍA ALLEN-BRADLEY:
                </Text>
                <Text style={styles.subtituloActivosDesc}>
                  Información visual en tiempo real de disponibilidad, tiempos muertos y señales de control PLC.
                </Text>
              </View>

              {activosGuadalupe.map((activo) => {
                const esMarcha = activo.estado === 'EN_MARCHA';
                const esMicro = activo.estado === 'MICROPARO';
                const colorBorde = esMarcha ? '#06D6A0' : esMicro ? '#F59E0B' : '#EF476F';
                const bgBadge = esMarcha
                  ? 'rgba(6, 214, 160, 0.15)'
                  : esMicro
                  ? 'rgba(245, 158, 11, 0.15)'
                  : 'rgba(239, 71, 111, 0.15)';
                const labelEstado = esMarcha ? '🟢 EN MARCHA' : esMicro ? '🟡 EN MICROPARO' : '🔴 EN PARO MAYOR';

                return (
                  <View
                    key={activo.id}
                    style={[styles.cardActivoGpe, { borderColor: colorBorde }]}
                  >
                    <View style={styles.filaTopActivo}>
                      <View style={styles.activoIconoNombre}>
                        <View
                          style={[
                            styles.iconoActivoCirculo,
                            { backgroundColor: esMarcha ? '#18382c' : '#3d2616' },
                          ]}
                        >
                          <Ionicons name={activo.icono} size={20} color={colorBorde} />
                        </View>
                        <View style={{ marginLeft: 10 }}>
                          <Text style={styles.nombreActivoTexto}>{activo.nombre}</Text>
                          <Text style={styles.tagPlcTexto}>Tag PLC: {activo.tagPLC}</Text>
                        </View>
                      </View>
                      <View style={[styles.badgeEstadoActivo, { backgroundColor: bgBadge, borderColor: colorBorde }]}>
                        <Text style={[styles.textoBadgeEstadoActivo, { color: colorBorde }]}>{labelEstado}</Text>
                      </View>
                    </View>

                    {/* DATOS DE OPERACIÓN Y TELEMETRÍA VISUAL */}
                    <View style={styles.filaDetalleActivo}>
                      <Text style={styles.detalleActivoDato}>
                        ⏱️ Tiempos Muertos:{' '}
                        <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>{activo.minutosParoTurno} min</Text> (
                        {activo.microparosTurno} microparos)
                      </Text>
                      <Text style={styles.detalleActivoDato}>
                        📡 Canal de Comunicación:{' '}
                        <Text style={{ color: '#00A8E8', fontWeight: 'bold' }}>EtherNet/IP • 192.168.1.50</Text>
                      </Text>
                    </View>

                    <View style={styles.footerActivoAccionInfo}>
                      <Ionicons name="information-circle-outline" size={14} color="#00A8E8" style={{ marginRight: 5 }} />
                      <Text style={styles.textoInfoTelemetria}>
                        Información visual de monitoreo continuo • Enlace SCADA activo
                      </Text>
                    </View>
                  </View>
                );
              })}

              
              {/* BOTÓN PROMINENTE DE ACCESO DIRECTO A PÁGINAS DE OPERACIÓN */}
              <TouchableOpacity
                style={styles.btnBannerAccesoOperaciones}
                activeOpacity={0.85}
                onPress={() => setVistaActual('MENU')}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="rocket-outline" size={20} color="#0B132B" style={{ marginRight: 8 }} />
                    <Text style={styles.btnBannerAccesoOperacionesTitulo}>
                      {t.btnAccesoOperaciones}
                    </Text>
                  </View>
                  <Text style={styles.btnBannerAccesoOperacionesSub}>
                    {t.btnAccesoOperacionesDesc}
                  </Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={32} color="#0B132B" />
              </TouchableOpacity>

              {/* PASO 2: MÓDULOS Y DIVISIONES OPERATIVAS DE PLANTA GUADALUPE */}
              <View style={styles.seccionTituloRow}>
                <Text style={[styles.seccionTitulo, { marginTop: 24 }]}>
                  MÓDULOS Y DIVISIONES OPERATIVAS • PLANTA GUADALUPE
                </Text>
                <Text style={styles.seccionDesc}>
                  Accede directamente a los módulos y herramientas activas de la planta:
                </Text>
              </View>

              {[
                {
                  id: 'GPE-MANT',
                  nombre: '1. Bitácora de Taller de Instrumentación & Mecánica',
                  sub: '5 Etapas de Flujo • Tablero 5 Estados • LOTO con Doble Check • Ejecución con Cronómetro Individual & Buscador Difuso • Cierre & Relevo',
                  icono: 'construct-outline',
                  color: '#00A8E8',
                  badge: 'OPERATIVO',
                  badgeColor: '#06D6A0',
                  accion: () => {
                    setEtapaPantalla(0);
                    setVistaActual('TALLER_MANTENIMIENTO');
                  },
                },
                {
                  id: 'GPE-PAPEL',
                  nombre: '2. Almacén General de Planta (Stock, Carrito & Surtido)',
                  sub: 'Catálogo unificado de refacciones e insumos • Buscador predictivo • Carrito y despacho en tiempo real',
                  icono: 'cube-outline',
                  color: '#00A8E8',
                  badge: 'OPERATIVO',
                  badgeColor: '#06D6A0',
                  accion: () => {
                    setSubpantallaAlterno('CATALOGO');
                    setVistaActual('ALMACEN_OPERATIVO');
                  },
                },
                {
                  id: 'GPE-ALTERNO',
                  nombre: '3. Almacén Alterno (Sobrantes de Proyectos)',
                  sub: 'Insumos recuperados • Carrito de surtido • Descuento en vivo de existencias al agregar a OTs',
                  icono: 'refresh-circle-outline',
                  color: '#06D6A0',
                  badge: 'OPERATIVO',
                  badgeColor: '#06D6A0',
                  accion: () => {
                    setSubpantallaAlterno('CATALOGO');
                    setVistaActual('ALMACEN_ALTERNO');
                  },
                },
                {
                  id: 'GPE-HERR',
                  nombre: '4. Control y Resguardo de Herramientas',
                  sub: 'Préstamos y resguardo de calibradores Fluke • Validación conforme vs incompleto',
                  icono: 'hammer-outline',
                  color: '#FFD166',
                  badge: 'OPERATIVO',
                  badgeColor: '#06D6A0',
                  accion: () => setVistaActual('HERRAMIENTAS'),
                },
                {
                  id: 'GPE-PAROS',
                  nombre: '5. Control de Paros de Máquina MP-1',
                  sub: 'Tablero visual de avance en overhaul, cuadrillas de mantenimiento y costeo de paro',
                  icono: 'time-outline',
                  color: '#EF476F',
                  badge: 'OPERATIVO',
                  badgeColor: '#06D6A0',
                  accion: () => {
                    setSubpestañaParo('ACTIVIDADES');
                    setVistaActual('PARO_MAQUINA');
                  },
                },
                {
                  id: 'GPE-EHS',
                  nombre: '6. Seguridad Industrial & Condiciones Inseguras (EHS)',
                  sub: 'Reporte de peligros en piso • Mitigación por Segurista • Doble visto bueno de conformidad',
                  icono: 'shield-alert-outline',
                  color: '#EF476F',
                  badge: 'OPERATIVO',
                  badgeColor: '#06D6A0',
                  accion: () => setVistaActual('SEGURIDAD_EHS'),
                },
                {
                  id: 'GPE-ADMIN',
                  nombre: '7. Panel de Administración & Ciberseguridad',
                  sub: 'Censo de nóminas de planta • Matriz de roles RBAC • Bitácora forense de auditoría',
                  icono: 'shield-checkmark-outline',
                  color: '#A855F7',
                  badge: 'ADMIN',
                  badgeColor: '#A855F7',
                  accion: () => setVistaActual('AUDITORIA_SEGURIDAD'),
                },
              ].map((mod) => (
                <TouchableOpacity
                  key={mod.id}
                  style={styles.itemDivisionMejorado}
                  activeOpacity={0.85}
                  onPress={mod.accion}
                >
                  <View style={[styles.iconoModuloCirculo, { backgroundColor: mod.color + '22' }]}>
                    <Ionicons name={mod.icono} size={22} color={mod.color} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={styles.nombreDivisionMejorado}>{mod.nombre}</Text>
                      <View style={[styles.badgeDivision, { backgroundColor: mod.badgeColor }]}>
                        <Text style={styles.badgeDivisionTexto}>{mod.badge}</Text>
                      </View>
                    </View>
                    <Text style={styles.subDivisionMejorado}>{mod.sub}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#00A8E8" />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            /* =================================================================== */
            /* SI ES OTRA PLANTA (APODACA, GDL, QRO, JUÁREZ, CEDIS): EN DISEÑO Y CONSTRUCCIÓN */
            /* =================================================================== */
            <View style={styles.cajaPlantaEnConstruccion}>
              <View style={styles.iconoEnConstruccionCircle}>
                <Text style={{ fontSize: 44 }}>🚧</Text>
              </View>
              <Text style={styles.tituloPlantaEnConstruccion}>PLANTA {plantaSeleccionada.nombre.toUpperCase()}</Text>
              <View style={styles.badgeConstruccionGrande}>
                <Text style={styles.badgeConstruccionGrandeTexto}>EN DISEÑO Y CONSTRUCCIÓN</Text>
              </View>
              <Text style={styles.descPlantaEnConstruccion}>
                Esta sucursal se encuentra actualmente en proceso de integración y configuración de sistemas.
              </Text>
              <Text style={styles.subDescPlantaEnConstruccion}>
                Solamente la Planta Guadalupe / Monterrey cuenta con telemetría de activos y almacén central habilitados en esta fase.
              </Text>
              <TouchableOpacity
                style={styles.btnVolverAGpe}
                activeOpacity={0.85}
                onPress={() => setPlantaSeleccionada(PLANTAS_PCM[0])}
              >
                <Ionicons name="arrow-back" size={16} color="#0B132B" style={{ marginRight: 6 }} />
                <Text style={styles.btnVolverAGpeTexto}>Volver a Planta Guadalupe</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* =================================================================== */}
        </SafeAreaView>
    );
  }

  // ==========================================================================
  // RENDER 5: MÓDULO 2B - PANTALLA EN DISEÑO Y CONSTRUCCIÓN
  // ==========================================================================
  if (vistaActual === 'ALMACEN_EN_DISENO') {
    return (
      <SafeAreaView style={styles.contenedorApp}>
        <StatusBar barStyle="light-content" backgroundColor="#0B132B" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('ALMACEN_PLANTAS')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🚧 En Construcción</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contenedorEnDiseno}>
          <View style={styles.iconoEnConstruccionCircle}>
            <Text style={{ fontSize: 48 }}>🚧</Text>
          </View>
          <Text style={styles.tituloEnDiseno}>EN DISEÑO Y CONSTRUCCIÓN</Text>
          <Text style={styles.subtituloEnDiseno}>
            La división "{divisionSeleccionada?.nombre || 'General'}" ({plantaSeleccionada.nombre}) se encuentra actualmente en proceso de estandarización e inventario físico inicial.
          </Text>
          <Text style={styles.notaEnDiseno}>
            Próximamente estará disponible para consulta de telemetría, stock, pasillos y vales de salida.
          </Text>

          {/* BOTÓN VISIBLE Y OBLIGATORIO DE REGRESO */}
          <TouchableOpacity
            style={styles.btnRegresarAlmacenGeneral}
            activeOpacity={0.85}
            onPress={() => setVistaActual('ALMACEN_PLANTAS')}
          >
            <Text style={styles.btnRegresarAlmacenTexto}>⬅️ REGRESAR AL DIRECTORIO DE PLANTAS</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
// CÓDIGO ESTÁTICO DE ALMACÉN OPERATIVO ELIMINADO DEFINITIVAMENTE
  if (vistaActual === 'ALMACEN_ALTERNO' || vistaActual === 'ALMACEN_OPERATIVO') {
    const esAlmacenGeneral = vistaActual === 'ALMACEN_OPERATIVO';
    const tituloPantallaAlmacen = esAlmacenGeneral ? 'Almacén General de Planta (MRO)' : 'Almacén Especializado / Técnico';
    const subTituloPantallaAlmacen = esAlmacenGeneral ? 'Mecánica, Tubería, Lubricación, Seguridad LOTO & Consumibles' : 'Instrumentación, Control PLC, Eléctrica & Remanentes Técnicos';

    const otCasada = (ordenes && ordenes.find((o) => o.id === otCasadaAlmacenId)) || (ordenes && ordenes[0]) || {
      id: 'OT-2026-001',
      tag: 'FIT-102_CALDERA3',
      proyecto: 'PRJ-CALD-01 Eficiencia Térmica Calderas',
      cuentaCargo: 'CC-1400 Generación de Vapor',
      costoMateriales: 0,
      tecnicoAsignado: { nombre: 'Carlos Mendoza', nomina: '1024' },
    };

    const totalCarritoCosto = carritoSobrantes.reduce(
      (acc, it) => acc + (it.cantidadPedida * (it.costoUnitario || 0)),
      0
    );

    const copiarPrevaleAlPortapapeles = () => {
      const lineas = carritoSobrantes.map((it, idx) =>
        `${idx + 1}. [${it.id}] ${it.descripcion}\n   • Cant: ${it.cantidadPedida} ${it.unidad} | Ubic: ${it.ubicacion || 'Almacén'}\n   • P.Unit: $${(it.costoUnitario || 0).toLocaleString('es-MX')} MXN | Subtotal: $${((it.costoUnitario || 0) * it.cantidadPedida).toLocaleString('es-MX')} MXN`
      ).join('\n');

      const textoVale =
        `=======================================================\n` +
        `PCM NEXO • PRE-VALE OFICIAL DE ALMACÉN\n` +
        `=======================================================\n` +
        `📋 ORDEN DE TRABAJO : ${otCasada.id} (${otCasada.tag})\n` +
        `📁 PROYECTO         : ${otCasada.proyecto}\n` +
        `🏷️ CUENTA DE CARGO  : ${otCasada.cuentaCargo}\n` +
        `👤 SOLICITANTE / NÓM: #${usuarioActivo?.nomina || otCasada.tecnicoAsignado?.nomina} - ${usuarioActivo?.nombre || otCasada.tecnicoAsignado?.nombre}\n` +
        `🏭 SEDE / PLANTA    : ${plantaSeleccionada?.nombre || 'Planta Guadalupe, N.L.'}\n` +
        `📅 FECHA Y HORA     : ${new Date().toLocaleDateString('es-MX')} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}\n` +
        `📦 TIPO DE ALMACÉN  : ${esAlmacenGeneral ? 'Almacén General de Planta (MRO)' : 'Almacén Especializado / Técnico'}\n` +
        `-------------------------------------------------------\n` +
        `DETALLE DE PARTIDAS SOLICITADAS:\n${lineas}\n` +
        `-------------------------------------------------------\n` +
        `💰 COSTO TOTAL ESTIMADO: $${totalCarritoCosto.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN\n` +
        `ESTATUS: PRE-VALE PENDIENTE DE DESPACHO FÍSICO\n` +
        `=======================================================`;

      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textoVale).then(() => {
          Alert.alert('📋 Pre-Vale Copiado', 'El resumen formal del vale fue copiado al portapapeles listo para WhatsApp o correo.');
        }).catch(() => {
          Alert.alert('📋 Pre-Vale Generado', textoVale);
        });
      } else {
        Alert.alert('📋 Pre-Vale Generado', textoVale);
      }
    };

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>
              {esAlmacenGeneral ? '📦 Almacén General' : '⚡ Almacén Técnico'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        {/* CABECERA PRINCIPAL DE ALMACÉN */}
        <View style={styles.headerNavegacion}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTituloSeccion}>{tituloPantallaAlmacen}</Text>
            <Text style={{ color: '#00A8E8', fontSize: 11, fontWeight: '600' }}>{subTituloPantallaAlmacen}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              style={[styles.btnTopAccion, { backgroundColor: '#10B981', borderColor: '#34D399' }]}
              onPress={() => setModalReingresoProyectoVisible(true)}
            >
              <Text style={styles.btnTopAccionTexto}>📥 Retorno</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnTopAccion}
              onPress={() => setModalCargaSobranteVisible(true)}
            >
              <Text style={styles.btnTopAccionTexto}>+ Codificar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* =================================================================== */}
        {/* CINTILLO CASADO: ORDEN DE TRABAJO ➔ PROYECTO ➔ CUENTA DE CARGO ➔ NÓMINA */}
        {/* =================================================================== */}
        <View style={styles.cajaOtCasadaAlmacen}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 13 }}>📋</Text>
              <Text style={styles.tituloOtCasada}>ORDEN DE TRABAJO CASADA (IMPUTACIÓN):</Text>
            </View>
            <View style={styles.badgeCostoOtAcumulado}>
              <Text style={styles.textoCostoOtAcumulado}>
                💰 Gasto OT: ${(otCasada.costoMateriales || 0).toLocaleString('es-MX')} MXN
              </Text>
            </View>
          </View>

          {/* SELECTOR RÁPIDO DE OT ACTIVA */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 8 }}>
            {ordenes.map((ot) => {
              const esSel = ot.id === otCasadaAlmacenId;
              return (
                <TouchableOpacity
                  key={ot.id}
                  style={[styles.chipOtCasada, esSel && styles.chipOtCasadaActiva]}
                  onPress={() => setOtCasadaAlmacenId(ot.id)}
                >
                  <Text style={[styles.chipOtCasadaTexto, esSel && styles.chipOtCasadaTextoActiva]}>
                    {ot.id} • {ot.tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* DATOS CONTABLES CASADOS Y BLOQUEADOS */}
          <View style={styles.gridDatosOtCasada}>
            <View style={styles.celdaDatoOt}>
              <Text style={styles.labelDatoOt}>📁 PROYECTO ASOCIADO:</Text>
              <Text style={styles.valorDatoOt} numberOfLines={1}>{otCasada.proyecto}</Text>
            </View>
            <View style={styles.celdaDatoOt}>
              <Text style={styles.labelDatoOt}>🏷️ CUENTA DE CARGO (CeCo):</Text>
              <Text style={[styles.valorDatoOt, { color: '#F59E0B' }]} numberOfLines={1}>{otCasada.cuentaCargo}</Text>
            </View>
            <View style={styles.celdaDatoOt}>
              <Text style={styles.labelDatoOt}>👤 NÓMINA RESPONSABLE:</Text>
              <Text style={[styles.valorDatoOt, { color: '#38BDF8' }]} numberOfLines={1}>
                #{otCasada.tecnicoAsignado?.nomina} - {otCasada.tecnicoAsignado?.nombre}
              </Text>
            </View>
          </View>
        </View>

        {/* SUB-PESTAÑAS: CATÁLOGO / CARRITO / SURTIDO */}
        <View style={styles.barraSubpestanas}>
          <TouchableOpacity
            style={[styles.btnSubpestana, subpantallaAlterno === 'CATALOGO' && styles.btnSubpestanaActiva]}
            onPress={() => setSubpantallaAlterno('CATALOGO')}
          >
            <Text style={[styles.btnSubpestanaTexto, subpantallaAlterno === 'CATALOGO' && styles.textoActivoPestana]}>
              📦 Catálogo ({sobrantes.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btnSubpestana, subpantallaAlterno === 'CARRITO' && styles.btnSubpestanaActiva]}
            onPress={() => setSubpantallaAlterno('CARRITO')}
          >
            <Text style={[styles.btnSubpestanaTexto, subpantallaAlterno === 'CARRITO' && styles.textoActivoPestana]}>
              🛒 Carrito ({carritoSobrantes.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btnSubpestana, subpantallaAlterno === 'SURTIDO' && styles.btnSubpestanaActiva]}
            onPress={() => setSubpantallaAlterno('SURTIDO')}
          >
            <Text style={[styles.btnSubpestanaTexto, subpantallaAlterno === 'SURTIDO' && styles.textoActivoPestana]}>
              📋 Surtido ({solicitudesSurtido.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* VISTA 1: CATÁLOGO DE MATERIALES CON COSTOS Y GAVETAS */}
        {subpantallaAlterno === 'CATALOGO' && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* BUSCADOR PREDICTIVO */}
            <View style={styles.cajaBuscadorPredictivo}>
              <Text style={{ fontSize: 16 }}>🔍</Text>
              <TextInput
                style={styles.inputBuscador}
                placeholder="Buscar por código, material, proyecto o gaveta..."
                placeholderTextColor="#64748b"
                value={busquedaSobrante}
                onChangeText={setBusquedaSobrante}
              />
              {busquedaSobrante.length > 0 && (
                <TouchableOpacity onPress={() => setBusquedaSobrante('')}>
                  <Text style={{ color: '#94a3b8', fontSize: 16 }}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {sobrantesFiltrados.map((item) => (
              <View key={item.id} style={styles.cardSobranteItem}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.codigoSobrante}>{item.id}</Text>
                  <View style={styles.badgeProyecto}>
                    <Text style={styles.badgeProyectoTexto}>🏗️ {item.proyectoOrigen}</Text>
                  </View>
                </View>

                <Text style={styles.descSobrante}>{item.descripcion}</Text>

                {/* UBICACIÓN EN GAVETA & CATEGORÍA */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 }}>
                  <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: '600' }}>
                    📍 {item.ubicacion || 'Almacén General'}
                  </Text>
                  <Text style={{ color: '#94A3B8', fontSize: 11 }}>
                    • 🏷️ {item.categoria || (item.almacenTipo === 'GENERAL' ? 'MRO' : 'Técnico')}
                  </Text>
                </View>

                {/* FILA DE CONTROLES: COSTO, AJUSTE MANUAL (+ / -) Y BOTÓN AGREGAR A CARRITO */}
                <View style={styles.filaControlesSobrante}>
                  <View>
                    <Text style={{ color: '#10B981', fontSize: 12, fontWeight: 'bold' }}>
                      💲 ${(item.costoUnitario || 0).toLocaleString('es-MX')} MXN
                    </Text>
                    <Text style={{ color: '#64748B', fontSize: 10 }}>por {item.unidad}</Text>
                  </View>

                  {/* AJUSTE MANUAL DE STOCK */}
                  <View style={styles.cajaAjusteManual}>
                    <Text style={styles.labelStockAjuste}>Stock:</Text>
                    <TouchableOpacity
                      style={styles.btnAjusteMini}
                      onPress={() => ajustarStockManual(item.id, -1)}
                    >
                      <Text style={styles.btnAjusteMiniTexto}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.valorStockGrande}>{item.stock}</Text>
                    <TouchableOpacity
                      style={styles.btnAjusteMini}
                      onPress={() => ajustarStockManual(item.id, +1)}
                    >
                      <Text style={styles.btnAjusteMiniTexto}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={[styles.btnPedirCarrito, item.stock === 0 && { backgroundColor: '#334155' }]}
                    disabled={item.stock === 0}
                    onPress={() => agregarAlCarritoSobrante(item)}
                  >
                    <Text style={styles.btnPedirCarritoTexto}>
                      {item.stock === 0 ? 'Agotado' : '+ Carrito'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* VISTA 2: CARRITO DE MATERIALES CON TOTALES Y PRE-VALE */}
        {subpantallaAlterno === 'CARRITO' && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.seccionTitulo}>CARRITO POR ORDEN DE TRABAJO</Text>
              <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: 'bold' }}>
                {gruposOtCarrito.length} {gruposOtCarrito.length === 1 ? 'OT activa' : 'OTs activas'}
              </Text>
            </View>

            {carritoSobrantes.length === 0 ? (
              <View style={styles.cajaVacia}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🛒</Text>
                <Text style={{ color: '#94a3b8', textAlign: 'center' }}>
                  El carrito está vacío. Agrega refacciones desde el catálogo seleccionando la OT correspondiente.
                </Text>
              </View>
            ) : (
              <>
                {/* SELECTOR DE FILTRO POR OT SI HAY MÁS DE UNA */}
                {gruposOtCarrito.length > 1 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginVertical: 8 }}>
                    <TouchableOpacity
                      style={[styles.chipOtCasada, filtroOtCarrito === 'TODAS' && styles.chipOtCasadaActiva]}
                      onPress={() => setFiltroOtCarrito('TODAS')}
                    >
                      <Text style={[styles.chipOtCasadaTexto, filtroOtCarrito === 'TODAS' && styles.chipOtCasadaTextoActiva]}>
                        🌐 Ver Todas ({gruposOtCarrito.length} OTs)
                      </Text>
                    </TouchableOpacity>
                    {gruposOtCarrito.map((g) => {
                      const sel = filtroOtCarrito === g.otId;
                      return (
                        <TouchableOpacity
                          key={g.otId}
                          style={[styles.chipOtCasada, sel && styles.chipOtCasadaActiva]}
                          onPress={() => setFiltroOtCarrito(g.otId)}
                        >
                          <Text style={[styles.chipOtCasadaTexto, sel && styles.chipOtCasadaTextoActiva]}>
                            📋 {g.otId} ({g.items.length})
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                {/* BLOQUES SEGMENTADOS POR ORDEN DE TRABAJO */}
                {(filtroOtCarrito === 'TODAS' ? gruposOtCarrito : gruposOtCarrito.filter((g) => g.otId === filtroOtCarrito)).map((grupo) => {
                  return (
                    <View key={grupo.otId} style={styles.cajaOtGrupoCarrito}>
                      {/* CABECERA DE LA ORDEN DE TRABAJO */}
                      <View style={styles.headerOtGrupoCarrito}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ fontSize: 14 }}>📋</Text>
                            <Text style={styles.tituloOtGrupoCarrito}>
                              {grupo.ot.id} • {grupo.ot.tag}
                            </Text>
                          </View>
                          <Text style={styles.subOtGrupoCarrito} numberOfLines={1}>
                            📁 {grupo.ot.proyecto}
                          </Text>
                          <Text style={styles.cecoOtGrupoCarrito} numberOfLines={1}>
                            🏷️ CeCo: {grupo.ot.cuentaCargo}
                          </Text>
                        </View>
                        <View style={styles.badgeSubtotalOtGrupo}>
                          <Text style={styles.badgeSubtotalOtGrupoTexto}>
                            ${grupo.totalCosto.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                          </Text>
                          <Text style={{ color: '#94A3B8', fontSize: 10, textAlign: 'right' }}>
                            {grupo.items.length} {grupo.items.length === 1 ? 'partida' : 'partidas'}
                          </Text>
                        </View>
                      </View>

                      {/* PARTIDAS ASIGNADAS A ESTA OT */}
                      {grupo.items.map((c) => {
                        const subtotalItem = (c.costoUnitario || 0) * c.cantidadPedida;
                        return (
                          <View key={c.id} style={styles.cardCarritoItem}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.codigoSobrante}>{c.id}</Text>
                              <Text style={styles.descSobrante}>{c.descripcion}</Text>
                              <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>
                                📍 {c.ubicacion || 'Almacén'}
                              </Text>
                              <Text style={{ color: '#10B981', fontSize: 12, fontWeight: 'bold', marginTop: 4 }}>
                                💲 ${(c.costoUnitario || 0).toLocaleString('es-MX')} c/u • Subtotal: ${subtotalItem.toLocaleString('es-MX')} MXN
                              </Text>
                            </View>

                            {/* CONTROLES (+ / -) Y BORRAR */}
                            <View style={styles.cajaControlesCarrito}>
                              <TouchableOpacity
                                style={styles.btnAjusteMini}
                                onPress={() => modificarCantidadCarrito(c.id, grupo.otId, -1)}
                              >
                                <Text style={styles.btnAjusteMiniTexto}>-</Text>
                              </TouchableOpacity>
                              <Text style={styles.valorStockGrande}>{c.cantidadPedida}</Text>
                              <TouchableOpacity
                                style={styles.btnAjusteMini}
                                onPress={() => modificarCantidadCarrito(c.id, grupo.otId, +1)}
                              >
                                <Text style={styles.btnAjusteMiniTexto}>+</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={{ marginLeft: 6, padding: 4 }}
                                onPress={() => eliminarItemCarrito(c.id, grupo.otId)}
                              >
                                <Ionicons name="trash-outline" size={16} color="#EF476F" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        );
                      })}

                      {/* BOTONES DIRECTOS PARA ESTA OT: PREVISUALIZAR FLOTANTE Y SURTIR */}
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                        <TouchableOpacity
                          style={[styles.btnAccionOtGrupo, { backgroundColor: '#0284C7', borderColor: '#38BDF8' }]}
                          activeOpacity={0.85}
                          onPress={() => abrirPreValeParaOT(grupo.otId)}
                        >
                          <Ionicons name="document-text-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                          <Text style={styles.btnAccionOtGrupoTexto}>
                            🪟 Previsualizar Pre-Vale
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.btnAccionOtGrupo, { backgroundColor: '#10B981', borderColor: '#34D399' }]}
                          activeOpacity={0.85}
                          onPress={() => confirmarSurtidoOT(grupo.otId)}
                        >
                          <Ionicons name="checkmark-done-circle-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                          <Text style={styles.btnAccionOtGrupoTexto}>
                            📦 Confirmar y Surtir
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}

                {/* CAJA TOTALIZADORA GLOBAL */}
                <View style={styles.cajaTotalCarrito}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.textoTotalCarritoLabel}>TOTAL GENERAL DEL CARRITO:</Text>
                    <Text style={styles.textoTotalCarritoValor}>
                      ${totalCostoCarritoActual.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                    </Text>
                  </View>
                  <Text style={{ color: '#64748B', fontSize: 11, marginTop: 4 }}>
                    Suma consolidada de todas las órdenes en espera de despacho
                  </Text>
                </View>
              </>
            )}
          </ScrollView>
        )}

        {/* VISTA 3: BANDEJA DE SURTIDO Y CONFIRMACIÓN DE ENTREGA */}
        {subpantallaAlterno === 'SURTIDO' && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* BOTÓN INSTITUCIONAL: ACCESO A BÓVEDA HISTÓRICA */}
            <TouchableOpacity
              style={{
                backgroundColor: '#0F172A',
                borderColor: '#F59E0B',
                borderWidth: 1.5,
                borderRadius: 12,
                paddingVertical: 11,
                paddingHorizontal: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 10,
                marginBottom: 10,
              }}
              activeOpacity={0.85}
              onPress={() => setModalBovedaVisible(true)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(245, 158, 11, 0.2)', justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name="archive-outline" size={20} color="#F59E0B" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 13 }}>
                    🗄️ Bóveda Histórica & Consulta por Año
                  </Text>
                  <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 1 }}>
                    Auditoría multi-año, búsqueda por Tag y exportación limpia para Sheets
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#F59E0B" />
            </TouchableOpacity>

            <Text style={styles.seccionTitulo}>BANDEJA DE PREPARACIÓN & SURTIDO FÍSICO</Text>
            <Text style={styles.seccionDesc}>
              El almacenista entrega las partes y confirma la recepción para descontar stock y sumar el costo a la OT.
            </Text>

            {/* FILTROS RÁPIDOS DE ESTADO DE VALE */}
            <View style={{ flexDirection: 'row', gap: 6, marginVertical: 8 }}>
              <TouchableOpacity
                style={[styles.chipOtCasada, filtroSurtido === 'TODOS' && styles.chipOtCasadaActiva]}
                onPress={() => setFiltroSurtido('TODOS')}
              >
                <Text style={[styles.chipOtCasadaTexto, filtroSurtido === 'TODOS' && styles.chipOtCasadaTextoActiva]}>
                  🌐 Todos ({solicitudesSurtido.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chipOtCasada, filtroSurtido === 'ENTREGADOS' && styles.chipOtCasadaActiva]}
                onPress={() => setFiltroSurtido('ENTREGADOS')}
              >
                <Text style={[styles.chipOtCasadaTexto, filtroSurtido === 'ENTREGADOS' && styles.chipOtCasadaTextoActiva]}>
                  ✅ Entregados ({solicitudesSurtido.filter((s) => s.estatus === 'SURTIDO_Y_DESCONTADO').length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chipOtCasada, filtroSurtido === 'PENDIENTES' && styles.chipOtCasadaActiva]}
                onPress={() => setFiltroSurtido('PENDIENTES')}
              >
                <Text style={[styles.chipOtCasadaTexto, filtroSurtido === 'PENDIENTES' && styles.chipOtCasadaTextoActiva]}>
                  ⏳ Pendientes ({solicitudesSurtido.filter((s) => s.estatus !== 'SURTIDO_Y_DESCONTADO').length})
                </Text>
              </TouchableOpacity>
            </View>

            {(filtroSurtido === 'ENTREGADOS'
              ? solicitudesSurtido.filter((s) => s.estatus === 'SURTIDO_Y_DESCONTADO')
              : filtroSurtido === 'PENDIENTES'
              ? solicitudesSurtido.filter((s) => s.estatus !== 'SURTIDO_Y_DESCONTADO')
              : solicitudesSurtido
            ).length === 0 ? (
              <View style={styles.cajaVacia}>
                <Text style={{ color: '#94a3b8' }}>
                  {filtroSurtido === 'PENDIENTES'
                    ? 'No hay solicitudes de surtido pendientes.'
                    : filtroSurtido === 'ENTREGADOS'
                    ? 'No hay vales entregados registrados.'
                    : 'No hay solicitudes de surtido registradas.'}
                </Text>
              </View>
            ) : (
              (filtroSurtido === 'ENTREGADOS'
                ? solicitudesSurtido.filter((s) => s.estatus === 'SURTIDO_Y_DESCONTADO')
                : filtroSurtido === 'PENDIENTES'
                ? solicitudesSurtido.filter((s) => s.estatus !== 'SURTIDO_Y_DESCONTADO')
                : solicitudesSurtido
              ).map((sol) => {
                const esEntregado = sol.estatus === 'SURTIDO_Y_DESCONTADO';
                return (
                  <View
                    key={sol.id}
                    style={[styles.cardSolicitudSurtido, esEntregado && { borderColor: '#1f3d2b', backgroundColor: '#0c1a14' }]}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={styles.idSolicitudTexto}>{sol.id}</Text>
                      <View style={[styles.badgeSurtido, { backgroundColor: esEntregado ? '#065f46' : '#854d0e' }]}>
                        <Text style={styles.badgeSurtidoTexto}>{esEntregado ? '✅ ENTREGADO' : '⏳ PENDIENTE'}</Text>
                      </View>
                    </View>

                    {/* DATOS CASADOS DE LA ORDEN DE TRABAJO */}
                    <View style={styles.cajaDatosCasadosSurtido}>
                      <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: 'bold' }}>
                        📋 OT: {sol.otId || 'OT-2026-001'} ({sol.otTag || 'Equipo'})
                      </Text>
                      <Text style={{ color: '#CBD5E1', fontSize: 11, marginTop: 2 }}>
                        📁 Proyecto: {sol.proyecto || 'General'} • 🏷️ CeCo: {sol.cuentaCargo || 'CC-General'}
                      </Text>
                      <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>
                        👤 Solicitante: {sol.solicitante} • Hora: {sol.fechaHora}
                      </Text>
                    </View>

                    <View style={styles.lineaDivisora} />
                    <Text style={{ color: '#cbd5e1', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>
                      Materiales a Entregar:
                    </Text>
                    {sol.items.map((i) => (
                      <Text key={i.id} style={{ color: '#e2e8f0', fontSize: 12 }}>
                        • {i.cantidadPedida} {i.unidad} - {i.descripcion} [📍 {i.ubicacion || 'Almacén'}] (${((i.costoUnitario || 0) * i.cantidadPedida).toLocaleString('es-MX')} MXN)
                      </Text>
                    ))}

                    <Text style={{ color: '#10B981', fontWeight: 'bold', fontSize: 13, marginTop: 8 }}>
                      💰 Costo Total del Pedido: ${(sol.totalCosto || 0).toLocaleString('es-MX')} MXN
                    </Text>

                    {/* BOTONES DE SURTIDO & EXPORTACIÓN DEL VALE */}
                    {!esEntregado ? (
                      <View style={{ gap: 8, marginTop: 8 }}>
                        <TouchableOpacity
                          style={styles.btnConfirmarRecepcion}
                          activeOpacity={0.85}
                          onPress={() => confirmarRecepcionEntrega(sol.id)}
                        >
                          <Text style={styles.btnConfirmarRecepcionTexto}>
                            📦 Confirmar Entrega Físico (Descontar Stock y Cargar Costo)
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.btnConfirmarRecepcion, { backgroundColor: '#1E293B', borderColor: '#38BDF8' }]}
                          activeOpacity={0.85}
                          onPress={() => abrirValeEntregado(sol)}
                        >
                          <Text style={[styles.btnConfirmarRecepcionTexto, { color: '#38BDF8', fontSize: 12 }]}>
                            📄 Ver Detalle / Previsualizar Solicitud
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={[styles.btnConfirmarRecepcion, { backgroundColor: '#0284C7', borderColor: '#38BDF8', marginTop: 10 }]}
                        activeOpacity={0.85}
                        onPress={() => abrirValeEntregado(sol)}
                      >
                        <Text style={[styles.btnConfirmarRecepcionTexto, { color: '#FFFFFF' }]}>
                          📤 Exportar Vale Entregado (PDF / WhatsApp / Copiar)
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </ScrollView>
        )}

        {/* MODAL 1: CARGA Y CODIFICACIÓN DE NUEVO SOBRANTE */}
        <Modal visible={modalCargaSobranteVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <Text style={styles.modalTitulo}>Codificar Material / Insumo</Text>
              <Text style={styles.modalSub}>
                Asigna un código único para integrar el material al Almacén General de Planta.
              </Text>

              <Text style={styles.inputLabel}>DESCRIPCIÓN DEL MATERIAL SOBRANTE *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. Cable Apantallado 2x18 AWG, Conector Swagelok, etc."
                placeholderTextColor="#64748b"
                value={nuevoSobranteDesc}
                onChangeText={setNuevoSobranteDesc}
              />

              <Text style={styles.inputLabel}>PROYECTO DE ORIGEN</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. Automatización Prensa MP-1, Caldera 2"
                placeholderTextColor="#64748b"
                value={nuevoSobranteProy}
                onChangeText={setNuevoSobranteProy}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>CANTIDAD *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Ej. 15"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    value={nuevoSobranteCant}
                    onChangeText={setNuevoSobranteCant}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>UNIDAD</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="PZA, MTS, KG"
                    placeholderTextColor="#64748b"
                    value={nuevoSobranteUnidad}
                    onChangeText={setNuevoSobranteUnidad}
                  />
                </View>
              </View>

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalCargaSobranteVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#10b981' }]}
                  onPress={darAltaSobranteManual}
                >
                  <Text style={styles.btnModalTexto}>Generar Código y Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MODAL 2: RETORNO DE MATERIALES DE PROYECTO */}
        <Modal visible={modalReingresoProyectoVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCardGrande, { maxHeight: '90%' }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitulo}>📥 Retorno Masivo de Excedentes de Proyecto</Text>
                <Text style={styles.modalSub}>
                  Reintegra al Almacén General de Planta los materiales y conexiones sobrantes de obras y proyectos.
                </Text>

                {/* CABECERA DE ENTREGA */}
                <View style={{ backgroundColor: '#0B132B', borderRadius: 8, padding: 12, marginBottom: 12 }}>
                  <Text style={styles.inputLabel}>PROYECTO DE ORIGEN *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Ej. Modernización Prensa MP-1 / Cogeneración Fase 3"
                    placeholderTextColor="#64748B"
                    value={proyOrigenDevolucion}
                    onChangeText={setProyOrigenDevolucion}
                  />

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>DEPTO. EMISOR *</Text>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Ej. Instrumentación / Mecánica"
                        placeholderTextColor="#64748B"
                        value={deptoEmisorDevolucion}
                        onChangeText={setDeptoEmisorDevolucion}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>RESPONSABLE QUE ENTREGA *</Text>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Nombre y nómina"
                        placeholderTextColor="#64748B"
                        value={responsableEntregaDevolucion}
                        onChangeText={setResponsableEntregaDevolucion}
                      />
                    </View>
                  </View>
                </View>

                {/* BOTÓN CARGAR PLANTILLA */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={styles.inputLabel}>LISTA DE MATERIALES (EXCEL / CSV)</Text>
                  <TouchableOpacity
                    style={{ backgroundColor: '#1E293B', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#38BDF8' }}
                    onPress={cargarEjemploMasivoExcedentes}
                  >
                    <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: 'bold' }}>⚡ Cargar Ejemplo / Plantilla</Text>
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={[styles.textInput, { height: 95, textAlignVertical: 'top', fontSize: 11, fontFamily: 'monospace' }]}
                  placeholder="Pega aquí los renglones de tu archivo Excel o CSV:\nCODIGO, DESCRIPCION, CANTIDAD, UNIDAD, ESTADO"
                  placeholderTextColor="#64748B"
                  multiline
                  value={textoMasivoDevolucion}
                  onChangeText={setTextoMasivoDevolucion}
                />

                <TouchableOpacity
                  style={{
                    backgroundColor: '#0284C7',
                    paddingVertical: 10,
                    borderRadius: 8,
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                  onPress={procesarTextoMasivoExcedentes}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 }}>
                    🔍 Validar y Previsualizar Partidas ({partidasValidadasDevolucion.length})
                  </Text>
                </TouchableOpacity>

                {/* TABLA PREVIA DE PARTIDAS VALIDADAS */}
                {partidasValidadasDevolucion.length > 0 && (
                  <View style={styles.tablaPreviaPartidas}>
                    <View style={styles.filaTablaPreviaHeader}>
                      <Text style={[styles.colTablaPreviaHeader, { width: 30 }]}>#</Text>
                      <Text style={[styles.colTablaPreviaHeader, { width: 85 }]}>Código</Text>
                      <Text style={[styles.colTablaPreviaHeader, { flex: 1 }]}>Descripción</Text>
                      <Text style={[styles.colTablaPreviaHeader, { width: 55, textAlign: 'center' }]}>Cant</Text>
                    </View>
                    {partidasValidadasDevolucion.map((partida, idx) => (
                      <View key={partida.id} style={styles.filaTablaPreviaItem}>
                        <Text style={[styles.colTablaPreviaTexto, { width: 30, color: '#94A3B8' }]}>{idx + 1}</Text>
                        <Text style={[styles.colTablaPreviaTexto, { width: 85, color: '#38BDF8', fontWeight: 'bold' }]}>{partida.codigo}</Text>
                        <Text style={[styles.colTablaPreviaTexto, { flex: 1 }]} numberOfLines={1}>{partida.descripcion}</Text>
                        <Text style={[styles.colTablaPreviaTexto, { width: 55, textAlign: 'center', color: '#10B981', fontWeight: 'bold' }]}>
                          {partida.cantidad} {partida.unidad}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.filaBotonesModal}>
                  <TouchableOpacity
                    style={[styles.btnModal, { backgroundColor: '#334155' }]}
                    onPress={() => setModalReingresoProyectoVisible(false)}
                  >
                    <Text style={styles.btnModalTexto}>Cancelar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btnModal, { backgroundColor: '#10B981' }]}
                    onPress={confirmarIngresoStockExcedentes}
                  >
                    <Text style={[styles.btnModalTexto, { fontWeight: 'bold' }]}>
                      📦 Confirmar e Ingresar a Stock
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* MODAL 3: COMPROBANTE OFICIAL DIGITAL DE RETORNO */}
        <Modal visible={modalComprobanteVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCardGrande, { maxHeight: '90%' }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.comprobanteBoxOficial}>
                  <Text style={styles.comprobanteTituloOficial}>COMPROBANTE OFICIAL DE RETORNO</Text>
                  <Text style={styles.comprobanteSubOficial}>ALMACÉN GENERAL • PLANTA GUADALUPE / MONTERREY</Text>

                  {comprobanteActivo && (
                    <>
                      <View style={styles.comprobanteDatoFila}>
                        <Text style={styles.comprobanteLabel}>FOLIO DE DEVOLUCIÓN:</Text>
                        <Text style={[styles.comprobanteValor, { color: '#F59E0B' }]}>{comprobanteActivo.folio}</Text>
                      </View>
                      <View style={styles.comprobanteDatoFila}>
                        <Text style={styles.comprobanteLabel}>FECHA Y HORA:</Text>
                        <Text style={styles.comprobanteValor}>{comprobanteActivo.fechaHora}</Text>
                      </View>
                      <View style={styles.comprobanteDatoFila}>
                        <Text style={styles.comprobanteLabel}>PROYECTO ORIGEN:</Text>
                        <Text style={styles.comprobanteValor}>{comprobanteActivo.proyectoOrigen}</Text>
                      </View>
                      <View style={styles.comprobanteDatoFila}>
                        <Text style={styles.comprobanteLabel}>DEPTO. EMISOR:</Text>
                        <Text style={styles.comprobanteValor}>{comprobanteActivo.deptoEmisor}</Text>
                      </View>
                      <View style={styles.comprobanteDatoFila}>
                        <Text style={styles.comprobanteLabel}>ENTREGÓ:</Text>
                        <Text style={styles.comprobanteValor}>{comprobanteActivo.responsableEntrega}</Text>
                      </View>
                      <View style={styles.comprobanteDatoFila}>
                        <Text style={styles.comprobanteLabel}>RECIBIÓ (ALMACÉN):</Text>
                        <Text style={styles.comprobanteValor}>{comprobanteActivo.almacenistaRecibe}</Text>
                      </View>

                      <Text style={[styles.inputLabel, { marginTop: 14, color: '#00A8E8' }]}>
                        PARTIDAS INGRESADAS AL INVENTARIO ({comprobanteActivo.totalPartidas}):
                      </Text>
                      {comprobanteActivo.partidas.map((item, i) => (
                        <View key={item.id} style={{ paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#1E293B' }}>
                          <Text style={{ color: '#E2E8F0', fontSize: 11 }}>
                            {i + 1}. <Text style={{ color: '#38BDF8', fontWeight: 'bold' }}>[{item.codigo}]</Text> {item.descripcion}
                          </Text>
                          <Text style={{ color: '#10B981', fontSize: 10, fontWeight: 'bold' }}>
                            Cant: {item.cantidad} {item.unidad} • Estado: {item.estado}
                          </Text>
                        </View>
                      ))}
                    </>
                  )}
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
                  <TouchableOpacity
                    style={[styles.btnModal, { flex: 1, backgroundColor: '#0284C7' }]}
                    onPress={copiarComprobanteDevolucion}
                  >
                    <Text style={styles.btnModalTexto}>📋 Copiar Comprobante</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btnModal, { flex: 1, backgroundColor: '#334155' }]}
                    onPress={() => setModalComprobanteVisible(false)}
                  >
                    <Text style={styles.btnModalTexto}>Cerrar Acuse</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

                {/* =============================================================== */}
        {/* MODAL UNIVERSAL v46: EXPORTACIÓN DE VALES (PDF, WHATSAPP, COPIA) */}
        {/* =============================================================== */}
        <Modal visible={modalReporteValeVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCardGrande, { maxHeight: '92%', backgroundColor: '#0B132B', borderColor: valeVisualizado?.esEntregado ? '#10B981' : '#0284C7' }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* CABECERA */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                    <Text style={{ fontSize: 22 }}>{valeVisualizado?.esEntregado ? '✅' : '📤'}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.modalTitulo, { color: valeVisualizado?.esEntregado ? '#10B981' : '#00A8E8', fontSize: 16 }]}>
                        {valeVisualizado?.titulo || 'Comprobante de Materiales'}
                      </Text>
                      <Text style={{ color: '#94A3B8', fontSize: 11 }}>Folio: {valeVisualizado?.folio || 'S/F'}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => setModalReporteValeVisible(false)}>
                    <Text style={{ color: '#94A3B8', fontSize: 22, padding: 4 }}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* BADGE DE ESTATUS */}
                <View style={[
                  styles.badgeEstatusValeModal,
                  { backgroundColor: valeVisualizado?.esEntregado ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', borderColor: valeVisualizado?.esEntregado ? '#10B981' : '#F59E0B' }
                ]}>
                  <Text style={[styles.badgeEstatusValeModalTexto, { color: valeVisualizado?.esEntregado ? '#34D399' : '#FBBF24' }]}>
                    {valeVisualizado?.estatusTexto || 'REGISTRO DE MATERIALES'}
                  </Text>
                </View>

                {/* TICKET / COMPROBANTE OFICIAL */}
                <View style={styles.ticketPrevaleContainer}>
                  <Text style={styles.ticketPrevaleHeader}>=================================================</Text>
                  <Text style={styles.ticketPrevaleTitulo}>PCM NEXO • {valeVisualizado?.titulo ? valeVisualizado.titulo.toUpperCase() : 'VALE OFICIAL'}</Text>
                  <Text style={styles.ticketPrevaleHeader}>=================================================</Text>
                  <Text style={styles.ticketDatoTexto}>📄 FOLIO OFICIAL     : {valeVisualizado?.folio}</Text>
                  <Text style={styles.ticketDatoTexto}>📋 ORDEN DE TRABAJO : {valeVisualizado?.otId} ({valeVisualizado?.otTag})</Text>
                  <Text style={styles.ticketDatoTexto}>📁 PROYECTO ASOCIADO: {valeVisualizado?.proyecto}</Text>
                  <Text style={styles.ticketDatoTexto}>🏷️ CUENTA DE CARGO  : {valeVisualizado?.cuentaCargo}</Text>
                  <Text style={styles.ticketDatoTexto}>👤 SOLICITANTE / NÓM: {valeVisualizado?.solicitante}</Text>
                  <Text style={styles.ticketDatoTexto}>🏭 PLANTA / SEDE    : {valeVisualizado?.planta}</Text>
                  <Text style={styles.ticketDatoTexto}>📦 ALMACÉN          : {valeVisualizado?.almacenTipo}</Text>
                  <Text style={styles.ticketDatoTexto}>📅 FECHA SOLICITUD  : {valeVisualizado?.fechaHora}</Text>
                  {valeVisualizado?.fechaEntrega ? (
                    <Text style={styles.ticketDatoTexto}>⏱️ FECHA ENTREGA    : {valeVisualizado.fechaEntrega}</Text>
                  ) : null}
                  <Text style={styles.ticketPrevaleDivider}>-------------------------------------------------</Text>
                  <Text style={[styles.ticketDatoTexto, { fontWeight: 'bold', color: '#F59E0B' }]}>
                    PARTIDAS ({valeVisualizado?.items ? valeVisualizado.items.length : 0}):
                  </Text>

                  {(valeVisualizado?.items || []).map((it, idx) => (
                    <View key={idx} style={{ marginVertical: 4 }}>
                      <Text style={styles.ticketItemTexto}>
                        {idx + 1}. [{it.id}] {it.descripcion}
                      </Text>
                      <Text style={styles.ticketItemSubTexto}>
                        • Cant: {it.cantidad} {it.unidad} | Ubic: {it.ubicacion || 'Almacén'}
                      </Text>
                      <Text style={styles.ticketItemSubTexto}>
                        • P.Unit: ${(it.costoUnitario || 0).toLocaleString('es-MX')} MXN | Subtotal: ${(it.subtotal || 0).toLocaleString('es-MX')} MXN
                      </Text>
                    </View>
                  ))}

                  <Text style={styles.ticketPrevaleDivider}>-------------------------------------------------</Text>
                  <Text style={styles.ticketTotalTexto}>
                    💰 TOTAL: ${(valeVisualizado?.totalCosto || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                  </Text>
                  <Text style={styles.ticketPrevaleHeader}>=================================================</Text>
                </View>

                {/* BOTÓN DESTACADO: CONFIRMAR Y SURTIR ENTREGA DIRECTAMENTE DESDE EL PRE-VALE FLOTANTE */}
                {!valeVisualizado?.esEntregado && (
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#10B981', borderColor: '#34D399', marginVertical: 8 }]}
                    activeOpacity={0.85}
                    onPress={() => confirmarSurtidoOT(valeVisualizado?.otId)}
                  >
                    <Ionicons name="checkmark-done-circle" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={[styles.btnModalAccionExportTexto, { fontSize: 13, fontWeight: 'bold' }]}>
                      📦 Confirmar y Surtir Entrega Ahora (Descontar Stock)
                    </Text>
                  </TouchableOpacity>
                )}

                {/* OPCIONES DE EXPORTACIÓN */}
                <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: 'bold', marginTop: 12, marginBottom: 8, textAlign: 'center' }}>
                  OPCIONES DE EXPORTACIÓN & ENVÍO:
                </Text>

                <View style={{ gap: 8 }}>
                  {/* BOTÓN 1: WHATSAPP */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#128C7E', borderColor: '#25D366' }]}
                    activeOpacity={0.85}
                    onPress={() => compartirValeWhatsApp(valeVisualizado?.textoPlano || '')}
                  >
                    <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.btnModalAccionExportTexto}>💬 Enviar por WhatsApp</Text>
                  </TouchableOpacity>

                  {/* BOTÓN 2: PDF / IMPRIMIR */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#0284C7', borderColor: '#38BDF8' }]}
                    activeOpacity={0.85}
                    onPress={() => imprimirOPdfVale(valeVisualizado?.textoPlano || '', valeVisualizado?.titulo || 'Vale de Materiales')}
                  >
                    <Ionicons name="print-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.btnModalAccionExportTexto}>📄 Imprimir / Guardar en PDF</Text>
                  </TouchableOpacity>

                  {/* BOTÓN 3: COPIAR AL PORTAPAPELES */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#4F46E5', borderColor: '#818CF8' }]}
                    activeOpacity={0.85}
                    onPress={() => copiarValePortapapeles(valeVisualizado?.textoPlano || '')}
                  >
                    <Ionicons name="copy-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.btnModalAccionExportTexto}>📋 Copiar al Portapapeles</Text>
                  </TouchableOpacity>

                  {/* BOTÓN 4: CERRAR */}
                  <TouchableOpacity
                    style={[styles.btnModalAccionExport, { backgroundColor: '#334155', borderColor: '#475569', marginTop: 4 }]}
                    activeOpacity={0.85}
                    onPress={() => setModalReporteValeVisible(false)}
                  >
                    <Text style={styles.btnModalAccionExportTexto}>Cerrar Comprobante</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* =================================================================== */}
        {/* MODAL BÓVEDA HISTÓRICA: CONSULTA POR AÑO Y EXPORTACIÓN PARA SHEETS  */}
        {/* =================================================================== */}
        <Modal visible={modalBovedaVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCardGrande, { maxHeight: '92%', backgroundColor: '#0B132B', borderColor: '#F59E0B' }]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* CABECERA */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                    <Text style={{ fontSize: 22 }}>🗄️</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.modalTitulo, { color: '#F59E0B', fontSize: 16 }]}>
                        Bóveda Histórica de Vales de Almacén
                      </Text>
                      <Text style={{ color: '#94A3B8', fontSize: 11 }}>
                        Consulta de refacciones despachadas a través de los años • Planta Guadalupe
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => setModalBovedaVisible(false)}>
                    <Text style={{ color: '#94A3B8', fontSize: 22, padding: 4 }}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* SELECTOR DE AÑO CON SCROLL HORIZONTAL (HISTORIAL 10 AÑOS A LA FECHA) */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 4 }}>
                  <Text style={{ color: '#CBD5E1', fontSize: 11, fontWeight: 'bold' }}>
                    SELECCIONA EL AÑO DE AUDITORÍA:
                  </Text>
                  <Text style={{ color: '#F59E0B', fontSize: 10 }}>
                    ↔️ Desliza horizontalmente (10 años)
                  </Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6, paddingVertical: 4, marginBottom: 10 }}
                >
                  {listaAniosBoveda.map((a) => {
                    const sel = bovedaAnioSeleccionado === a.id;
                    return (
                      <TouchableOpacity
                        key={a.id}
                        style={[
                          styles.chipOtCasada,
                          sel && { backgroundColor: '#F59E0B', borderColor: '#FBBF24' },
                        ]}
                        onPress={() => setBovedaAnioSeleccionado(a.id)}
                      >
                        <Text style={[styles.chipOtCasadaTexto, sel && { color: '#071224', fontWeight: 'bold' }]}>
                          {a.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* BUSCADOR PREDICTIVO EN BÓVEDA */}
                <View style={[styles.cajaBuscadorPredictivo, { marginBottom: 10 }]}>
                  <Text style={{ fontSize: 15 }}>🔍</Text>
                  <TextInput
                    style={styles.inputBuscador}
                    placeholder="Buscar por OT, Tag, CeCo, Refacción o Técnico..."
                    placeholderTextColor="#64748B"
                    value={busquedaBoveda}
                    onChangeText={setBusquedaBoveda}
                  />
                  {busquedaBoveda.length > 0 && (
                    <TouchableOpacity onPress={() => setBusquedaBoveda('')}>
                      <Text style={{ color: '#94A3B8', fontSize: 16 }}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* TARJETA TOTALIZADORA DEL PERIODO */}
                <View style={{
                  backgroundColor: '#0F172A',
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: '#334155',
                  padding: 12,
                  marginBottom: 10,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <View>
                    <Text style={{ color: '#94A3B8', fontSize: 10, fontWeight: 'bold' }}>
                      REGISTROS ENCONTRADOS:
                    </Text>
                    <Text style={{ color: '#38BDF8', fontSize: 15, fontWeight: 'bold' }}>
                      {valesBovedaFiltrados.length} Vales Surtidos
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: '#94A3B8', fontSize: 10, fontWeight: 'bold' }}>
                      IMPORTE TOTAL PERIODO:
                    </Text>
                    <Text style={{ color: '#10B981', fontSize: 15, fontWeight: 'bold' }}>
                      ${totalGastoBovedaFiltrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                    </Text>
                  </View>
                </View>

                {/* BOTÓN MAESTRO: DESCARGAR ARCHIVO CSV (EXCEL / SHEETS) */}
                <TouchableOpacity
                  style={[styles.btnModalAccionExport, { backgroundColor: '#047857', borderColor: '#10B981', marginBottom: 12 }]}
                  activeOpacity={0.85}
                  onPress={exportarReporteCSVBoveda}
                >
                  <Ionicons name="download-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={[styles.btnModalAccionExportTexto, { fontSize: 13, fontWeight: 'bold' }]}>
                    📥 Descargar Reporte en Formato CSV (Excel / Sheets)
                  </Text>
                </TouchableOpacity>

                {/* LISTADO DE VALES DEL AÑO SELECCIONADO */}
                <Text style={{ color: '#CBD5E1', fontSize: 11, fontWeight: 'bold', marginBottom: 6 }}>
                  VALES AUDITADOS ({valesBovedaFiltrados.length}):
                </Text>

                {valesBovedaFiltrados.length === 0 ? (
                  <View style={[styles.cajaVacia, { padding: 20 }]}>
                    <Text style={{ color: '#94A3B8', textAlign: 'center' }}>
                      No se encontraron vales para el año {bovedaAnioSeleccionado} con ese filtro de búsqueda.
                    </Text>
                  </View>
                ) : (
                  valesBovedaFiltrados.map((val) => (
                    <View
                      key={val.id}
                      style={[
                        styles.cardSolicitudSurtido,
                        { borderColor: '#334155', backgroundColor: '#0F172A', marginBottom: 8 },
                      ]}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={[styles.idSolicitudTexto, { color: '#F59E0B' }]}>
                          {val.folioVale || val.id}
                        </Text>
                        <View style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', borderWidth: 1, borderColor: '#10B981', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                          <Text style={{ color: '#34D399', fontSize: 10, fontWeight: 'bold' }}>
                            📅 {val.anio || '2026'} • ENTREGADO
                          </Text>
                        </View>
                      </View>

                      <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: 'bold', marginTop: 4 }}>
                        📋 OT: {val.otId || 'OT-2026-001'} ({val.otTag || 'Equipo'})
                      </Text>
                      <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>
                        📁 {val.proyecto || 'General'} • 🏷️ {val.cuentaCargo || 'CC-General'}
                      </Text>
                      <Text style={{ color: '#CBD5E1', fontSize: 11, marginTop: 2 }}>
                        👤 Solicitó: {val.solicitante} • Fecha: {val.fechaEntrega || val.fechaHora}
                      </Text>

                      <View style={[styles.lineaDivisora, { marginVertical: 6 }]} />

                      <Text style={{ color: '#E2E8F0', fontSize: 11 }}>
                        • {(val.items || []).map((it) => `${it.cantidadPedida || it.cantidad}x ${it.descripcion}`).join(', ')}
                      </Text>

                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                        <Text style={{ color: '#10B981', fontWeight: 'bold', fontSize: 12 }}>
                          💰 Total: ${(val.totalCosto || 0).toLocaleString('es-MX')} MXN
                        </Text>
                        <TouchableOpacity
                          style={{
                            backgroundColor: '#0284C7',
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            borderRadius: 6,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 4,
                          }}
                          activeOpacity={0.85}
                          onPress={() => abrirValeEntregado(val)}
                        >
                          <Ionicons name="document-text-outline" size={13} color="#FFFFFF" />
                          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' }}>
                            Ver / Exportar
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}

                <TouchableOpacity
                  style={[styles.btnModalAccionExport, { backgroundColor: '#334155', borderColor: '#475569', marginTop: 8 }]}
                  activeOpacity={0.85}
                  onPress={() => setModalBovedaVisible(false)}
                >
                  <Text style={styles.btnModalAccionExportTexto}>Cerrar Bóveda</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ==========================================================================
  // RENDER 8: MÓDULO 4 - PRÉSTAMO Y RESGUARDO DE HERRAMIENTAS
  // ==========================================================================
  if (vistaActual === 'HERRAMIENTAS') {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🧰 Control Herramientas</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* CABECERA */}
        <View style={styles.headerNavegacion}>
          
          <Text style={styles.headerTituloSeccion}>Resguardo de Herramienta</Text>
          <TouchableOpacity
            style={styles.btnTopAccion}
            onPress={() => setModalAltaHerramientaVisible(true)}
          >
            <Text style={styles.btnTopAccionTexto}>+ Nueva</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContenido}>
          {/* BUSCADOR PÚBLICO */}
          <View style={styles.cajaBuscadorPredictivo}>
            <Text style={{ fontSize: 16 }}>🔍</Text>
            <TextInput
              style={styles.inputBuscador}
              placeholder="Buscar herramienta, serie o resguardante actual..."
              placeholderTextColor="#64748b"
              value={busquedaHerramienta}
              onChangeText={setBusquedaHerramienta}
            />
          </View>

          <Text style={styles.seccionTitulo}>
            CATÁLOGO PÚBLICO DE HERRAMIENTAS ({herramientasOrdenadas.length})
          </Text>
          <Text style={styles.seccionDesc}>
            Prioridad: Arriba se muestran las herramientas en préstamo o con piezas pendientes.
          </Text>

          {/* LISTA PRIORIZADA */}
          {herramientasOrdenadas.map((herr) => {
            const estaEnPrestamo = herr.estadoPrestamo === 'EN_PRESTAMO';
            const estaIncompleto = herr.estadoPrestamo === 'INCOMPLETO';
            const badgeBg = estaIncompleto ? '#b91c1c' : estaEnPrestamo ? '#b45309' : '#047857';

            return (
              <View
                key={herr.id}
                style={[
                  styles.cardHerramientaItem,
                  estaIncompleto && { borderColor: '#ef4444' },
                  estaEnPrestamo && { borderColor: '#f59e0b' },
                ]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.codigoHerramienta}>{herr.id} • Serie: {herr.serie}</Text>
                  <View style={[styles.badgeEstadoHerr, { backgroundColor: badgeBg }]}>
                    <Text style={styles.badgeEstadoHerrTexto}>
                      {estaIncompleto ? '⚠️ INCOMPLETO' : estaEnPrestamo ? '⏳ EN PRÉSTAMO' : '✅ DISPONIBLE'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.nombreHerrGrande}>{herr.nombre}</Text>

                {/* RESGUARDANTE VISIBLE PÚBLICAMENTE */}
                <View style={styles.cajaResguardante}>
                  <Text style={{ fontSize: 14 }}>👤</Text>
                  <View style={{ marginLeft: 6 }}>
                    <Text style={{ color: '#94a3b8', fontSize: 11 }}>Resguardante Actual:</Text>
                    <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>
                      {herr.resguardanteActual}
                    </Text>
                  </View>
                </View>

                {herr.fechaSalida && (
                  <Text style={{ color: '#cbd5e1', fontSize: 11, marginTop: 4 }}>
                    📅 Fecha de Salida: {herr.fechaSalida}
                  </Text>
                )}

                <Text style={{ color: '#94a3b8', fontSize: 11, marginTop: 2 }}>
                  📝 Notas: {herr.notas}
                </Text>

                {/* BOTÓN PARA DEVOLUCIÓN Y VALIDACIÓN */}
                {(estaEnPrestamo || estaIncompleto) && (
                  <TouchableOpacity
                    style={styles.btnDevolverHerramienta}
                    activeOpacity={0.85}
                    onPress={() => abrirModalDevolucion(herr)}
                  >
                    <Text style={styles.btnDevolverHerramientaTexto}>
                      📥 Validar Devolución / Entrega al Taller
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>

        {/* MODAL: ALTA DE NUEVA HERRAMIENTA DISPONIBLE */}
        <Modal visible={modalAltaHerramientaVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <Text style={styles.modalTitulo}>Alta de Herramienta en Catálogo</Text>
              <Text style={styles.modalSub}>
                Cualquier usuario puede registrar un equipo y asignarle su resguardante.
              </Text>

              <Text style={styles.inputLabel}>NOMBRE DE LA HERRAMIENTA *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. Calibrador Fluke 754, Torquímetro Digital"
                placeholderTextColor="#64748b"
                value={nuevaHerrNombre}
                onChangeText={setNuevaHerrNombre}
              />

              <Text style={styles.inputLabel}>NÚMERO DE SERIE / INVENTARIO *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. FLK-754-001, SN-892144"
                placeholderTextColor="#64748b"
                value={nuevaHerrSerie}
                onChangeText={setNuevaHerrSerie}
              />

              <Text style={styles.inputLabel}>RESGUARDANTE INICIAL (Opcional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Nombre o dejar vacío para Banco de Taller"
                placeholderTextColor="#64748b"
                value={nuevaHerrResguardante}
                onChangeText={setNuevaHerrResguardante}
              />

              <Text style={styles.inputLabel}>PIEZAS / ACCESORIOS INCLUIDOS (Separados por coma)</Text>
              <TextInput
                style={[styles.textInput, { height: 60 }]}
                placeholder="Ej. Sondas rojas/negras, Estuche rígido, Cargador"
                placeholderTextColor="#64748b"
                multiline
                value={nuevaHerrPiezas}
                onChangeText={setNuevaHerrPiezas}
              />

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalAltaHerramientaVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#f59e0b' }]}
                  onPress={registrarNuevaHerramienta}
                >
                  <Text style={[styles.btnModalTexto, { color: '#000' }]}>Guardar en Catálogo</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MODAL: VALIDACIÓN OBLIGATORIA DE DEVOLUCIÓN (CONFORME VS INCOMPLETO) */}
        <Modal visible={modalDevolucionVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <Text style={styles.modalTitulo}>Validación de Devolución</Text>
              <Text style={styles.modalSub}>
                Revisa cada componente antes de liberar la herramienta:
              </Text>

              <Text style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: 13, marginBottom: 8 }}>
                {herramientaParaDevolver?.nombre}
              </Text>

              {herramientaParaDevolver?.piezasRequeridas.map((pieza, idx) => {
                const checked = !!checklistDevolucion[idx];
                return (
                  <TouchableOpacity
                    key={idx}
                    style={styles.filaCheckPieza}
                    onPress={() =>
                      setChecklistDevolucion((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                  >
                    <View style={[styles.checkboxCuadro, checked && styles.checkboxActivo]}>
                      {checked && <Text style={styles.checkIcono}>✓</Text>}
                    </View>
                    <Text style={{ color: '#cbd5e1', fontSize: 13, marginLeft: 10, flex: 1 }}>
                      {pieza}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {/* ACCIONES DE CIERRE DEVOLUCIÓN */}
              <View style={{ marginTop: 16 }}>
                <TouchableOpacity
                  style={[styles.btnModalAccionDevolucion, { backgroundColor: '#10b981' }]}
                  onPress={() => procesarDevolucionHerramienta('CONFORME')}
                >
                  <Text style={styles.btnModalDevTexto}>
                    ✅ Entregado / Conformidad (Equipo Completo)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModalAccionDevolucion, { backgroundColor: '#ef4444', marginTop: 8 }]}
                  onPress={() => procesarDevolucionHerramienta('INCOMPLETO')}
                >
                  <Text style={styles.btnModalDevTexto}>
                    ⚠️ Faltan Piezas / Marcar como "Incompleto"
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModalAccionDevolucion, { backgroundColor: '#334155', marginTop: 8 }]}
                  onPress={() => setModalDevolucionVisible(false)}
                >
                  <Text style={[styles.btnModalDevTexto, { color: '#94a3b8' }]}>Cerrar sin Cambios</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ==========================================================================
  // RENDER: MÓDULO 4 - AUDITORÍA FORENSE & CONDICIONES INSEGURAS DE ACCESO
  // ==========================================================================

  // ==========================================================================
  // RENDER 9: MÓDULO 6 - PANEL DE ADMINISTRACIÓN & AUDITORÍA FORENSE
  // ==========================================================================
    // ==========================================================================
  // RENDER: MÓDULO 6 - SEGURIDAD INDUSTRIAL & CONDICIONES INSEGURAS (EHS)
  // ==========================================================================
  if (vistaActual === 'SEGURIDAD_EHS') {
    const esSegurista = usuarioActivo?.rol === 'SEGURISTA' || usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const esAdmin = usuarioActivo?.rol === 'ADMIN' || usuarioActivo?.rol === 'SUPER_ADMIN';

    const totalAbiertas = condicionesInseguras.filter((c) => c.estatus === 'REPORTADA' || c.estatus === 'EN_ATENCION').length;
    const totalCriticas = condicionesInseguras.filter((c) => c.nivelRiesgo === 'CRITICO' && c.estatus !== 'CERRADA_CONFORME').length;
    const totalPorValidar = condicionesInseguras.filter((c) => c.estatus === 'RESUELTA_EHS').length;
    const totalCerradas = condicionesInseguras.filter((c) => c.estatus === 'CERRADA_CONFORME').length;

    const condicionesFiltradas = condicionesInseguras.filter((item) => {
      if (filtroEstatusSeguridad === 'REPORTADA') return item.estatus === 'REPORTADA';
      if (filtroEstatusSeguridad === 'EN_ATENCION') return item.estatus === 'EN_ATENCION';
      if (filtroEstatusSeguridad === 'RESUELTA_EHS') return item.estatus === 'RESUELTA_EHS';
      if (filtroEstatusSeguridad === 'CERRADA_CONFORME') return item.estatus === 'CERRADA_CONFORME';
      return true;
    });

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🛡️ Seguridad EHS</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* CABECERA SUPERIOR */}
        <View style={styles.headerNavegacion}>
          
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.headerTituloSeccion}>Seguridad & EHS</Text>
            <Text style={{ color: '#94A3B8', fontSize: 10, fontWeight: '600' }}>Condiciones Inseguras en Planta</Text>
          </View>
          <TouchableOpacity
            style={[styles.btnTopAccion, { backgroundColor: '#EF476F' }]}
            onPress={() => setModalNuevoReporteVisible(true)}
          >
            <Text style={styles.btnTopAccionTexto}>+ Reportar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContenido}>
          {/* BANNER INFORMATIVO PROTOCOLO */}
          <View style={styles.cajaBannerEhs}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-checkmark" size={20} color="#06D6A0" style={{ marginRight: 8 }} />
              <Text style={styles.tituloBannerEhs}>PROTOCOLO DE SEGURIDAD CON DOBLE CIERRE</Text>
            </View>
            <Text style={styles.subBannerEhs}>
              Trazabilidad 100% cerrada: Levanta el reporte en piso ➔ Seguridad EHS mitiga el peligro ➔ El solicitante valida en sitio y otorga el visto bueno final.
            </Text>
          </View>

          {/* KPIS DE SEGURIDAD EN VIVO */}
          <View style={styles.filaKPIsEhs}>
            <View style={[styles.cardKPIEhs, { borderColor: '#EF476F' }]}>
              <Text style={[styles.numeroKPIEhs, { color: '#EF476F' }]}>{totalCriticas}</Text>
              <Text style={styles.labelKPIEhs}>Peligros Críticos</Text>
            </View>
            <View style={[styles.cardKPIEhs, { borderColor: '#F59E0B' }]}>
              <Text style={[styles.numeroKPIEhs, { color: '#F59E0B' }]}>{totalAbiertas}</Text>
              <Text style={styles.labelKPIEhs}>En Atención EHS</Text>
            </View>
            <View style={[styles.cardKPIEhs, { borderColor: '#00A8E8' }]}>
              <Text style={[styles.numeroKPIEhs, { color: '#00A8E8' }]}>{totalPorValidar}</Text>
              <Text style={styles.labelKPIEhs}>Por Validar Solicitante</Text>
            </View>
            <View style={[styles.cardKPIEhs, { borderColor: '#06D6A0' }]}>
              <Text style={[styles.numeroKPIEhs, { color: '#06D6A0' }]}>{totalCerradas}</Text>
              <Text style={styles.labelKPIEhs}>Cerradas Conforme</Text>
            </View>
          </View>

          {/* BARRA DE PESTAÑAS DE FILTRO */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {[
              { id: 'TODAS', label: `Todas (${condicionesInseguras.length})` },
              { id: 'REPORTADA', label: `🚨 Nuevas (${condicionesInseguras.filter((c) => c.estatus === 'REPORTADA').length})` },
              { id: 'EN_ATENCION', label: `⚠️ En Mitigación (${condicionesInseguras.filter((c) => c.estatus === 'EN_ATENCION').length})` },
              { id: 'RESUELTA_EHS', label: `⏳ Por Validar (${condicionesInseguras.filter((c) => c.estatus === 'RESUELTA_EHS').length})` },
              { id: 'CERRADA_CONFORME', label: `✅ Cerradas (${condicionesInseguras.filter((c) => c.estatus === 'CERRADA_CONFORME').length})` },
            ].map((tab) => {
              const activo = filtroEstatusSeguridad === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tabFiltroEhs, activo && styles.tabFiltroEhsActivo]}
                  onPress={() => setFiltroEstatusSeguridad(tab.id)}
                >
                  <Text style={[styles.textoTabFiltroEhs, activo && styles.textoTabFiltroEhsActivo]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* LISTADO DE TARJETAS DE CONDICIONES INSEGURAS */}
          {condicionesFiltradas.length === 0 ? (
            <View style={styles.cajaSinResultadosEhs}>
              <Ionicons name="checkmark-circle-outline" size={44} color="#06D6A0" />
              <Text style={styles.textoSinResultadosTitulo}>Sin condiciones pendientes</Text>
              <Text style={styles.textoSinResultadosSub}>No se encontraron reportes en este estado de seguridad.</Text>
            </View>
          ) : (
            condicionesFiltradas.map((item) => {
              const esCritico = item.nivelRiesgo === 'CRITICO';
              const esAlto = item.nivelRiesgo === 'ALTO';
              const colorRiesgo = esCritico ? '#EF476F' : esAlto ? '#F59E0B' : '#00A8E8';

              const esResuelta = item.estatus === 'RESUELTA_EHS';
              const esCerrada = item.estatus === 'CERRADA_CONFORME';
              const esEnAtencion = item.estatus === 'EN_ATENCION';
              const esReportada = item.estatus === 'REPORTADA';

              return (
                <View key={item.id} style={[styles.cardCondicionInsegura, { borderColor: colorRiesgo }]}>
                  {/* CABECERA TARJETA */}
                  <View style={styles.filaTopCardEhs}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={styles.codigoCondicion}>{item.id}</Text>
                      <View style={[styles.badgeRiesgoEhs, { backgroundColor: colorRiesgo + '22', borderColor: colorRiesgo }]}>
                        <Text style={[styles.textoBadgeRiesgoEhs, { color: colorRiesgo }]}>
                          {esCritico ? '🔴 CRÍTICO' : esAlto ? '🟠 ALTO' : '🟡 MEDIO'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.badgeEstatusEhs}>
                      <Text style={styles.textoBadgeEstatusEhs}>
                        {esReportada
                          ? '🚨 REPORTADA'
                          : esEnAtencion
                          ? '⚠️ EN MITIGACIÓN'
                          : esResuelta
                          ? '⏳ ESPERA VISTO BUENO'
                          : '✅ CERRADA'}
                      </Text>
                    </View>
                  </View>

                  {/* ÁREA Y FECHA */}
                  <View style={styles.filaAreaFechaEhs}>
                    <Text style={styles.textoAreaEhs}>📍 {item.area}</Text>
                    <Text style={styles.textoFechaEhs}>⏱️ {item.fechaHora}</Text>
                  </View>

                  {/* TIPO DE PELIGRO Y DESCRIPCIÓN */}
                  <View style={styles.cajaTipoPeligroEhs}>
                    <Text style={styles.labelTipoPeligro}>PELIGRO: <Text style={{ color: '#FFFFFF' }}>{item.tipoPeligro}</Text></Text>
                  </View>
                  <Text style={styles.descPeligroEhs}>{item.descripcion}</Text>

                  {/* SOLICITANTE */}
                  <View style={styles.filaSolicitanteEhs}>
                    <Ionicons name="person-circle-outline" size={14} color="#94A3B8" style={{ marginRight: 4 }} />
                    <Text style={styles.textoSolicitanteEhs}>
                      Reportado por: <Text style={{ color: '#E2E8F0', fontWeight: 'bold' }}>{item.solicitanteNombre}</Text> (Nómina #{item.solicitanteNomina})
                    </Text>
                  </View>

                  {/* INTERVENCIÓN DE SEGURIDAD EHS (SI EXISTE) */}
                  {(esResuelta || esCerrada || esEnAtencion) && (
                    <View style={styles.cajaIntervencionEhs}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Ionicons name="shield-checkmark" size={14} color="#06D6A0" style={{ marginRight: 4 }} />
                        <Text style={styles.tituloIntervencionEhs}>
                          Intervención de Seguridad EHS: {item.seguristaNombre || 'Jorge Salcedo (Segurista EHS)'}
                        </Text>
                      </View>
                      <Text style={styles.textoDetalleMitigacion}>
                        {item.accionMitigacionEhs || 'En proceso de inspección física y acordonamiento perimetral.'}
                      </Text>
                      {item.fechaResolucionEhs ? (
                        <Text style={styles.textoFechaMitigacion}>Fecha Mitigación: {item.fechaResolucionEhs}</Text>
                      ) : null}
                    </View>
                  )}

                  {/* CIERRE DE CONFORMIDAD DEL SOLICITANTE (SI ESTÁ CERRADA) */}
                  {esCerrada && (
                    <View style={styles.cajaCierreConforme}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Ionicons name="checkmark-done-circle" size={16} color="#06D6A0" style={{ marginRight: 6 }} />
                        <Text style={styles.tituloCierreConforme}>Visto Bueno de Cierre por Solicitante en Sitio:</Text>
                      </View>
                      <Text style={styles.textoCierreConforme}>{item.comentarioCierre}</Text>
                      <Text style={styles.fechaCierreConforme}>Cierre verificado: {item.fechaCierre}</Text>
                    </View>
                  )}

                  {/* BOTONES INTERACTIVOS SEGÚN EL FLUJO */}
                  <View style={styles.filaAccionesEhs}>
                    {/* ACCIÓN 1: SEGURISTA TOMA ATENCIÓN */}
                    {esReportada && (
                      <TouchableOpacity
                        style={[styles.btnAccionEhs, { backgroundColor: '#F59E0B' }]}
                        activeOpacity={0.85}
                        onPress={() => tomarAtencionEhs(item.id)}
                      >
                        <Ionicons name="hand-right-outline" size={16} color="#0B132B" style={{ marginRight: 6 }} />
                        <Text style={[styles.textoBtnAccionEhs, { color: '#0B132B' }]}>Tomar para Atención EHS</Text>
                      </TouchableOpacity>
                    )}

                    {/* ACCIÓN 2: SEGURISTA REGISTRA MITIGACIÓN */}
                    {esEnAtencion && (
                      <TouchableOpacity
                        style={[styles.btnAccionEhs, { backgroundColor: '#00A8E8' }]}
                        activeOpacity={0.85}
                        onPress={() => {
                          setCondicionSeleccionadaEhs(item);
                          setTextoMitigacionEhs('');
                          setModalMitigacionEhsVisible(true);
                        }}
                      >
                        <Ionicons name="create-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                        <Text style={styles.textoBtnAccionEhs}>Registrar Mitigación EHS</Text>
                      </TouchableOpacity>
                    )}

                    {/* ACCIÓN 3: SOLICITANTE VALIDA EN SITIO Y DA VISTO BUENO */}
                    {esResuelta && (
                      <View style={{ width: '100%' }}>
                        <View style={styles.bannerEsperaValidacion}>
                          <Ionicons name="time" size={16} color="#F59E0B" style={{ marginRight: 6 }} />
                          <Text style={styles.textoEsperaValidacion}>
                            Seguridad EHS aplicó mitigación. Requiere Visto Bueno del Solicitante en sitio:
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                          <TouchableOpacity
                            style={[styles.btnAccionEhs, { flex: 1, backgroundColor: '#06D6A0' }]}
                            activeOpacity={0.85}
                            onPress={() => {
                              setCondicionParaCierre(item);
                              setComentarioCierreSolicitante('Verificado en sitio: el riesgo ha sido eliminado correctamente.');
                              setModalCierreSolicitanteVisible(true);
                            }}
                          >
                            <Ionicons name="checkmark-circle" size={16} color="#0B132B" style={{ marginRight: 4 }} />
                            <Text style={[styles.textoBtnAccionEhs, { color: '#0B132B' }]}>Validar y Cerrar</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.btnAccionEhs, { flex: 1, backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#EF476F' }]}
                            activeOpacity={0.85}
                            onPress={() => rechazarResolucionSolicitante(item)}
                          >
                            <Ionicons name="close-circle-outline" size={16} color="#EF476F" style={{ marginRight: 4 }} />
                            <Text style={[styles.textoBtnAccionEhs, { color: '#EF476F' }]}>Riesgo Persiste</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}

                    {/* ESTADO FINAL: CERRADA DE CONFORMIDAD */}
                    {esCerrada && (
                      <View style={styles.badgeDobleCertificado}>
                        <Ionicons name="ribbon-outline" size={16} color="#06D6A0" style={{ marginRight: 6 }} />
                        <Text style={styles.textoDobleCertificado}>Ciclo Completo: Mitigado por EHS y Aprobado por Solicitante</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* ================================================================= */}
        {/* MODAL 1: LEVANTAR NUEVA CONDICIÓN INSEGURA (CUALQUIER TRABAJADOR)  */}
        {/* ================================================================= */}
        <Modal visible={modalNuevoReporteVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Ionicons name="warning-outline" size={22} color="#EF476F" style={{ marginRight: 8 }} />
                <Text style={styles.modalTitulo}>Levantar Condición Insegura</Text>
              </View>
              <Text style={styles.modalSub}>
                Emite un reporte preventivo de riesgo para intervención inmediata de Seguridad EHS.
              </Text>

              <Text style={styles.inputLabel}>ÁREA O EQUIPO AFECTADO *</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {['Máquina MP-1', 'Máquina MP-2', 'Máquina MP-3', 'Calderas & Vapor', 'PTAR', 'Taller Mecánico'].map((area) => (
                  <TouchableOpacity
                    key={area}
                    style={[styles.chipSeleccionEhs, nuevoReporteArea === area && styles.chipSeleccionEhsActivo]}
                    onPress={() => setNuevoReporteArea(area)}
                  >
                    <Text style={[styles.textoChipEhs, nuevoReporteArea === area && styles.textoChipEhsActivo]}>{area}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>TIPO DE PELIGRO *</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {['Derrame de Químico / Aceite', 'Eléctrico / Cable Expuesto', 'Térmico / Vapor', 'Mecánico / Guarda Faltante', 'Caída / Altura'].map((peligro) => (
                  <TouchableOpacity
                    key={peligro}
                    style={[styles.chipSeleccionEhs, nuevoReportePeligro === peligro && styles.chipSeleccionEhsActivo]}
                    onPress={() => setNuevoReportePeligro(peligro)}
                  >
                    <Text style={[styles.textoChipEhs, nuevoReportePeligro === peligro && styles.textoChipEhsActivo]}>{peligro}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>NIVEL DE RIESGO ESTIMADO *</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                {[
                  { id: 'CRITICO', label: '🔴 CRÍTICO', color: '#EF476F' },
                  { id: 'ALTO', label: '🟠 ALTO', color: '#F59E0B' },
                  { id: 'MEDIO', label: '🟡 MEDIO', color: '#00A8E8' },
                ].map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    style={[
                      styles.btnNivelRiesgo,
                      nuevoReporteRiesgo === r.id && { backgroundColor: r.color, borderColor: r.color },
                    ]}
                    onPress={() => setNuevoReporteRiesgo(r.id)}
                  >
                    <Text
                      style={[
                        styles.textoBtnNivelRiesgo,
                        nuevoReporteRiesgo === r.id && { color: '#0B132B', fontWeight: '900' },
                      ]}
                    >
                      {r.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>DESCRIPCIÓN DETALLADA DEL PELIGRO *</Text>
              <TextInput
                style={[styles.textInput, { height: 75, textAlignVertical: 'top' }]}
                placeholder="Describe el hallazgo: ubicación exacta, equipo involucrado y riesgo para las personas..."
                placeholderTextColor="#64748b"
                multiline
                value={nuevoReporteDesc}
                onChangeText={setNuevoReporteDesc}
              />

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalNuevoReporteVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#EF476F' }]}
                  onPress={levantarNuevaCondicionInsegura}
                >
                  <Text style={[styles.btnModalTexto, { color: '#FFFFFF' }]}>🚨 Emitir Reporte EHS</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ================================================================= */}
        {/* MODAL 2: REGISTRAR MITIGACIÓN DE SEGURIDAD EHS                     */}
        {/* ================================================================= */}
        <Modal visible={modalMitigacionEhsVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Ionicons name="shield-checkmark-outline" size={22} color="#06D6A0" style={{ marginRight: 8 }} />
                <Text style={styles.modalTitulo}>Registrar Mitigación EHS</Text>
              </View>
              <Text style={styles.modalSub}>
                Folio: <Text style={{ color: '#00A8E8', fontWeight: 'bold' }}>{condicionSeleccionadaEhs?.id}</Text> • {condicionSeleccionadaEhs?.area}
              </Text>

              <View style={styles.cajaResumenPeligroModal}>
                <Text style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 11 }}>PELIGRO REPORTADO:</Text>
                <Text style={{ color: '#cbd5e1', fontSize: 12 }}>{condicionSeleccionadaEhs?.descripcion}</Text>
              </View>

              <Text style={styles.inputLabel}>MEDIDA CORRECTIVA / MITIGACIÓN APLICADA *</Text>
              <TextInput
                style={[styles.textInput, { height: 90, textAlignVertical: 'top' }]}
                placeholder="Detalla las acciones tomadas: acordonamiento, colocación de guardas, material absorbente, bloqueo, etc..."
                placeholderTextColor="#64748b"
                multiline
                value={textoMitigacionEhs}
                onChangeText={setTextoMitigacionEhs}
              />

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalMitigacionEhsVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#00A8E8' }]}
                  onPress={confirmarResolucionEhs}
                >
                  <Text style={styles.btnModalTexto}>Certificar y Enviar a Solicitante</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ================================================================= */}
        {/* MODAL 3: VISTO BUENO Y CIERRE DE CONFORMIDAD POR SOLICITANTE        */}
        {/* ================================================================= */}
        <Modal visible={modalCierreSolicitanteVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Ionicons name="checkmark-done-circle-outline" size={24} color="#06D6A0" style={{ marginRight: 8 }} />
                <Text style={styles.modalTitulo}>Cierre de Conformidad</Text>
              </View>
              <Text style={styles.modalSub}>
                Folio: <Text style={{ color: '#06D6A0', fontWeight: 'bold' }}>{condicionParaCierre?.id}</Text> • Validación en Sitio
              </Text>

              <View style={styles.cajaResumenPeligroModal}>
                <Text style={{ color: '#06D6A0', fontWeight: 'bold', fontSize: 11 }}>SOLUCIÓN APLICADA POR EHS:</Text>
                <Text style={{ color: '#cbd5e1', fontSize: 12 }}>{condicionParaCierre?.accionMitigacionEhs}</Text>
              </View>

              <Text style={styles.inputLabel}>COMENTARIO DE INSPECCIÓN EN SITIO</Text>
              <TextInput
                style={[styles.textInput, { height: 75, textAlignVertical: 'top' }]}
                placeholder="Ej. Inspeccionado en sitio: guarda reinstalada correctamente y piso limpio de lubricante..."
                placeholderTextColor="#64748b"
                multiline
                value={comentarioCierreSolicitante}
                onChangeText={setComentarioCierreSolicitante}
              />

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalCierreSolicitanteVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#06D6A0' }]}
                  onPress={confirmarCierreSolicitante}
                >
                  <Text style={[styles.btnModalTexto, { color: '#0B132B' }]}>Firmar y Cerrar de Conformidad</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }


  if (vistaActual === 'AUDITORIA_SEGURIDAD') {
    const esAdmin = usuarioActivo?.rol === 'ADMIN_PARO' || usuarioActivo?.rol === 'SUPER_ADMIN';

    if (!esAdmin) {
      return (
        <SafeAreaView style={styles.safeContainer}>
          <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🔒 Acceso Restringido</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

          <View style={styles.headerNavegacion}>
            
            <Text style={styles.headerTituloSeccion}>Acceso Restringido</Text>
          </View>
          <View style={styles.cajaRestringidaCostos}>
            <Text style={{ fontSize: 48, marginBottom: 14 }}>🔒</Text>
            <Text style={styles.tituloRestringido}>PANEL DE ADMINISTRACIÓN RESTRINGIDO</Text>
            <Text style={styles.descRestringido}>
              Esta consola de enrolamiento y auditoría forense está reservada exclusivamente para el Administrador del Paro (#3096) y Super Administrador (#9999).
            </Text>
            <TouchableOpacity style={styles.btnVolverMenu} onPress={() => setVistaActual('MENU')}>
              <Text style={styles.btnVolverMenuTexto}>Volver al Menú Principal</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>👑 Panel Administración</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* CABECERA ADMINISTRATIVA */}
        <View style={styles.headerNavegacion}>
          
          <Text style={styles.headerTituloSeccion}>Panel del Administrador</Text>
          <TouchableOpacity
            style={styles.btnTopAccion}
            onPress={() => setModalRegistroVisible(true)}
          >
            <Text style={styles.btnTopAccionTexto}>➕ Nuevo Técnico</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContenido}>
          {/* BANNER PRINCIPAL DE ADMINISTRACIÓN */}
          <View style={styles.cajaAvisoSeguridad}>
            <Text style={{ fontSize: 26, marginRight: 10 }}>👑</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: 14 }}>
                ESTACIÓN DE ADMINISTRACIÓN DE PLANTA
              </Text>
              <Text style={{ color: '#cbd5e1', fontSize: 11, marginTop: 2 }}>
                Administrador: <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>{usuarioActivo?.nombre}</Text> • Sede: {usuarioActivo?.planta}
              </Text>
              <Text style={{ color: '#94a3b8', fontSize: 10, marginTop: 2 }}>
                Gestión centralizada de personal y monitoreo de condiciones inseguras por intentos de duplicidad de nómina.
              </Text>
            </View>
          </View>

          {/* BOTÓN DESTACADO PARA REGISTRAR NUEVO PERSONAL */}
          <TouchableOpacity
            style={styles.btnRegistrarAdminGrande}
            activeOpacity={0.85}
            onPress={() => setModalRegistroVisible(true)}
          >
            <Text style={styles.btnRegistrarAdminGrandeTexto}>
              ➕ REGISTRAR NUEVO TÉCNICO EN PLANTA (NÓMINA ÚNICA)
            </Text>
          </TouchableOpacity>

          {/* SECCIÓN 1: CENSO DE PERSONAL EN PLANTA */}
          <Text style={styles.seccionTitulo}>CENSO DE PERSONAL REGISTRADO ({usuarios.length})</Text>
          <Text style={styles.seccionDesc}>
            Colaboradores activos autorizados con credenciales para operar en plataformas PCM:
          </Text>

          {usuarios.map((usr) => {
            const iconRol = usr.rol === 'TECNICO' ? '🛠️' : usr.rol === 'PROGRAMADOR' ? '📅' : usr.rol === 'ALMACEN' ? '📦' : usr.rol === 'ADMIN_PARO' ? '⏱️' : '👑';
            return (
              <View key={usr.nomina} style={styles.cardUsuarioCenso}>
                <View style={styles.avatarUsuarioCenso}>
                  <Text style={styles.avatarUsuarioTexto}>{iconRol}</Text>
                </View>
                <View style={styles.infoUsuarioCenso}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.nombreUsuarioCenso}>{usr.nombre}</Text>
                    <View style={styles.badgeUsuarioActivo}>
                      <Text style={styles.badgeUsuarioActivoTexto}>🟢 ACTIVO</Text>
                    </View>
                  </View>
                  <Text style={styles.rolUsuarioCenso}>
                    Nómina: <Text style={{ color: '#38bdf8', fontWeight: 'bold' }}>#{usr.nomina}</Text> • Rol: {usr.rol}
                  </Text>
                  <Text style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>
                    📍 Sede: {usr.planta || 'Planta Guadalupe / Monterrey'}
                  </Text>
                </View>
              </View>
            );
          })}

          {/* SECCIÓN 2: BITÁCORA FORENSE DE CONDICIONES INSEGURAS */}
          <Text style={[styles.seccionTitulo, { marginTop: 20 }]}>
            BITÁCORA FORENSE: CONDICIONES INSEGURAS ({reportesSeguridad.length})
          </Text>
          <Text style={styles.seccionDesc}>
            Eventos generados automáticamente por intentos de enrolamiento con números de nómina ya asignados:
          </Text>

          {reportesSeguridad.map((rep) => (
            <View key={rep.id} style={styles.cardReporteSeguridad}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.idReporteTexto}>{rep.id}</Text>
                <View style={styles.badgeAlertaInsegura}>
                  <Text style={styles.badgeAlertaInseguraTexto}>{rep.tipo.toUpperCase()}</Text>
                </View>
              </View>

              <Text style={{ color: '#fca5a5', fontWeight: 'bold', fontSize: 13, marginTop: 4 }}>
                Nómina Implicada: #{rep.nominaAfectada}
              </Text>
              <Text style={{ color: '#cbd5e1', fontSize: 12, marginTop: 2 }}>{rep.descripcion}</Text>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={{ color: '#94a3b8', fontSize: 10 }}>📅 {rep.fechaHora}</Text>
                <Text style={{ color: '#f59e0b', fontSize: 10, fontWeight: 'bold' }}>
                  Estatus: {rep.estatus}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* MODAL EXCLUSIVO DEL ADMINISTRADOR: REGISTRO CON VALIDACIÓN ÚNICA DE NÓMINA */}
        <Modal
          visible={modalRegistroVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalRegistroVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCardGrande}>
              <Text style={styles.modalTitulo}>➕ Enrolar Personal en Planta PCM</Text>
              <Text style={styles.modalSub}>
                El sistema valida automáticamente que el número de nómina no esté asignado. Si existe duplicidad, se cancelará y emitirá una Condición Insegura.
              </Text>

              <Text style={styles.inputLabel}>NÚMERO DE NÓMINA OFICIAL *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. 1024 (prueba una existente para ver el bloqueo)"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={nuevaNomina}
                onChangeText={setNuevaNomina}
              />

              <Text style={styles.inputLabel}>NOMBRE COMPLETO *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Nombre y Apellidos del colaborador"
                placeholderTextColor="#64748b"
                value={nuevoNombre}
                onChangeText={setNuevoNombre}
              />

              <Text style={styles.inputLabel}>ROL / PUESTO EN PLANTA *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                {['TECNICO', 'PROGRAMADOR', 'ALMACEN', 'ADMIN_PARO'].map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.btnFiltroEsp, nuevoRol === r && styles.btnFiltroEspActivo]}
                    onPress={() => setNuevoRol(r)}
                  >
                    <Text style={[styles.btnFiltroEspTexto, nuevoRol === r && styles.btnFiltroEspTextoActivo]}>
                      {r === 'TECNICO' ? '🛠️ Técnico' : r === 'PROGRAMADOR' ? '📅 Programador' : r === 'ALMACEN' ? '📦 Almacén' : '⏱️ Admin Paro'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>SEDE / PLANTA ASIGNADA *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                {PLANTAS_PCM.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.btnFiltroEsp, nuevaPlanta === p.nombre && styles.btnFiltroEspActivo]}
                    onPress={() => setNuevaPlanta(p.nombre)}
                  >
                    <Text style={[styles.btnFiltroEspTexto, nuevaPlanta === p.nombre && styles.btnFiltroEspTextoActivo]}>
                      {p.nombre}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>NIP DE SEGURIDAD (4 DÍGITOS) *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Código numérico"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                secureTextEntry
                value={nuevoNip}
                onChangeText={setNuevoNip}
              />

              <View style={styles.filaBotonesModal}>
                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#334155' }]}
                  onPress={() => setModalRegistroVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnModal, { backgroundColor: '#0284c7' }]}
                  onPress={registrarNuevoUsuario}
                >
                  <Text style={styles.btnModalTexto}>Validar y Enrolar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ==========================================================================
  // RENDER: MÓDULO DE MANTENIMIENTO DE PLANTA PCM (BITÁCORA 5 ETAPAS & TIEMPOS)
  // ==========================================================================

  // ==========================================================================
  // RENDER 10: MÓDULO 5 - CONTROL DE PAROS DE MÁQUINA MP-1
  // ==========================================================================
  if (vistaActual === 'PARO_MAQUINA') {
    const esAdmin = usuarioActivo?.rol === 'ADMIN_PARO' || usuarioActivo?.rol === 'SUPER_ADMIN';
    const actividadesFiltradas = actividadesParo.filter((a) => {
      if (filtroCuadrillaParo === 'TODOS') return true;
      return a.tipoPersonal === filtroCuadrillaParo;
    });

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (SIEMPRE VISIBLE)            */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>⏱️ Paro Máquina MP-1</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>


        {/* HEADER EJECUTIVO DE PARO */}
        <View style={styles.headerParo}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerParoTitulo}>PARO PROGRAMADO MÁQUINA MP-1</Text>
            <Text style={styles.headerParoSub}>Monitoreo en Tiempo Real • Línea Principal de Papel Kraft</Text>
          </View>
          
        </View>

        {/* LISTÓN DE AVANCE PONDERADO */}
        <View style={styles.bannerAvancePonderado}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ color: '#cbd5e1', fontSize: 12, fontWeight: 'bold' }}>AVANCE PONDERADO DEL PARO:</Text>
            <Text style={{ color: '#38bdf8', fontSize: 14, fontWeight: '900' }}>{promedioAvanceParo}% COMPLETADO</Text>
          </View>
          <View style={styles.barraAvanceFondo}>
            <View style={[styles.barraAvanceRelleno, { width: `${promedioAvanceParo}%` }]} />
          </View>
        </View>

        {/* BOTÓN BROADCAST Y PESTAÑAS DE PARO */}
        <View style={styles.filaAccionesParoTop}>
          <TouchableOpacity
            style={styles.btnEmitirAlertaBroadcast}
            onPress={() => setModalAlertaParoVisible(true)}
          >
            <Text style={styles.btnEmitirAlertaBroadcastTexto}>🚨 EMITIR ALERTA IN-APP A PLANTA</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.navBarTabs}>
          <TouchableOpacity
            style={[styles.tabBtn, subpestañaParo === 'ACTIVIDADES' && styles.tabBtnActivo]}
            onPress={() => setSubpestañaParo('ACTIVIDADES')}
          >
            <Text style={[styles.tabBtnTexto, subpestañaParo === 'ACTIVIDADES' && styles.tabBtnTextoActivo]}>
              📋 Actividades ({actividadesParo.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, subpestañaParo === 'PERSONAL' && styles.tabBtnActivo]}
            onPress={() => setSubpestañaParo('PERSONAL')}
          >
            <Text style={[styles.tabBtnTexto, subpestañaParo === 'PERSONAL' && styles.tabBtnTextoActivo]}>
              👥 Personal & Cuadrillas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, subpestañaParo === 'COSTOS' && styles.tabBtnActivo]}
            onPress={() => setSubpestañaParo('COSTOS')}
          >
            <Text style={[styles.tabBtnTexto, subpestañaParo === 'COSTOS' && styles.tabBtnTextoActivo]}>
              💰 Costos Financieros ($)
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContenidoModulo}>
          {/* PESTAÑA 1: ACTIVIDADES Y OTs DEL PARO */}
          {subpestañaParo === 'ACTIVIDADES' && (
            <View>
              {/* FILTROS DE CUADRILLA */}
              <View style={styles.filaFiltrosCuadrilla}>
                {['TODOS', 'PCM', 'CONTRATISTA'].map((tipo) => (
                  <TouchableOpacity
                    key={tipo}
                    style={[styles.btnFiltroCuadrilla, filtroCuadrillaParo === tipo && styles.btnFiltroCuadrillaActivo]}
                    onPress={() => setFiltroCuadrillaParo(tipo)}
                  >
                    <Text style={{ color: filtroCuadrillaParo === tipo ? '#ffffff' : '#94a3b8', fontSize: 11, fontWeight: 'bold' }}>
                      {tipo}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {actividadesFiltradas.map((act) => {
                const esPCM = act.tipoPersonal === 'PCM';
                return (
                  <View key={act.id} style={styles.cardActividadParo}>
                    <View style={styles.filaCardHeader}>
                      <Text style={styles.tituloActividadParo}>{act.titulo}</Text>
                      <View style={[styles.badgeTipoPersonal, esPCM ? styles.badgePCM : styles.badgeContratista]}>
                        <Text style={styles.badgeTipoPersonalTexto}>{act.tipoPersonal}</Text>
                      </View>
                    </View>
                    <Text style={styles.subActividadParo}>📍 Área: {act.area} • Resp: {act.responsable}</Text>
                    
                    {/* BARRA DE AVANCE DE LA TAREA */}
                    <View style={{ marginTop: 8 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ color: '#94a3b8', fontSize: 11 }}>Progreso Físico:</Text>
                        <Text style={{ color: '#38bdf8', fontSize: 11, fontWeight: 'bold' }}>{act.avance}%</Text>
                      </View>
                      <View style={styles.barraTareaFondo}>
                        <View style={[styles.barraTareaRelleno, { width: `${act.avance}%`, backgroundColor: act.avance === 100 ? '#10b981' : '#0284c7' }]} />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* PESTAÑA 2: PERSONAL & CUADRILLAS */}
          {subpestañaParo === 'PERSONAL' && (
            <View>
              <Text style={styles.subtituloSeccion}>Distribución de Personal en Turno de Paro:</Text>
              <View style={styles.cardCuadrillaResumen}>
                <Text style={styles.cuadrillaTitulo}>🔵 Cuadrillas Propias PCM (Planta)</Text>
                <Text style={styles.cuadrillaDetalle}>• Taller Mecánico: 8 Técnicos</Text>
                <Text style={styles.cuadrillaDetalle}>• Instrumentación y Control: 4 Especialistas</Text>
                <Text style={styles.cuadrillaDetalle}>• Cuadrilla Eléctrica: 4 Electricistas</Text>
                <Text style={styles.cuadrillaDetalle}>• Supervisión HSE: 2 Inspectores</Text>
              </View>

              <View style={styles.cardCuadrillaResumen}>
                <Text style={[styles.cuadrillaTitulo, { color: '#f59e0b' }]}>🟠 Especialistas Contratistas Externos</Text>
                <Text style={styles.cuadrillaDetalle}>• Servicios Industriales Andritz: 6 Técnicos de Prensa</Text>
                <Text style={styles.cuadrillaDetalle}>• Piping & Válvulas del Norte: 4 Mecánicos Paileros</Text>
                <Text style={styles.cuadrillaDetalle}>• Aislamientos Térmicos Bajío: 3 Operarios</Text>
              </View>
            </View>
          )}

          {/* PESTAÑA 3: COSTOS FINANCIEROS AUTOMÁTICOS ($) */}
          {subpestañaParo === 'COSTOS' && (
            <View>
              {esAdmin ? (
                <View>
                  <Text style={styles.subtituloSeccion}>Consolidado Financiero del Paro MP-1:</Text>
                  
                  {/* RESUMEN DE COSTOS */}
                  <View style={styles.cardFinanzasParo}>
                    <Text style={styles.finanzasSub}>COSTO DIRECTO DE MANO DE OBRA (HH):</Text>
                    <Text style={styles.finanzasMontoGrande}>$68,400.00 MXN</Text>
                    <Text style={styles.finanzasDesglose}>
                      • Técnicos PCM: 84 HH × $280 = $23,520 MXN\n
                      • Contratistas: 72 HH × $450 = $32,400 MXN\n
                      • Personal HSE: 39 HH × $320 = $12,480 MXN
                    </Text>
                  </View>

                  <View style={styles.cardFinanzasParo}>
                    <Text style={styles.finanzasSub}>LUCRO CESANTE POR PARO DE MÁQUINA MP-1:</Text>
                    <Text style={[styles.finanzasMontoGrande, { color: '#f59e0b' }]}>$148,000.00 MXN</Text>
                    <Text style={styles.finanzasDesglose}>
                      • Tarifa de Paro: $18,500 MXN / hora de producción detenida\n
                      • Horas Transcurridas de Paro: 8.0 hrs
                    </Text>
                  </View>

                  <View style={[styles.cardFinanzasParo, { borderColor: '#10b981' }]}>
                    <Text style={styles.finanzasSub}>COSTO CONSOLIDADO TOTAL DE LA JORNADA:</Text>
                    <Text style={[styles.finanzasMontoGrande, { color: '#10b981' }]}>$216,400.00 MXN</Text>
                    <Text style={styles.finanzasDesglose}>
                      Mano de Obra + Lucro Cesante + Refacciones de Almacén
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.cajaRestringidaCostos}>
                  <Text style={{ fontSize: 40, textAlign: 'center', marginBottom: 10 }}>🔒</Text>
                  <Text style={styles.tituloRestringido}>INFORMACIÓN FINANCIERA RESTRINGIDA</Text>
                  <Text style={styles.descRestringido}>
                    El desglose de tarifas monetarias, salarios por hora y lucro cesante está protegido por protocolo corporativo de confidencialidad de PCM.
                  </Text>
                  <Text style={styles.descRestringidoSub}>
                    Acceso permitido únicamente para: <Text style={{ color: '#38bdf8' }}>Administrador del Paro (#3096)</Text> o <Text style={{ color: '#ef4444' }}>Super Admin (#9999)</Text>.
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* MODAL PARA EMITIR ALERTA BROADCAST IN-APP */}
        <Modal
          visible={modalAlertaParoVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalAlertaParoVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitulo}>📢 Transmisión de Alerta de Paro</Text>
              <Text style={styles.modalSub}>
                El aviso será emitido y desplegado en tiempo real en la pantalla de todos los técnicos y módulos activos de PCM NEXO:
              </Text>

              <TextInput
                style={[styles.inputModal, { height: 70 }]}
                placeholder="Ej. Prueba hidráulica en caldera 3 iniciará en 15 min. Despejar área de prensas."
                placeholderTextColor="#64748b"
                multiline
                value={mensajeAlertaBroadcast}
                onChangeText={setMensajeAlertaBroadcast}
              />

              <View style={styles.filaModalBotones}>
                <TouchableOpacity
                  style={styles.btnModalCancelar}
                  onPress={() => setModalAlertaParoVisible(false)}
                >
                  <Text style={styles.btnModalTexto}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnModalConfirmar, { backgroundColor: '#ef4444' }]}
                  onPress={emitirAlertaBroadcast}
                >
                  <Text style={styles.btnModalTexto}>Transmitir Alerta</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }


  // ============================================================================
  // VISTA: BITACORA_GENERAL_MENU (MENÚ DE 4 DIVISIONES - PRD PCM)
  // ============================================================================
    // ==========================================================================
  // VISTA 1: FORMULARIO DE EVALUACIÓN UAT (ESTRELLAS + DICTAMEN + 3 CAMPOS)
  // ==========================================================================
  if (vistaActual === 'FORMULARIO_EVALUACION') {
    const renderSelectorEstrellas = (valorActual, onChange) => {
      return (
        <View style={{ flexDirection: 'row', gap: 8, marginVertical: 4 }}>
          {[1, 2, 3, 4, 5].map((num) => (
            <TouchableOpacity
              key={num}
              activeOpacity={0.7}
              onPress={() => onChange(num)}
              style={{ padding: 4 }}
            >
              <Ionicons
                name={num <= valorActual ? 'star' : 'star-outline'}
                size={28}
                color={num <= valorActual ? '#F59E0B' : '#475569'}
              />
            </TouchableOpacity>
          ))}
          <Text style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 16, alignSelf: 'center', marginLeft: 6 }}>
            {valorActual} / 5
          </Text>
        </View>
      );
    };

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* BARRA SUPERIOR UNIVERSAL */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>⭐ Formulario UAT</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={[styles.scrollMenu, { paddingBottom: 60 }]}>
          {/* CABECERA */}
          <View style={[styles.cardSeccionFormulario, { borderColor: '#F59E0B', borderWidth: 1.5 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Ionicons name="clipboard-outline" size={24} color="#F59E0B" style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.headerTitulo, { color: '#F59E0B', fontSize: 17 }]}>
                  Cuestionario de Aceptación de la App
                </Text>
                <Text style={styles.headerSub}>
                  Evaluador: {usuarioActivo?.nombre} (Nómina #{usuarioActivo?.nomina} • {usuarioActivo?.rolCorto})
                </Text>
              </View>
            </View>
            <Text style={{ color: '#94A3B8', fontSize: 12, lineHeight: 18 }}>
              Por favor califica tu experiencia de uso en planta. Los campos de retroalimentación están clasificados para canalizar tus observaciones de forma directa.
            </Text>
          </View>

          {/* SELECCIÓN DE MÓDULO EVALUADO */}
          <View style={styles.cardSeccionFormulario}>
            <Text style={styles.labelCampo}>1. MÓDULO PRINCIPAL EVALUADO</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {[
                'Toda la Plataforma',
                'Taller de Instrumentación',
                'Bitácora de Producción',
                'Bitácora de Mantenimiento',
                'Almacén & Refacciones',
                'Seguridad LOTO EHS',
              ].map((mod) => {
                const activo = evalModulo === mod;
                return (
                  <TouchableOpacity
                    key={mod}
                    style={[
                      styles.chipEspecialidad,
                      activo && { backgroundColor: '#00A8E8', borderColor: '#38BDF8' },
                    ]}
                    onPress={() => setEvalModulo(mod)}
                  >
                    <Text style={[styles.chipEspecialidadTexto, activo && { color: '#071224', fontWeight: 'bold' }]}>
                      {mod}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* CALIFICACIÓN EN ESTRELLAS */}
          <View style={styles.cardSeccionFormulario}>
            <Text style={styles.labelCampo}>2. CALIFICACIÓN OPERATIVA (1 A 5 ESTRELLAS)</Text>

            <View style={{ marginBottom: 12 }}>
              <Text style={{ color: '#E2E8F0', fontSize: 13, fontWeight: '600' }}>
                ⚡ Velocidad de Carga y Respuesta:
              </Text>
              <Text style={{ color: '#94A3B8', fontSize: 11, marginBottom: 4 }}>
                ¿La app abre rápido y las pantallas cargan sin congelarse?
              </Text>
              {renderSelectorEstrellas(evalEstrellasVelocidad, setEvalEstrellasVelocidad)}
            </View>

            <View style={{ marginBottom: 12, borderTopWidth: 1, borderTopColor: '#1E293B', paddingTop: 10 }}>
              <Text style={{ color: '#E2E8F0', fontSize: 13, fontWeight: '600' }}>
                🧭 Facilidad de Navegación y Botones de Retorno:
              </Text>
              <Text style={{ color: '#94A3B8', fontSize: 11, marginBottom: 4 }}>
                ¿La barra superior [Atrás] e [Inicio] te permite moverte con soltura?
              </Text>
              {renderSelectorEstrellas(evalEstrellasNavegacion, setEvalEstrellasNavegacion)}
            </View>

            <View style={{ borderTopWidth: 1, borderTopColor: '#1E293B', paddingTop: 10 }}>
              <Text style={{ color: '#E2E8F0', fontSize: 13, fontWeight: '600' }}>
                🏭 Claridad y Utilidad para Trabajo en Piso:
              </Text>
              <Text style={{ color: '#94A3B8', fontSize: 11, marginBottom: 4 }}>
                ¿El modo oscuro, textos y formularios facilitan la captura en nave?
              </Text>
              {renderSelectorEstrellas(evalEstrellasUtilidad, setEvalEstrellasUtilidad)}
            </View>
          </View>

          {/* DICTAMEN DE ACEPTACIÓN */}
          <View style={styles.cardSeccionFormulario}>
            <Text style={styles.labelCampo}>3. DICTAMEN FINAL DE ACEPTACIÓN *</Text>
            <View style={{ gap: 8, marginTop: 6 }}>
              {[
                {
                  id: 'ACEPTADA_SIN_CAMBIOS',
                  titulo: '✅ Aceptada sin observaciones',
                  desc: 'Lista para implementación oficial en los turnos de planta.',
                  color: '#06D6A0',
                },
                {
                  id: 'ACEPTADA_CON_OBSERVACIONES',
                  titulo: '⚠️ Aceptada con observaciones menores',
                  desc: 'Aprobada para operar; incluir sugerencias en siguientes entregas.',
                  color: '#FFD166',
                },
                {
                  id: 'REQUIERE_AJUSTES',
                  titulo: '⛔ Requiere ajustes antes de liberar',
                  desc: 'Se identificó alguna falla crítica o bloqueo que debe corregirse.',
                  color: '#EF476F',
                },
              ].map((opc) => {
                const activo = evalDictamen === opc.id;
                return (
                  <TouchableOpacity
                    key={opc.id}
                    style={[
                      styles.tarjetaElementoLista,
                      {
                        borderWidth: 1.5,
                        borderColor: activo ? opc.color : '#1E293B',
                        backgroundColor: activo ? 'rgba(255, 255, 255, 0.04)' : '#0F172A',
                        padding: 12,
                      },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => setEvalDictamen(opc.id)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ color: opc.color, fontWeight: 'bold', fontSize: 14 }}>
                        {opc.titulo}
                      </Text>
                      {activo && <Ionicons name="checkmark-circle" size={18} color={opc.color} />}
                    </View>
                    <Text style={{ color: '#94A3B8', fontSize: 12, marginTop: 4 }}>
                      {opc.desc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* 3 CAMPOS DIFERENCIADOS DE RETROALIMENTACIÓN */}
          <View style={styles.cardSeccionFormulario}>
            <Text style={styles.labelCampo}>4. DETALLE DE RETROALIMENTACIÓN CLASIFICADA</Text>

            {/* CAMPO 1: REPORTE DE FALLAS O BUGS */}
            <View style={{ marginTop: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Ionicons name="bug-outline" size={16} color="#EF476F" style={{ marginRight: 6 }} />
                <Text style={{ color: '#EF476F', fontWeight: 'bold', fontSize: 13 }}>
                  Reporte de Fallas o Errores Técnicos (Bugs)
                </Text>
                {evalDictamen === 'REQUIERE_AJUSTES' && (
                  <Text style={{ color: '#EF476F', fontSize: 11, fontWeight: 'bold', marginLeft: 4 }}>* Requerido</Text>
                )}
              </View>
              <TextInput
                style={[styles.inputTextoMultilinea, { height: 75, borderColor: '#EF476F' }]}
                value={evalFallas}
                onChangeText={setEvalFallas}
                placeholder="Ej: Al presionar guardar en Etapa 3 en mi celular se recortó el botón..."
                placeholderTextColor="#64748B"
                multiline
              />
            </View>

            {/* CAMPO 2: SUGERENCIAS DE MEJORA O NUEVAS FUNCIONES */}
            <View style={{ marginTop: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Ionicons name="bulb-outline" size={16} color="#38BDF8" style={{ marginRight: 6 }} />
                <Text style={{ color: '#38BDF8', fontWeight: 'bold', fontSize: 13 }}>
                  Sugerencias de Mejora / Nuevas Funciones
                </Text>
              </View>
              <TextInput
                style={[styles.inputTextoMultilinea, { height: 75, borderColor: '#38BDF8' }]}
                value={evalMejoras}
                onChangeText={setEvalMejoras}
                placeholder="Ej: Me gustaría que en la bitácora de paros podamos adjuntar fotos de la falla..."
                placeholderTextColor="#64748B"
                multiline
              />
            </View>

            {/* CAMPO 3: OBSERVACIONES GENERALES */}
            <View style={{ marginTop: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Ionicons name="chatbubbles-outline" size={16} color="#06D6A0" style={{ marginRight: 6 }} />
                <Text style={{ color: '#06D6A0', fontWeight: 'bold', fontSize: 13 }}>
                  Observaciones Generales o Comentarios de Piso
                </Text>
              </View>
              <TextInput
                style={[styles.inputTextoMultilinea, { height: 75, borderColor: '#06D6A0' }]}
                value={evalComentarios}
                onChangeText={setEvalComentarios}
                placeholder="Ej: La navegación entre etapas es muy intuitiva y rápida para el turno nocturno..."
                placeholderTextColor="#64748B"
                multiline
              />
            </View>

            {/* BOTÓN ENVIAR */}
            <TouchableOpacity
              style={[styles.btnGuardarAccion, { backgroundColor: '#F59E0B', marginTop: 18 }]}
              activeOpacity={0.8}
              onPress={registrarEvaluacionUAT}
            >
              <Ionicons name="send-outline" size={18} color="#071224" />
              <Text style={[styles.btnGuardarAccionTexto, { color: '#071224', fontWeight: 'bold' }]}>
                Enviar Evaluación y Publicar en el Muro
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ==========================================================================
  // VISTA 2: DASHBOARD DE EVALUACIONES (MURO UAT CON KPIS Y RETROALIMENTACIÓN)
  // ==========================================================================
  if (vistaActual === 'DASHBOARD_EVALUACIONES') {
    const total = evaluacionesUAT.length;
    const promedioGeneral =
      total > 0
        ? (evaluacionesUAT.reduce((acc, e) => acc + (e.promedio || 5), 0) / total).toFixed(1)
        : '5.0';

    const aceptadasSin = evaluacionesUAT.filter((e) => e.dictamen === 'ACEPTADA_SIN_CAMBIOS').length;
    const aceptadasCon = evaluacionesUAT.filter((e) => e.dictamen === 'ACEPTADA_CON_OBSERVACIONES').length;
    const porcentajeAprobacion =
      total > 0 ? Math.round(((aceptadasSin + aceptadasCon) / total) * 100) : 100;

    const evaluacionesFiltradas =
      filtroDictamenDashboard === 'TODAS'
        ? evaluacionesUAT
        : evaluacionesUAT.filter((e) => e.dictamen === filtroDictamenDashboard);

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* BARRA SUPERIOR UNIVERSAL */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>📊 Muro UAT</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        {/* CABECERA */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, backgroundColor: '#0B132B' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerTitulo, { color: '#F59E0B', fontSize: 17 }]}>
                Muro de Evaluaciones de Usuario (UAT)
              </Text>
              <Text style={styles.headerSub}>
                Monitoreo en tiempo real de aceptación, fallas y propuestas en planta:
              </Text>
            </View>
            <TouchableOpacity
              style={{
                backgroundColor: '#F59E0B',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
              onPress={() => setVistaActual('FORMULARIO_EVALUACION')}
            >
              <Ionicons name="add" size={16} color="#071224" />
              <Text style={{ color: '#071224', fontWeight: 'bold', fontSize: 12 }}>+ Evaluar</Text>
            </TouchableOpacity>
          </View>

          {/* TARJETAS DE KPIS */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <View style={[styles.cardKpiAlmacen, { flex: 1, backgroundColor: '#0F172A', borderColor: '#F59E0B', borderWidth: 1 }]}>
              <Text style={styles.cardKpiTitulo}>CALIFICACIÓN</Text>
              <Text style={[styles.cardKpiValor, { color: '#F59E0B' }]}>⭐ {promedioGeneral}</Text>
              <Text style={styles.cardKpiSub}>Escala 1 a 5</Text>
            </View>

            <View style={[styles.cardKpiAlmacen, { flex: 1, backgroundColor: '#0F172A', borderColor: '#38BDF8', borderWidth: 1 }]}>
              <Text style={styles.cardKpiTitulo}>TOTAL OPINIONES</Text>
              <Text style={[styles.cardKpiValor, { color: '#38BDF8' }]}>{total}</Text>
              <Text style={styles.cardKpiSub}>Evaluadores</Text>
            </View>

            <View style={[styles.cardKpiAlmacen, { flex: 1, backgroundColor: '#0F172A', borderColor: '#06D6A0', borderWidth: 1 }]}>
              <Text style={styles.cardKpiTitulo}>ACEPTACIÓN</Text>
              <Text style={[styles.cardKpiValor, { color: '#06D6A0' }]}>{porcentajeAprobacion}%</Text>
              <Text style={styles.cardKpiSub}>Favorable</Text>
            </View>
          </View>

          {/* FILTRO POR DICTAMEN */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <TouchableOpacity
              style={[styles.btnEspecialidadAccion, { flex: 1, backgroundColor: '#0284C7', borderColor: '#38BDF8' }]}
              onPress={() => setVistaActual('FORMULARIO_EVALUACION')}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, textAlign: 'center' }}>
                ⭐ Evaluar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnEspecialidadAccion, { flex: 1, backgroundColor: cargandoMuroUAT ? '#0D9488' : '#0F766E', borderColor: '#14B8A6' }]}
              onPress={() => cargarEvaluacionesNube(true)}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, textAlign: 'center' }}>
                {cargandoMuroUAT ? '🔄 Sincronizando...' : '☁️ Actualizar Nube'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnEspecialidadAccion, { flex: 1, backgroundColor: '#1E293B', borderColor: '#475569' }]}
              onPress={copiarReporteEvaluaciones}
            >
              <Text style={{ color: '#E2E8F0', fontWeight: 'bold', fontSize: 13, textAlign: 'center' }}>
                📋 Copiar
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 12 }}>
            {[
              { id: 'TODAS', label: `Todas (${total})` },
              { id: 'ACEPTADA_SIN_CAMBIOS', label: `Aceptadas (${aceptadasSin})` },
              { id: 'ACEPTADA_CON_OBSERVACIONES', label: `Con Obs. (${aceptadasCon})` },
              { id: 'REQUIERE_AJUSTES', label: `Ajustes (${evaluacionesUAT.filter((e) => e.dictamen === 'REQUIERE_AJUSTES').length})` },
            ].map((f) => {
              const activo = filtroDictamenDashboard === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[
                    styles.chipEspecialidad,
                    activo && { backgroundColor: '#F59E0B', borderColor: '#FBBF24' },
                  ]}
                  onPress={() => setFiltroDictamenDashboard(f.id)}
                >
                  <Text style={[styles.chipEspecialidadTexto, activo && { color: '#071224', fontWeight: 'bold' }]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* LISTADO DE EVALUACIONES */}
        <ScrollView contentContainerStyle={[styles.scrollMenu, { paddingBottom: 60 }]}>
          {evaluacionesFiltradas.length === 0 ? (
            <View style={[styles.tarjetaElementoLista, { alignItems: 'center', paddingVertical: 30 }]}>
              <Ionicons name="chatbubble-ellipses-outline" size={40} color="#64748B" />
              <Text style={{ color: '#94A3B8', fontSize: 14, marginTop: 8 }}>
                No hay evaluaciones registradas con el filtro seleccionado.
              </Text>
            </View>
          ) : (
            evaluacionesFiltradas.map((ev) => {
              const esSinCambios = ev.dictamen === 'ACEPTADA_SIN_CAMBIOS';
              const esConObs = ev.dictamen === 'ACEPTADA_CON_OBSERVACIONES';
              const dictamenColor = esSinCambios ? '#06D6A0' : esConObs ? '#FFD166' : '#EF476F';
              const dictamenTexto = esSinCambios
                ? 'ACEPTADA SIN CAMBIOS'
                : esConObs
                ? 'ACEPTADA CON OBSERVACIONES'
                : 'REQUIERE AJUSTES';

              return (
                <View
                  key={ev.id}
                  style={[
                    styles.tarjetaElementoLista,
                    {
                      borderColor: dictamenColor,
                      borderWidth: 1.5,
                      backgroundColor: '#0F172A',
                      padding: 14,
                      marginBottom: 12,
                    },
                  ]}
                >
                  {/* ENCABEZADO EVALUADOR */}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Ionicons name="person-circle-outline" size={20} color="#38BDF8" />
                        <Text style={[styles.tarjetaElementoTitulo, { color: '#FFFFFF', marginLeft: 6, fontSize: 15 }]}>
                          {ev.evaluador}
                        </Text>
                      </View>
                      <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>
                        Nómina #{ev.nomina} • {ev.rol} • {ev.fechaHora}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.badgePermisoModulo,
                        { backgroundColor: dictamenColor, paddingHorizontal: 8, paddingVertical: 4 },
                      ]}
                    >
                      <Text style={[styles.badgePermisoTexto, { color: '#071224', fontWeight: 'bold', fontSize: 10 }]}>
                        {dictamenTexto}
                      </Text>
                    </View>
                  </View>

                  {/* ESTRELLAS Y MÓDULO */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      padding: 8,
                      borderRadius: 8,
                      marginVertical: 10,
                    }}
                  >
                    <View>
                      <Text style={{ color: '#94A3B8', fontSize: 10 }}>MÓDULO EVALUADO</Text>
                      <Text style={{ color: '#38BDF8', fontWeight: 'bold', fontSize: 12 }}>{ev.moduloEvaluado}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ color: '#94A3B8', fontSize: 10 }}>PROMEDIO</Text>
                      <Text style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 14 }}>
                        ⭐ {ev.promedio} / 5.0
                      </Text>
                    </View>
                  </View>

                  {/* DESGLOSE RÁPIDO DE ESTRELLAS */}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 }}>
                    <Text style={{ color: '#CBD5E1', fontSize: 11 }}>
                      ⚡ Vel: <Text style={{ color: '#F59E0B', fontWeight: 'bold' }}>{ev.estrellasVelocidad}★</Text>
                    </Text>
                    <Text style={{ color: '#CBD5E1', fontSize: 11 }}>
                      🧭 Nav: <Text style={{ color: '#F59E0B', fontWeight: 'bold' }}>{ev.estrellasNavegacion}★</Text>
                    </Text>
                    <Text style={{ color: '#CBD5E1', fontSize: 11 }}>
                      🏭 Piso: <Text style={{ color: '#F59E0B', fontWeight: 'bold' }}>{ev.estrellasUtilidad}★</Text>
                    </Text>
                  </View>

                  {/* CAJA 1: REPORTE DE FALLAS (SI TIENE) */}
                  {ev.fallas ? (
                    <View
                      style={{
                        backgroundColor: 'rgba(239, 71, 111, 0.1)',
                        borderWidth: 1,
                        borderColor: '#EF476F',
                        borderRadius: 8,
                        padding: 10,
                        marginBottom: 8,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                        <Ionicons name="bug-outline" size={14} color="#EF476F" />
                        <Text style={{ color: '#EF476F', fontWeight: 'bold', fontSize: 11, marginLeft: 4 }}>
                          FALLA REPORTADA (BUG):
                        </Text>
                      </View>
                      <Text style={{ color: '#E2E8F0', fontSize: 12, lineHeight: 16 }}>{ev.fallas}</Text>
                    </View>
                  ) : null}

                  {/* CAJA 2: PROPUESTA DE MEJORA (SI TIENE) */}
                  {ev.mejoras ? (
                    <View
                      style={{
                        backgroundColor: 'rgba(56, 189, 248, 0.08)',
                        borderWidth: 1,
                        borderColor: '#38BDF8',
                        borderRadius: 8,
                        padding: 10,
                        marginBottom: 8,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                        <Ionicons name="bulb-outline" size={14} color="#38BDF8" />
                        <Text style={{ color: '#38BDF8', fontWeight: 'bold', fontSize: 11, marginLeft: 4 }}>
                          PROPUESTA DE MEJORA:
                        </Text>
                      </View>
                      <Text style={{ color: '#E2E8F0', fontSize: 12, lineHeight: 16 }}>{ev.mejoras}</Text>
                    </View>
                  ) : null}

                  {/* CAJA 3: COMENTARIOS GENERALES (SI TIENE) */}
                  {ev.comentarios ? (
                    <View
                      style={{
                        backgroundColor: 'rgba(6, 214, 160, 0.08)',
                        borderWidth: 1,
                        borderColor: '#06D6A0',
                        borderRadius: 8,
                        padding: 10,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                        <Ionicons name="chatbubbles-outline" size={14} color="#06D6A0" />
                        <Text style={{ color: '#06D6A0', fontWeight: 'bold', fontSize: 11, marginLeft: 4 }}>
                          COMENTARIO DE PISO:
                        </Text>
                      </View>
                      <Text style={{ color: '#E2E8F0', fontSize: 12, lineHeight: 16 }}>{ev.comentarios}</Text>
                    </View>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (vistaActual === 'BITACORA_GENERAL_MENU') {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL */}
        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>📖 Bitácora General</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={[styles.scrollMenu, { paddingBottom: 60 }]}>
          {/* CABECERA */}
          <View style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <View style={[styles.badgePcmMarca, { backgroundColor: '#4F46E5' }]}>
                <Text style={styles.badgePcmTexto}>BITÁCORA</Text>
              </View>
              <Text style={[styles.headerTitulo, { marginLeft: 8, fontSize: 18, color: '#818CF8' }]}>
                PCM NEXO • Bitácora General
              </Text>
            </View>
            <Text style={styles.headerSub}>
              Control operacional de planta: selecciona una división para consultar o capturar eventos.
            </Text>
          </View>

          {/* TARJETA 1: PRODUCCIÓN */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#00A8E8' }]}
            activeOpacity={0.85}
            onPress={() => setVistaActual('BITACORA_PRODUCCION_MENU')}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#00A8E8' }]}>
                <Ionicons name="layers-outline" size={26} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>1. DIVISIÓN DE PRODUCCIÓN</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#00A8E8' }]}>
                    <Text style={styles.badgePermisoTexto}>5 Subdivisiones</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Máquinas PM1, PM2, PM3 • PTAR • Cogeneración</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#00A8E8" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Registro de lotes de papel terminado, control de tiempos muertos con cálculo automático de horas de paro y seguimiento a microparos de piso.
            </Text>
          </TouchableOpacity>

          {/* TARJETA 2: MANTENIMIENTO */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#06D6A0' }]}
            activeOpacity={0.85}
            onPress={() => setVistaActual('BITACORA_MANTENIMIENTO')}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#06D6A0' }]}>
                <Ionicons name="construct-outline" size={26} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>2. DIVISIÓN DE MANTENIMIENTO</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#06D6A0' }]}>
                    <Text style={styles.badgePermisoTexto}>Consolidado OTs</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Reportes técnicos entregados por especialidad dinámica</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#06D6A0" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Consolidación automática de trabajos realizados en taller y planta, clasificados dinámicamente por disciplina técnica: Mecánico, Instrumentación, Lubricación, Sistemas y Eléctrico.
            </Text>
          </TouchableOpacity>

          {/* TARJETA 3: PTAR */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#38BDF8' }]}
            activeOpacity={0.85}
            onPress={() => {
              setDivisionPlaceholder('PTAR (Planta de Tratamiento de Aguas)');
              setOrigenPlaceholder('BITACORA_GENERAL_MENU');
              setVistaActual('BITACORA_PLACEHOLDER');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#0284C7' }]}>
                <Ionicons name="water-outline" size={26} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>3. DIVISIÓN PTAR</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#38BDF8' }]}>
                    <Text style={styles.badgePermisoTexto}>Efluentes</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Planta de Tratamiento de Aguas Residuales</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#38BDF8" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Monitoreo de pH, turbidez, lodos activados, clarificación y parámetros ambientales de descarga.
            </Text>
          </TouchableOpacity>

          {/* TARJETA 4: COGENERACIÓN */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#F59E0B' }]}
            activeOpacity={0.85}
            onPress={() => {
              setDivisionPlaceholder('Cogeneración (Energía & Vapor)');
              setOrigenPlaceholder('BITACORA_GENERAL_MENU');
              setVistaActual('BITACORA_PLACEHOLDER');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#D97706' }]}>
                <Ionicons name="flash-outline" size={26} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={styles.cardModuloTitulo}>4. DIVISIÓN COGENERACIÓN</Text>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#F59E0B' }]}>
                    <Text style={styles.badgePermisoTexto}>Vapor & Eléctrico</Text>
                  </View>
                </View>
                <Text style={styles.cardModuloSub}>Turbinas de vapor, generación eléctrica y cabezales</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#F59E0B" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Registro de flujo de vapor de alta/baja presión, generación de MW eléctricos y rendimiento térmico.
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ============================================================================
  // VISTA: BITACORA_PRODUCCION_MENU (SUBDIVISIONES FLUJO A - PRD PCM)
  // ============================================================================
  if (vistaActual === 'BITACORA_PRODUCCION_MENU') {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('BITACORA_GENERAL_MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🏭 Producción</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={[styles.scrollMenu, { paddingBottom: 60 }]}>
          <View style={{ marginBottom: 16 }}>
            <Text style={[styles.headerTitulo, { color: '#00A8E8' }]}>Subdivisiones de Producción</Text>
            <Text style={styles.headerSub}>
              Selecciona una máquina papelera para capturar producción y paros, o ingresa a servicios auxiliares:
            </Text>
          </View>

          {/* PM1 */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#38BDF8' }]}
            activeOpacity={0.85}
            onPress={() => {
              setMaquinaActiva('PM1');
              setSubpestanaBitacora('PRODUCCION_TERMINADA');
              setVistaActual('BITACORA_PRODUCCION_DETALLE');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#0284C7' }]}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}>PM1</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>Máquina Papelera PM1</Text>
                <Text style={styles.cardModuloSub}>Papel Kraft Liner • Pesos 125g a 200g</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#38BDF8" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Bitácora de 3 pestañas: Lotes de papel terminado, cálculo automático de tiempos en paros mayores y microparos.
            </Text>
          </TouchableOpacity>

          {/* PM2 */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#06D6A0' }]}
            activeOpacity={0.85}
            onPress={() => {
              setMaquinaActiva('PM2');
              setSubpestanaBitacora('PRODUCCION_TERMINADA');
              setVistaActual('BITACORA_PRODUCCION_DETALLE');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#059669' }]}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}>PM2</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>Máquina Papelera PM2</Text>
                <Text style={styles.cardModuloSub}>Papel Onda / Medium • Corrugados</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#06D6A0" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Bitácora de 3 pestañas: Lotes de papel terminado, cálculo automático de tiempos en paros mayores y microparos.
            </Text>
          </TouchableOpacity>

          {/* PM3 */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#818CF8' }]}
            activeOpacity={0.85}
            onPress={() => {
              setMaquinaActiva('PM3');
              setSubpestanaBitacora('PRODUCCION_TERMINADA');
              setVistaActual('BITACORA_PRODUCCION_DETALLE');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#4F46E5' }]}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}>PM3</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>Máquina Papelera PM3</Text>
                <Text style={styles.cardModuloSub}>Cartoncillos Especiales & Empaque</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#818CF8" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Bitácora de 3 pestañas: Lotes de papel terminado, cálculo automático de tiempos en paros mayores y microparos.
            </Text>
          </TouchableOpacity>

          {/* PTAR (dentro de producción) */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#64748B' }]}
            activeOpacity={0.85}
            onPress={() => {
              setDivisionPlaceholder('PTAR (División Producción)');
              setOrigenPlaceholder('BITACORA_PRODUCCION_MENU');
              setVistaActual('BITACORA_PLACEHOLDER');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#334155' }]}>
                <Ionicons name="water-outline" size={24} color="#94A3B8" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>PTAR (Tratamiento de Aguas)</Text>
                <Text style={styles.cardModuloSub}>Monitoreo de recirculación a proceso</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748B" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Sección auxiliar en fase de construcción e instrumentación de sensores en línea.
            </Text>
          </TouchableOpacity>

          {/* Cogeneración (dentro de producción) */}
          <TouchableOpacity
            style={[styles.cardModuloMenu, { borderColor: '#64748B' }]}
            activeOpacity={0.85}
            onPress={() => {
              setDivisionPlaceholder('Cogeneración (División Producción)');
              setOrigenPlaceholder('BITACORA_PRODUCCION_MENU');
              setVistaActual('BITACORA_PLACEHOLDER');
            }}
          >
            <View style={styles.filaCardHeader}>
              <View style={[styles.iconoBox, { backgroundColor: '#334155' }]}>
                <Ionicons name="flash-outline" size={24} color="#94A3B8" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardModuloTitulo}>Cogeneración (Energía & Vapor)</Text>
                <Text style={styles.cardModuloSub}>Balance térmico hacia máquinas de papel</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748B" />
            </View>
            <Text style={styles.cardModuloDesc}>
              Sección auxiliar en fase de construcción y enlace con sistema SCADA.
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ============================================================================
  // VISTA: BITACORA_PRODUCCION_DETALLE (3 PESTAÑAS: LOTES, PAROS, MICROPAROS)
  // ============================================================================
  if (vistaActual === 'BITACORA_PRODUCCION_DETALLE') {
    const lotesMaquina = registrosProduccion.filter((r) => r.maquina === maquinaActiva);
    const parosMaquina = registrosParos.filter((r) => r.maquina === maquinaActiva);
    const microparosMaquina = registrosMicroparos.filter((r) => r.maquina === maquinaActiva);

    const minutosTotalesParos = parosMaquina.reduce((acc, p) => acc + (p.duracionMinutos || 0), 0);
    const minutosTotalesMicro = microparosMaquina.reduce((acc, m) => acc + (m.duracionMinutos || 0), 0);
    const toneladasTotales = lotesMaquina.reduce((acc, l) => acc + (parseFloat(l.toneladas) || 0), 0);

    const calcBitacoraParoEnVivo = calcularDiferenciaTiempos(formBitacoraParoInicio, formBitacoraParoTermino);
    const calcBitacoraMicroEnVivo = calcularDiferenciaTiempos(formBitacoraMicroInicio, formBitacoraMicroTermino);

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('BITACORA_PRODUCCION_MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>📜 {maquinaActiva} - Bitácora</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        {/* CABECERA DE MÁQUINA */}
        <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, backgroundColor: '#0B132B' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.badgePcmMarca, { backgroundColor: '#00A8E8' }]}>
                <Text style={styles.badgePcmTexto}>{maquinaActiva}</Text>
              </View>
              <View style={{ marginLeft: 8 }}>
                <Text style={[styles.headerTitulo, { fontSize: 16 }]}>Bitácora de Piso: {maquinaActiva}</Text>
                <Text style={styles.headerSub}>Planta Monterrey / Guadalupe</Text>
              </View>
            </View>

            <View style={[styles.badgePermisoModulo, { backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155' }]}>
              <Text style={[styles.badgePermisoTexto, { color: '#94A3B8' }]}>Operador: {usuarioActivo?.nombre?.split(' ')[0]}</Text>
            </View>
          </View>

          {/* 3 PESTAÑAS PRINCIPALES DEL PRD */}
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
            <TouchableOpacity
              style={[
                styles.btnTabPestana,
                subpestanaBitacora === 'PRODUCCION_TERMINADA' && { backgroundColor: '#00A8E8', borderColor: '#38BDF8' },
              ]}
              onPress={() => setSubpestanaBitacora('PRODUCCION_TERMINADA')}
            >
              <Text
                style={[
                  styles.textoTabPestana,
                  subpestanaBitacora === 'PRODUCCION_TERMINADA' && { color: '#FFFFFF', fontWeight: 'bold' },
                ]}
              >
                📦 Producción ({lotesMaquina.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.btnTabPestana,
                subpestanaBitacora === 'PAROS_MAQUINA' && { backgroundColor: '#EF476F', borderColor: '#F43F5E' },
              ]}
              onPress={() => setSubpestanaBitacora('PAROS_MAQUINA')}
            >
              <Text
                style={[
                  styles.textoTabPestana,
                  subpestanaBitacora === 'PAROS_MAQUINA' && { color: '#FFFFFF', fontWeight: 'bold' },
                ]}
              >
                ⏱️ Paros ({parosMaquina.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.btnTabPestana,
                subpestanaBitacora === 'MICROPAROS' && { backgroundColor: '#F59E0B', borderColor: '#FBBF24' },
              ]}
              onPress={() => setSubpestanaBitacora('MICROPAROS')}
            >
              <Text
                style={[
                  styles.textoTabPestana,
                  subpestanaBitacora === 'MICROPAROS' && { color: '#FFFFFF', fontWeight: 'bold' },
                ]}
              >
                ⚡ Microparos ({microparosMaquina.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={[styles.scrollMenu, { paddingBottom: 60 }]}>
          {/* ================================================================= */}
          {/* PESTAÑA 1: PRODUCCIÓN TERMINADA                                   */}
          {/* ================================================================= */}
          {subpestanaBitacora === 'PRODUCCION_TERMINADA' && (
            <View>
              {/* MÉTRICAS RÁPIDAS */}
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                <View style={[styles.cardKpiAlmacen, { flex: 1, backgroundColor: '#0D2137' }]}>
                  <Text style={styles.cardKpiTitulo}>TONELADAS TURNO</Text>
                  <Text style={[styles.cardKpiValor, { color: '#00A8E8' }]}>{toneladasTotales.toFixed(1)} Ton</Text>
                  <Text style={styles.cardKpiSub}>Lotes acumulados</Text>
                </View>

                <View style={[styles.cardKpiAlmacen, { flex: 1, backgroundColor: '#0D2137' }]}>
                  <Text style={styles.cardKpiTitulo}>BOBINAS PRODUCIDAS</Text>
                  <Text style={[styles.cardKpiValor, { color: '#06D6A0' }]}>{lotesMaquina.length}</Text>
                  <Text style={styles.cardKpiSub}>En especificación</Text>
                </View>
              </View>

              {/* FORMULARIO DE CAPTURA DE PRODUCCIÓN (INICIA VACÍO CON PLACEHOLDERS) */}
              <View style={[styles.cardSeccionFormulario, { borderColor: '#00A8E8', borderWidth: 1 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Ionicons name="add-circle-outline" size={20} color="#00A8E8" />
                  <Text style={[styles.seccionFormularioTitulo, { color: '#00A8E8', marginLeft: 6 }]}>
                    Registrar Lote de Producción Terminada
                  </Text>
                </View>

                <Text style={styles.labelCampo}>NÚMERO DE LOTE / BOBINA *</Text>
                <TextInput
                  style={styles.inputTexto}
                  value={formProdLote}
                  onChangeText={setFormProdLote}
                  placeholder="Ej: LOTE-PM1-2026-115"
                  placeholderTextColor="#64748B"
                />

                <Text style={styles.labelCampo}>TIPO DE PAPEL / GRAMAJE</Text>
                <TextInput
                  style={styles.inputTexto}
                  value={formProdTipo}
                  onChangeText={setFormProdTipo}
                  placeholder="Ej: Kraft Liner 125g / Papel Onda 110g"
                  placeholderTextColor="#64748B"
                />

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labelCampo}>TONELADAS MÉTRICAS *</Text>
                    <TextInput
                      style={styles.inputTexto}
                      value={formProdToneladas}
                      onChangeText={setFormProdToneladas}
                      placeholder="Ej: 24.50"
                      keyboardType="numeric"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labelCampo}>METROS LINEALES</Text>
                    <TextInput
                      style={styles.inputTexto}
                      value={formProdMetros}
                      onChangeText={setFormProdMetros}
                      placeholder="Ej: 14,200"
                      keyboardType="numeric"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                </View>

                <Text style={styles.labelCampo}>TURNO OPERATIVO</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
                  {['Turno 1 (07:00 - 15:00)', 'Turno 2 (15:00 - 23:00)', 'Turno 3 (23:00 - 07:00)'].map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[
                        styles.chipEspecialidad,
                        formProdTurno === t && { backgroundColor: '#00A8E8', borderColor: '#38BDF8' },
                      ]}
                      onPress={() => setFormProdTurno(t)}
                    >
                      <Text style={[styles.chipEspecialidadTexto, formProdTurno === t && { color: '#FFFFFF' }]}>
                        {t.split(' ')[0]} {t.split(' ')[1]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.labelCampo}>OBSERVACIONES DE CALIDAD & MULLEN</Text>
                <TextInput
                  style={[styles.inputTextoMultilinea, { height: 60 }]}
                  value={formProdNotas}
                  onChangeText={setFormProdNotas}
                  placeholder="Ej: Humedad en 7.1%, sin empalmes en bobina, gramaje regular verificado en laboratorio..."
                  placeholderTextColor="#64748B"
                  multiline
                />

                <TouchableOpacity
                  style={[styles.btnGuardarAccion, { backgroundColor: '#00A8E8', marginTop: 10 }]}
                  activeOpacity={0.8}
                  onPress={registrarProduccionTerminada}
                >
                  <Ionicons name="checkmark-done-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.btnGuardarAccionTexto}>Guardar Lote de Producción</Text>
                </TouchableOpacity>
              </View>

              {/* LISTADO DE LOTES */}
              <Text style={[styles.seccionFormularioTitulo, { marginTop: 16, marginBottom: 8 }]}>
                Historial de Lotes Producidos ({lotesMaquina.length})
              </Text>

              {lotesMaquina.map((lote) => (
                <View key={lote.id} style={[styles.tarjetaElementoLista, { borderColor: '#1E293B' }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={[styles.tarjetaElementoTitulo, { color: '#00A8E8' }]}>{lote.lote}</Text>
                    <View style={[styles.badgePermisoModulo, { backgroundColor: 'rgba(0, 168, 232, 0.2)' }]}>
                      <Text style={[styles.badgePermisoTexto, { color: '#38BDF8' }]}>{lote.toneladas} Ton</Text>
                    </View>
                  </View>
                  <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 4 }}>{lote.tipoPapel} • {lote.metros} mts</Text>
                  <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>{lote.turno} • {lote.fechaHora}</Text>
                  <Text style={{ color: '#64748B', fontSize: 11, fontStyle: 'italic', marginTop: 4 }}>"{lote.observaciones}"</Text>
                </View>
              ))}
            </View>
          )}

          {/* ================================================================= */}
          {/* PESTAÑA 2: PAROS DE MÁQUINA (CON CÁLCULO AUTOMÁTICO DE TIEMPO)    */}
          {/* ================================================================= */}
          {subpestanaBitacora === 'PAROS_MAQUINA' && (
            <View>
              {/* MÉTRICA TIEMPO TOTAL DE PAROS */}
              <View style={[styles.cardKpiAlmacen, { backgroundColor: '#2C111C', borderColor: '#EF476F', borderWidth: 1, marginBottom: 14 }]}>
                <Text style={[styles.cardKpiTitulo, { color: '#FFA5BA' }]}>TIEMPO TOTAL DE PAROS ACUMULADO</Text>
                <Text style={[styles.cardKpiValor, { color: '#EF476F' }]}>
                  {Math.floor(minutosTotalesParos / 60)} h {minutosTotalesParos % 60} min
                </Text>
                <Text style={[styles.cardKpiSub, { color: '#FDA4AF' }]}>
                  {minutosTotalesParos} minutos totales en {parosMaquina.length} eventos registrados
                </Text>
              </View>

              {/* FORMULARIO DE PARO DE MÁQUINA */}
              <View style={[styles.cardSeccionFormulario, { borderColor: '#EF476F', borderWidth: 1 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Ionicons name="time-outline" size={20} color="#EF476F" />
                  <Text style={[styles.seccionFormularioTitulo, { color: '#EF476F', marginLeft: 6 }]}>
                    Registrar Evento de Paro de Máquina
                  </Text>
                </View>

                {/* HORAS INICIO Y TERMINO CON CÁLCULO AUTOMÁTICO */}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labelCampo}>HORA/FECHA INICIO *</Text>
                    <TextInput
                      style={styles.inputTexto}
                      value={formBitacoraParoInicio}
                      onChangeText={setFormBitacoraParoInicio}
                      placeholder="Ej: 08:30"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labelCampo}>HORA/FECHA TÉRMINO *</Text>
                    <TextInput
                      style={styles.inputTexto}
                      value={formBitacoraParoTermino}
                      onChangeText={setFormBitacoraParoTermino}
                      placeholder="Ej: 10:15"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                </View>

                {/* CÁLCULO AUTOMÁTICO DEL SISTEMA EN TIEMPO REAL */}
                {calcBitacoraParoEnVivo ? (
                  <View
                    style={{
                      backgroundColor: 'rgba(6, 214, 160, 0.15)',
                      borderWidth: 1,
                      borderColor: '#06D6A0',
                      padding: 10,
                      borderRadius: 8,
                      marginVertical: 10,
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Ionicons name="speedometer-outline" size={20} color="#06D6A0" />
                    <View style={{ marginLeft: 8 }}>
                      <Text style={{ color: '#06D6A0', fontWeight: 'bold', fontSize: 12 }}>
                        TIEMPO TOTAL CALCULADO AUTOMÁTICAMENTE:
                      </Text>
                      <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 }}>
                        ⏱️ {calcBitacoraParoEnVivo.label}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text style={{ color: '#94A3B8', fontSize: 11, fontStyle: 'italic', marginVertical: 6 }}>
                    💡 Escribe inicio y término (ej. 08:30 y 10:15) para que el sistema calcule el tiempo exacto.
                  </Text>
                )}

                <Text style={styles.labelCampo}>DISCIPLINA / CAUSA DEL PARO</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {['Mecánica', 'Eléctrica', 'Instrumentación', 'Operación', 'Falta de Vapor / Insumo'].map((causa) => (
                    <TouchableOpacity
                      key={causa}
                      style={[
                        styles.chipEspecialidad,
                        formBitacoraParoCausa === causa && { backgroundColor: '#EF476F', borderColor: '#F43F5E' },
                      ]}
                      onPress={() => setFormBitacoraParoCausa(causa)}
                    >
                      <Text style={[styles.chipEspecialidadTexto, formBitacoraParoCausa === causa && { color: '#FFFFFF' }]}>
                        {causa}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.labelCampo}>MOTIVO / OBSERVACIONES *</Text>
                <TextInput
                  style={[styles.inputTextoMultilinea, { height: 65 }]}
                  value={formBitacoraParoMotivo}
                  onChangeText={setFormBitacoraParoMotivo}
                  placeholder="Detalla componente fallado, causa raíz observada y acciones tomadas para el arranque..."
                  placeholderTextColor="#64748B"
                  multiline
                />

                <TouchableOpacity
                  style={[styles.btnGuardarAccion, { backgroundColor: '#EF476F', marginTop: 10 }]}
                  activeOpacity={0.8}
                  onPress={registrarBitacoraParo}
                >
                  <Ionicons name="alert-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.btnGuardarAccionTexto}>Guardar Registro de Paro</Text>
                </TouchableOpacity>
              </View>

              {/* LISTADO DE EVENTOS DE PARO */}
              <Text style={[styles.seccionFormularioTitulo, { marginTop: 16, marginBottom: 8 }]}>
                Tabla de Paros de Máquina ({parosMaquina.length})
              </Text>

              {parosMaquina.map((paro) => (
                <View key={paro.id} style={[styles.tarjetaElementoLista, { borderColor: '#EF476F', borderWidth: 1 }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="timer-outline" size={16} color="#EF476F" />
                      <Text style={[styles.tarjetaElementoTitulo, { color: '#EF476F', marginLeft: 4 }]}>
                        {paro.duracionTexto}
                      </Text>
                    </View>
                    <View style={[styles.badgePermisoModulo, { backgroundColor: '#334155' }]}>
                      <Text style={styles.badgePermisoTexto}>{paro.causa}</Text>
                    </View>
                  </View>
                  <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 4 }}>
                    Inicio: {paro.inicio} ➔ Término: {paro.termino}
                  </Text>
                  <Text style={{ color: '#CBD5E1', fontSize: 12, marginTop: 4 }}>
                    Motivo: {paro.motivo}
                  </Text>
                  <Text style={{ color: '#64748B', fontSize: 11, marginTop: 4 }}>
                    Reportado por: {paro.reporto} • {paro.turno}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* ================================================================= */}
          {/* PESTAÑA 3: MICROPAROS (CON CÁLCULO AUTOMÁTICO DE TIEMPO)          */}
          {/* ================================================================= */}
          {subpestanaBitacora === 'MICROPAROS' && (
            <View>
              {/* MÉTRICA MICROPAROS */}
              <View style={[styles.cardKpiAlmacen, { backgroundColor: '#2B1E0C', borderColor: '#F59E0B', borderWidth: 1, marginBottom: 14 }]}>
                <Text style={[styles.cardKpiTitulo, { color: '#FDE68A' }]}>IMPACTO ACUMULADO POR MICROPAROS</Text>
                <Text style={[styles.cardKpiValor, { color: '#F59E0B' }]}>
                  {minutosTotalesMicro} minutos
                </Text>
                <Text style={[styles.cardKpiSub, { color: '#FEF3C7' }]}>
                  {microparosMaquina.length} eventos leves registrados en {maquinaActiva}
                </Text>
              </View>

              {/* FORMULARIO DE MICROPARO */}
              <View style={[styles.cardSeccionFormulario, { borderColor: '#F59E0B', borderWidth: 1 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Ionicons name="flash-outline" size={20} color="#F59E0B" />
                  <Text style={[styles.seccionFormularioTitulo, { color: '#F59E0B', marginLeft: 6 }]}>
                    Registrar Evento de Microparo
                  </Text>
                </View>

                {/* HORAS INICIO Y TERMINO */}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labelCampo}>INICIO *</Text>
                    <TextInput
                      style={styles.inputTexto}
                      value={formBitacoraMicroInicio}
                      onChangeText={setFormBitacoraMicroInicio}
                      placeholder="Ej: 09:12"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labelCampo}>TÉRMINO *</Text>
                    <TextInput
                      style={styles.inputTexto}
                      value={formBitacoraMicroTermino}
                      onChangeText={setFormBitacoraMicroTermino}
                      placeholder="Ej: 09:19"
                      placeholderTextColor="#64748B"
                    />
                  </View>
                </View>

                {/* CÁLCULO AUTOMÁTICO */}
                {calcBitacoraMicroEnVivo ? (
                  <View
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.15)',
                      borderWidth: 1,
                      borderColor: '#F59E0B',
                      padding: 10,
                      borderRadius: 8,
                      marginVertical: 10,
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Ionicons name="time-outline" size={20} color="#F59E0B" />
                    <View style={{ marginLeft: 8 }}>
                      <Text style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: 12 }}>
                        TIEMPO DE MICROPARO CALCULADO:
                      </Text>
                      <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 }}>
                        ⚡ {calcBitacoraMicroEnVivo.label}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text style={{ color: '#94A3B8', fontSize: 11, fontStyle: 'italic', marginVertical: 6 }}>
                    💡 Ingresa inicio y fin (ej. 09:12 a 09:19) para calcular duración automática.
                  </Text>
                )}

                <Text style={styles.labelCampo}>TIPO DE MICROPARO</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {['Operación / Enhebrado', 'Reventón de Orilla', 'Atoramiento Leve', 'Ajuste Cuchillas', 'Sensor / Telemetría'].map((causa) => (
                    <TouchableOpacity
                      key={causa}
                      style={[
                        styles.chipEspecialidad,
                        formBitacoraMicroCausa === causa && { backgroundColor: '#F59E0B', borderColor: '#FBBF24' },
                      ]}
                      onPress={() => setFormBitacoraMicroCausa(causa)}
                    >
                      <Text style={[styles.chipEspecialidadTexto, formBitacoraMicroCausa === causa && { color: '#FFFFFF' }]}>
                        {causa}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.labelCampo}>MOTIVO / OBSERVACIONES *</Text>
                <TextInput
                  style={[styles.inputTextoMultilinea, { height: 60 }]}
                  value={formBitacoraMicroMotivo}
                  onChangeText={setFormBitacoraMicroMotivo}
                  placeholder="Ej: Reventón de tira de orilla en prensas durante paso de hoja..."
                  placeholderTextColor="#64748B"
                  multiline
                />

                <TouchableOpacity
                  style={[styles.btnGuardarAccion, { backgroundColor: '#F59E0B', marginTop: 10 }]}
                  activeOpacity={0.8}
                  onPress={registrarBitacoraMicroparo}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.btnGuardarAccionTexto}>Guardar Microparo</Text>
                </TouchableOpacity>
              </View>

              {/* LISTADO DE MICROPAROS */}
              <Text style={[styles.seccionFormularioTitulo, { marginTop: 16, marginBottom: 8 }]}>
                Registro de Microparos ({microparosMaquina.length})
              </Text>

              {microparosMaquina.map((micro) => (
                <View key={micro.id} style={[styles.tarjetaElementoLista, { borderColor: '#F59E0B', borderWidth: 1 }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="flash-outline" size={16} color="#F59E0B" />
                      <Text style={[styles.tarjetaElementoTitulo, { color: '#F59E0B', marginLeft: 4 }]}>
                        {micro.duracionTexto}
                      </Text>
                    </View>
                    <View style={[styles.badgePermisoModulo, { backgroundColor: '#334155' }]}>
                      <Text style={styles.badgePermisoTexto}>{micro.causa}</Text>
                    </View>
                  </View>
                  <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 4 }}>
                    {micro.inicio} ➔ {micro.termino}
                  </Text>
                  <Text style={{ color: '#CBD5E1', fontSize: 12, marginTop: 4 }}>
                    Motivo: {micro.motivo}
                  </Text>
                  <Text style={{ color: '#64748B', fontSize: 11, marginTop: 4 }}>
                    Registrado por: {micro.reporto}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ============================================================================
  // VISTA: BITACORA_PLACEHOLDER ("EN DISEÑO Y CONSTRUCCIÓN" - PRD PCM)
  // ============================================================================
  if (vistaActual === 'BITACORA_PLACEHOLDER') {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual(origenPlaceholder || 'BITACORA_GENERAL_MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🚧 En Construcción</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 30,
            backgroundColor: '#071224',
          }}
        >
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: 'rgba(0, 168, 232, 0.1)',
              borderWidth: 2,
              borderColor: '#00A8E8',
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <Ionicons name="construct-outline" size={50} color="#00A8E8" />
          </View>

          {/* TEXTO EXACTO EXIGIDO POR EL PRD */}
          <Text
            style={{
              fontSize: 22,
              fontWeight: 'bold',
              color: '#FFFFFF',
              textAlign: 'center',
              marginBottom: 10,
              letterSpacing: 0.5,
            }}
          >
            En diseño y construcción
          </Text>

          <Text
            style={{
              fontSize: 14,
              color: '#94A3B8',
              textAlign: 'center',
              lineHeight: 22,
              marginBottom: 30,
              maxWidth: 320,
            }}
          >
            La división de <Text style={{ color: '#00A8E8', fontWeight: 'bold' }}>{divisionPlaceholder}</Text> se encuentra en etapa de diseño de ingeniería, definición de lazos de telemetría y pruebas de comisionamiento.
          </Text>

          <TouchableOpacity
            style={[styles.btnGuardarAccion, { backgroundColor: '#00A8E8', paddingHorizontal: 28 }]}
            activeOpacity={0.8}
            onPress={() => setVistaActual(origenPlaceholder || 'BITACORA_GENERAL_MENU')}
          >
            <Ionicons name="arrow-back-outline" size={18} color="#FFFFFF" />
            <Text style={styles.btnGuardarAccionTexto}>Volver a Bitácora</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ============================================================================
  // VISTA: BITACORA_MANTENIMIENTO (FLUJO B - ESCALABILIDAD DINÁMICA DE ESPECIALIDADES)
  // ============================================================================
  if (vistaActual === 'BITACORA_MANTENIMIENTO') {
    // FILTRADO DINÁMICO DE REPORTES PROVENIENTES DE SOLICITUDES DE SERVICIO
    const reportesFiltrados =
      filtroEspecialidadBitacora === 'TODAS'
        ? ordenes
        : ordenes.filter((o) => o.especialidad === filtroEspecialidadBitacora);

    return (
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        <View style={styles.barraNavGlobalUniversal}>
          <TouchableOpacity
            style={styles.btnAtrasUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('BITACORA_GENERAL_MENU')}
          >
            <Ionicons name="arrow-back" size={15} color="#00A8E8" />
            <Text style={styles.btnAtrasUniversalTexto}>Atrás</Text>
          </TouchableOpacity>

          <View style={styles.indicadorPantallaActualBadge}>
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>🛠️ Bitácora Mantenimiento</Text>
          </View>

          <TouchableOpacity
            style={styles.btnInicioUniversal}
            activeOpacity={0.7}
            onPress={() => setVistaActual('LOGIN')}
          >
            <Ionicons name="home" size={15} color="#EF476F" />
            <Text style={styles.btnInicioUniversalTexto}>Inicio</Text>
          </TouchableOpacity>
        </View>

        {/* CABECERA */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, backgroundColor: '#0B132B' }}>
          <Text style={[styles.headerTitulo, { color: '#06D6A0', fontSize: 17 }]}>
            División de Mantenimiento de Planta
          </Text>
          <Text style={styles.headerSub}>
            Reportes técnicos consolidados desde Solicitudes de Servicio (OTs):
          </Text>

          {/* BARRA DE ESPECIALIDADES DINÁMICAS (REGLA PRD: NO HARDCODED) */}
          <Text style={[styles.labelCampo, { marginTop: 10, marginBottom: 6 }]}>
            FILTRAR POR ESPECIALIDAD TÉCNICA:
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 6 }}>
            {['TODAS', ...especialidades].map((esp) => {
              const activa = filtroEspecialidadBitacora === esp;
              return (
                <TouchableOpacity
                  key={esp}
                  style={[
                    styles.chipEspecialidad,
                    activa && { backgroundColor: '#06D6A0', borderColor: '#34D399' },
                  ]}
                  onPress={() => setFiltroEspecialidadBitacora(esp)}
                >
                  <Text style={[styles.chipEspecialidadTexto, activa && { color: '#071224', fontWeight: 'bold' }]}>
                    {esp}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={[styles.scrollMenu, { paddingBottom: 60 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={styles.seccionFormularioTitulo}>
              Reportes Técnicos ({reportesFiltrados.length})
            </Text>
            <View style={[styles.badgePermisoModulo, { backgroundColor: '#1E293B' }]}>
              <Text style={styles.badgePermisoTexto}>Filtro: {filtroEspecialidadBitacora}</Text>
            </View>
          </View>

          {reportesFiltrados.length === 0 ? (
            <View style={[styles.tarjetaElementoLista, { alignItems: 'center', paddingVertical: 30 }]}>
              <Ionicons name="document-text-outline" size={40} color="#64748B" />
              <Text style={{ color: '#94A3B8', fontSize: 14, marginTop: 8 }}>
                No hay órdenes registradas para {filtroEspecialidadBitacora}.
              </Text>
            </View>
          ) : (
            reportesFiltrados.map((ot) => (
              <View key={ot.id} style={[styles.tarjetaElementoLista, { borderColor: '#1E293B', borderWidth: 1 }]}>
                {/* ENCABEZADO DE ORDEN */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="construct-outline" size={16} color="#06D6A0" />
                    <Text style={[styles.tarjetaElementoTitulo, { color: '#06D6A0', marginLeft: 4 }]}>
                      {ot.id} • {ot.tag}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.badgePermisoModulo,
                      {
                        backgroundColor:
                          ot.estadoAvance === 'CONFORME'
                            ? '#06D6A0'
                            : ot.estadoAvance === 'ASEGURADA'
                            ? '#38BDF8'
                            : '#EF476F',
                      },
                    ]}
                  >
                    <Text style={styles.badgePermisoTexto}>{ot.estadoAvance || 'EN SERVICIO'}</Text>
                  </View>
                </View>

                {/* ESPECIALIDAD DINÁMICA */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 }}>
                  <View style={[styles.badgePermisoModulo, { backgroundColor: '#334155' }]}>
                    <Text style={styles.badgePermisoTexto}>Disciplina: {ot.especialidad}</Text>
                  </View>
                  <Text style={{ color: '#94A3B8', fontSize: 11 }}>Área: {ot.area}</Text>
                </View>

                {/* FALLA REPORTADA */}
                <Text style={{ color: '#E2E8F0', fontSize: 13, marginTop: 8 }}>
                  <Text style={{ fontWeight: 'bold', color: '#94A3B8' }}>Falla: </Text>
                  {ot.falla}
                </Text>

                {/* CONDICIÓN / DIAGNÓSTICO */}
                {ot.condicionRecepcion ? (
                  <Text style={{ color: '#CBD5E1', fontSize: 12, marginTop: 4 }}>
                    <Text style={{ fontWeight: 'bold', color: '#94A3B8' }}>Condición Inicial: </Text>
                    {ot.condicionRecepcion}
                  </Text>
                ) : null}

                {/* RESPONSABLES */}
                <View style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1E293B' }}>
                  <Text style={{ color: '#94A3B8', fontSize: 11 }}>
                    Solicitante: {ot.solicitanteAsignado?.nombre || ot.solicitanteOriginal?.nombre}
                  </Text>
                  <Text style={{ color: '#06D6A0', fontSize: 11, marginTop: 2 }}>
                    Técnico Especialista: {ot.tecnicoAsignado?.nombre || 'Cuadrilla de Planta'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return null;
}

// ============================================================================
// 3. ESTILOS CORPORATIVOS INDUSTRIALES (DARK MODE UNIFICADO PCM NEXO)
// ============================================================================


const styles = StyleSheet.create({
  contenedorVideoPlayer: {
    backgroundColor: '#0B132B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 20,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  cardAnuncioMural: {
    backgroundColor: '#1C2541',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 16,
    marginBottom: 14,
  },
  badgeAnuncioCat: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeAnuncioCatTexto: {
    fontWeight: 'bold',
    fontSize: 11,
    color: '#FFFFFF',
  },
  anuncioTituloTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  anuncioDescTexto: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },
  anuncioPrecioTag: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  anuncioPrecioTexto: {
    color: '#10B981',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnContactoMural: {
    backgroundColor: '#00A8E8',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnContactoMuralTexto: {
    color: '#071224',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnEspecialidadAccion: {
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tablaPreviaPartidas: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 14,
  },
  filaTablaPreviaHeader: {
    flexDirection: 'row',
    backgroundColor: '#0B132B',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  colTablaPreviaHeader: {
    color: '#38BDF8',
    fontWeight: 'bold',
    fontSize: 11,
  },
  filaTablaPreviaItem: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    alignItems: 'center',
  },
  colTablaPreviaTexto: {
    color: '#E2E8F0',
    fontSize: 11,
  },
  comprobanteBoxOficial: {
    backgroundColor: '#0B132B',
    borderWidth: 2,
    borderColor: '#00A8E8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  comprobanteTituloOficial: {
    color: '#00A8E8',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  comprobanteSubOficial: {
    color: '#8D99AE',
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 14,
    fontWeight: '600',
  },
  comprobanteDatoFila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  comprobanteLabel: {
    color: '#64748B',
    fontSize: 11,
  },
  comprobanteValor: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '600',
  },
  cardNavidenaDestacada: {
    backgroundColor: '#1E1B4B',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#F59E0B',
    padding: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  badgeNavidenoPill: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalNavidadOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 25, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  cardModalNavidad: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#EF4444',
    padding: 22,
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 15,
  },
  cajaDetallesNavidad: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    width: '100%',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filaDetalleNavidad: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  textoDetalleNavidad: {
    color: '#F1F5F9',
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
  btnVerInvitacionNavidad: {
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  barraNavGlobalUniversal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#071224',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    width: '100%',
  },
  btnAtrasUniversal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 168, 232, 0.12)',
    borderWidth: 1.5,
    borderColor: '#00A8E8',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  btnAtrasUniversalTexto: {
    color: '#00A8E8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnInicioUniversal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 71, 111, 0.12)',
    borderWidth: 1.5,
    borderColor: '#EF476F',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  btnInicioUniversalTexto: {
    color: '#EF476F',
    fontSize: 12,
    fontWeight: 'bold',
  },
  indicadorPantallaActualBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    maxWidth: 160,
    alignItems: 'center',
  },
  indicadorPantallaActualTexto: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  cajaSelectorIdioma: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#1C2541',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 10,
    marginBottom: 14,
    alignItems: 'center',
  },
  labelSelectorIdioma: {
    color: '#8D99AE',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  filaSelectorIdiomaBtns: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
  },
  btnIdiomaPill: {
    flex: 1,
    backgroundColor: '#0B132B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
    alignItems: 'center',
  },
  btnIdiomaPillActivo: {
    backgroundColor: 'rgba(0, 168, 232, 0.2)',
    borderColor: '#00A8E8',
  },
  textoBtnIdiomaPill: {
    color: '#8D99AE',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoBtnIdiomaPillActivo: {
    color: '#00A8E8',
  },
  btnBannerAccesoOperaciones: {
    backgroundColor: '#00A8E8',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#38BDF8',
    shadowColor: '#00A8E8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  btnBannerAccesoOperacionesTitulo: {
    color: '#0B132B',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  btnBannerAccesoOperacionesSub: {
    color: '#071224',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  itemDivisionMejorado: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  iconoModuloCirculo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nombreDivisionMejorado: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 6,
  },
  subDivisionMejorado: {
    color: '#8D99AE',
    fontSize: 11,
    marginTop: 3,
    lineHeight: 15,
  },
  subtituloActivosDesc: {
    color: '#8D99AE',
    fontSize: 11,
    marginTop: 2,
    marginBottom: 8,
  },
  footerActivoAccionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#182b52',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 10,
  },
  textoInfoTelemetria: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: '600',
  },
  contenedorLogin: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    marginLeft: Platform.OS === 'web' ? 'auto' : 0,
    marginRight: Platform.OS === 'web' ? 'auto' : 0,
    height: '100%',
    backgroundColor: '#0B132B',
    paddingTop: ALTO_STATUS_BAR,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  scrollLoginUnified: {
    flexGrow: 1,
    width: '100%',
    paddingHorizontal: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  headerLoginUnified: {
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 12,
  },
  badgeMarcaPcmLogin: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 8,
  },
  badgeMarcaPcmLoginTexto: {
    color: '#0B132B',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
  tituloPlataformaUnified: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 2,
  },
  subtituloPlataformaUnified: {
    color: '#00A8E8',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  badgeSedeLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginTop: 8,
  },
  badgeSedeLoginTexto: {
    color: '#8D99AE',
    fontSize: 11,
    fontWeight: '600',
  },
  cardLoginUnified: {
    backgroundColor: '#1C2541',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 20,
    width: '100%',
    maxWidth: 440,
  },
  cardLoginHeaderFila: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2B3A55',
  },
  iconoEscudoLogin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#00A8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardLoginTituloUnified: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardLoginSubUnified: {
    color: '#8D99AE',
    fontSize: 11,
    marginTop: 2,
  },
  labelInputLogin: {
    color: '#8D99AE',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  inputConIconoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 14,
  },
  inputLoginTexto: {
    flex: 1,
    color: '#ffffff',
    paddingVertical: 10,
    paddingRight: 12,
    fontSize: 13,
  },
  btnIngresarLoginUnified: {
    flexDirection: 'row',
    backgroundColor: '#00A8E8',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnIngresarLoginTextoUnified: {
    color: '#0B132B',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  btnReverIntro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 168, 232, 0.08)',
    borderWidth: 1,
    borderColor: '#3A506B',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  btnReverIntroTexto: {
    color: '#00A8E8',
    fontSize: 12,
    fontWeight: '600',
  },
  footerSeguridadLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B132B',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2B3A55',
    padding: 10,
    marginTop: 16,
  },
  seccionTituloRow: {
    marginBottom: 12,
  },
  badgePlantaMatriz: {
    backgroundColor: '#064e3b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  badgePlantaMatrizTexto: {
    color: '#06D6A0',
    fontSize: 9,
    fontWeight: 'bold',
  },
  badgePlantaDiseno: {
    backgroundColor: '#3d2616',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  badgePlantaDisenoTexto: {
    color: '#F59E0B',
    fontSize: 9,
    fontWeight: 'bold',
  },
  contenedorGuadalupeQuickView: {
    marginTop: 18,
    backgroundColor: '#111C38',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  cardHeaderTelemetria: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E3A5F',
  },
  tituloTelemetria: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  subTelemetria: {
    color: '#8D99AE',
    fontSize: 10,
    marginTop: 2,
  },
  badgePlcOnline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 214, 160, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#06D6A0',
  },
  dotVerdeOnline: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#06D6A0',
    marginRight: 5,
  },
  badgePlcOnlineTexto: {
    color: '#06D6A0',
    fontSize: 9,
    fontWeight: 'bold',
  },
  filaKPIsGuadalupe: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardKPIGpe: {
    flex: 1,
    backgroundColor: '#1C2541',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginHorizontal: 3,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  kpiNumeroGpe: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  kpiLabelGpe: {
    color: '#8D99AE',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 2,
  },
  subtituloActivosGpe: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cardActivoGpe: {
    backgroundColor: '#1C2541',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  filaTopActivo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activoIconoNombre: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconoActivoCirculo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nombreActivoTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  tagPlcTexto: {
    color: '#8D99AE',
    fontSize: 10,
  },
  badgeEstadoActivo: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  textoBadgeEstadoActivo: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  filaDetalleActivo: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#2B395B',
  },
  detalleActivoDato: {
    color: '#CBD5E1',
    fontSize: 11,
  },
  cajaPlantaEnConstruccion: {
    marginTop: 20,
    backgroundColor: '#1C2541',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  iconoEnConstruccionCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#2B395B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  tituloPlantaEnConstruccion: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  badgeConstruccionGrande: {
    backgroundColor: '#854D0E',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  badgeConstruccionGrandeTexto: {
    color: '#FEF08A',
    fontSize: 11,
    fontWeight: 'bold',
  },
  descPlantaEnConstruccion: {
    color: '#CBD5E1',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 6,
  },
  subDescPlantaEnConstruccion: {
    color: '#8D99AE',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 20,
  },
  btnVolverAGpe: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00A8E8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  btnVolverAGpeTexto: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardOT: {
    backgroundColor: '#1C2541',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 10,
  },
  cardOTHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardOTTag: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cardOTId: {
    color: '#8D99AE',
    fontSize: 11,
  },
  cardOTFalla: {
    color: '#cbd5e1',
    fontSize: 12,
    marginVertical: 4,
  },
  badgeEstadoGeneral: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeEstadoGeneralTexto: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  contenedorFiltros: {
    marginBottom: 10,
  },
  labelFiltros: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  scrollFiltros: {
    flexDirection: 'row',
  },
  btnFiltro: {
    backgroundColor: '#1C2541',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  btnFiltroActivo: {
    backgroundColor: 'rgba(0, 168, 232, 0.2)',
    borderColor: '#00A8E8',
  },
  textoFiltro: {
    color: '#8D99AE',
    fontSize: 11,
  },
  textoFiltroActivo: {
    color: '#00A8E8',
    fontWeight: 'bold',
  },
  tituloSeccion: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtituloSeccionTexto: {
    color: '#8D99AE',
    fontSize: 11,
    marginBottom: 12,
  },
  chipEspecialidad: {
    backgroundColor: '#0B132B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  chipEspecialidadActiva: {
    backgroundColor: 'rgba(0, 168, 232, 0.2)',
    borderColor: '#00A8E8',
  },
  chipEspecialidadTexto: {
    color: '#8D99AE',
    fontSize: 11,
  },
  chipEspecialidadTextoActivo: {
    color: '#00A8E8',
    fontWeight: 'bold',
  },
  filaAdicionarEspecialidad: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  inputAdicionarEspecialidad: {
    flex: 1,
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#3A506B',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    color: '#ffffff',
    fontSize: 11,
  },
  btnAdicionarEspecialidad: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnAdicionarEspecialidadTexto: {
    color: '#0B132B',
    fontSize: 13,
    fontWeight: 'bold',
  },
  inputTextoMultilinea: {
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#3A506B',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 12,
    minHeight: 70,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  btnAccionPrincipalVerde: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#06D6A0',
    borderRadius: 10,
    paddingVertical: 13,
    marginTop: 8,
    marginBottom: 12,
  },
  btnAccionPrincipalVerdeTexto: {
    color: '#0B132B',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  cajaAuditoriaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  cajaAuditoriaTitulo: {
    color: '#06D6A0',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  cajaAuditoriaCuerpo: {
    gap: 2,
  },
  cajaAuditoriaTexto: {
    color: '#8D99AE',
    fontSize: 11,
  },
  cajaAuditoriaFecha: {
    color: '#8D99AE',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 2,
  },
  descEnergia: {
    color: '#8D99AE',
    fontSize: 10,
    marginTop: 1,
  },
  filaKPIs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  cardKPI: {
    flex: 1,
    backgroundColor: '#1C2541',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  subtituloTablero: {
    color: '#00A8E8',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginVertical: 10,
  },
  bannerAlertaPendientes: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 209, 102, 0.12)',
    borderWidth: 1,
    borderColor: '#FFD166',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  bannerAlertaPendientesTitulo: {
    color: '#FFD166',
    fontSize: 11,
    fontWeight: 'bold',
  },
  bannerAlertaPendientesTexto: {
    color: '#cbd5e1',
    fontSize: 10,
    marginTop: 2,
  },
  bannerModoLectura: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 209, 102, 0.12)',
    borderWidth: 1,
    borderColor: '#FFD166',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  bannerModoLecturaTitulo: {
    color: '#FFD166',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bannerModoLecturaTexto: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 2,
  },
  bannerAvanceSeguridad: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 214, 160, 0.12)',
    borderWidth: 1,
    borderColor: '#06D6A0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  bannerAvanceSeguridadTitulo: {
    color: '#06D6A0',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bannerAvanceSeguridadTexto: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 2,
  },
  cajaAlertaCardOT: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 209, 102, 0.1)',
    borderRadius: 6,
    padding: 6,
    marginVertical: 4,
    gap: 6,
  },
  cajaAlertaCardOTTexto: {
    color: '#FFD166',
    fontSize: 10,
    flex: 1,
  },
  cintilloCronoIndividualOT: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  cintilloCronoIndividualTexto: {
    color: '#8D99AE',
    fontSize: 11,
  },
  cardOTFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#3A506B',
  },
  cardOTResponsableTexto: {
    color: '#8D99AE',
    fontSize: 10,
  },
  btnAbrirOTCard: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnAbrirOTCardTexto: {
    color: '#0B132B',
    fontSize: 11,
    fontWeight: 'bold',
  },
  inputBloqueado: {
    backgroundColor: '#151d36',
    borderColor: '#2b3a58',
    color: '#8D99AE',
  },
  filaPrioridades: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  btnPrioridad: {
    flex: 1,
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#3A506B',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnPrioridadTexto: {
    color: '#ffffff',
    fontSize: 12,
  },
  cajaDatosPrecargadosSeguridad: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 12,
  },
  labelPrecargado: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  valorPrecargado: {
    color: '#ffffff',
    fontSize: 12,
    marginTop: 2,
  },
  subtituloChecklist: {
    color: '#8D99AE',
    fontSize: 11,
    marginBottom: 8,
  },
  filaEnergiaDobleCheck: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 6,
  },
  btnDobleCheckSegurista: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    borderWidth: 1,
    borderColor: '#3A506B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },
  btnDobleCheckSeguristaActivo: {
    backgroundColor: 'rgba(6, 214, 160, 0.15)',
    borderColor: '#06D6A0',
  },
  textoDobleCheckSegurista: {
    color: '#8D99AE',
    fontSize: 10,
  },
  textoDobleCheckSeguristaActivo: {
    color: '#06D6A0',
    fontWeight: 'bold',
  },
  btnSolicitarCorreccion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 209, 102, 0.1)',
    borderWidth: 1,
    borderColor: '#FFD166',
    borderRadius: 8,
    paddingVertical: 10,
    marginTop: 8,
  },
  btnSolicitarCorreccionTexto: {
    color: '#FFD166',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardCronometroIndividual: {
    backgroundColor: '#1C2541',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#00A8E8',
    marginBottom: 14,
    alignItems: 'center',
  },
  labelCronometroIndividual: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  badgeEstadoOTHeader: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeEstadoOTHeaderTexto: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  tagCronoGrande: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 4,
  },
  relojGrandeIndividual: {
    color: '#06D6A0',
    fontSize: 34,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 2,
    marginVertical: 6,
  },
  subtextoCronoIndividual: {
    color: '#8D99AE',
    fontSize: 11,
    marginBottom: 10,
  },
  btnIniciarOrdenIndividual: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#06D6A0',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: '100%',
  },
  btnPausarOrdenIndividual: {
    backgroundColor: '#F59E0B',
  },
  btnIniciarOrdenIndividualTexto: {
    color: '#0B132B',
    fontSize: 13,
    fontWeight: 'bold',
  },
  filaAgregarActividad: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  inputAgregarActividad: {
    flex: 1,
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#3A506B',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#ffffff',
    fontSize: 12,
  },
  btnAgregarActividad: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardItemActividad: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 6,
  },
  actividadDesc: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actividadTecnico: {
    color: '#8D99AE',
    fontSize: 10,
    marginTop: 2,
  },
  badgeEstadoAct: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeVerdeAct: {
    backgroundColor: 'rgba(6, 214, 160, 0.2)',
  },
  badgeAmbarAct: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  badgeEstadoActTexto: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  inputBuscadorMaterialFuzzy: {
    backgroundColor: '#0B132B',
    borderWidth: 1.5,
    borderColor: '#00A8E8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: '#ffffff',
    fontSize: 12,
  },
  cajaSugerenciasMateriales: {
    backgroundColor: '#151d36',
    borderWidth: 1,
    borderColor: '#00A8E8',
    borderRadius: 8,
    marginTop: 4,
    overflow: 'hidden',
  },
  itemSugerenciaMaterial: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2b3a58',
  },
  itemSugerenciaTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemSugerenciaCat: {
    color: '#8D99AE',
    fontSize: 10,
  },
  btnAgregarRefaccionOT: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00A8E8',
    borderRadius: 8,
    paddingVertical: 9,
    marginTop: 8,
  },
  btnAgregarRefaccionOTTexto: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  filaMaterialAsignado: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 6,
  },
  materialNombre: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  materialCodigo: {
    color: '#8D99AE',
    fontSize: 10,
    marginTop: 2,
  },
  cardFormularioSeguridadLotoTecnico: {
    backgroundColor: '#1C2541',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#FFD166',
    marginBottom: 14,
  },
  headerTarjetaSeguridad: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tituloTarjetaSeguridad: {
    color: '#FFD166',
    fontSize: 13,
    fontWeight: 'bold',
  },
  subtituloTarjetaSeguridad: {
    color: '#8D99AE',
    fontSize: 10,
  },
  cajaBloqueoSeguridadInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 214, 160, 0.12)',
    borderWidth: 1,
    borderColor: '#06D6A0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  cajaBloqueoSeguridadTexto: {
    color: '#06D6A0',
    fontSize: 11,
    fontWeight: 'bold',
    flex: 1,
  },
  itemEnergiaTecnico: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 6,
  },
  filaOpcionesChecklistEnergia: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  btnOpcionChecklist: {
    flex: 1,
    backgroundColor: '#1C2541',
    borderWidth: 1,
    borderColor: '#3A506B',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnOpcionBloquearActiva: {
    backgroundColor: '#991B1B',
    borderColor: '#EF476F',
  },
  btnOpcionNoAplicaActiva: {
    backgroundColor: '#155E75',
    borderColor: '#06D6A0',
  },
  textoOpcionChecklist: {
    color: '#8D99AE',
    fontSize: 11,
  },
  btnInformarSegurista: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFD166',
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 12,
  },
  btnInformarSeguristaTexto: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnConcluirTrabajosCierre: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00A8E8',
    borderRadius: 10,
    paddingVertical: 13,
    marginBottom: 14,
  },
  btnConcluirTrabajosCierreTexto: {
    color: '#0B132B',
    fontSize: 13,
    fontWeight: 'bold',
  },
  btnRelevoTurno: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 168, 232, 0.15)',
    borderWidth: 1,
    borderColor: '#00A8E8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnRelevoTurnoTexto: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cajaHistorialRelevo: {
    backgroundColor: 'rgba(0, 168, 232, 0.08)',
    borderWidth: 1,
    borderColor: '#00A8E8',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  cajaHistorialRelevoTitulo: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  textoHistorialRelevo: {
    color: '#cbd5e1',
    fontSize: 10,
    marginTop: 2,
  },
  cajaResumenOT: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 12,
  },
  labelResumen: {
    color: '#8D99AE',
    fontSize: 11,
    marginBottom: 4,
  },
  cajaFirmaTecnicaCapturada: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 214, 160, 0.12)',
    borderWidth: 1,
    borderColor: '#06D6A0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  firmaTecnicaTitulo: {
    color: '#06D6A0',
    fontSize: 10,
    fontWeight: 'bold',
  },
  firmaTecnicaNombre: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  firmaTecnicaFecha: {
    color: '#8D99AE',
    fontSize: 10,
  },
  filaChecklistCierre: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 6,
    gap: 8,
  },
  textoChecklistCierre: {
    color: '#ffffff',
    fontSize: 12,
    flex: 1,
  },
  filaCondicionesEntrega: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  btnCondicionEntrega: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 10,
    borderRadius: 8,
  },
  btnCondicionEntregaTotalActivo: {
    backgroundColor: 'rgba(6, 214, 160, 0.2)',
    borderColor: '#06D6A0',
  },
  btnCondicionEntregaPendienteActivo: {
    backgroundColor: 'rgba(255, 209, 102, 0.2)',
    borderColor: '#FFD166',
  },
  textoCondicionEntrega: {
    color: '#8D99AE',
    fontSize: 11,
    textAlign: 'center',
  },
  modalCardRelevo: {
    backgroundColor: '#1C2541',
    borderRadius: 14,
    padding: 18,
    width: '90%',
    maxWidth: 420,
    borderWidth: 1.5,
    borderColor: '#00A8E8',
  },
  modalTituloRelevo: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemUsuarioRelevo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginVertical: 4,
  },
  nombreUsuarioRelevo: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cargoUsuarioRelevo: {
    color: '#8D99AE',
    fontSize: 11,
  },
  filaBotonesModalRelevo: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  btnCancelarModal: {
    backgroundColor: '#3A506B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnCancelarModalTexto: {
    color: '#ffffff',
    fontSize: 12,
  },
  btnConfirmarRelevo: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnConfirmarRelevoTexto: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  contenedorApp: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    marginLeft: Platform.OS === 'web' ? 'auto' : 0,
    marginRight: Platform.OS === 'web' ? 'auto' : 0,
    backgroundColor: '#0B132B',
    paddingTop: ALTO_STATUS_BAR,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  headerApp: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#0B132B',
    borderBottomWidth: 1,
    borderBottomColor: '#1C2541',
  },
  marcaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeMarcaPcm: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  badgeMarcaTexto: {
    color: '#0B132B',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1,
  },
  headerTitulo: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerSubtitulo: {
    color: '#8D99AE',
    fontSize: 10,
  },
  btnSelectorRolHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  textoRolHeader: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoNominaHeader: {
    color: '#8D99AE',
    fontSize: 10,
  },
  barraEtapas: {
    backgroundColor: '#1C2541',
    borderBottomWidth: 1,
    borderBottomColor: '#3A506B',
  },
  scrollBarraEtapas: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  btnTabEtapa: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  btnTabEtapaActivo: {
    backgroundColor: '#1C2541',
    borderColor: '#00A8E8',
  },
  textoTabEtapa: {
    color: '#8D99AE',
    fontSize: 11,
    fontWeight: '600',
  },
  textoTabEtapaActivo: {
    color: '#00A8E8',
    fontWeight: 'bold',
  },
  barraSelectorOT: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0e1a38',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1C2541',
  },
  labelSelectorOT: {
    color: '#8D99AE',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chipOT: {
    backgroundColor: '#1C2541',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  chipOTActivo: {
    backgroundColor: '#00A8E8',
    borderColor: '#00A8E8',
  },
  chipOTTexto: {
    color: '#8D99AE',
    fontSize: 10,
    fontWeight: '600',
  },
  chipOTTextoActivo: {
    color: '#0B132B',
    fontWeight: 'bold',
  },
  scrollContenido: {
    padding: 14,
    paddingBottom: 40,
  },
  bannerAlertaPendientes: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 209, 102, 0.15)',
    borderWidth: 1,
    borderColor: '#FFD166',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
  },
  filaKPIs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  cardKPI: {
    flex: 1,
    backgroundColor: '#1C2541',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    alignItems: 'center',
  },
  kpiNumero: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
  },
  kpiLabel: {
    color: '#8D99AE',
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  btnNuevaOT: {
    flexDirection: 'row',
    backgroundColor: '#00A8E8',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  btnNuevaOTTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  seccionTitulo: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  cajaAuditoria: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#00A8E8',
    marginBottom: 14,
  },
  labelCampo: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  inputTexto: {
    backgroundColor: '#0B132B',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
  },
  textoChipEspecialidad: {
    color: '#8D99AE',
    fontSize: 11,
  },
  filaPrioridades: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  badgeEstadoAct: {
    color: '#FFD166',
    fontSize: 9,
    fontWeight: 'bold',
  },
  filaAgregarActividad: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  btnAgregarActividad: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  materialNombre: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cajaResumenOT: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#00A8E8',
    marginBottom: 12,
  },
  filaChecklistCierre: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    borderRadius: 6,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  textoChecklistCierre: {
    color: '#8D99AE',
    fontSize: 11,
    flex: 1,
  },
  btnCondicionEntrega: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  textoCondicionEntrega: {
    color: '#8D99AE',
    fontSize: 11,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 19, 43, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCardRoles: {
    backgroundColor: '#1C2541',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: '#00A8E8',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTituloRoles: {
    color: '#00A8E8',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  modalSubRoles: {
    color: '#8D99AE',
    fontSize: 11,
    marginBottom: 12,
  },
  itemRolModal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  itemRolModalActivo: {
    borderColor: '#00A8E8',
    backgroundColor: '#182b52',
  },
  iconoRolCirculo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nombreRolModal: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cargoRolModal: {
    color: '#8D99AE',
    fontSize: 10,
  },
  btnPillSesionMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
  },
  pillSesionNombreMenu: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  badgePermisoModulo: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgePermisoTexto: {
    color: '#0B132B',
    fontSize: 10,
    fontWeight: 'bold',
  },
  btnVerPermisosCintillo: {
    backgroundColor: '#1e3a5f',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  btnVerPermisosCintilloTexto: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chipRestringido: {
    backgroundColor: '#450a0a',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  chipRestringidoTexto: {
    color: '#f87171',
    fontSize: 9,
    fontWeight: 'bold',
  },
  chipHabilitado: {
    backgroundColor: '#052e16',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  chipHabilitadoTexto: {
    color: '#4ade80',
    fontSize: 9,
    fontWeight: 'bold',
  },
  cardUsuarioCenso: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarUsuarioCenso: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarUsuarioTexto: {
    fontSize: 20,
  },
  infoUsuarioCenso: {
    flex: 1,
  },
  nombreUsuarioCenso: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  rolUsuarioCenso: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 2,
  },
  badgeUsuarioActivo: {
    backgroundColor: '#064e3b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeUsuarioActivoTexto: {
    color: '#34d399',
    fontSize: 9,
    fontWeight: 'bold',
  },
  btnRegistrarAdminGrande: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  btnRegistrarAdminGrandeTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  filaPermisoItem: {
    backgroundColor: '#0f172a',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nombreModuloPermiso: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  descPermisoModulo: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  tagPermisoEstado: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: '#1e293b',
  },
  safeContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    marginLeft: Platform.OS === 'web' ? 'auto' : 0,
    marginRight: Platform.OS === 'web' ? 'auto' : 0,
    height: '100%',
    backgroundColor: '#071224',
    paddingTop: ALTO_STATUS_BAR,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  badgePcmMarca: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,
  },
  badgePcmTexto: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 2,
  },
  inputLabel: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 8,
  },
  textInput: {
    backgroundColor: '#071224',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: '#ffffff',
    fontSize: 13,
  },
  headerPrincipal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#1e293b',
  },
  headerSub: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '600',
  },
  cintilloUsuario: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#1e3a5f',
  },
  cintilloNombre: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cintilloRol: {
    color: '#94a3b8',
    fontSize: 11,
  },
  badgeAlertasSeguridad: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeAlertasTexto: {
    color: '#fca5a5',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scrollMenu: {
    flexGrow: 1,
    width: '100%',
    padding: 16,
    gap: 12,
  },
  cardModuloMenu: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 14,
  },
  filaCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconoBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardModuloTitulo: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cardModuloSub: {
    color: '#38bdf8',
    fontSize: 11,
  },
  flechaModulo: {
    color: '#64748b',
    fontSize: 16,
  },
  cardModuloDesc: {
    color: '#94a3b8',
    fontSize: 11,
    lineHeight: 16,
  },
  headerNavegacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#1e293b',
  },
  headerTituloSeccion: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  btnTopAccion: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnTopAccionTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  seccionDesc: {
    color: '#94a3b8',
    fontSize: 11,
    marginBottom: 6,
  },
  itemPlantaCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  itemPlantaActivo: {
    borderColor: '#0284c7',
    backgroundColor: '#0d2238',
  },
  checkboxCuadro: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#475569',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActivo: {
    backgroundColor: '#0284c7',
    borderColor: '#38bdf8',
  },
  checkIcono: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 13,
  },
  nombrePlanta: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: 'bold',
  },
  textoPlantaActiva: {
    color: '#38bdf8',
  },
  subPlanta: {
    color: '#64748b',
    fontSize: 10,
  },
  badgeDivision: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeDivisionTexto: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  contenedorEnDiseno: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  tituloEnDiseno: {
    color: '#f59e0b',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 8,
  },
  subtituloEnDiseno: {
    color: '#e2e8f0',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 10,
  },
  notaEnDiseno: {
    color: '#94a3b8',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 24,
  },
  btnRegresarAlmacenGeneral: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  btnRegresarAlmacenTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  barraSubpestanas: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderColor: '#1e293b',
  },
  btnSubpestana: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  btnSubpestanaActiva: {
    borderBottomColor: '#10b981',
  },
  btnSubpestanaTexto: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoActivoPestana: {
    color: '#10b981',
  },
  cajaBuscadorPredictivo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 6,
  },
  inputBuscador: {
    flex: 1,
    color: '#ffffff',
    fontSize: 12,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  cardSobranteItem: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  codigoSobrante: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeProyecto: {
    backgroundColor: '#132e22',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeProyectoTexto: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: 'bold',
  },
  descSobrante: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginVertical: 4,
  },
  filaControlesSobrante: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: '#1e293b',
  },
  cajaAjusteManual: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  labelStockAjuste: {
    color: '#94a3b8',
    fontSize: 11,
    marginRight: 2,
  },
  btnAjusteMini: {
    backgroundColor: '#1e293b',
    width: 26,
    height: 26,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  btnAjusteMiniTexto: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  valorStockGrande: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    minWidth: 40,
    textAlign: 'center',
  },
  btnPedirCarrito: {
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnPedirCarritoTexto: {
    color: '#071224',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cajaVacia: {
    padding: 30,
    alignItems: 'center',
  },
  cardCarritoItem: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cajaControlesCarrito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardSolicitudSurtido: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  idSolicitudTexto: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: 'bold',
  },
  badgeSurtido: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeSurtidoTexto: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  lineaDivisora: {
    height: 1,
    backgroundColor: '#1e293b',
    marginVertical: 8,
  },
  btnConfirmarRecepcion: {
    backgroundColor: '#0284c7',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  btnConfirmarRecepcionTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardHerramientaItem: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  codigoHerramienta: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  badgeEstadoHerr: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeEstadoHerrTexto: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  nombreHerrGrande: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  cajaResguardante: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071224',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  btnDevolverHerramienta: {
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
    marginTop: 10,
  },
  btnDevolverHerramientaTexto: {
    color: '#000000',
    fontSize: 11,
    fontWeight: 'bold',
  },
  filaCheckPieza: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071224',
    padding: 10,
    borderRadius: 8,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  btnModalAccionDevolucion: {
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnModalDevTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cajaAvisoSeguridad: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  cardReporteSeguridad: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  idReporteTexto: {
    color: '#f87171',
    fontWeight: 'bold',
    fontSize: 12,
  },
  badgeAlertaInsegura: {
    backgroundColor: '#7f1d1d',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeAlertaInseguraTexto: {
    color: '#fca5a5',
    fontSize: 9,
    fontWeight: 'bold',
  },
  modalCardGrande: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e3a5f',
    padding: 18,
    width: '100%',
    maxWidth: 420,
  },
  modalTitulo: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalSub: {
    color: '#94a3b8',
    fontSize: 11,
    marginBottom: 12,
    marginTop: 2,
  },
  filaBotonesModal: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 18,
  },
  btnModal: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnModalTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnVolverMenu: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  btnVolverMenuTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  navBarTabs: {
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 6,
    backgroundColor: '#1e293b',
  },
  tabBtnActivo: {
    backgroundColor: '#0284c7',
  },
  tabBtnTexto: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  tabBtnTextoActivo: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  scrollContenidoModulo: {
    padding: 16,
    paddingBottom: 40,
  },
  cardFormulario: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 14,
  },
  nombreEnergia: {
    color: '#ffffff',
    fontSize: 12,
  },
  headerParo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0f2744',
    borderBottomWidth: 1,
    borderBottomColor: '#1e3a5f',
  },
  headerParoTitulo: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerParoSub: {
    color: '#38bdf8',
    fontSize: 11,
    marginTop: 2,
  },
  bannerAvancePonderado: {
    backgroundColor: '#0b1d3a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1e3a5f',
  },
  barraAvanceFondo: {
    height: 8,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barraAvanceRelleno: {
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 4,
  },
  filaAccionesParoTop: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#071224',
  },
  btnEmitirAlertaBroadcast: {
    backgroundColor: '#ef4444',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnEmitirAlertaBroadcastTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  bannerAlertaBroadcast: {
    backgroundColor: '#7f1d1d',
    borderWidth: 1,
    borderColor: '#ef4444',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 10,
  },
  bannerAlertaTitulo: {
    color: '#fecaca',
    fontWeight: 'bold',
    fontSize: 12,
  },
  bannerAlertaMensaje: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 2,
  },
  bannerAlertaEmisor: {
    color: '#fca5a5',
    fontSize: 10,
    marginTop: 2,
  },
  filaFiltrosCuadrilla: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  btnFiltroCuadrilla: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#1e293b',
  },
  btnFiltroCuadrillaActivo: {
    backgroundColor: '#0284c7',
  },
  cardActividadParo: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  tituloActividadParo: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
  },
  badgeTipoPersonal: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  badgePCM: {
    backgroundColor: '#0284c7',
  },
  badgeContratista: {
    backgroundColor: '#d97706',
  },
  badgeTipoPersonalTexto: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  subActividadParo: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 4,
  },
  barraTareaFondo: {
    height: 6,
    backgroundColor: '#1e293b',
    borderRadius: 3,
    marginTop: 4,
    overflow: 'hidden',
  },
  barraTareaRelleno: {
    height: '100%',
    borderRadius: 3,
  },
  cardCuadrillaResumen: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cuadrillaTitulo: {
    color: '#38bdf8',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  cuadrillaDetalle: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 3,
  },
  cardFinanzasParo: {
    backgroundColor: '#0b1d3a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  finanzasSub: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  finanzasMontoGrande: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    marginVertical: 4,
  },
  finanzasDesglose: {
    color: '#94a3b8',
    fontSize: 11,
    lineHeight: 16,
  },
  cajaRestringidaCostos: {
    backgroundColor: '#1e1b4b',
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: '#4338ca',
    alignItems: 'center',
    marginTop: 16,
  },
  tituloRestringido: {
    color: '#a5b4fc',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  descRestringido: {
    color: '#cbd5e1',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  descRestringidoSub: {
    color: '#94a3b8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
  },
  inputModal: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    color: '#ffffff',
    padding: 10,
    fontSize: 13,
    marginVertical: 10,
  },
  modalCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: '#1e3a5f',
  },
  subtituloSeccion: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  filaModalBotones: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  btnModalCancelar: {
    backgroundColor: '#334155',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  btnModalConfirmar: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  btnFiltroEsp: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  btnFiltroEspActivo: {
    backgroundColor: '#1e293b',
    borderColor: '#38bdf8',
  },
  btnFiltroEspTexto: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '600',
  },
  btnFiltroEspTextoActivo: {
    color: '#38bdf8',
    fontWeight: 'bold',
  },
  cajaBannerEhs: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 14,
  },
  tituloBannerEhs: {
    color: '#06D6A0',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  subBannerEhs: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  filaKPIsEhs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  cardKPIEhs: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  numeroKPIEhs: {
    fontSize: 18,
    fontWeight: '900',
  },
  labelKPIEhs: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 2,
  },
  tabFiltroEhs: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  tabFiltroEhsActivo: {
    backgroundColor: '#00A8E8',
    borderColor: '#00A8E8',
  },
  textoTabFiltroEhs: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoTabFiltroEhsActivo: {
    color: '#0B132B',
  },
  cajaSinResultadosEhs: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  textoSinResultadosTitulo: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 10,
  },
  textoSinResultadosSub: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  cardCondicionInsegura: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
  },
  filaTopCardEhs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codigoCondicion: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  badgeRiesgoEhs: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    marginLeft: 8,
  },
  textoBadgeRiesgoEhs: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  badgeEstatusEhs: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  textoBadgeEstatusEhs: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: 'bold',
  },
  filaAreaFechaEhs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  textoAreaEhs: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  textoFechaEhs: {
    color: '#64748B',
    fontSize: 11,
  },
  cajaTipoPeligroEhs: {
    backgroundColor: '#1E293B',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  labelTipoPeligro: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  descPeligroEhs: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  filaSolicitanteEhs: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 8,
    marginBottom: 8,
  },
  textoSolicitanteEhs: {
    color: '#94A3B8',
    fontSize: 11,
  },
  cajaIntervencionEhs: {
    backgroundColor: 'rgba(6, 214, 160, 0.08)',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(6, 214, 160, 0.25)',
    marginBottom: 8,
  },
  tituloIntervencionEhs: {
    color: '#06D6A0',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoDetalleMitigacion: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 16,
  },
  textoFechaMitigacion: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 4,
  },
  cajaCierreConforme: {
    backgroundColor: 'rgba(6, 214, 160, 0.15)',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#06D6A0',
    marginBottom: 8,
  },
  tituloCierreConforme: {
    color: '#06D6A0',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoCierreConforme: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  fechaCierreConforme: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 4,
  },
  filaAccionesEhs: {
    marginTop: 6,
  },
  btnAccionEhs: {
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBtnAccionEhs: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bannerEsperaValidacion: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  textoEsperaValidacion: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  badgeDobleCertificado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 214, 160, 0.1)',
    borderRadius: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(6, 214, 160, 0.3)',
  },
  textoDobleCertificado: {
    color: '#06D6A0',
    fontSize: 11,
    fontWeight: 'bold',
  },
  chipSeleccionEhs: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipSeleccionEhsActivo: {
    backgroundColor: '#00A8E8',
    borderColor: '#00A8E8',
  },
  textoChipEhs: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoChipEhsActivo: {
    color: '#0B132B',
  },
  btnNivelRiesgo: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#1E293B',
    alignItems: 'center',
  },
  textoBtnNivelRiesgo: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cajaResumenPeligroModal: {
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  btnGuardarAccion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  btnGuardarAccionTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  btnTabPestana: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoTabPestana: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  cardKpiAlmacen: {
    backgroundColor: '#0F172A',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  cardKpiTitulo: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  cardKpiValor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardKpiSub: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 2,
  },
  tarjetaElementoLista: {
    backgroundColor: '#0B132B',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 10,
  },
  tarjetaElementoTitulo: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  seccionFormularioTitulo: {
    color: '#F1F5F9',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardSeccionFormulario: {
    backgroundColor: '#0B132B',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  footerSeguridadLoginTexto: {
    color: '#64748B',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  bannerAvanceOperacionesPizarron: {
    backgroundColor: '#0F172A',
    borderWidth: 1.5,
    borderColor: '#00A8E8',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconoAvanceOperacionesCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#00A8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloAvanceOperaciones: {
    color: '#00A8E8',
    fontWeight: 'bold',
    fontSize: 13,
  },
  subAvanceOperaciones: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  headerPizarronContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#0B132B',
  },
  btnPublicarPizarronHeader: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardAnimadaNavidadPizarron: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#F59E0B',
    padding: 16,
    marginBottom: 16,
    shadowColor: '#F59E0B',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  badgeNavidadPizarron: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 16,
  },
  badgeNavidadPizarronTexto: {
    color: '#F87171',
    fontWeight: 'bold',
    fontSize: 10,
    letterSpacing: 0.8,
  },
  tituloNavidadPizarron: {
    color: '#FBBF24',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  subtituloNavidadPizarron: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  cajaDetallesNavidadPizarron: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filaDetalleNavidadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  textoDetalleNavidadItem: {
    color: '#F1F5F9',
    fontSize: 11,
    marginLeft: 8,
    flex: 1,
  },
  btnRsvpNavidad: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  contenedorImagenInvitacionAnimada: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071224',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F59E0B',
    padding: 6,
    overflow: 'hidden',
  },
  imagenInvitacionOficialModal: {
    width: '100%',
    height: 340,
    borderRadius: 8,
  },
  btnMapsNavidad: {
    flex: 1,
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: '#34D399',
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  btnMapsNavidadTexto: {
    color: '#34D399',
    fontWeight: 'bold',
    fontSize: 12,
  },
  contenedorJumboHeroNavidad: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    backgroundColor: '#070D1E',
  },
  imagenJumboHeroNavidad: {
    width: '100%',
    height: '100%',
  },
  badgeOverlayJumboNavidad: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(7, 18, 36, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  badgeOverlayJumboNavidadTexto: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  cajaCuentaRegresivaNavidad: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    alignItems: 'center',
  },
  tituloCuentaRegresivaTexto: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  filaDigitosRelojNavidad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cajaDigitoReloj: {
    backgroundColor: '#071224',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
    minWidth: 54,
    borderWidth: 1,
    borderColor: '#334155',
  },
  numeroDigitoReloj: {
    color: '#38BDF8',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  labelDigitoReloj: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  separadorPuntosReloj: {
    color: '#FBBF24',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cajaAforoProgresoNavidad: {
    backgroundColor: 'rgba(30, 41, 59, 0.75)',
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  labelAforoProgresoTexto: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '600',
  },
  valorAforoProgresoTexto: {
    color: '#94A3B8',
    fontSize: 11,
  },
  trackBarraAforo: {
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
  },
  fillBarraAforo: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  avatarMuralCirculo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  avatarMuralInicialesTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  anuncioAutorTextoNuevo: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: 'bold',
  },
  anuncioDeptoSubNuevo: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 1,
  },
  cajaOtCasadaAlmacen: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#0284C7',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  tituloOtCasada: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  badgeCostoOtAcumulado: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  textoCostoOtAcumulado: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: 'bold',
  },
  chipOtCasada: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipOtCasadaActiva: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  chipOtCasadaTexto: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  chipOtCasadaTextoActiva: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  gridDatosOtCasada: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 8,
    gap: 4,
  },
  celdaDatoOt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  labelDatoOt: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  valorDatoOt: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  cajaTotalCarrito: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#10B981',
    padding: 14,
    marginTop: 12,
  },
  textoTotalCarritoLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  textoTotalCarritoValor: {
    color: '#10B981',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cajaDatosCasadosSurtido: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 8,
    marginTop: 6,
    marginBottom: 6,
  },
  ticketPrevaleContainer: {
    backgroundColor: '#050B14',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 14,
    marginVertical: 8,
  },
  ticketPrevaleHeader: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'center',
  },
  ticketPrevaleTitulo: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'center',
    marginVertical: 4,
  },
  ticketDatoTexto: {
    color: '#F8FAFC',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginVertical: 2,
  },
  ticketPrevaleDivider: {
    color: '#475569',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'center',
    marginVertical: 4,
  },
  ticketItemTexto: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  ticketItemSubTexto: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginLeft: 10,
  },
  ticketTotalTexto: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'right',
    marginVertical: 4,
  },
  safeContainerPizarronLuminoso: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  barraNavPizarronLuminoso: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cintilloUsuarioLuminoso: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  cintilloNombreLuminoso: {
    color: '#0F172A',
    fontWeight: 'bold',
  },
  cintilloRolLuminoso: {
    color: '#64748B',
  },
  bannerAvanceLuminoso: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#0284C7',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  headerPizarronLuminoso: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  cardAnimadaFestejoLuminoso: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F59E0B',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  cardAnuncioMuralLuminoso: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  chipTemaFestejo: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipTemaFestejoActivo: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  chipTemaFestejoTexto: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  chipTemaFestejoTextoActivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  badgeEstatusValeModal: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeEstatusValeModalTexto: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  btnModalAccionExport: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnModalAccionExportTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  bannerCostosMaterialesOT: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#0284C7',
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloGastoMaterialesOT: {
    color: '#10B981',
    fontWeight: 'bold',
    fontSize: 13,
  },
  subGastoMaterialesOT: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  btnExportarValesOT: {
    backgroundColor: '#0284C7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnExportarValesOTTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 11,
  },
  cajaOtGrupoCarrito: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#0284C7',
    padding: 12,
    marginBottom: 16,
  },
  headerOtGrupoCarrito: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingBottom: 8,
    marginBottom: 10,
  },
  tituloOtGrupoCarrito: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  subOtGrupoCarrito: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
  },
  cecoOtGrupoCarrito: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  badgeSubtotalOtGrupo: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignItems: 'flex-end',
  },
  badgeSubtotalOtGrupoTexto: {
    color: '#10B981',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnAccionOtGrupo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  btnAccionOtGrupoTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
