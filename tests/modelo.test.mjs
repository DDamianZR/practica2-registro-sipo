import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearSim, filasTabla, tramosCarta } from '../kit/sim.js';
import { modelo, siguiente, correr, valor, q7a0, hex } from '../src/modelo.js';

test('el byte 10110011, enviado del bit más significativo al menos significativo, se lee Q7..Q0 tras 8 pulsos', () => {
  const e = correr('10110011');
  assert.deepEqual(e, ['00000001', '00000010', '00000101', '00001011', '00010110', '00101100', '01011001', '10110011']);
});
test('cualquier byte queda disponible en paralelo después de 8 pulsos', () => {
  for (let v = 0; v < 256; v++) {
    const bits = v.toString(2).padStart(8, '0');
    assert.equal(parseInt(correr(bits).at(-1), 2), v);
  }
});
test('límite: con un noveno bit se pierde el primero', () => {
  assert.equal(correr('101100111').at(-1), '01100111');
});
test('límite: ocho ceros vacían el registro y ocho unos lo llenan', () => {
  assert.equal(correr('1111111100000000').at(-1), '00000000');
  assert.equal(correr('11111111').at(-1), '11111111');
});
test('CLR tiene prioridad sobre el reloj', () => {
  assert.deepEqual(siguiente([1, 1, 1, 1, 1, 1, 1, 1], 1, 1), [0, 0, 0, 0, 0, 0, 0, 0]);
});
test('ecuaciones de entrada: D0 = DATO y Di = Q(i-1) en las 512 combinaciones', () => {
  for (let v = 0; v < 256; v++) for (const d of [0, 1]) {
    const q = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (v >> i) & 1);
    const s = siguiente(q, d);
    assert.equal(s[0], d);
    for (let i = 1; i < 8; i++) assert.equal(s[i], q[i - 1]);
    assert.equal(valor(s), ((v << 1) & 0xff) | d); // correr = multiplicar por 2 y sumar el bit nuevo
  }
});
test('valor paralelo y formato hexadecimal', () => {
  assert.equal(valor([1, 1, 0, 0, 1, 1, 0, 1]), 0xb3);
  assert.equal(q7a0([1, 1, 0, 0, 1, 1, 0, 1]), '10110011');
  assert.equal(hex(5), '05');
});
test('tabla y carta de tiempos salen del mismo historial', () => {
  const sim = crearSim(modelo);
  const bits = '10110011';
  for (const b of bits) { sim.nivel('DATO', Number(b)); sim.pulsar('CLK'); }
  const cols = [{ k: 'n' }, { k: 'DATO', de: 'antes' }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ k: `Q${i}` })), { k: 'PAR' }];
  const filas = filasTabla(sim.hist, cols);
  assert.equal(filas.length, 9);
  assert.deepEqual(filas.at(-1).celdas, [8, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0xb3]);
  const tr = tramosCarta(sim.hist);
  const flancos = tr.filter((t) => t.flanco);
  assert.deepEqual(flancos.map((t) => t.v.PAR), filas.slice(1).map((f) => f.celdas.at(-1)));
  flancos.forEach((f, i) => assert.equal(tr[tr.indexOf(f) - 1].v.DATO, Number(bits[i])));
});
test('el monitor serie acepta un byte completo y deja DATO como estaba', () => {
  const sim = crearSim(modelo);
  sim.enviar('10110011');
  assert.equal(sim.n, 8);
  assert.equal(sim.senales().PAR, 0xb3);
  assert.equal(sim.senales().DATO, 0);
  assert.equal(sim.serie.at(-1), 'n=8 DATO=1 Q7..Q0=10110011 HEX=B3 DEC=179');
});
test('el reloj automático obedece al potenciómetro y se detiene en cero', () => {
  const sim = crearSim(modelo);
  sim.pot('VEL', 1023); // 80 ms por pulso
  sim.avanzar(410);
  assert.equal(sim.n, 5);
  sim.pot('VEL', 0); sim.avanzar(5000);
  assert.equal(sim.n, 5);
});
test('RESET de la placa regresa al estado inicial', () => {
  const sim = crearSim(modelo);
  sim.enviar('11111111'); sim.reiniciar();
  assert.equal(sim.senales().PAR, 0);
  assert.equal(sim.hist.length, 1);
});
