/**
 * ============================================================================
 * PCM NEXO INDUSTRIAL - PLATAFORMA INTEGRAL DE TALLER & COMUNIDAD DE PLANTA
 * VERSIÓN OFICIAL DEL SISTEMA: v41.0 - Edición Oficial Ultra-Optimizada Vercel & Flujo Nómina
 * 
 * NOVEDADES VERSIÓN 41.0:
 * 1. Optimización cuántica de assets gráficos: reducción de >670 KB de Base64 para garantizar compilación inmediata en Vercel (cero timeouts de memoria).
 * 2. Secuencia oficial de navegación validada: Splash Cinemático -> Pizarrón & Gala (Jumbo Regalo) -> Control de Acceso (Nómina) -> Sedes -> Taller.
 * 3. Animación cinematográfica de 2 capas: Jumbo Kraft vuela 100% limpio y revela el logotipo PCM con difuminación suave al aterrizar en el centro.
 * 4. Pizarrón libre al inicio con acceso directo a ingresar nómina para entrar a las 6 plantas de PCM.
 * 5. Adaptación responsiva Full HD (maxWidth: 680px) centrada en PC y 100% fluida en teléfonos móviles.
 * ============================================================================
 */
const VERSION_APP = 'v41.0 - Edición Oficial Ultra-Optimizada Vercel & Flujo Nómina';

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

const ALTO_STATUS_BAR = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 12 : 44;

// ============================================================================
// 1. ROLES PRECONFIGURADOS & MATRIZ RBAC DE PLANTA
// ============================================================================
// ============================================================================
// 1. ROLES PRECONFIGURADOS & MATRIZ RBAC DE PLANTA
// ============================================================================
const USUARIOS_ROLES = [
  {
    id: 'PROGRAMADOR',
    nomina: '1150',
    nombre: 'Roberto Mendoza',
    rol: 'PROGRAMADOR',
    rolLabel: 'Personal de Programación',
    rolCorto: 'Programación',
    icono: 'calendar-outline',
    color: '#818CF8', // Morado / Índigo
    puedeCrearSolicitud: true,
    puedeSeguridad: false,
    puedeEjecutar: false,
    puedeCerrar: false,
    planta: 'Guadalupe / Monterrey',
    nip: '1150',
  },
  {
    id: 'TECNICO',
    nomina: '1024',
    nombre: 'Carlos Mendoza',
    rol: 'TECNICO',
    rolLabel: 'Técnico Especialista',
    rolCorto: 'Técnico Especialista',
    icono: 'construct-outline',
    color: '#06D6A0', // Verde éxito / Turquesa
    puedeCrearSolicitud: false,
    puedeSeguridad: false,
    puedeEjecutar: true,
    puedeCerrar: false,
    planta: 'Guadalupe / Monterrey',
    nip: '1024',
  },
  {
    id: 'OPERADOR',
    nomina: '1030',
    nombre: 'Miguel Ángel Torres',
    rol: 'OPERADOR',
    rolLabel: 'Operador de Planta MP-1',
    rolCorto: 'Operador MP-1',
    icono: 'person-outline',
    color: '#00A8E8',
    puedeCrearSolicitud: true,
    puedeSeguridad: false,
    puedeEjecutar: false,
    puedeCerrar: false,
    planta: 'Guadalupe / Monterrey',
    nip: '1030',
  },
  {
    id: 'SEGURISTA',
    nomina: '1012',
    nombre: 'Laura Gómez',
    rol: 'SEGURISTA',
    rolLabel: 'Segurista / EHS',
    rolCorto: 'Seguridad EHS',
    icono: 'shield-checkmark-outline',
    color: '#FFD166', // Ámbar / Dorado
    puedeCrearSolicitud: false,
    puedeSeguridad: true,
    puedeEjecutar: false,
    puedeCerrar: false,
    planta: 'Guadalupe / Monterrey',
    nip: '1012',
  },
  {
    id: 'SOLICITANTE',
    nomina: '1005',
    nombre: 'Ing. Fernando Ruiz',
    rol: 'SOLICITANTE',
    rolLabel: 'Solicitante / Producción',
    rolCorto: 'Solicitante Titular',
    icono: 'business-outline',
    color: '#00A8E8', // Celeste / Azul
    puedeCrearSolicitud: false,
    puedeSeguridad: false,
    puedeEjecutar: false,
    puedeCerrar: true,
    planta: 'Guadalupe / Monterrey',
    nip: '1005',
  },
  {
    id: 'SOLICITANTE_2',
    nomina: '1008',
    nombre: 'Ing. Andrés Morales',
    rol: 'SOLICITANTE',
    rolLabel: 'Solicitante Turno Entrante',
    rolCorto: 'Solicitante Relevo',
    icono: 'person-outline',
    color: '#38BDF8',
    puedeCrearSolicitud: false,
    puedeSeguridad: false,
    puedeEjecutar: false,
    puedeCerrar: true,
    planta: 'Guadalupe / Monterrey',
    nip: '1008',
  },
  {
    id: 'ALMACEN',
    nomina: '1088',
    nombre: 'Juan Pérez',
    rol: 'ALMACEN',
    rolLabel: 'Almacén / Insumos',
    rolCorto: 'Almacén General',
    icono: 'cube-outline',
    color: '#F59E0B',
    puedeCrearSolicitud: false,
    puedeSeguridad: false,
    puedeEjecutar: false,
    puedeCerrar: false,
    planta: 'Guadalupe / Monterrey',
    nip: '1088',
  },
  {
    id: 'SUPER_ADMIN',
    nomina: '9999',
    nombre: 'Ing. Alejandro Silva',
    rol: 'SUPER_ADMIN',
    rolLabel: 'Super Admin Corporativo',
    rolCorto: 'Super Admin',
    icono: 'key-outline',
    color: '#A855F7',
    puedeCrearSolicitud: true,
    puedeSeguridad: true,
    puedeEjecutar: true,
    puedeCerrar: true,
    planta: 'Corporativo PCM',
    nip: '9999',
  },
];

// LISTA DE LAS 7 ENERGÍAS INDUSTRIALES OFICIALES
const LISTA_7_ENERGIAS = [
  { id: 'electrica', nombre: '1. Eléctrica', desc: 'Motores, tableros, variadores, subestaciones' },
  { id: 'termica', nombre: '2. Térmica', desc: 'Vapor vivo, cilindros secadores, condensados' },
  { id: 'hidraulica', nombre: '3. Hidráulica', desc: 'Prensas hidráulicas, elevadores de bobinas' },
  { id: 'neumatica', nombre: '4. Neumática', desc: 'Aire comprimido de planta, actuadores de válvulas' },
  { id: 'mecanica', nombre: '5. Mecánica / Gravitatoria', desc: 'Inercia de rodillos pesados, cargas suspendidas' },
  { id: 'quimica', nombre: '6. Química', desc: 'Líneas de sosa cáustica, ácido clorhídrico' },
  { id: 'hidrodinamica', nombre: '7. Hidrodinámica', desc: 'Flujo de pasta/pulpa celulósica y agua a presión' },
];

// SEMÁFORO DE 5 ESTADOS VISUALES DINÁMICOS
const CONFIG_ESTADOS_AVANCE = {
  SOLICITADA: {
    label: 'SOLICITADA',
    color: '#38BDF8', // Azul claro / Celeste
    fondo: 'rgba(56, 189, 248, 0.12)',
    borde: '#38BDF8',
    icono: 'document-text-outline',
    descripcion: 'Inicio de flujo • Pendiente de revisión por Programación',
  },
  APROBADA: {
    label: 'APROBADA',
    color: '#818CF8', // Morado / Índigo
    fondo: 'rgba(129, 140, 248, 0.12)',
    borde: '#818CF8',
    icono: 'checkmark-circle-outline',
    descripcion: 'Autorizada por Programación • Lista para asignar',
  },
  ATENDIDA: {
    label: 'ATENDIDA',
    color: '#F59E0B', // Ámbar / Naranja
    fondo: 'rgba(245, 158, 11, 0.12)',
    borde: '#F59E0B',
    icono: 'time-outline',
    descripcion: 'Trabajo en curso o en proceso de validación LOTO',
  },
  ASEGURADA: {
    label: 'ASEGURADA',
    color: '#06D6A0', // Verde claro / Turquesa
    fondo: 'rgba(6, 214, 160, 0.12)',
    borde: '#06D6A0',
    icono: 'shield-checkmark-outline',
    descripcion: 'Segurista validó bloqueo LOTO • Seguro para operar',
  },
  RECIBIDA_CONFORME: {
    label: 'RECIBIDA DE CONFORMIDAD',
    color: '#059669', // Verde oscuro / Esmeralda
    fondo: 'rgba(5, 150, 105, 0.15)',
    borde: '#059669',
    icono: 'checkmark-done-circle-outline',
    descripcion: 'Cierre exitoso y finalizado con conformidad',
  },
};

// CATÁLOGO PÚBLICO DE MATERIALES PARA BÚSQUEDA DIFUSA (FUZZY SEARCH)
const CATALOGO_MATERIALES_PLANTA = [
  { id: 'ALM-INS-00104', nombre: 'Kit O-Rings Viton 1/2 pulg', categoria: 'Instrumentación', unidad: 'PZA' },
  { id: 'ALM-INS-00210', nombre: 'Conector Swagelok Inox 316 1/2 NPT', categoria: 'Instrumentación', unidad: 'PZA' },
  { id: 'ALM-INS-00305', nombre: 'Cable Apantallado Belden 2x18 AWG', categoria: 'Instrumentación', unidad: 'MTS' },
  { id: 'ALM-INS-00412', nombre: 'Manómetro Wika 0-10 Bar con glicerina', categoria: 'Instrumentación', unidad: 'PZA' },
  { id: 'ALM-INS-00520', nombre: 'Transmisor de Presión Rosemount 3051', categoria: 'Instrumentación', unidad: 'PZA' },
  { id: 'ALM-MEC-00089', nombre: 'Rodamiento SKF 6205-2RSH C3', categoria: 'Mecánica', unidad: 'PZA' },
  { id: 'ALM-MEC-00142', nombre: 'Retén de Aceite 35x52x8 Doble Labio Viton', categoria: 'Mecánica', unidad: 'PZA' },
  { id: 'ALM-MEC-00034', nombre: 'Cordón Grafitado 3/8 pulg para prensaestopas', categoria: 'Mecánica', unidad: 'MTS' },
  { id: 'ALM-MEC-00215', nombre: 'Acoplamiento Flexible Rotex 28', categoria: 'Mecánica', unidad: 'PZA' },
  { id: 'ALM-ELE-00055', nombre: 'Contactor Siemens 3RT2026-1BB40 24Vdc', categoria: 'Eléctrica', unidad: 'PZA' },
  { id: 'ALM-ELE-00108', nombre: 'Relevador de Sobrecarga Térmica 3RU2116', categoria: 'Eléctrica', unidad: 'PZA' },
  { id: 'ALM-LUB-00012', nombre: 'Grasa Sintética Klüberplex BEM 41-132', categoria: 'Lubricación', unidad: 'KG' },
  { id: 'ALM-LUB-00045', nombre: 'Aceite Hidráulico Mobil DTE 25 ISO VG 46', categoria: 'Lubricación', unidad: 'LTS' },
];

// FUNCIONES DE NORMALIZACIÓN Y BÚSQUEDA DIFUSA (FUZZY SEARCH)
const normalizarTexto = (str) => {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
};

const busquedaDifusaMaterial = (query, texto) => {
  const q = normalizarTexto(query);
  const t = normalizarTexto(texto);
  if (!q) return false;
  if (t.includes(q)) return true;
  let i = 0;
  for (let j = 0; j < t.length && i < q.length; j++) {
    if (q[i] === t[j]) i++;
  }
  return i === q.length;
};

// 5 ÓRDENES INICIALES PARA EVALUACIÓN INMEDIATA EN TODAS LAS ETAPAS Y ESTADOS
const ORDENES_INICIALES = [
  {
    id: 'OT-2026-001',
    tag: 'FIT-102_CALDERA3',
    area: 'Generación de Vapor',
    especialidad: 'Instrumentación',
    falla: 'Fuga de señal 4-20mA intermitente y descalibración de cero en transmisor de flujo.',
    condicionRecepcion: 'Equipo sucio con residuos de condensado, sin daño físico aparente.',
    prioridad: 'Alta',
    estadoAvance: 'ASEGURADA', // Verde claro / Turquesa
    etapaActual: 3,
    solicitanteOriginal: {
      nombre: 'Ing. Fernando Ruiz',
      nomina: '1005',
      rol: 'Solicitante / Producción',
      fechaHora: '23/11/2026 07:45',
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
      energias: {
        electrica: 'BLOQUEAR',
        termica: 'BLOQUEAR',
        hidraulica: 'NO_APLICA',
        neumatica: 'BLOQUEAR',
        mecanica: 'NO_APLICA',
        quimica: 'NO_APLICA',
        hidrodinamica: 'NO_APLICA',
      },
      informadoSegurista: true,
      bloqueadoModoEdicion: true,
      seguristaValidado: true,
      dobleCheckSegurista: {
        electrica: true,
        termica: true,
        neumatica: true,
      },
      auditoriaSegurista: {
        nombre: 'Laura Gómez',
        nomina: '1012',
        rol: 'Segurista / EHS',
        fechaHora: '23/11/2026 08:15',
      },
    },
    ejecucion: {
      patronTrazable: '',
      errorAsFound: '',
      errorAsLeft: '',
      diagnosticoMecanico: '',
      actividades: [],
      materiales: [],
      firmaTecnico: null,
    },
    cierre: null,
  },
  {
    id: 'OT-2026-002',
    tag: 'MOT-04_PRENSA_MP1',
    area: 'Máquina de Papel MP-1',
    especialidad: 'Taller Mecánico',
    falla: 'Vibración excesiva y calentamiento en rodamiento lado libre.',
    condicionRecepcion: 'Desmontado en banco, eje con marcas de fricción.',
    prioridad: 'Alta',
    estadoAvance: 'ATENDIDA', // Ámbar / Naranja
    etapaActual: 2,
    solicitanteOriginal: {
      nombre: 'Ing. Fernando Ruiz',
      nomina: '1005',
      rol: 'Solicitante / Producción',
      fechaHora: '23/11/2026 09:30',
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
      patronTrazable: '',
      errorAsFound: '',
      errorAsLeft: '',
      diagnosticoMecanico: '',
      actividades: [],
      materiales: [],
      firmaTecnico: null,
    },
    cierre: null,
  },
  {
    id: 'OT-2026-003',
    tag: 'VLV-301_REFINADOR',
    area: 'Preparación de Pasta',
    especialidad: 'Taller Mecánico',
    falla: 'Fuga en empaquetadura de vástago de válvula de guillotina.',
    condicionRecepcion: 'Operando con fuga ligera.',
    prioridad: 'Media',
    estadoAvance: 'RECIBIDA_CONFORME', // Verde oscuro / Esmeralda
    etapaActual: 4,
    solicitanteOriginal: {
      nombre: 'Ing. Fernando Ruiz',
      nomina: '1005',
      rol: 'Solicitante / Producción',
      fechaHora: '22/11/2026 10:15',
    },
    solicitanteAsignado: {
      nombre: 'Ing. Andrés Morales',
      nomina: '1008',
      rol: 'Solicitante / Producción',
    },
    historialRelevos: [
      {
        de: 'Ing. Fernando Ruiz (#1005)',
        a: 'Ing. Andrés Morales (#1008)',
        fechaHora: '22/11/2026 15:30',
        motivo: 'Relevo de Turno / Salida de Jornada',
      },
    ],
    tecnicoAsignado: {
      nombre: 'Carlos Mendoza',
      nomina: '1024',
      rol: 'Técnico Especialista',
    },
    cronometro: {
      activo: false,
      segundosTotales: 3600,
    },
    seguridadLOTO: {
      permisoTrabajo: '',
      ubicacionEncuentro: '',
      aprRiesgos: '',
      energias: {},
      informadoSegurista: true,
      bloqueadoModoEdicion: true,
      seguristaValidado: true,
      dobleCheckSegurista: {},
      auditoriaSegurista: {
        nombre: 'Laura Gómez',
        nomina: '1012',
        rol: 'Segurista / EHS',
        fechaHora: '22/11/2026 11:00',
      },
    },
    ejecucion: {
      patronTrazable: '',
      errorAsFound: '',
      errorAsLeft: '',
      diagnosticoMecanico: '',
      actividades: [],
      materiales: [],
      firmaTecnico: {
        nombre: 'Carlos Mendoza',
        nomina: '1024',
        fechaHora: '22/11/2026 18:00',
      },
    },
    cierre: {
      condicionEntrega: 'PENDIENTES',
      comentarioPendientes: '',
      checkLotoRetirado: true,
      checkLimpiezaArea: true,
      entregaNombre: 'Carlos Mendoza',
      entregaNomina: '1024',
      recibeNombre: 'Ing. Andrés Morales',
      recibeNomina: '1008',
      fechaHora: '22/11/2026 18:30',
    },
  },
  {
    id: 'OT-2026-004',
    tag: 'BOM-105_PASTA_CELULOSA',
    area: 'Planta de Fuerza',
    especialidad: 'Taller Mecánico',
    falla: 'Cavitación en impulsor y fuga de sello mecánico.',
    condicionRecepcion: 'Equipo en operación con ruido excesivo.',
    prioridad: 'Media',
    estadoAvance: 'SOLICITADA', // Azul claro / Celeste
    etapaActual: 1,
    solicitanteOriginal: {
      nombre: 'Ing. Fernando Ruiz',
      nomina: '1005',
      rol: 'Solicitante / Producción',
      fechaHora: '24/11/2026 08:00',
    },
    solicitanteAsignado: {
      nombre: 'Ing. Fernando Ruiz',
      nomina: '1005',
      rol: 'Solicitante / Producción',
    },
    historialRelevos: [],
    tecnicoAsignado: null,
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
      patronTrazable: '',
      errorAsFound: '',
      errorAsLeft: '',
      diagnosticoMecanico: '',
      actividades: [],
      materiales: [],
      firmaTecnico: null,
    },
    cierre: null,
  },
  {
    id: 'OT-2026-005',
    tag: 'PRE-201_MESA_FORMACION',
    area: 'Máquina de Papel MP-1',
    especialidad: 'Lubricación',
    falla: 'Falta de engrase en rodamientos de rodillo guía y presión baja en central de lubricación.',
    condicionRecepcion: 'Equipo detenido por mantenimiento preventivo.',
    prioridad: 'Alta',
    estadoAvance: 'APROBADA', // Morado / Índigo
    etapaActual: 3,
    solicitanteOriginal: {
      nombre: 'Ing. Fernando Ruiz',
      nomina: '1005',
      rol: 'Solicitante / Producción',
      fechaHora: '24/11/2026 09:15',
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
      energias: {
        electrica: 'BLOQUEAR',
        termica: 'NO_APLICA',
        hidraulica: 'BLOQUEAR',
        neumatica: 'NO_APLICA',
        mecanica: 'NO_APLICA',
        quimica: 'NO_APLICA',
        hidrodinamica: 'NO_APLICA',
      },
      informadoSegurista: false,
      bloqueadoModoEdicion: false,
      seguristaValidado: false,
      dobleCheckSegurista: {},
      auditoriaSegurista: null,
    },
    ejecucion: {
      patronTrazable: '',
      errorAsFound: '',
      errorAsLeft: '',
      diagnosticoMecanico: '',
      actividades: [],
      materiales: [],
      firmaTecnico: null,
    },
    cierre: null,
  },
];
const PLANTAS_PCM = [
  {
    id: 'GPE',
    nombre: 'Guadalupe / Monterrey',
    estado: 'Nuevo León',
    divisiones: [
      { id: 'GPE-MANT', nombre: 'Mantenimiento Central & Taller', activa: true },
      { id: 'GPE-PAPEL', nombre: 'Máquina de Papel MP-1', activa: true },
      { id: 'GPE-CORR', nombre: 'Corrugadora & Conversión', activa: false },
      { id: 'GPE-SERVAUX', nombre: 'Servicios Auxiliares (Calderas / Agua)', activa: false },
    ],
  },
  {
    id: 'APO',
    nombre: 'Apodaca',
    estado: 'Nuevo León',
    divisiones: [
      { id: 'APO-CONV', nombre: 'Planta de Conversión & Empaque', activa: false },
      { id: 'APO-MANT', nombre: 'Mantenimiento Preventivo', activa: false },
    ],
  },
  {
    id: 'GDL',
    nombre: 'Guadalajara',
    estado: 'Jalisco',
    divisiones: [
      { id: 'GDL-PAPEL', nombre: 'Molino de Papel Kraft', activa: false },
      { id: 'GDL-CORR', nombre: 'Corrugados de Occidente', activa: false },
    ],
  },
  {
    id: 'QRO',
    nombre: 'Querétaro',
    estado: 'Querétaro',
    divisiones: [
      { id: 'QRO-CENTRAL', nombre: 'División Bajío / Empaques Especiales', activa: false },
      { id: 'QRO-LOG', nombre: 'Centro de Distribución Bajío', activa: false },
    ],
  },
  {
    id: 'JUA',
    nombre: 'Ciudad Juárez',
    estado: 'Chihuahua',
    divisiones: [
      { id: 'JUA-FRONTERA', nombre: 'División Frontera / Maquila', activa: false },
    ],
  },
  {
    id: 'CEDIS',
    nombre: 'CEDIS Central',
    estado: 'Nacional',
    divisiones: [
      { id: 'CEDIS-STOCK', nombre: 'Almacén Central de Refacciones Críticas', activa: true },
      { id: 'CEDIS-TRANS', nombre: 'Logística & Tránsitos', activa: false },
    ],
  },
];

// INVENTARIO_ALMACEN_OFICIAL unificado en Almacén General

const SOBRANTES_INICIALES = [
  { id: 'ALM-INS-00104', descripcion: 'Kit O-Rings Viton 1/2 pulg para sellos', proyectoOrigen: 'Almacén Central / Taller', stock: 25, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00210', descripcion: 'Conector Swagelok Inox 316 1/2 NPT', proyectoOrigen: 'Línea Muestreo Calderas', stock: 18, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00305', descripcion: 'Cable Apantallado Belden 2x18 AWG', proyectoOrigen: 'Automatización Prensa MP-1', stock: 45, unidad: 'MTS', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00412', descripcion: 'Manómetro Wika 0-10 Bar con glicerina 1/4 NPT', proyectoOrigen: 'Generación de Vapor', stock: 12, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00520', descripcion: 'Transmisor de Presión Rosemount 3051 HART 4-20mA', proyectoOrigen: 'Stock Estratégico MP-1', stock: 5, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-MEC-00089', descripcion: 'Rodamiento SKF 6205-2RSH C3', proyectoOrigen: 'Taller Mecánico Central', stock: 24, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-MEC-00142', descripcion: 'Retén de Aceite 35x52x8 Doble Labio Viton', proyectoOrigen: 'Mantenimiento Reductores', stock: 16, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-MEC-00034', descripcion: 'Cordón Grafitado 3/8 pulg para prensaestopas', proyectoOrigen: 'Bombas de Pasta MP-2', stock: 30, unidad: 'MTS', estado: 'DISPONIBLE' },
  { id: 'ALM-ELE-00055', descripcion: 'Contactor Siemens 3RT2026-1BB40 24Vdc', proyectoOrigen: 'Tablero MCC-04', stock: 8, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-LUB-00012', descripcion: 'Grasa Sintética Klüberplex BEM 41-132', proyectoOrigen: 'Central de Lubricación', stock: 15, unidad: 'KG', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-001', descripcion: 'Cable Apantallado Belden 2x18 AWG (Rollo remanente)', proyectoOrigen: 'Automatización Prensa MP-1', stock: 45, unidad: 'MTS', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-002', descripcion: 'Conectores Swagelok Inox 3/8 Tubing x 1/4 NPT', proyectoOrigen: 'Línea de Muestreo Caldera 2', stock: 14, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-003', descripcion: 'Gabinete NEMA 4X Fibra de Vidrio 400x300mm', proyectoOrigen: 'Reparación Bobinadora', stock: 2, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-004', descripcion: 'Riel DIN Acero Ranurado 1 metro', proyectoOrigen: 'Tablero MCC-04', stock: 9, unidad: 'TRAMO', estado: 'DISPONIBLE' },
];

const HERRAMIENTAS_INICIALES = [
  {
    id: 'HERR-001',
    nombre: 'Multímetro / Calibrador Fluke 754 HART',
    serie: 'FLK-754-8921',
    resguardanteActual: 'Carlos Mendoza (Nómina #1024)',
    estadoPrestamo: 'EN_PRESTAMO', // 'DISPONIBLE' | 'EN_PRESTAMO' | 'INCOMPLETO'
    fechaSalida: '23/11/2026 08:30',
    piezasRequeridas: ['Cuerpo principal Fluke', 'Puntas de prueba rojas/negras', 'Módulo de presión', 'Batería recargable'],
    notas: 'Préstamo para calibración en Calderas',
  },
  {
    id: 'HERR-002',
    nombre: 'Bomba de Comparación Hidráulica Fluke 700HTP-2 (10,000 PSI)',
    serie: 'FLK-BOMB-4410',
    resguardanteActual: 'Juan Pérez (Nómina #1088)',
    estadoPrestamo: 'EN_PRESTAMO',
    fechaSalida: '22/11/2026 14:15',
    piezasRequeridas: ['Bomba manual', 'Manguera de alta presión', 'Juego de adaptadores NPT'],
    notas: 'Préstamo para calibración en Máquina MP-1',
  },
  {
    id: 'HERR-003',
    nombre: 'Megóhmetro Aislamiento 1000V Fluke 1507',
    serie: 'MEG-1507-009',
    resguardanteActual: 'Banco Central de Taller',
    estadoPrestamo: 'DISPONIBLE',
    fechaSalida: null,
    piezasRequeridas: ['Equipo probador', 'Sondas de cocodrilo', 'Estuche rígido'],
    notas: 'Disponible en estante de metrología',
  },
  {
    id: 'HERR-004',
    nombre: 'Torquímetro Digital 1/2 pulg 20-250 ft-lb',
    serie: 'TORQ-SNAP-12',
    resguardanteActual: 'Roberto Mendoza (Nómina #1150)',
    estadoPrestamo: 'INCOMPLETO',
    fechaSalida: '20/11/2026',
    piezasRequeridas: ['Torquímetro', 'Dado reductor 1/2 a 3/8', 'Estuche plástico', 'Certificado'],
    notas: 'Falta dado reductor 3/8. Pendiente reposición de cuadrilla mecánica.',
  },
];

const ACTIVIDADES_PARO_INICIALES = [
  {
    id: 'PARO-001',
    titulo: 'Mantenimiento y Cambio de Telas Formadoras MP-1',
    area: 'Formación / Mesa Fourdrinier',
    tipoPersonal: 'PCM',
    responsable: 'Cuadrilla Mecánica Turno 1 (5 Técnicos)',
    avance: 75,
    prioridad: 'CRITICA',
    duracionEstimadaHoras: 8,
    horasReales: 6,
    estatus: 'EN_PROCESO', // 'EN_PROCESO' | 'FINALIZADO' | 'ATRASADO'
  },
  {
    id: 'PARO-002',
    titulo: 'Inspección de Rodillos y Prensas Sección Húmeda',
    area: 'Prensas Principales',
    tipoPersonal: 'CONTRATISTA',
    responsable: 'Servicios Industriales Andritz (6 Especialistas)',
    avance: 40,
    prioridad: 'ALTA',
    duracionEstimadaHoras: 12,
    horasReales: 5,
    estatus: 'EN_PROCESO',
  },
  {
    id: 'PARO-003',
    titulo: 'Calibración de Lazos de Vapor y Cilindros Secadores',
    area: 'Sección Secadores MP-1',
    tipoPersonal: 'PCM',
    responsable: 'Taller de Instrumentación (3 Instrumentistas)',
    avance: 90,
    prioridad: 'ALTA',
    duracionEstimadaHoras: 6,
    horasReales: 5.5,
    estatus: 'EN_PROCESO',
  },
  {
    id: 'PARO-004',
    titulo: 'Revisión y Limpieza de Variadores de Frecuencia MCC',
    area: 'Subestación Eléctrica 2',
    tipoPersonal: 'PCM',
    responsable: 'Cuadrilla Eléctrica (2 Electricistas)',
    avance: 100,
    prioridad: 'MEDIA',
    duracionEstimadaHoras: 4,
    horasReales: 3.5,
    estatus: 'FINALIZADO',
  },
  {
    id: 'PARO-005',
    titulo: 'Sustitución de Válvulas de Sosa y Ácido en Línea de Lavado',
    area: 'Planta de Químicos',
    tipoPersonal: 'CONTRATISTA',
    responsable: 'Piping & Válvulas del Norte (4 Mecánicos)',
    avance: 20,
    prioridad: 'CRITICA',
    duracionEstimadaHoras: 10,
    horasReales: 2,
    estatus: 'ATRASADO',
  },
];

// TARIFAS HORARIAS DE PLANTA PARA COSTEO DE PARO ($/hora)

const TARIFAS_COSTEO = {
  tecnicoPCM: 280, // $280 MXN / hr
  personalHSE: 320, // $320 MXN / hr
  cuadrillaContratista: 450, // $450 MXN / hr
  lucroCesanteParoMP1: 18500, // $18,500 MXN / hora de paro de producción de papel
};


const formatearTiempo = (totalSegundos) => {
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segs = totalSegundos % 60;
  return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
};


// ============================================================================
// 2. COMPONENTE PRINCIPAL (PCM NEXO - PLATAFORMA INTEGRAL DE OPERACIONES)
// ============================================================================

// ============================================================================
// CATÁLOGOS DE TELEMETRÍA ALLEN-BRADLEY & MONITOREO (PLANTA GUADALUPE)
// ============================================================================
const ACTIVOS_GUADALUPE_INICIALES = [
  {
    id: 'MP1',
    nombre: 'Máquina 1 (MP-1)',
    tipo: 'PAPEL',
    icono: 'sync-outline',
    estado: 'EN_MARCHA', // 'EN_MARCHA' | 'MICROPARO' | 'PARO_MAYOR'
    tagPLC: 'PLC_AB_MP1.RUN_STATUS',
    minutosParoTurno: 0,
    microparosTurno: 0,
    ultimoMotivo: '',
  },
  {
    id: 'MP2',
    nombre: 'Máquina 2 (MP-2)',
    tipo: 'PAPEL',
    icono: 'sync-outline',
    estado: 'MICROPARO',
    tagPLC: 'PLC_AB_MP2.RUN_STATUS',
    minutosParoTurno: 12,
    microparosTurno: 2,
    ultimoMotivo: 'Atorón en enrolladora por rotura de papel en prensas',
  },
  {
    id: 'MP3',
    nombre: 'Máquina 3 (MP-3)',
    tipo: 'PAPEL',
    icono: 'sync-outline',
    estado: 'EN_MARCHA',
    tagPLC: 'PLC_AB_MP3.RUN_STATUS',
    minutosParoTurno: 0,
    microparosTurno: 0,
    ultimoMotivo: '',
  },
  {
    id: 'COGEN',
    nombre: 'Cogeneración',
    tipo: 'ENERGIA',
    icono: 'flash-outline',
    estado: 'EN_MARCHA',
    tagPLC: 'PLC_AB_COGEN.GENERADOR_OK',
    minutosParoTurno: 0,
    microparosTurno: 0,
    ultimoMotivo: '',
  },
  {
    id: 'PTAR',
    nombre: 'Planta PTAR',
    tipo: 'AGUA',
    icono: 'water-outline',
    estado: 'EN_MARCHA',
    tagPLC: 'PLC_AB_PTAR.BOMBAS_CARCAMO_OK',
    minutosParoTurno: 0,
    microparosTurno: 0,
    ultimoMotivo: '',
  },
];


const CONDICIONES_INSEGURAS_INICIALES = [
  {
    id: 'CI-2026-001',
    fechaHora: '25/11/2026 08:30',
    area: 'Máquina MP-1 • Sección de Prensas',
    tipoPeligro: 'Derrame de Químico / Aceite',
    nivelRiesgo: 'ALTO',
    descripcion: 'Fuga persistente en manguera hidráulica de alta presión con encharcamiento en pasillo peatonal de operadores.',
    solicitanteNomina: '1024',
    solicitanteNombre: 'Carlos Ruiz (Técnico)',
    estatus: 'EN_ATENCION',
    seguristaNomina: '1012',
    seguristaNombre: 'Jorge Salcedo (Segurista EHS)',
    fechaAtencionEhs: '25/11/2026 09:10',
    accionMitigacionEhs: 'Se colocó material absorbente, dique de contención y cinta de peligro. Se coordinó con taller mecánico el reapriete y reemplazo de manguera.',
    fechaResolucionEhs: '',
    conformidadSolicitante: null,
    fechaCierre: '',
    comentarioCierre: '',
  },
  {
    id: 'CI-2026-002',
    fechaHora: '25/11/2026 10:15',
    area: 'Calderas & Cogeneración',
    tipoPeligro: 'Térmico / Vapor Vivo',
    nivelRiesgo: 'CRITICO',
    descripcion: 'Chapa de aislamiento térmico desprendida en línea de vapor vivo de 150 PSI con riesgo directo de quemadura grave a personal operativo.',
    solicitanteNomina: '1005',
    solicitanteNombre: 'Martín Garza (Operador)',
    estatus: 'RESUELTA_EHS',
    seguristaNomina: '1012',
    seguristaNombre: 'Jorge Salcedo (Segurista EHS)',
    fechaAtencionEhs: '25/11/2026 10:30',
    accionMitigacionEhs: 'Se colocó manta de fibra cerámica ignífuga y vallado perimetral con letrero de advertencia.',
    fechaResolucionEhs: '25/11/2026 11:45',
    conformidadSolicitante: null,
    fechaCierre: '',
    comentarioCierre: '',
  },
  {
    id: 'CI-2026-003',
    fechaHora: '24/11/2026 15:40',
    area: 'PTAR (Planta Tratadora de Agua)',
    tipoPeligro: 'Mecánico / Guarda Faltante',
    nivelRiesgo: 'MEDIO',
    descripcion: 'Tapa de registro abierta sin señalamiento ni rejilla tipo Irving en cárcamo de recirculación de aguas residuales.',
    solicitanteNomina: '1088',
    solicitanteNombre: 'Fernando Soto (Almacén)',
    estatus: 'CERRADA_CONFORME',
    seguristaNomina: '1012',
    seguristaNombre: 'Jorge Salcedo (Segurista EHS)',
    fechaAtencionEhs: '24/11/2026 16:00',
    accionMitigacionEhs: 'Se reinstaló la rejilla Irving de acero galvanizado con candado de seguridad perimetral.',
    fechaResolucionEhs: '24/11/2026 16:45',
    conformidadSolicitante: true,
    fechaCierre: '24/11/2026 17:15',
    comentarioCierre: 'Inspeccionado en sitio: Rejilla firme y asegurada con tornillería nueva. Riesgo eliminado.',
  },
];

const REGISTROS_PARO_GPE_INICIALES = [
  {
    id: 'REG-GPE-001',
    fechaHora: '25/11/2026 06:15',
    activoId: 'MP2',
    activoNombre: 'Máquina 2 (MP-2)',
    tipoEvento: 'MICROPARO',
    duracionMinutos: 5,
    disciplina: 'Proceso / Pasta',
    motivo: 'Rotura de hoja en mesa de formación al elevar gramaje.',
    accion: 'Operador enhebró punta con cordón de tracción.',
    requiereOT: false,
    reportoNombre: 'Carlos Mendoza',
    reportoNomina: '1024',
    fuentePLC: 'Allen-Bradley 1756-L83E [Tag: MP2_ROTURA_HOJA]',
  },
  {
    id: 'REG-GPE-002',
    fechaHora: '25/11/2026 07:40',
    activoId: 'MP2',
    activoNombre: 'Máquina 2 (MP-2)',
    tipoEvento: 'MICROPARO',
    duracionMinutos: 7,
    disciplina: 'Instrumentación',
    motivo: 'Sensor óptico de presencia de hoja sucio con polvo de fibra.',
    accion: 'Limpieza con aire comprimido seco y ajuste de ganancia.',
    requiereOT: false,
    reportoNombre: 'Carlos Mendoza',
    reportoNomina: '1024',
    fuentePLC: 'Allen-Bradley 1756-L83E [Tag: MP2_FOTOCELDA_FLT]',
  },
];


// ============================================================================
// DICCIONARIO BILINGÜE (ESPAÑOL / ENGLISH) - SELECCIÓN DE IDIOMA
// ============================================================================

// ============================================================================
// ASSETS GRÁFICOS INDUSTRIALES (BASE64) • JUMBO KRAFT & LOGOTIPO PCM
// ============================================================================
// ============================================================================
// ASSETS CORPORATIVOS COMPARTIDOS (BASE64) - EXTRAÍDOS DE PCM-NEXO-FASE2-V2
// ============================================================================
const LOGO_PCM_BASE64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAPBBAADASIAAhEBAxEB/8QAHgABAAIBBQEBAAAAAAAAAAAAAAIJCAEDBQYHCgT/xABnEAABAwMCAwMHBQcOCAoIBQUAAQIDBAUGBxEIEiEJMUETIjJRYXGBFBlXkaEVI0JSkpXRFiQzN2JydoKUorG00tMXQ1Zjk7KzwTRHU1Rzg4SjwsMYJSg1RFWFpSY4WHSkJ0VG4fD/xAAcAQEBAQADAQEBAAAAAAAAAAAAAQIDBQYEBwj/xAA+EQEAAQMCAwQIBQMDAwQDAAAAAQIDEQQFBiExBxJBURMyYXGBkbHRIkJSocEVI+EUM2IkRHIWNFSigpLw/9oADAMBAAIRAxEAPwCz0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//2Q==';
// ROLLO JUMBO KRAFT OFICIAL RE-MASTERIZADO (FONDO TRANSPARENTE 100% LIMPIO - v37.0)
// 1. ROLLO JUMBO KRAFT LIMPIO (SIN LOGO PARA LA FASE DE VUELO Y ONDULACIÓN)
const JUMBO_SIN_TEXTO_BASE64 = 'data:image/png;base64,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';

// 2. ROLLO JUMBO KRAFT CON LOGOTIPO PCM OFICIAL (PARA DIFUMINACIÓN EN ATERRIZAJE)
const JUMBO_KRAFT_BASE64 = 'data:image/png;base64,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';
const JUMBO_SIN_TEXTO_BASE64 = JUMBO_KRAFT_BASE64;

const I18N = {
  ES: {
    // SPLASH SCREEN ANIMADO CON BANDERAS
    splash_titulo: 'PCM NEXO',
    splash_subtitulo: 'Plataforma Integral de Operaciones en Planta',
    splash_bienvenida: 'Bienvenido al sistema inteligente de gestión operativa de Papeles y Conversiones de México.',
    splash_selecciona_idioma: 'Selecciona tu idioma preferido / Select language:',
    splash_btn_omitir: 'Omitir ➔',
    splash_btn_continuar: 'Continuar al Acceso ➔',
    idiomaTitulo: 'SELECCIÓN DE IDIOMA / LANGUAGE:',
    marcaSub: 'Bitácora de Taller & Planta Kraft',
    sedeActiva: 'Planta Papel Guadalupe / Monterrey • Activa',
    jumboTitulo: 'JUMBO KRAFT PCM',
    jumboStatus: '🟢 En Línea',
    jumboSub: 'Monitoreo Integral de Máquinas MP-1, MP-2, MP-3, Cogeneración & PTAR',
    accesoTitulo: 'CONTROL DE ACCESO OFICIAL',
    accesoSub: 'Ingresa tus credenciales autorizadas de planta:',
    labelNomina: 'NÚMERO DE NÓMINA OFICIAL:',
    placeholderNomina: 'Ej. 1024 (Técnico), 1150 (Admin)...',
    labelCodigo: 'CÓDIGO ADICIONAL DE ACCESO (NIP):',
    placeholderCodigo: 'Código de 4 dígitos (ej. 1024)',
    btnIngresar: 'ACCEDER A PÁGINA DE PLANTAS ➔',
    atajosTitulo: 'ATAJOS DEMO PARA EVALUACIÓN RÁPIDA:',
    atajosSub: 'Toca un perfil para cargar automáticamente nómina y código:',
    seguridadAviso: '🛡️ Acceso protegido por protocolo RBAC • Trazabilidad por nómina en Bitácora Forense',
    // Pantalla 2 (Plantas)
    headerPlantasTitulo: 'SUCURSALES PCM',
    headerPlantasSub: 'Página 2: Directorio & Telemetría',
    btnSalirInicio: 'Salir a Inicio',
    directorioTitulo: 'DIRECTORIO NACIONAL DE PLANTAS PCM',
    directorioDesc: 'Selecciona la sede mediante la casilla de selección (checkbox):',
    telemetriaTitulo: 'MONITOREO OPERATIVO • PLANTA GUADALUPE',
    telemetriaSub: 'Telemetría PLC Allen-Bradley (EtherNet/IP) • Enlace SCADA en Tiempo Real',
    kpiTiemposMuertos: 'Tiempos Muertos Turno',
    kpiMicroparos: 'Microparos Registrados',
    kpiActivos: 'Activos en Atención',
    activosTitulo: 'MONITOREO DE LOS 5 ACTIVOS INDUSTRIALES • TELEMETRÍA ALLEN-BRADLEY:',
    activosDesc: 'Información visual en tiempo real de disponibilidad, tiempos muertos y señales de control PLC.',
    btnAccesoOperaciones: '🚀 ACCEDER A PÁGINAS DE OPERACIÓN (GUADALUPE) ➔',
    btnAccesoOperacionesDesc: 'Ingresa al Taller de Instrumentación, Almacenes, Herramientas y Paros de Máquina',
    paso2Titulo: 'MÓDULOS Y DIVISIONES OPERATIVAS • PLANTA GUADALUPE',
    paso2Desc: 'Accede directamente a los módulos y herramientas activas de la planta:',
    btnVolverPlantas: 'Plantas',
  },
  EN: {
    // SPLASH SCREEN ANIMADO CON BANDERAS
    splash_titulo: 'PCM NEXO',
    splash_subtitulo: 'Comprehensive Plant Operations Platform',
    splash_bienvenida: 'Welcome to the intelligent operations management system of Papeles y Conversiones de México.',
    splash_selecciona_idioma: 'Select your preferred language / Selecciona idioma:',
    splash_btn_omitir: 'Skip ➔',
    splash_btn_continuar: 'Continue to Login ➔',
    idiomaTitulo: 'OPERATIONAL LANGUAGE / IDIOMA:',
    marcaSub: 'Workshop Logbook & Kraft Mill Operations',
    sedeActiva: 'Guadalupe / Monterrey Paper Mill • Active',
    jumboTitulo: 'PCM KRAFT JUMBO ROLL',
    jumboStatus: '🟢 Online',
    jumboSub: 'Comprehensive Monitoring for PM-1, PM-2, PM-3, Cogen & WWTP',
    accesoTitulo: 'OFFICIAL ACCESS CONTROL',
    accesoSub: 'Enter your authorized facility credentials:',
    labelNomina: 'OFFICIAL EMPLOYEE ID / PAYROLL NUMBER:',
    placeholderNomina: 'E.g. 1024 (Technician), 1150 (Admin)...',
    labelCodigo: 'ADDITIONAL ACCESS CODE (PIN):',
    placeholderCodigo: '4-digit security PIN (e.g. 1024)',
    btnIngresar: 'ACCESS PCM PLANTS & BRANCHES ➔',
    atajosTitulo: 'QUICK DEMO SHORTCUTS FOR EVALUATION:',
    atajosSub: 'Tap a role to auto-fill employee ID and access code:',
    seguridadAviso: '🛡️ Access secured by RBAC protocol • Audit trail logged in Forensic Book',
    headerPlantasTitulo: 'PCM BRANCHES & FACILITIES',
    headerPlantasSub: 'Page 2: Directory & Live Telemetry',
    btnSalirInicio: 'Exit to Home',
    directorioTitulo: 'NATIONAL DIRECTORY OF PCM FACILITIES',
    directorioDesc: 'Select the plant facility using the selection checkbox:',
    telemetriaTitulo: 'OPERATIONAL MONITORING • GUADALUPE PLANT',
    telemetriaSub: 'Allen-Bradley PLC Telemetry (EtherNet/IP) • Live SCADA Link',
    kpiTiemposMuertos: 'Shift Downtime Total',
    kpiMicroparos: 'Recorded Micro-stops',
    kpiActivos: 'Assets in Attention',
    activosTitulo: '5 INDUSTRIAL ASSETS MONITORING • ALLEN-BRADLEY TELEMETRY:',
    activosDesc: 'Live visual information of availability, downtimes and PLC control tags.',
    btnAccesoOperaciones: '🚀 ACCESS OPERATIONS WORKSPACE (GUADALUPE) ➔',
    btnAccesoOperacionesDesc: 'Enter Instrumentation Workshop, Warehouses, Tools and Machine Stops',
    paso2Titulo: 'OPERATIONAL MODULES & DIVISIONS • GUADALUPE PLANT',
    paso2Desc: 'Direct access to active operational workflows and workshop logs:',
    btnVolverPlantas: 'Plants',
  }
};

// Aliases para soportar minúsculas y mayúsculas
I18N.es = I18N.ES;
I18N.en = I18N.EN;

// Función auxiliar de traducción rápida compatible con ES / EN
const obtenerTextoI18N = (clave, idioma = 'ES', parametros = {}) => {
  const langKey = (idioma || 'ES').toString().toUpperCase();
  let texto = I18N[langKey]?.[clave] || I18N['ES']?.[clave] || clave;
  if (typeof texto === 'string' && parametros) {
    Object.keys(parametros).forEach((p) => {
      texto = texto.replace(`{${p}}`, parametros[p]);
    });
  }
  return texto;
};


// ============================================================================
// COMPONENTE: PANTALLA DE INICIO (SPLASH SCREEN ANIMADO CON BANDERAS)
// Duración: 2.5 - 3.0 segundos
// • Animación física del Jumbo Kraft con rebotes perimetrales
// • Entrada elástica del Logo PCM con rebote interno
// • Selección bilingüe (🇲🇽 Español / 🇺🇸 English) con botones de banderas
// ============================================================================
function SplashScreenAnimado({ onFinalizar, idiomaActual, onCambiarIdioma }) {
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

  // Valores animados para el Jumbo Kraft (ondulación fluida, sinuosa y cinematográfica)
  const posX = useRef(new Animated.Value(-170)).current;
  const posY = useRef(new Animated.Value(-210)).current;
  const scaleJumbo = useRef(new Animated.Value(0.18)).current;
  const progressTimeline = useRef(new Animated.Value(0)).current;

  // Valores animados para el Logotipo PCM integrado sobre el rollo (aparición gradual y lenta)
  const scaleLogo = useRef(new Animated.Value(0.97)).current;
  const opacityLogo = useRef(new Animated.Value(0)).current;

  // Valores animados para el Panel de Bienvenida e Idioma
  const panelOpacity = useRef(new Animated.Value(0)).current;
  const panelTranslateY = useRef(new Animated.Value(35)).current;

  const [animacionCompletada, setAnimacionCompletada] = useState(false);
  const animacionRef = useRef(null);

  useEffect(() => {
    // SECUENCIA DE ANIMACIÓN INDUSTRIAL ONDULADA Y GRADUAL (~5.0s en total)
    // 1. Trayectoria ondulada continua en forma de 'S' / ola sinoidal para el Jumbo Kraft (3.4 segundos)
    const animJumboX = Animated.sequence([
      Animated.timing(posX, {
        toValue: 130,
        duration: 900,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(posX, {
        toValue: -75,
        duration: 900,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(posX, {
        toValue: 35,
        duration: 800,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(posX, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
    ]);

    const animJumboY = Animated.sequence([
      Animated.timing(posY, {
        toValue: 60,
        duration: 850,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(posY, {
        toValue: -55,
        duration: 850,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(posY, {
        toValue: 25,
        duration: 850,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(posY, {
        toValue: 0,
        duration: 850,
        easing: Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
    ]);

    // Crecimiento y escala progresiva suave
    const animJumboScale = Animated.timing(scaleJumbo, {
      toValue: 1.0,
      duration: 3400,
      easing: Easing.out(Easing.sin),
      useNativeDriver: true,
    });

    // Línea de tiempo para el balanceo y rotación ondulada
    const animTimeline = Animated.timing(progressTimeline, {
      toValue: 1.0,
      duration: 3400,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });

    // 2. Aparición pausada, gradual y lenta del texto y sello PCM sobre el Jumbo Kraft (1.8 segundos)
    const animLogo = Animated.parallel([
      Animated.timing(opacityLogo, {
        toValue: 1.0,
        duration: 1800,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(scaleLogo, {
        toValue: 1.0,
        duration: 1800,
        easing: Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
    ]);

    // 3. Despliegue suave del panel de bienvenida y selector de idioma
    const animPanel = Animated.parallel([
      Animated.timing(panelOpacity, {
        toValue: 1.0,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(panelTranslateY, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animacionRef.current = Animated.sequence([
      Animated.parallel([animJumboX, animJumboY, animJumboScale, animTimeline]),
      animLogo,
      animPanel,
    ]);

    animacionRef.current.start(() => {
      setAnimacionCompletada(true);
    });

    return () => {
      if (animacionRef.current) animacionRef.current.stop();
    };
  }, []);

  const omitirAnimacion = () => {
    if (animacionRef.current) animacionRef.current.stop();
    posX.setValue(0);
    posY.setValue(0);
    scaleJumbo.setValue(1.0);
    progressTimeline.setValue(1.0);
    scaleLogo.setValue(1.0);
    opacityLogo.setValue(1.0);
    panelOpacity.setValue(1.0);
    panelTranslateY.setValue(0);
    setAnimacionCompletada(true);
  };

  // Interpolación de balanceo y rotación ondulada armónica (pendular suave)
  const spinInterpolation = progressTimeline.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1.0],
    outputRange: ['-16deg', '12deg', '-8deg', '4deg', '0deg'],
  });

  return (
    <SafeAreaView style={stylesSplash.contenedorSplash}>
      <StatusBar barStyle="light-content" backgroundColor="#071224" />

      {/* BOTÓN DISCRETO OMITIR (ESQUINA SUPERIOR DERECHA) */}
      <View style={stylesSplash.filaTopOmitir}>
        <View style={stylesSplash.badgeVersion}>
          <Text style={stylesSplash.badgeVersionTexto}>PCM NEXO • v33.0 Oficial</Text>
        </View>
        <TouchableOpacity
          style={stylesSplash.btnOmitir}
          activeOpacity={0.7}
          onPress={omitirAnimacion}
        >
          <Text style={stylesSplash.btnOmitirTexto}>
            {obtenerTextoI18N('splash_btn_omitir', idiomaActual)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ESCENARIO CENTRAL DE ANIMACIÓN: JUMBO KRAFT Y SELLO PCM INTEGRADO */}
      <View style={stylesSplash.escenarioAnimacion}>
        <Animated.View
          style={[
            stylesSplash.contenedorJumboAnimado,
            {
              transform: [
                { translateX: posX },
                { translateY: posY },
                { scale: scaleJumbo },
                { rotate: spinInterpolation },
              ],
            },
          ]}
        >
          {/* 1. ROLLO JUMBO KRAFT LIMPIO (SIN TEXTO DURANTE EL VUELO Y ONDULACIÓN) */}
          <Image
            source={{ uri: JUMBO_SIN_TEXTO_BASE64 }}
            style={stylesSplash.jumboImg}
            resizeMode="contain"
          />

          {/* 2. REVELACIÓN GRADUAL CON DIFUMINACIÓN DEL LOGOTIPO PCM AL FINALIZAR VUELO */}
          <Animated.Image
            source={{ uri: JUMBO_KRAFT_BASE64 }}
            style={[
              stylesSplash.jumboImg,
              stylesSplash.jumboOverlayStamp,
              {
                opacity: opacityLogo,
              },
            ]}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      {/* PANEL DE BIENVENIDA Y SELECTOR DE IDIOMA (DESPLIEGUE SUAVE) */}
      <Animated.View
        style={[
          stylesSplash.panelInferior,
          {
            opacity: panelOpacity,
            transform: [{ translateY: panelTranslateY }],
          },
        ]}
      >
        <Text style={stylesSplash.tituloBienvenida}>
          {obtenerTextoI18N('splash_titulo', idiomaActual)}
        </Text>
        <Text style={stylesSplash.subtituloBienvenida}>
          {obtenerTextoI18N('splash_subtitulo', idiomaActual)}
        </Text>
        <Text style={stylesSplash.descBienvenida}>
          {obtenerTextoI18N('splash_bienvenida', idiomaActual)}
        </Text>

        {/* SELECTOR DE IDIOMAS CON BANDERAS */}
        <View style={stylesSplash.contenedorSelectorIdioma}>
          <Text style={stylesSplash.labelSeleccionaIdioma}>
            {obtenerTextoI18N('splash_selecciona_idioma', idiomaActual)}
          </Text>
          <View style={stylesSplash.filaBotonesIdioma}>
            {/* BOTÓN ESPAÑOL (MÉXICO) */}
            <TouchableOpacity
              style={[
                stylesSplash.btnBandera,
                (idiomaActual === 'es' || idiomaActual === 'ES') && stylesSplash.btnBanderaActivo,
              ]}
              activeOpacity={0.8}
              onPress={() => onCambiarIdioma('es')}
            >
              <Text style={stylesSplash.emojiBandera}>🇲🇽</Text>
              <View style={stylesSplash.textosBandera}>
                <Text
                  style={[
                    stylesSplash.nombreIdioma,
                    (idiomaActual === 'es' || idiomaActual === 'ES') && stylesSplash.textoActivo,
                  ]}
                >
                  Español
                </Text>
                <Text style={stylesSplash.subIdioma}>México</Text>
              </View>
              {(idiomaActual === 'es' || idiomaActual === 'ES') && (
                <View style={stylesSplash.checkActivo}>
                  <Text style={stylesSplash.checkTexto}>✓</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* BOTÓN INGLÉS (ESTADOS UNIDOS / INTERNACIONAL) */}
            <TouchableOpacity
              style={[
                stylesSplash.btnBandera,
                (idiomaActual === 'en' || idiomaActual === 'EN') && stylesSplash.btnBanderaActivo,
              ]}
              activeOpacity={0.8}
              onPress={() => onCambiarIdioma('en')}
            >
              <Text style={stylesSplash.emojiBandera}>🇺🇸</Text>
              <View style={stylesSplash.textosBandera}>
                <Text
                  style={[
                    stylesSplash.nombreIdioma,
                    (idiomaActual === 'en' || idiomaActual === 'EN') && stylesSplash.textoActivo,
                  ]}
                >
                  English
                </Text>
                <Text style={stylesSplash.subIdioma}>United States</Text>
              </View>
              {(idiomaActual === 'en' || idiomaActual === 'EN') && (
                <View style={stylesSplash.checkActivo}>
                  <Text style={stylesSplash.checkTexto}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* BOTÓN DE AVANCE A LOGIN TRAS SELECCIÓN */}
        <TouchableOpacity
          style={stylesSplash.btnContinuar}
          activeOpacity={0.85}
          onPress={onFinalizar}
        >
          <Text style={stylesSplash.btnContinuarTexto}>
            {obtenerTextoI18N('splash_btn_continuar', idiomaActual)}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const stylesSplash = StyleSheet.create({
  contenedorSplash: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    marginLeft: Platform.OS === 'web' ? 'auto' : 0,
    marginRight: Platform.OS === 'web' ? 'auto' : 0,
    backgroundColor: '#071224',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: ALTO_STATUS_BAR + 6,
    paddingBottom: 24,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  filaTopOmitir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    zIndex: 99,
  },
  badgeVersion: {
    backgroundColor: 'rgba(2, 132, 199, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0284c7',
  },
  badgeVersionTexto: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  btnOmitir: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  btnOmitirTexto: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  escenarioAnimacion: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  contenedorJumboAnimado: {
    width: '100%',
    maxWidth: 350,
    height: 225,
    justifyContent: 'center',
    alignItems: 'center',
  },
  jumboOverlayStamp: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  jumboImg: {
    width: '100%',
    height: '100%',
  },
  contenedorLogoPCMAnimado: {
    position: 'absolute',
    top: '22%',
    width: 140,
    height: 70,
    backgroundColor: 'rgba(7, 18, 36, 0.92)',
    borderRadius: 12,
    padding: 6,
    borderWidth: 1.5,
    borderColor: '#38bdf8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  logoPCMImg: {
    width: '100%',
    height: '100%',
  },
  panelInferior: {
    backgroundColor: '#0b1b33',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#1e3a5f',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  tituloBienvenida: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 2,
  },
  subtituloBienvenida: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  descBienvenida: {
    color: '#94a3b8',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 14,
    paddingHorizontal: 8,
  },
  contenedorSelectorIdioma: {
    width: '100%',
    marginBottom: 14,
  },
  labelSeleccionaIdioma: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  filaBotonesIdioma: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  btnBandera: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f2744',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#1e3a5f',
  },
  btnBanderaActivo: {
    borderColor: '#38bdf8',
    backgroundColor: '#13355d',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  emojiBandera: {
    fontSize: 26,
    marginRight: 8,
  },
  textosBandera: {
    flex: 1,
  },
  nombreIdioma: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: 'bold',
  },
  textoActivo: {
    color: '#38bdf8',
  },
  subIdioma: {
    color: '#64748b',
    fontSize: 10,
  },
  checkActivo: {
    backgroundColor: '#38bdf8',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkTexto: {
    color: '#071224',
    fontSize: 11,
    fontWeight: '900',
  },
  btnContinuar: {
    backgroundColor: '#0284c7',
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  btnContinuarTexto: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  // ==========================================================================
  // ESTILOS AUXILIARES AGREGADOS PARA BITÁCORA Y PANTALLAS
  // ==========================================================================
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
  // --- ESTILOS: MODO AUDITORÍA JEFATURA ---
  bannerModoAuditoriaJefatura: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    padding: 10,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    borderRadius: 8,
  },
  bannerModoAuditoriaTitulo: {
    color: '#F59E0B',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  bannerModoAuditoriaSub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  // --- ESTILOS: PIZARRÓN MURAL PCM ---
  cardAnuncioMural: {
    backgroundColor: '#1C2541',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 16,
    marginBottom: 14,
  },
  cardAnuncioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  anuncioFechaTexto: {
    color: '#8D99AE',
    fontSize: 11,
  },
  anuncioTituloTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  anuncioAutorTexto: {
    color: '#00A8E8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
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
  // --- ESTILOS: REINGRESO MASIVO Y COMPROBANTE ---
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
});



const URL_APPS_SCRIPT_UAT = 'https://script.google.com/macros/s/AKfycbxo5IKnLDbyx02C6a4ShVPP6Mo2WszvNAkCa9JAReolvTxXF6E_ofPauEo8Bzo5YH_Q/exec';


// FUNCIÓN AUXILIAR: OBTENER INICIALES PARA AVATAR (MEJORA VISUAL DE COMUNIDAD)
const obtenerIniciales = (nombre) => {
  if (!nombre) return 'PCM';
  const partes = nombre.trim().split(' ').filter(Boolean);
  if (partes.length >= 2) return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  return partes[0].slice(0, 2).toUpperCase();
};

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
  // NAVEGACIÓN GENERAL:
  // 'LOGIN' | 'MENU' | 'TALLER_MANTENIMIENTO' | 'ALMACEN_PLANTAS' | 'ALMACEN_OPERATIVO' | 
  // 'ALMACEN_EN_DISENO' | 'ALMACEN_ALTERNO' | 'HERRAMIENTAS' | 'PARO_MAQUINA' | 'AUDITORIA_SEGURIDAD'
  const [mostrarSplash, setMostrarSplash] = useState(true);
  const [vistaActual, setVistaActual] = useState('PIZARRON_MURAL');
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
const IMAGEN_JUMBO_KRAFT_NAVIDAD_BASE64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCAJYAlgDASIAAhEBAxEB/8QAHQAAAAcBAQEAAAAAAAAAAAAAAAECAwQFBgcICf/EAE0QAAEDAgQDBQUFBAcGBgEFAQEAAgMEEQUSITEGQVETImFxgQcUMpGhI0JSscEVYtHwJDNygpLC4RZDU6Ky8Qg0RGNz0iUXJmSz4pP/xAAbAQADAQEBAQEAAAAAAAAAAAAAAQIDBAUGB//EADARAAICAQQBBAEDAgYDAAAAAAABAhEDBBIhMUEFEyJRMhQjYXGBBhVCUqGxM1PR/9oADAMBAAIRAxEAPwDbM3TwTLE81eWeiCyFkaCACQRoIAJAI7I0AGz4gnCm2/EE4dllkKiNH4vRDkjPxjyQAVQ6BgsjAQRqyQkLI0LJBQ24KPINVKIumpGaIHREl0RwO1COZqRGCCsp9GkTovBteyah91c4Z4zcDqFoxouV4bXSUcrZYnWcFsKPiwOjAkbr5LnT2umTPG27RpgLanRY3iqsbU1oYw3DBZP1/E0kzCyEZb81QSOL3FziSTqStU7FGG3ljZQRkIlsigFCyG6CCaCQsjshZMBJCakTpTMpSYIjSanRSMLYHVsWbbMEzluVJpYnMka8DUFc+WXBtFHXKdgZBG1uwaE5ZV+B4iytoo7mz2ixCsSvTwSjKCaPLmmpNMSRouccRxtZi1QG7F110KrqY6WF0j3AABc1xKoNTVyzH7ziVhqJLckjo08XyyCUSMlJWaNwI0V7o0wCR2QRgJAABKDboAJxoUNjSEhmiV2V+SeZHdSWQZgsZTNEirkgPRRXwnotKKBtruCZloYzfu2WDzGmwzRYQlN7pVhU0ZjN1Ceyy6MeSzOUQIWSWnklLpTMWgiCiISiiTEJREJSKyAE2QSrIkhibJTW3KNoT8MdyFEnRSVhw05edlZ0uBy1A0apeD0AlkbcLWRwthYGtFlwzyNvg1bUTGVHCswYSFm8SwmSncczV1dzVTY7hjKmnc8NGYLH3ZxdjjJS4Zyp0ZaUbVOxCm7GUqFaxXoYp2rImqHhskkI2m4RlbmQghJISyEkpgJOiIpRSUCE2ugjQSGXDN0+1MM3TzVRIpBHZBABII0EABBBBABj4glE6JO1kCVlkKiC/fHkjCQ34wlgJw6CQaMBAJQCsQQCPKlAIwErHQjKkPZon7FJLUh0QJWJoNspz4/BMOisspsuImHdT4ToobGkHZTItFmix5pulWSWpa1RmxBCKyWQisqEIRo7IreCoAIijuiJTJEvNkyW5ilvddCEZis5vguKH6OiMrgLLQUmFsY0EjVR8IiBdsrxrbBedNuTOjpDcEJpzmiJafBPy41UQM1BJQATFYwGNxVwlKPTM5RjLtFRiWKVFYT2jjboqeXcqZU6OUKRdUPslpIjuRc0bhqistkQGEYRBGAmINGEQSgEMBTU6wJtu6eYspFokwtVhTxguCgwFWELrWK5chrEkmPRMSx3vopbSHNuE3LzXM0aIqKqMFpVJUtsVe1rwLtB1VHVuuStsNkzIRNnJwFMuOpS4zcL0Is5mOXugjA0QstCRJRJVkVkAEiRlEkNCmqVT2uog0T8L7FZTVouPZqsElDHC60+jhdYWhq8hGq0lFizQwNcbhcD+LdlZIOStFm5qiYgRHSSE9Et+JU7W3JWex3GhIwsZoFE6fCJxwlfJkMacDOVTPIzKdiEud5N1XE3cu3DGkXkdj8ZS901GdU9uF1GDE2SSEspJTAQUSWUmyAEoJVkEAWrE+xMsCeamSKRoIIAJGgggAIkaCAB0RORlE5ZZCohD4gnE2094aJ1OHQMMBLARAJQVAGAlAIgE40KWxoINR9ncJwNupkFMLBztfBZynRaiVxhNtim3RaK8LBbYKLU0wILmixXPLJZoolM5tinIzZKlYAU0HWRGQNEptk4Ao0cikNIK6IszaDsislgIy0KrENEIiEsiyQU0xCSkPclOITEjvFOwEOfcpyF1iFHJSmON1nLkqJpMJqGtcLlaBpBGixVJOWEG6uqbFC0AErklB3wa3Ze3AUKvnDYy2+pUZ+K93RV1RVGQm5TjBsXQxO67ior0491ymnLriqM2xshJsnCEStEibI0LI0xBAI0EaGApp1TjTZMhLaVDRSZLjfYqZFLsq1rrJ5kluaxlAtMtGVFkiWpNjqoQmISHy3WftlbhurlvdVU5uSp0xuocjVpGFCshuGqDDlKcc2xSCFsmQ0PtIKUQmGPsU81wKtMgCSQlkJNkwElFZKsiKACRtcQURRKWhkmOfLzUyOuLRuqq5CUJCFlLGmWp0Wr8RcRuqusqS++qS6TzUSoeVCxJFb7IdS/MVF5qTIL6pnLqtUqIbscYNQU8Nk20J0BaohhEJJCWURTEIKKyUURCAEoI0EgLdjU60INjTgaiwoTZBKsiITEEiRlEmICCCCACOyZc5zinz0J3Tb4y2xssshcQ4r5gCn9jYptsbmi9j8k4CDqEQYNCwNEoJI2CUFYIW0J1gTQTrVDGh+MXI6KyazuqsZurCCUOaGkrmmjVDhbom5GgNN0/fRRaqUBtgdSudmiZS1WjioT3EFTqgalV8g7ycWNocicSQFc0FBJVva1oOqq6CLtJWhb7h6kbHD2ltVrFttRRlN7VbI8HC0YYDI838E1WcM5GF0Dy63IrSnoitoun2/o5FlfZzmaN0TyxwII0IKYc5aLiqkbFI2Zotm0KzTj0UqX2dCVqxL3JhxunDqkZSUbx7Ru10tgR5UprUXY6ocZonmyEDcpgBLbdPaS2SBKbboi8lNgoXVqIrDJREoIk6EAokCiQAEEEExAQQQQMP1R3RIJNALabJwO8UyClAqWh2PZj1REpAKO+qQwnAFNimfM7KxpJOwCdGq1GD4eyCmbK4AyP1ueQUTnQzOf7NVz25sgHgTqq2tw6ejdaVhb4rojhyUWto46yF0cjQbjTwWCytMa5OcG4KU16erqc0074z902UW9l1RlZLRJa/ql76hR2u6pxrrLRMgWQiIShY7IjdACCEVrpdkkhAxBREpZCbcEgEOco0pzOTz3bpk+SkaGnNSAy5Tx1KMN0TQ2N2slgaIZdUdlaIYRSSlkJJTEJKIpRSUAFZBCyCQzpWIcMMY0vh2WeqKV0BsQujgXBBGhWQx6JrJHWA3WEXTCL3Iz5CSQnHaJButxCCggUExBIjoLpSRK4NjcSUAR2VYzOJO2imYTI2vquyJuBqspWVlpHgOI/VTOEMY7PFIxJlF7hc+SRpGNnRm4e3Jly3CzldEKStMY2Oq1BxiFgGrVj8ZxSKfFLtItZTCavgbiySjCajmbIBYhOhdBAtqdaU0NktpUsaHmuTzJFFDkefVQ42XZNEx6pmaS/NM9qmpZfFYSiWmJlN9iocrLlPOkui+JTGI2xVEexla47ArfcO1DJKcsBFwsG1qsMPxCagkD2Hbl1Wig01JGc/lHadEIRWVFT8WwFg7WNwPgmK/itj2FtPGdebl0e4qOVYpXRG4sq2yPZC03IOYrNlhcVIllfUSmR5u4807TwGRwFlzt12dkVSpEdlKXCwCebhzyNlfUmHtaAXC5UwU7bWsFzub8F8Iyb6Et3CZdBbktXPRNcLgBU9XTZCdFrjn9kyRUllkA2yfe23JN21XWjFiUEaJUAESCCQARI0EwCQRokABBBBMABGiRpMA0YRIwpAMI0AgQpZSFM+ILa0TmvpIi06ZQFiWq4wrFjS9x+rDyXPMpq0aMtKQ4AXJOyYGLUhZmLyPMKpxbHRJG6GmBAIsXlSo2SrM5jD2zVszm7FxVY5tips7SblRXdCumKpDY2CnGuTR0KUwqhNEhpTm6Yanm3TsVB2REJYCGW6LAaITMhtopTmG2yiysIUuQ1EjPOpSCUp90yXElLciqHGgEpdrBNs0Ccab6KkSwg1EQncuiQRqrRI2USWQkkKhCSkpRRIATZBKsgkM7W+URRlxPJYzG6oSykA3Sq3iGSoaWt0CqJJHSOuSsIxbdsEtqG3JBKUURC3JElBBRa2rEDDrqgA6mrbA3dUVfjI1Acq/FMVc9xa089kMMwSpxJwc4OsVjKZoolbUVjpJTYEgoRzmlPaxk5xqPBbSPgssjuWfRV2IcOdgD3bei55ps0jJIpJeMq0R5XNJcOd1BpuIZXTGSZ5zFP1OFnMQB9FDdgzzs0pRjXQ3KzU4djzX27wWjpK9soGt1y4Q1FG64vYK+wfGHZg1xsei2jka7IcbOgtIIuEoFV1BWCVg10VhfRbp2jOqF38ERNkm6IlKgAXpp7780bymXON1EolRYC7WycjOqZBu5PsUJFNjwKVdJYEvKtURYA5GNULJTUMLDa25VrhkY7UX1Va3dTqSXI4EFYZFaNIs0cbdE5ZR6edr2jVP5xbdc6JadiZGjKVS4jbMrSpqWtadVR1cudxKuC5KXCK+UC6ZKdkKaK7EZMIpKMolQARIIJgBBAokABBBBAAQQQQAYQRXQSEKCMJKUEhhpQSQjHRJjTDslDRFdC4U0VYq5tukO1CO6SXdE0hNjErfBQ5WKe7VMyR3ToVkBzdNkgaFSnR6psxpPgoS0lOtdZNajmhmUOQ6JTZFpOHOHP2jaeou2HkPxLMUwzStB2uur4QxjKCJrNg0fkiHzntM8rcI2hMeC4dEzI2kjI8RdVmLcIUNZE50DOxktpl2K0CMBdUsUWqo5FkkndnGcQoJKSd8MgIc02IKglmVbbjWnjGIZ22zOaCbLJTQrg6dHop2kyIltSXMylHdaxkS0Otcid1TYfYpWZbIzYRSSlEpKoQkokZAQQAVtUEfNBIZctcU4DomWp0HRMkBRFGUSAG5X5GFyymO4lkBAK0GJzdnEdeS55jVWZakRg7lRNlxRbcPYa7FKoPeLi+i7Bw/w/HDC3ujbosLwJTsaGEgLreH5GxN22UY0pPkWR0hL8Ojaw6BZXH6FgBsAtlVVDWMOqxOPYgwuLbjdXlS8GeNszUeDComsG7+Cu4OD2vjuWa+Sl8OxMnlDiFu6ekYIxoFOPFuHPJtOR41wYGMJEf0WAxDD5MOnJAIsV6SxHDo5Yj3QdFyPjbCGwvc4NsozY9hpiybilwLES4AErXwSdowG65xh0hgqcvit1hc2eMJYp3waZI+SxukkozukldJiIeUy9OSGyZvdZyKQcZ12UpotYpqGInYE+ikBpboQQs4y5LoWxKKS3ZVnE2PRcOYRLXyN7R47sUd7Z3nYeXMrQmMHOSiuyxnqoaWMyVE0cTB96RwaPqqer474eof63EWkdY43OHzsuY/tCtxqZ1diNQ6aU7C/dYPwtHILN8Q1veLc5I23vZQpW6R9Lh9BW28kuTuFH7ROFax/Zx41TMd0mDo7+rhZaSmqo5mNlhkZJG7Z7HBzT6jReQzIc176q2wHibE+H6gS4dWy055hju67zGx9QqcRZPQv/XI9bQ1ZbzUn9oOtuuUcF+1JuLtbT4rGyKa39dELNPm3l5j5LoDJ2yNa5jmua4XDmm4IWLgmzxtRpsunltyKifLVF+5USWS6bMiQ511cYUcrYlxukFGSkrWiAkSNBMAkSMokwAiRoeiACQQREpABC6IlR6rEKWiH9InZGehOp9ENlQhKbqKskoKofxFT6lkUrwNzo380w7i2miI7SmnA5ltjZZ+7H7Oxemaqr2M0ASgoWH4pSYnH2lLO2QDcbFvmFLCq7OOUJRdSVMUjv4pKNMkO6CJBAAuiKNEgAkRCNBADLmJst0T7hYJshRItEZ8ZKQIzdSSEYZdYSNEIiBBC3nCmNNkhbSTOs9ujSeYWKZFqpcN2EEGxURk4vchzgpxpnUQL67pqpqYqSJ0srw0ALEQ4vWxNytqH2801UVc9UftZXv8AMrqes44XJyLSO+XwN4tO7EqySa2hNgPBVslA8gnIfktJRUTY4w9wBcddeSee0EWLRbyXnPI7O1RXSMLUUuXkoDwWlbPE8OZIwyMaA4LKVceUm62x5LFKNEIuS2PumXHVG12q7YswaJF0RRNN0q60IE2QR2QsgYVkEaCkZaNKdbqEyE606KiKFIFDxRHxQBS47JljPkuZ4hOf2iLnYrpePMJjd5LlWM3jr7+KwyOjaCOkcIYsyEMu5dKo8fYIh3h815/wjEXw2sVqYOIZQwAOWVtcoHG+zpWLcTNbG6zwsFiOPmac97S6q6rFZZwRmKrcr3vujd9hs+jqHBuKNc9oLl1KknbJECCuCcOVL6aRuq6bhOPARAFy1xZ1BmWXE2jX1T2iM36LmPG+V7XLVVmNtdEbOWA4mru3zAG6nU51IeDE0zDPGSsFuq2ODPvGFkHNzVI81rsGbZgWGB2zqyKkXRSXFGm5Cu85BiR+qsMIw331+d+kbdz1VXIe8tZgQb+z4i3ne/muPVZHCPBtijbLCnpoYmhrI2gDwQqsNgqoyMoa/kQnYxYp9oXBjm+zWRjpmOp5HMduDZcs9pGMDFMbgwiJwMVHrJrvI7+At810v2iYxFw7S1debF7GDI0/ekOjR81wjCGS1VS+pnLpJHuL3uP3iTclelGdxPV9G0m/J7j6RbT5YKUNAtYX0OiwuNT56gtJGmn8lavHcQZBCW7FYOpmM0p1J6FVjXk+rm1FDLjroUpptzRAct041mYgD5LU54z5LLCsRfRyNc19rHous8Gcc9mGwyP7SI7sv8PiFyOmwqoqLFrCQVeYfhdVSva5j7PH5LKddo1zaeGohtmj0VDPHUxNmheHxuFw4JZXNeE+KqjD3tgqjmjdoW9fEdCujU88VXC2aF4ex2xCqE0z4jX6CemnT6+xRRJZCQVaPPCRI/VFdMAkSMokABBBBABKPX19LhtK+qrJ2QQs+J7zYeXifBROIuIaHhnDn1tdJYbRxt+KV34QP15LiXEnFWIcV1Zqal/ZU7L9lA091n8T1KTZ6fp3pk9VK+o/ZuMW9oc2IvMWEu93p7kGZ1s7/L8I+qr4MQhBL3zXedyTcnzPNYCTGBAwshs0XuPFQZcXncLB5AudisJY5S7PttNpMGmjtgjr0GI052labb6qS7LOy0bmm/guLtxuqjJLZXXVvg3FlU2Zkcjy4E73WTwNco3bi3SN89lZhlS2qo5Cx7TfTn6Le8P4/BjdNmFo6lgtLCd2nqPBY/C6htZT3eBqBqUipopaOVtVRyOimZq0t09EQybTyvUPTIalccSOkXujWb4b4tjxZwo6vLDXDkNGy+Xj4LRhdaafR8XnwTwT2TVMNBBBMwASggggAIWRht0q3IJWNIZemidU9IEyRqspMtIINuU8yNJYFIY3RZssDGWTzQEi1kYKlodjw2S2WzC6baUoO1WTRSNALFgttZNu1USjrm5RHK4C2xKluljy3ztt5rFpjQzNbI6+1licTsZn22utLieJMbGY4jmJ3Ky9V3iSVvhg1yyZMrJBYlEClzN1TYXdEyY7GU8Ew1PNPNWmQw0LI0ECCsgjQSGWYCcaEGMunBGixUJskkJ7JoklqaYUVeLQ9pEdOS5fxLQls+e2l116oi7SMhYviHCxIHHKVjl5RpjMVRRkW3VvFcAKFFGYJCx3Iqe0AtuFwudOjp2eRYlA3KeilZfcKtnD27KMJpGu3Kd2T0bGgqQ0jVaKjxHKBqufUNU+4uSr6lqjbcrOfBUeTXS4kXM+JZ7FKjOTqkGsOXUqvqZzIbDVYW2zZRSG6WIyVF1sMMiysGioMJpCXAkLV0sWRgXpaaFI5c8vA6UzKnnJmVdjOZESTdXvDeIMY000htrdpP5Kkc25So2EG4XNmgpqmawdHQI9tEqapjpY3SSEANF/NY6HFK2FuVs7rfNRsSxV0VPLU1czjHCwyOJOwAuuSOmafZp+To597W8cdi+MR4c13dh+1lt+Nw0Ho381mgxuHUWYOBJF0zSzyYpiU9fVOs+WR0hueZN9PLZReJcSa2Msa8XtpqutLwfc6DTrDhSM3jGIPqJ3NzaBVdrlB7i55J1SmDXXZb9CnJyYbG62V7gWEircC4WB/n1VZTw9o4Zdwtdw7C+KwIte2nRROVI3xY/JZxUkdJF0t1UKXEmQvJ07qm4rKYojtY6dLLG10ziSRfTxWMY7jtjHizX0uNU0tmuIDha91q+H+IJsOlDmEPid8TCdHf6rijp3tdmDiCrfB+JpqV4ZI+7dN9U3ia5ic+fFDLFwmuD0vSVUNfTtngddruXMHoUtwXN+EOLGwyNLX5oXWD2X5dR4rpQcyaNskbg5jxmaRzC0xzvhnwvqXp8tLPj8X0NFJKWRYpB0Wx5gESCCAAoON41R8P4dLiFdJkhj0sN3OOzR4lTXvbGxz3uDGNBc5ztAANyVw3j7iWXirFWRxue2hidlgj2v1eR1P0Fkmzv9O0L1WSvC7IOM4pX8Y4m/EKwlsbe7FE34Y29B+p5rO4pU9kezYSADqLWW0qKZlBhDWAXIHJc4xKftJnHNck7rOEtzPvHCOnxJRVDbpi525TkbS8X1UeBheQrNmSFlhvbcrRIywpz+TI8jA0E3BS8MjMlSwXtrumZpDI6w28FY4T2cLsz9dtEpfwawSc+DqODuENKwXuQLq37UVERBF7josXRYw0ssZG36dNFdUmJsc5pzjquBxaZ0NJjlbhrzIJYiWyNNwb2IWw4W4n/aTW0NcezrmiwLtO1H/wBvzWbfj2H08IdVzxsA3LtPzVBiXFfD5lzQ1tpGG7XRg3B8wtccpI8z1DRQ1UNsuH4Z2YlBZPgzjij4hjbSPqopKxo0INu1HW34uoWsXUnZ8LqME8E3Ca5DQCLdGEzEW0aJSSEZUSLQ1LumstynnC5RBoXPKXJokBjNQpIFgkNbpdOHQJrkTCKTdBxTZdqnQDzXJea6jhyVnUOI7Hi5NPkNt0h0iae9NQBsRKbqFOLgqS9yYfqtoxolsr5WXvoo5bYqdK2xKiyCxVPgXYTSnG7JobpxqpMlocRpIRpiAggggC/ijupLICeSXRw5rK4go7jYLlllo1USmNOUy+Ky0b6EEbBVtVS5DsnHIJxKhzLclV4lQiZp0V5JHZR5GAgghb9ojpnNsXwctcXNFiqtj3RHK8WK6RXYc2QHTdZnEcDuSQ1cmXA3yjpx5fsou7INk26kBN1Jkw2aE6XSOzmbu1cjjKJt8WCCEMKnRyBoUNjJTs1SoaOaTcGyW2THwhb5y7QbqTRUbpXhzgpFHhJuCWq/osPDLGy6cOnd2zLJmSXAMOo8gGitQLAAJMbAwWASwvRjGkcUnbEnZMP1UoRukIa0Ek6aK0peFaiZgfK5sQPI7rOc0ikvszhbqnGNWhqeEpY2l0UjZCOWxVM6nfTyFkjSCOqzUky0NgWWE9rXEkODYEyjLry1jvgB1LG7+hNvkt85uhXnj2zVU03G9RDIXZIIYmRg7AFubT1JWijZ3enY1POr8cmal4jxCU2jm7BnSMW+u6kUU7qgg1B7cnnJ3lRNNiptPMWHa6uj63DO+zRfs+gqG/1RjcNbsd+ijyYJkN4ZA9t7G4sR6KJHXkC2Y/NSWYhcEZh4qaZ01Fk7DabK8hwuATew2A5nmNOq1dBT2a1zXBzfzCxDq7Z7XFrwbhwNiPJWOG8TPpXhk5ztP327+o5+e/ms5wb5NYtGpxaIyUjrakbLDTklxYetitzDXQV1OHMc0h+gLTcO8j18N1kceonU9S54BsT00UY+OGdMHxRQ1bTHca2UPtbHdWs8Bniu3X0WfrGvgcb3C6ErPP1s3i+Xg0mCcQS4fM3vnLzXd/Z1xKzEqf3F8gdpniPXqP1Xl2OtIOq13BnFk2B4hFMySzQ4OGvwlKWNp2eflyY9biePz4PUrwmykYdiMGL4dT19K8PinYHC3I8x6FMnFsO7f3f9oUfbbdn27c1/K6pHxksUlJxrofQCMj0TNVUxUVPLUzuDYoWGR56NAuUEJNujGe0riP3SGPBYHfa1Lc89jtHyb/eP0C5gwtkxXvjux6k2uPn803V47NjuP1OIz3OZxkd+63k3yAsFR4pjRYXRwHvO+I/opas+99PwQ0uFX/f+pbcT8StmjNPCbNGh1usVLIZZLdUbu2mJuDr1S4qfszmJuVUYKKJz5555UlSJlMGxR5nC6OWodLoNBdMEnmboZum6Zv7lLah2MWPmn2zlhsCbqKC487JYcAEqLhJ+CfDVSAAB/wAipDsRnaz7KQt5X5/zy0VUJLJXa30RtR1RkvIVVLJM8uke57uZcblMNNinX6pkmylmE3zZMoquWjqI6inldFLG4Oa9psQV6S4J4iPFHDVLiL7dubxTgf8AEboT66H1XmNjl332JQSM4LdK/wCGWslczyAaPzBTXJ4fr0IPAp+Uzeox1QLeiLUbqmj5Kxd9Ed03fkjDtFnPouIZRtCbz3S2PsuV9mq6Hxo2yJzkgPSXOWsUSwPcm8yS510klXtFY4HI86ZzIFyNoWLLk253VEXEpJKpRFYRN0hyUSklUIZkbdQ5W6qwc26jSxknZQ2NESyWxL7I9EYZbkiLG0C2iCVlSTursiga9EELlBAUbjDYwbK4YBZU2HShrrFXDHXGhXnyTs38DtlBr2DLdTC6yg1soIIumhFRO0BQ3qXO7VRHldkDKQ0RdR5aSOXlZSUS0ozKmbCGu+6FEfgjb/CtChbRJ40ylNozzMFAPwhTIcJa37qtcqCFjSHvZHjpGRjZPCw0AsjsiOhVIjsMJbd02E41UBoeF6Fk0r5ni/Z7ea0b22Wd4WqGsmkhcbZxp5haVwuuSaFJ8jBaqDiWkaA2cAAnQrRFvNZ3ieqaSyBpFxqfBZLsuDM88XC4x7ceFZe2p+IYGOcwtFPU2+6R8DvI7eg6rtTRcJiuw+nr6WWlqoWzQTNLJI3DRzTyXVE6tPqPZyKZ4+Iy7pQfbmt97QPZXX8MukraFslZhmYnO0XfAOQeP823kueuFloj6bHnjNbsbsd7a3NF70RzKjlxCSXKqG9TJEk1ruRROrJDzKYDglA3KZD1E35JtBjNbh8naQSEX+Jp1a4dCOa19FxBRY7A2Gok93qLWyvPdJ8HfxWWwrAsQxl1qWnc5l7GR2jB6rU0/AEVJH2tbUue+18sfdb89SfkFhkcf7noaOWfvwSMMom09d2FQAWuF2kjQqNxLgMcsjhTx53H8IRVOIsw9vYQx/Zs2BJNuu5/7qNHxc+B4DrEXBIAGqlKV7kejlywktsyj/8A0+xqRxe2FsTOZkeNPkmn8M4hQtMmeN5aL5W3v9Quk4dxzhc8fZzOyXH3gLJVfiHDErc800JuLgN+I/JP38l00ebH07TJ7otp/wBTGUPEeNUOGmiZPW08DyWSRhzmsdfa9v51VaYpXHNBFkeNbsvr/FbNghxuJ9O2HsqSxkDDpdrbWJtzv8kzg0ME2GRVQALyMjrn7wJuqWTjo0/SJOnzfkd4Y47x+CidSUuJTNki2hfZwt+7e9vJP4j7QMexXD56GqrHOinblka1ga7ra9vBU+L0Ap6GXF6R4ZPSTMebaHK4/wAVYw4thM0AqXOY17wC9ltidx480r+iFpcDlTirRl6iQ4dSSB7jmk1ttmHJUzJHvJfvcrW4lDh+Lz047TvGItaAb2OY2FvVZmpgNLMYxyOl1onYs0ZXd8IJr7jUapL3W0CIytaNSCegSopY73c0n0TZG9PgOKKSY2DSU97qWi19VYUlXRu0cQzpfSys2YdFVRZ4nsfcX7rgfRZuVdnfgwwa5dmZfG9vJN5ld11A6F+Ug6AG6gGlzOsAmvs0yadr8SHm8UebRSH0bmi5bZRnNsUzmlGUOw86S51zZFqjYwvc1rWlzibAAXJPRIzc+OR+hpKjEKyGjpYzLUTvbHGwfecTYL1Tw5gkfDmA0OExEEU0QY5w+8/dx9SSsV7J/Zm7h9jccxiK2JSN+xhd/wCmaRqT++R8h4rpZbZaRjSPkvV9cs0ljh0hkhJITrgm3aIaPITEEoidECUk6grKXRpFiS5GHpsgoAlY7Ua2SGvuic66Qw+KNy1SIbEuKSSg4pN0wFXQRAo0AEgjRFABHyRWulWRgKXIaQgNvoi7AvdYBSGMur3hzCm1lUM4u1uqwnOuEWqStldQcLVdaAQwtaeZT1XwZV07C5tn+S6HHEyJoawWARuAIsVXtSSu+Tmept8Lg43PTPgcWPaWkKO4WW94ywhnZe9RgAjdYR4sVUMl8M24atDfJBGUFTY6NTE8sNwrGCvIFioU1K+LdpCjl5aVm4qQ06Ll9dcaKFNU35qIZj1TbpL80446E5CpJLpgnVE51+aTe62SozbsNBFdGFoiQckaJGgAIeiCCQBJBS0RCACCUCisjsnYyRBM6Jwc0kEbEcloKXiZzGBtQzOR94GxWYBTNZiVPh7A6okDb7N3c7yCynHyNJPhmtq+JMzCII8pPM6rPzPfUSl7yXE63WQxHjxsB7Nhgpr7GY5nn+6FVS8WVdQ64nxB3/xxdmPQkhYKLuzZJJcHRGM5pTj4LnI4oqgSc2Ix/wBpmcD/AAkqxouKJZtGysqbbgEtePQ/wWibRG2zYubflosHxR7GuHeITJPTRvwqrfqZKYDs3HqYzp8rK6jxVtZpDPKx+2RziD6dUxO+tN7VdQ3rZxT92uzbEpwdwZxzG/YbxZhpc6jip8UiGzqeTK8j+w6x+RKxmI8MY1hLi2vwivpSN+1p3NHztZehp5MU1DK6ot4PKq6vEMZpxb9oVIHTtT/FUsyO/Hqcre1qzz/T0c9VOynhifJK82axouSVvuHvZ/BAxtVi32j9xE09wef4vy81uAZZGieqk7V1rhzhr/2/NZ/FcQe2Us2ynZZzzOXET6nRaBJKeRc/Rbw1VNCBFA2NmTRoAAA8rbeiU8sqG2tqdd1j466QTB2b06Kyp8XGaz3W03J1KycH2epwN4zw4KgFzAbjYA7rF4pw/VU2Z2U2HO638uPRNbZzs4/eHgs3jOOwzRlobdx8FrjlKznz4cc4/I57V9vC4gk/NWXDtHJUTNkkBcL8+iOohNfP8NhfYLW4Hhbaamzuab9LLsnkSjR4Gl0Ev1DyN/FdFng4a0V13NAZELfW9lj/ANtOgifDC8hpkc4a7D+QpXFGIVOHU0zYH2E9o3m3LUrJFoZ2cbi4yvAeddGg7DzU48Vrca671L2sqxRXP/0uZ8YmlimhMptM2zhfQi90xFWtEOlydbI2wM90EmQHszr4hSqOhiq2GOCbsi8W11H+idKid2Zz3X4IdNWPfUZg5zCPhc02ITlWyZo7R7zI08zv6pBonYfUmOcgG9g4atd5FWjcjSzUFrheztvEIdD06eSDUnyU7JQNgn21A8FIr8DdEw1NPcxXs5h3jP8ADxUAxOaNQUuCWskHyiSZ2nTRLjncw5mOLT1abFQ2sNxoVIZEQk0VCc2+CzixioADZS2Zv7+/zVph1RQVDrOJjfyDtb+qz0YyjUE+BTrHFjri6hxR6mn1UlxI0GJ07I25Wa/VU4oHvd8J9Va4RPFUOEUjsr9wSLt9Quk8MnhikLH12Ffbkj7Z57SMnrl5et1nu28HTqc0Y496i3/Q5zgfAWM8RyhmH0T3N+9K/uxs8S4/ouy8D+yvDOEpGV05bXYkBpM5vchP7g6/vHXyWnpcTp54GmldEYgO72YGUfJP+8yEXaRpuE45kj4j1D1DNnbgltX0TGA3Sy24UAVUltSPRKFW4jW5HUKvfR43tMkPamXdEXvIfsfRHnadyPkh5UHtsSyJ0sgYwEucbABa7CuDmNiElXq8/d6Kgw2tGH1LahsTJC3k5a6g4soKohs96d5/F8PzSW2bqTIyb4r4hVHDNG5lhG35LJ41gLqAl7Acn5Lo4yytDmFrmnYg3BVRxJTh+HSutqG3U5cGxb4E4s7b2yOcN0RuRDconFWjcQ46ogiJQCBiwjCSEoIACACOyMBS2NIIBKAQ3SmhZtlIcjatRwpI1tQ5p3IWZYp1BVupZmvabELmk6aZo47ouJ0PdEQq+ixunnYM7g11k7UYvS07C7OHHoF2e9ja3Web7U06oq+LpWx4a5h3cuaP1K03EmMGvkIB7qzThqubHK25HdGG2KTG7IJYagtbKo67XYVHLGXRjXosfi1GICXAWF9QugjdZHisNjc8DmtMsFFqUTjwZG/izLl3ikklAnxSStTUMlBFdFfqmkIWEYSbgC/JR317GA67IsCWgSAq92IMYzOSFEqMaZE0ku1RYrLvM3a4Q0PNZkcQNDmxg3kdrborijqu0aL7lKwTJ6KyMao7JgJsgAlWWa4u4obg0Pu9MDJVSHKGs+K/QfqeSTdFJXwh7iHiinweJzWyNEl8ua2ax6Afed4LGTS4li5dPPJJSQE6tzfaP/tO5eQ1UaCFzJRW1zhLVv0YxtyGfutH5nc+HN2pnYxzffnuLnDuU0Wrj4G36aLCU2zeMaGY209LmFLCXv59m21/MnU+pUuGKvPebSxt5XO6jGqrZW/ZZKOHlkAJPqdPldNtou3cRI6onO93Svdf5WSGy3bBWbdnA63Q7/MJMrYjYVdK9hGudovb+fRQo6QQFrh7zEbakSSN/O4VhFUVAb3ZTM0akSgO+rf1CYhbHPYxpDveYuV/ib6/9/RWlJWtfH3nufH+I/Ezz8PFVcRjmOaEmGV33DbK/wAuR/NE6RzXOkeewmZfv6BrtNb/AM380dgrvgmYjUCkjL+0JG++ioTO6ukEzyA2/daTcefl/PRRazEHYhMP+EwmzRtfn6JyKYWvY9b81lLjo+y9L0HtR9zIvk/+CXO/PAbX101WNxyMhwPhrqtfFYutz2tuqnGcPEsZDmW6DoiDo9i6MY2YC9iRy3TRqLG99UdXDJA8jKdOdtwor3HS9wupJMNwc1Q525uoEjXSO6lSnattqhEA06681VESW7gk4RhYfIC+4ttZaqFrGMG2UKjpKns2hjW2b0vurP3jtIcjLgkb8h1WU22wUVFGb4qa2qkhjJB7STkOQWYqIAKvOLLccXYLUYbiGFSVALfeYiQw/c00afG1r+ayU8feBst4S44PB1EIZpOa+/8AoepLBuV3wnQ+SZiz0c7mAnQ28wpNHFnsE7iFNlLJcpFxY3QdShaUl2iTLRQ45SgPflmaO64fzqq+XA8ZwmNk0kT307tWu3afXqrDB5MkgaBod/NbXh7HI8IqstSwVGGTENqIi3Nl/fA6j6j0UvI48EarSb172PiS/wCTE4RjIjf2b7tLhlLHjcdPJO4hQQke8Utmxu+KMnVh/guq497JsHx6EVWFyNgdI3OwsOaN4IuCLclzXG+E8f4Wc5tRTOmpW3Ae3vADz5KIzjJ8GOn9TjJe3mRRmMA+SdY0Bp3sUhkrZbWOvNp0KWL310VndDb3EDo8pv1Qaw/ialAC1iLHohlF9rJCmhUUjoXh7TYg81veG8T95gDXEHkb7+YWBsSLXvzur3h2odDLksbE6jqs8itHRppt8M6fRNdT2mpZHROO+U2B8wryj4lMOVtcLX/3rG3HqNwszh1SezGpObmVYkdpGcwDieS5bI1WixZvzX9zXwzx1MXbxSslY74XsdcfROta7LfMPFc4Jnw6czUc8lNITqW7HwI2KusO4474jxWC1v8AfQjbzb/BUfPan0XLj5x8o2Fi0XLib9AhHKxxtmsR0SKCrpMQhMtLUMnj5ljr28+Y9VI91Y4l12l22vRM8aUHF01QM5cG5bEFOAk27w/JE2ItFsrdEstzNN9EEFnhWM1WFOHZvJjv3o3atP8ABWfEHEsVThVqf45O64H7qzDXAAXv5I7Z7jMLO3uqU3W3wZvEm93khZtLpLinp6d0Ou7TsUwSuhdBQklKCSAlgaIAJzwwaqM+uY02zJVWSGEhZHE6ySFzrHUclPZMpUbGKsY7S4TjJw425rCUHEBkBBNnN3F1dU+KF+V4cFLCORM0rZWnQlOtII0VAa+7xrupVNibc+Rx1UM0UkXLTslZrKDFWsddt9VJZIHtvzWMkbJkhtU+PZxTc9bI8WLimnmyYcbqFBXZTYiV2YqORdPu1KSG3Wy4M2NtZdBSWM0QU2NI6/LKyCMyPIAAXPsfxIV1W7KbtG3imq/iOtxAZJH5Wfhaq3MTuu13J2zixw2f1AUSJzsrSVXzV/ZtJvzsqLJ75GsGqg1FeI3hpO6h4jiIbG0A2cdVm5sSknxDVxytGqVkuRr5MQApXa6rNVOJF9SyAE6m5UapxJ7aWSUk25BZyHFzHWmWTcjRFESkayqqnyTNjDtGjVVtZVFwdISbMVfFjAdI8vPK6rMdxcsoSyJ1r7nwTomUuC4wir7WZ0rjmc46LeYXIGxgk3cVxrDMbEGUZrOJ2XSOHsQNQxtrklJhjkbeKTME8FX077AXNlMErWxlzjZrRck9EWbFbxLj0OAYa+d7wJCLM5nzt16eK51EKiSY1ta0vrJ9GRg3MbT90ePMn9Bq/jeKHH8ZkqXn+h0ji2Jp2c8c/IfndRaqpdTNEbL+9yjvEbxMPLwcbelugWE5WdMI0gVFW6GQshc19Se66Uatj55Wjmep9Sk01I2OM1NS5kcZ+KSQ3Lv/ALH0sOnNLihgw6Bks0fayyj7OEbv5632bzJO+58A2nkq3++VszQwDuuA7rfCNvM+JB8BzUopi/2gxhBgpoxm2nqvif8A2W6k/VKNTWzDWorjytCxsbfS5CYfVR0l3xuipWHeWY3kk+ev5+SDaxshBvX1H9mLKP8Amt+SaJY6RXR3MVRiTTb7xa8fLMpMFXM5w7VkVS8fhaYZh6Hf0KRmY8hzqeubb7zmB35FSI/tIyGmOVu5BGtvEHVMQ99lWNcY3Z3/AH2OGWQeBH3vXVZbiHH3OJoYpA7KQHu526df1CkcS4qzC6ZghP8AS5QRG1xv2Y5uvvYdNRdYqEufJ2hc4kXJJ1Pmqo+h9G0O5+/NceC9gqzkDeWmg6KwhqA5u+o5dVnY5SCdANrm/RWtNKbAZrAb66rKSPp0y/pJAXXPp4qU+FszTuetwqqkm3Au3z5q3pX3A13GnyWY2VNbgkUzXBzDY7W5KhquFjm+z0AW6ytdcggHn1TZp2m5AuqU2ibOdv4amBAym+2iJnD0trub9NV0F1ICCQ7xt1TRoo7aAXVe6xmLjwJzOubryWv4L4X94qBW1LM0MDhkuNJHj9Bv56J3DMGfi1e2GMObE0B0slrZR08Sf9Vv6akjpI4ooY2tgjblawbAfzzQ5Nnj+qa/2o+1DtmH9qmDDEuFpK9kdp6CRtQOuUGzvobriM8dpXA7XuPJepaqhirqaamkbninY6J4I+6QR+q82V+GS4fVyUsrSJIHuhdpzabfUWW+F8Ued6XLepQGsJizSm42VrV0Qnp3MAubZgOii0EOR4Pja/ir2JvaPF7G4+aqUqPoMOOuGZOlzRShwGoKvY52yRGzbEizrKHW0RpagPtdj7pcQy5cp03CHzya7aNv7OOLHYRiDcErpf6DO77B7jbsXnl/ZcfkdeZXWpaVszcjow9rvia9v0svO9RC50bZm/G3UW3XbfZxxIeJMAjM7y6upLRTE7vFu6/xuBY+IKxyR8o+e9X0ij+9D+5RcUeyHCMYa6aijNDUnW7B3CfELkvEXCOO8LSEVdOZoOUrASCPPkvUb4nEnuXudSoFZh0FdE6GaNsjSLFpF7qY5GjycOsyY+meUYqyKS4vlPRyeuSdtDz5Lq/F/sYpaoyVGGEU8h7wZ90lcnxLh7FeH5zHUQyMA0vyK6IyjLo9fD6kpcSHGDp6q3w0ZXNcXW15LOw4g3MBM237w/gr/DqmJ7Whsgcw8xy81M1wezpckJO0zbYRPeMAOdpy2stBTTE94DQrKYU7KRqHX+9/r0WkpnDa979ea45HfJE2ZrZBcXPXw8FU1lGQSGm4GxtqrVrrDLGeVrFJmjaWi4Dh05hSmQZdz6mjlE1NPJDI0aPjcWu+Y3Wgwf2l11IRHiUDaxo/3jbMfb8iVDq6cO5HMRoqaopC12guDy/Vap2c+fSYsyqcbOuYTxdg2MACCsEcpsOym7jifXQ+iuiS4BpNrbXC4I2MMIvfTpyWhwPiXFMGAbDUl8Wlopu+305j0Q0eDqvQ0luxS/szrrY2ut3SORSxE0tsbZuR6qu4cxifGaV009BJS2AyuJ0f1sCAVavALblv+iD57JBwk4sSYo3tyOOhFiFVVNO6CTKdQdj1VtkJIJb5+KKelZURFp7pHw35FXCZm0UnNGXhoQkaY3FrhZw0IUSpmDWkE2WzZIKipa0G9iFjOJqmEAvY8XHJTcVrpIWOc12ZvS655xJis07SI3HMmkYZJhx4mIqvM11gTYhaCHFLNDmuNlziCpkDj2lxcq7w7EnAjUuaNwpOeMmjpENeKmkD2nvt1Tb654cx7DosrFi4pRdjrNOtlcYdVsqLEkEE3CW2kbqVl3HjD45WuvodCtRh9cHNDidHBYeVgEr2A8rhWdBWO7DJfvBZyjZtCbXZr3VLS6yBN/JZv9oPaWOOyuaapbIwHqs6o3jOyVZLDU22QHZPAJNlpAAQSrILOxhXCbmnEYAvuquXFGxzZC5QqrGGOcXX0aF6N2cbZdS1Q7J+uwWYxDEWCRjQ/mlV2K9hQOeTZztgsJX4jLJVNbc7hNKzOcqNRiWKAy3DrhrVTiqc0SSH4nnZJ93fM5hO3NRairiY94JsGJ0Z9k6qrRJRBt7Aa2WVmrM+IjUBmwUh+Ixvhe4ut4XWUq6501Q9zL22BCfgibNLLiAhzyPd3bKlrcRfWRBjLkX1Kri6aoysc9+XotLg2AvnY3KbeYS5YrvgpsOhldOHN1sea6bw7WzUsLe+wBUkeDSUzjnpwRzc0KdQYf7w/K2R7fBFcFRTTN7h+L9qQ0WJPO6HGONSUeFso6d39Kqzkb4Dr+qYwHBBSgPJOguSVQ4hUnEsYqqoEvbD/R4Gg7nnb6BZzfB14ot8shjsqCEOaM8dOAyNv/EkO38T6JFIxkET6+pBmc92jecrzs0eG3pbxRmMVlUIGkOiguy52c/77vK+nkCkuLK2V1Q8u9yphlb1fc6+rjf0v1WB1DkRLr1tV9vPUGzGjTtPAdGD679Aky1JdnqHyxZY7tfVP/q4/wB1g+8fp5lR6qoLy+Wa/eIY5se5J2iZ6bnl80pkLrtmqGxdpEcrWWvFSj8LR95/n/omhUNxB+ZstNEyESbVdaC6WX+wwa2/mymR0lQ7+trcRk5EAtiHyGqJhJEjgZP35HOAd/ecdB5a/wBkJbWMkHcZJOPxBj5AfVxaPkExD0dI6J12TYjEevbFw+ThZOVFSaSnfNVyNmhju4yEdnI0fkfRIZThhzdjNH+8I/8A6uP5Kg4mxJ88rcPjlDo47PlJ1ufutOgPjqnE6tFpXqMyh48lHWVEuI1M1ZMDd2wd91vIfzzUZrdAQAPFPgh19CSP59U27uO10I21VH3cYRhFRj0hbBc2Bv5KZSvLNSbkaHzUalifMT2bHPsNS1tx/BTZYZKOE5ocxF7gOF772+llL5OfJqcWP85JFnSnutJO/P0VvTyd1pIG+ngueT8WVlK6IRRQtY4WEli4i2+/O2qvuFZKvHcTjo8Qr6iGKW8eenIblduDtqCLfNJ4n2cmT1nTx6dmyidc3u3U+OydbcnfToOabrvZViJJ934lr2t5Z39FT1Hsx4jZcxY7USEH8Z1UbP5M16xhfRdPLR8PVIigkr6htJSnNK/UnUho5kqrwXgDHffG+/1U8zDoc8hIXScMwamwqItghZG+Qgve0fEltM83rMFH4LkThuFQYbSNggHdb3nuO73Hc/zsp0cXe626pz3e51ub6aaXTscJY8uA1P5KqPl8uVzk5SfI0+C500JGy4z7VcC9y4kNYGWZVxtkLh+Md13+U+q7g2KxDraX2HJY/wBq2CsrOHvfGtBfSva/b7p7p/Np9FceGdfpmf29RG+nwcThisNGm3PXZWVO2wa4kW6/qmoYSBYaHmNlLiiGQ8iP5+ScmfcpCK6ibUU1sux36KiYx0Tyxw2WtYLtsRY7WVTiVCWSGUAdCB0RCXgbVjdMBPGYzudrFXfAeMnhjiOKeQ5aSciCfX7rjv8A3TY/NU9FGQ8EbX1T9ZSEsLm6XB1Q34MMuJZIOEvJ6LIN72Bt8iidAbgtOUcwFQez3GTjfDNNK8kzwD3eYOOt2gWJ8S2y1L2Em9hysSVntPgc2N4puD8ESSFsg6+ipsZ4XosWieyeBjr6XstE5twLDVu4R9mNAWp0ZqTXR584v9j8kBfUYcbtvfKuZ1WH1uEVGWRskT2HexC9jz0LJb52gj9Fj+KvZ3Q41ET2bQ8jRwC0jka4Z24NW4vk4PgfGLqd4jrgSCR9o0fmP1H1XSMNrKesjZJE4SMIuHDUEdVhOLfZriGBPdJCx0kQ10GyoMGx2v4fqLRkmO93wuJAPj4HxSnjU1cT6XR+o2qlyjtYa5zyb6cijceliNrk63VPgHElJjkDX0z+/YB8btCw9P5/0VrKRls090rkaa4Z7CakrREqjUOLYaWknq5HGwbENW/PYfxUqh4J4hxMB0lDBSM/9+a5+QCn8N1PumO0j3n7KV/Yv8naA/Oy6h2ZZ3Q1bY42j5/1b1DNpsijDpmFw32YUkeSSvq3zOGpZE3K2/mbn8lpMO4ewrDD/RKKGM698tzOv5nVW2gN7WujEQBObUFabT5zLrc2X85DbGOIva/rsltYCQTc3PyS2ste2t04GOtciylxOaxkNBNmjUXOqLsw9p69E+R3ulknJ3zruhICoxakswTsB00csxiIOQ3BW+c27C0gOBFrHmFl8ToOwldGRpu3yWseiJHNcX1zAOcFlanDX1LjZ4GvRdQxGhbYkxXWeq4mR7Q29FadGE8dmDqOHwxp75c7wChRU9RSy37M2tzW5dKATkpy53iFXV0DnNc57GtJTqzPYkZplSZJDGTbzVxhWIGExtvoNLqrmw8tk7Rpu7ooz5JYH3c0tF0PolOjcPxXtKhrgRcDVaDh2WCqxSljncGQyyNa93QErmlDiXbSvaTrZdHwfBhU8IDGoZQ6SGbsnsG7dNCufNJQidGF7mdJx3g3C20lUaKUtkgNw0m4sVRQ4TVU2CMxLMHRBxa4c262VBFxXUukie57u+OzfruukYAwYjwVJE8C8kUnz1svNeTJiaUvJ2UmrRkYKsdpbNoVa08we219QsJDiJFyCbjQ+YWhwqvz5X30IXZKPAoT5o0TBndYoKPDVtbMNd0Fi7Nk0cyxjHWtmfKHWBNgosNbLWRC1wCdVisRxR1XVWDrMZsrvCMVYGMb2oFhzXqpHj+5bLbFa54yMcSQNbFUdRVNid2hN33upWJVnvBBzAgmxPgoE01KI7FrS6+pSlLailHcy9ixmP3UOzDMQsjiNe41sgY8Ft9VFq6h/bmOneSOQumYcHr3HtHRlwOpIN1a5Qnx2IlllqD2cdwHG1/BWMOBxOhBL3h4F1H9zdFIxwBa8HY7LYYRhbK2ACWItcRu0oohcmaoMODpg14JsVu8Jw+GOJpZIYzbY7JiHg2aCTOwlzTrvqrWHDpYGBrjIPCyVlRjQ/7tO8d2RjlNwuhkY8F0fqk4bQ55BdzlsKDDo2sF73U3Zso+Soxqt/Y+AVVU5uoZZo6krBxvdh+G9pvK1ul+cr9j6an5LVe0Sdkk1DhTHCxd2snk3UfWyy1T9tUwQ2u1o7V3mdAP8I+qxn2deNcDbW+7UDKeMuzzCxtvl5+pv83JVS4R5KaNzWshBLnW7rXAd9/k0WA9BzQgLnzy1Nx3DkjvsDqAfnc+gTFMPenDul0Wji0nV4uezZ/eN3nwsoNRUERLmynNC0NvG13xQxn739t3X/RSWDPlDWdwCzIxyb5jYHrudhzKIkyvyuc2Ql13u5ONtSf3QPpYcwjlexo73aPbI4hsbdJKh3PwA6nYDQc0ADvzPHu7GSmM/wBY6wii8ByHpc+KS6ppJJMs2LSTyDdtNGXW9dfzTJYa4tE+SZjRdsMekEY+Yz/2iQPNTYnObHkikLW20bE0htv+UfK/mmQyPX19HQUklQyasfI0WjikjIzu5DX+bLORUNZUtMjWOmkec0koHdudyTsFqaiigrHRuqO1d2d3MDybX62uRdToXupQxoGVmwLNvkND9Cn4PR0evWlg9iuTM9R8IOLWyVM7ez5iA3I9Ttz1sVaQcO4bQEFtP22/fk1v105G1vzGl1aMiygPhsx7tQwHuyeV/hd4JokODnM2cQclrOvfUAcnDp6c0WZ5vUc+Z/KRBqA2OMRtAcz7gAtmbrdtv06+az1c4MPZvcCwixcfvNIGU/zzHitHO3thlz27Q6OA0B3BHn/DoVmcQGZj2ZbOAJFhsPvt9DZw8CEI5W2+zLT0hdVy0chDXPcXMPJrwf1/VafhhnZdhISQ5v2ZHQjb/MPkqKaF84bIf66J24PQmx9R+a0VEGmSzDZtUwSMPR43+oBWrZnZ3HBaxmJYZFNe5y2cBrqFL7EBxtoOY6rI+zvEO0z0ryGh7c7Rfbw9Ddbl1PcixAPUrPaRuoiNgyC41CV2QLid9duhUpsYLbAeCIsDBoDqbk9UbQ3DfZaC+pB2HJKa0j4tzqPJOgH4raHbxRtbY30N9k9omxrIGuOu42UXGMNGKYbVUEgu2eJ8RPiRp9bKwygusPiPXmje3K0W3OyKHGW1po82xwObdpNiPiFtjz+t1Kii1FgdrgeSueKcNFBxViUABawzGVmm4eA8fXN8lAjhyn4iAN7LKT5P0bTZFkxxn9oEbDa+tgUiog7RpNhf81IbHptvyJ0+idMdmnTc6XN9VFmxTU9PlkuNG7+Cly092iwy+OykNhLXEixJ112Ukx3jFtbcim5cgXvsprfcsXqsMc4Njqo+0j8Ht1PzBK6uByJ1Oy4dhNR+ycUpMQY0gQSted/hvZ30JXdA1riLWIIuDyI5LWLs+O9ewbMyyLyIyAWtoD4o8uXqPCyXldsbDoUotBHO46Ktp4NjRAI2tcIjEA25BP5lPMB18UZu6wIHgnQWVFfg0FaxzZGNIIsdN/Nco449kLKlslThzBHI0XygLtoZzuTdIkhElw4Ntbmja10bY88oO0eNpabEuGcQzZXwTxm1+Th0PUeC6PwrxRBjtOGPsyqjHfYTa3iOo/krqfFvs6oOI6d7XxtZJY2dbVcI4i4IxfgjEPeGB4Yw3ZK0KZpTXPZ9H6d6mr2yZ0V9mWczSxuNNjyXXqOb32igqWkHtYmyaeI1XBOHOJIsapSw5W1LRZ8ZN/XyXauB5zUcNUhN7xh0R1vs4rPFabTK/wAQRU8UMq+y2Y3TvBLbHZ1raEJwts34fVG297g7cl0UfJ2JDLfDbRKNm6E7o9drWCBYNtdrooLEttnO3TRG6K7s3hsjy3IIAuSlgAXulQWIDb7gEKr4gpM8DagN7zNHeSuMpJt0SJY2TRvjds4EFAWYOqpzIw7LO19E9pOq108DoJnwv3aSFXVVD2wKGDVmIqIJibNan8G4VixScy10sjImmwYzd3qrufDOyuSU1T4hFh7u80kA3sFlmc3BqHY8aipfLoYxzhbBKGG9LTzA21c5+ay5ji0FpnNa1zrHkun4zxmKinfTx0JdcWuQsK6knkmMroy0E3WejjkUf3CdUoNrYZr3CdpzsaWkLb+z91TWU1fhzKwxzSRZ2wONmzZdSB+8Nx6qlrKmKJ3Z5SXnooroKtrRNCeze03BabOB8F0ZsfuR2o5oS2SssZsRfTvMZf3muXUsJ4ybR+zvtGyBtQ2XsiOdiuCOmmhqCaiRzi7mVbR4u9lG6N0nc3AHVYZtMppX4NceerNbRzsmqpAD8eoCv8Lc6GNzTy1C5/w/iDpJ2udcctV0KkmjMbX33Gq1caReKVhz4y6JocHHuHVBU2Kyx0xl79w8aIKdiKeRnJQ9rQGNbmJ3Km8OiOoxpsdVGXRsYXtivYPI5KrgvS5g9w12JTgkqJHsNOC57TcFvJdU4txaRwwaTtm9x33YYZUyNjihDYyQG7A8vVYFtRVSg3tYpddW4hUZW10jyG7NOg803DUsjd+IdFjgwygqk7NM2ZSdx4LDB6VxqQ6Y90nmt1DDSspwYpG3t8JKx9PVNcwPa30KsqJzKp4tmYR02XQRFhV8cVRU91gDgeRWr4f+whHaRO8wU5gHB8mIPEz5GtbyNtSr6ponYNTuzNjlA0BAsud6iG7ZfJ0RwSS3tDceLwQkNcT5FaHDBBWsB7NYTtG1dQzPGA6+gW3wmSOlpwNitAiWrqWnp25gBdLZVsjbe9lmMYx8iQsYfkoceLukgfK5xysaSPQJN0UnbopMSrH4vxHXz3u1pFOw9Ov8+ChSVJEc9VGO9I7LF+Tf0PomqQvjwp1Rc9pKHSX/AHnmw/NLyNlfTU4+FveNvkPpm+SwfZ2R4QmUCCjZASQxw7x6Ntd3/ILebk5G98cIzNa2WV2oOga5w19Gts3/ABJMr2y1PeF2g3I8BZxHz7MfNKN5J2h2oYDfz3cfW4Hq5JjHxkgjdIbiMAXDfiOujR4k/Un8KixMdVuknmI7M2Y7Js+20bf3B9bEnTcVTTVVLKXPlZHcyOvsbd4/3R3fMuUoNBta0TWizGOGkbL7nx/XTkhAANL8odoB3mtYNhtfX8z9NlKY122drSeWpP8APoo5qBEXQwsc55s4hzrf3pCNvBo18lIio6t7LySzNbuAw9iz6an1KBDre0Y42ljI5Nylt/U2H0Uhu5YWWfb4S0An02P86JuKgeb2lmAG5bOXD5G4PqnmU8kbckoBaw3Dm3aB6fd8xp4JiYyR2LTcDIRq0nQ+SRUE5DUNcXNbbtLjcfj8xsfQqSHBxMTxbcA5QP5P5qI8uge4AC4Pwkbnp5EIEiHOcxsZLtfoTfa9zf5m/q5UmLteS2XKc5NiAN3t3+Yv8x0Vo8AOdAPhtmhJOzSdvQ6eRUKvjfI0hpIc4Ahx37RoBB9R9U0U+iidEyKpjILckwy+fMH+eisKDOKWRliXUknaN0+4d/p+ShyNE1O8RA3iIkZpsD3gPnmarmAsgqqapNjDUt7NxPiNP1+a0MzRcOVpw7E4ZnHuF4J/sv3t/eB+a68H5o2ub8XLXkuEUkr2hkNjmje6A3HXVv1aPmux8K4kMUwSmlLg54bldbqErJaLTJ0vqlOYbC2vUIEWaCPzSswO2x2VEiTE3LqSSB80pozW5fzujNm21NyhY6G+tt+iBWB7TewJ80r4yAevPRAN+8b8vVBwynMQPJMDmPtRpPd8do6sCwqaYsdp96N9/wDpf9FkxGQ7K5ug5WXSPafSCbBqWqAuaeqaD4NkBjP1LfkufRjOxkg1zC9uV1z5Fyfceh5d+mS+ghETYD6DmikFmE2AHLVOtF2i4IKRUAtbYXvfdZo9ZimsaWXboQEvKT4DmCNUIXfZtLjYEdE5lAYCSATrZSFjRia5pZe17g+q65whXHEuHKCZ9+0bH2T3eLdP4LlBNm/F3fDp1W+9mdSTR11GSfsZmvb5OH8QtcXdHieu49+n3fRsyA7mgRck8x9QgdRfpugBY3Oq6T4sAsGjQg9Ep0YBBtcgbIuWg5oAEg21ugA9LXOiItB2N/BG4cxpfkiA7oA0JQARBBJ5KFimEUeLUz6argZJG8W1U/La99UGk7HlzRVjUmuUcA4l9mFZwpj0NfhznmgkeGvc0X7IE/eHNq67wA2aDB56WojMc8FQ9j2k3sSAdOoN7gjcFaB8Mc7C17Q4EWII0KUyzAGt0AAFvBSo82dc9bOeL2ZdDliWiyB7ttEWYX/dJRkG2bfkqOMF9fJKNxYAeXgk3NhoAeaVuQL+SAB8LtT5JdhbNexSbXJ1QDi0nndABl19bWQaCUYuLnTVEOo009EAZ3iaMQVUc3KVtj5j/RVNxINDdXnG8Tn4C+ojF3QPa/TpsfzWJw3EjvJcKJOmCZctwl1e+wHd5lX9B7Kqasp+2nldGXbAC6p8NxmOB4vYtvcrqeD4nS4hRRyRSs+EAtvqFjCHuZak6QZpuME4nGeKOC5OHKrK4iSF+rH2WOxamjyEB4aV3rjaaCek7NuV5bz3XDuKKOmoqyJ4zDtQbtvoCpx5l7jxp3Q9reNTaMRPRRmou1znkHdWEMcbG/asFgFoMPooT8EIN+ZCkVtNFHGQGsuuvcZLH5MFidLFUtcI2AHldVMWFTMu+UjKNrLS1VO4zOzFoaOiqsQqW04LWFxBVJpmMlTsaZIyiaHXA5q1pOLmsgMTna8rrJ1L5ZhfNp0UN7nOGxDgsZt2NTa6OgYbfH7tlmyC/qgslhGMPo3fFlJ2PIoLlyKbdxZ0Y8mOvkjOzTsqn5Mrhbe4sVe8PRQtsDKGn94pytwunkre4deoVtSYBSVDQ0tkLrfdK9JySOSONt8D2JwU7qaxEbtOg1WRFGwVZjiYXEnRrdbLU4lhhoqUtbnawc3KtwiaOCV1y253cUKVrgcoc8llS4LKKcZo2t057qNTyNoawMdfLfcJ7Eceip4i1k4c47BuqpIcQfUzWyuN1NsbcUd29ln/AOdqm4fHqG97P0C6ziXszwrEKB8EhkzkfGDYgrgnsm4k/wBkcZZWVdhBIMrxzAXe6r2tcI09Can9rwOu24jabuJ6WXLjw4FOUsnfg2nmyuMVHo4fxDhA4UxielmfndEbNdtcclXycQvvlB1t8lA414ok4mxuorgSO1f3G9ByWcFVLSh8spzHktsf48ilLngv6nEgXOdI8Zjy6BLGJNkw+pZEe92RaLdSQ0fmsaKl8rzJIdztdaPCgx8cQaCO1mjafIXcfyVT6DC90ywrGBkFPA3bOB6NH8Umnt7zUSP2jbl1G3I/m5P1AElfEwHusZmPhmN/0UOB/aUlQ8kXnlt6E/wcsDvDo+92kzxra58z3j/1NHoltlMMck9gXjRoPN17NH+Ik+QTcbiyjzgfHd9vMl38AinYXyQ0zTv3neP3G/5ygY5SRtDdHFwcLk8y2+n+I3KlTTOzCnhAdMXWFhe79r+IbsBzckQODQZe60bjoANG+nP0SY6gYdQvrw0ieb7OmaRctG1/PX5kpDHJqluFO9xoWsnrBrLIRmEZP5u/LwCVHhEtUBLXSl5cNO3kH0vp8m28UzRwfs+MMa1r6yQZ3OfqIgedubidhz36WsabDpC4yyWY8nvPnHaPJ8RfK3y1800myG6BDgsUUmen7PO370EgDv8Alsp8RIOQl2cai4y36g8vUDzBQFO+MNL+ykadu4Gn0Lf4IpHBxBivm/4Tj8Xi09fBU4tEpiZyJIy5guQLBvM9R5jT/sVHncJoC/PaRjg0kf8AK7+fFGZ+4yfQNPxEc99T4jn4E+CaEjWSlrm9112OB2sSNfQ/qkUyvqi5rXF7bOZeTKOY2e0fn8lElEjjZ1w/+sbbqLn/AO3zCsKvM3Peznsu63W2jh6i3yVa15EQc1xe6B+UX5t0Lfyb80CsgwtEde9jcuU6N/su7zR6OBHqpUpccLexgJdTusPIbH5ZUzWAQyNe37hc1ptuAQ9v0uFNjAbNOwXLXt2d4f6FqqxUNGcvnkygntomzC3J4F/zb9V0r2Y4g15rKPUZHCRvi1wv+q5hC7sm0khsDA98LvL4h+S2Ps+rRRY/DE5x+2Y6K99y0kD6WTJZ1l1xpqkghgN27eKMkOsQd/oitcHW48eSogMgH15I2j7xH+qbDrgAgFOQuBu3qT6IELzX028Ef3fPZI1DtSjOhACYil40pnVPCeKMA+0ZCZW/2mEPH/SuUR5XgkAFud1umU6i3hYhduqoWVUEsLjdsrSwjlYiy4TQXZGY36uY0B1/xNuw/wDQscq4Pqv8OZPzgTQRlGo8TyTc7WhmlrXuPHoiEl/iGvM9UmUtIygHKBsVifTMci0iY08zmPjqne1tGXXI0URryO8SCABYJcjy2LIHG5NrIJZJy6C2p0Wm9nVZ2XEEsDrN94ptAPxNN/yKybpwBvYEgCyseGKttNxLhcp3M4jOttHgg+aqHZya3FvwTj/B2bYAfVAGwIF7pAdoLnXmlXuLXK6j88FW0t06ojcDx2RF4Fjc38eaGpbqdeSVgKDtSD4Ij8ZGluo5KLXYnRYVSPrK+pipqdnxPldYf6nwC5rxD7bWsLoOH6IPG3vNUDbzaz+J9EWjowaXJmfwR1YGwJPLc9FUYhxbw/hhLazGqCJ43b2wc75C5Xn3GOK8cx9xOI4pUztP+7z5Yx5NFgqoAN2AHkpcj1cfo3FzkegJvazwjDoMRllI5xU7yPqAop9snCwOjsQPK4pt/quFC6NLczdek4ftneYfa5wnMbOqauL+3TO/S6taL2gcL1hDWY5RtJ2EhMZ/5gF5yaQHDNe19bbq1oIMCq3BlXiddQk/edStlYPPK6/0RuZOT0rClw3/ANnpSnqIKmPPTzRzxn70bw4fMJ0OBFr7dea4phXs4rpY/fuGOKaKcD78DnxEHocpNvULQUeLe0XhuwxPCxjdK3d8Lg6QDzbqfVqe48zJo4p/Cd/14Omk89ggCeqoOHuM8K4lzR0sroqtg+0pKhuSZn93mPEK9zhoBI05qkzjlCUXUhwHS99+SO7gDoCDvqm82yPMdtPFDZAVTAyspJaaYXjlaWO8iFCrvZ5hclEIYnOgmA7sjdbHxHNTu0LRl/kpnEOL8GoHGOvxGGnlhYC6J3xEW0IHNcWsbSUkNHG8WfW8P4pNQVByyxPsbHQjkR4EK2wzHqlmXLK4A8wVmOMeMKbiDiepqWWbAcscR8GiwulYZiUUY7KR2+xW+NboJyREZ0+Gbqp4tmgp3Ry97MNHFYTGcSfUyl0rg+/wnonsRxFrojGXXHIrKS1ju1yPJtfREMEYNuKLnlcuGW9Pis9jHmtbZTsKw7EeJsVhoadxLnkDTYearMHoTXSkMfoug8FOh4YxSOU952YOJPMdFlmzPHGyseNzNvRew/CoaHJU1Ek1QW6uAsAVyLjngD9gYhJGCHRjWxC9JjizBfdfeH4hTsba5DngH5Lz/wC1XjmixrEpmUMrHhujXBVn2XF6eV32ZYXJ37qOZYnh0cYHYsAuNlVR0zGaP35gqzL5aoHtZiC3dQakN7RojNyTYraEGlyRNxb4KrEHNhBDfRBTsRwOaeFz4xmI5BBKMUuzGUXZWQ4rK0DO3M78V1uuHKx9LQNmdkD3jMXHkFydtW8S6ahdGwannxvC446djznjyHKNjsumcfszwzd8E+DG6biCaWnZM2UDcAWuOvisvxLhDcIq2iNx7KUXAB28FYcPcBcQ02MxD3cskBLbA3uFsOK/Y/xO/D2VczGBjDmIBuQo3JPhmjUpx57OZwRsIFgLAKTRObDIJDa19E1VUs2FSGmqG2eFGM93b3AV9owSp8mrlxmGOG5fc20AVC+ummndIBlHIKJHnmcTy2CkjKwalTtLc2y2w+va4fat71tCnZJYzcZg88gqUSkNuwa8kiOSVpzX1UtiUmWMjWRuzEarQ8PkyxU7uj5Xjro0Afms3Th0oL5DfotTw+AyOKw1MJI9ZP8ARTPo6NLzMnSvEctW/W7WZR6N0+qiPbkoomjnmI+oH5hPTG9LVS3uXSlt/wC9/om3NIbSt/da4/n/AJVkekOSEfZt+605vQf9k01xNVM8X7jco02sA0fVzk4YwXhtiDlaNfG1/wAykUQdI0uJuZH5j9Xf5kwJFU20DYI2kuflYPy/j80JHslxXbPDh7A1o/E/YfXXzITuZsdV2riMtOx0pv4Cw/RRsFp3SiLODme4zyk9TqPlr8gkgbLZssGD0XvdS4GaQm1zYucdz/PLzWNxjHZq6Z15nOZfRuwA8kxxDjbsSr5HNdaGM5ImjYNCo5p825sB9VqkYOROZxBX0T2up6uWMjkHd3ytstrw1xMziGN0czRFVQgFzW7OH4m+I/nRcwklPMk+CVQ4lPh1XFVwus+NwcAdj1B8Dsroncdl7bLMXOtkn7kgto2S2jvAO2UGR9hI12pjOo6tA1+l/khHWRYxRR1UB+yqmDnq08r+Icmu1EphmcB9qzvN/fabELFqmbKVode5rmNkeblvxHlpoT6jVVVMS4yxfeDXN1/HGbj6EfJWNK1hbNTkj4S0X5jb8ixVTZGwYo1z7Au7OQm2vNj/AMwgYVSGOg7QC+XI+/gHZT/yuCeoXAGmc83JbkdrzF2H6tCDqYPY6msC454vmCB9WBRYJg+ifKHXc1xfa2oJDX/mHIAdc7J75G4W7J0cwv02KteHXObitNPbVkrSOW4sfq0qsqor4rIwHu1NK5t/HcfmpWDyiKBk4F7EE282u/zFMlnemPGRrgNCLhJlcezB2N1Fw6pM1HC5veuze+yecQ6MgOuD9E0yKHGl2VxO40PRG0kFpGvVMiQBnKwGXfcI2kloAFyAixD4kuDzPRE4kgO5jkmRIQQA4m6Nz7G19tE7Ch1sji2x8/VcSxhvuHEmLQW/q6uawP4XEPFv8ZXaHud4LjnHoNNxpXEEjt44Zhra5yFp05/D6KJco9z0Ge3UV9oiGbUWOtrbdP8AuiEv2TQdydVXe9WBaT3eXPyRe92sXu9SOiy2n2ZPdIBbUG5QEl3hxO21lXuqh3Q7UAfnsEk1PfZqDfmU9oqLN0gLmjUX7xRx1nu0sMxcWhkrH3Hg4KvdVgglp+G4v0TUk14H2ltYXvmyjbqhIiatNHo7tM13NtrqPVLzNLVW4XU+9YZRztIIkgjff+6FLa4G3LktUz84yRqTQ8DcHb1VfxBxFRcM4VLiFa45I7NZGPikedmjxP0Gqm9oSHWAGtiAuI+1zHJcR4l/Z4efd8PYGBvV7gC4nx1A9ENm+i03v5FF9FDxTxXiPFlf71XSWjafsadh7kI6DqepOpVOEQ1W39nfAI4mkdiGI524ZC7LlabOqHj7oPJo5n0Ck+nnLHp8d9JFHw5wljHFEpbhtKXRtNnzyHJEzzd18BcromFexGka1rsUxWed/OOlYGN/xOuT8gui0tPT0lNFT0sMcEMTQ1kcbbNYPAJFfX02F001bWVEdNTwMzyTSOs1oHMqkjwM/qeWb+HCM5B7K+EqYWfhskttzLUPJ+hCck9l/CMo0wnJfnHPIP8AMsLjv/iLoIJ5IsFweWtbc2mqZOya7xDQC752Vfhv/iRqPeGtxPh+IQ31dSTnO0eTxY/MLVYJd0ee9dO/zZsMU9i2EThxw7EKykdybJaVn6H6rBcR+znHeHGPnkhbV0jdTUU13Bo/ebu38vFds4b4hw7irCocSwmp7amk7uoyuY4btcDsR0Vjq4HPr+gWTR24fUsse3aPM2G4lWYTUtq6CqlpZ27SROsfXqPArsfAPtKbxNI3DMSbHDiYF43t0ZUAb2HJ1tbc+XRYr2rcMwYJiUFfQxtjpq3MHRtFmslGpt0BBvbrdYimqZaSojqoHFk0LxIxwOocDcKT154serxb0uT01iWB0GK9nJV0zHTRnNHUMOWWM9WvGoKlUwlhiYyWV07gNXkAF3mBpdR6Cs/aGG0lawECoiZLl6Zmg/qpIfmYCScwVWfNyv8AFjpfY2vfmlNI5kX5KOXFxud/NHm7uoFhzRuIodce6dQuK+3uJ1PjGF1zAWiopnRO/tMd/By7LnNr2uOXiuYe3ukdNwzQVbR/5esynwD2H9WhJtURkjcTinvBfe5NwrTD8QkJbG5xI2B6Klg7xN3WUtmaPvNcLpLJ4MIYX3Zp5p8zA1xseRVeSZQQRcgqpnxaeRmSwLhzSqDFRHpM+zlpusqUeTZcGTvgqpWvbcaKfxtjE9EyEwhzGv2kabEFZbAeIaemxhjHv+zm7t+h5LT8WMircMey4Jtdp6ELlyflTOnHft8Mx1Rj1TNHaaeRzurnXuqeWtd2he0klRpqoFuXN3hpZQ31N2HWzlWGO3pHJlbfZZOxlwuANSobMTkbM05bWN7dVXtnzSWPLmmqqq7KxuuxJvgxs6lheJUlVTtOgJGoQXNMLxOdji+KQ+I6oLOSp0bxy2hzD8LY+sja4A5jsuz8IyUmEUjWvOVrtRYc1xPC8TIxCJ7/AIQ76LqOEYl72GQwAOcCCLo1Fj0kU7Oo8LYnQS8RRWjda47zgux4nSQ1WGvaWgtey30XndlDWYNVw1xmLg0gua0aALtcPGFBLgLajt2ZRH3rm1tFliywSaZvlxytNHl72sYT7pW5422yucw+hXPWQPIAF/FdK4+qZccrKmSFhyPkc5oKw76CrgbrGtMORbezm1GGSldDVM4MuDoQn2sEzh0UBznsdZ7S3qpUdSGgWW0k30Y46T+RY+7MbFvqoEuhyjXVL7eZ4trYomgMdmIv1UVXYZKb+I9HK6OLRbDASXQU5I3gj/NxWbIY+n7oBLgtLgwdHDGwjVscQt/cP8VM+jo0kWpWxx7z+ygTu+Uk/wDMU9JmdUxscRmEQsB/ZP8A9lHPew2l1uC6/wBP9U85z3YgXc2gD6MWJ6CCnJa6ZwJvcgegd/ojo+4WiwIDXH6/wATDs1p3G25NvO38U/RsPYjNa+QD6f6pi8ia1zjS1IG8zo6f5nX6BHidUcOwOtnY7K9wETPM6fkCm3u7R1MPuuqZJPRrdPzVZxpUmPDqKmsRncZD42AH6qoLkmbpGTdJbna3RRpZCT0G+6E0guQAPmokktzdbHO2LfISRYHxTUj9Om2ySZDY+KjySHMAFaRLZ0H2dYg6ppK3DXOuI/tGDmA7Q29QPmtI6b7CSUAjI9lRYfvaOHzC5xwDX+68T07dxO18J8bi4+oC6LHrUyQDUPEsVvAgPH6rPLGma4naHoXZK0AG2azb+d2/oxVeKNzTNczRwMrOm7c4+oUhz3FkMu5DA7XqAD/kQxLKKrUizZo3ehJCxNh187feQ8E3LmS6dCWn/MVCgYG+8U7hoHZdB0kc0/RwS/8A00Nmn/y2Xbm3OP8AKEiY5K+sNrA9o658o3/xQDHs+WqwuV27mtYedza36JvD3O93nivbsy4W56X/APqmq1zmUcEjTZ0M5t5B/wDqplMxorqloF7yOFvAn/8A2mI7DwzP2uC00h2DBcc9lZueCQ4WWb4IqxLgUIN7tOXVXua7rnTzSslof7wOmnRKD7MBBvpqEwZSQCNhpZJc/Q20A6p2KiQxzCCbEHe6MnfqmI5QALjwHkifJpYXIRYUOmQm2pGttOa5L7WD7vxHTPsAZKNvO18sjhbx+JdWDjfU211C5P7arsxHDHm1nUszeYuQ9p5boXLPR9Llt1MTGNq7gkHXr4Jv3sgAPfqDbQqq7ci93a3O+6IzX1HmFe0+zeUt5KsktuRbb0SXVZuNdQNbbKqdO4aZgEUcuck308UbSXlLxlTZhddxBNvkibV2uAHXdcGxubkKobVWisLXzXRGe9iLm2trpbRvJZ6R4MqDUcK4TISbmnaNdxa4/RX5ect9wNFjfZtVMn4Nw4N2YHsALrkWefmtOXuzHvC3hss2fDauNZpL+WSXS2GYW138Vw/2m4fLR8XVU7xdlWGzsd17oB+RC7O6QWDQPIX1VPxNw7ScUYeKervHKwl0UrB3oj5cweY5oL0WoWHJufRwa2q7/wAAdkzg7CREWhnu4Jt+Iklx873XMKv2VcRQSuEDKWrj5SMmDbjydYhbz2eYRjfD1FJR4o+m92zZ4WxyZ3xknUbWsd/PzQej6jlx5cS2yNmC5hNr6DcdFzH/AMQLMQqeEKV9NmdSQ1YfVhvIZSGOP7ocfmQulCSwO5v0TNQyOWN7JGMkY9uUscLtcNiCDuFcJ7WmeBKNqjxuClWvdeisU9iPCGJTOngiqsPc43LKWYCP0a4ED0TuD+x3g/Bp4530s+ISA3ArJc7Af7IAB9brt/VQo5f08rIP/h9w6tw/husrKlj44K6oD4GuHxNa2xeB0J0B55V1JrtTuogIY1pYG2aLBo0sOipuJONMO4XpC6rkElUdY6Vh77+hP4R4n6rinPdKztxYZOox5Mn7aq+NsGF4cHAyF75yOYaBlF/Un5Ll8EMtVNHTwML5ZXCNjRuXHQKdiuKV3E+LPrKgOnqqhwayOME2HJjR0C6bwB7O3YG5mL4s0Gvt9lBuKe/M9X2+XmofB9Epx0mBRk+ToFDC3DqClogbiCJkN+Rs0C/0Tofa5bsmM5ey1+WyJ0gDNBfwU7j518uyWZLi19OSDXl1mu3UZj7gi1/AJLHEfEdAdPBOxUPueLBoPPTXdZ72icPT8UcKVWHUYvUOfFJGLX1a7X6Eq5zDV3IjYqwweVv7RhzkadfJROXxdA0eXsc9nnEPDkZkrKN+T8TQdlnO0ktbK4FeuvaPX4czAqgVDox3e7fe/gvMFeYWySPbYAkkBZaTO52nzXkwy4VFJp1ZUwML75gR6KuxIgvyRh2YdFoKHEKYuIzNuOSffLSudmLY7+QXepL6M1B12ZGBs0LhI7MCDcXC6NRYocTw1mt3ZbHrdZjEKmlvluy55Lp/sOwPDMTx6NtY1j2tbnDHbE3C5NTkUVbNsMXG+TkmL8P11LO+YxS9k9xIdlNlTSxPAObkvoViHCuDYnQOoqnD6eSBzcuUsGnkvMntm9jlFw2ffcJfK2J77Ojebht+YW2SU8Lisnk50lkvYcGD8rk3UkEabFT63BKikeXPaS3q3ZQp6M2Ba46cl1xcbswla4Y3TzGnNxsgmXiwIIsUFo8alyyVJo0mC8PTVuQ5SAuo8J8OvoZY5Q03arXhThAODAI7+i6jg/BrGsaSzXyXmZcjycI9XFjjiVsztY99XSCIxtGlibLOTYS9oLbvDOl9F153DMbGfD9Fn8XwZkQNguZYXHs3WZPo5rJhzGizm3UaTCaeUEFgWtnw27yAEQwKRwuGFPY/BfuLyc8xHhGGdjixoKxeKYBU4dIXsBLRyXb58Ili3YVUYlgkdVG5r2C/kqhmnjfPRnkwY8q47OPQVcdw15yu8Vu8I4UwzE8HZK1rnTvZmfK55Ab0AAWU4p4ZloZXSRg2CRgfGlThNA+jljMrAbtOaxb4eS2yueWN42cEIRxTrIhiobPguIz0kzHvEbtC3W45Lb4e8PcXNuM7GOA2/wB2Fh34gcQldWl3aSXu4DcLdYY7tWCQAjPHE4X5XjW7b2pPs0wJKToDgP2dRjXkfo1LtlxCaxPdNtT4sSXd3D6MDci30ajflZXy3O7v1asjrCaxhpZyb3Btfpsf0T9LbXplub+Fkwxuajmad2uJ6dLKVCSL7aN/gmSQCPtaO2wbMfqAqDj6b+m0sQLu7Ff5n/RX7wXSweLJm/8AMCsx7RDkxKmk/FERa+uhWmMjI+DLySXda+211Fe8ONgTrunS7nbUqNc3J9FvFHO2Ke7um99tVHe86FLkk0tqmi65t0WsUQyXg1QabF6GfMW5Khjrj+0F193dxZtnHWSO48Dnaf0XFoCWzxkW+Nv5hdprj/8AkLm9uziNx/8AMP4lZZ+ka4SOSWwtYdw8NH+Ij9UMSdmiEh3dA1/yLT+qFUCx8jbWDagb8/tG/wAU3VOtSR32NKfplXKdKHWNDuwynMHOmYR/f2/5kzIO0rbn4Xwt+sDh/lTtM67od9KqUaeLmFIJ/p1Pm3MMTdOtpAgoRU97DpDcgNmJuOVwxykxPJxKZzTza4+Isw+myjyG+HTnxvr/APE1OREe/vd1hj3/ALH+iZJ0jgJ//wCKdGRciR432K0rpQbWIJtfZZDgmQtgqW8u2cTYaclpzIWBznajYBZ3yFDhmcAHA6g3T2cEEXJ5pguY8AagtHNJLznyAfJOwofa617WuOml0V3O71gLlNCR1iMov1PIJtrwO6QTlvceCLCiW12upNrX1XL/AG2gh+DyEmxE7N7btBXSBKdNyNN91zb23OElJhTxcETyt12t2aqD5OvQ8Z4nJ2yXGhSjJe3I9FHYSRol5gSGjZbn1TkOF9tbkoF5tvvqmijO/ikKxwSfJAvJvqmw6wRE6G6B2d69ks5dwfESG9yqnbYbfFf9Vte2Db5hsNSFg/Y/I3/ZKQWsW1k1r+TVtGyO1Otz9VzyfJ8rrV+/L+pI7QPsL31S2SN+85psNUwHAR2bz1RB4bcP1btops5KJbH2YRc73sUkG9i3S5vbkmBIGDQu1+iJpyt5dTba6NwUSjKbC1ungjkkc6JpYGONri5sD6piN4sb/NN5iMw2JJulY9pFqsfrKFru1wDEZR+KldHKPzB+ioq72jvpwRDw1jDpL6CWMsH0BWllqoqaF0tTLFDCzd8jw1tvM6LPVPtX4PoHdnLxBFIWmxEDXyD5tFvqrinLpFrJjj+Uf+TPVfFPHnEBMOHYTPQRO0vFCWm39t9relkxh/srxbEZTPi9fFTZjd5DjNK712v6lafCvafwtjeJwYfRYjLLUznJG11O9uY2vuRpzTHEvtV4f4TxF2F1orJKlrGvLYIQ4AO1GpI5a2VbZ3SRv/mChH9tJF9w5wng/CpLqOnzz2s6plOaQjwOzR4BXrnta6wNm+a5BVe3/CI7mkwbEZunaSMZ/FaP2fe0cccNrrUHub6Qs7plz5w6+uwtsiWKcVbRxvOskuXbN1G857W0sm5H5HFtyDe41WE9qPH9TwbhtL+zuxNfVynJ2rMwZG0d51r9SB81yKr9rvGtW4n9smG5vaGCNtvonj08pq0RPNGDpnptkubny1ISpJc0e5NvqvOPAHF3EOKcdYNDX43iFRC+ezo5JiWOGV27RovQ8LiTlBs062spy43jdMeOSyK0O9pmZlIuRsqniGunoOH8SqaaZ0E8NLLJHIN2uDSQVYEiwOx5X6Ko4qBfw1iwaCc1JK3TU/AVlV9mj4TPO1dxtieLkuxLEZ6h172e7T5Kir8Z7a7GEgcz1TkuAVDn9x129DurKl4ejMJGS5trddsMUIrg8iWRy7Mu2cyvtGdU5LQYnIMzXvt0BKfnwaoosQzsZ3L7LW4ZJDNG1sjC11uY0K0lLY+CFyZSiwaeQZpA5x533C1HDuLY1wvWw1mGzuBjPwu19E7WNZH3oe68cuqk4VPFMbPAD+YPNcme5rlWjWEtr4PQ3Cv/AIh8Gq8IY7G2S0lYxoD2sjLmvPUW/Vc39o/tdg4znMNNTSxUkZ3cRmd42WTq6amfFmjIB5hZerc6lnL2DTmFzxxSlW52l0be4ocxXJeSdlVMuxzJAQoP+xb8QkvC9sJPhcKNHK4WmicL9Fc4bxYynZlmpnl42c0rtjF0Q8kZfkTcN9ira5jZKqsdfoxtkE6fazLhwyMpb+JKCE5+B/so9C8J8PxxQsJaLrcU9IyNoFgqjA3MZC3ZXTqlrW7hPTQio2zTNKTYzVta1pWKx2ZhcQCFeY3jUcDHd7Vc9xDGRPUEZuayzyTdIvFFpcllQUAqZRpda2h4eY5gu36Kh4Zcx726hdEo2Dsxbor0+JTZObI49GZruFYpIzZuqw2O8POpHOIbp5Ls7mAgiyzfEWGNmhccouq1OkSjaFg1Dujz/wARYSyphe0tF7LjXEGHOoalzQLAlei8foezkeLaLk3HGEghzw3xXm4MmydHbqce+G5HPKaKSB+dtxfoV1LAJDNT0rnH4qeLbycP0XMopspIcdtF0XhSbtKCkdfaID5PcP1Xoz5VnnaV/Jolkh2G0xubsfa/of4J2cAVziQLHvf/ANZTYbahLCdWSlv1cP1TtWbTgm2sfL+z/wD5WJ6IB3GStJubnT/ChTSfaMaDoWjbyH8EichtRIG33ub9NT+iRG9zXRuDTo1o8Da4TEG1n/l99JJW/MArPe0Sk7WChrNSW3aT4EA/mtPIwMjzC92VDT6EFqqOOqd03DrC0j7GRoPiLkfwV43yZ5Fwc5kjsLkXCjmI231Vi9uYBhBu4gfxSXU5udNfJbp8HO+SqexwOu90hzSArKSmNnBzSNVHkgLRYg73C0UiWiLSszVMLRcl0jR9QuzYiWisA2OWK48e2C5Vg1GZsXoo22u6oZ/1ArqlR/SMYYwXJMsDbDawzP8A0WWdppGuHtjdfbNObk/a7ePaNTVWGmjiBAA91duNtGp+oPde8al848rZ7/5UWJNcKeNpt/5fl45AuY6khFOSDGDraqfbw+BILSa6kIcT3Ydf70ifjBEkLdLGqlI9HNH6Jgt/p1IOrYPykKLAOduTDp9eQtfn9mElpHvgsLXgit/gKXNrhk99QAP/AOsJIYffSb6tgj5/uH+KAN1wW4xGsOXUyXI6rUOeH90gjmbdFmOFLllTf8Z1HmtE1xd3gba7rFvkocke7tLgka+pSg92TOd0kESOB0sOo1SHuEeY+PNFhQ6+cNJsfXmktm0aNDm/JNBxLWgXIuSlvyu0F7gJ2FDrA4m2xH3lzj20G+HYZrvUvsR/8ZuugslJLWu+8d1zv2za0OGAkFxnedP7BVY38kdGjX70TkrPDmLpbNBtukMGnNOBugXUfUBO5Hmjt03Qc3kj5FIdAI1tuSiO26WG35fNJLb3CAO2eyK/+yknd3rZbn0atuDZpvbLbcLEeychnCNu9rVzfote92ZosRcm1vC65Jv5M+X1n/ml/UyuNe1nh3AMRqMOqPfJKmmdkkbFBcB1gbXJA5qjqvb3hw0psGrJdb/aSMYD+a5RxRU++8T4tUb9pWSkeWYj9FXNaXva0buIA8yvRhpYVbPGnqJ3SOoVXt7xNzv6NglEwf8AuzPefpZJg9veMtP22D4c9nMNe9v6lWVT7C6D3Mimxmr97Le72kTSwu6EDUC/NcfkYY5HRu0c0lp8wbJ44YZ/ignPLHtno3gr2mYZxiX0zIn0dcxuc00jgQ9o3LHc7dNCq72he1Sl4Xkfh+GsZWYpbvgn7On6Zrbu/dHquF4ZidXg1fDX0MxhqYSSx41sSCPyJUZz3SPc97nPe4lznONySdyTzKS0kd1+A/Uy215J+MY/inENUarFa2arkOwee43wa0aD0ChNBe7K0Fzug1K2Xs19n54xq5qmsc+PDKQgSFmjpnnUMB5aak8h5ru+FYVhuBwNhw6gpaWNmgEcYBPmdyfElPLqY43tSDHglk+TZwn2R0rpPaDhmdrm9mJZO8LbRu/iqPjbFf23xbiuINILJKhzWW/A3ut+gXoji/Fo8E4XxHEm5RJBSvEbi3vB7hlbr5kLy7awGpKeCfuScxZo7EogBsuk+wqs7HiaupL395oyQ3qWOB/Ilc/moHxYZTVzvgnmlib5sDCf+r6KVw3j1Rw1irMSpf61kcjB/eYW39CQfRa5Y74NIyxy2yTLj2ncQ/7QcYVbo35qaj/okNjoQ34j6uv8gsqCgA5zrAF7yfVx/wBSrvi7BRw7jLMM+/DSwGXxkcwOd9SfknBKKURSbk3Im+zE/wD7/wAEJF/6R/kcvTDHhrs7ie9ovM/s1NuPMDP/APJH/S5els/hbYm3XwXn6780d2k/Fi3n7Jrs1gDz5qsx6Uf7O4k5puRTS6H+yVPffLYkam4Co+LJ3U3CeKyN7v8AR7a/vOA/VccOzoyfi2cdj7KRx7VuQ9U3JI6B55jk4I3Fxic4WcEeHsZUPDJNW9Oi9CLPCl2JzQVRAljAPWyQadkLrMcPIq9qsHighzxkFpFweiz0t5XlvNp5JPkfQ/LTdo2x0dyI5qsq6eancJYjq3cKxEzqdtnnMk1NRFMy5blNvms6plJ2iE3FnOjGe90xWOM0OYa31TcrW2JaU218pZfs5Ml7FwabKhEClxB0MzonD/VWUcjHAOad91FqsNa4ds0gnwTNPG8O+KwV2vBNMk1sQmGo9Qgp0DGFtnuseqCVgz1bhuPtjjAzp2u4rZHGe+PmudsrJWNsCVAr62d7TqV58JuqPbljV2W/EHFbpswD1mI8YLprlx3VbV9s8m91EbFJmutkkRR1fhPHGte0Fy61hGJxzRN7wK83YJUyQPabnRdGwHiF8eUFyqGX25WTPFvR2ISAi4VdihBhd5Kqw/HRLGLuScSxJpiNiuvJqYygckMDjIwHE8YMrrLmXFdOJKV5tsF0rHpc7nFYDiMXpJF4Enc+D2Yr4UziNdlgqZW87rd8ByGXCILi+R0rPk5rv1WLq4O1xCYEEhbPgIiOllpwNprj+8w/q0L2Ny2pHk4ce3I2XzoyI6th1LJs3/MD+qVOz/y+Z27GDbzH+ZPVLTnqmgd6RocPVv8Aoo9S+9LDLroDoPDX/KszuDjaZiQRYuYD62skQ/1bTYnUn/MnoGAVDSDoC7nyvdFHF2TpGDZguL+BP6WTEPVEWYTBrQS6PtB5tIKi4hSDE8Lqqdu8jLt89x9R9VOBDRA8AWBLSkUbeyeW3I7NxZr0P8hOLpikrRzRtCTK0n7rXHbbl+qcNNc2Avz05rT4xg4pcUeQLRStzt00BvqPy+arZKcFxyDw8QuhnOkU0sAyuOWxOmqivoyX3NgOS0Bon6E3IG5SXUV790anqmKiPwdhYnxqOYs7tM10hPQ7D81q8Os/EjUnUDtpyfAARt/JyThNB+yMKlmcy01R8I59Gj639VKw6DJTTybh720rCNe6z4j6kuWOWXNG2KPFjNQ1zhHFezs2/jlI/N4TuLWkqCwEGwjjt1u+5/JFA0y4iObWd8+pv/lZ80irfarc65OV5cbj8LLg/O6xNhMXe91eWn4XzH1c4/5Uy5g9+iF/6pkZ08IXf/ZSAx8UZYRYxUjRvzyH9XpudubEKsi9mZ29NmMaPqSgdCJ8rcMm11Lsot1yNH5pyONv7QnaSDlZG31yD+Kbr7NomsIJEk7xa2/eA/yp+nN8VrNT/WlvyMY/QpiNnwqAIKgkkguOnqr8FrnNaBYb2Ol1QcLtd7jI8AG8hsrkHKbkkDkAsJPktLgX3rOAuDskm7xcmwJ0Rh+Zl3knW48QieASABoNCEh0O2IawXPLbmjLrusBoRrfkgDdrNLkctkHNBadbHa6diB3cwOU31GpuuY+2N/2mGRE920r7dNAF019R2N22uOi5T7WpRUYrRt/BTOOXfUv/wBFpi/I69BG88TnjW+GqWB4bJxjLeKMtI3AXVZ9X7Y3bQHnujy2FhzSw24vsjDfP0SsPbEBptoNtUWS+g5lPBlx1JRMZeQaA680WP2zsfs1D4+DYS1hJknmI155rfota6XsIM8ls0bM7tbgWGp+iovZzEIeDsMOxLXyfN7k/wAa1rsP4bxepGmWkkII53Fh9SuR8zo+P1j/AHJs81yyGaaSU7yOLz6m/wCqk4SYBi1Cal7Y4BURmV7tmtDgST6KGBbTopuFYRXY5WtocNpn1NS8FwjaQDYak66L3HSjyfPLs61xP7YsMpqOaDAe0qquQODZiwtiiv8Ae11cegsuMnU87nmVtqH2PcVVbx28VHRNO5mqASPRt1t+HPYxhGHPbNjNQ/E5G69kG5IQfEXu71IC5FkxYV8WdLhlyvlHFHRSMjZI5jgyS5Y4jR1jY266pAXTfbhhnuuIYTUQwtjpjTOp2NY3Kxha6+UAbaOXM104sm+KkYZIbJUeg/Y7DHHwDSuZbNLPM95G+bNb8gFsswY02AF1594E9pNXwbFLRSUwraCV/adnnyPjdzLT49CtTWe3WLsrUWBSB/8A79QMo9Gi687Lpsjm2juxZ4KCTZM9t+Mup+H6LC2vu6sn7R4/cYL/APU4fJcXtsrfijijEeLa5lXiBiBiaWRsiblawE38z5lVBBcLNGp0Hmu7Bj9uFM480987RuOJ8H9x9mHC05YQ6SomlJ/+QEj6NCwwC7d7VMLbSezmipgD/Qn0zB4WYWn81xK4GhIHmUsE90bHmjtlRs/ZNw6Me4thklYHU1APeZLjQkHuA+btfQpPtZsePsS8BENT/wC21dH9jeCHCeFBXSMyz4lJ2xJGvZC4Z+p9ViONuE+IeIeNsUnw/CKyoiMoa2bKGsdZrRo4kA7LGOVPM7fCNZYmsSpdlF7O3ZOOcENv/Uj/AKXL0pFISMxtYAaDmuN8E+yriHDMfocVxAUdNDSydo5nbB73aEWAAtz6rsUbrtygC4HTZc2smpSTTOjSwcYux515HXHS+hWZ9ohczhCpYD/WSRR+fev+i0HaWJB05X8VjfazWOjwCjhaTeWqvf8AstP8QufHzJF5+IM5o/uQOb8Lgq+KqkhkzM3vyUlpLx3na+KIxRNdyuuxyXR5nsScdxMOLSyU+RziNFXQyPZOXakXUgOiIsSE0SxgOtidk7fgSgmvkwqyftjpoQmX2EWjtU3NKGhzrDRMNlfM4NAFvzSaldjXtqP8j9JTtmqImP0DnAFdGgmpKeD3c0brBlxIB3fJU/BHDRrKyOWojJaAXAEbWC7zwXwJhuMYS6ath7XtMzbHSwWGSW6SjE68MFCDlI8rY46MYjUMgb2bM1w0bDyVfE5lw1zbkrpPtf8AZ27hDiFxpmudSTtzxl2pHVt/BcwLHmoLWkg3WsVZy5Wl4JhE0fwkOZ0QQjbUMIzNzBBU0c56HbRBzdk1NhgcDorqBgLUp8APJeJDIz6OUTKTYM0n4Ux+xm/hWrfT67Js0wP3VssrM9iM5FhuQ6BWlDC9jhZWLaUX2UmGlAOyTyMpJIscNnexoBKmVFS5zLEqHA3IEU8lhupeR0Tt5KrEm5rlYjidoZSP8Vs66UG+qxfFDw+Bzb7KcScpo1k9sTj0wcKyZ7dddQr7gmUtxCeIuADmtlA/suH6EpiXDbTvNtSUrCKSSkxuDQgPJYfJwIXt+2qPEjNqdm8n0qotPijIP90/wJTDYgKUstcMNzbpt/FLleC2CVpvleAfAOH8SnhEGOfFbcfMHX+KxPRIkBMY1GrWtOvUaH8kqQiOpY52gcLHzOn5hqJxDZQTtfa3Ij+IKXJH2sQDj3hz+n5gFAx8NMkGXUHex5Eb/wAUTfjbMbgPGV9+qdp3BzWuI1FiR/Ph+SD8sbsrv6t+nkkIRWMimZ2dSCQPheBcsPX+KpJaAwu7zDtZrrbjwV++zLRzi4Ozm8wkmPsWEudmicdCDdp/h/Oq1hIzlH6M97ppc8tteXRTKDCY5ZO2lADG66/eKsf6HC0yPLWsA1c9wsFGnrROwlpMdOBfPa2cfuj9dlUp0KMbGq2pdPODCA4td2cLfxSnS/k3+dlImhbSsho472gaGB3V7tz+vqk0EQpga6aK0n9XTQ7Efwv9NfFNVTiWWLyXSktzDncXe70be39poXPdm6VB4aGyMlqg3uvPdzdNCP8AlDPmoAaKmaRw0vGAT0MjtPpdWla11NRiBjcsj7RgD8Tt/kNP7qiwhsTi8g5Q505591gytHzugdBx2nml1zdtM1g62z2/KNMUrhO6eUi3avB/xSk/k0IzJ7tA1wN3MbLMRtbK3ID/AIifmmqcdjTSjctdlF+rIwP+pyBiqhpmfhUNj33sft1JP6pNA/NPJKT/AFlRm16Z3n8mhS3BrMXiZcEUsLneWRlvzUegpiYYBa7y1xPh3B+rigRu+GCP2UxtyLk8t1ZnU6G9vqq7BoHMw2HdpA9VYRlt7O1J302CwfZouhT7ujsAdrm6dZrc2sSmmlrwbEjkEO0cXOAF+SVgOBwe8kEkbJedpGouSNNNtUwwva0udYknl0S8pZ3twW6BAgnMY3V2U2BtquP+0aYS8SFnKOCNo9S4rrZeMpL3aH4R4rjPGM3b8TYg65OWQMHo0fxW2Ls9H0qF50UbWDoUWSw66J21ja5GyBHLbwW1n1qQ2GXHMXRZeVk7a2lzpzRAeQRY6EhvnroQjFgSbbC/ySiNNLk+CDYjKRE3d5DAPEm36osUuFZ3bhmD3LhrCotstJGdOpbf9VnPa3iHuvBM8IFjUyxwk/3sx+jVsBH2MEUTLZYmNZ52Fv0WG9quEYtj9Dh9FhdG+pAmdLKQQGss2zbkkfiKxw08ibPgNVJvc15OIronsPpe24qqqi1+wo3Wv1c5o/iolF7GuJanK6d9BSMP45S8j0aP1XReAeBv9i/fHurm1dRUtY0lseQMDSTpqSb3XfqNRDY4p8nnYMM9ybRr73By9eYROBjeclhcfNEw2cCLhoR37+ZveXlHplXxPw7R8T4Q/Da7Nkcc8Urfiifyc38vEXC4xjPsq4lwqV/u9KMSgG0lMRmt4sOoPzXeWuzPBdrbWx5apeRrybizTrrzW+LUSx8LoxyYIz5Z5qbwfxG5+QYDieba3u7v4K4w72UcWYge9QMo283VUrW29Bc/Rd9BAZYC4PJG24B3FyFs9dPwjJaOPlnJqP2FSFoNZj8bDsRBTk29XEfkrvDfYvgNHNHLUVlfVOY4OF3NjbcG+oA8Oq34s0mMjS51QeA4gaDTqsZanI/JqtPBeBnEsOocXpn0uJUzaunc4PMT9nEG42Uel4dwShDRRYPh0DtLllO2/wA7XUwuvud/oEYdfM4E2v8AJYqT6s02rsUGhjAHN7g6ckd2jlzt6JOsga2+hRzWBsHWO17KSxTTnJvsDolB5aCLgaXTbHgAm3gjaXZru5jZAg3uJ6+q5h7YcUMFXhdG52gifKR4l1v8q6YSM1idhexXDPatLLi3GlRFESRTNZACPAXP1JW+nVyOXVyqFFS+YzRXboUUEMnZuc9xSqakNJGO0Nyeqmj+lMMURDRbUrq2qzzXlk1tKCGWWStdG2+UKZiUvu8bLnVTYsMZQXkJv4nmqitbJV1Lbg2BvZaJGDvyS4KYzU13c9VccOYG4yGqqG2YPhB6KZw5hRnYHzNtGOvNXFZPG09hELNG9lzZstfFHoaXTX85G19n1IyaGrrXC0bfs2emp/Rdk9nLxNw5BKNnueR5ZiuXGIcMcBMB7s0kf/O//uul+ylwPB1COjSPqs9Dzls31j/boi+1jg6Pinh+UMYPeYgXxOt97p67Lxxi+GzYdVuf2ZGVxDmncL37UxtljcxwuHCy81e2bggYXjJrYo7U1aSTYaNk5j13+a6tTH28m7wzlxJZIbX2cFk4hjY7JYhBKx3BHYdO6YRXjO/ggrW2StHNKDi6Z6eo5w5o1U9tnBZHDcTBA1V9T1zXAar5pppn0tWWBiBSTD4ImVAcN0ozDqlvJ2htiATrQAmDOBzTMlYG809wbSa+cMG4UGpq9DqoU9fvqq+aqMjsrdSUW2Uoiq6ts1xvssJjOIvmnMepBK3X7Jlqmc9VWy8Fue8vI1XraPBXykcOqzf6YnPXB7ZrFt2nmp7KLtDHPH8UZDvktk7gxzhYt+iVDwlLDsNOa9Cjz+bKV8HawTNYNfib6G4/NIdIXPbIL94C35/xVjW0UmGVrInk2ewEeIBsR9Qq57bte1tg6N1rfUfQrlap0d8XasTO0vlOW/7t/mPqD80/BkLcrr5XC/TQ6H9EmVudoc0AfdH6fUfVGxzQwOIFvi05g7/z5KShyIinl77bi+pB211Ppv8ANSLNaDFIAGO0B3smmtL47Xu+Mj16fP8ARKic18bWuNxsNPD+fRAAaTE8QVLGuZ90np4Jl8U0JvC6VzB96LVw82lSGvt9lMwOZ911/wAjyP5piWmeXXhJmyjZhyyN9N0BZGcZpXt7kQfc991O3MPW26OSkjgd7xWymSS92l5u8/2Wj8+XglumqNGPmrNz3XON/wCKZmiFOO0mYynYdS+YkvcegHxOKAEPmfVSdtK1sbGNOVrvhjZzcT0t89h4pw8GsqnVTg5sTAAxrxqGk3aD+84989AAm3RS4g8QtjLIgQ/s5Dq/o6XoOjP9VKmkZTQtjh7zrkNLt3uO7z5/9I8QkUNTvdU1jn3uKcZWC3xSu0/n1TTiwXay7g5wiZbmyPUn1cD80osdThrIrkxHKLnV8ztPoDr4lHCyKOoc4W7GlZkv1y6uPq7KPQoKGKlrX9q1xBaXxU1+tjnkP0S6SLOaVjtHSOEj9LfE4vP0aEiSJ0hipyLPLbuB5PlP6MupMR7SeolByta12W/LMcg+jSfVAmRHSGd9fKAbuh7MEb3kcpkDAZhYWu2wH9p+n0AUGM2pzI247aqzgW+6xt/zVzhkHbVoZbXtWsB30Y3X6lDA2ABighZcCzQl2bfNYJUxa5zWtFiNPLxSJG63Gg20XNZq0GHNaDYHUX15pTdDd1iNz5Jp+Yau35+KMOuNRpugKHnuAtl1HihmJYRms0nTwTJIY0jvEbJWlrMGp00QIals1t72sb3XDK+f3zEauYk/aTSOv5uNvoF2bGqgU2GVU9spjic/1AOq4hA12UZnd7S/8+q6MS4bPa9Fhc5SHLC22qG5uj2JRGx5rQ+kQDe26K1ufyQ0ttoOqK//AHQNCtbK04WpvfOIsOhIuHVLHEW5N736KqPXa61fs1pDPxGJt2wQvk8ie6PzUydJs59VPZhk/wCDrbn3YSCNST89VHf3njoN06Dlbv52TcRvIXGw1suU+JJMmVsYANr6bplrw9hOxvbZCoLtAALX2O90mJgvsBbQpdgLY4ZrX5/olPc4P0y9EgNGrgbD80CC1wub67IAU0gm6V3mt+IX/NNOcNAflfRLJGluf0QAbQHXuTrzvZO6EXtp5poEkZR6JRku3bLlQARs1xvfzQL8x+Hx12RausdL36ogbBxd6BADhcc19+qGw11DikB7dm315nklOs3rYbFADjHC+W+reiKTWR4OW55pAcRd+g9eSSzQu2IJRYDl7AO9LIy9rdQd0gv7tw70RBugJbYDryQAoPaxxkfo1gJJPMDUri1RnqK6qrpm2fUSulJPibrruIygUU4cQ0OaWDxv/pdYDFsPbIzLGALrq068nDq1dGKrpTUSZI9huVFirTSSFjdSd1r6fh1uRwa3MeZsmRwk50xeWj5LqSOHYyglqpKhueTRrRoErAsOkxCs7V4IiB+a0knDL5S1gYCOatI8JloIBHHTnXcgclhnzbFXk6dPpd73S6Ik1R2UfYw6ACxIUnhXCzjOP0lKQS1zw5/9kalJfTC3ejew+IXQPZXw9lNVi0g7rR2TCfmT+S4Jz4s9LbRF9quIWko8NjNg37VwHyC6v7KWFnB1Dfmwn6rzxxTjbcV4mrJruc0SGNhANrDRekPZvCYeEsOa7fsgV26JfNI4dW/gaiQXYVleMuHIOKcDqKOQAOLbsd+F42K1ZGllTSTGCudC7Vkm3mvR1cU1ycWB0+DyfiuEZpKjD6uPLUQuLHgjmEF1j2rcDSvxeHFqENaZe7MOvQoLxXk2Pa2evGEci3UYiqpJaN5czboihx/sTlebK6xCCRzCMhPosLjuH1wcTFC/0CvLp1LlBjytdmypuJYiBd4UwY/ER8Y+a4479twuOWCU28EuOsx87U0vyXI9IzdZ4nXH46w/fTD8XD9nLndF+3JiM1O8eYWkwvCMTlcDI19vJL9MylliXzJ3zmzbq2w+hOYPcEnC8GfGAXtN1fRUwY22VdGLAou2Y5MrfCFRPZG0ABOds07hF2Q6FEY/Bd8chxPGK7RvQJQezoE32RPIpTKZx5K1MhwRnuNqZslLT1bRrC/K634XaLIFnZyhwsc7Qdeo1/j8l06vwk1tDPA4XD2Eeq5jUZzT9nlPbRX08QdR+fzWc+7Nsb4oDmN1jDjlfoD0P/a3yTcbsovqHAm4br5j5/olObnALHCz7Fp8d2n9EkhzQJGtIvrbo4bj6W8wFBoPxd2Q25chzbf9P4I3R3jLwCbfEBp6/wA80lgv8BHd1aR0P82+XRKjdZ9rBrjoGnY+H8/ogQTJ2hmU5ZGONr23PTz6g+iTLAJh3HXDeRv3fUahJkhJlcaV/Zyu3jcAWvA8Of8AOyZNbEw2qYJqd40uwGRn5hw+qQDro6twLW1FZkA2FULfUXTTcPYwmaSaOLkX5y+Q+Gd36C6U6rpNCayH/wD6SA/LLf6piSsjzD3VklRKRYEAxt/xOu8+iRSJE8sNJDlDWRwsPeDubj15kn8O552ChjtTI2UsIqJyRCxxvlbuXu/M+NuTUU0YpnRvrv6TVO0hpYxoCfDkOvPqeSTOJ2S+7h7ZMQqR9q5uraeMfdHgPqdEi0FG6z3SxEyCD7KHNu+V27vrfw9EqOFoggpQczZftZHH/gt5/wB4kn++jjgjllbTtfaCJri5/wCFmznX6n4R5uPJNVEoma4vJjNb3nBuhipmj9R+bUwDpnuk7WssMz80zR4v7kf0BPqnXGOmwiWa5+3ecmv3R3Wn6EoEOdHFFbJNOe0LfwE91jfQXP8AdSpIWVNfTUzLdixw7o/A3/sfmgBkQCKppqZ9wIYg6TzJzu+jbeq0HDELjWQvcAHBhkeOhcb/AKqiGaqqKme5JqHBjfAOdb/paT6rXcOxtvNLuf06KJukNLktpXhxvsbbeCQ51unU+CQ5+V7Rbc3sg6xcARqfyXOahvF3G5v+iD3BrTbvE28rJRIJN9bBNEjMHDb4bJgLzAvudSNgj0Y4k6a33SXDNYXFwdSCkOcWucbHe+qZJnPaBVim4dnY1wDprRjXqRf6XXKWWtfTqFtfajXZ5KOiaRu6VwHyH5lYq9vGy6sa+J9N6Ni24nL7Fu525dEL2uf5KTe5RXsPFUeuG61yLor25Ir7/qiuTpfQ6JgKvcc10b2U0Tm02IVzm6SPbEwnmBqfzC5vmsOll2jg6gGG8NUMbgWvfH2rx4u1/KyyzOonleq5NuHb9ly5+zb6I43ADca7Ju5Pet8kHfG0aABcp8yOPOdzbk8ylRuDbkn0TVgXl2hsdPBKDwHNGUnwQmFDoeCbXv6JJddxI8k22XNqOSDiQLNFtEWFC3t0zC1kYdsRy69UgHptuktcQ03Iv16IsB9pIA+dyic4AaXPjySM2h315DmlO2bbQA3I6osVC7EN1ta10TddTbXldIMjspOoRB5tc6AmwRYxwSXedeSU8/dNtLHVMsFwTtpulixaXXN+eqBBk3Fud0TdLbfPdENXdQDdG65NrDTmkAbjc2b93mlFxy6m9upSGkBhtpzJKcoqd9dUR07BrI63p1VJXwS3SsiYhh09YyJrQcou7TmoJ4YleRmauotwmGNgY1os0WCI4bHf4QvWhh2qjy55bdnOYOGXNFsqePDhA+Fb/wBwYPupJoWn7qv2yd5z79kOheCGaKS/LEwZ4tPJbc4bG7doTFVgsU8Tm5Bdcup0nuR/k6MGo2MwtR7m5pJiHyVjgOJOfSvoKeXJGSbgeKpscppcLqXRvachPdKjYNVe717XA6OXhzg42j1U1JWaf/ZrDx/6dnyWmwniGtwKBkEbWVEDBYMJs4DwKrc4cxrxzCQ/VqxxZp43uTInjjNU0bvD+O8Mq7MncaWQ6ZZdPrspVfiWHwMNW6WOzW3zXuuaiESghwBHimKhzmsETSQ0bC+gXof5rklHbI5f0EE7RbY9xI7F5A0NyU7ToDu7xKCo2wvkaWsBJQWeyWT5M2TUPijTnB6d27R8k2/h+keLGNp9FPzo869xwR5qmypdwrQO3hZ8kQ4ToBtCz5K3zo86Xtoreyrbw1RsOkTR6KQzBoGDutb8lNz3QzeKXtoN8iMMMYNgEf7OapOdAyJqCE5sjfs9nRF7gxPmXVIMiraidzECjYEoUzQh2iHa6bp0hWxYhaFyzjLC/wBmY9K6Nto6j7Zvns4LqPa+KzfHeGGvwc1EQvNSntB4jmFORJrgvFKnyc0ZGG5owSGt7zf7J/gUeXNmB+GTcjk7w87X8wlPPcY8ahgv5sP8/RIHd7uYlpAv1I5Fcx1BNMjNrNNyQeQO5Hkd/wDshLJmaA8WaHWd+5/oluDgb6E7EdRy8v0KbtlaJLjLtn6dQR/NvJBIqUhgtO37O9w9g28f9fyRuE0jbxTU9SzkJAT9Rr802LxOaWZSw3OU3I8wRr6hNyRU7vtC+WkLvvg9w+ou0/mkxph5JhoMNp3H92o0+SBZXOBHaUlCzY9iO0d8zom2w1RtkxBpHXQ/qmTTwPly1NZNVPOvZRuvf0YL/MpFJiWTtikfFhTDPUu0lqZXXDfFzuXkE0yMU2eGF8k08rg2SRvxSO/A3p/lG+pTj6l0uWkoocgabCKEi/qRoz6u8k5Gx9FJ7vTZZsTe2xIH2dKzw/m55oGCaJuuHh7BFEBLXSt+HQaRg9LC3lc80zC01lS+aduVjwJpQdMsI1YzwzHUjpZLDYmxdhHmnp43jtXH4quY6hnjrv0CelD2/wBGuJJHPEk+nxyH4WeX6DxQUFTvdLNLVSHIQbXP3XEf5WfUlNwyuZTVFY0ASSnsYb7tJsB/l+RRVZLWtpIj2h1YXfjcT33ertPIOR6TVkNICRFSt7zuriLlx8m3Pm5AD9BT9nYBpyMGYG+9xlb/AMoJW0oITR0TGn7wudOqzuCwmpe1zmZQ95lI6N5D5W+a007ybaWHQjZY5X4LgvIhxLnE7W5hGz48xt09EguDQbC/5I3OIbbWw6FZFge8uJIboefgkuGVpaWi42tyRB7S21tbXJJ2SmOOl7bfNMBWgZqLeCSX2Y43uL8wic9oBdyVXxFirMIwmpq3bsYSNd3HYfOyqKvgErdHLuLK84jxDVSA3ZE7sm9AG/6kqrBtqmWuc67nEl7jcnqb6n53S8w21XdVKj7TTY1jxKIsG5F/oivayTmshfRI2sMu30RdTuk5kV/VOhNljguHuxfFaSiAsJ5A11uTRq76AruLbCzR3QALAchyXOfZbhfaVNVikgGWMdhGfE6uPysPVdDLwHX0PguPPK5UfNeqZt+TavAp3dI1uOSTnIBNrFxsEnNmOoy2ROe0OAAvbnusjyx1rgGjmEQNrucb3SXOtcbnYIhcssTcAbIAdHd0N7HWxQLyfBMOcbWuPmlNu8kG3iUhjokJOg3KPUm/JN2A2Om6Ge+mgFr6IEPB19R/3R5r7DxN0xG6533R3Og313sgB3MTpfVG29tXXsbXSMzRzI6oZrADW51sgB1zxbKN+qLMAzTXT5pGbW2wRHvAkA2J0CAFtcS3MdADYJQe5xNzoeSQLXIJ0CWLD4SgBZ1btblZanhDDQ1j66Rtr9yO/Tmf0WfwyhkxGqZA2+urnfhb1W6YzsI2xxtysYLNHQLs0mO3uZx6nJS2okOLUguHVRXyPF1Emq5GX3XpbqOHaWmZvMoZmdVm5sVlj5FQJeJXx33U+4h7DZ3Z1RjJfQrCf7WPvzS2cVu53S91DWNl9xLgUOK0b7AZraFcorGyYbV9k/R8Z+a6HFxWNnbFZbi6OKvHvMI74Xm6zHGfyj2d+llKPxfRfYTWe80LHX1srBrmubqViuGMSDYTG51iNLLTUtUHvALtF4M/jZ31ZYhobE4qE2F88oDRqVPflLA0a3VjhlCGjtHN1WmjwvLMjNkUI2PYXhEcUYLxqgp/aWFgEF9VjhGMUjxZylJ2VQlsj7VV/vTj9xIjru1Bya2NkrKSLIy9Sj7W3NY7FeJDFjFPh7Dq43dYqZj/ABAMJw587hY2sPNTuA0LK2OTNlcDl3So6tkrczDcLCU+MT0PDclXIPtZ9QOeqmRYtPTUFNRwNL6qUXd+6OqW4VmxE4PNF24OzgViKjiV8UwoInEyfecrnD6l7YBmBJO5SUxqmXjpPFIdL4qvNY4fcKL3sn7pV7h0T+3Rdsq81ZA2KR7478KLFtLPtuiDpQ9jmOsWuFiDzCrPfHfhQ97d+EosaiYPF8PdhlfLTa5A7PETsWnl/PRVpGWzRqN2/qFtuJaI4jSCZjD20HeBHMdFjXZZG62AcbG33T/P86LnkqZ0RdoSLusAQQNL87IgHxvJjbmJHfjd98fofH9EA7driQ4a25g9f4o84PdkFjyc3l4+SAaGmszl76PLYG7oZB8J/TzGhTck9MJbzOlopTuS4tB/vDQ+qXJEJSM/xj4ZYSQ4BNh9UQWA09a0HZxyP/h9AkwQl1MyR+dmI07/ABe2B5+ZF0zN7kzuVuLOnG3YRuFnf3YwAfVPBsLriXBZcxFvgY763SgJIQTT4UyAb555A0Dx0upKEwuqamPsqOFuH0oFnSyAB5b4Dl/Oibc6EQPho3Oiow77aqOrpTzDTzKadKa2YMc5+KSDaGEZIG/2nfe/nRTxC2kcyauc2oqvhigYO5H0DW/z1KCkNxs9ziZVdkGSFvZ0dOTrGDu93id79Lnomo3tpYO0D/tZA7I+2oH35PyAHkEp7xVTPkmcZLaSObrfXSJh5kncqK4z19TkDmhzyLkatYB/lbfTqTfmEUOxdM5sTJK10ZcIhkii5uedA0fQerinKGncSInvzSTkmR4G7QbvI83aDwASe0ZPIIYnFlNT3AeebgO8/wBBoOpJVvhdNmHa/C+azWsG8bBsP56IbBclrg8QiYXbFx+X87eisHOdfMBt1TMbQ0WbdoAyjyREkfEbLmk7ZulSoczWIbubaabIpXDJdx8LIi4aAHXckpD+TrX1UgHy0Atz8UHXAGhskE3d8Vra7oB1hmJv4JgG5xHxE6Fc/wDafi4cKXC43ak9tJboNG/XX0W2rKmGlp3zvfljjaXuLiuJ4ticmL4lPWyXvK7uj8LRoB8vzXRgjbs7/TsHuZU30hprtELny8U1nKBfpquk+osdD/JDMdd01nFt0We3mihbh3MbfoUG5pHBrRmc4hoA+8Tsmc11rfZ3gvv+KHEZW3go9W3+9Jy+W/ySlLarOfPmWODkzo3DuHMwPB4KIC72NvIRzkOrvrp6Kc6Q6kjewTBk1Oth4Iu1c4iw0HVee+eT5Oc3KTkx+2pI+He3VGHDc2t0tuowqL6chzR9rYXuNUEjxkPmjzX1Oqjl9m76o+0I/W+9kAPNs4kkpYkIaSBY33KjNmAsLW8UXa65S8Ac0qAlOl+8CbbXRB5Ju4b/ADKimUAgZvGwSmSlxJvcjbwRQEvOOnePRASgaX03vZRhIBcAozIDsR6IoRJa4EDmT4p0kF1w4DqoZqLN+700SmSC2pGqKAlOeCR4cuiDXFxuGknZMMcCNL25p1hJNr2CQx1o73inoonyvayNpe9xs1o5lJhjdLK1jGl7zo1rea2WCYG7DB28jQ6pcPRg6DxWuHE5v+DLLkUET8EwduFUga+xnkF5HfoPAKwLGkKN2s34Si7WX8K9aNRVI8x3J2x50LHJp9FG7kkl8vRDPL0TtCoZkwmF+4BUWThynfuwKxEkvRDPJ0RSC2UsnCVM77oTLuDoOS0OeTohmk6KXCJSk0Zw8HRDYoHg+N7S1xuCtKC/oju8clDxRZSyyRkI/Z1StkL2XaT0VjTcE08RBLifVaBsjhyShK7osXo8b5aNFqZ/YxR4FTU9tAbKcY42tsBZN9o7oiLzzWmPBGH4ozlllLsJzGk7IIu0HUILZJEcmFrsap6IujfIA8C9ll+GMcqMSqqgBxbDE8uLuqqpJ24hNiWNTvPu8d2RgnQ2Sad7sM4UJpRmqqu7iByusf5YORM4aaMa4ur68nNHAezYfLdV/GvEAxPiKnwaLvMY8ZrdbocE4hHgeAVskptOXO05kqoNOzDMUo8UrdZamTOSdfFS3a4IcuKNTx1iceC0uH05IAbZxHklxY6zCsBOJzkGrqQBG07gcgs/Xk8WYxPWz6UlIzQFZzG+KqeSsgbCDNHELNaNgk3Qt/NnTeD8H7dj8XxA6v1GbktHT4gaybLTNAgabZrb+S53h/Ez8Sp445pxHTRj+pZu4raYZNU1dOwMYKWmG7naEhJJLg3g0+i97QONhYpLiU3DMw9yFpLR94pZVosSShYo7I8qYCdULJVihZyQwhqsZxHhIoaozNaexl10+6fDyW116BMV1JHXUr4JR8Wx/CeRSfI48HNZGtcLGwe3S459Lfz4dE0JLdyQcr3HPxHTyU3EKKXDqiSCdtrHQgXGvPyKgvy5C2QEtGp128b9PH59VmaCHlzDmzWF7Xy3BPi3kfL5InujlbeogzN/4jO+0eo1H0Qd20JL4z2jfxDceY5pImgkdmt2b/xRuyH6/wAUAGyKicSBiUrNLZRMW/S6N1Pgkbs1RO+qeNAHvLz8tUMrnC4qp3ecYf8AoUhzXsBJqqtrTvljEQ+dmqaHZJqMQljiDIIW0MJ2dIO8R+6zc/RQcht2j3SsY+4c9xvNMOg/C3y9Sk+8QwHNAxhdfWS4ef8AEe7/ANSKKlqcQc42AY49577kHz5u8tB4BAw3TGpcynp2tLnDK3KbANtrY8h1dz2GidqHe5s/Z9M/NVSjNLNb+qZ1H5NHM6opqmHD81NRESVLgDJK43DfF5/Jo/1S6OmfSs7uZ1XP3ml4u4k/7xw/If6oKDp6QZ20kbLNjsZba2tq1njvc+JC02GUrYbv2JJ1J5fz+vVRMPoGQxtja0Eaue+9yb7m/Un+KsC/KDl/LYLLJLwaQXkkPdfS+6ae4XuDfxTDpj+LcdE26UDu3NgsTQec+5J1N0lz3X3Fra2UeSaxuSSDzSHTgAuNhfSwToCSZMvO99El019zdQ/eCTm2aBzVXjnEEODUb6mQ97Zjebz0VKLfQ0rdIpfaRxB2cLMKhd35bPlsdm8h6rnwf1RV1fLiFXLVTvzSSuLif55JntF2wjtVH0WjgsMK8skdpdEX9CmO0Q7RWdfuof7RF2l+aYMiNmaV7WMaXOcbAAXJPRFEPMiXRU02IVcVJTtzSyuDWj9T4BdmwejpsGw2GhgOYRjvP2zu5uPmVleE8CZgcBqKnKayUWdz7Nv4R+pV86vbawK5M09zpHha3V+69q6RauqASfPYckl85aSb3OyqRVtNi5wJ5C6Sa1gFsxNzewWO04LLbtrC5dcjcgaBBs7XEjdUz8QabgkAJH7SjaLB3n4p7RbkXfbhxyk6DolOqbaN+aojizLb63TTsXadS8AdLo2MW5Gg7cbZtEYqWNPK6y8uOxMN84v5qNJxJE295B809jE5o1wqm5iXH0Q98aNQ9Yd3FtOw96VtvNRpeOKJl71DT6qlhk+kT7sfs3wrW23H8UtuIxgaG/Ldczk4/ohtLfyF0yePmPIEcczvJqv9PL6J9+P2dU99Y/cj5p2OrbcWI8rrHcJVA4hqAypr4MOYdnStLifkuv4F7OcLmY2T9tipP/ttA/NL2WweZIoaY9oBorvC8BrcTcBBF3OcjhZoWxoOEMIoCCITO4c5Df6bK9aWRsDWtDWjYAWAVx0v+4zlqPoqMH4fpsHaHN+1nIs6Rw/LoFYk9U8XtPJINidl1Rioqkc8nfLGz5JOvROadEVgqIobuRyRZvBOmyKw5hOxUNFx6IrlPEDoismmFDeZyMOd0S7IIsKE5iUYujshcJ2IFj1SJaiOnbme4Cyq8Y4ggw1hAcC/oFj6rEq3FHkkuYzkAuXNqow4XZ04tO58vo1NfxZT092xkOPgqWo4vqZCezbbzVWyged2lGaIt3C8zJqsk/J3QwY4+CQeIK551ksgmo6TNyQXM8k/s1qH0cg4kx17eHqfD6K4iNs71o/Z26bE6CSql70ULC1t+ZCqeNcOjwnhyioIY808oGw1tzVvwbXswH2eyTOF3OBFvFe//DPn498mWNdM+pqGxAvvORYeasuKaqeaSiFU0RMiGl9NVmDi0uGSdu0CzpDIR4lN4xjdXxM9vatfdurWM3KilEzbHZsfno/eoxPank0NullUQTSVf/lIQyMfeIVzwzw1NjUrszhGWaZJBrdW9Rwli+CytqX00LoQ69mOFvkhq+SXF9lZwtHUR4izsHNc++ufYLsdLimG4dSxuxTEWySkC0bNh4LM4di3B1VAxlfTe61IFiWixPqFYwVPA0UrS2Zr38s7roSrs6MXC4NFT8SMrXdnQUry3bMRYK3ZnyAvPe5qroMYwglsVKWNvsGhWjjzDb3TXPJumH/eQuOqQc34URLvwj5qqKsduOqF+jkzmf0b80eZ3RqKCx7xukklo3SAXHogS7mW/JJoLK3GsPixOCxIbM0dx5H0PgsNLTyU0z2dm7uHVuxb4g/yF0aRmcamyz+M4TO8maBokIG3NTtKUjJiBzPtad4DRuADl9Ru38kzNPAe9UxOi/8Acbq0+o/0UmR9pHA5opWjUA2cPRMPkzOuWBxP3oz2bz6bFTtKTGGwUs+sVSx3+E/kkPw2K+Z0trC1xGAfySpoaaTWXKDf/wBRTgn5hRxR0IddrsPBvplhJP6pUOxwT4fBIPtBPLtlb9o75Nv+ieM1dXu7FjXwtOmRljIf0Z9SijNPC0RtZUTH8MbBE0/l+RUkOqS3sndnRxHaKH+sd+v5BKhoTFRR0NmRsZLPfSNurIj1cfvO/k2U+hpXXe/OHyP1fK7d3+n5+STS04De8wRwjSztb+Z5+Q0S6jE44e61zSBvfmeqiT+jSKstWSNgjysdcDfxKZlqm3Jc4E2vvoFnZ8da29nKBNxAzcv+qy2tmm5I0z6ttz3rm3JMPrg4AueL9FlJuIowLZxblqoE3E8TRrIB6qljYnkRtHYhbQvuTyCYdXtHeLhe6wk/GFNHfNMxo81V1fH8TQRTtMjrbnQLWOnm+kT70fs3+K8Qw4fCZpngAba6k9AFzTG8fnxqrMsrrMboxl9GhUtfj0+ISmWolzHkOQ8goZxAdV24tK4muPV4sb3N8lt2w6odvbmqY4geQKL3yR2zSVr7DNv83j4Lg1Hii7e/NVkfvcvwROPopUWF4pN8MNh1KHiS7ZD9Vb8EyHPO8MjaXOK1+AsoMFAqJpGS1ZHxco/AfxWQi4expwsJHMB5N0T7ODMUlPfmlPqVnPFF8bjny+o5JqkjcVHFVON5mC3ioM3GdIwn+kMv/aVBD7O6mSxdnPmVYwezKR1rxE+ZWSwY15OZ5sj8C5OPKNg0mBPgFHf7QoAO4JHHwaren9l5FrwD5qzpvZiNPsGp+3iRO/KYyTj6Z/8AV0srkw/jHFZT9nRn1K6dT+zRrbXgb81Ywezdmh7BnzT/AG11EP3H2zjRxziGf4Yg0eSTn4kqP96W36NXeaf2dwgawN+YU+DgCEb07fmE/ciukhbJeWeeRguP1Hx1MvonWcF4pP8AHPOfUr0jBwRA232DVOh4Qgbb7AI9/wChe19nmuD2b1cmrzIVZ0nsudcExOPmvRkfC0TT/Ut+ilxcOxN3iH0SeaTKWOKOCUfsvaLfYj5K8o/Zk0W+x+i7XFgkTdoVKZhrBp2SzcpMr4o5Vh3s+EDgezt6LX4Tg01DlyFzbdFrW0DBb7PZPMpQ3ZhU7Ww3IjUc1TGAHPcfNWkdQ4jXdNMhA+6U4GW+6VpFNGbpjwfdHn6hNjT7pt5JV/AqyKFdoDyRZ/BJ9D8kPQpiFiRDOkX/AHT8kLn8JRQWLzDohcFIufwlC/VpRQrFXCGnRJzfuuRZh+F3yTGOGxCoeIseZhkBY115DoAOqn4piDaClfIQQQOa57GZsbxEzyElt+6Fy6nNsVLs6dNh3Pc+iRRUVRis3b1BJLjoOi1eH8N9wEtU/AMHaxjSWrUx0zGMAsuPFp3k5Zrm1FOkZCbB2RNPdVLWwNjdoFt8UyMYdQsRi1S1rzYqMmJRdIeObkR4g0FBQWVoDtSgsXE1s5Hi/HVJiOPRkU/aQRQ5ASNLlU0uPGOmkpL5oHOLsg2Gt7Kq9yqqunBpIgAD8RG60GE0lHAWQ47TOiiI+MtsCV6rUpco8mLS5ZQNwLE66E4l7u+Skab2B2HWyewitdh+Ie80zWHS2VwWzq69lJhRw7BJmzUrzY3GYhvRS2Y3wxT4M2lrcJkZJa3adlufNaUkjOTvogzwGeJuJwwVDJSLuDGmx+Sbhx6GrkbFiVVU9k06sN0/g3Hz8OnNHTQCemd8Icy5CtsLq8LbXvrcXw2VrZToSw2CTX0Sv4LPC6vgdrW3bFn6varn3LhXFS0RUsDzyIYs7iODcJcQSWw+R0Ex2Een02Wl4Z4UrsIDbSdvDyzAXS5N430WtJhNBQMHZQhoG2ik3zi7TooOP4j7u+KljuJHnUDkrCB0cUMcbnXeRqLpo0tIQQPFNdo13wm6GNV8WH0T3uJGizcfEbPdyIheZ+jRzTsHKjR5wTa4v5pMkrYyA42J8VBwunqGU7qqqdodbFVMGKiuxdzXSNDGH5IbDcjSF4H/AHSS8E9fVHE6OfSK9k1VvjpGF0rw3wJTQ7FF4HJEZR4KHS10NW60bs3kpL6d3T6ppp9CTIddh1BiQtU07JCNnahw8iNVTVXCERB92qpG/uTd4fPdaP3d3T6oe7O/kp0OzDVGBYnQgmON0zekLr/TdVM9dDSvPvjm0rufvI7P8yF08UruYKVLh4njLJY2yMP3XtDh8ilsQb2chqeNcBogS/F6XxFOQSf8IJ+qoav2sYRTOd7lS1Ezju9zMt/nr8117EPZrw5iRJnwalDj96NnZn/lVJUew/AZL9h20HQEhw+oVKEPKFvkcjq/avW1Lj2dI+3iVWzcdYvP8FLa/muvv9iLYiTDNFIOhYQUkeyeoh3pwfII/bXUSlvf+o4tLj+P1GzMvk1R3y8QTnV0o8hZdzHs6fEe9Tn/AAp5nAbG7wu/whNZYrqKF7Tfk4H+zMbn+J8x8ylDhbFJfiLvUkr0FFwXCPuW9ApcfB8TbfZ6eX+ir9Q/AvYXk88M4Jr3am/yUiLgKrd8Wb5L0SzhOIDSMX8Qn2cLRtH9UD8kfqJFLTxPPcPs6md8Qf8AJT4PZtf4mOK73Hw1GP8AdgnwUhnDsYH9X9Uvfl9mixRXg4bT+zaLS8RPorSm9nUDAPsdv3V2ZmBMFrxBPswZm2RS8rNFCKOUU3AsLLWjt/dVtTcHxNA+zJ9F0dmFNGzAn24c1v3dvFTvZVRMJBwnF/wlPh4TiFvsh8lsm0YtbIL+aebSgHVgSti4MpDw1A0/CD4KZDw/TtOkfyC0jacX1YPNONhFrAAFIlsoo8FiaNGfRSWYTGLWYrYRc8rdE6GDo1FENlW3C2t2YPon2Ye3bJ66KwDAOTT5hLDRpZrE9pLkyGzDwOX0TraIaaD5KUG6bNCMXva4HqnSJbYw2maNxb0Tggb4J22ujkeXU3N06QrYhsDfD5JYjANkdvE/NKAuNz80UKwBo01R+v0Qt1B80dhtcIoVgH9r6Ix4O+iAA5n6o8ov8X1TCww7976I731zIrDqPmjy+vqihWHf94o7+JRZdN/qgGDcBOhWHfzQO/NGGow0W3HzTQCb6o7jmErKPBHa+ydCG9BojH86pzKNtEMo6hOhCPqhsE6B4BImcGRPdYaBDAwnHGJue9tIx3xGxSuF6IAtJCoMaqTVY3K4m4YbBabh+obG1q8TLPdktnrqOzGkjoWHsayMeSk1FQ2Nh1CoocSayP4lUY1xB2THWeuxZlGNI4fablY5j+MMaHDMufYrjILjqouO8QOkc451jq3FHSPPeXOouTtm6+Ko0QxfvfEgsiK9wN8yCr20G5lpHwzVYdhQ/ZtbBJks4tkbe/gqriDiiXGaSLDZaRkbti/kFnuGsegoJ3DEKiqfS7CMPNk1jGKwVmKiSjY5lPsAV2uR47laNpw92nBzGVszaerpHbx/eaOoW5r+M+C8bwSRj4Yg4t1YRsuNYvWRvomNje8W/e0UCirIAMsz/VDfhAslcHQeCeGaypr5cQwpkL6djjlZJuQtNjPGkLgcIkwwsrT3QxrbgrnuG49iGBxulw2rd2J+7zJW74UoG0lI/iLGyH1sgzjPqWjkAg0hI03BvB9LhtOMQr4I45nDNrZX1XxDh8MDyyZgy9CuaY/x0+oo5JZpDDENGgu1Poslw8MR42xQ0NNJJFT3vI5u/kndFudcI2MWOPxbHnupmmYtO41AWwpKd9I11biE1uYaTZNUuFYNwDhhe8sD2tuS7clYbEMXxjjueUUWeGgj0Mg0zeSVUO6GeNeMBileKGjcZNcth1Wq4O4TdFTsra0gG19eSyXAXBLpMelqalwMMB58ytN7QePIsKgGHUDg6Qi3d5J3XLJX2x3jLiVsDRQUBMk7+61jfzTHCvA1af6VXPIc/vEdEx7MOHX1pfjWJOL3v1BdyC0/EfGtHh8LqSlLXzfC1oNzfyS75Y++WNYpjOG8NwFhlbnAWCkx2v4txAU1I0iK+rvBR+IKCqqA2avLhLOdG9LrecFYThfDWGtqJ3gPIuS7clJpvgTbbLLh/hoYZTNkmdrubqVVYnQwvyGZt77Kjxniarxyb3TCbhmzpPuhN4fgtNhn21ZMZpzrd2pv4BO1HhF2aumjjqmBzNR5KQKADkfko2EdvNbIyQR8ri11oWU4yi972WsOQbKkUH8kI20HgPkVcCEeKMRDoVptFZVNoB0ShQjoVadk2/NH2bfFG0LK0ULehShQgcirHsx4lDsx0KNobiAKFp3Z80RwyE7xg+iscguhlA/7o2oFJlYcEgd/uwPRIOAQ32HyVwG+KGXofqpeNFLIymOAxAfCkfsVjdmhXoHUj5oZR1CPbQ/cZQHCQBoG/JEMMsNGNur/ACNPRF2II5Je2P3GZ79n5fuN9EPcf3Ar807TyF0k03gEbB+4Ufuf7g8kfuh07oHqrk01zsEXu/7oPolsH7hUClc0/CEBTn8I+atvd9Llo+SHu/W3yRtH7hVin02v6pQg01a0HzVgacORinG97nyRtDeQOxA0tZKEOnw3U7sAPPyQEI52PojaLcQxF+6CliMD7oUsRC3JARhG0W4iiMfhHmlNjB6KT2eqPs/EhPaTuI4i1Gg+aMR+Sf7MW3+iPsr7Eo2hYyI7ckeX91O9n4lHk/eKNorGgPDZGGabBOhh6k+iMNI/7J7QsbDdfhBQt4BO5OaO3iihWNZb8glBn7oS7dCUYB6/ROgsbDTyaErKdrBLy/zZGG/zZOgsQGfuhKDetglBKHmEUKxAB6BHYk8krwR2G31TomxvLYXs1KsbbBLsEdrDkih2IA56fNR8RcW0ch8Oql79FFxQXoZNtlM/xY4P5I5BNd9bM7mXlW9FUGFoUF0P9IkvvnP5qS2M5bBfOyfJ7jVony42+NhAKzGM41JJm7xU2qicRos/X0sjidCtoSRzyRQYlWveTqVSyzuururoXknuqrqKJzfuroUkZNMhmcoI3QEckFVkjVdj/DtFLJBS4e2fKMrXnYHr4qHw5QNxmvLG0zpc+tm6ZAqKWjfVVBZExwcNLEWN1cYbidXwsDqIpSOa67TPH88k/EuGa9+JxYXDHeWQ3Db3sOpWpxn2cYZwzww6oqSZ65zb3J3PQBVXBvGTaGWpxbEWunnfs617DkAqXFuO8S4gxd0s+Y05daOLomkkWqRX4IzGq2tbT0VK+R7XBx00C1GN1XEk0tNh0pLBoOzadz4roOFVWF8K8JOr3CA1MjbmxFyfBZ/hd3vdRNxHiUsb5Neyj+6wIdMvY0iDjnBxw7ABV4pUAzBt8t9B4K49m+I4fgGDyTU7DLUEFznAXN1kuL8cquJ6kmR7m0rHWY0GwcepUvCcdbgOBPZFGxziCAOqlsF2Sqiuxj2g8QNoD2jYs/eZ+FviumY2KLgXhb3eKNva9nawGpXJuD+NpeH6mesfCx8st3XGnormTi+PiNstZi8oZYkMjJ0aP4ospNEHBOLMVqw/DqCE9tKSXP5N81X4vh09FiMbauTtpZDdx5lWPDuPYdg7qmoAbnlNwSdhyUd+JQ1VXPiFVI3tCe6CdAFE3wJp0dD/ANtqLBuGRCxgifkytA5myz3s2gpsQxKoxjEnBzg4lubksXi3EMWJSMaMrY2nWx3UCv4yFDSOp6J+Vxbl7uyFKyoRc3SOqYjidJxFxG5sTXSUlL8RaNHHos1xNxFDVYqyljfJ2TCA4DQeSxuB+0VmDYY+mMJfK7UkG1z1KiQ4rLWTmpcyxcb3Sk2lyLL8XR3XBIaito44sOYyK43PJarCeEGwOFRXVHay9XHZcp4M4jxXuQ074mM6nddSoamtlDTPMx3k6yuG1ji7RqIpqWmAZHy6KVG8SC4VZTmNrRfU/wBpTYpHW0iNvAroix0P5fH6o7BNiaS/9SfmjEkn/B+qqxULsOf5oWH8lN5pjf7JvzQBl5sb807Ch3TwQIHgms01/wCqZb+0jPa20aweqLChwBvRCzeib+2/DH80Y7W/wstz1RYULBbfZK32ukDPf4GfND7Tk1qLHQr1R38U2O1/Cz5o/teTWfNFjHL+KF/FNt7bn2YHqgTLf7iLAcB80NE39t1Yhlm6xosBZ8kOWxSPtv8A20LT9Y0WAqw6FDL4JJE/IxowJuZZ6IAGU9EMqAEt/uWQtN+4gYZaitrzCDu0A0yFGO2tezEhAyeKGXxQPbfuIAS21DEAHkQDfEIrS9GIDt77RoAXl02uiy/uoDterAld/q1ACcuvwoWtyShnub5bIxmtyQKxFvBHlPRLF+bR80dx0TCxFj0Q9Eq9hsLos37oKAsK9j0R/NEXdI0eZ2ncA9UAHr0KO/gURvuG/VJzSfgb/iQHIu9uRQB/dKbD5ecbf8SPPL/wx/iRYUOA+aMHwPySM7rDueeqLPKL2jb4aosVDlxfYo7g8imxJLYfZtH95ASSG/cH+JFhQ4CDuE1VtElNI23LojEkvOMf4kC+UtsY26/vIfQLhnL6uLsa6ZpGoeU5E0FP8UQvpsUc9zcoeotPKDzXzOeLjNo92D3QTHX0ofyUSXDA/wC6rWNwcOSfZG09Fm5NCozMnDzZR8Cqa7hhzRcN0XRYoW9E1VUrHjZZLPNSKcI0clmwBzSe4guiy4XG4/CEF2LOYvGjK+0T2eQ8PTvxShY0RuNyLDulcWxjtsSqi6V2ct0uAvSmJMxXi/CwDSmNsjRmDlgcR4CbQSfaRgE76LsjlZxS06kcmirpsMpHQNhz35kbKFTVLu0zSADW660OE6d33GuVfxBwJTup+0gjDTbpYrWOfwZS0tdGGrMVfUQMjdKSxuzbqHNxHWQ04p45nCLm0HRaLEsOwyiwYxvjd2oHxW7zStjgHsrwLifh1k9OQZy3MJGHU+YW8ILsSm1wzksWI1Mrg+R5yX0Ct8RqZnYaC1j2NI+K2h9VqGcAydvNhkwDXxGwcRYnoVf0OFOqMNmwj3Rona22oux/im1bM91ys5JC+tZTdp3i07HqpElFikVJ7zUwythuLuB2810COHCqPDZ8MxGmENazTJyPQhX/AAoykxvAKjDq2MMdYxkubYkcim4ol8s5nRcPYlV0DqxjHvjaL6HW3kqtwxCrlFO3Ymy6phdfLgDpMDfC2UNH2UoFwR4rNYmBhteXmkdTzE52m3dKzpWS1wZqu4ZxPCTB7zGTHObNc3a6tJfZniYoRXNiL43DNYamy6bQPouL+H2xPDY5WC+n3HDoneH+J6ikLsFxGnYXMNmvaNHdCqcV2i4vb0cTh4cizm0d3jkequcOpmmRtI6EsedACFvMdoX0mNtrXYa/sXHvljbg+K0lVw/guP0MU9ORFUMF2vbo5pU7d3bJabfJUYTwHjENIyekMZBF7WW2wWCvo4Q2pib2g8FUYXxRi/DYbTVcTKmIaNkjFjbxC1VFxzRVDA6aEsv1aqjGK6LjwPUr6ySYWhIb1K0lMXZAHgX8lBoMdoa2whezXorMd4XGy6IJdpg2GAEDZJsUWXVaEixbqhok5UMqBitOqAsk2KFvFAheiB80m3jdAAcygdCvUI7jqkZR1R5R1QFCgR1CAcEmw6oW8UhiroAhJy/vIZf3kDFaIXHik5f3ihlH4igBVx4otDzRZf3ijy/vFAB91DQIW8UMp/EgArt6FGC0dUMviULfvIAMEI9+qK37yFvFAB6dEBYdUMv7yAb+8UwDuOaO4SbeJR28UAHcIIrDmhYIANHcJIDULBACrhC46otENEAHoUNOhRAjohcXQAd7ckdx0RXCF0CFadENEm6LMEALARgBJuEMyAFWR2HRJzIZxdAhVgeSFh0CTnCMOaUCD9EAEMw6o8wQBmeM8J97ojNGO+zULnkVVkNidl2aaNk8TmO1BC5Hxng0mD1pmjb9i88uRXla/B/rR6Wjy8bGSKasB5qxhqAbarFU1eWEXKt6bEQbarymjuo1cMt+aeNnDVUVLiDTYXVtD2sjb5SB4rJpIVCjC0oK8wrh/wB9iEkspbfYNQW8MM5K0jCWaEXTZohSUtHTZQ1rQ0LlfHdXTyVPZxkaHkq3iz2whsToqZ4BPMFc3k4ulrZ+0kfcnqvVklN8I44px7Z1jg3h6PFJQXi4W7rfZ3RVVKWdm29tFz32WcURe9tilcBm2XdoZGSxhzSCCFtg08MlqRlmyyhTR5o409mXu9QY3ttG4mxssnhFdXez/EmUtM974JDqwnQeK9McfYfDU4ZIXAXAuCvOfEOEe/zFzKi0kR7pJ1aVnG8c3jHNb470DiTHcZ96ZicNHI4EauZrp4hVFD7RnYfi0UssZa0nvgjUei0XCfEMxn/ZWMRR5m6Bw2cOqv8AGvZrheOwOlja0PIuCNCF02c9N8lFxJT4ZjlbQ4wwsuLF1tnN8Vup+G6PEsCE+HFsc2T4mbrinEGCY3w9E6nDZX07Phc0beYUjgj2tVmByNosQzGIGwdbl4qVIN1dldX4ji3DPE5diUbnsDrG40c2+4Xa8Kw7AeOcIjc5sb3OboTuqTG4sA47wwuY9naOFwQdQfBYWgqcb9nlX9mHzUV9wNlKaQdGpx/gis4SqO3wqWTsye9HfQhFh1O+tayqYR7xGb2d+Xkttwxxbh/FlEwzvYXEblO4vwc2MOrcMcGyWvlGxTS+iq8jnDnEOHYkz3HEIGx1DNCx4/JWGMcHUldAZKA9i/kY9FzTEO37cmeN8NRGdHDcLoHBPET5qZsNU7vDTN1VqS6YGLqeH+IaCqtUgVMAPxAWcFp8Dw6GpDWzRvaedtlvnMinbcta4EKO3DaZkmdjA0+CHjBIYpcBpacB0YI8lZsblaBdEDlFkd1rGKXQBoaIkasVAQRoapDoHoh6IaoapiB6I7BDVDVAAsh6IaoapWMHoj9EWqGqYAuRyCP0Q1Q1QMHoi9Edz1RIAO46IXCKyABQAeZC6LLbmh6oAVoUNOiK3ihbxQAfojvbkit4o7IAInTRGhZBIABAmyLREW3QArMBzQDrlJsjsEAHogSERRFAB3CFwkoXQAq6GZIJ8Um6AHM4RdoE0XJsvASCiQZWjmiM46qI6RNmZFhRO94HVEakBVrqiyafVW5qdw9pa+9gc0RrAqOSuy81FkxXLzUuZSgaT30IvfgOYWTkxm3NMOxp191LyD9s2fv4HMI/2i3qFiDjEhPNO01bLUSZQ4+il5qKWGzZftFvUKBjFLBjVI6GRocbaaKPDT9wE/UoSVbYARntZYT1N8UawwNO0znlfwrPRTO+0Ajvp1UZlKId3k2W2xGrjqWFoaCepWIxamrIHOfERlPJefKHNo9CE7XI9TVIgnaSdAtTS43C2MXkBPQLmhxJ0byJNCOqUzGww3DlzZI2bUjsuF8YNo2ZXNDm8tUFymHiMWF3oJRnkgqTMpYISdtHHsQq6l8hLg5CjqJQRcFdcqOAYHm4iBTDOAImu0iC9VZonnvGzO8M4pPSzsezMCCvQvB3HEktEyOe+YCy5thnBsULgcgC2uFYfHStFgBZZy1FO4le1apmg4ixd1fTuYLhtlwfjanmp6rt6VxbIDt1XZK2QCEgHWy5hxRRVFTUXjjLhdZYMkp5bZWSCjjpHM8WrMTdLFVQscyWI381tOEfanMI209cxzHDTvJLsDqJWgOiPqFHl4SdKB9iQetl6p5yjRt6jiSgxKK0rGuaeZ1WD4v4Xw+tj95o2NDxrdg1U+k4cqomhveIVlHglU1mXK4g8ihopq+zJ8ExnD6wduXNsdLHRdVmfhtfSiKWNpuN1km8N1DZMwisrKnwitBtZwCzUaCKop5+F34XXGpwmR0LSbljT3Suk8L4tUijayqNyBY3KoIMKqwQDcqzp8Nq4wA24CajQ6SLbEMKpMU75aGv6pWF4PDSb2DhzHNN08FU0DNdTYmSje6tIKLeGo7NgaDolms6Kubnsj7y0TFRPFWTzShVHqq7veKMZk7YUWYqOpShP4qtaXeKcaXeKdhRYiXxShKoDS7xTzCVSYqJYeDzR5lHanA4piodzIw5Ngo8yYqF38Ed0jMjB1QAq6PRJzIXQMMobIr+KCADuhdEEaBgQRIXQAe6FkXqhzQAaFkNEAUAGEaK6F0gDQRIJgHZBFdBABoeqK5RaoAO10VkNUeqQBWRFqOxQ1QAgtKRYp6xREJAMOam3NKklqIsJQBDc1MuYVPdGkGG/JICtfGVHkjKtnwX5JAoy82a0uJ5BRJFJlBNC49VX1FK/wAVsjgszv8AcuHnoodTh3Y6SMssrTZomYqWne07FR3ns/iWnq4G6hjdeqrn4O+Z1y0rOT+jWP8AJStlMjrDQK2oZGxAHZSIuHyzUjVPHCH22Wbxt9lrIkFLi7y3K0myhSVDpDdzrqW7CZOhSDhUnQqXjoe8hOfoq6uLy0gC6vDhMnQpLsFe4WLSp2FKZy7HqWZ5JYzVYurnr6Z5vG4hd9l4VE27PooU3s9hnNzGPkoeP+DRZV9nBf29VR6GN4QXcHeyumedYR8kEvbX+0fvfyXVLNHM0ahShEzouZUnF/ujwyQ2stHRcXQTNHfHzXPODQJJmwYGtGiM1GRUcGMxzWyuB9VYU7XVRFtlzu26Re1LlkuPPVvtyUoYHE8XcwEp6kh7ADRS/ebL1tJiUI89nDnm5OkVp4eh/AEP9n4vwD5K1bVBONqGld3BzclN+wIgdGBLGDMA+FXQkaUfdKqkKynbhEYPwBPMwqP8IVkGi6UBZPahWV4w5g2aEttIByU+1yiyJ7UFkUUwHIJQpx0UjKjDUUgsZ92HRH7sOifslJ0BG92CApgpNtELIoQwKcJQgHROgBHZOgsbEQCUIwEtGnQrEBgSg1GEaAsKyGVGggLBYIaIIWQMNDRFZFZACvVC6TZBAxSNIuULoAUhuEm6CAFIXSUCEAK3QsisgEAKBRhJCMIAUEaJAJAGgiQTAOwQshZCyAAj5IWR2SEEghZHZFAFZFZKQsigE2RWS0Da19kDEWQyInzsbtqVHNRI82GiiU1EcYt9EpkBkdbYLQYXRRQQh7WjO7cqhoyQbuN1dUlaImZHC4WeHMvc+XQZcb28E2eJr2G4Fws3jFMHtsOquajEWOYWs+aq5n9o65WmdRnNbSMNxXJRNwzMbkJ9mHsbyCscoRaIUEi3Nsg+5t6Ivch0U75IJ7UTbIPuQ6Ie4N6KcgHI2Ie5kL3Bv4UYoGj7qnIA6qdiHuZDFC38KWKJo5KWChdG1BbI4o29AgpN0EbUFs8y4h7Nq+eQuaTqjoPZzicLhme6wQQXFKKOyM2bLBuE56a3aEmy2VBR+7sALeSCCzjjjY3kb4JpPgmX3OwQQXQkYtjdnJ1geggtUjNskszJ5t0EFoiBweKdaRZBBUhBghHcIIKhAzBGCgghCYL+KF0EExWHcIXCCCABdHfxQQQAdx1QugggAXQuggmAYIQBCCCQB3CCCCADuggggdg0QFkEEAFohp1QQQMGiGhQQQMGiPRBBIAhZHogggA0AggmgBdK9UEEABGgggQEY80EEAGgggkAYAR5CeRQQSboYRaQhZBBNMBEkoj8Soz5HyHdBBRJsaQbIC7dSY4GNGo1QQUuKfY7aHgGt2RhzkEE1FCtgsTzRhiCCoQeQIjGEEEWAksCSWoIJoQWVCwCCCADAR2QQSYw7IBqCCKEKFkEEE6BH//Z';

const CONFIG_NAVIDAD_DEFAULT = {
  titulo: 'GRAN FIESTA NAVIDEÑA PCM NUEVO LEÓN',
  subtitulo: 'Convivencia Oficial • Salón El Palacio de las Rosas',
  empresa: 'PAPEL Y EMPAQUE PCM • NUEVO LEÓN',
  fecha: '06 de Diciembre de 2026',
  horario: '12:00 p.m.',
  lugar: 'Salón: El Palacio de las Rosas',
  direccion: 'Av. las Américas Nte. 402, Valles de Linda Vista, Guadalupe, N.L.',
  programa: 'Fiesta Navideña oficial, banquete de gala, música en vivo, reconocimientos y Gran Rifa de Fin de Año.',
  mensajeAgradecimiento: '¡Te invitamos a nuestra Fiesta Navideña! PCM • ¡Te esperamos con toda tu familia!',
  videoUrl: '',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=El+Palacio+de+las+Rosas+Av+las+Americas+Nte+402+Guadalupe+NL',
};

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
  const [solicitudesSurtido, setSolicitudesSurtido] = useState([]);
  const [subpantallaAlterno, setSubpantallaAlterno] = useState('CATALOGO'); // 'CATALOGO' | 'CARRITO' | 'SURTIDO'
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
    const yaEnCarrito = carritoSobrantes.find((c) => c.id === item.id);
    if (yaEnCarrito) {
      if (yaEnCarrito.cantidadPedida >= item.stock) {
        Alert.alert('Stock Máximo', 'No puedes solicitar más de la existencia física disponible.');
        return;
      }
      setCarritoSobrantes((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, cantidadPedida: c.cantidadPedida + 1 } : c))
      );
    } else {
      if (item.stock <= 0) {
        Alert.alert('Sin Stock', 'Este ítem no tiene existencias disponibles actualmente.');
        return;
      }
      setCarritoSobrantes((prev) => [...prev, { ...item, cantidadPedida: 1 }]);
    }
  };

const crearSolicitudSurtido = () => {
    if (carritoSobrantes.length === 0) {
      Alert.alert('Carrito Vacío', 'Agrega materiales antes de generar la solicitud.');
      return;
    }

    const nuevaSolicitud = {
      id: `SOL-SURT-${Date.now().toString().slice(-4)}`,
      fechaHora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      solicitante: usuarioActivo ? `${usuarioActivo.nombre} (#${usuarioActivo.nomina})` : 'Técnico de Planta',
      items: [...carritoSobrantes],
      estatus: 'PENDIENTE_SURTIDO',
    };

    setSolicitudesSurtido((prev) => [nuevaSolicitud, ...prev]);
    setCarritoSobrantes([]);
    setSubpantallaAlterno('SURTIDO');
    Alert.alert('📦 Solicitud Generada', 'El pedido fue enviado a la bandeja de surtido de almacén.');
  };

const confirmarSurtidoYDescontar = (solicitudId) => {
    const solicitud = solicitudesSurtido.find((s) => s.id === solicitudId);
    if (!solicitud) return;

    // DESCUENTO AUTOMÁTICO EN EL INVENTARIO GENERAL DEL ALMACÉN ALTERNO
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

    // MARCAR SOLICITUD COMO ENTREGADA
    setSolicitudesSurtido((prev) =>
      prev.map((s) => (s.id === solicitudId ? { ...s, estatus: 'SURTIDO_Y_DESCONTADO' } : s))
    );

    Alert.alert('✅ Entrega Exitosa', 'Materiales recibidos y descontados automáticamente del stock del Almacén Alterno.');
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
  const modificarCantidadCarrito = (id, delta) => {
    setCarritoSobrantes((prev) =>
      prev
        .map((c) => {
          if (c.id === id) {
            const nuevaCant = c.cantidadPedida + delta;
            return nuevaCant > 0 ? { ...c, cantidadPedida: nuevaCant } : null;
          }
          return c;
        })
        .filter(Boolean)
    );
  };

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
                <Text style={styles.cardModuloTitulo}>2. ALMACÉN GENERAL & INSUMOS</Text>
                <Text style={styles.cardModuloSub}>Catálogo en Tiempo Real, Carrito & Surtido</Text>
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
                <Text style={styles.cardModuloTitulo}>3. ALMACÉN ALTERNO (SOBRANTES PCM)</Text>
                <Text style={styles.cardModuloSub}>Remanentes de Proyectos Fuera de Catálogo</Text>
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
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#071224" />

        {/* =================================================================== */}
        {/* BARRA SUPERIOR DE NAVEGACIÓN UNIVERSAL (PIZARRÓN PCM)               */}
        {/* =================================================================== */}
        <View style={styles.barraNavGlobalUniversal}>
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
          <View style={styles.cintilloUsuario}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cintilloNombre}>{usuarioActivo?.nombre}</Text>
              <Text style={styles.cintilloRol}>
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

        {/* =================================================================== */}
        {/* BOTÓN PROMINENTE DE AVANCE A ACCESO CON NÓMINA (PÁGINA SIGUIENTE)    */}
        {/* =================================================================== */}
        <TouchableOpacity
          style={styles.bannerAvanceOperacionesPizarron}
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
        <View style={styles.headerPizarronContainer}>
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
              <View key={anuncio.id} style={styles.cardAnuncioMural}>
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
              {(ordenActual?.ejecucion?.materiales || []).map((m) => (
                <View key={m.id} style={styles.filaMaterialAsignado}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.materialNombre}>{m.nombre}</Text>
                    <Text style={styles.materialCodigo}>Código: {m.codigo || m.id} • Cantidad: {m.cantidad}</Text>
                  </View>
                  {esTecnicoCasado && (
                    <TouchableOpacity onPress={() => eliminarRefaccion(m.id)}>
                      <Ionicons name="trash-outline" size={18} color="#EF476F" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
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
    const tituloPantallaAlmacen = esAlmacenGeneral ? 'Almacén General de Planta' : 'Almacén Alterno (Sobrantes)';
    const subTituloPantallaAlmacen = esAlmacenGeneral ? 'Stock Oficial, Carrito & Surtido de Vales' : 'Remanentes de Proyectos Fuera de Catálogo';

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
            <Text style={styles.indicadorPantallaActualTexto} numberOfLines={1}>📦 Almacén & Insumos</Text>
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
          
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.headerTituloSeccion}>{tituloPantallaAlmacen}</Text>
            <Text style={{ color: '#00A8E8', fontSize: 11, fontWeight: '600' }}>{subTituloPantallaAlmacen}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              style={[styles.btnTopAccion, { backgroundColor: '#10B981', borderColor: '#34D399' }]}
              onPress={() => setModalReingresoProyectoVisible(true)}
            >
              <Text style={styles.btnTopAccionTexto}>📥 Retorno Proyecto</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnTopAccion}
              onPress={() => setModalCargaSobranteVisible(true)}
            >
              <Text style={styles.btnTopAccionTexto}>+ Codificar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SUB-PESTAÑAS: CATÁLOGO / CARRITO / SURTIDO */}
        <View style={styles.barraSubpestanas}>
          <TouchableOpacity
            style={[styles.btnSubpestana, subpantallaAlterno === 'CATALOGO' && styles.btnSubpestanaActiva]}
            onPress={() => setSubpantallaAlterno('CATALOGO')}
          >
            <Text style={[styles.btnSubpestanaTexto, subpantallaAlterno === 'CATALOGO' && styles.textoActivoPestana]}>
              📦 Catálogo & Stock ({sobrantes.length})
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
              📋 Surtido ({solicitudesSurtido.filter((s) => s.estatus !== 'ENTREGADO_Y_DESCONTADO').length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* VISTA 1: CATÁLOGO DE SOBRANTES CON AJUSTE DIRECTO */}
        {subpantallaAlterno === 'CATALOGO' && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            {/* BUSCADOR PREDICTIVO */}
            <View style={styles.cajaBuscadorPredictivo}>
              <Text style={{ fontSize: 16 }}>🔍</Text>
              <TextInput
                style={styles.inputBuscador}
                placeholder="Buscar por código, material o proyecto..."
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

                {/* FILA DE CONTROLES: AJUSTE MANUAL (+ / -) Y BOTÓN AGREGAR A CARRITO */}
                <View style={styles.filaControlesSobrante}>
                  {/* AJUSTE MANUAL DE STOCK */}
                  <View style={styles.cajaAjusteManual}>
                    <Text style={styles.labelStockAjuste}>Stock Físico:</Text>
                    <TouchableOpacity
                      style={styles.btnAjusteMini}
                      onPress={() => ajustarStockManual(item.id, -1)}
                    >
                      <Text style={styles.btnAjusteMiniTexto}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.valorStockGrande}>{item.stock} {item.unidad}</Text>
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
                      {item.stock === 0 ? 'Sin Stock' : '+ Al Carrito'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* VISTA 2: CARRITO DE MATERIALES Y CREACIÓN DE SOLICITUD */}
        {subpantallaAlterno === 'CARRITO' && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            <Text style={styles.seccionTitulo}>LISTA DE MATERIALES SOLICITADOS</Text>
            {carritoSobrantes.length === 0 ? (
              <View style={styles.cajaVacia}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🛒</Text>
                <Text style={{ color: '#94a3b8', textAlign: 'center' }}>
                  El carrito está vacío. Agrega sobrantes desde la pestaña de catálogo.
                </Text>
              </View>
            ) : (
              <>
                {carritoSobrantes.map((c) => (
                  <View key={c.id} style={styles.cardCarritoItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.codigoSobrante}>{c.id}</Text>
                      <Text style={styles.descSobrante}>{c.descripcion}</Text>
                      <Text style={{ color: '#38bdf8', fontSize: 11 }}>
                        Disponible total: {sobrantes.find((s) => s.id === c.id)?.stock} {c.unidad}
                      </Text>
                    </View>

                    {/* CONTROLES (+ / -) DE CANTIDAD PEDIDA */}
                    <View style={styles.cajaControlesCarrito}>
                      <TouchableOpacity
                        style={styles.btnAjusteMini}
                        onPress={() => modificarCantidadCarrito(c.id, -1)}
                      >
                        <Text style={styles.btnAjusteMiniTexto}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.valorStockGrande}>{c.cantidadPedida}</Text>
                      <TouchableOpacity
                        style={styles.btnAjusteMini}
                        onPress={() => modificarCantidadCarrito(c.id, +1)}
                      >
                        <Text style={styles.btnAjusteMiniTexto}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.btnCrearSolicitudGrande}
                  activeOpacity={0.85}
                  onPress={crearSolicitudSurtido}
                >
                  <Text style={styles.btnCrearSolicitudTexto}>
                    📤 CREAR SOLICITUD DE SURTIDO ({carritoSobrantes.length} ÍTEMS)
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        )}

        {/* VISTA 3: SUBPANTALLA DE SURTIDO Y CONFIRMACIÓN DE ENTREGA CON DESCUENTO */}
        {subpantallaAlterno === 'SURTIDO' && (
          <ScrollView contentContainerStyle={styles.scrollContenido}>
            <Text style={styles.seccionTitulo}>BANDEJA DE PREPARACIÓN & SURTIDO FÍSICO</Text>
            <Text style={styles.seccionDesc}>
              El operador prepara los ítems y pulsa el botón para descontar stock automáticamente.
            </Text>

            {solicitudesSurtido.length === 0 ? (
              <View style={styles.cajaVacia}>
                <Text style={{ color: '#94a3b8' }}>No hay solicitudes de surtido pendientes.</Text>
              </View>
            ) : (
              solicitudesSurtido.map((sol) => {
                const esEntregado = sol.estatus === 'ENTREGADO_Y_DESCONTADO';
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

                    <Text style={{ color: '#94a3b8', fontSize: 12, marginTop: 4 }}>
                      👤 Solicitó: {sol.solicitante} • Hora: {sol.fechaHora}
                    </Text>

                    <View style={styles.lineaDivisora} />
                    <Text style={{ color: '#cbd5e1', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>
                      Materiales a Entregar:
                    </Text>
                    {sol.items.map((i) => (
                      <Text key={i.id} style={{ color: '#e2e8f0', fontSize: 12 }}>
                        • {i.cantidadPedida} {i.unidad} - {i.descripcion} ({i.id})
                      </Text>
                    ))}

                    {/* BOTÓN OBLIGATORIO: CONFIRMAR RECEPCIÓN CON DESCUENTO AUTOMÁTICO */}
                    {!esEntregado && (
                      <TouchableOpacity
                        style={styles.btnConfirmarRecepcion}
                        activeOpacity={0.85}
                        onPress={() => confirmarRecepcionEntrega(sol.id)}
                      >
                        <Text style={styles.btnConfirmarRecepcionTexto}>
                          📦 Confirmar Recepción de Entrega (Descontar Stock)
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </ScrollView>
        )}

        {/* MODAL: CARGA Y CODIFICACIÓN DE NUEVO SOBRANTE */}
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
        {/* MODAL 1: REINGRESO MASIVO DE EXCEDENTES DE PROYECTO */}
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

        {/* MODAL 2: COMPROBANTE OFICIAL DIGITAL DE RETORNO */}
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

      </SafeAreaView>
    );
  }

  // ==========================================================================
  // RENDER: MÓDULO 3 - PRÉSTAMO Y RESGUARDO DE HERRAMIENTAS
  // ==========================================================================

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
  btnVideoNavidad: {
    backgroundColor: '#78350F',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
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
  // --- ESTILOS: MODO AUDITORÍA JEFATURA ---
  bannerModoAuditoriaJefatura: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    padding: 10,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    borderRadius: 8,
  },
  bannerModoAuditoriaTitulo: {
    color: '#F59E0B',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  bannerModoAuditoriaSub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  // --- ESTILOS: PIZARRÓN MURAL PCM ---
  cardAnuncioMural: {
    backgroundColor: '#1C2541',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 16,
    marginBottom: 14,
  },
  cardAnuncioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  anuncioFechaTexto: {
    color: '#8D99AE',
    fontSize: 11,
  },
  anuncioTituloTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  anuncioAutorTexto: {
    color: '#00A8E8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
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
  // --- ESTILOS: REINGRESO MASIVO Y COMPROBANTE ---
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
  // --- ESTILOS: FESTEJO NAVIDEÑO ANIMADO ---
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
  tituloInvitacionNavidad: {
    color: '#FBBF24',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: 8,
  },
  subtituloInvitacionNavidad: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 14,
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

  filaBotonesNavHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  btnNavAtrasHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#132238',
    borderWidth: 1,
    borderColor: '#00A8E8',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  btnNavAtrasHeaderTexto: {
    color: '#00A8E8',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 3,
  },
  btnNavInicioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#271722',
    borderWidth: 1,
    borderColor: '#EF476F',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  btnNavInicioHeaderTexto: {
    color: '#EF476F',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 3,
  },
  // ==========================================================================
  // ESTILOS: SELECTOR DE IDIOMA Y BOTÓN DE ACCESO A OPERACIONES (v10)
  // ==========================================================================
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

  // ==========================================================================
  // ESTILOS UNIFICADOS: PANTALLA DE INICIO (DARK MODE INDUSTRIAL)
  // ==========================================================================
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
  bannerJumboKraft: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3A506B',
    padding: 14,
    width: '100%',
    maxWidth: 440,
    marginBottom: 16,
  },
  circuloIconoKraft: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0B132B',
    borderWidth: 1,
    borderColor: '#00A8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerKraftTitulo: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  badgeKraftStatus: {
    backgroundColor: '#073B4C',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#06D6A0',
  },
  badgeKraftStatusTexto: {
    color: '#06D6A0',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bannerKraftSub: {
    color: '#8D99AE',
    fontSize: 11,
    marginTop: 3,
    lineHeight: 15,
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

  seccionDemoUnified: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#2B3A55',
  },
  tituloDemoUnified: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  subDemoUnified: {
    color: '#8D99AE',
    fontSize: 11,
    marginBottom: 10,
  },
  filaBotonesDemoUnified: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  btnDemoPillUnified: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B132B',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  demoPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  btnDemoTextoUnified: {
    color: '#ffffff',
    fontSize: 11,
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
  footerSeguridadTexto: {
    color: '#8D99AE',
    fontSize: 10,
    textAlign: 'center',
    flex: 1,
    lineHeight: 14,
  },

  // ESTILOS NUEVOS PARA SUCURSALES & TELEMETRÍA GUADALUPE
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
  btnVerBitacoraGpe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C2541',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00A8E8',
    marginBottom: 16,
  },
  btnVerBitacoraGpeTexto: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 6,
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
  ultimoMotivoTexto: {
    color: '#F59E0B',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 2,
  },
  ultimoMotivoTextoSinFalla: {
    color: '#64748B',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 2,
  },
  footerActivoAccion: {
    marginTop: 6,
    alignItems: 'flex-end',
  },
  textoTocarParaJustificar: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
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
  modalCardParo: {
    backgroundColor: '#1C2541',
    borderRadius: 16,
    padding: 20,
    width: '94%',
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  filaSelectoresEstado: {
    marginBottom: 12,
  },
  btnSelectorEstadoModal: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
    marginBottom: 6,
    backgroundColor: '#111C38',
  },
  textoSelectorEstadoModal: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  filaChipsDisciplina: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  chipDisciplina: {
    backgroundColor: '#111C38',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  chipDisciplinaActivo: {
    backgroundColor: '#1E3A5F',
    borderColor: '#00A8E8',
  },
  chipDisciplinaTexto: {
    color: '#8D99AE',
    fontSize: 11,
  },
  chipDisciplinaTextoActivo: {
    color: '#00A8E8',
    fontWeight: 'bold',
  },
  filaCheckRequiereOT: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111C38',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  textoCheckRequiereOT: {
    color: '#CBD5E1',
    fontSize: 11,
    marginLeft: 10,
    flex: 1,
  },
  cajaAuditoriaSimple: {
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 14,
  },
  textoAuditoriaSimple: {
    color: '#06D6A0',
    fontSize: 10,
    fontWeight: 'bold',
  },
  textoAuditoriaSub: {
    color: '#8D99AE',
    fontSize: 9,
    marginTop: 2,
  },
  filaBotonesModalParo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  btnCancelarModalParo: {
    flex: 1,
    backgroundColor: '#2B395B',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 6,
  },
  btnCancelarModalParoTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnGuardarModalParo: {
    flex: 1,
    backgroundColor: '#00A8E8',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 6,
  },
  btnGuardarModalParoTexto: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardItemBitacora: {
    backgroundColor: '#111C38',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#2B395B',
  },
  filaTopBitacora: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  textoActivoBitacora: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeMiniEvento: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  textoMiniEvento: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  textoMotivoBitacora: {
    color: '#CBD5E1',
    fontSize: 11,
    marginBottom: 2,
  },
  textoAccionBitacora: {
    color: '#06D6A0',
    fontSize: 10,
    marginBottom: 4,
  },
  filaFooterBitacora: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 4,
  },
  textoAuditoriaBitacora: {
    color: '#8D99AE',
    fontSize: 9,
  },
  textoFuentePlcBitacora: {
    color: '#00A8E8',
    fontSize: 9,
  },

  // ==========================================================================
  // OPERACIONES TABLERO, AUDITORÍA, FORMULARIO Y ESPECIALIDADES
  // ==========================================================================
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

  // ==========================================================================
  // ESTILOS DINÁMICOS V3: OPERACIONES, SEMÁFORO 5 ESTADOS, FUZZY SEARCH & LOTO
  // ==========================================================================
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
  alertaPendientesTitulo: {
    color: '#FFD166',
    fontWeight: 'bold',
    fontSize: 12,
  },
  alertaPendientesSub: {
    color: '#ffffff',
    fontSize: 10,
    marginTop: 2,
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
  filaFiltrosEspecialidad: {
    marginBottom: 10,
  },
  btnFiltroChip: {
    backgroundColor: '#1C2541',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  btnFiltroChipActivo: {
    backgroundColor: '#00A8E8',
    borderColor: '#00A8E8',
  },
  textoFiltroChip: {
    color: '#8D99AE',
    fontSize: 11,
    fontWeight: '600',
  },
  textoFiltroChipActivo: {
    color: '#0B132B',
    fontWeight: 'bold',
  },
  cardOTTablero: {
    backgroundColor: '#1C2541',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  filaCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  otCardId: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  otCardTag: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
  badgeEstatusOT: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  badgeEstatusTexto: {
    color: '#0B132B',
    fontSize: 9,
    fontWeight: 'bold',
  },
  otCardDetalle: {
    color: '#8D99AE',
    fontSize: 11,
    marginTop: 2,
  },
  otCardFalla: {
    color: '#e2e8f0',
    fontSize: 12,
    marginVertical: 4,
  },
  cajaAvisoPendienteCard: {
    backgroundColor: 'rgba(255, 209, 102, 0.1)',
    borderRadius: 4,
    padding: 6,
    marginVertical: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#FFD166',
  },
  textoAvisoPendienteCard: {
    color: '#FFD166',
    fontSize: 10,
  },
  filaCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#2b3960',
    paddingTop: 6,
  },
  otCardSolicitante: {
    color: '#8D99AE',
    fontSize: 10,
  },
  cardModuloPrincipal: {
    backgroundColor: '#1C2541',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  cabeceraEtapa: {
    borderBottomWidth: 1,
    borderBottomColor: '#2b3960',
    paddingBottom: 10,
    marginBottom: 12,
  },
  tituloEtapa: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  subtituloEtapa: {
    color: '#8D99AE',
    fontSize: 11,
    marginTop: 2,
  },
  cajaAvisoPermiso: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 209, 102, 0.1)',
    borderWidth: 1,
    borderColor: '#FFD166',
    borderRadius: 6,
    padding: 8,
    marginBottom: 12,
  },
  textoAvisoPermiso: {
    color: '#FFD166',
    fontSize: 10,
    flex: 1,
    fontWeight: 'bold',
  },
  cajaAuditoria: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#00A8E8',
    marginBottom: 14,
  },
  filaAuditoriaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  auditoriaTitulo: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  badgeTagAuditoria: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeTagAuditoriaTexto: {
    color: '#0B132B',
    fontSize: 8,
    fontWeight: 'bold',
  },
  auditoriaCuerpo: {
    gap: 2,
  },
  auditoriaDato: {
    color: '#ffffff',
    fontSize: 12,
  },
  auditoriaNegrita: {
    fontWeight: 'bold',
    color: '#06D6A0',
  },
  auditoriaSub: {
    color: '#8D99AE',
    fontSize: 10,
  },
  auditoriaFecha: {
    color: '#00A8E8',
    fontSize: 9,
    marginTop: 2,
  },
  labelCampo: {
    color: '#00A8E8',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  subtituloCampos: {
    color: '#8D99AE',
    fontSize: 10,
    marginBottom: 8,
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
  btnChipEspecialidad: {
    backgroundColor: '#0B132B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  btnChipEspecialidadActivo: {
    backgroundColor: '#00A8E8',
    borderColor: '#00A8E8',
  },
  textoChipEspecialidad: {
    color: '#8D99AE',
    fontSize: 11,
  },
  textoChipEspecialidadActivo: {
    color: '#0B132B',
    fontWeight: 'bold',
  },
  filaAgregarEspecialidad: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  inputNuevaEspecialidad: {
    flex: 1,
    backgroundColor: '#0B132B',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
    color: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11,
  },
  btnAgregarEspecialidad: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3A506B',
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnAgregarEspecialidadTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  filaPrioridades: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  btnPillPrio: {
    flex: 1,
    backgroundColor: '#0B132B',
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
    alignItems: 'center',
  },
  textoPillPrio: {
    color: '#8D99AE',
    fontSize: 11,
  },
  btnAccionVerde: {
    flexDirection: 'row',
    backgroundColor: '#06D6A0',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  btnAccionVerdeTexto: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  btnAccionAzul: {
    backgroundColor: '#00A8E8',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  btnAccionAzulTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnDeshabilitado: {
    backgroundColor: '#3A506B',
    opacity: 0.6,
  },
  cardFilaEnergia: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0B132B',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  energiaTitulo: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  energiaDesc: {
    color: '#8D99AE',
    fontSize: 9,
  },
  filaCheckboxesEnergia: {
    flexDirection: 'row',
    gap: 6,
  },
  btnCheckEnergia: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  btnCheckEnergiaBloquearActivo: {
    borderColor: '#EF476F',
    backgroundColor: 'rgba(239, 71, 111, 0.15)',
  },
  btnCheckEnergiaNoAplicaActivo: {
    borderColor: '#06D6A0',
    backgroundColor: 'rgba(6, 214, 160, 0.15)',
  },
  textoCheckEnergia: {
    color: '#8D99AE',
    fontSize: 10,
    marginLeft: 4,
  },
  avisoBotonBloqueado: {
    color: '#FFD166',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 6,
  },
  seccionContenedorInterno: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  seccionInternaTitulo: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  cajaVisorCronometro: {
    backgroundColor: '#1C2541',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00A8E8',
    marginBottom: 10,
  },
  visorCronometroSub: {
    color: '#8D99AE',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  visorCronometroDigitos: {
    color: '#06D6A0',
    fontSize: 32,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginVertical: 4,
  },
  bannerTecnicoCasado: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 214, 160, 0.1)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  textoTecnicoCasado: {
    color: '#06D6A0',
    fontSize: 10,
  },
  textoSinActividad: {
    color: '#FFD166',
    fontSize: 10,
    marginBottom: 6,
  },
  filaBotonesCronometro: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  btnTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnTimerInicio: {
    backgroundColor: '#06D6A0',
  },
  btnTimerPausa: {
    backgroundColor: '#FFD166',
  },
  btnTimerFinalizar: {
    backgroundColor: '#EF476F',
  },
  btnTimerTexto: {
    color: '#0B132B',
    fontWeight: 'bold',
    fontSize: 11,
    marginLeft: 4,
  },
  cardActividadItem: {
    backgroundColor: '#1C2541',
    borderRadius: 6,
    padding: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  cardActividadSeleccionada: {
    borderColor: '#00A8E8',
    backgroundColor: '#182b52',
  },
  actividadDescTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  actividadTiempoTexto: {
    color: '#00A8E8',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  filaActividadSub: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#2b3960',
  },
  actividadTecnicoNomina: {
    color: '#8D99AE',
    fontSize: 9,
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
  inputNuevaActividad: {
    flex: 1,
    backgroundColor: '#1C2541',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3A506B',
    color: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11,
  },
  btnAgregarActividad: {
    backgroundColor: '#00A8E8',
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formRefacciones: {
    backgroundColor: '#1C2541',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  btnAgregarRefaccion: {
    flexDirection: 'row',
    backgroundColor: '#00A8E8',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  btnAgregarRefaccionTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  textoVacioMateriales: {
    color: '#8D99AE',
    fontSize: 10,
    textAlign: 'center',
    marginVertical: 4,
  },
  cardMaterialItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    borderRadius: 6,
    padding: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  materialNombre: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  materialDetalle: {
    color: '#8D99AE',
    fontSize: 9,
  },
  cajaResumenOT: {
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#00A8E8',
    marginBottom: 12,
  },
  resumenTitulo: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 6,
  },
  resumenDato: {
    color: '#ffffff',
    fontSize: 11,
    marginBottom: 2,
  },
  resumenSub: {
    color: '#FFD166',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  resumenActItem: {
    color: '#8D99AE',
    fontSize: 10,
    marginLeft: 6,
  },
  resumenMatItem: {
    color: '#8D99AE',
    fontSize: 10,
    marginLeft: 6,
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
  filaChecklistCierreActivo: {
    borderColor: '#06D6A0',
    backgroundColor: 'rgba(6, 214, 160, 0.08)',
  },
  textoChecklistCierre: {
    color: '#8D99AE',
    fontSize: 11,
    flex: 1,
  },
  filaCondicionEntrega: {
    gap: 6,
    marginBottom: 8,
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
  btnCondicionEntregaTotal: {
    borderColor: '#06D6A0',
    backgroundColor: 'rgba(6, 214, 160, 0.08)',
  },
  btnCondicionEntregaPendientes: {
    borderColor: '#FFD166',
    backgroundColor: 'rgba(255, 209, 102, 0.08)',
  },
  textoCondicionEntrega: {
    color: '#8D99AE',
    fontSize: 11,
  },
  cajaComentariosPendientes: {
    backgroundColor: 'rgba(255, 209, 102, 0.1)',
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FFD166',
    marginBottom: 12,
  },
  tituloComentariosPendientes: {
    color: '#FFD166',
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 2,
  },
  subComentariosPendientes: {
    color: '#ffffff',
    fontSize: 9,
    marginBottom: 6,
  },
  cajaFirmasDual: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 12,
  },
  columnaFirma: {
    flex: 1,
    backgroundColor: '#0B132B',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A506B',
  },
  firmaRol: {
    color: '#8D99AE',
    fontSize: 9,
    fontWeight: 'bold',
  },
  firmaNombre: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4,
  },
  firmaNomina: {
    color: '#00A8E8',
    fontSize: 10,
  },
  selloVerificado: {
    borderWidth: 1,
    borderColor: '#06D6A0',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 6,
  },
  selloTexto: {
    color: '#06D6A0',
    fontSize: 8,
    fontWeight: 'bold',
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

  btnVolverMenuDirecto: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2541',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#00A8E8',
  },
  btnVolverMenuTextoDirecto: {
    color: '#00A8E8',
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 3,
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
  chipConsulta: {
    backgroundColor: '#082f49',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#0284c7',
  },
  chipConsultaTexto: {
    color: '#38bdf8',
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
  scrollLogin: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  headerLoginMarca: {
    alignItems: 'center',
    marginVertical: 18,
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
  tituloPlataforma: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
  },
  subtituloPlataforma: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  cardLogin: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 20,
    width: '100%',
    maxWidth: 420,
  },
  cardLoginTitulo: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cardLoginSub: {
    color: '#94a3b8',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 16,
    marginTop: 2,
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
  btnPrincipal: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  btnPrincipalTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  btnSecundarioBorde: {
    borderWidth: 1,
    borderColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  btnSecundarioTexto: {
    color: '#38bdf8',
    fontWeight: '600',
    fontSize: 12,
  },
  demoLabel: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 18,
    marginBottom: 6,
    textAlign: 'center',
  },
  filaDemoBtns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  btnPillDemo: {
    flex: 1,
    backgroundColor: '#1e293b',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  btnPillTexto: {
    color: '#cbd5e1',
    fontSize: 10,
    fontWeight: 'bold',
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
  btnSalir: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  btnSalirTexto: {
    color: '#f87171',
    fontSize: 12,
    fontWeight: 'bold',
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
  btnVolver: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnVolverTexto: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: 'bold',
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
  itemDivision: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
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
  nombreDivision: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  subDivision: {
    color: '#64748b',
    fontSize: 10,
  },
  contenedorEnDiseno: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconoEnDisenoBox: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 2,
    borderColor: '#f59e0b',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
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
  cajaAvisoOperativo: {
    backgroundColor: '#0d2238',
    borderRadius: 8,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#38bdf8',
  },
  cardItemInventario: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  codigoStock: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeStock: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeStockTexto: {
    color: '#4ade80',
    fontSize: 11,
    fontWeight: 'bold',
  },
  descStock: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginVertical: 4,
  },
  ubicaStock: {
    color: '#94a3b8',
    fontSize: 11,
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
  btnCrearSolicitudGrande: {
    backgroundColor: '#10b981',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  btnCrearSolicitudTexto: {
    color: '#071224',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.5,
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

  // ESTILOS ADICIONALES PARA MANTENIMIENTO Y PAROS,
  headerModulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0a192f',
    borderBottomWidth: 1,
    borderBottomColor: '#1e3a5f',
  },
  headerModuloTitulo: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerModuloSub: {
    color: '#38bdf8',
    fontSize: 11,
    marginTop: 2,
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
  filaKpi: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardKpi: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 4,
    borderLeftWidth: 4,
    alignItems: 'center',
  },
  cardOrdenTaller: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cardOrdenTallerSeleccionada: {
    borderColor: '#38bdf8',
    backgroundColor: '#0c213d',
  },
  tagOrdenTexto: {
    color: '#38bdf8',
    fontSize: 15,
    fontWeight: 'bold',
  },
  descFallaTexto: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 4,
  },
  filaOrdenFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  btnVerEtapas: {
    backgroundColor: '#0369a1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnVerEtapasTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  badgeAmbar: {
    backgroundColor: '#854d0e',
  },
  badgeVerde: {
    backgroundColor: '#065f46',
  },
  badgeEstatus: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  cardFormulario: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 14,
  },
  labelForm: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  inputForm: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  badgePrioridadBox: {
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  badgePrioridadTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  cajaLotoCert: {
    backgroundColor: '#064e3b',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#059669',
  },
  filaEnergia: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 6,
  },
  nombreEnergia: {
    color: '#ffffff',
    fontSize: 12,
  },
  tagBloqueo: {
    color: '#f87171',
    fontWeight: 'bold',
    fontSize: 11,
  },
  tagNoAplica: {
    color: '#64748b',
    fontSize: 11,
  },
  cajaFlukeBox: {
    backgroundColor: '#082f49',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#0284c7',
    marginBottom: 12,
  },
  flukeTitulo: {
    color: '#38bdf8',
    fontWeight: 'bold',
    fontSize: 13,
  },
  flukeRango: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 2,
  },
  filaCalibracion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  columnaError: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 10,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  labelError: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: 'bold',
  },
  valorError: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  subError: {
    color: '#64748b',
    fontSize: 10,
  },
  cardCronometro: {
    backgroundColor: '#0b1d3a',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#0284c7',
    alignItems: 'center',
    marginBottom: 14,
  },
  cronometroSub: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  visorCronometroGrande: {
    color: '#ffffff',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 2,
    marginVertical: 10,
  },
  btnPausarOT: {
    flex: 1,
    backgroundColor: '#f59e0b',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnIniciarOT: {
    flex: 1,
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnConcluirOT: {
    flex: 1,
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnCronometroTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  filaTecnicoCuadrilla: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  badgeTecnicoActivo: {
    backgroundColor: '#064e3b',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeTecnicoActivoTexto: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cajaTotalHH: {
    backgroundColor: '#082f49',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#0284c7',
    marginTop: 12,
  },
  cajaConformidadVerde: {
    backgroundColor: '#064e3b',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#059669',
  },
  btnPrimarioCierre: {
    backgroundColor: '#10b981',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },
  btnPrimarioCierreTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  btnOpcionPausa: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  btnOpcionPausaActiva: {
    borderColor: '#38bdf8',
    backgroundColor: '#0f2b48',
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
  edicionLiteTexto: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 4,
  },
  inputLogin: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
  },
  labelInput: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  btnIngresar: {
    backgroundColor: '#0284c7',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  btnIngresarTexto: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  btnNuevoRegistro: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#38bdf8',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnNuevoRegistroTexto: {
    color: '#38bdf8',
    fontWeight: 'bold',
    fontSize: 12,
  },
  seccionDemo: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  tituloDemo: {
    color: '#94a3b8',
    fontSize: 11,
    marginBottom: 8,
  },
  filaBotonesDemo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  btnDemoPill: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  btnDemoTexto: {
    color: '#cbd5e1',
    fontSize: 10,
    fontWeight: '600',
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
  cajaAvisoTablero: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#0284c7',
    padding: 12,
    marginBottom: 14,
  },
  btnAvanzarSiguienteEtapa: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 18,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  btnAvanzarSiguienteEtapaTexto: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  tagBloqueoBtn: {
    backgroundColor: '#991b1b',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  tagNoAplicaBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  tagEnergiaBtnTexto: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  inputCalib: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    borderWidth: 1.5,
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
    paddingVertical: 8,
    marginVertical: 4,
  },
  // ESTILOS OPERATIVOS ADICIONALES (FASE OPERACIONES),
  cajaSelectorEquipos: {
    backgroundColor: '#0b1329',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  labelSelectorEquipos: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  chipOTHeader: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipOTHeaderActivo: {
    backgroundColor: '#0284c7',
    borderColor: '#38bdf8',
  },
  chipOTHeaderTexto: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: '600',
  },
  chipOTHeaderTextoActivo: {
    color: '#ffffff',
    fontWeight: 'bold',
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
  btnNuevaOTGrande: {
    backgroundColor: '#0284c7',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  btnNuevaOTGrandeTexto: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  btnPedirMaterialOT: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  btnPedirMaterialOTTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // =========================================================================
  // ESTILOS EXCLUSIVOS: GESTIÓN DE SEGURIDAD & CONDICIONES INSEGURAS (EHS)
  // =========================================================================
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

  // ==========================================================================
  // ESTILOS AUXILIARES AGREGADOS PARA BITÁCORA Y PANTALLAS
  // ==========================================================================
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
  // --- ESTILOS ADICIONALES PÁGINA 2 & FESTEJO NAVIDEÑO PCM (v31.0) ---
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
  btnPersonalizarNavidad: {
    flex: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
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
  // --- ESTILOS INVITACIÓN OFICIAL NUEVO LEÓN (v33.0) ---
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

  // --- ESTILOS MEJORAS VISUALES v34.0 (JUMBO NAVIDEÑO, COUNTDOWN, AFORO, AVATARES, GLOW & GLASS) ---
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
});

