import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/Button.jsx';
import { Card, CardContent } from './ui/Card.jsx';
import { MODELOS } from '../data/constants.js';
import { formatearTiempo, valorGabinete, crearGabineteManual } from '../utils/helpers.js';

export function Chip({ item, small = false }) {
  if (!item) {
    return (
      <div className={`${small ? 'min-h-11 px-2' : 'h-14 w-16'} flex flex-col items-center justify-center rounded-xl border border-dashed bg-white/60`}>
        <span className="text-[10px] font-semibold text-slate-400">Vacío</span>
      </div>
    );
  }
  return (
    <motion.div layout className={`flex ${small ? 'min-h-11 px-2' : 'h-14 w-16'} flex-col items-center justify-center rounded-xl border bg-white text-slate-900 shadow-sm`}>
      <span className={`${small ? 'text-xl' : 'text-2xl'} font-black leading-none`}>M{item.modelo}</span>
      <span className={`${small ? 'text-[10px]' : 'text-xs'} font-bold leading-none text-slate-500`}>L{item.linea}</span>
    </motion.div>
  );
}

export function SelectorGabinete({ item, onChange, compacto = false }) {
  return (
    <select value={valorGabinete(item)} onChange={(ev) => onChange(ev.target.value)} className={`${compacto ? 'w-full text-[11px]' : 'w-full text-xs'} rounded-lg border bg-white p-1 font-bold text-slate-700`}>
      <option value="vacio">Vacío</option>
      {opcionesModeloLinea().map((op) => (
        <option key={op.value} value={op.value}>{op.label}</option>
      ))}
    </select>
  );
}

export function opcionesModeloLinea() {
  const opciones = [];
  for (const modelo of MODELOS) {
    opciones.push({ value: `${modelo}-L1`, label: `M${modelo} → L1` });
    opciones.push({ value: `${modelo}-L2`, label: `M${modelo} → L2` });
  }
  return opciones;
}

export function EstadoSimple({ titulo, children }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="space-y-3 p-4">
        <h3 className="text-lg font-black">{titulo}</h3>
        {children}
      </CardContent>
    </Card>
  );
}

export function Metrica({ label, value }) {
  return <div className="rounded-xl bg-white p-3 shadow-sm"><div className="text-xs text-slate-500">{label}</div><div className="text-xl font-black">{value}</div></div>;
}

export function Posiciones({ titulo, posiciones, editable = false, onCambiarPosicion }) {
  return (
    <div className="rounded-2xl border bg-white p-3 text-slate-900">
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span>{titulo}</span>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{posiciones.filter(Boolean).length}/{posiciones.length}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {posiciones.map((p, i) => (
          <div key={i} className="min-w-20 rounded-xl bg-slate-50 p-2 text-center text-xs">
            <div className="mb-1 font-bold text-slate-500">P{i + 1}</div>
            {editable ? <SelectorGabinete item={p} compacto onChange={(valor) => onCambiarPosicion?.(i, valor)} /> : <Chip item={p} small />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DescensorView({ titulo, descensor, tiempoTotal, auxiliar, onParar, onRetirarAuxiliar }) {
  const mitad = Math.max(1, Math.round((Number(tiempoTotal) || 1) / 2));
  return (
    <div className={`rounded-2xl border p-3 ${descensor.parada ? 'border-red-300 bg-red-50' : 'bg-white'}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <div className="font-black">{titulo}</div>
          <div className="text-xs text-slate-500">Ciclo {tiempoTotal}s · mitad {mitad}s</div>
        </div>
        <Button size="sm" variant={descensor.parada ? 'destructive' : 'outline'} onClick={onParar} className="rounded-xl">{descensor.parada ? 'Reanudar' : 'Parar'}</Button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-2 text-sm">
          <div>Fase: <b>{descensor.fase}</b></div>
          <div>Restante: <b>{descensor.restante || 0}s</b></div>
          <div className="mt-2">{descensor.gabinete ? <Chip item={descensor.gabinete} small /> : <span className="text-slate-400">Vacío</span>}</div>
        </div>
        <div className={`rounded-xl p-2 text-sm ${auxiliar.gabinete ? 'animate-pulse bg-amber-100' : 'bg-slate-50'}`}>
          <div className="mb-1 text-xs font-bold text-slate-500">Salida auxiliar</div>
          {auxiliar.gabinete ? (
            <div className="space-y-2">
              <Chip item={auxiliar.gabinete} small />
              <div className="text-xs text-amber-800">Ocupada {formatearTiempo(auxiliar.tiempo)}</div>
              <Button size="sm" onClick={onRetirarAuxiliar} className="rounded-xl">Retirar auxiliar</Button>
            </div>
          ) : (
            <span className="text-slate-400">Vacía</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function ModuloLineaView({ modulo, onParar, editable = false, onCambiarPosicion }) {
  return (
    <div className={`rounded-2xl border p-3 ${modulo.parada ? 'border-red-300 bg-red-50' : 'bg-white'}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <div className="font-black">{modulo.nombre}</div>
          <div className="text-xs text-slate-500">{modulo.tipo} · ciclo {modulo.ciclo}s</div>
        </div>
        <Button size="sm" variant={modulo.parada ? 'destructive' : 'outline'} onClick={onParar} className="rounded-xl">{modulo.parada ? 'Reanudar' : 'Parar'}</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {modulo.posiciones.map((p, i) => (
          <div key={i} className="w-24 rounded-xl bg-slate-50 p-1 text-center text-[10px]">
            <div className="mb-1 font-bold">P{i + 1}</div>
            {editable ? <SelectorGabinete item={p} compacto onChange={(valor) => onCambiarPosicion?.(i, valor)} /> : <Chip item={p} small />}
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] text-slate-500"><span>Par: {formatearTiempo(modulo.tiempoParada)}</span><span>Exc: {formatearTiempo(modulo.excesoParada)}</span><span>Bloq: {formatearTiempo(modulo.bloqueado)}</span></div>
    </div>
  );
}

export function BloqueMapa({ titulo, item, subtitulo, color = 'slate', grande = false, auxiliar = false, children }) {
  const colores = {
    comun: 'border-blue-900 bg-blue-50 text-blue-950',
    l1: 'border-sky-500 bg-sky-50 text-sky-950',
    l2: 'border-purple-500 bg-purple-50 text-purple-950',
    verde: 'border-green-600 bg-green-50 text-green-950',
    naranja: 'border-orange-500 bg-orange-50 text-orange-950',
    amarillo: 'border-yellow-500 bg-yellow-50 text-yellow-950',
    linea1: 'border-sky-300 bg-sky-100 text-sky-950',
    linea2: 'border-purple-300 bg-purple-100 text-purple-950',
    slate: 'border-slate-300 bg-slate-50 text-slate-900',
  };
  return (
    <div className={`${grande ? 'min-h-24' : 'min-h-20'} ${auxiliar && item ? 'animate-pulse ring-2 ring-amber-400' : ''} flex flex-col items-center justify-center rounded-2xl border-2 p-2 text-center shadow-sm ${colores[color] || colores.slate}`}>
      <div className="mb-1 flex min-h-12 items-center justify-center">
        {item ? <Chip item={item} small /> : <span className="rounded-xl border border-dashed bg-white/60 px-3 py-2 text-[11px] font-semibold text-slate-400">Vacío</span>}
      </div>
      <div className="text-[10px] font-black leading-tight opacity-75">{titulo}</div>
      {subtitulo && <div className="text-[9px] font-semibold leading-tight opacity-60">{subtitulo}</div>}
      {children}
    </div>
  );
}

export function FlechaMapa({ texto = '→' }) {
  return <div className="flex items-center justify-center text-2xl font-black text-blue-900">{texto}</div>;
}

export function SensorPull({ titulo, activo }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border bg-white p-2 text-center text-[10px] font-bold shadow-sm">
      <div className={`${activo ? 'animate-pulse bg-green-500 shadow-[0_0_18px_rgba(34,197,94,0.9)]' : 'bg-slate-300'} h-5 w-5 rounded-full border border-slate-500`} />
      <div className={activo ? 'text-green-700' : 'text-slate-500'}>{titulo}</div>
      <div className="text-[9px] text-slate-400">señal pull</div>
    </div>
  );
}
