/**
 * ============================================================================
 * PCM NEXO INDUSTRIAL - PLATAFORMA INTEGRAL DE TALLER & COMUNIDAD DE PLANTA
 * VERSIÓN OFICIAL DEL SISTEMA: v42.0 - Edición Oficial Despliegue Exitoso Vercel & Flujo Nómina
 * 
 * NOVEDADES VERSIÓN 41.0:
 * 1. Optimización cuántica de assets gráficos: reducción de >670 KB de Base64 para garantizar compilación inmediata en Vercel (cero timeouts de memoria).
 * 2. Secuencia oficial de navegación validada: Splash Cinemático -> Pizarrón & Gala (Jumbo Regalo) -> Control de Acceso (Nómina) -> Sedes -> Taller.
 * 3. Animación cinematográfica de 2 capas: Jumbo Kraft vuela 100% limpio y revela el logotipo PCM con difuminación suave al aterrizar en el centro.
 * 4. Pizarrón libre al inicio con acceso directo a ingresar nómina para entrar a las 6 plantas de PCM.
 * 5. Adaptación responsiva Full HD (maxWidth: 680px) centrada en PC y 100% fluida en teléfonos móviles.
 * ============================================================================
 */
const VERSION_APP = 'v52.0 - Edición Oficial Descarga CSV & Scroll 10 Años Histórico';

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
    proyecto: 'PRJ-CALD-01 Eficiencia Térmica Calderas',
    cuentaCargo: 'CC-1400 Generación de Vapor',
    costoMateriales: 670,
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
      materiales: [
        { id: 'ALM-INS-00104', nombre: 'Kit O-Rings Viton 1/2 pulg para sellos de transmisores', cantidad: '2 PZA', codigo: 'ALM-INS-00104', costoUnitario: 125, subtotal: 250, valeId: 'VALE-ENT-2026-001', ubicacion: 'Gabinete INS-A / Gaveta 01' },
        { id: 'ALM-INS-00210', nombre: 'Conector Swagelok Inox 316 1/2 Tubing x 1/2 NPT Macho', cantidad: '1 PZA', codigo: 'ALM-INS-00210', costoUnitario: 420, subtotal: 420, valeId: 'VALE-ENT-2026-001', ubicacion: 'Gabinete INS-A / Gaveta 03' },
      ],
      firmaTecnico: null,
    },
    cierre: null,
  },
  {
    id: 'OT-2026-002',
    proyecto: 'PRJ-2026-04 Paro Anual MP-1',
    cuentaCargo: 'CC-1200 Máquina Papel 1',
    costoMateriales: 525,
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
      materiales: [
        { id: 'ALM-MEC-00089', nombre: 'Rodamiento SKF 6205-2RSH C3', cantidad: '1 PZA', codigo: 'ALM-MEC-00089', costoUnitario: 380, subtotal: 380, valeId: 'VALE-ENT-2026-002', ubicacion: 'Estante M-01 / Gaveta 04' },
        { id: 'ALM-MEC-00142', nombre: 'Retén de Aceite 35x52x8 Doble Labio Viton', cantidad: '1 PZA', codigo: 'ALM-MEC-00142', costoUnitario: 145, subtotal: 145, valeId: 'VALE-ENT-2026-002', ubicacion: 'Estante M-02 / Gaveta 12' },
      ],
      firmaTecnico: null,
    },
    cierre: null,
  },
  {
    id: 'OT-2026-003',
    proyecto: 'PRJ-PASTA-03 Mantenimiento Refinadores',
    cuentaCargo: 'CC-1100 Preparación Pasta',
    costoMateriales: 0,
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
    proyecto: 'PRJ-ELEC-02 Modernización CCM-04',
    cuentaCargo: 'CC-1300 Distribución Eléctrica',
    costoMateriales: 0,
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
    proyecto: 'PRJ-EHS-01 Seguridad LOTO Planta',
    cuentaCargo: 'CC-1500 Seguridad & Medio Ambiente',
    costoMateriales: 0,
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

const SOLICITUDES_SURTIDO_INICIALES = [
  {
    id: 'SOL-SURT-1001',
    folioVale: 'VALE-ENT-2026-001',
    otId: 'OT-2026-001',
    otTag: 'FIT-102_CALDERA3',
    proyecto: 'PRJ-CALD-01 Eficiencia Térmica Calderas',
    cuentaCargo: 'CC-1400 Generación de Vapor',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '27/11/2026 14:15',
    fechaEntrega: '27/11/2026 14:30',
    almacen: 'Almacén Especializado / Técnico',
    almacenTipo: 'ESPECIALIZADO',
    items: [
      { id: 'ALM-INS-00104', descripcion: 'Kit O-Rings Viton 1/2 pulg para sellos de transmisores', cantidadPedida: 2, unidad: 'PZA', ubicacion: 'Gabinete INS-A / Gaveta 01', costoUnitario: 125 },
      { id: 'ALM-INS-00210', descripcion: 'Conector Swagelok Inox 316 1/2 Tubing x 1/2 NPT Macho', cantidadPedida: 1, unidad: 'PZA', ubicacion: 'Gabinete INS-A / Gaveta 03', costoUnitario: 420 },
    ],
    totalCosto: 670,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-1002',
    folioVale: 'VALE-ENT-2026-002',
    otId: 'OT-2026-002',
    otTag: 'MOT-04_PRENSA_MP1',
    proyecto: 'PRJ-2026-04 Paro Anual MP-1',
    cuentaCargo: 'CC-1200 Máquina Papel 1',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '28/11/2026 08:30',
    fechaEntrega: '28/11/2026 08:45',
    almacen: 'Almacén General de Planta (MRO)',
    almacenTipo: 'GENERAL',
    items: [
      { id: 'ALM-MEC-00089', descripcion: 'Rodamiento SKF 6205-2RSH C3', cantidadPedida: 1, unidad: 'PZA', ubicacion: 'Estante M-01 / Gaveta 04', costoUnitario: 380 },
      { id: 'ALM-MEC-00142', descripcion: 'Retén de Aceite 35x52x8 Doble Labio Viton', cantidadPedida: 1, unidad: 'PZA', ubicacion: 'Estante M-02 / Gaveta 12', costoUnitario: 145 },
    ],
    totalCosto: 525,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
];

// ============================================================================
// BÓVEDA HISTÓRICA: VALES ARCHIVADOS DE AÑOS ANTERIORES (CONSULTA & AUDITORÍA)
// NOTA TÉCNICA: Pendiente integración bidireccional automática con Google Sheets
// ============================================================================
const VALES_HISTORICOS_ARCHIVADOS = [
  {
    id: 'SOL-SURT-2025-084',
    folioVale: 'VALE-ENT-2025-084',
    otId: 'OT-2025-084',
    otTag: 'BOM-202_PASTA_ALTA',
    proyecto: 'PRJ-PASTA-02 Overhaul Bombas Pasta',
    cuentaCargo: 'CC-1100 Preparación Pasta',
    solicitante: 'Roberto Mendoza (#1150)',
    nomina: '1150',
    fechaHora: '14/10/2025 11:20',
    fechaEntrega: '14/10/2025 11:45',
    anio: '2025',
    almacen: 'Almacén General de Planta (MRO)',
    almacenTipo: 'GENERAL',
    items: [
      { id: 'ALM-MEC-00034', descripcion: 'Cordón Grafitado 3/8 pulg para prensaestopas de bombas', cantidadPedida: 10, unidad: 'MTS', ubicacion: 'Estante M-03 / Rollo 02', costoUnitario: 220 },
      { id: 'ALM-MEC-00142', descripcion: 'Retén de Aceite 35x52x8 Doble Labio Viton', cantidadPedida: 2, unidad: 'PZA', ubicacion: 'Estante M-02 / Gaveta 12', costoUnitario: 145 },
    ],
    totalCosto: 2490,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-2025-052',
    folioVale: 'VALE-ENT-2025-052',
    otId: 'OT-2025-052',
    otTag: 'TT-104_SECADOR_MP1',
    proyecto: 'PRJ-CALD-01 Eficiencia Térmica Calderas',
    cuentaCargo: 'CC-1400 Generación de Vapor',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '18/06/2025 09:10',
    fechaEntrega: '18/06/2025 09:30',
    anio: '2025',
    almacen: 'Almacén Especializado / Técnico',
    almacenTipo: 'ESPECIALIZADO',
    items: [
      { id: 'ALM-INS-00305', descripcion: 'Cable Apantallado Belden 2x18 AWG para señal 4-20mA', cantidadPedida: 30, unidad: 'MTS', ubicacion: 'Zona Carreteles / Rack E-02', costoUnitario: 65 },
      { id: 'ALM-INS-00412', descripcion: 'Manómetro Wika 0-10 Bar con glicerina 1/4 NPT Acero Inox', cantidadPedida: 1, unidad: 'PZA', ubicacion: 'Vitrina Patrones / Gaveta INS-04', costoUnitario: 890 },
    ],
    totalCosto: 2840,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-2024-112',
    folioVale: 'VALE-ENT-2024-112',
    otId: 'OT-2024-112',
    otTag: 'PLC-RACK-01_MESA',
    proyecto: 'PRJ-MIG-2024 Automatización Mesa de Formación',
    cuentaCargo: 'CC-1200 Máquina Papel 1',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '05/11/2024 16:00',
    fechaEntrega: '05/11/2024 16:25',
    anio: '2024',
    almacen: 'Almacén Especializado / Técnico',
    almacenTipo: 'ESPECIALIZADO',
    items: [
      { id: 'ALM-PLC-00018', descripcion: 'Tarjeta Entradas Analógicas 8ch 4-20mA Allen-Bradley 1756-IF8', cantidadPedida: 1, unidad: 'PZA', ubicacion: 'Bóveda PLC / Anaquel C-02', costoUnitario: 24200 },
    ],
    totalCosto: 24200,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-2023-095',
    folioVale: 'VALE-ENT-2023-095',
    otId: 'OT-2023-095',
    otTag: 'VLV-108_REFINADOR',
    proyecto: 'PRJ-PASTA-01 Mantenimiento Mayor Refinadores',
    cuentaCargo: 'CC-1100 Preparación Pasta',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '12/09/2023 10:15',
    fechaEntrega: '12/09/2023 10:40',
    anio: '2023',
    almacen: 'Almacén General de Planta (MRO)',
    almacenTipo: 'GENERAL',
    items: [
      { id: 'ALM-MEC-00089', descripcion: 'Rodamiento SKF 6205-2RSH C3', cantidadPedida: 4, unidad: 'PZA', ubicacion: 'Estante M-01 / Gaveta 04', costoUnitario: 380 },
      { id: 'ALM-INS-00104', descripcion: 'Kit O-Rings Viton 1/2 pulg para sellos', cantidadPedida: 2, unidad: 'PZA', ubicacion: 'Gabinete INS-A / Gaveta 01', costoUnitario: 125 },
    ],
    totalCosto: 1770,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-2022-041',
    folioVale: 'VALE-ENT-2022-041',
    otId: 'OT-2022-041',
    otTag: 'MOT-01_CALANDRIA',
    proyecto: 'PRJ-ELEC-22 Rebobinado Motores MP-1',
    cuentaCargo: 'CC-1200 Máquina Papel 1',
    solicitante: 'Roberto Mendoza (#1150)',
    nomina: '1150',
    fechaHora: '20/05/2022 14:00',
    fechaEntrega: '20/05/2022 14:20',
    anio: '2022',
    almacen: 'Almacén Especializado / Técnico',
    almacenTipo: 'ESPECIALIZADO',
    items: [
      { id: 'ALM-ELE-00055', descripcion: 'Contactor Siemens 3RT2026-1BB40 24Vdc 25A 3P', cantidadPedida: 4, unidad: 'PZA', ubicacion: 'Gabinete ELEC-02 / Gaveta 05', costoUnitario: 1350 },
    ],
    totalCosto: 5400,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-2021-030',
    folioVale: 'VALE-ENT-2021-030',
    otId: 'OT-2021-030',
    otTag: 'FIT-101_CALDERA2',
    proyecto: 'PRJ-CALD-21 Modernización Válvulas Vapor',
    cuentaCargo: 'CC-1400 Generación de Vapor',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '11/03/2021 11:30',
    fechaEntrega: '11/03/2021 11:50',
    anio: '2021',
    almacen: 'Almacén Especializado / Técnico',
    almacenTipo: 'ESPECIALIZADO',
    items: [
      { id: 'ALM-INS-00210', descripcion: 'Conector Swagelok Inox 316 1/2 Tubing x 1/2 NPT Macho', cantidadPedida: 5, unidad: 'PZA', ubicacion: 'Gabinete INS-A / Gaveta 03', costoUnitario: 420 },
      { id: 'ALM-TUB-00022', descripcion: 'Empaque Espirometálico 4 pulg Clase 150 ANSI 316L/Grafito', cantidadPedida: 3, unidad: 'PZA', ubicacion: 'Estante T-01 / Gaveta 08', costoUnitario: 310 },
    ],
    totalCosto: 3030,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
  {
    id: 'SOL-SURT-2020-018',
    folioVale: 'VALE-ENT-2020-018',
    otId: 'OT-2020-018',
    otTag: 'PRE-100_PRENSA_SUCCION',
    proyecto: 'PRJ-2020-01 Overhaul Prensa Succión',
    cuentaCargo: 'CC-1200 Máquina Papel 1',
    solicitante: 'Carlos Mendoza (#1024)',
    nomina: '1024',
    fechaHora: '15/08/2020 09:00',
    fechaEntrega: '15/08/2020 09:30',
    anio: '2020',
    almacen: 'Almacén General de Planta (MRO)',
    almacenTipo: 'GENERAL',
    items: [
      { id: 'ALM-MEC-00089', descripcion: 'Rodamiento SKF 6205-2RSH C3', cantidadPedida: 6, unidad: 'PZA', ubicacion: 'Estante M-01 / Gaveta 04', costoUnitario: 380 },
      { id: 'ALM-LUB-00012', descripcion: 'Grasa Sintética Klüberplex BEM 41-132 (Cartucho 400g)', cantidadPedida: 8, unidad: 'KG', ubicacion: 'Zona Químicos / Anaquel L-01', costoUnitario: 490 },
    ],
    totalCosto: 6200,
    estatus: 'SURTIDO_Y_DESCONTADO',
  },
];

const SOBRANTES_INICIALES = [
  // --- 1. ALMACÉN GENERAL DE PLANTA (MRO, MECÁNICA, TUBERÍA, SEGURIDAD & CONSUMIBLES) ---
  { id: 'ALM-MEC-00089', descripcion: 'Rodamiento SKF 6205-2RSH C3', almacenTipo: 'GENERAL', categoria: 'Mecánica & Transmisión', ubicacion: 'Estante M-01 / Gaveta 04', costoUnitario: 380, proyectoOrigen: 'Taller Mecánico Central', stock: 24, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-MEC-00142', descripcion: 'Retén de Aceite 35x52x8 Doble Labio Viton', almacenTipo: 'GENERAL', categoria: 'Mecánica & Sellos', ubicacion: 'Estante M-02 / Gaveta 12', costoUnitario: 145, proyectoOrigen: 'Mantenimiento Reductores', stock: 16, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-MEC-00034', descripcion: 'Cordón Grafitado 3/8 pulg para prensaestopas de bombas', almacenTipo: 'GENERAL', categoria: 'Tubería & Sellado', ubicacion: 'Estante M-03 / Rollo 02', costoUnitario: 220, proyectoOrigen: 'Bombas de Pasta MP-2', stock: 30, unidad: 'MTS', estado: 'DISPONIBLE' },
  { id: 'ALM-LUB-00012', descripcion: 'Grasa Sintética Klüberplex BEM 41-132 (Cartucho 400g)', almacenTipo: 'GENERAL', categoria: 'Lubricación & MRO', ubicacion: 'Zona Químicos / Anaquel L-01', costoUnitario: 490, proyectoOrigen: 'Central de Lubricación', stock: 15, unidad: 'KG', estado: 'DISPONIBLE' },
  { id: 'ALM-SEG-00005', descripcion: 'Candado de Bloqueo LOTO MasterLock Rojo Dieléctrico', almacenTipo: 'GENERAL', categoria: 'Seguridad EHS', ubicacion: 'Armario Seguridad / Gaveta EHS-1', costoUnitario: 280, proyectoOrigen: 'Seguridad Industrial', stock: 40, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-TUB-00022', descripcion: 'Empaque Espirometálico 4 pulg Clase 150 ANSI 316L/Grafito', almacenTipo: 'GENERAL', categoria: 'Tubería & Vapor', ubicacion: 'Estante T-01 / Gaveta 08', costoUnitario: 310, proyectoOrigen: 'Línea Vapor Principal', stock: 20, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-MEC-00215', descripcion: 'Tornillo Grado 8 Hexagonal 1/2 pulg x 2-1/2 pulg con tuerca y rondana', almacenTipo: 'GENERAL', categoria: 'Fijación & Tornillería', ubicacion: 'Estante F-04 / Gaveta 18', costoUnitario: 35, proyectoOrigen: 'Mantenimiento General', stock: 120, unidad: 'PZA', estado: 'DISPONIBLE' },

  // --- 2. ALMACÉN ESPECIALIZADO / TÉCNICO (INSTRUMENTACIÓN, CONTROL PLC, ELÉCTRICA) ---
  { id: 'ALM-INS-00104', descripcion: 'Kit O-Rings Viton 1/2 pulg para sellos de transmisores', almacenTipo: 'ESPECIALIZADO', categoria: 'Instrumentación', ubicacion: 'Gabinete INS-A / Gaveta 01', costoUnitario: 125, proyectoOrigen: 'Almacén Central / Taller', stock: 25, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00210', descripcion: 'Conector Swagelok Inox 316 1/2 Tubing x 1/2 NPT Macho', almacenTipo: 'ESPECIALIZADO', categoria: 'Instrumentación', ubicacion: 'Gabinete INS-A / Gaveta 03', costoUnitario: 420, proyectoOrigen: 'Línea Muestreo Calderas', stock: 18, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00305', descripcion: 'Cable Apantallado Belden 2x18 AWG para señal 4-20mA', almacenTipo: 'ESPECIALIZADO', categoria: 'Instrumentación', ubicacion: 'Zona Carreteles / Rack E-02', costoUnitario: 65, proyectoOrigen: 'Automatización Prensa MP-1', stock: 45, unidad: 'MTS', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00412', descripcion: 'Manómetro Wika 0-10 Bar con glicerina 1/4 NPT Acero Inox', almacenTipo: 'ESPECIALIZADO', categoria: 'Instrumentación', ubicacion: 'Vitrina Patrones / Gaveta INS-04', costoUnitario: 890, proyectoOrigen: 'Generación de Vapor', stock: 12, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-INS-00520', descripcion: 'Transmisor de Presión Rosemount 3051 HART 4-20mA Coplanar', almacenTipo: 'ESPECIALIZADO', categoria: 'Instrumentación', ubicacion: 'Bóveda Equipos / Estante B-01', costoUnitario: 18500, proyectoOrigen: 'Stock Estratégico MP-1', stock: 5, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-ELE-00055', descripcion: 'Contactor Siemens 3RT2026-1BB40 24Vdc 25A 3P', almacenTipo: 'ESPECIALIZADO', categoria: 'Eléctrica', ubicacion: 'Gabinete ELEC-02 / Gaveta 05', costoUnitario: 1350, proyectoOrigen: 'Tablero MCC-04', stock: 8, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'ALM-PLC-00018', descripcion: 'Tarjeta Entradas Analógicas 8ch 4-20mA Allen-Bradley 1756-IF8', almacenTipo: 'ESPECIALIZADO', categoria: 'Automatización PLC', ubicacion: 'Bóveda PLC / Anaquel C-02', costoUnitario: 24200, proyectoOrigen: 'Migración Control MP-1', stock: 3, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-001', descripcion: 'Cable Apantallado Belden 2x18 AWG (Rollo remanente de proyecto)', almacenTipo: 'ESPECIALIZADO', categoria: 'Remanentes Técnicos', ubicacion: 'Rack Sobrantes / Carrete 01', costoUnitario: 45, proyectoOrigen: 'Automatización Prensa MP-1', stock: 45, unidad: 'MTS', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-002', descripcion: 'Conectores Swagelok Inox 3/8 Tubing x 1/4 NPT (Excedente)', almacenTipo: 'ESPECIALIZADO', categoria: 'Remanentes Técnicos', ubicacion: 'Gaveta Sobrantes INS-02', costoUnitario: 280, proyectoOrigen: 'Línea de Muestreo Caldera 2', stock: 14, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-003', descripcion: 'Gabinete NEMA 4X Fibra de Vidrio 400x300mm', almacenTipo: 'ESPECIALIZADO', categoria: 'Remanentes Técnicos', ubicacion: 'Estante Sobrantes G-01', costoUnitario: 1950, proyectoOrigen: 'Reparación Bobinadora', stock: 2, unidad: 'PZA', estado: 'DISPONIBLE' },
  { id: 'SOB-2026-004', descripcion: 'Riel DIN Acero Ranurado 1 metro', almacenTipo: 'ESPECIALIZADO', categoria: 'Remanentes Técnicos', ubicacion: 'Rack Metales / Sección DIN', costoUnitario: 95, proyectoOrigen: 'Tablero MCC-04', stock: 9, unidad: 'TRAMO', estado: 'DISPONIBLE' },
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
  const scaleLogo = useRef(new Animated.Value(0.1)).current;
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

    // 2. Aparición dinámica del logotipo PCM: inicia pequeño (0.1), crece hasta casi abarcar el jumbo (1.95) y se contrae a su tamaño final (1.0)
    const animLogo = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacityLogo, {
          toValue: 1.0,
          duration: 350,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleLogo, {
          toValue: 1.95,
          duration: 650,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(scaleLogo, {
        toValue: 1.0,
        duration: 450,
        easing: Easing.inOut(Easing.cubic),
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
          <View style={stylesSplash.cajaJumboCuadrada}>
            {/* 1. ROLLO JUMBO KRAFT 100% LIMPIO (SIN LOGO DURANTE TODO EL VUELO) */}
            <Image
              source={{ uri: JUMBO_SIN_TEXTO_BASE64 }}
              style={stylesSplash.jumboImg}
              resizeMode="contain"
            />

            {/* 2. LOGOTIPO PCM DINÁMICO: APARECE PEQUEÑO, CRECE HASTA CASI ABARCAR EL JUMBO Y TOMA SU TAMAÑO FINAL */}
            <Animated.View
              style={[
                stylesSplash.contenedorLogoStampCentrado,
                {
                  opacity: opacityLogo,
                  transform: [{ scale: scaleLogo }],
                },
              ]}
            >
              <Image
                source={{ uri: LOGO_STAMP_TIGHT_BASE64 }}
                style={stylesSplash.logoStampImg}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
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
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cajaJumboCuadrada: {
    width: 240,
    height: 240,
    position: 'relative',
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
  contenedorLogoStampCentrado: {
    position: 'absolute',
    left: '56.45%',
    top: '37.3%',
    width: '29.1%',
    height: '24.4%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoStampImg: {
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




export {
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
};
