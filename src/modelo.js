// Modelo único del registro SIPO de 8 bits (entrada serie, salida paralela). De aquí salen la
// protoboard, la tabla de estados, la carta de tiempos, el circuito lógico y el monitor serie;
// el sketch hace exactamente lo mismo.
import { periodoVel } from '../kit/arduino.js';

export const N = 8;
// El byte se lee de Q7 a Q0: Q0 es el flip-flop que recibe el dato y Q7 el que guarda el bit más antiguo.
export const q7a0 = (q) => [...q].reverse().join('');
export const valor = (q) => q.reduce((a, b, i) => a | (b << i), 0);
export const hex = (v) => v.toString(16).toUpperCase().padStart(2, '0');

// Ecuaciones de entrada de los flip-flops: D0 = DATO, Di = Q(i-1). Con CLR activo todo queda en 0.
export function siguiente(q, dato, clr = 0) {
  if (clr) return q.map(() => 0);
  return [dato ? 1 : 0, ...q.slice(0, N - 1)];
}
const estado = (q) => `Q7..Q0=${q7a0(q)} HEX=${hex(valor(q))} DEC=${valor(q)}`;

function flanco(est, dato, clr) {
  const q = siguiente(est.q, dato, clr);
  const n = est.n + 1;
  return { est: { ...est, q, n, latido: est.latido ? 0 : 1 }, serie: [`n=${n} DATO=${dato ? 1 : 0} ${estado(q)}`], flanco: true };
}
function borrar(est) {
  return { est: { ...est, q: est.q.map(() => 0) }, serie: ['CLR -> Q7..Q0=00000000'] };
}

export const modelo = {
  entradas: { DATO: { tipo: 'boton' }, CLK: { tipo: 'boton' }, CLR: { tipo: 'boton' }, VEL: { tipo: 'pot', ini: 0 } },
  inicial: () => ({ q: [0, 0, 0, 0, 0, 0, 0, 0], n: 0, latido: 0, forzado: null }),
  arranque: () => ['Practica 2: registro SIPO de 8 bits', "DATO=D2 CLK=D3 CLR=D4. Envia bits (ej. 10110011) o 'c' para CLR.", 'n=0 Q7..Q0=00000000 HEX=00 DEC=0'],
  boton(est, id, ent) {
    if (id === 'CLK') return flanco(est, ent.DATO, ent.CLR);
    if (id === 'CLR') return borrar(est);
    return null;
  },
  tick: (est, ent) => flanco(est, ent.DATO, ent.CLR),
  periodo: (est, ent) => periodoVel(ent.VEL),
  periodoDe: periodoVel,
  // Por Serial: cada '0' o '1' es un bit de DATO con su pulso de reloj; 'c' es CLR.
  texto(est, txt, ent) {
    const pasos = [];
    let e = est;
    for (const c of txt) {
      if (c === '0' || c === '1') {
        e = { ...e, forzado: Number(c) }; pasos.push({ est: e });
        const r = flanco(e, Number(c), ent.CLR); e = r.est; pasos.push(r);
      } else if (c === 'c' || c === 'C') { const r = borrar(e); e = r.est; pasos.push(r); }
    }
    pasos.push({ est: { ...e, forzado: null } });
    return pasos;
  },
  senales(est, ent) {
    const s = { DATO: est.forzado ?? (ent.DATO ? 1 : 0), CLR: ent.CLR ? 1 : 0 };
    est.q.forEach((v, i) => { s[`Q${i}`] = v; });
    s.PAR = valor(est.q);
    return s;
  },
  salidas(est) {
    const pines = { D13: est.latido };
    est.q.forEach((v, i) => { pines[`D${5 + i}`] = v; });
    return { pines };
  },
  resumen: (est, ent) => `Q7..Q0 = ${q7a0(est.q)}   paralelo = 0x${hex(valor(est.q))} = ${valor(est.q)}   pulsos = ${est.n}${ent.CLR ? '   CLR activo' : ''}`,
};

// Mete una cadena de bits desde el registro en ceros y devuelve Q7..Q0 tras cada pulso.
export function correr(bits) {
  let q = [0, 0, 0, 0, 0, 0, 0, 0];
  return [...bits].map((b) => { q = siguiente(q, Number(b)); return q7a0(q); });
}
