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


export {
  ALTO_STATUS,
  MENU_SEMANAL_BASE,
  PERSONAL_COMEDOR,
  COMPANEROS_PLANTA,
};
