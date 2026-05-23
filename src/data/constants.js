export const MODELOS = [12, 13, 14, 16, 17];
export const SALTO_LINEA = String.fromCharCode(10);

export const TIEMPOS_PLEGADORA_BASE = [
  { id: 'picker', nombre: 'Picker', mismo: 14, cambio: 14 },
  { id: 'troquelado', nombre: 'Troquelado', mismo: 19, cambio: 21 },
  { id: 'volteo', nombre: 'Volteo', mismo: 12, cambio: 12 },
  { id: 'rolado', nombre: 'Rolado', mismo: 20, cambio: 20 },
  { id: 'pliegueZL', nombre: 'Pliegue ZL', mismo: 20, cambio: 22 },
  { id: 'pegado1', nombre: 'Pegado Cond. 1', mismo: 19, cambio: 19 },
  { id: 'pegado2', nombre: 'Pegado Cond. 2', mismo: 19, cambio: 19 },
  { id: 'pliegueU', nombre: 'Pliegue U', mismo: 19, cambio: 21 },
];

export const LINEA_1_BASE = [
  { id: 'L1-C1', nombre: 'L1-C1 Entrada', tipo: 'cinta', capacidad: 6 },
  { id: 'L1-MG1', nombre: 'L1-MG1 Mesa', tipo: 'mesa', capacidad: 1 },
  { id: 'L1-C2', nombre: 'L1-C2 Cinta', tipo: 'cinta', capacidad: 4 },
  { id: 'L1-MT', nombre: 'L1-MT Transfer', tipo: 'mesa', capacidad: 1 },
  { id: 'L1-C3', nombre: 'L1-C3 Transferencia', tipo: 'cinta', capacidad: 4 },
  { id: 'L1-H', nombre: 'L1-H Horno', tipo: 'horno', capacidad: 1 },
  { id: 'L1-C4', nombre: 'L1-C4 Salida', tipo: 'cinta', capacidad: 2 },
];

export const LINEA_2_BASE = [
  { id: 'L2-C1', nombre: 'L2-C1 Entrada', tipo: 'cinta', capacidad: 6 },
  { id: 'L2-MG1', nombre: 'L2-MG1 Mesa', tipo: 'mesa', capacidad: 1 },
  { id: 'L2-C2', nombre: 'L2-C2 Cinta', tipo: 'cinta', capacidad: 1 },
  { id: 'L2-MG2', nombre: 'L2-MG2 Mesa', tipo: 'mesa', capacidad: 1 },
  { id: 'L2-C3', nombre: 'L2-C3 Cinta', tipo: 'cinta', capacidad: 3 },
  { id: 'L2-H', nombre: 'L2-H Horno', tipo: 'horno', capacidad: 1 },
  { id: 'L2-C4', nombre: 'L2-C4 Salida', tipo: 'cinta', capacidad: 1 },
];

export const CONSUMOS_CAMARA_BASE = {
  12: { tuboCm: 0, cintaCm: 0 },
  13: { tuboCm: 1980.5, cintaCm: 1818.3 },
  14: { tuboCm: 2418.8, cintaCm: 2194.5 },
  16: { tuboCm: 2296, cintaCm: 2102.4 },
  17: { tuboCm: 2625.8, cintaCm: 2382.6 },
};

export const TUBO_GRAMOS_POR_METRO = 31.17;
export const TUBO_ROLLO_KG = 115;
export const TUBO_ROLLO_CM = (TUBO_ROLLO_KG * 1000 / TUBO_GRAMOS_POR_METRO) * 100;
export const CINTA_ROLLO_CM = 740 * 100;
