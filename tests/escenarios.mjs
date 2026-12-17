// Guiones que se ejecutan igual en el modelo de la página y en el sketch compilado.
const bit = (b) => (b === '1' ? [['presionar', 'DATO'], ['pulsar', 'CLK'], ['soltar', 'DATO']] : [['pulsar', 'CLK']]);
export const escenarios = [
  { nombre: 'byte 10110011 con los botones, bit más significativo primero', pasos: [...'10110011'].flatMap(bit) },
  { nombre: 'noveno bit: el primero se pierde', pasos: [['enviar', '10110011'], ...bit('1'), ...bit('0')] },
  { nombre: 'CLR asíncrono y CLR sostenido durante el reloj', pasos: [
    ['presionar', 'DATO'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['pulsar', 'CLR'], ['pulsar', 'CLK'],
    ['presionar', 'CLR'], ['pulsar', 'CLK'], ['pulsar', 'CLK'], ['soltar', 'CLR'], ['pulsar', 'CLK'] ] },
  { nombre: 'reloj automático con el potenciómetro', pasos: [
    ['presionar', 'DATO'], ['pot', 'VEL', 1023], ['esperar', 440], ['soltar', 'DATO'], ['esperar', 320],
    ['pot', 'VEL', 0], ['esperar', 600], ['pot', 'VEL', 500], ['esperar', 2600], ['pulsar', 'CLK'] ] },
  { nombre: 'bytes por el monitor serie y reinicio', pasos: [
    ['enviar', '11111111'], ['enviar', '00000000'], ['enviar', '10100101'], ['enviar', '11c1'], ['reiniciar'], ['enviar', '1'], ['pulsar', 'CLK'] ] },
];
