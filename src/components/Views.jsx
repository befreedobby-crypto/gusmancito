import React from 'react';
import { Button } from './ui/Button.jsx';
import { EstadoSimple, Metrica, Posiciones, DescensorView, ModuloLineaView, BloqueMapa, SensorPull, Chip } from './Widgets.jsx';
import { TIEMPOS_PLEGADORA_BASE, MODELOS, SALTO_LINEA } from '../data/constants.js';
import { formatearTiempo } from '../utils/helpers.js';

export function PlegadoraView({ modulos, toggleParada, tiempos, setTiempos, editable = false, onCambiarModulo }) {
  return (
    <EstadoSimple titulo="Plegadora modular">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {modulos.map((m, idx) => (
          <div key={m.id} className={`rounded-2xl border p-3 ${m.parada ? 'border-red-300 bg-red-50' : m.gabinete ? 'bg-white' : 'bg-slate-50'}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <div className="font-black">{idx + 1}. {m.nombre}</div>
                <div className="text-xs text-slate-500">Último: {m.ultimoModelo ?? '-'}</div>
              </div>
              <Button size="sm" variant={m.parada ? 'destructive' : 'outline'} onClick={() => toggleParada(idx)} className="rounded-xl">{m.parada ? 'Reanudar' : 'Parar'}</Button>
            </div>
            <div className="mb-2 rounded-xl bg-white p-2 text-sm shadow-inner">
              {editable ? <select value={m.gabinete ? `${m.gabinete.modelo}-L${m.gabinete.linea}` : 'vacio'} onChange={(e) => onCambiarModulo?.(idx, e.target.value)} className="w-full rounded-lg border p-2 text-sm">{['vacio', ...['12','13','14','16','17'].flatMap((modelo) => [`${modelo}-L1`, `${modelo}-L2`])].map((valor) => <option key={valor} value={valor}>{valor === 'vacio' ? 'Vacío' : `M${valor.split('-')[0]} → L${valor.split('-')[1].slice(1)}`}</option>)}</select> : (m.gabinete ? <><b>M{m.gabinete.modelo}</b> L{m.gabinete.linea} · {m.terminado ? 'Terminado' : `Restan ${m.restante}s`}</> : <span className="text-slate-400">Vacío</span>)}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label>Mismo<input className="mt-1 w-full rounded-lg border p-1" type="number" value={tiempos[idx].mismo} onChange={(e) => setTiempos((arr) => arr.map((x, i) => i === idx ? { ...x, mismo: Number(e.target.value) } : x))} /></label>
              <label>Cambio<input className="mt-1 w-full rounded-lg border p-1" type="number" value={tiempos[idx].cambio} onChange={(e) => setTiempos((arr) => arr.map((x, i) => i === idx ? { ...x, cambio: Number(e.target.value) } : x))} /></label>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-500"><span>Ocup: {formatearTiempo(m.tiempoOcupado)}</span><span>Libre: {formatearTiempo(m.tiempoSinOcupar)}</span><span>Bloq: {formatearTiempo(m.tiempoBloqueado)}</span><span>Camb: {m.cambios}</span><span>Par: {formatearTiempo(m.tiempoParada)}</span><span>Exc: {formatearTiempo(m.excesoParada)}</span></div>
          </div>
        ))}
      </div>
    </EstadoSimple>
  );
}

export function EstacionesView({ titulo, estaciones, linea, setEstaciones, retirarSinEspumar, e9, onToggleParadaEstacion }) {
  function actualizar(id, patch) {
    setEstaciones((arr) => arr.map((e) => e.id === id ? { ...e, ...patch } : e));
  }

  return (
    <EstadoSimple titulo={titulo}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {estaciones.map((e) => (
          <div key={e.id} className={`rounded-2xl border p-3 ${e.apagada ? 'bg-slate-200' : e.parada ? 'bg-red-50' : e.manual ? 'bg-amber-50' : e.gabinete ? 'bg-white' : 'bg-slate-50'}`}>
            <div className="mb-2 flex items-start justify-between gap-2">
              <div><div className="font-black">E{e.id}</div><div className="text-xs text-slate-500">Molde</div></div>
              <select disabled={Boolean(e.gabinete)} value={e.modelo} onChange={(ev) => actualizar(e.id, { modelo: Number(ev.target.value) })} className="rounded-lg border bg-white p-1 text-sm font-bold">
                {MODELOS.map((m) => <option key={m} value={m}>M{m}</option>)}
              </select>
            </div>
            <div className="mb-2 rounded-xl bg-white p-2 text-sm shadow-inner">
              {e.gabinete ? <><b>M{e.gabinete.modelo}</b> · {e.espumadoIniciado === false ? 'pendiente inicio' : formatearTiempo(e.restante)}</> : <span className="text-slate-400">Libre</span>}
            </div>
            <div className="flex flex-wrap gap-1">
              <Button size="sm" variant={e.parada ? 'destructive' : 'outline'} onClick={() => onToggleParadaEstacion ? onToggleParadaEstacion(linea, e.id) : actualizar(e.id, { parada: !e.parada })} className="rounded-xl">{e.parada ? 'Reanudar' : 'Parar'}</Button>
              {linea === 1 && <Button size="sm" variant={e.manual ? 'default' : 'outline'} onClick={() => actualizar(e.id, { manual: !e.manual })} className="rounded-xl">Manual</Button>}
              <Button size="sm" variant={e.apagada ? 'secondary' : 'outline'} onClick={() => actualizar(e.id, { apagada: !e.apagada })} className="rounded-xl">{e.apagada ? 'Encender' : 'Apagar'}</Button>
              {linea === 2 && e.gabinete && <Button size="sm" variant="secondary" onClick={() => retirarSinEspumar(e.id)} className="rounded-xl">Retirar sin espuma</Button>}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-500"><span>Prod: {e.producidos}</span><span>Espera: {formatearTiempo(e.tiempoEsperaGabinete)}</span><span>Ocup: {formatearTiempo(e.tiempoOcupada)}</span><span>Par: {formatearTiempo(e.tiempoParada)}</span></div>
          </div>
        ))}
      </div>
      {linea === 1 && <div className={`rounded-2xl border p-3 ${e9?.gabinete ? 'animate-pulse border-amber-400 bg-amber-50' : 'bg-slate-50'}`}><div className="font-black">E9 salida sin espumar</div><div className="mt-2 rounded-xl bg-white p-2">{e9?.gabinete ? <Chip item={e9.gabinete} /> : <span className="text-sm text-slate-400">Vacía</span>}</div>{e9?.gabinete && <Button className="mt-2 rounded-xl" size="sm" onClick={retirarSinEspumar}>Retirar E9</Button>}</div>}
    </EstadoSimple>
  );
}

export function ColaView({ cola, tiempo, enroqueActivo, setEnroqueActivo, profundidadEnroque, setProfundidadEnroque, ultimoEnroque }) {
  return (
    <EstadoSimple titulo="Cola de plegadora">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-3 text-sm">
        <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={enroqueActivo} onChange={(e) => setEnroqueActivo(e.target.checked)} /> Enroque activo</label>
        <label className="font-bold">Profundidad<input className="ml-2 w-20 rounded-lg border p-1" type="number" value={profundidadEnroque} onChange={(e) => setProfundidadEnroque(Number(e.target.value))} /></label>
        <div className="text-slate-600">Último enroque: {ultimoEnroque || '-'}</div>
      </div>
      <div className="space-y-2">{cola.length === 0 ? <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-400">Sin pedidos pendientes.</div> : cola.map((p, i) => <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-2 text-sm"><span><b>#{i + 1}</b> M{p.modelo} → L{p.linea} · E{p.estacionObjetivo}</span><span className="text-xs text-slate-500">espera {formatearTiempo(tiempo - p.tiempoPedido)}</span></div>)}</div>
    </EstadoSimple>
  );
}

export function GraficoEntregasPlegadora({ entregas }) {
  const datos = entregas.slice(-20);
  const max = Math.max(1, ...datos.map((d) => d.intervalo || 0));
  const promedio = datos.length ? datos.reduce((acc, d) => acc + d.intervalo, 0) / datos.length : 0;
  return (
    <EstadoSimple titulo="Tiempo entre gabinetes terminados en plegadora">
      <div className="grid gap-3 md:grid-cols-3"><Metrica label="Gabinetes terminados plegadora" value={entregas.length} /><Metrica label="Último intervalo" value={datos.length ? formatearTiempo(datos[datos.length - 1].intervalo) : '-'} /><Metrica label="Promedio últimos 20" value={datos.length ? formatearTiempo(promedio) : '-'} /></div>
      <div className="rounded-2xl border bg-white p-3">{datos.length === 0 ? <div className="text-sm text-slate-400">Todavía no terminó ningún gabinete en Pliegue U.</div> : <div className="space-y-2">{datos.map((d, i) => <div key={d.id} className="grid grid-cols-[80px_1fr_80px] items-center gap-2 text-xs"><div className="font-bold">#{entregas.length - datos.length + i + 1}</div><div className="h-5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-800" style={{ width: `${Math.max(4, (d.intervalo / max) * 100)}%` }} /></div><div className="text-right font-bold">{formatearTiempo(d.intervalo)}</div></div>)}</div>}</div>
    </EstadoSimple>
  );
}

export function ListaProduccionPlegadora({ entregas, onExportar }) {
  const ultimas = entregas.slice(-30).reverse();
  return (
    <EstadoSimple titulo="Lista de producción de plegadora">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-white p-3"><div className="text-sm text-slate-600">Registra cada gabinete que termina en <b>Pliegue U</b>.</div><Button size="sm" variant="secondary" onClick={onExportar} className="rounded-xl">Exportar producción plegadora CSV</Button></div>
      <div className="max-h-80 overflow-auto rounded-2xl border bg-white"><table className="w-full text-left text-xs"><thead className="sticky top-0 bg-slate-100 text-slate-600"><tr><th className="p-2">#</th><th className="p-2">Tiempo</th><th className="p-2">Modelo</th><th className="p-2">Línea</th><th className="p-2">Intervalo</th></tr></thead><tbody>{ultimas.length === 0 ? <tr><td colSpan={5} className="p-3 text-slate-400">Todavía no hay producción terminada en plegadora.</td></tr> : ultimas.map((e, idx) => <tr key={e.id} className="border-t"><td className="p-2 font-bold">{entregas.length - idx}</td><td className="p-2">{formatearTiempo(e.tiempo)}</td><td className="p-2 font-bold">M{e.modelo}</td><td className="p-2 font-bold">L{e.linea}</td><td className="p-2">{e.intervalo === 0 ? 'primer gabinete' : formatearTiempo(e.intervalo)}</td></tr>)}</tbody></table></div>
    </EstadoSimple>
  );
}

export function GraficoProduccion({ puntos }) {
  const datos = puntos.slice(-40);
  const max = Math.max(1, ...datos.map((p) => Math.max(p.l1, p.l2, p.total)));
  return (
    <EstadoSimple titulo="Producción acumulada">
      {datos.length === 0 ? <div className="text-sm text-slate-400">La gráfica se completa durante la simulación.</div> : <div className="space-y-2 rounded-2xl border bg-white p-3">{datos.map((p) => <div key={p.tiempo} className="grid grid-cols-[70px_1fr_70px] items-center gap-2 text-xs"><div>{formatearTiempo(p.tiempo)}</div><div className="space-y-1"><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-slate-800" style={{ width: `${(p.l1 / max) * 100}%` }} /></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-slate-500" style={{ width: `${(p.l2 / max) * 100}%` }} /></div></div><div className="text-right font-bold">T:{p.total}</div></div>)}</div>}
      <div className="text-xs text-slate-500">Barra oscura: L1. Barra gris: L2.</div>
    </EstadoSimple>
  );
}

export function CiclogramaPlegadora({ segmentos, tiempo, filtroModulo, setFiltroModulo, onExportar }) {
  const modulos = TIEMPOS_PLEGADORA_BASE.map((m) => m.nombre);
  const ventana = 600;
  const inicioVentana = Math.max(0, tiempo - ventana);
  const visibles = segmentos.filter((s) => s.fin >= inicioVentana && (filtroModulo === 'todos' || s.modulo === filtroModulo));
  const filas = filtroModulo === 'todos' ? modulos : [filtroModulo];
  const estadoClase = { procesando: 'bg-blue-500', bloqueado: 'bg-amber-500', parado: 'bg-red-500', libre: 'bg-slate-300' };
  return (
    <EstadoSimple titulo="Ciclograma de plegadora">
      <div className="flex flex-wrap items-end gap-2 rounded-2xl border bg-white p-3 text-sm"><label className="font-bold">Módulo<select className="ml-2 rounded-xl border p-2" value={filtroModulo} onChange={(e) => setFiltroModulo(e.target.value)}><option value="todos">Todos</option>{modulos.map((m) => <option key={m} value={m}>{m}</option>)}</select></label><Button size="sm" variant="secondary" onClick={onExportar} className="rounded-xl">Exportar ciclograma CSV</Button><div className="text-xs text-slate-500">Ventana visible: últimos {formatearTiempo(ventana)}. Segmentos guardados: {segmentos.length}</div></div>
      <div className="space-y-2 overflow-x-auto rounded-2xl border bg-white p-3"><div className="grid min-w-[900px] grid-cols-[150px_1fr] gap-2 text-xs font-bold text-slate-500"><div>Módulo</div><div className="flex justify-between"><span>{formatearTiempo(inicioVentana)}</span><span>{formatearTiempo(tiempo)}</span></div></div>{filas.map((modulo) => { const segs = visibles.filter((s) => s.modulo === modulo); return <div key={modulo} className="grid min-w-[900px] grid-cols-[150px_1fr] items-center gap-2 text-xs"><div className="font-bold">{modulo}</div><div className="relative h-9 overflow-hidden rounded-xl bg-slate-100">{segs.map((s) => { const left = ((Math.max(s.inicio, inicioVentana) - inicioVentana) / Math.max(1, ventana)) * 100; const width = ((Math.min(s.fin, tiempo) - Math.max(s.inicio, inicioVentana)) / Math.max(1, ventana)) * 100; return <div key={s.id} title={`${s.modulo} | ${s.estado} | ${formatearTiempo(s.inicio)}-${formatearTiempo(s.fin)} | M${s.modelo || '-'} L${s.linea || '-'} | ${s.detalle}`} className={`absolute top-1 h-7 rounded-lg ${estadoClase[s.estado] || 'bg-slate-400'}`} style={{ left: `${left}%`, width: `${Math.max(0.5, width)}%` }} />; })}</div></div>; })}</div>
      <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-blue-100 px-3 py-1 font-bold text-blue-700">Procesando</span><span className="rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-700">Bloqueado</span><span className="rounded-full bg-red-100 px-3 py-1 font-bold text-red-700">Parado</span><span className="rounded-full bg-slate-200 px-3 py-1 font-bold text-slate-700">Libre</span></div>
    </EstadoSimple>
  );
}

export function MezzanineMapaVisual({ brazo, cintaPrevia, roto, mesaSel, mzL1, mzL2, descL1, descL2, auxL1, auxL2, linea1, linea2, sensorPullL1 = 0, sensorPullL2 = 0, sensorCamaraL1 = 0 }) {
  return (
    <EstadoSimple titulo="Mapa visual del Mezzanine">
      <div className="overflow-x-auto rounded-2xl border bg-white p-4">
        <div className="relative h-[760px] min-w-[1060px] rounded-2xl bg-white">
          <div className="absolute left-4 top-4 w-[560px] rounded-2xl border bg-slate-50 p-3 text-xs text-slate-700">
            <b>Lectura:</b> Entrada P1 ↓ P2 ↓ P3 ↓ RotoAscensor ↓ Mesa seleccionadora. Desde la mesa se deriva hacia L2 violeta o L1 celeste. Las auxiliares son ramas laterales del descensor. El sensor Cámara L1 dispara pedido a bobinadora cuando el gabinete pasa de la mesa al ramal L1.
          </div>
          <div className="absolute left-[850px] top-[20px]"><BloqueMapa titulo="Entrada P1" item={cintaPrevia[0]} color="comun" /></div>
          <div className="absolute left-[850px] top-[110px]"><BloqueMapa titulo="Entrada P2" item={cintaPrevia[1]} color="comun" /></div>
          <div className="absolute left-[850px] top-[200px]"><BloqueMapa titulo="Entrada P3" item={cintaPrevia[2]} color="comun" /></div>
          <div className="absolute left-[855px] top-[295px]"><BloqueMapa titulo="Roto" item={roto.gabinete} subtitulo={roto.fase} color="naranja" /></div>
          <div className="absolute left-[855px] top-[385px]"><BloqueMapa titulo="Mesa" item={mesaSel.gabinete} subtitulo={mesaSel.restante ? `${mesaSel.restante}s` : 'selección'} color="verde" /></div>
          <div className="absolute left-[940px] top-[80px] text-5xl font-light text-blue-900">↓</div>
          <div className="absolute left-[940px] top-[170px] text-5xl font-light text-blue-900">↓</div>
          <div className="absolute left-[940px] top-[260px] text-5xl font-light text-blue-900">↓</div>
          <div className="absolute left-[940px] top-[350px] text-5xl font-light text-blue-900">↓</div>
          <div className="absolute left-[790px] top-[365px] text-4xl font-light text-blue-900">↖</div>
          <div className="absolute left-[790px] top-[430px] text-4xl font-light text-blue-900">↙</div>
          <div className="absolute left-[760px] top-[500px]"><SensorPull titulo="Sensor Cámara L1" activo={sensorCamaraL1 > 0} /></div>
          <div className="absolute left-[700px] top-[230px]"><BloqueMapa titulo="L2-P1" item={mzL2[0]} color="l2" /></div>
          <div className="absolute left-[580px] top-[230px]"><BloqueMapa titulo="L2-P2" item={mzL2[1]} color="l2" /></div>
          <div className="absolute left-[460px] top-[230px]"><BloqueMapa titulo="L2-P3" item={mzL2[2]} color="l2" /></div>
          <div className="absolute left-[340px] top-[230px]"><BloqueMapa titulo="Desc L2" item={descL2.gabinete} subtitulo={descL2.fase} color="l2" /></div>
          <div className="absolute left-[235px] top-[230px]"><SensorPull titulo="Sensor L2" activo={sensorPullL2 > 0} /></div>
          <div className="absolute left-[20px] top-[220px] w-[185px]"><BloqueMapa titulo="Salida Línea L2" subtitulo="línea interna L2" item={linea2?.[0]?.posiciones?.[0]} color="linea2" grande /></div>
          <div className="absolute left-[340px] top-[120px]"><BloqueMapa titulo="Aux L2" item={auxL2.gabinete} subtitulo={auxL2.gabinete ? formatearTiempo(auxL2.tiempo) : 'rama aux'} color="l2" auxiliar /></div>
          <div className="absolute left-[655px] top-[250px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[535px] top-[250px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[415px] top-[250px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[300px] top-[250px] text-3xl font-light text-green-700">←</div>
          <div className="absolute left-[205px] top-[250px] text-3xl font-light text-green-700">←</div>
          <div className="absolute left-[370px] top-[185px] text-4xl font-light text-blue-900">↑</div>
          <div className="absolute left-[700px] top-[500px]"><BloqueMapa titulo="L1-P1" item={mzL1[0]} color="l1" /></div>
          <div className="absolute left-[580px] top-[500px]"><BloqueMapa titulo="L1-P2" item={mzL1[1]} color="l1" /></div>
          <div className="absolute left-[460px] top-[500px]"><BloqueMapa titulo="L1-P3" item={mzL1[2]} color="l1" /></div>
          <div className="absolute left-[340px] top-[500px]"><BloqueMapa titulo="L1-P4" item={mzL1[3]} color="l1" /></div>
          <div className="absolute left-[340px] top-[610px]"><BloqueMapa titulo="L1-P5" item={mzL1[4]} color="l1" /></div>
          <div className="absolute left-[220px] top-[610px]"><BloqueMapa titulo="Desc L1" item={descL1.gabinete} subtitulo={descL1.fase} color="l1" /></div>
          <div className="absolute left-[115px] top-[610px]"><SensorPull titulo="Sensor L1" activo={sensorPullL1 > 0} /></div>
          <div className="absolute left-[20px] top-[610px] w-[85px]"><BloqueMapa titulo="Salida Línea L1" subtitulo="línea interna L1" item={linea1?.[0]?.posiciones?.[0]} color="linea1" grande /></div>
          <div className="absolute left-[460px] top-[610px]"><BloqueMapa titulo="Aux L1" item={auxL1.gabinete} subtitulo={auxL1.gabinete ? formatearTiempo(auxL1.tiempo) : 'rama aux'} color="l1" auxiliar /></div>
          <div className="absolute left-[655px] top-[520px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[535px] top-[520px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[415px] top-[520px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[370px] top-[555px] text-4xl font-light text-blue-900">↓</div>
          <div className="absolute left-[310px] top-[630px] text-3xl font-light text-blue-900">←</div>
          <div className="absolute left-[180px] top-[630px] text-3xl font-light text-green-700">←</div>
          <div className="absolute left-[95px] top-[630px] text-3xl font-light text-green-700">←</div>
          <div className="absolute left-[415px] top-[630px] text-3xl font-light text-blue-900">→</div>
          <div className="absolute left-[690px] top-[320px] rounded-2xl border bg-purple-50 px-4 py-2 text-center text-xs font-bold text-purple-900 shadow-sm">L2 violeta</div>
          <div className="absolute left-[690px] top-[600px] rounded-2xl border bg-sky-50 px-4 py-2 text-center text-xs font-bold text-sky-900 shadow-sm">L1 celeste</div>
        </div>
      </div>
    </EstadoSimple>
  );
}

export function BobinadoraView({ modulos, cola, modoPush, setModoPush, listaPushTexto, setListaPushTexto, listaPush, idxPush, generarListaPush, reiniciarPush, ciclo, setCiclo, abocardadora, setAbocardadora, capacidadBobinadas, setCapacidadBobinadas, carrileraBobinadas, capacidadFinal, setCapacidadFinal, stockFinal, precargarFinales, vaciarFinales, recarga, tiempoRecarga, setTiempoRecarga, tiempoCambioCintasTodas, setTiempoCambioCintasTodas, iniciarCambioCintasTodas, estrategiaRecarga, setEstrategiaRecarga, metricas, produccion, consumos, setConsumos, exportar }) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-black">2. Bobinadora de cámaras</h2>
      <EstadoSimple titulo="Control de bobinadora">
        <div className="grid gap-4 lg:grid-cols-4">
          <Metrica label="Modo" value={modoPush ? 'PUSH' : 'PULL'} />
          <Metrica label="Cola pedidos" value={cola.length} />
          <Metrica label="Carrilera bobinadas" value={`${carrileraBobinadas.length}/${capacidadBobinadas}`} />
          <Metrica label="Recarga" value={recarga.activa ? recarga.motivo : 'No'} />
          <Metrica label="L1 parada por falta de cámara" value={formatearTiempo(metricas.tiempoL1DetenidaPorCamara || 0)} />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border bg-white p-3 text-sm">
            <div className="mb-2 font-black">Modo actual: {modoPush ? 'PUSH' : 'PULL'}</div>
            <p className="text-slate-600">Pull usa la señal de los descensores. Push produce según la lista editable sin esperar señal pull.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant={!modoPush ? 'default' : 'outline'} onClick={() => setModoPush(false)} className="rounded-xl">Pull</Button>
              <Button size="sm" variant={modoPush ? 'default' : 'outline'} onClick={() => setModoPush(true)} className="rounded-xl">Push</Button>
              <Button size="sm" variant="secondary" onClick={reiniciarPush} className="rounded-xl">Reiniciar índice</Button>
            </div>
          </div>
          <div className="rounded-2xl border bg-white p-3 text-sm">
            <div className="mb-2 font-black">Lista push</div>
            <div>Índice actual: <b>{listaPush.length ? (idxPush % listaPush.length) + 1 : 0}</b> / {listaPush.length}</div>
            <div className="mt-2 text-xs text-slate-500">Formato editable: <b>13,L1,E2</b>. Una pieza por línea.</div>
            <Button size="sm" variant="secondary" onClick={generarListaPush} className="mt-3 rounded-xl">Generar desde moldes encendidos</Button>
          </div>
          <div className="rounded-2xl border bg-white p-3 text-xs text-slate-600">
            <div className="mb-2 font-black text-slate-900">Próximos push</div>
            {listaPush.length === 0 ? <div>Lista vacía.</div> : listaPush.slice(0, 10).map((x, i) => <div key={`${x.modelo}-${x.linea}-${x.estacionObjetivo}-${i}`} className="rounded-lg bg-slate-50 p-1">#{i + 1} · M{x.modelo} → L{x.linea} · E{x.estacionObjetivo}</div>)}
          </div>
        </div>
        <textarea className="h-44 w-full rounded-2xl border bg-white p-3 font-mono text-xs" value={listaPushTexto} onChange={(e) => setListaPushTexto(e.target.value)} placeholder={['13', '13', '14', '16', '17'].join(SALTO_LINEA)} />
      </EstadoSimple>
      <EstadoSimple titulo="Módulos independientes">
        <div className="grid gap-3 md:grid-cols-3">{modulos.map((m) => <div key={m.id} className={`rounded-2xl border p-3 ${m.parada ? 'bg-red-50' : m.camara ? 'bg-white' : 'bg-slate-50'}`}><div className="flex justify-between"><div className="font-black">Módulo {m.id}</div><div className="text-xs text-slate-500">{m.terminado ? 'espera descarga' : m.camara ? 'bobinando' : 'libre'}</div></div><div className="mt-2 rounded-xl bg-white p-2">{m.camara ? <div><div className="text-2xl font-black">M{m.camara.modelo}</div><div className="text-xs text-slate-500">Restan {m.restante}s · progreso {m.progreso}s</div></div> : <span className="text-slate-400">Libre</span>}</div><div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-500"><span>Ocup: {formatearTiempo(m.tiempoOcupado)}</span><span>Libre: {formatearTiempo(m.tiempoLibre)}</span><span>Bloq: {formatearTiempo(m.tiempoBloqueado)}</span><span>Prod: {m.producidas}</span></div></div>)}</div>
      </EstadoSimple>
      <div className="grid gap-4 xl:grid-cols-2">
        <EstadoSimple titulo="Lista push bobinadora"><div className="mb-2 text-sm">Índice: <b>{listaPush.length ? (idxPush % listaPush.length) + 1 : 0}</b> / {listaPush.length}</div><textarea className="h-44 w-full rounded-2xl border bg-white p-3 font-mono text-xs" value={listaPushTexto} onChange={(e) => setListaPushTexto(e.target.value)} placeholder={['13', '13', '14', '16', '17'].join(SALTO_LINEA)} /></EstadoSimple>
        <EstadoSimple titulo="Materiales por módulo"><div className="grid gap-2 sm:grid-cols-3">{modulos.map((m) => <div key={m.id} className="rounded-2xl border bg-white p-3 text-xs"><div className="mb-2 text-center text-base font-black">Módulo {m.id}</div><div className="grid gap-1"><div><b>Tubo:</b> {(Number(m.stockTuboCm || 0) / 100).toFixed(1)} m</div><div><b>Cinta:</b> {(Number(m.stockCintaCm || 0) / 100).toFixed(1)} m</div><div><b>Lote tubo:</b> {m.loteTubo || 1}</div><div><b>Lote cinta:</b> {m.loteCinta || 1}</div></div></div>)}</div><div className="mt-3 grid gap-2 sm:grid-cols-2"><Metrica label="Scrap tubo total" value={`${(metricas.scrapTuboCm / 100).toFixed(1)} m`} /><Metrica label="Recargas totales" value={metricas.recargasTubo + metricas.recargasCinta} /><Metrica label="Faltantes cámara L1" value={metricas.faltantesCamaraL1 || 0} /></div></EstadoSimple>
      </div>
      <EstadoSimple titulo="Carrileras y cámaras listas">
        <div className="grid gap-3 md:grid-cols-2"><div className="rounded-2xl border bg-white p-3"><div className="font-black">Carrilera bobinadas</div><div className="mt-2 flex flex-wrap gap-2">{carrileraBobinadas.map((c) => <span key={c.id} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-black">M{c.modelo}</span>)}{!carrileraBobinadas.length && <span className="text-sm text-slate-400">Vacía</span>}</div></div><div className="rounded-2xl border bg-white p-3"><div className="mb-2 font-black">Carril final por modelo</div><div className="grid grid-cols-5 gap-2">{Object.keys(stockFinal).map((m) => <div key={m} className="rounded-xl bg-slate-50 p-2 text-center"><div className="text-xs font-bold">M{m}</div><div className="text-xl font-black">{stockFinal[m] || 0}/{capacidadFinal}</div></div>)}</div><div className="mt-3 flex gap-2"><Button size="sm" variant="secondary" onClick={precargarFinales}>Precargar completas</Button><Button size="sm" variant="outline" onClick={vaciarFinales}>Vaciar</Button></div></div></div>
      </EstadoSimple>
      <EstadoSimple titulo="Consumos por modelo"><div className="grid gap-2 md:grid-cols-5">{Object.keys(consumos).map((m) => <div key={m} className="rounded-2xl border bg-white p-2 text-xs"><div className="mb-1 text-center text-lg font-black">M{m}</div><label>Tubo cm<input className="mt-1 w-full rounded border p-1" type="number" value={consumos[m]?.tuboCm ?? 0} onChange={(e) => setConsumos((x) => ({ ...x, [m]: { ...(x[m] || {}), tuboCm: Number(e.target.value) } }))} /></label><label>Cinta cm<input className="mt-1 w-full rounded border p-1" type="number" value={consumos[m]?.cintaCm ?? 0} onChange={(e) => setConsumos((x) => ({ ...x, [m]: { ...(x[m] || {}), cintaCm: Number(e.target.value) } }))} /></label></div>)}</div></EstadoSimple>
      <EstadoSimple titulo="Producción bobinadora"><div className="flex justify-between"><div className="text-sm text-slate-600">Registra cámaras terminadas, material consumido, lote y scrap.</div><Button size="sm" variant="secondary" onClick={exportar}>Exportar bobinadora CSV</Button></div><div className="max-h-64 overflow-auto rounded-2xl border bg-white"><table className="w-full text-left text-xs"><thead className="bg-slate-100"><tr><th className="p-2">#</th><th className="p-2">Tiempo</th><th className="p-2">Modelo</th><th className="p-2">Módulo</th><th className="p-2">Origen</th></tr></thead><tbody>{produccion.slice(-25).reverse().map((p, i) => <tr key={p.id} className="border-t"><td className="p-2">{produccion.length - i}</td><td className="p-2">{formatearTiempo(p.tiempo)}</td><td className="p-2 font-black">M{p.modelo}</td><td className="p-2">{p.modulo}</td><td className="p-2">{p.origen}</td></tr>)}</tbody></table></div></EstadoSimple>
    </section>
  );
}
