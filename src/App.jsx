import React, { useEffect, useMemo, useState } from 'react';
import { Button } from './components/ui/Button.jsx';
import { EstadoSimple, Metrica, Posiciones, DescensorView, ModuloLineaView, Chip } from './components/Widgets.jsx';
import { PlegadoraView, EstacionesView, ColaView, GraficoEntregasPlegadora, ListaProduccionPlegadora, GraficoProduccion, CiclogramaPlegadora, MezzanineMapaVisual, BobinadoraView } from './components/Views.jsx';
import {
  MODELOS,
  SALTO_LINEA,
  TIEMPOS_PLEGADORA_BASE,
  LINEA_1_BASE,
  LINEA_2_BASE,
  CONSUMOS_CAMARA_BASE,
  TUBO_ROLLO_CM,
  CINTA_ROLLO_CM,
} from './data/constants.js';
import {
  uid,
  formatearTiempo,
  minASeg,
  parseModelos,
  crearGabinete,
  crearPedido,
  crearModulosPlegadora,
  crearEstacion,
  crearEstacionesL1,
  crearEstacionesL2,
  crearModuloLinea,
  crearLinea,
  buscarEstacionObjetivo,
  aplicarMoldesAEstaciones,
  aplicarEstadoInicialEspumadora,
  generarSecuencia,
  normalizarPuntoInicial,
  rotarSecuenciaPorPuntoInicial,
  aplicarEnroque,
  calcularCicloModulo,
  elegirCompatiblePorEspera,
  valorGabinete,
  parseValorGabinete,
  crearGabineteManual,
  crearGabinetePrecargaDesdeSecuencia,
  llenarArrayDesdeSecuenciaReversa,
  crearDescensorPrecargadoDesdeSecuencia,
  llenarModulosLineaDesdeSecuenciaReversa,
  crearSecuenciaCombinada,
  ordenUnicoModelos,
  generarListaPushDesdeSecuencias,
  serializarListaPush,
  parseListaPush,
  crearGabinetePrecargaCombinada,
  llenarArrayCombinadaReversa,
  llenarPlegadoraDesdeSecuenciaReversa,
  generarCSV,
  descargarCSV,
  clonarJSON,
  describirEstadoModuloPlegadora,
  mismaFirmaCiclograma,
  actualizarCiclogramaPlegadora,
  probarInicioEspumadoPendiente,
  crearModulosBobinadora,
  crearStockModelos,
  crearPedidoCamara,
  parseListaPushBobinadora,
  serializarListaPushBobinadora,
  generarListaPushBobinadoraL1,
  elegirModuloBobinadoraLibre,
  pesoTuboKg,
  ejecutarTests,
} from './utils/helpers.js';

export default function ProgramaGusti() {
  const [tabActiva, setTabActiva] = useState('control');
  const [tiempo, setTiempo] = useState(0);
  const [modoPlay, setModoPlay] = useState('pausa');
  const [tiemposPlegadora, setTiemposPlegadora] = useState(TIEMPOS_PLEGADORA_BASE);
  const [modulosPlegadora, setModulosPlegadora] = useState(() => crearModulosPlegadora());
  const [modeloActualPlegadora, setModeloActualPlegadora] = useState(null);
  const [cola, setCola] = useState([]);
  const [idxL1, setIdxL1] = useState(0);
  const [idxL2, setIdxL2] = useState(0);
  const [ordenBloquesL1, setOrdenBloquesL1] = useState('12,13,14,16,17');
  const [ordenBloquesL2, setOrdenBloquesL2] = useState('12,13,14,16,17');
  const [puntoInicialL1, setPuntoInicialL1] = useState(1);
  const [puntoInicialL2, setPuntoInicialL2] = useState(1);
  const [moldesInicialesL1, setMoldesInicialesL1] = useState('13,13,13,13,13,14,16,17');
  const [moldesInicialesL2, setMoldesInicialesL2] = useState('17,17,17,17,17');
  const [espumadoraL1CargadaInicio, setEspumadoraL1CargadaInicio] = useState(false);
  const [espumadoraL2CargadaInicio, setEspumadoraL2CargadaInicio] = useState(false);
  const [enroqueActivo, setEnroqueActivo] = useState(false);
  const [profundidadEnroque, setProfundidadEnroque] = useState(2);
  const [ultimoEnroque, setUltimoEnroque] = useState('');
  const [modoPushActivo, setModoPushActivo] = useState(false);
  const [listaPushTexto, setListaPushTexto] = useState('');
  const [idxPush, setIdxPush] = useState(0);

  const [tBrazo, setTBrazo] = useState(10);
  const [tCintaPrevia, setTCintaPrevia] = useState(24);
  const [tRoto, setTRoto] = useState(20);
  const [tMesaSel, setTMesaSel] = useState(10);
  const [tMzL1, setTMzL1] = useState(6);
  const [tMzL2, setTMzL2] = useState(6);
  const [tDescL1, setTDescL1] = useState(20);
  const [tDescL2, setTDescL2] = useState(20);
  const [tCintasL1, setTCintasL1] = useState(37);
  const [tMesasL1, setTMesasL1] = useState(10);
  const [tCintasL2, setTCintasL2] = useState(115);
  const [tMesasL2, setTMesasL2] = useState(10);
  const [tEspumaL1, setTEspumaL1] = useState(5.3);
  const [tEspumaL2, setTEspumaL2] = useState(5.3);

  const [brazo, setBrazo] = useState({ gabinete: null, restante: 0, parada: false, reservadoP1: false, ocupacion: 0, paradaTiempo: 0, excesoParada: 0, transferidos: 0 });
  const [cintaPrevia, setCintaPrevia] = useState([null, null, null]);
  const [paradaCintaPrevia, setParadaCintaPrevia] = useState(false);
  const [timerCintaPrevia, setTimerCintaPrevia] = useState(0);
  const [roto, setRoto] = useState({ gabinete: null, fase: 'libre', restante: 0, parada: false });
  const [mesaSel, setMesaSel] = useState({ gabinete: null, restante: 0 });
  const [mzL1, setMzL1] = useState([null, null, null, null, null]);
  const [mzL2, setMzL2] = useState([null, null, null]);
  const [descL1, setDescL1] = useState({ gabinete: null, fase: 'libre', restante: 0, parada: false });
  const [descL2, setDescL2] = useState({ gabinete: null, fase: 'libre', restante: 0, parada: false });
  const [auxL1, setAuxL1] = useState({ gabinete: null, tiempo: 0 });
  const [auxL2, setAuxL2] = useState({ gabinete: null, tiempo: 0 });
  const [linea1, setLinea1] = useState(() => crearLinea(LINEA_1_BASE, 37, 10));
  const [linea2, setLinea2] = useState(() => crearLinea(LINEA_2_BASE, 115, 10));
  const [estL1, setEstL1] = useState(() => crearEstacionesL1());
  const [estL2, setEstL2] = useState(() => crearEstacionesL2());
  const [e9L1, setE9L1] = useState({ gabinete: null, tiempo: 0 });

  const [metricas, setMetricas] = useState({ producidosL1: 0, producidosL2: 0, sinEspumarL1: 0, sinEspumarL2: 0, salidaAuxL1: 0, salidaAuxL2: 0, cambiosGlobales: 0, enroques: 0, entradaL1LibreDisponible: 0, entradaL2LibreDisponible: 0 });
  const [entregasPlegadora, setEntregasPlegadora] = useState([]);
  const [ultimoFinPlegado, setUltimoFinPlegado] = useState(null);
  const [configGuardada, setConfigGuardada] = useState(null);
  const [escenarios, setEscenarios] = useState(() => Array.from({ length: 5 }, (_, i) => ({ id: i + 1, nombre: `Escenario ${i + 1}`, snapshot: null, resultado: null })));
  const [escenarioActivo, setEscenarioActivo] = useState(1);
  const [paradaEventos, setParadaEventos] = useState([]);
  const [produccionPuntos, setProduccionPuntos] = useState([]);
  const [ultimoExport, setUltimoExport] = useState('');
  const [ultimoCSV, setUltimoCSV] = useState(null);
  const [ciclogramaPlegadora, setCiclogramaPlegadora] = useState([]);
  const [filtroCiclograma, setFiltroCiclograma] = useState('todos');
  const [sensorPullL1, setSensorPullL1] = useState(0);
  const [sensorPullL2, setSensorPullL2] = useState(0);
  const [sensorCamaraL1, setSensorCamaraL1] = useState(0);

  const [modoPushBobinadora, setModoPushBobinadora] = useState(false);
  const [listaPushBobinadoraTexto, setListaPushBobinadoraTexto] = useState('');
  const [idxPushBobinadora, setIdxPushBobinadora] = useState(0);
  const [colaBobinadora, setColaBobinadora] = useState([]);
  const [modulosBobinadora, setModulosBobinadora] = useState(() => crearModulosBobinadora());
  const [cicloBobinadora, setCicloBobinadora] = useState(105);
  const [consumosCamara, setConsumosCamara] = useState(CONSUMOS_CAMARA_BASE);
  const [stockTuboCm, setStockTuboCm] = useState(TUBO_ROLLO_CM);
  const [stockCintaCm, setStockCintaCm] = useState(CINTA_ROLLO_CM);
  const [loteTubo, setLoteTubo] = useState(1);
  const [loteCinta, setLoteCinta] = useState(1);
  const [tiempoRecargaBobinadora, setTiempoRecargaBobinadora] = useState(60);
  const [tiempoCambioCintasTodas, setTiempoCambioCintasTodas] = useState(120);
  const [estrategiaRecargaBobinadora, setEstrategiaRecargaBobinadora] = useState('inmediata');
  const [recargaBobinadora, setRecargaBobinadora] = useState({ activa: false, restante: 0, motivo: '', moduloId: null, modelo: null });
  const [capacidadCarrileraBobinadas, setCapacidadCarrileraBobinadas] = useState(10);
  const [carrileraBobinadas, setCarrileraBobinadas] = useState([]);
  const [abocardadora, setAbocardadora] = useState({ camara: null, restante: 0, ciclo: 15, parada: false, tiempoOcupado: 0, tiempoBloqueado: 0, producidas: 0 });
  const [capacidadCarrilFinal, setCapacidadCarrilFinal] = useState(6);
  const [stockCamarasListas, setStockCamarasListas] = useState(() => crearStockModelos(6));
  const [produccionBobinadora, setProduccionBobinadora] = useState([]);
  const [metricasBobinadora, setMetricasBobinadora] = useState({ fabricadas: 0, recargasTubo: 0, recargasCinta: 0, tiempoRecarga: 0, scrapTuboCm: 0, scrapTuboKg: 0, scrapCintaCm: 0, bloqueosCarrilera: 0, faltantesCamaraL1: 0, tiempoL1DetenidaPorCamara: 0 });

  const tests = useMemo(ejecutarTests, []);
  const seqL1Base = useMemo(() => generarSecuencia(estL1, parseModelos(ordenBloquesL1)), [estL1, ordenBloquesL1]);
  const seqL2Base = useMemo(() => generarSecuencia(estL2, parseModelos(ordenBloquesL2)), [estL2, ordenBloquesL2]);
  const seqL1 = useMemo(() => rotarSecuenciaPorPuntoInicial(seqL1Base, puntoInicialL1), [seqL1Base, puntoInicialL1]);
  const seqL2 = useMemo(() => rotarSecuenciaPorPuntoInicial(seqL2Base, puntoInicialL2), [seqL2Base, puntoInicialL2]);
  const listaPush = useMemo(() => parseListaPush(listaPushTexto), [listaPushTexto]);
  const listaPushBobinadora = useMemo(() => parseListaPushBobinadora(listaPushBobinadoraTexto), [listaPushBobinadoraTexto]);

  function pedidoSiguiente(linea, tiempoPedido, i1, i2) {
    const seq = linea === 1 ? seqL1 : seqL2;
    if (!seq.length) return null;
    const idx = linea === 1 ? i1 % seq.length : i2 % seq.length;
    const base = seq[idx];
    return crearPedido({ modelo: base.modelo, linea, estacionObjetivo: base.estacionObjetivo, tiempoPedido, origen: `Descensor L${linea}` });
  }

  function crearSnapshotCompleto() {
    return clonarJSON({
      tiempo, tiemposPlegadora, modulosPlegadora, modeloActualPlegadora, cola, idxL1, idxL2,
      ordenBloquesL1, ordenBloquesL2, puntoInicialL1, puntoInicialL2, moldesInicialesL1, moldesInicialesL2,
      espumadoraL1CargadaInicio, espumadoraL2CargadaInicio, enroqueActivo, profundidadEnroque, ultimoEnroque,
      modoPushActivo, listaPushTexto, idxPush,
      tBrazo, tCintaPrevia, tRoto, tMesaSel, tMzL1, tMzL2, tDescL1, tDescL2, tCintasL1, tMesasL1,
      tCintasL2, tMesasL2, tEspumaL1, tEspumaL2, brazo, cintaPrevia, paradaCintaPrevia, timerCintaPrevia,
      roto, mesaSel, mzL1, mzL2, descL1, descL2, auxL1, auxL2, linea1, linea2, estL1, estL2, e9L1,
      metricas, entregasPlegadora, ultimoFinPlegado, paradaEventos, produccionPuntos, ciclogramaPlegadora, filtroCiclograma,
      sensorPullL1, sensorPullL2, sensorCamaraL1,
      modoPushBobinadora, listaPushBobinadoraTexto, idxPushBobinadora, colaBobinadora, modulosBobinadora, cicloBobinadora,
      consumosCamara, stockTuboCm, stockCintaCm, loteTubo, loteCinta, tiempoRecargaBobinadora, tiempoCambioCintasTodas, estrategiaRecargaBobinadora,
      recargaBobinadora, capacidadCarrileraBobinadas, carrileraBobinadas, abocardadora, capacidadCarrilFinal, stockCamarasListas,
      produccionBobinadora, metricasBobinadora,
    });
  }

  function aplicarSnapshotCompleto(s) {
    if (!s) return;
    setModoPlay('pausa');
    setTiempo(s.tiempo || 0);
    setTiemposPlegadora(s.tiemposPlegadora || TIEMPOS_PLEGADORA_BASE);
    setModulosPlegadora(s.modulosPlegadora || crearModulosPlegadora());
    setModeloActualPlegadora(s.modeloActualPlegadora ?? null);
    setCola(s.cola || []);
    setIdxL1(s.idxL1 || 0);
    setIdxL2(s.idxL2 || 0);
    setOrdenBloquesL1(s.ordenBloquesL1 || '12,13,14,16,17');
    setOrdenBloquesL2(s.ordenBloquesL2 || '12,13,14,16,17');
    setPuntoInicialL1(s.puntoInicialL1 || 1);
    setPuntoInicialL2(s.puntoInicialL2 || 1);
    setMoldesInicialesL1(s.moldesInicialesL1 || '13,13,13,13,13,14,16,17');
    setMoldesInicialesL2(s.moldesInicialesL2 || '17,17,17,17,17');
    setEspumadoraL1CargadaInicio(Boolean(s.espumadoraL1CargadaInicio));
    setEspumadoraL2CargadaInicio(Boolean(s.espumadoraL2CargadaInicio));
    setEnroqueActivo(Boolean(s.enroqueActivo));
    setProfundidadEnroque(s.profundidadEnroque || 2);
    setUltimoEnroque(s.ultimoEnroque || '');
    setModoPushActivo(Boolean(s.modoPushActivo));
    setListaPushTexto(s.listaPushTexto || '');
    setIdxPush(s.idxPush || 0);
    setTBrazo(s.tBrazo ?? 10); setTCintaPrevia(s.tCintaPrevia ?? 24); setTRoto(s.tRoto ?? 20); setTMesaSel(s.tMesaSel ?? 10);
    setTMzL1(s.tMzL1 ?? 6); setTMzL2(s.tMzL2 ?? 6); setTDescL1(s.tDescL1 ?? 20); setTDescL2(s.tDescL2 ?? 20);
    setTCintasL1(s.tCintasL1 ?? 37); setTMesasL1(s.tMesasL1 ?? 10); setTCintasL2(s.tCintasL2 ?? 115); setTMesasL2(s.tMesasL2 ?? 10);
    setTEspumaL1(s.tEspumaL1 ?? 5.3); setTEspumaL2(s.tEspumaL2 ?? 5.3);
    setBrazo(s.brazo || { gabinete: null, restante: 0, parada: false, reservadoP1: false, ocupacion: 0, paradaTiempo: 0, excesoParada: 0, transferidos: 0 });
    setCintaPrevia(s.cintaPrevia || [null, null, null]);
    setParadaCintaPrevia(Boolean(s.paradaCintaPrevia));
    setTimerCintaPrevia(s.timerCintaPrevia || 0);
    setRoto(s.roto || { gabinete: null, fase: 'libre', restante: 0, parada: false });
    setMesaSel(s.mesaSel || { gabinete: null, restante: 0 });
    setMzL1(s.mzL1 || [null, null, null, null, null]);
    setMzL2(s.mzL2 || [null, null, null]);
    setDescL1(s.descL1 || { gabinete: null, fase: 'libre', restante: 0, parada: false });
    setDescL2(s.descL2 || { gabinete: null, fase: 'libre', restante: 0, parada: false });
    setAuxL1(s.auxL1 || { gabinete: null, tiempo: 0 });
    setAuxL2(s.auxL2 || { gabinete: null, tiempo: 0 });
    setLinea1(s.linea1 || crearLinea(LINEA_1_BASE, 37, 10));
    setLinea2(s.linea2 || crearLinea(LINEA_2_BASE, 115, 10));
    setEstL1(s.estL1 || crearEstacionesL1());
    setEstL2(s.estL2 || crearEstacionesL2());
    setE9L1(s.e9L1 || { gabinete: null, tiempo: 0 });
    setMetricas(s.metricas || { producidosL1: 0, producidosL2: 0, sinEspumarL1: 0, sinEspumarL2: 0, salidaAuxL1: 0, salidaAuxL2: 0, cambiosGlobales: 0, enroques: 0, entradaL1LibreDisponible: 0, entradaL2LibreDisponible: 0 });
    setEntregasPlegadora(s.entregasPlegadora || []);
    setUltimoFinPlegado(s.ultimoFinPlegado ?? null);
    setParadaEventos(s.paradaEventos || []);
    setProduccionPuntos(s.produccionPuntos || []);
    setCiclogramaPlegadora(s.ciclogramaPlegadora || []);
    setFiltroCiclograma(s.filtroCiclograma || 'todos');
    setSensorPullL1(s.sensorPullL1 || 0);
    setSensorPullL2(s.sensorPullL2 || 0);
    setSensorCamaraL1(s.sensorCamaraL1 || 0);
    setModoPushBobinadora(Boolean(s.modoPushBobinadora));
    setListaPushBobinadoraTexto(s.listaPushBobinadoraTexto || '');
    setIdxPushBobinadora(s.idxPushBobinadora || 0);
    setColaBobinadora(s.colaBobinadora || []);
    setModulosBobinadora(s.modulosBobinadora || crearModulosBobinadora());
    setCicloBobinadora(s.cicloBobinadora ?? 105);
    setConsumosCamara(s.consumosCamara || CONSUMOS_CAMARA_BASE);
    setStockTuboCm(s.stockTuboCm ?? TUBO_ROLLO_CM);
    setStockCintaCm(s.stockCintaCm ?? CINTA_ROLLO_CM);
    setLoteTubo(s.loteTubo || 1);
    setLoteCinta(s.loteCinta || 1);
    setTiempoRecargaBobinadora(s.tiempoRecargaBobinadora ?? 60);
    setTiempoCambioCintasTodas(s.tiempoCambioCintasTodas ?? 120);
    setEstrategiaRecargaBobinadora(s.estrategiaRecargaBobinadora || 'inmediata');
    setRecargaBobinadora(s.recargaBobinadora || { activa: false, restante: 0, motivo: '', moduloId: null, modelo: null });
    setCapacidadCarrileraBobinadas(s.capacidadCarrileraBobinadas ?? 10);
    setCarrileraBobinadas(s.carrileraBobinadas || []);
    setAbocardadora(s.abocardadora || { camara: null, restante: 0, ciclo: 15, parada: false, tiempoOcupado: 0, tiempoBloqueado: 0, producidas: 0 });
    setCapacidadCarrilFinal(s.capacidadCarrilFinal ?? 6);
    setStockCamarasListas(s.stockCamarasListas || crearStockModelos(6));
    setProduccionBobinadora(s.produccionBobinadora || []);
    setMetricasBobinadora(s.metricasBobinadora || { fabricadas: 0, recargasTubo: 0, recargasCinta: 0, tiempoRecarga: 0, scrapTuboCm: 0, scrapTuboKg: 0, scrapCintaCm: 0, bloqueosCarrilera: 0, faltantesCamaraL1: 0, tiempoL1DetenidaPorCamara: 0 });
  }

  function crearResultadoEscenario(snapshot = crearSnapshotCompleto()) {
    const m = snapshot.metricas || metricas;
    const entregas = snapshot.entregasPlegadora || [];
    const promedioEntrega = entregas.length ? entregas.reduce((acc, x) => acc + Number(x.intervalo || 0), 0) / entregas.length : 0;
    return {
      tiempo: snapshot.tiempo,
      producidosL1: m.producidosL1,
      producidosL2: m.producidosL2,
      totalProducido: Number(m.producidosL1 || 0) + Number(m.producidosL2 || 0),
      sinEspumarL1: m.sinEspumarL1,
      sinEspumarL2: m.sinEspumarL2,
      salidaAuxL1: m.salidaAuxL1,
      salidaAuxL2: m.salidaAuxL2,
      cambiosGlobales: m.cambiosGlobales,
      enroques: m.enroques,
      promedioEntregaPlegadora: Math.round(promedioEntrega),
    };
  }

  function guardarEscenario(id) {
    const snapshot = crearSnapshotCompleto();
    const resultado = crearResultadoEscenario(snapshot);
    setEscenarios((arr) => arr.map((e) => e.id === id ? { ...e, snapshot, resultado } : e));
    setEscenarioActivo(id);
  }

  function cargarEscenario(id) {
    const esc = escenarios.find((e) => e.id === id);
    setEscenarioActivo(id);
    if (esc?.snapshot) aplicarSnapshotCompleto(esc.snapshot);
  }

  function registrarCambioParada(tipo, nombre, iniciando) {
    if (iniciando) {
      setParadaEventos((arr) => [...arr, { id: uid(), tipo, nombre, motivo: 'Parada manual', inicio: tiempo, fin: null, duracion: null }]);
    } else {
      setParadaEventos((arr) => {
        const copia = [...arr];
        for (let i = copia.length - 1; i >= 0; i -= 1) {
          if (copia[i].tipo === tipo && copia[i].nombre === nombre && copia[i].fin === null) {
            copia[i] = { ...copia[i], fin: tiempo, duracion: Math.max(0, tiempo - copia[i].inicio) };
            break;
          }
        }
        return copia;
      });
    }
  }

  function toggleModuloPlegadora(idx) {
    const actual = modulosPlegadora[idx];
    registrarCambioParada('Plegadora', actual.nombre, !actual.parada);
    setModulosPlegadora((arr) => arr.map((m, i) => i === idx ? {
      ...m,
      parada: !m.parada,
      umbralExceso: !m.parada ? (m.gabinete && !m.terminado ? Math.max(0, m.cicloActual - m.restante) : 0) : m.umbralExceso,
      tiempoParada: !m.parada ? 0 : m.tiempoParada,
      excesoParada: !m.parada ? 0 : m.excesoParada,
    } : m));
  }

  function toggleParadaLinea(linea, idx) {
    const arrActual = linea === 1 ? linea1 : linea2;
    const actual = arrActual[idx];
    registrarCambioParada(`Línea ${linea}`, actual.nombre, !actual.parada);
    const setter = linea === 1 ? setLinea1 : setLinea2;
    setter((arr) => arr.map((m, i) => i === idx ? { ...m, parada: !m.parada, tiempoParada: !m.parada ? 0 : m.tiempoParada, excesoParada: !m.parada ? 0 : m.excesoParada } : m));
  }

  function toggleParadaEstacion(linea, id) {
    const estaciones = linea === 1 ? estL1 : estL2;
    const estacion = estaciones.find((e) => e.id === id);
    if (!estacion) return;
    registrarCambioParada(`Espumadora L${linea}`, `E${id}`, !estacion.parada);
    const setter = linea === 1 ? setEstL1 : setEstL2;
    setter((arr) => arr.map((e) => e.id === id ? { ...e, parada: !e.parada } : e));
  }

  function cambiarPosicionModuloLinea(lineaDefault, moduloIdx, posIdx, valor) {
    const setter = lineaDefault === 1 ? setLinea1 : setLinea2;
    setter((arr) => arr.map((modulo, i) => {
      if (i !== moduloIdx) return modulo;
      const posiciones = [...modulo.posiciones];
      posiciones[posIdx] = crearGabineteManual({ valor, estacionesL1: estL1, estacionesL2: estL2, origen: `manual-linea-${lineaDefault}-${modulo.id}-P${posIdx + 1}` });
      return { ...modulo, posiciones };
    }));
  }

  function cambiarCintaPreviaManual(posIdx, valor) {
    if (tiempo !== 0) return;
    setCintaPrevia((arr) => arr.map((p, i) => i === posIdx ? crearGabineteManual({ valor, estacionesL1: estL1, estacionesL2: estL2, origen: `manual-cinta-previa-P${posIdx + 1}` }) : p));
  }

  function cambiarMezzanineManual(lineaMz, posIdx, valor) {
    if (tiempo !== 0) return;
    const setter = lineaMz === 1 ? setMzL1 : setMzL2;
    setter((arr) => arr.map((p, i) => i === posIdx ? crearGabineteManual({ valor, estacionesL1: estL1, estacionesL2: estL2, origen: `manual-mz-l${lineaMz}-P${posIdx + 1}` }) : p));
  }

  function cambiarModuloPlegadoraManual(moduloIdx, valor) {
    if (tiempo !== 0) return;
    setModulosPlegadora((arr) => arr.map((m, i) => {
      if (i !== moduloIdx) return m;
      const gabinete = crearGabineteManual({ valor, estacionesL1: estL1, estacionesL2: estL2, origen: `manual-plegadora-${m.id}` });
      return { ...m, gabinete, restante: 0, cicloActual: 0, terminado: Boolean(gabinete), ultimoModelo: gabinete ? gabinete.modelo : m.ultimoModelo };
    }));
  }

  function cambiarDescensorManual(linea, valor) {
    if (tiempo !== 0) return;
    const setter = linea === 1 ? setDescL1 : setDescL2;
    const gabinete = crearGabineteManual({ valor, estacionesL1: estL1, estacionesL2: estL2, origen: `manual-desc-l${linea}` });
    setter((d) => ({ ...d, gabinete, fase: gabinete ? 'abajo' : 'libre', restante: 0 }));
  }

  function procesarEstaciones(estaciones, simulacionIniciada) {
    let terminados = 0;
    const nuevas = estaciones.map((e) => {
      const ne = { ...e };
      if (ne.parada) ne.tiempoParada += 1;
      if (ne.gabinete) {
        ne.tiempoOcupada += 1;
        if (!ne.parada) {
          if (ne.espumadoIniciado === false) {
            if (simulacionIniciada) ne.espumadoIniciado = true;
          } else {
            ne.restante -= 1;
          }
        }
        if (ne.espumadoIniciado !== false && ne.restante <= 0) {
          ne.gabinete = null;
          ne.restante = 0;
          ne.producidos += 1;
          terminados += 1;
        }
      } else if (!ne.parada && !ne.manual && !ne.apagada) {
        ne.tiempoEsperaGabinete += 1;
      }
      return ne;
    });
    return { nuevas, terminados };
  }

  function intentarEntrarEspuma(linea, modulos, estaciones) {
    const ultimoModulo = modulos[modulos.length - 1];
    const ultimoIdx = ultimoModulo.posiciones.length - 1;
    const gab = ultimoModulo.posiciones[ultimoIdx];
    if (!gab) return { modulos, estaciones, entro: false, sinEspumar: false };
    const normal = elegirCompatiblePorEspera(estaciones, gab.modelo);
    const nuevosMod = modulos.map((m) => ({ ...m, posiciones: [...m.posiciones] }));
    if (normal) {
      const nuevasEst = estaciones.map((e) => e.id === normal.id ? { ...e, gabinete: gab, restante: linea === 1 ? minASeg(tEspumaL1) : minASeg(tEspumaL2), espumadoIniciado: true } : e);
      nuevosMod[nuevosMod.length - 1].posiciones[ultimoIdx] = null;
      return { modulos: nuevosMod, estaciones: nuevasEst, entro: true, sinEspumar: false };
    }
    if (linea === 1) {
      const manualCompatible = estaciones.some((e) => e.manual && !e.apagada && e.modelo === gab.modelo);
      if (manualCompatible && !e9L1.gabinete) {
        setE9L1({ gabinete: gab, tiempo: 0 });
        nuevosMod[nuevosMod.length - 1].posiciones[ultimoIdx] = null;
        return { modulos: nuevosMod, estaciones, entro: true, sinEspumar: true };
      }
    }
    return { modulos, estaciones, entro: false, sinEspumar: false };
  }

  function avanzarModuloLinea(modulo, siguiente) {
    const m = { ...modulo, posiciones: [...modulo.posiciones] };
    if (m.parada) { m.tiempoParada += 1; m.excesoParada += 1; return { modulo: m, siguiente, movio: false }; }
    m.timer += 1;
    if (m.timer < m.ciclo) return { modulo: m, siguiente, movio: false };
    const sig = siguiente ? { ...siguiente, posiciones: [...siguiente.posiciones] } : null;
    const last = m.posiciones.length - 1;
    if (m.posiciones[last] && sig && !sig.posiciones[0]) { sig.posiciones[0] = m.posiciones[last]; m.posiciones[last] = null; }
    else if (m.posiciones[last] && sig) { m.bloqueado += 1; return { modulo: m, siguiente: sig, movio: false }; }
    for (let i = m.posiciones.length - 2; i >= 0; i -= 1) {
      if (m.posiciones[i] && !m.posiciones[i + 1]) { m.posiciones[i + 1] = m.posiciones[i]; m.posiciones[i] = null; }
    }
    m.timer = 0;
    return { modulo: m, siguiente: sig, movio: true };
  }

  function tick() {
    const t = tiempo + 1;
    let met = { ...metricas };
    let colaNueva = [...cola];
    let mods = modulosPlegadora.map((m, i) => ({ ...m, ...tiemposPlegadora[i], gabinete: m.gabinete ? { ...m.gabinete } : null }));
    let brazoN = { ...brazo, gabinete: brazo.gabinete ? { ...brazo.gabinete } : null };
    let cinta = [...cintaPrevia];
    let rotoN = { ...roto, gabinete: roto.gabinete ? { ...roto.gabinete } : null };
    let mesaN = { ...mesaSel, gabinete: mesaSel.gabinete ? { ...mesaSel.gabinete } : null };
    let mz1 = [...mzL1];
    let mz2 = [...mzL2];
    let d1 = { ...descL1, gabinete: descL1.gabinete ? { ...descL1.gabinete } : null };
    let d2 = { ...descL2, gabinete: descL2.gabinete ? { ...descL2.gabinete } : null };
    let aux1 = { ...auxL1, gabinete: auxL1.gabinete ? { ...auxL1.gabinete } : null };
    let aux2 = { ...auxL2, gabinete: auxL2.gabinete ? { ...auxL2.gabinete } : null };
    let l1 = linea1.map((m) => ({ ...m, posiciones: [...m.posiciones] }));
    let l2 = linea2.map((m) => ({ ...m, posiciones: [...m.posiciones] }));
    let i1 = idxL1;
    let i2 = idxL2;
    let modeloActual = modeloActualPlegadora;
    let idxPushLocal = idxPush;
    let nuevosFinesPlegadora = [];
    let ultimoFinLocal = ultimoFinPlegado;
    let pulsoSensorL1 = Math.max(0, sensorPullL1 - 1);
    let pulsoSensorL2 = Math.max(0, sensorPullL2 - 1);
    let pulsoSensorCamaraL1 = Math.max(0, sensorCamaraL1 - 1);
    let colaBob = [...colaBobinadora];
    let modsBob = modulosBobinadora.map((m) => ({ ...m, camara: m.camara ? { ...m.camara } : null }));
    let carrBob = [...carrileraBobinadas];
    let aboc = { ...abocardadora, camara: abocardadora.camara ? { ...abocardadora.camara } : null };
    let stockFinal = { ...stockCamarasListas };
    let stockTuboLocal = stockTuboCm;
    let stockCintaLocal = stockCintaCm;
    let loteTuboLocal = loteTubo;
    let loteCintaLocal = loteCinta;
    let recargaLocal = { ...recargaBobinadora };
    let metBob = { ...metricasBobinadora };
    let idxPushBobLocal = idxPushBobinadora;
    let produccionBobNueva = [];

    if (aux1.gabinete) aux1.tiempo += 1;
    if (aux2.gabinete) aux2.tiempo += 1;
    if (e9L1.gabinete) setE9L1((x) => ({ ...x, tiempo: x.tiempo + 1 }));

    const pe1 = procesarEstaciones(estL1, t > 0);
    let est1 = pe1.nuevas;
    const pe2 = procesarEstaciones(estL2, t > 0);
    let est2 = pe2.nuevas;
    met.producidosL1 += pe1.terminados;
    met.producidosL2 += pe2.terminados;

    const ent1 = intentarEntrarEspuma(1, l1, est1);
    l1 = ent1.modulos; est1 = ent1.estaciones; if (ent1.sinEspumar) met.sinEspumarL1 += 1;
    const ent2 = intentarEntrarEspuma(2, l2, est2);
    l2 = ent2.modulos; est2 = ent2.estaciones;

    let bloquearL1PorCamara = false;
    const gabP3L1 = l1[0]?.posiciones?.[2];
    if (gabP3L1 && !gabP3L1.camaraConsumida) {
      const modeloP3 = gabP3L1.modelo;
      if ((stockFinal[modeloP3] || 0) > 0) {
        stockFinal[modeloP3] = (stockFinal[modeloP3] || 0) - 1;
        gabP3L1.camaraConsumida = true;
      } else {
        bloquearL1PorCamara = true;
        metBob.faltantesCamaraL1 += 1;
        metBob.tiempoL1DetenidaPorCamara += 1;
      }
    }
    if (!bloquearL1PorCamara) for (let k = l1.length - 1; k >= 0; k -= 1) { const res = avanzarModuloLinea(l1[k], k < l1.length - 1 ? l1[k + 1] : null); l1[k] = res.modulo; if (res.siguiente) l1[k + 1] = res.siguiente; }
    for (let k = l2.length - 1; k >= 0; k -= 1) { const res = avanzarModuloLinea(l2[k], k < l2.length - 1 ? l2[k + 1] : null); l2[k] = res.modulo; if (res.siguiente) l2[k + 1] = res.siguiente; }
    if (!l1[0].posiciones[0]) met.entradaL1LibreDisponible += 1;
    if (!l2[0].posiciones[0]) met.entradaL2LibreDisponible += 1;

    function avanzarDesc(desc, linea) {
      const half = Math.max(1, Math.round((linea === 1 ? tDescL1 : tDescL2) / 2));
      const lineMods = linea === 1 ? l1 : l2;
      const aux = linea === 1 ? aux1 : aux2;
      if (desc.parada) return { desc, lineMods, aux, genero: null };
      let d = { ...desc };
      let lm = lineMods.map((m) => ({ ...m, posiciones: [...m.posiciones] }));
      let ax = { ...aux };
      let genero = null;
      if (d.gabinete && d.fase === 'bajando') { d.restante -= 1; if (d.restante <= 0) d.fase = 'abajo'; }
      if (d.gabinete && d.fase === 'abajo') {
        const objetivo = linea === 1 ? est1.find((e) => e.id === d.gabinete.estacionObjetivo) : est2.find((e) => e.id === d.gabinete.estacionObjetivo);
        const vaAux = objetivo?.apagada;
        if (vaAux) {
          if (!ax.gabinete) { ax.gabinete = d.gabinete; ax.tiempo = 0; d.gabinete = null; d.fase = 'subiendo'; d.restante = half; if (linea === 1) met.salidaAuxL1 += 1; else met.salidaAuxL2 += 1; }
        } else if (!lm[0].posiciones[0]) {
          lm[0].posiciones[0] = d.gabinete;
          genero = pedidoSiguiente(linea, t, i1, i2);
          d.gabinete = null; d.fase = 'subiendo'; d.restante = half;
        }
      }
      if (!d.gabinete && d.fase === 'subiendo') { d.restante -= 1; if (d.restante <= 0) d.fase = 'libre'; }
      return { desc: d, lineMods: lm, aux: ax, genero };
    }

    let rd1 = avanzarDesc(d1, 1); d1 = rd1.desc; l1 = rd1.lineMods; aux1 = rd1.aux;
    if (rd1.genero) { colaNueva.push(rd1.genero); i1 += 1; pulsoSensorL1 = 5; }
    let rd2 = avanzarDesc(d2, 2); d2 = rd2.desc; l2 = rd2.lineMods; aux2 = rd2.aux;
    if (rd2.genero) { colaNueva.push(rd2.genero); i2 += 1; pulsoSensorL2 = 5; }

    function avanzarIndividual(arr, desc, linea) {
      const nuevo = [...arr];
      const d = { ...desc };
      if (!d.gabinete && d.fase === 'libre' && nuevo[nuevo.length - 1]) { d.gabinete = nuevo[nuevo.length - 1]; d.fase = 'bajando'; d.restante = Math.max(1, Math.round((linea === 1 ? tDescL1 : tDescL2) / 2)); nuevo[nuevo.length - 1] = null; }
      for (let i = nuevo.length - 2; i >= 0; i -= 1) if (nuevo[i] && !nuevo[i + 1]) { nuevo[i + 1] = nuevo[i]; nuevo[i] = null; }
      return { arr: nuevo, desc: d };
    }
    if (t % Math.max(1, tMzL1) === 0) { const r = avanzarIndividual(mz1, d1, 1); mz1 = r.arr; d1 = r.desc; }
    if (t % Math.max(1, tMzL2) === 0) { const r = avanzarIndividual(mz2, d2, 2); mz2 = r.arr; d2 = r.desc; }

    if (mesaN.gabinete) {
      if (mesaN.restante > 0) mesaN.restante -= 1;
      if (mesaN.restante <= 0) {
        const dest = mesaN.gabinete.linea === 1 ? mz1 : mz2;
        if (!dest[0]) {
          const gabMesa = mesaN.gabinete;
          dest[0] = gabMesa;
          if (gabMesa.linea === 1) {
            mz1 = dest;
            colaBob.push(crearPedidoCamara({ modelo: gabMesa.modelo, tiempoPedido: t, origen: 'Sensor cámara L1' }));
            pulsoSensorCamaraL1 = 5;
          } else mz2 = dest;
          mesaN.gabinete = null;
        }
      }
    }

    if (!rotoN.parada) {
      if (rotoN.gabinete && rotoN.fase === 'subiendo') { rotoN.restante -= 1; if (rotoN.restante <= 0) rotoN.fase = 'arriba'; }
      if (rotoN.gabinete && rotoN.fase === 'arriba' && !mesaN.gabinete) { mesaN.gabinete = rotoN.gabinete; mesaN.restante = tMesaSel; rotoN.gabinete = null; rotoN.fase = 'bajando'; rotoN.restante = Math.max(1, Math.round(tRoto / 2)); }
      if (!rotoN.gabinete && rotoN.fase === 'bajando') { rotoN.restante -= 1; if (rotoN.restante <= 0) { rotoN.fase = 'libre'; rotoN.restante = 0; } }
    }

    let timerCinta = timerCintaPrevia + 1;
    if (!paradaCintaPrevia && timerCinta >= Math.max(1, tCintaPrevia)) {
      if (!rotoN.gabinete && rotoN.fase === 'libre' && cinta[2]) { rotoN.gabinete = cinta[2]; rotoN.fase = 'subiendo'; rotoN.restante = Math.max(1, Math.round(tRoto / 2)); cinta[2] = null; }
      for (let i = 1; i >= 0; i -= 1) if (cinta[i] && !cinta[i + 1]) { cinta[i + 1] = cinta[i]; cinta[i] = null; }
      timerCinta = 0;
    }

    if (brazoN.gabinete && !brazoN.parada) { brazoN.ocupacion += 1; brazoN.restante -= 1; if (brazoN.restante <= 0 && !cinta[0]) { cinta[0] = brazoN.gabinete; brazoN.gabinete = null; brazoN.reservadoP1 = false; brazoN.transferidos += 1; } }
    else if (brazoN.parada) { brazoN.paradaTiempo += 1; brazoN.excesoParada += 1; }

    for (let i = mods.length - 1; i >= 0; i -= 1) {
      const m = mods[i];
      if (m.parada) { m.tiempoParada += 1; m.excesoParada = Math.max(0, m.tiempoParada - (m.umbralExceso || 0)); continue; }
      if (m.gabinete && !m.terminado) {
        m.restante -= 1;
        m.tiempoOcupado += 1;
        if (m.restante <= 0) {
          m.terminado = true;
          if (i === mods.length - 1) {
            const intervalo = ultimoFinLocal === null ? 0 : t - ultimoFinLocal;
            nuevosFinesPlegadora.push({
              id: uid(),
              orden: entregasPlegadora.length + nuevosFinesPlegadora.length + 1,
              tiempo: t,
              tiempoTexto: formatearTiempo(t),
              intervalo,
              intervaloTexto: intervalo === 0 ? 'primer gabinete' : formatearTiempo(intervalo),
              modelo: m.gabinete.modelo,
              linea: m.gabinete.linea,
              gabineteId: m.gabinete.id,
              pedidoId: m.gabinete.pedidoId || '',
              estacionObjetivo: m.gabinete.estacionObjetivo || '',
            });
            ultimoFinLocal = t;
          }
        }
      }
      if (m.gabinete && m.terminado) {
        if (i === mods.length - 1) {
          if (!brazoN.gabinete && !brazoN.parada && !cinta[0] && !brazoN.reservadoP1) { brazoN.gabinete = m.gabinete; brazoN.restante = Math.max(1, tBrazo); brazoN.reservadoP1 = true; m.gabinete = null; m.terminado = false; }
          else m.tiempoBloqueado += 1;
        } else if (!mods[i + 1].gabinete && !mods[i + 1].parada) {
          const gab = m.gabinete;
          const ciclo = calcularCicloModulo(mods[i + 1], gab);
          mods[i + 1].gabinete = gab; mods[i + 1].restante = ciclo.tiempo; mods[i + 1].cicloActual = ciclo.tiempo; mods[i + 1].terminado = false; if (ciclo.cambio) mods[i + 1].cambios += 1; mods[i + 1].ultimoModelo = gab.modelo;
          m.gabinete = null; m.terminado = false;
        } else m.tiempoBloqueado += 1;
      }
      if (!m.gabinete && !m.parada) m.tiempoSinOcupar += 1;
    }

    if (!mods[0].gabinete) {
      let pedido = null;
      if (modoPushActivo && listaPush.length > 0) {
        const itemPush = listaPush[idxPushLocal % listaPush.length];
        pedido = crearPedido({
          modelo: itemPush.modelo,
          linea: itemPush.linea,
          estacionObjetivo: itemPush.estacionObjetivo,
          tiempoPedido: t,
          origen: 'Push plegadora',
        });
        idxPushLocal += 1;
      } else if (colaNueva.length > 0) {
        const enr = aplicarEnroque(colaNueva, modeloActual, enroqueActivo, profundidadEnroque);
        colaNueva = enr.cola;
        if (enr.cambio) { met.enroques += 1; setUltimoEnroque(`M${enr.cambio.pedido.modelo} L${enr.cambio.pedido.linea}: #${enr.cambio.desde} a #1`); }
        pedido = colaNueva.shift();
      }
      if (pedido) {
        if (modeloActual && modeloActual !== pedido.modelo) met.cambiosGlobales += 1;
        modeloActual = pedido.modelo;
        const gab = crearGabinete({ modelo: pedido.modelo, linea: pedido.linea, estacionObjetivo: pedido.estacionObjetivo, pedidoId: pedido.id, generadoPorSensor: !modoPushActivo });
        const ciclo = calcularCicloModulo(mods[0], gab);
        mods[0].gabinete = gab; mods[0].restante = ciclo.tiempo; mods[0].cicloActual = ciclo.tiempo; mods[0].terminado = false; if (ciclo.cambio) mods[0].cambios += 1; mods[0].ultimoModelo = gab.modelo;
      }
    }

    if (recargaLocal.activa) {
      recargaLocal.restante -= 1;
      metBob.tiempoRecarga += 1;
      if (recargaLocal.restante <= 0) {
        if (recargaLocal.motivo === 'cinta general') {
          modsBob = modsBob.map((m) => {
            const nuevoLote = Number(m.loteCinta || 1) + 1;
            return {
              ...m,
              stockCintaCm: CINTA_ROLLO_CM,
              loteCinta: nuevoLote,
              camara: m.camara ? { ...m.camara, loteCinta: nuevoLote } : null,
            };
          });
        } else {
          const idxRecarga = modsBob.findIndex((m) => m.id === recargaLocal.moduloId);
          if (idxRecarga >= 0) {
            if (recargaLocal.motivo === 'tubo') {
              modsBob[idxRecarga].stockTuboCm = Number(modsBob[idxRecarga].stockTuboCm || 0) + TUBO_ROLLO_CM;
              modsBob[idxRecarga].loteTubo = Number(modsBob[idxRecarga].loteTubo || 1) + 1;
              if (modsBob[idxRecarga].camara) modsBob[idxRecarga].camara.loteTubo = modsBob[idxRecarga].loteTubo;
            }
            if (recargaLocal.motivo === 'cinta') {
              modsBob[idxRecarga].stockCintaCm = Number(modsBob[idxRecarga].stockCintaCm || 0) + CINTA_ROLLO_CM;
              modsBob[idxRecarga].loteCinta = Number(modsBob[idxRecarga].loteCinta || 1) + 1;
              if (modsBob[idxRecarga].camara) modsBob[idxRecarga].camara.loteCinta = modsBob[idxRecarga].loteCinta;
            }
          }
        }
        recargaLocal = { activa: false, restante: 0, motivo: '', moduloId: null, modelo: null };
      }
    }

    if (!recargaLocal.activa) {
      if (modoPushBobinadora && listaPushBobinadora.length > 0 && colaBob.length < 3) {
        const modeloPush = listaPushBobinadora[idxPushBobLocal % listaPushBobinadora.length];
        colaBob.push(crearPedidoCamara({ modelo: modeloPush, tiempoPedido: t, origen: 'Push bobinadora' }));
        idxPushBobLocal += 1;
      }

      let moduloLibreId = elegirModuloBobinadoraLibre(modsBob);
      while (moduloLibreId && colaBob.length > 0) {
        const pedidoCam = colaBob.shift();
        const idxModulo = modsBob.findIndex((m) => m.id === moduloLibreId);
        modsBob[idxModulo] = { ...modsBob[idxModulo], camara: { id: uid(), modelo: pedidoCam.modelo, pedidoId: pedidoCam.id, origen: pedidoCam.origen, loteTubo: modsBob[idxModulo].loteTubo || 1, loteCinta: modsBob[idxModulo].loteCinta || 1 }, restante: cicloBobinadora, cicloActual: cicloBobinadora, progreso: 0, terminado: false };
        moduloLibreId = elegirModuloBobinadoraLibre(modsBob);
      }

      for (let i = 0; i < modsBob.length; i += 1) {
        const m = modsBob[i];
        if (m.parada) { m.tiempoParada += 1; continue; }
        if (!m.camara) { m.tiempoLibre += 1; continue; }
        if (m.terminado) {
          if (carrBob.length < capacidadCarrileraBobinadas) { carrBob.push(m.camara); m.camara = null; m.terminado = false; m.restante = 0; m.progreso = 0; }
          else { m.tiempoBloqueado += 1; metBob.bloqueosCarrilera += 1; }
          continue;
        }
        const cons = consumosCamara[m.camara.modelo] || { tuboCm: 0, cintaCm: 0 };
        const tasaTubo = Number(cons.tuboCm || 0) / Math.max(1, cicloBobinadora);
        const tasaCinta = Number(cons.cintaCm || 0) / Math.max(1, cicloBobinadora);
        if (Number(m.stockCintaCm || 0) < tasaCinta) {
          recargaLocal = { activa: true, restante: tiempoRecargaBobinadora, motivo: 'cinta', moduloId: m.id, modelo: m.camara.modelo };
          metBob.recargasCinta += 1;
          break;
        }
        if (Number(m.stockTuboCm || 0) < tasaTubo) {
          const scrapCm = Math.max(0, m.progreso * tasaTubo);
          metBob.scrapTuboCm += scrapCm;
          metBob.scrapTuboKg += pesoTuboKg(scrapCm);
          m.progreso = 0;
          m.restante = cicloBobinadora;
          recargaLocal = { activa: true, restante: tiempoRecargaBobinadora, motivo: 'tubo', moduloId: m.id, modelo: m.camara.modelo };
          metBob.recargasTubo += 1;
          break;
        }
        m.stockTuboCm = Number(m.stockTuboCm || 0) - tasaTubo;
        m.stockCintaCm = Number(m.stockCintaCm || 0) - tasaCinta;
        m.progreso += 1;
        m.restante -= 1;
        m.tiempoOcupado += 1;
        if (m.restante <= 0) {
          m.terminado = true;
          m.producidas += 1;
          metBob.fabricadas += 1;
          produccionBobNueva.push({ id: uid(), tiempo: t, modelo: m.camara.modelo, modulo: m.id, origen: m.camara.origen, pedidoId: m.camara.pedidoId, consumoTuboCm: cons.tuboCm, consumoCintaCm: cons.cintaCm, loteTubo: m.camara.loteTubo, loteCinta: m.camara.loteCinta, stockTuboRestanteCm: m.stockTuboCm, stockCintaRestanteCm: m.stockCintaCm });
        }
      }

      if (!aboc.parada) {
        if (!aboc.camara && carrBob.length > 0) aboc = { ...aboc, camara: carrBob.shift(), restante: aboc.ciclo };
        if (aboc.camara) {
          if (aboc.restante > 0) { aboc.restante -= 1; aboc.tiempoOcupado += 1; }
          if (aboc.restante <= 0) {
            const modelo = aboc.camara.modelo;
            if ((stockFinal[modelo] || 0) < capacidadCarrilFinal) { stockFinal[modelo] = (stockFinal[modelo] || 0) + 1; aboc.camara = null; aboc.producidas += 1; }
            else aboc.tiempoBloqueado += 1;
          }
        }
      }
    }

    setIdxPush(idxPushLocal);
    setTiempo(t); setMetricas(met); setCola(colaNueva); setIdxL1(i1); setIdxL2(i2); setModeloActualPlegadora(modeloActual); setSensorPullL1(pulsoSensorL1); setSensorPullL2(pulsoSensorL2); setSensorCamaraL1(pulsoSensorCamaraL1);
    setColaBobinadora(colaBob); setModulosBobinadora(modsBob); setCarrileraBobinadas(carrBob); setAbocardadora(aboc); setStockCamarasListas(stockFinal); setStockTuboCm(stockTuboLocal); setStockCintaCm(stockCintaLocal); setLoteTubo(loteTuboLocal); setLoteCinta(loteCintaLocal); setRecargaBobinadora(recargaLocal); setMetricasBobinadora(metBob); setIdxPushBobinadora(idxPushBobLocal);
    if (produccionBobNueva.length) setProduccionBobinadora((arr) => [...arr, ...produccionBobNueva]);
    if (nuevosFinesPlegadora.length) { setEntregasPlegadora((arr) => [...arr, ...nuevosFinesPlegadora]); setUltimoFinPlegado(ultimoFinLocal); }
    setCiclogramaPlegadora((arr) => actualizarCiclogramaPlegadora(arr, mods, t));
    setModulosPlegadora(mods); setBrazo(brazoN); setCintaPrevia(cinta); setTimerCintaPrevia(timerCinta); setRoto(rotoN); setMesaSel(mesaN);
    setMzL1(mz1); setMzL2(mz2); setDescL1(d1); setDescL2(d2); setAuxL1(aux1); setAuxL2(aux2); setLinea1(l1); setLinea2(l2); setEstL1(est1); setEstL2(est2);
    if (t % 60 === 0) setProduccionPuntos((arr) => [...arr, { tiempo: t, l1: met.producidosL1, l2: met.producidosL2, total: Number(met.producidosL1 || 0) + Number(met.producidosL2 || 0) }]);
  }

  function avanzarN(n) { for (let i = 0; i < n; i += 1) setTimeout(tick, i * 4); }
  function simularUnaHora() { setModoPlay('pausa'); avanzarN(3600); }

  useEffect(() => {
    if (modoPlay === 'pausa') return undefined;
    const id = window.setInterval(tick, modoPlay === 'normal' ? 1000 : 1000 / 60);
    return () => window.clearInterval(id);
  });

  function reset() {
    setModoPlay('pausa'); setTiempo(0); setCola([]); setIdxL1(0); setIdxL2(0); setModeloActualPlegadora(null); setUltimoEnroque(''); setIdxPush(0);
    setModulosPlegadora(crearModulosPlegadora()); setBrazo({ gabinete: null, restante: 0, parada: false, reservadoP1: false, ocupacion: 0, paradaTiempo: 0, excesoParada: 0, transferidos: 0 });
    setCintaPrevia([null, null, null]); setTimerCintaPrevia(0); setRoto({ gabinete: null, fase: 'libre', restante: 0, parada: false }); setMesaSel({ gabinete: null, restante: 0 });
    setMzL1([null, null, null, null, null]); setMzL2([null, null, null]); setDescL1({ gabinete: null, fase: 'libre', restante: 0, parada: false }); setDescL2({ gabinete: null, fase: 'libre', restante: 0, parada: false });
    setAuxL1({ gabinete: null, tiempo: 0 }); setAuxL2({ gabinete: null, tiempo: 0 }); setLinea1(crearLinea(LINEA_1_BASE, tCintasL1, tMesasL1)); setLinea2(crearLinea(LINEA_2_BASE, tCintasL2, tMesasL2));
    setEstL1(crearEstacionesL1()); setEstL2(crearEstacionesL2()); setE9L1({ gabinete: null, tiempo: 0 });
    setMetricas({ producidosL1: 0, producidosL2: 0, sinEspumarL1: 0, sinEspumarL2: 0, salidaAuxL1: 0, salidaAuxL2: 0, cambiosGlobales: 0, enroques: 0, entradaL1LibreDisponible: 0, entradaL2LibreDisponible: 0 });
    setEntregasPlegadora([]); setUltimoFinPlegado(null); setParadaEventos([]); setProduccionPuntos([]); setCiclogramaPlegadora([]); setSensorPullL1(0); setSensorPullL2(0); setSensorCamaraL1(0);
    setColaBobinadora([]); setModulosBobinadora(crearModulosBobinadora()); setCarrileraBobinadas([]); setAbocardadora({ camara: null, restante: 0, ciclo: 15, parada: false, tiempoOcupado: 0, tiempoBloqueado: 0, producidas: 0 }); setStockCamarasListas(crearStockModelos(6)); setStockTuboCm(TUBO_ROLLO_CM); setStockCintaCm(CINTA_ROLLO_CM); setLoteTubo(1); setLoteCinta(1); setRecargaBobinadora({ activa: false, restante: 0, motivo: '', moduloId: null, modelo: null }); setProduccionBobinadora([]); setMetricasBobinadora({ fabricadas: 0, recargasTubo: 0, recargasCinta: 0, tiempoRecarga: 0, scrapTuboCm: 0, scrapTuboKg: 0, scrapCintaCm: 0, bloqueosCarrilera: 0, faltantesCamaraL1: 0, tiempoL1DetenidaPorCamara: 0 });
  }

  function guardarPredefinido() { setConfigGuardada(crearSnapshotCompleto()); }
  function restaurarPredefinido() { if (configGuardada) aplicarSnapshotCompleto(configGuardada); }

  function cargarMoldesIniciales(linea) {
    if (tiempo !== 0) return;
    if (linea === 1) setEstL1((arr) => aplicarMoldesAEstaciones(arr, moldesInicialesL1));
    else setEstL2((arr) => aplicarMoldesAEstaciones(arr, moldesInicialesL2));
  }

  function cargarTodosLosMoldesIniciales() {
    if (tiempo !== 0) return;
    setEstL1((arr) => aplicarMoldesAEstaciones(arr, moldesInicialesL1));
    setEstL2((arr) => aplicarMoldesAEstaciones(arr, moldesInicialesL2));
  }

  function marcarEspumadoraInicial(linea, cargada) {
    if (tiempo !== 0) return;
    if (linea === 1) { setEspumadoraL1CargadaInicio(cargada); setEstL1((arr) => aplicarEstadoInicialEspumadora(arr, 1, cargada, tEspumaL1)); return; }
    setEspumadoraL2CargadaInicio(cargada); setEstL2((arr) => aplicarEstadoInicialEspumadora(arr, 2, cargada, tEspumaL2));
  }

  function aplicarEstadoInicialTodasLasEspumadoras(cargada) {
    if (tiempo !== 0) return;
    setEspumadoraL1CargadaInicio(cargada); setEspumadoraL2CargadaInicio(cargada);
    setEstL1((arr) => aplicarEstadoInicialEspumadora(arr, 1, cargada, tEspumaL1));
    setEstL2((arr) => aplicarEstadoInicialEspumadora(arr, 2, cargada, tEspumaL2));
  }

  function simularPedidoManual(linea) {
    const p = pedidoSiguiente(linea, tiempo, idxL1, idxL2);
    if (!p) return;
    setCola((c) => [...c, p]);
    if (linea === 1) setIdxL1((x) => x + 1); else setIdxL2((x) => x + 1);
  }

  function generarListaPushEditable() {
    const lista = generarListaPushDesdeSecuencias(seqL1, seqL2, ordenBloquesL1, ordenBloquesL2);
    setListaPushTexto(serializarListaPush(lista));
    setIdxPush(0);
  }

  function reiniciarIndicePush() {
    setIdxPush(0);
  }

  function generarListaPushBobinadoraEditable() {
    setListaPushBobinadoraTexto(serializarListaPushBobinadora(generarListaPushBobinadoraL1(estL1, ordenBloquesL1)));
    setIdxPushBobinadora(0);
  }

  function reiniciarIndicePushBobinadora() { setIdxPushBobinadora(0); }

  function iniciarCambioCintasTodas() {
    if (recargaBobinadora.activa) return;
    setRecargaBobinadora({ activa: true, restante: Math.max(1, Number(tiempoCambioCintasTodas) || 120), motivo: 'cinta general', moduloId: 'todos', modelo: null });
    setMetricasBobinadora((m) => ({ ...m, recargasCinta: Number(m.recargasCinta || 0) + 3 }));
  }

  function precargarCarrilesFinalesBobinadora() { setStockCamarasListas(crearStockModelos(capacidadCarrilFinal)); }
  function vaciarCarrilesFinalesBobinadora() { setStockCamarasListas(crearStockModelos(0)); }

  function precargarDesdeMoldes(linea) {
    if (tiempo !== 0) return;
    if (linea === 1) {
      if (!seqL1.length) return;
      const llenadoLinea = llenarModulosLineaDesdeSecuenciaReversa(linea1, seqL1, 1, 'precarga-linea-l1', 0);
      const descPrecargado = crearDescensorPrecargadoDesdeSecuencia(seqL1, 1, 'precarga-desc-l1', llenadoLinea.siguienteIndice);
      const llenadoMz = llenarArrayDesdeSecuenciaReversa(mzL1.length, seqL1, 1, 'precarga-mz-l1', llenadoLinea.siguienteIndice + 1);
      setLinea1(llenadoLinea.modulos); setDescL1(descPrecargado); setMzL1(llenadoMz.posiciones); return;
    }
    if (!seqL2.length) return;
    const llenadoLinea = llenarModulosLineaDesdeSecuenciaReversa(linea2, seqL2, 2, 'precarga-linea-l2', 0);
    const descPrecargado = crearDescensorPrecargadoDesdeSecuencia(seqL2, 2, 'precarga-desc-l2', llenadoLinea.siguienteIndice);
    const llenadoMz = llenarArrayDesdeSecuenciaReversa(mzL2.length, seqL2, 2, 'precarga-mz-l2', llenadoLinea.siguienteIndice + 1);
    setLinea2(llenadoLinea.modulos); setDescL2(descPrecargado); setMzL2(llenadoMz.posiciones);
  }

  function precargarTodoDesdeMoldes() { if (tiempo !== 0) return; precargarDesdeMoldes(1); precargarDesdeMoldes(2); }

  function precargarPrevioYPlegadoraDesdeMoldes() {
    if (tiempo !== 0) return;
    const combinada = crearSecuenciaCombinada(seqL1, seqL2);
    if (!combinada.length) return;
    const llenadoCintaPrevia = llenarArrayCombinadaReversa(3, combinada, 'precarga-cinta-previa', 0);
    const llenadoPlegadora = llenarPlegadoraDesdeSecuenciaReversa(modulosPlegadora, combinada, 'precarga-plegadora', llenadoCintaPrevia.siguienteIndice);
    setCintaPrevia(llenadoCintaPrevia.posiciones); setModulosPlegadora(llenadoPlegadora.modulos); setModeloActualPlegadora(llenadoPlegadora.modulos[0]?.gabinete?.modelo ?? null);
  }

  function precargarSistemaCompletoDesdeMoldes() { if (tiempo !== 0) return; precargarTodoDesdeMoldes(); precargarPrevioYPlegadoraDesdeMoldes(); }

  function vaciarMezzanineYLineas() {
    if (tiempo !== 0) return;
    setMzL1([null, null, null, null, null]); setMzL2([null, null, null]); setDescL1({ gabinete: null, fase: 'libre', restante: 0, parada: false }); setDescL2({ gabinete: null, fase: 'libre', restante: 0, parada: false }); setCintaPrevia([null, null, null]); setModulosPlegadora((arr) => arr.map((m) => ({ ...m, gabinete: null, restante: 0, cicloActual: 0, terminado: false }))); setLinea1((arr) => arr.map((m) => ({ ...m, posiciones: m.posiciones.map(() => null) }))); setLinea2((arr) => arr.map((m) => ({ ...m, posiciones: m.posiciones.map(() => null) })));
  }

  function exportarParadasCSV() {
    const filas = paradaEventos.map((e) => ({ tipo: e.tipo, nombre: e.nombre, motivo: e.motivo, inicio_seg: e.inicio, inicio: formatearTiempo(e.inicio), fin_seg: e.fin ?? 'abierta', fin: e.fin == null ? 'abierta' : formatearTiempo(e.fin), duracion_seg: e.duracion ?? Math.max(0, tiempo - e.inicio), duracion: formatearTiempo(e.duracion ?? Math.max(0, tiempo - e.inicio)) }));
    const res = descargarCSV('paradas_modulos_estaciones.csv', filas.length ? filas : [{ tipo: 'sin datos', nombre: '', motivo: '', inicio_seg: '', inicio: '', fin_seg: '', fin: '', duracion_seg: '', duracion: '' }]);
    setUltimoExport(`Exportado ${res.nombreArchivo} con ${res.filas} filas`); setUltimoCSV(res);
  }

  function exportarEscenariosCSV() {
    const filas = escenarios.map((e) => ({ escenario: e.nombre, guardado: e.snapshot ? 'sí' : 'no', tiempo_seg: e.resultado?.tiempo ?? '', tiempo: e.resultado ? formatearTiempo(e.resultado.tiempo) : '', producidosL1: e.resultado?.producidosL1 ?? '', producidosL2: e.resultado?.producidosL2 ?? '', totalProducido: e.resultado?.totalProducido ?? '', sinEspumarL1: e.resultado?.sinEspumarL1 ?? '', sinEspumarL2: e.resultado?.sinEspumarL2 ?? '', salidaAuxL1: e.resultado?.salidaAuxL1 ?? '', salidaAuxL2: e.resultado?.salidaAuxL2 ?? '', cambiosGlobales: e.resultado?.cambiosGlobales ?? '', enroques: e.resultado?.enroques ?? '', promedioEntregaPlegadora_seg: e.resultado?.promedioEntregaPlegadora ?? '' }));
    const res = descargarCSV('comparacion_escenarios.csv', filas); setUltimoExport(`Exportado ${res.nombreArchivo} con ${res.filas} filas`); setUltimoCSV(res);
  }

  function exportarMetricasCSV() {
    const filas = [];
    for (const [k, v] of Object.entries(metricas)) filas.push({ grupo: 'metricas_generales', item: k, valor: v, valor_formateado: typeof v === 'number' ? formatearTiempo(v) : v });
    modulosPlegadora.forEach((m) => { filas.push({ grupo: 'plegadora', item: `${m.nombre} ocupado`, valor: m.tiempoOcupado, valor_formateado: formatearTiempo(m.tiempoOcupado) }); filas.push({ grupo: 'plegadora', item: `${m.nombre} sin ocupar`, valor: m.tiempoSinOcupar, valor_formateado: formatearTiempo(m.tiempoSinOcupar) }); filas.push({ grupo: 'plegadora', item: `${m.nombre} bloqueado`, valor: m.tiempoBloqueado, valor_formateado: formatearTiempo(m.tiempoBloqueado) }); filas.push({ grupo: 'plegadora', item: `${m.nombre} parada`, valor: m.tiempoParada, valor_formateado: formatearTiempo(m.tiempoParada) }); });
    estL1.forEach((e) => filas.push({ grupo: 'espumadora_L1', item: `E${e.id} espera`, valor: e.tiempoEsperaGabinete, valor_formateado: formatearTiempo(e.tiempoEsperaGabinete) }));
    estL2.forEach((e) => filas.push({ grupo: 'espumadora_L2', item: `E${e.id} espera`, valor: e.tiempoEsperaGabinete, valor_formateado: formatearTiempo(e.tiempoEsperaGabinete) }));
    const res = descargarCSV('metricas_simulacion.csv', filas); setUltimoExport(`Exportado ${res.nombreArchivo} con ${res.filas} filas`); setUltimoCSV(res);
  }

  function exportarCiclogramaCSV() {
    const filas = ciclogramaPlegadora.map((s) => ({ modulo: s.modulo, inicio_seg: s.inicio, inicio: formatearTiempo(s.inicio), fin_seg: s.fin, fin: formatearTiempo(s.fin), duracion_seg: s.duracion, duracion: formatearTiempo(s.duracion), estado: s.estado, detalle: s.detalle, modelo: s.modelo, linea: s.linea, gabineteId: s.gabineteId, pedidoId: s.pedidoId }));
    const res = descargarCSV('ciclograma_plegadora.csv', filas); setUltimoExport(`Exportado ${res.nombreArchivo} con ${res.filas} filas`); setUltimoCSV(res);
  }

  function exportarProduccionPlegadoraCSV() {
    const filas = entregasPlegadora.map((e, idx) => ({ orden: e.orden || idx + 1, tiempo_fin_seg: e.tiempo, tiempo_fin: e.tiempoTexto || formatearTiempo(e.tiempo), modelo: e.modelo, linea: e.linea, intervalo_desde_anterior_seg: e.intervalo, intervalo_desde_anterior: e.intervaloTexto || (e.intervalo === 0 ? 'primer gabinete' : formatearTiempo(e.intervalo)), gabineteId: e.gabineteId || e.id, pedidoId: e.pedidoId || '', estacionObjetivo: e.estacionObjetivo || '' }));
    const res = descargarCSV('produccion_plegadora.csv', filas.length ? filas : [{ orden: 'sin datos', tiempo_fin_seg: '', tiempo_fin: '', modelo: '', linea: '', intervalo_desde_anterior_seg: '', intervalo_desde_anterior: '', gabineteId: '', pedidoId: '', estacionObjetivo: '' }]);
    setUltimoExport(`Exportado ${res.nombreArchivo} con ${res.filas} filas`); setUltimoCSV(res);
  }

  function copiarUltimoCSV() { setUltimoExport('El portapapeles está bloqueado en este entorno. Seleccioná el texto del cuadro CSV y copialo manualmente, o usá el enlace de descarga.'); }

  function exportarBobinadoraCSV() {
    const filas = produccionBobinadora.map((p, idx) => ({ orden: idx + 1, tiempo_fin_seg: p.tiempo, tiempo_fin: formatearTiempo(p.tiempo), modelo: p.modelo, modulo: p.modulo, origen: p.origen, pedidoId: p.pedidoId, consumo_tubo_cm: p.consumoTuboCm, consumo_tubo_m: Number(p.consumoTuboCm || 0) / 100, consumo_tubo_kg: pesoTuboKg(p.consumoTuboCm), consumo_cinta_cm: p.consumoCintaCm, consumo_cinta_m: Number(p.consumoCintaCm || 0) / 100, lote_tubo_nro: p.loteTubo, lote_cinta_nro: p.loteCinta, stock_tubo_restante_m: Number(p.stockTuboRestanteCm || 0) / 100, stock_cinta_restante_m: Number(p.stockCintaRestanteCm || 0) / 100 }));
    const res = descargarCSV('produccion_bobinadora.csv', filas.length ? filas : [{ orden: 'sin datos' }]);
    setUltimoExport(`Exportado ${res.nombreArchivo} con ${res.filas} filas`); setUltimoCSV(res);
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-900 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"><div><h1 className="text-3xl font-black">Programa Gusti · Simulador pull</h1><p className="text-slate-600">Plegadora modular, brazo, RotoAscensor, Mezzanine, líneas internas y espumadoras.</p></div><div className="flex flex-wrap gap-2"><Button onClick={guardarPredefinido} variant="secondary" className="rounded-2xl">Guardar estado</Button><Button onClick={restaurarPredefinido} variant="outline" className="rounded-2xl">Restaurar estado</Button><Button onClick={reset} variant="outline" className="rounded-2xl">Reiniciar</Button></div></div>

        <div className="sticky top-0 z-30 rounded-2xl border bg-white/90 p-2 shadow-sm backdrop-blur">
          <div className="flex flex-wrap gap-2">
            {[[ 'control', 'Control general' ], [ 'plegadora', 'Plegadora' ], [ 'mezzanine', 'Mezzanine' ], [ 'bobinadora', 'Bobinadora' ], [ 'lineas', 'Líneas internas' ], [ 'espumadoras', 'Espumadoras' ], [ 'metricas', 'Métricas' ]].map(([id, label]) => (
              <Button key={id} size="sm" variant={tabActiva === id ? 'default' : 'outline'} onClick={() => setTabActiva(id)} className="rounded-xl">{label}</Button>
            ))}
          </div>
        </div>

        <section className={`space-y-3 ${tabActiva === 'control' ? '' : 'hidden'}`}><h2 className="text-2xl font-black">Escenarios y vistazo rápido</h2><div className="grid gap-4 xl:grid-cols-3"><EstadoSimple titulo="Escenarios"><div className="grid grid-cols-5 gap-2">{escenarios.map((e) => <Button key={e.id} size="sm" variant={escenarioActivo === e.id ? 'default' : 'outline'} onClick={() => cargarEscenario(e.id)} className="rounded-xl">E{e.id}</Button>)}</div><div className="mt-2 grid grid-cols-2 gap-2"><Button size="sm" onClick={() => guardarEscenario(escenarioActivo)} className="rounded-xl">Guardar escenario activo</Button><Button size="sm" variant="secondary" onClick={exportarEscenariosCSV} className="rounded-xl">Exportar escenarios CSV</Button></div><div className="space-y-1 text-xs text-slate-600">{escenarios.map((e) => <div key={e.id} className="rounded-lg bg-slate-50 p-2"><b>E{e.id}</b> {e.snapshot ? `guardado · Total ${e.resultado?.totalProducido ?? 0}` : 'vacío'}</div>)}</div></EstadoSimple><EstadoSimple titulo="Vistazo rápido"><div className="grid grid-cols-2 gap-2"><Metrica label="Total producido" value={Number(metricas.producidosL1 || 0) + Number(metricas.producidosL2 || 0)} /><Metrica label="Cola plegadora" value={cola.length} /><Metrica label="Auxiliares" value={Number(metricas.salidaAuxL1 || 0) + Number(metricas.salidaAuxL2 || 0)} /><Metrica label="Paradas registradas" value={paradaEventos.length} /></div></EstadoSimple><EstadoSimple titulo="Exportaciones"><div className="grid gap-2"><Button size="sm" variant="secondary" onClick={exportarMetricasCSV} className="rounded-xl">Exportar métricas CSV</Button><Button size="sm" variant="secondary" onClick={exportarParadasCSV} className="rounded-xl">Exportar paradas CSV</Button><Button size="sm" variant="secondary" onClick={exportarEscenariosCSV} className="rounded-xl">Exportar comparación escenarios</Button><Button size="sm" variant="secondary" onClick={exportarCiclogramaCSV} className="rounded-xl">Exportar ciclograma plegadora</Button><Button size="sm" variant="secondary" onClick={exportarProduccionPlegadoraCSV} className="rounded-xl">Exportar producción plegadora</Button>{ultimoExport && <div className="rounded-xl bg-emerald-50 p-2 text-xs font-semibold text-emerald-700">{ultimoExport}</div>}{ultimoCSV?.csv && <div className="space-y-2 rounded-2xl border bg-white p-3 text-xs"><a className="block rounded-xl bg-slate-900 px-3 py-2 text-center font-bold text-white" href={`data:text/csv;charset=utf-8,${encodeURIComponent(ultimoCSV.csv)}`} download={ultimoCSV.nombreArchivo}>Descargar último CSV generado</a><Button size="sm" variant="outline" onClick={copiarUltimoCSV} className="w-full rounded-xl">Copiar CSV</Button><textarea className="h-32 w-full rounded-xl border p-2 font-mono text-[10px]" readOnly value={ultimoCSV.csv} /></div>}</div></EstadoSimple></div></section>

        <section className={`space-y-3 ${tabActiva === 'control' ? '' : 'hidden'}`}><h2 className="text-2xl font-black">1. Variables configurables</h2><div className="grid gap-4 lg:grid-cols-3"><EstadoSimple titulo="Tiempo y controles"><div className="text-5xl font-black">{formatearTiempo(tiempo)}</div><p>Modo: <b>{modoPlay}</b></p><p>Predefinido: <b>{configGuardada ? 'Sí' : 'No'}</b></p><div className="grid grid-cols-3 gap-2"><Button size="sm" onClick={tick} className="rounded-xl">+1s</Button><Button size="sm" onClick={() => avanzarN(60)} variant="secondary" className="rounded-xl">+1min</Button><Button size="sm" onClick={simularUnaHora} variant="secondary" className="rounded-xl">+1 hora</Button><Button size="sm" onClick={() => setModoPlay('normal')} variant={modoPlay === 'normal' ? 'default' : 'outline'} className="rounded-xl">Play</Button><Button size="sm" onClick={() => setModoPlay('x60')} variant={modoPlay === 'x60' ? 'default' : 'outline'} className="rounded-xl">x60</Button><Button size="sm" onClick={() => setModoPlay('pausa')} variant="outline" className="rounded-xl">Pausar</Button></div><div className="mt-2 flex gap-2"><Button size="sm" onClick={() => simularPedidoManual(1)}>Pedido L1</Button><Button size="sm" onClick={() => simularPedidoManual(2)}>Pedido L2</Button></div></EstadoSimple><EstadoSimple titulo="Tiempos generales"><div className="grid grid-cols-2 gap-2 text-sm">{[['Brazo', tBrazo, setTBrazo],['Cinta previa 3P', tCintaPrevia, setTCintaPrevia],['RotoAscensor', tRoto, setTRoto],['Mesa seleccionadora', tMesaSel, setTMesaSel],['MZ L1', tMzL1, setTMzL1],['MZ L2', tMzL2, setTMzL2],['Desc L1', tDescL1, setTDescL1],['Desc L2', tDescL2, setTDescL2],['Cintas L1', tCintasL1, setTCintasL1],['Mesas L1', tMesasL1, setTMesasL1],['Cintas L2', tCintasL2, setTCintasL2],['Mesas L2', tMesasL2, setTMesasL2]].map(([l, v, s]) => <label key={l} className="font-semibold">{l}<input className="mt-1 w-full rounded-lg border p-1" type="number" value={v} onChange={(e) => s(Number(e.target.value))} /></label>)}<label className="font-semibold">Espuma L1 min<input className="mt-1 w-full rounded-lg border p-1" type="number" step="0.1" value={tEspumaL1} onChange={(e) => setTEspumaL1(Number(e.target.value))} /></label><label className="font-semibold">Espuma L2 min<input className="mt-1 w-full rounded-lg border p-1" type="number" step="0.1" value={tEspumaL2} onChange={(e) => setTEspumaL2(Number(e.target.value))} /></label></div></EstadoSimple><EstadoSimple titulo="Secuencias por bloques"><label className="text-sm font-bold">Orden bloques L1<input className="mt-1 w-full rounded-xl border p-2" value={ordenBloquesL1} onChange={(e) => setOrdenBloquesL1(e.target.value)} /></label><label className="text-sm font-bold">Orden bloques L2<input className="mt-1 w-full rounded-xl border p-2" value={ordenBloquesL2} onChange={(e) => setOrdenBloquesL2(e.target.value)} /></label><div className="grid gap-2 sm:grid-cols-2"><label className="text-sm font-bold">Punto inicial L1<input className="mt-1 w-full rounded-xl border p-2" type="number" min="1" max={Math.max(1, seqL1Base.length)} value={puntoInicialL1} onChange={(e) => setPuntoInicialL1(Number(e.target.value))} /></label><label className="text-sm font-bold">Punto inicial L2<input className="mt-1 w-full rounded-xl border p-2" type="number" min="1" max={Math.max(1, seqL2Base.length)} value={puntoInicialL2} onChange={(e) => setPuntoInicialL2(Number(e.target.value))} /></label></div><div className="rounded-xl bg-slate-50 p-2 text-xs"><b>L1:</b> {seqL1.map((x) => `M${x.modelo}(E${x.estacionObjetivo})`).join(' · ') || 'sin secuencia'}</div><div className="rounded-xl bg-slate-50 p-2 text-xs"><b>L2:</b> {seqL2.map((x) => `M${x.modelo}(E${x.estacionObjetivo})`).join(' · ') || 'sin secuencia'}</div><div className="rounded-2xl border bg-white p-3 text-xs"><div className="mb-2 font-black text-slate-700">Moldes iniciales</div><input className="mb-2 w-full rounded-xl border p-2" value={moldesInicialesL1} onChange={(e) => setMoldesInicialesL1(e.target.value)} /><input className="mb-2 w-full rounded-xl border p-2" value={moldesInicialesL2} onChange={(e) => setMoldesInicialesL2(e.target.value)} /><div className="grid gap-2 sm:grid-cols-3"><Button size="sm" variant="secondary" disabled={tiempo !== 0} onClick={() => cargarMoldesIniciales(1)} className="rounded-xl">Cargar moldes L1</Button><Button size="sm" variant="secondary" disabled={tiempo !== 0} onClick={() => cargarMoldesIniciales(2)} className="rounded-xl">Cargar moldes L2</Button><Button size="sm" disabled={tiempo !== 0} onClick={cargarTodosLosMoldesIniciales} className="rounded-xl">Cargar ambos</Button></div></div><div className="rounded-2xl border bg-white p-3 text-xs"><div className="mb-2 font-black text-slate-700">Estado inicial espumadoras</div><div className="grid gap-2 sm:grid-cols-2"><Button size="sm" variant="secondary" disabled={tiempo !== 0} onClick={() => aplicarEstadoInicialTodasLasEspumadoras(false)} className="rounded-xl">Todas libres</Button><Button size="sm" variant="secondary" disabled={tiempo !== 0} onClick={() => aplicarEstadoInicialTodasLasEspumadoras(true)} className="rounded-xl">Todas cargadas</Button><Button size="sm" variant={espumadoraL1CargadaInicio ? 'default' : 'outline'} disabled={tiempo !== 0} onClick={() => marcarEspumadoraInicial(1, true)} className="rounded-xl">L1 cargada</Button><Button size="sm" variant={espumadoraL2CargadaInicio ? 'default' : 'outline'} disabled={tiempo !== 0} onClick={() => marcarEspumadoraInicial(2, true)} className="rounded-xl">L2 cargada</Button></div></div><div className="grid gap-2 sm:grid-cols-2"><Button size="sm" disabled={tiempo !== 0} onClick={precargarTodoDesdeMoldes} className="rounded-xl">Precargar MZ + líneas</Button><Button size="sm" variant="secondary" disabled={tiempo !== 0} onClick={precargarPrevioYPlegadoraDesdeMoldes} className="rounded-xl">Precargar previo + plegadora</Button><Button size="sm" disabled={tiempo !== 0} onClick={precargarSistemaCompletoDesdeMoldes} className="rounded-xl">Precargar sistema completo</Button><Button size="sm" variant="outline" disabled={tiempo !== 0} onClick={vaciarMezzanineYLineas} className="rounded-xl">Vaciar sistema precargado</Button></div></EstadoSimple></div></section>

        <section className={`space-y-3 ${tabActiva === 'plegadora' ? '' : 'hidden'}`}>
          <h2 className="text-2xl font-black">2. Plegadora</h2>
          <EstadoSimple titulo="Modo de alimentación de plegadora">
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border bg-white p-3 text-sm">
                <div className="mb-2 text-lg font-black">Modo actual: {modoPushActivo ? 'PUSH' : 'PULL'}</div>
                <p className="text-slate-600">Pull usa la señal de los descensores. Push produce según la lista editable sin esperar señal pull.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant={modoPushActivo ? 'default' : 'outline'} onClick={() => setModoPushActivo(true)} className="rounded-xl">Activar Push</Button>
                  <Button size="sm" variant={!modoPushActivo ? 'default' : 'outline'} onClick={() => setModoPushActivo(false)} className="rounded-xl">Activar Pull</Button>
                  <Button size="sm" variant="secondary" onClick={reiniciarIndicePush} className="rounded-xl">Reiniciar índice push</Button>
                </div>
              </div>
              <div className="rounded-2xl border bg-white p-3 text-sm">
                <div className="mb-2 font-black">Lista push</div>
                <div>Índice actual: <b>{listaPush.length ? (idxPush % listaPush.length) + 1 : 0}</b> / {listaPush.length}</div>
                <div className="mt-2 text-xs text-slate-500">Formato editable: <b>13,L1,E2</b>. Una pieza por línea.</div>
                <Button size="sm" variant="secondary" onClick={generarListaPushEditable} className="mt-3 rounded-xl">Generar desde moldes encendidos</Button>
              </div>
              <div className="rounded-2xl border bg-white p-3 text-xs text-slate-600">
                <div className="mb-2 font-black text-slate-900">Próximos push</div>
                {listaPush.length === 0 ? <div>Lista vacía.</div> : listaPush.slice(0, 10).map((x, i) => <div key={`${x.modelo}-${x.linea}-${x.estacionObjetivo}-${i}`} className="rounded-lg bg-slate-50 p-1">#{i + 1} · M{x.modelo} → L{x.linea} · E{x.estacionObjetivo}</div>)}
              </div>
            </div>
            <textarea className="h-44 w-full rounded-2xl border bg-white p-3 font-mono text-xs" value={listaPushTexto} onChange={(e) => { setListaPushTexto(e.target.value); setIdxPush(0); }} placeholder={[ '13,L1,E1', '13,L1,E2', '17,L2,E1' ].join(SALTO_LINEA)} />
          </EstadoSimple>
          <PlegadoraView modulos={modulosPlegadora} toggleParada={toggleModuloPlegadora} tiempos={tiemposPlegadora} setTiempos={setTiemposPlegadora} editable={tiempo === 0} onCambiarModulo={cambiarModuloPlegadoraManual} />
          <ColaView cola={cola} tiempo={tiempo} enroqueActivo={enroqueActivo} setEnroqueActivo={setEnroqueActivo} profundidadEnroque={profundidadEnroque} setProfundidadEnroque={setProfundidadEnroque} ultimoEnroque={ultimoEnroque} />
          <GraficoEntregasPlegadora entregas={entregasPlegadora} />
          <ListaProduccionPlegadora entregas={entregasPlegadora} onExportar={exportarProduccionPlegadoraCSV} />
          <CiclogramaPlegadora segmentos={ciclogramaPlegadora} tiempo={tiempo} filtroModulo={filtroCiclograma} setFiltroModulo={setFiltroCiclograma} onExportar={exportarCiclogramaCSV} />
        </section>

        <section className={`space-y-3 ${tabActiva === 'mezzanine' ? '' : 'hidden'}`}>
          <h2 className="text-2xl font-black">2. Mezzanine y transferencia previa</h2>
          <MezzanineMapaVisual brazo={brazo} cintaPrevia={cintaPrevia} roto={roto} mesaSel={mesaSel} mzL1={mzL1} mzL2={mzL2} descL1={descL1} descL2={descL2} auxL1={auxL1} auxL2={auxL2} linea1={linea1} linea2={linea2} sensorPullL1={sensorPullL1} sensorPullL2={sensorPullL2} sensorCamaraL1={sensorCamaraL1} />
          <div className="grid gap-4 lg:grid-cols-3">
            <EstadoSimple titulo="Brazo robótico">
              <div className="rounded-xl bg-slate-50 p-3">{brazo.gabinete ? <Chip item={brazo.gabinete} /> : 'Libre'} {brazo.gabinete && `Restan ${brazo.restante}s`}</div>
              <Button size="sm" variant={brazo.parada ? 'destructive' : 'outline'} onClick={() => { registrarCambioParada('Transferencia', 'Brazo robótico', !brazo.parada); setBrazo((b) => ({ ...b, parada: !b.parada })); }}>{brazo.parada ? 'Reanudar' : 'Parar'}</Button>
            </EstadoSimple>

            <EstadoSimple titulo="Previo a Mezzanine">
              <Posiciones titulo="Cinta previa 3P" posiciones={cintaPrevia} editable={tiempo === 0} onCambiarPosicion={cambiarCintaPreviaManual} />
              <div className="rounded-xl bg-slate-50 p-2 text-sm">RotoAscensor: <b>{roto.fase}</b> {roto.gabinete && <Chip item={roto.gabinete} small />}</div>
              <div className="rounded-xl bg-slate-50 p-2 text-sm">Mesa seleccionadora: {mesaSel.gabinete ? <Chip item={mesaSel.gabinete} small /> : 'vacía'}</div>
            </EstadoSimple>

            <EstadoSimple titulo="Mezzanine">
              <Posiciones titulo="MZ L1 5P" posiciones={mzL1} editable={tiempo === 0} onCambiarPosicion={(posIdx, valor) => cambiarMezzanineManual(1, posIdx, valor)} />
              <div className="rounded-xl border bg-white p-2 text-xs"><div className="mb-1 font-bold">Carga manual Descensor L1</div>{tiempo === 0 ? <select value={valorGabinete(descL1.gabinete)} onChange={(e) => cambiarDescensorManual(1, e.target.value)} className="w-full rounded-lg border p-2 text-sm"><option value="vacio">Vacío</option>{MODELOS.flatMap((modelo) => [`${modelo}-L1`, `${modelo}-L2`]).map((valor) => <option key={valor} value={valor}>{valor}</option>)}</select> : <Chip item={descL1.gabinete} small />}</div>
              <DescensorView titulo="Descensor L1" descensor={descL1} tiempoTotal={tDescL1} auxiliar={auxL1} onParar={() => { registrarCambioParada('Mezzanine', 'Descensor L1', !descL1.parada); setDescL1((d) => ({ ...d, parada: !d.parada })); }} onRetirarAuxiliar={() => setAuxL1({ gabinete: null, tiempo: 0 })} />
              <Posiciones titulo="MZ L2 3P" posiciones={mzL2} editable={tiempo === 0} onCambiarPosicion={(posIdx, valor) => cambiarMezzanineManual(2, posIdx, valor)} />
              <div className="rounded-xl border bg-white p-2 text-xs"><div className="mb-1 font-bold">Carga manual Descensor L2</div>{tiempo === 0 ? <select value={valorGabinete(descL2.gabinete)} onChange={(e) => cambiarDescensorManual(2, e.target.value)} className="w-full rounded-lg border p-2 text-sm"><option value="vacio">Vacío</option>{MODELOS.flatMap((modelo) => [`${modelo}-L1`, `${modelo}-L2`]).map((valor) => <option key={valor} value={valor}>{valor}</option>)}</select> : <Chip item={descL2.gabinete} small />}</div>
              <DescensorView titulo="Descensor L2" descensor={descL2} tiempoTotal={tDescL2} auxiliar={auxL2} onParar={() => { registrarCambioParada('Mezzanine', 'Descensor L2', !descL2.parada); setDescL2((d) => ({ ...d, parada: !d.parada })); }} onRetirarAuxiliar={() => setAuxL2({ gabinete: null, tiempo: 0 })} />
            </EstadoSimple>
          </div>
        </section>

        <section className={`space-y-3 ${tabActiva === 'bobinadora' ? '' : 'hidden'}`}>
          <BobinadoraView modulos={modulosBobinadora} cola={colaBobinadora} modoPush={modoPushBobinadora} setModoPush={setModoPushBobinadora} listaPushTexto={listaPushBobinadoraTexto} setListaPushTexto={setListaPushBobinadoraTexto} listaPush={listaPushBobinadora} idxPush={idxPushBobinadora} generarListaPush={generarListaPushBobinadoraEditable} reiniciarPush={reiniciarIndicePushBobinadora} ciclo={cicloBobinadora} setCiclo={setCicloBobinadora} abocardadora={abocardadora} setAbocardadora={setAbocardadora} capacidadBobinadas={capacidadCarrileraBobinadas} setCapacidadBobinadas={setCapacidadCarrileraBobinadas} carrileraBobinadas={carrileraBobinadas} capacidadFinal={capacidadCarrilFinal} setCapacidadFinal={setCapacidadCarrilFinal} stockFinal={stockCamarasListas} precargarFinales={precargarCarrilesFinalesBobinadora} vaciarFinales={vaciarCarrilesFinalesBobinadora} recarga={recargaBobinadora} tiempoRecarga={tiempoRecargaBobinadora} setTiempoRecarga={setTiempoRecargaBobinadora} tiempoCambioCintasTodas={tiempoCambioCintasTodas} setTiempoCambioCintasTodas={setTiempoCambioCintasTodas} iniciarCambioCintasTodas={iniciarCambioCintasTodas} estrategiaRecarga={estrategiaRecargaBobinadora} setEstrategiaRecarga={setEstrategiaRecargaBobinadora} metricas={metricasBobinadora} produccion={produccionBobinadora} consumos={consumosCamara} setConsumos={setConsumosCamara} exportar={exportarBobinadoraCSV} />
        </section>

        <section className={`space-y-3 ${tabActiva === 'lineas' ? '' : 'hidden'}`}>
          <h2 className="text-2xl font-black">2. Líneas internas</h2>
          <div className="grid gap-4 xl:grid-cols-2">
            <EstadoSimple titulo="Línea interna 1">
              {linea1.map((m, i) => <ModuloLineaView key={m.id} modulo={m} editable={tiempo === 0} onCambiarPosicion={(posIdx, valor) => cambiarPosicionModuloLinea(1, i, posIdx, valor)} onParar={() => toggleParadaLinea(1, i)} />)}
            </EstadoSimple>
            <EstadoSimple titulo="Línea interna 2">
              {linea2.map((m, i) => <ModuloLineaView key={m.id} modulo={m} editable={tiempo === 0} onCambiarPosicion={(posIdx, valor) => cambiarPosicionModuloLinea(2, i, posIdx, valor)} onParar={() => toggleParadaLinea(2, i)} />)}
            </EstadoSimple>
          </div>
        </section>

        <section className={`space-y-3 ${tabActiva === 'espumadoras' ? '' : 'hidden'}`}>
          <h2 className="text-2xl font-black">2. Espumadoras</h2>
          <div className="grid gap-4 xl:grid-cols-2">
            <EstacionesView titulo="Espumadora L1" estaciones={estL1} linea={1} setEstaciones={setEstL1} retirarE9={() => setE9L1({ gabinete: null, tiempo: 0 })} e9={e9L1} onToggleParadaEstacion={toggleParadaEstacion} />
            <EstacionesView titulo="Espumadora L2" estaciones={estL2} linea={2} setEstaciones={setEstL2} onToggleParadaEstacion={toggleParadaEstacion} retirarSinEspumar={(id) => setEstL2((arr) => arr.map((e) => e.id === id ? (e.gabinete ? { ...e, gabinete: null, restante: 0 } : e) : e))} />
          </div>
        </section>

        <section className={`space-y-3 ${tabActiva === 'metricas' ? '' : 'hidden'}`}><h2 className="text-2xl font-black">3. Métricas</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Metrica label="Producción espumada L1" value={metricas.producidosL1} /><Metrica label="Producción espumada L2" value={metricas.producidosL2} /><Metrica label="Sin espumar L1" value={metricas.sinEspumarL1} /><Metrica label="Sin espumar L2" value={metricas.sinEspumarL2} /><Metrica label="Salida auxiliar L1" value={metricas.salidaAuxL1} /><Metrica label="Salida auxiliar L2" value={metricas.salidaAuxL2} /><Metrica label="Cambios globales" value={metricas.cambiosGlobales} /><Metrica label="Enroques" value={metricas.enroques} /><Metrica label="L1-C1-P1 libre disponible" value={formatearTiempo(metricas.entradaL1LibreDisponible)} /><Metrica label="L2-C1-P1 libre disponible" value={formatearTiempo(metricas.entradaL2LibreDisponible)} /><Metrica label="L1 parada por falta de cámara" value={formatearTiempo(metricasBobinadora.tiempoL1DetenidaPorCamara || 0)} /><Metrica label="Faltantes cámara L1" value={metricasBobinadora.faltantesCamaraL1 || 0} /></div><GraficoEntregasPlegadora entregas={entregasPlegadora} /><ListaProduccionPlegadora entregas={entregasPlegadora} onExportar={exportarProduccionPlegadoraCSV} /><GraficoProduccion puntos={produccionPuntos} /><CiclogramaPlegadora segmentos={ciclogramaPlegadora} tiempo={tiempo} filtroModulo={filtroCiclograma} setFiltroModulo={setFiltroCiclograma} onExportar={exportarCiclogramaCSV} /><EstadoSimple titulo="Registro de paradas"><div className="max-h-64 space-y-2 overflow-auto">{paradaEventos.length === 0 ? <div className="text-sm text-slate-400">Sin paradas registradas.</div> : paradaEventos.slice(-30).reverse().map((e) => <div key={e.id} className="rounded-xl bg-white p-2 text-xs"><b>{e.tipo}</b> · {e.nombre} · {e.motivo} · inicio {formatearTiempo(e.inicio)} · {e.fin == null ? 'abierta' : `duración ${formatearTiempo(e.duracion)}`}</div>)}</div></EstadoSimple><EstadoSimple titulo="Pruebas internas"><div className="mb-2 font-bold">{tests.aprobados}/{tests.total} OK</div>{tests.tests.map((t) => <div key={t.nombre} className="rounded-xl bg-white p-2 text-sm"><b className={t.ok ? 'text-emerald-700' : 'text-red-700'}>{t.ok ? 'OK' : 'X'}</b> {t.nombre}</div>)}</EstadoSimple></section>
      </div>
    </div>
  );
}
