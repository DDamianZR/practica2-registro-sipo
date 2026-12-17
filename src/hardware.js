// Montaje físico: de esta descripción salen el dibujo de la protoboard, la guía pin a pin,
// la tabla de pines y wokwi/diagram.json.
import { crearHW } from '../kit/hw.js';

const b = crearHW()
  .pot('VEL', { col: 1, pin: 'A5', etiqueta: 'VEL (velocidad del reloj)', corto: 'VEL', nota: 'A la izquierda: reloj manual. Al girarlo: reloj automático' })
  .boton('DATO', { col: 9, pin: 'D2', etiqueta: 'DATO', color: 'azul', cable: 'azul', tecla: 'd', modo: 'nivel', nota: 'Entrada serie: presionado = 1' })
  .boton('CLK', { col: 14, pin: 'D3', etiqueta: 'CLK', color: 'amarillo', cable: 'amarillo', tecla: 'c', nota: 'Reloj: cada pulsación es un flanco' })
  .boton('CLR', { col: 19, pin: 'D4', etiqueta: 'CLR', color: 'rojo', cable: 'blanco', tecla: 'x', nota: 'Borrado asíncrono' });
const cables = ['naranja', 'verde', 'violeta', 'gris', 'cafe', 'rosa', 'turquesa', 'naranja'];
for (let i = 0; i < 8; i++) {
  b.led(`Q${i}`, { col: 26 + 3 * i, pin: `D${5 + i}`, color: i === 7 ? 'verde' : 'rojo', cable: cables[i],
    nota: i === 0 ? 'Recibe el dato (bit menos significativo)' : i === 7 ? 'Bit más significativo del byte' : 'HIGH = encendido' });
}
export const hw = b.pin('D13', 'Salida', 'LED integrado "L"', 'Cambia en cada flanco de reloj').fin();
