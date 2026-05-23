import {
  MODELOS,
  SALTO_LINEA,
  TIEMPOS_PLEGADORA_BASE,
  LINEA_1_BASE,
  LINEA_2_BASE,
  CONSUMOS_CAMARA_BASE,
  TUBO_GRAMOS_POR_METRO,
  TUBO_ROLLO_CM,
  CINTA_ROLLO_CM,
} from '../data/constants.js';

export function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function formatearTiempo(segundos) {
  const total = Math.max(0, Math.round(Number(segundos) || 0));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${min}:${String(seg).padStart(2, '0')}`;
}

export function minASeg(valor) {
  return Math.max(1, Math.round((Number(valor) || 0) * 60));
}

export function parseModelos(texto) {
  return String(texto || '')
    .split(/[\s,;]+/)
    .map((x) => Number(x.trim()))
    .filter((x) => MODELOS.includes(x));
}

export function crearGabinete({ modelo, linea, estacionObjetivo, pedidoId, generadoPorSensor = true }) {
  return {
    id: uid(),
    modelo,
    linea,
    lineaDestino: linea,
    estacionObjetivo,
    pedidoId,
    generadoPorSensor,
  };
}

export function crearPedido({ modelo, linea, estacionObjetivo, tiempoPedido, origen }) {
  return {
    id: uid(),
    modelo,
    linea,
    lineaDestino: linea,
    estacionObjetivo,
    tiempoPedido,
    origen,
  };
}

export function crearModuloPlegadora(base) {
  return {
    ...base,
    gabinete: null,
    restante: 0,
    cicloActual: 0,
    terminado: false,
    ultimoModelo: null,
    parada: false,
    tiempoParada: 0,
    excesoParada: 0,
    umbralExceso: 0,
    tiempoOcupado: 0,
    tiempoSinOcupar: 0,
    tiempoBloqueado: 0,
    cambios: 0,
  };
}

export function crearModulosPlegadora() {
  return TIEMPOS_PLEGADORA_BASE.map(crearModuloPlegadora);
}

export function crearEstacion(id, modelo, extra = {}) {
  return {
    id,
    modelo,
    parada: false,
    manual: false,
    apagada: false,
    gabinete: null,
    restante: 0,
    producidos: 0,
    tiempoOcupada: 0,
    tiempoParada: 0,
    tiempoEsperaGabinete: 0,
    espumadoIniciado: true,
    ...extra,
  };
}

export function crearEstacionesL1() {
  return [13, 13, 13, 13, 13, 14, 16, 17].map((m, i) => crearEstacion(i + 1, m));
}

export function crearEstacionesL2() {
  return [17, 17, 17, 17, 17, 17].map((m, i) => crearEstacion(i + 1, m));
}

export function crearModuloLinea(base, cicloCinta, cicloMesa) {
  return {
    ...base,
    posiciones: Array.from({ length: base.capacidad }, () => null),
    parada: false,
    tiempoParada: 0,
    excesoParada: 0,
    timer: 0,
    ciclo: base.tipo === 'mesa' ? cicloMesa : cicloCinta,
    bloqueado: 0,
  };
}

export function crearLinea(base, cicloCinta, cicloMesa) {
  return base.map((m) => crearModuloLinea(m, cicloCinta, cicloMesa));
}

export function buscarEstacionObjetivo(estaciones, modelo) {
  const estacion = estaciones.find((e) => Number(e.modelo) === Number(modelo) && !e.apagada);
  return estacion?.id ?? 1;
}

export function aplicarMoldesAEstaciones(estaciones, textoMoldes) {
  const modelos = parseModelos(textoMoldes);
  if (!modelos.length) return estaciones;
  return estaciones.map((e, i) => ({
    ...e,
    modelo: modelos[i % modelos.length],
    gabinete: null,
    restante: 0,
    producidos: 0,
    tiempoOcupada: 0,
    tiempoParada: 0,
    tiempoEsperaGabinete: 0,
    espumadoIniciado: true,
  }));
}

export function aplicarEstadoInicialEspumadora(estaciones, linea, cargadas, tiempoEspumaMin) {
  return estaciones.map((e) => ({
    ...e,
    gabinete: cargadas
      ? crearGabinete({
          modelo: e.modelo,
          linea,
          estacionObjetivo: e.id,
          pedidoId: `precarga-espuma-l${linea}-e${e.id}`,
          generadoPorSensor: false,
        })
      : null,
    restante: cargadas ? minASeg(tiempoEspumaMin) : 0,
    espumadoIniciado: !cargadas,
    producidos: 0,
    tiempoOcupada: 0,
    tiempoParada: 0,
    tiempoEsperaGabinete: 0,
  }));
}

export function generarSecuencia(estaciones, ordenBloques) {
  const activas = estaciones.filter((e) => !e.apagada && MODELOS.includes(Number(e.modelo)));
  const bloques = new Map();
  for (const e of activas) {
    if (!bloques.has(e.modelo)) bloques.set(e.modelo, []);
    bloques.get(e.modelo).push({ modelo: e.modelo, estacionObjetivo: e.id });
  }
  const orden = ordenBloques.filter((m) => bloques.has(m));
  for (const m of [...bloques.keys()].sort((a, b) => a - b)) {
    if (!orden.includes(m)) orden.push(m);
  }
  return orden.flatMap((m) => bloques.get(m) || []);
}

export function normalizarPuntoInicial(punto, largo) {
  if (!largo) return 0;
  const n = Math.max(1, Number(punto) || 1);
  return (n - 1) % largo;
}

export function rotarSecuenciaPorPuntoInicial(secuencia, puntoInicial) {
  if (!secuencia.length) return [];
  const inicio = normalizarPuntoInicial(puntoInicial, secuencia.length);
  return [...secuencia.slice(inicio), ...secuencia.slice(0, inicio)];
}

export function aplicarEnroque(cola, modeloActual, activo, profundidad) {
  if (!activo || !modeloActual || cola.length <= 1) return { cola, cambio: null };
  if (cola[0].modelo === modeloActual) return { cola, cambio: null };
  const limite = Math.min(cola.length, Math.max(1, Number(profundidad) || 1));
  const lineaPrimera = cola[0].linea;
  for (let i = 1; i < limite; i += 1) {
    if (cola[i].modelo === modeloActual && cola[i].linea !== lineaPrimera) {
      const elegido = cola[i];
      const nueva = [elegido, ...cola.slice(0, i), ...cola.slice(i + 1)];
      return { cola: nueva, cambio: { pedido: elegido, desde: i + 1, hasta: 1 } };
    }
  }
  return { cola, cambio: null };
}

export function calcularCicloModulo(modulo, gabinete) {
  const cambio = modulo.ultimoModelo === null || modulo.ultimoModelo !== gabinete.modelo;
  return { cambio, tiempo: cambio ? Number(modulo.cambio) : Number(modulo.mismo) };
}

export function elegirCompatiblePorEspera(estaciones, modelo) {
  const candidatas = estaciones.filter((e) => !e.apagada && !e.parada && !e.manual && !e.gabinete && e.modelo === modelo);
  candidatas.sort((a, b) => Number(b.tiempoEsperaGabinete || 0) - Number(a.tiempoEsperaGabinete || 0));
  return candidatas[0] || null;
}

export function valorGabinete(item) {
  return item ? `${item.modelo}-L${item.linea}` : 'vacio';
}

export function parseValorGabinete(valor) {
  if (valor === 'vacio') return null;
  const [modeloTxt, lineaTxt] = String(valor).split('-L');
  const modelo = Number(modeloTxt);
  const linea = Number(lineaTxt);
  if (!MODELOS.includes(modelo) || ![1, 2].includes(linea)) return null;
  return { modelo, linea };
}

export function crearGabineteManual({ valor, estacionesL1, estacionesL2, origen }) {
  const datos = parseValorGabinete(valor);
  if (!datos) return null;
  const estaciones = datos.linea === 1 ? estacionesL1 : estacionesL2;
  return crearGabinete({
    modelo: datos.modelo,
    linea: datos.linea,
    estacionObjetivo: buscarEstacionObjetivo(estaciones, datos.modelo),
    pedidoId: origen,
    generadoPorSensor: false,
  });
}

export function crearGabinetePrecargaDesdeSecuencia({ secuencia, indice, linea, origen }) {
  if (!secuencia.length) return null;
  const item = secuencia[indice % secuencia.length];
  return crearGabinete({
    modelo: item.modelo,
    linea,
    estacionObjetivo: item.estacionObjetivo,
    pedidoId: `${origen}-${indice + 1}`,
    generadoPorSensor: false,
  });
}

export function llenarArrayDesdeSecuenciaReversa(cantidad, secuencia, linea, origen, inicio = 0) {
  const arr = Array.from({ length: cantidad }, () => null);
  let cursor = inicio;
  for (let i = cantidad - 1; i >= 0; i -= 1) {
    arr[i] = crearGabinetePrecargaDesdeSecuencia({ secuencia, indice: cursor, linea, origen: `${origen}-P${i + 1}` });
    cursor += 1;
  }
  return { posiciones: arr, siguienteIndice: cursor };
}

export function crearDescensorPrecargadoDesdeSecuencia(secuencia, linea, origen, indice = 0) {
  const gabinete = crearGabinetePrecargaDesdeSecuencia({ secuencia, indice, linea, origen });
  return { gabinete, fase: gabinete ? 'abajo' : 'libre', restante: 0, parada: false };
}

export function llenarModulosLineaDesdeSecuenciaReversa(modulos, secuencia, linea, origen, inicio = 0) {
  let cursor = inicio;
  const nuevos = modulos.map((modulo) => ({ ...modulo, posiciones: [...modulo.posiciones] }));
  for (let m = nuevos.length - 1; m >= 0; m -= 1) {
    const posiciones = [...nuevos[m].posiciones];
    for (let p = posiciones.length - 1; p >= 0; p -= 1) {
      posiciones[p] = crearGabinetePrecargaDesdeSecuencia({ secuencia, indice: cursor, linea, origen: `${origen}-${nuevos[m].id}-P${p + 1}` });
      cursor += 1;
    }
    nuevos[m] = { ...nuevos[m], posiciones };
  }
  return { modulos: nuevos, siguienteIndice: cursor };
}

export function crearSecuenciaCombinada(seqL1, seqL2) {
  const combinada = [];
  const max = Math.max(seqL1.length, seqL2.length);
  for (let i = 0; i < max; i += 1) {
    if (seqL1.length) combinada.push({ ...seqL1[i % seqL1.length], linea: 1 });
    if (seqL2.length) combinada.push({ ...seqL2[i % seqL2.length], linea: 2 });
  }
  return combinada;
}

export function ordenUnicoModelos(textoA, textoB) {
  const base = [...parseModelos(textoA), ...parseModelos(textoB)];
  const vistos = new Set();
  const orden = [];
  for (const m of base) {
    if (!vistos.has(m)) {
      vistos.add(m);
      orden.push(m);
    }
  }
  for (const m of MODELOS) {
    if (!vistos.has(m)) orden.push(m);
  }
  return orden;
}

export function generarListaPushDesdeSecuencias(seqL1, seqL2, ordenL1, ordenL2) {
  const todos = [
    ...seqL1.map((x) => ({ ...x, linea: 1 })),
    ...seqL2.map((x) => ({ ...x, linea: 2 })),
  ];
  const orden = ordenUnicoModelos(ordenL1, ordenL2);
  return orden.flatMap((modelo) => todos.filter((x) => Number(x.modelo) === Number(modelo)));
}

export function serializarListaPush(lista) {
  return lista.map((x) => `${x.modelo},L${x.linea},E${x.estacionObjetivo}`).join(SALTO_LINEA);
}

export function parseListaPush(texto) {
  return String(texto || '')
    .replaceAll(';', SALTO_LINEA)
    .split(SALTO_LINEA)
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => {
      const partes = linea.split(/[ ,|]+/).map((p) => p.trim()).filter(Boolean);
      const modelo = Number(String(partes[0] || '').replace(/^M/i, ''));
      const lineaDestino = Number(String(partes[1] || '').replace(/^L/i, ''));
      const estacionTxt = partes[2] || 'E1';
      const estacionObjetivo = Number(String(estacionTxt).replace(/^E/i, '')) || 1;
      if (!MODELOS.includes(modelo) || ![1, 2].includes(lineaDestino)) return null;
      return { modelo, linea: lineaDestino, estacionObjetivo };
    })
    .filter(Boolean);
}

export function crearGabinetePrecargaCombinada({ secuencia, indice, origen }) {
  if (!secuencia.length) return null;
  const item = secuencia[indice % secuencia.length];
  return crearGabinete({
    modelo: item.modelo,
    linea: item.linea,
    estacionObjetivo: item.estacionObjetivo,
    pedidoId: `${origen}-${indice + 1}`,
    generadoPorSensor: false,
  });
}

export function llenarArrayCombinadaReversa(cantidad, secuencia, origen, inicio = 0) {
  const arr = Array.from({ length: cantidad }, () => null);
  let cursor = inicio;
  for (let i = cantidad - 1; i >= 0; i -= 1) {
    arr[i] = crearGabinetePrecargaCombinada({ secuencia, indice: cursor, origen: `${origen}-P${i + 1}` });
    cursor += 1;
  }
  return { posiciones: arr, siguienteIndice: cursor };
}

export function llenarPlegadoraDesdeSecuenciaReversa(modulos, secuencia, origen, inicio = 0) {
  let cursor = inicio;
  const nuevos = modulos.map((m) => ({ ...m, gabinete: null, restante: 0, cicloActual: 0, terminado: false }));
  for (let i = nuevos.length - 1; i >= 0; i -= 1) {
    const gabinete = crearGabinetePrecargaCombinada({ secuencia, indice: cursor, origen: `${origen}-${nuevos[i].id}` });
    if (gabinete) {
      nuevos[i] = { ...nuevos[i], gabinete, restante: 0, cicloActual: 0, terminado: true, ultimoModelo: gabinete.modelo };
      cursor += 1;
    }
  }
  return { modulos: nuevos, siguienteIndice: cursor };
}

export function generarCSV(filas) {
  const filasSeguras = filas.length ? filas : [{ estado: 'sin datos' }];
  const headers = Object.keys(filasSeguras[0]);
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lineas = [headers.join(','), ...filasSeguras.map((fila) => headers.map((h) => escape(fila[h])).join(','))];
  return lineas.join(SALTO_LINEA);
}

export function descargarCSV(nombreArchivo, filas) {
  const csv = `\ufeff${generarCSV(filas)}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { nombreArchivo, filas: filas.length, csv };
}

export function clonarJSON(valor) {
  return JSON.parse(JSON.stringify(valor));
}

export function describirEstadoModuloPlegadora(modulo) {
  if (modulo.parada) return { estado: 'parado', detalle: 'Módulo detenido' };
  if (modulo.gabinete && modulo.terminado) return { estado: 'bloqueado', detalle: 'Terminado esperando descarga' };
  if (modulo.gabinete) return { estado: 'procesando', detalle: 'Procesando' };
  return { estado: 'libre', detalle: 'Sin gabinete' };
}

export function mismaFirmaCiclograma(a, b) {
  return a.moduloId === b.moduloId && a.estado === b.estado && a.modelo === b.modelo && a.linea === b.linea && a.gabineteId === b.gabineteId && a.detalle === b.detalle;
}

export function actualizarCiclogramaPlegadora(segmentos, modulos, tiempoActual) {
  const nuevos = [...segmentos];
  for (const modulo of modulos) {
    const estado = describirEstadoModuloPlegadora(modulo);
    const gab = modulo.gabinete;
    const segmento = {
      id: uid(),
      modulo: modulo.nombre,
      moduloId: modulo.id,
      inicio: Math.max(0, tiempoActual - 1),
      fin: tiempoActual,
      duracion: 1,
      estado: estado.estado,
      detalle: estado.detalle,
      gabineteId: gab?.id || '',
      pedidoId: gab?.pedidoId || '',
      modelo: gab?.modelo || '',
      linea: gab?.linea || '',
    };
    const ultimoIndex = nuevos.map((x) => x.moduloId).lastIndexOf(modulo.id);
    if (ultimoIndex >= 0 && mismaFirmaCiclograma(nuevos[ultimoIndex], segmento)) {
      nuevos[ultimoIndex] = { ...nuevos[ultimoIndex], fin: tiempoActual, duracion: tiempoActual - nuevos[ultimoIndex].inicio };
    } else {
      nuevos.push(segmento);
    }
  }
  return nuevos.slice(-1200);
}

export function probarInicioEspumadoPendiente() {
  const estaciones = aplicarEstadoInicialEspumadora([crearEstacion(1, 12)], 1, true, 5.3);
  return estaciones[0].gabinete?.modelo === 12 && estaciones[0].restante === 318 && estaciones[0].espumadoIniciado === false;
}

export function crearModulosBobinadora() {
  return [1, 2, 3].map((id) => ({
    id,
    camara: null,
    restante: 0,
    cicloActual: 0,
    progreso: 0,
    terminado: false,
    parada: false,
    tiempoOcupado: 0,
    tiempoLibre: 0,
    tiempoBloqueado: 0,
    tiempoParada: 0,
    producidas: 0,
    stockTuboCm: TUBO_ROLLO_CM,
    stockCintaCm: CINTA_ROLLO_CM,
    loteTubo: 1,
    loteCinta: 1,
  }));
}

export function crearStockModelos(valor = 0) {
  return MODELOS.reduce((acc, modelo) => ({ ...acc, [modelo]: valor }), {});
}

export function crearPedidoCamara({ modelo, tiempoPedido, origen }) {
  return { id: uid(), modelo: Number(modelo), tiempoPedido, origen };
}

export function parseListaPushBobinadora(texto) {
  return String(texto || '')
    .replaceAll(';', SALTO_LINEA)
    .split(SALTO_LINEA)
    .map((x) => Number(String(x).trim().replace(/^M/i, '')))
    .filter((x) => MODELOS.includes(x));
}

export function serializarListaPushBobinadora(lista) {
  return lista.map((x) => String(x.modelo ?? x)).join(SALTO_LINEA);
}

export function generarListaPushBobinadoraL1(estaciones, ordenBloques) {
  return generarSecuencia(estaciones, parseModelos(ordenBloques)).map((x) => x.modelo);
}

export function elegirModuloBobinadoraLibre(modulos) {
  const libres = modulos.filter((m) => !m.camara && !m.parada);
  libres.sort((a, b) => Number(b.tiempoLibre || 0) - Number(a.tiempoLibre || 0));
  return libres[0]?.id ?? null;
}

export function pesoTuboKg(cm) {
  return (Number(cm || 0) / 100) * TUBO_GRAMOS_POR_METRO / 1000;
}

export function ejecutarTests() {
  const seq = generarSecuencia([{ id: 2, modelo: 14 }, { id: 1, modelo: 13 }, { id: 3, modelo: 13, apagada: true }, { id: 4, modelo: 12 }], [13, 12, 14]);
  const cola = [
    crearPedido({ modelo: 14, linea: 1, estacionObjetivo: 1, tiempoPedido: 0 }),
    crearPedido({ modelo: 13, linea: 2, estacionObjetivo: 2, tiempoPedido: 0 }),
  ];
  const enr = aplicarEnroque(cola, 13, true, 2);
  const secuenciaRotada = rotarSecuenciaPorPuntoInicial([{ modelo: 12 }, { modelo: 13 }, { modelo: 14 }], 2);
  const descensorPrecargado = crearDescensorPrecargadoDesdeSecuencia([{ modelo: 17, estacionObjetivo: 2 }], 1, 'test-desc', 0);
  const combinada = crearSecuenciaCombinada([{ modelo: 12, estacionObjetivo: 1 }], [{ modelo: 14, estacionObjetivo: 2 }]);
  const plegadoraPrecargada = llenarPlegadoraDesdeSecuenciaReversa(crearModulosPlegadora(), combinada, 'test-plegadora', 0);
  const tests = [
    { nombre: 'parseModelos acepta separadores', ok: JSON.stringify(parseModelos('12, 13;14 16 17')) === JSON.stringify([12, 13, 14, 16, 17]) },
    { nombre: 'La secuencia agrupa por bloques y omite apagadas', ok: JSON.stringify(seq.map((x) => x.modelo)) === JSON.stringify([13, 12, 14]) },
    { nombre: 'El enroque adelanta por mismo modelo y distinta línea', ok: enr.cola[0].modelo === 13 && enr.cambio?.desde === 2 },
    { nombre: 'El punto inicial rota la secuencia', ok: JSON.stringify(secuenciaRotada.map((x) => x.modelo)) === JSON.stringify([13, 14, 12]) },
    { nombre: 'El descensor inicia precargado abajo', ok: descensorPrecargado.fase === 'abajo' && descensorPrecargado.gabinete?.modelo === 17 },
    { nombre: 'La plegadora precarga desde Pliegue U hacia Picker', ok: plegadoraPrecargada.modulos[7].gabinete?.modelo === 12 && plegadoraPrecargada.modulos[6].gabinete?.linea === 2 },
    { nombre: 'El tiempo se formatea correctamente', ok: formatearTiempo(318) === '5:18' },
    { nombre: 'La espumadora cargada queda pendiente hasta iniciar', ok: probarInicioEspumadoPendiente() },
  ];
  return { tests, aprobados: tests.filter((t) => t.ok).length, total: tests.length };
}
