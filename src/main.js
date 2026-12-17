import { iniciarPractica } from '../kit/app.js';
import { modelo, correr, hex } from './modelo.js';
import { hw } from './hardware.js';
import { contenido } from './contenido.js';

const hex2 = (v) => `0x${hex(v)}`;
const IDX = [0, 1, 2, 3, 4, 5, 6, 7];
// Cada bit con su pulso de reloj, usando los botones (para que se vea en la protoboard).
const conBotones = (bits) => [...bits].flatMap((b) => [['nivel', 'DATO', Number(b)], ['pulsar', 'CLK']]).concat([['nivel', 'DATO', 0]]);

iniciarPractica({
  num: 2,
  titulo: 'Registro SIPO de 8 bits',
  subtitulo: 'Entrada serie y salida paralela con 8 flip-flops D en un Arduino UNO',
  modelo,
  hw,
  sketch: { ruta: 'arduino/registro_sipo/registro_sipo.ino', nombre: 'registro_sipo.ino' },
  ayuda: 'En la protoboard, <b>DATO</b> se queda presionado al hacer clic (como si lo sostuvieras con un dedo) y <b>CLK</b> da un flanco por pulsación. Gira el potenciómetro <b>VEL</b> para que el reloj corra solo. Teclas: <kbd>D</kbd> dato, <kbd>C</kbd> o <kbd>espacio</kbd> reloj, <kbd>X</kbd> CLR, <kbd>R</kbd> reinicio.',
  controles: {
    paso: { id: 'CLK', etiqueta: 'Pulso de reloj' },
    velocidad: 'VEL',
    demos: [
      { nombre: 'Enviar el byte 10110011 (0xB3)', pasos: [['reiniciar'], ...conBotones('10110011')] },
      { nombre: 'Un noveno bit: se pierde el primero', pasos: [['reiniciar'], ['enviar', '10110011'], ['espera', 900], ...conBotones('1')] },
      { nombre: 'Luz que recorre los 8 LEDs', pasos: [['reiniciar'], ...conBotones('100000000')] },
      { nombre: 'Borrado con CLR', pasos: [['enviar', '11111111'], ['espera', 600], ['pulsar', 'CLR']] },
    ],
  },
  tabla: {
    titulo: 'Tabla de estados',
    leyenda: 'Estado de los ocho flip-flops después de cada pulso de reloj',
    columnas: [
      { k: 'n', t: 'Pulso', fmt: String },
      { k: 'DATO', t: 'DATO', de: 'antes', ayuda: 'Valor de la entrada serie en el flanco' },
      ...IDX.map((i) => ({ k: `Q${i}`, t: `Q${i}`, grupo: i === 0 ? 'b' : null })),
      { k: 'PAR', t: 'Q7..Q0', grupo: 'b2', fmt: hex2, ayuda: 'Salida paralela leída de Q7 a Q0, en hexadecimal' },
    ],
    nota: 'Cada renglón es un flanco de reloj. DATO es el valor que tenía la entrada en ese flanco; las Q son el estado después del flanco. La última columna es la salida paralela leída de Q7 a Q0.',
  },
  serie: { ejemplo: '10110011', nota: 'Envía bits (por ejemplo <code>10110011</code>): cada uno entra con su pulso de reloj. <code>c</code> equivale a CLR.' },
  carta: {
    senales: [
      { k: 'CLK', tipo: 'clk' },
      { k: 'DATO', entrada: true, cls: 'entrada' },
      ...IDX.map((i) => ({ k: `Q${i}` })),
      { k: 'PAR', etq: 'Q7..Q0', tipo: 'bus', fmt: hex2 },
    ],
    intro: 'Se dibuja con el mismo historial que llena la tabla: cada número de arriba es un pulso de reloj y corresponde al renglón con ese número. El bit que entra por DATO aparece en Q0 después del flanco y avanza una salida por pulso; el último renglón es el valor paralelo.',
  },
  logica: {
    titulo: 'Circuito lógico equivalente',
    intro: 'Ocho flip-flops D en cascada con reloj común, como dentro de un 74HC164. La diferencia con el SISO de la práctica 1 es que aquí las ocho salidas Q se usan al mismo tiempo: son la salida paralela.',
    w: 980, h: 250,
    dibujar(e) {
      const x0 = 122; const paso = 104; const y = 62;
      const ff = IDX.map((i) => e.ffd(x0 + i * paso, y, { nombre: `FF${i}`, q: `Q${i}` }));
      const tDato = e.terminal(88, y + 16, 'DATO', 'DATO');
      e.cable('DATO', [tDato, ff[0].d]);
      ff.forEach((f, i) => {
        const xt = f.q[0] + 16;
        // Salida paralela: cada Q va a su LED
        e.cable(`Q${i}`, i < 7 ? [f.q, ff[i + 1].d] : [f.q, [xt, f.q[1]]]);
        e.union(`Q${i}`, xt, f.q[1]);
        e.cable(`Q${i}`, [[xt, f.q[1]], [xt, y - 24]]);
        e.texto(xt, y - 42, `Q${i}`, { ancla: 'middle' });
        e.texto(xt, y - 30, `LED D${5 + i}`, { cls: 'tenue', ancla: 'middle' });
        // Reloj y borrado comunes
        e.union(null, f.clk[0] - 14, 180);
        e.cable(null, [[f.clk[0] - 14, 180], [f.clk[0] - 14, f.clk[1]], f.clk]);
        e.union('CLR', f.clr[0], 208);
        e.cable('CLR', [[f.clr[0], 208], f.clr]);
      });
      const tClk = e.terminal(88, 180, 'CLK', null);
      e.cable(null, [tClk, [ff[7].clk[0] - 14, 180]]);
      const tClr = e.terminal(88, 208, 'CLR', 'CLR');
      e.cable('CLR', [tClr, [ff[7].clr[0], 208]]);
      e.texto(24, 240, 'D0 = DATO, Di = Q(i−1)', { cls: 'tenue' });
      e.vivo(960, 240, (v) => `Salida paralela Q7..Q0 = ${v.PAR.toString(2).padStart(8, '0')} = ${hex2(v.PAR)} = ${v.PAR}`, { ancla: 'end' });
    },
  },
  contenido,
  pruebas() {
    const casos = [
      ['10110011', '10110011', 'Byte del ejemplo: 0xB3 = 179'],
      ['11111111', '11111111', 'Límite: todos en 1 (0xFF)'],
      ['00000000', '00000000', 'Límite: todos en 0'],
      ['10000000', '10000000', 'Un solo 1 llega hasta Q7 en 8 pulsos'],
      ['1', '00000001', 'Un pulso: el bit queda en Q0'],
      ['101100111', '01100111', 'Noveno bit: el primero sale por Q7 y se pierde'],
      ['1011001100000000', '00000000', 'Ocho ceros más vacían el registro'],
    ];
    return {
      cab: ['Bits enviados (en orden)', 'Q7..Q0 esperado', 'Q7..Q0 obtenido', 'Hex', 'Qué comprueba'],
      filas: casos.map(([bits, esp, nota]) => {
        const obt = correr(bits).at(-1);
        return { celdas: [`<code>${bits}</code>`, `<code>${esp}</code>`, `<code>${obt}</code>`, hex2(parseInt(obt, 2)), nota], ok: obt === esp };
      }),
    };
  },
});
