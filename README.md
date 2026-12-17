# Práctica 2: Registro SIPO de 8 bits

Registro de corrimiento de 8 bits con entrada serie y salida paralela, implementado en un **Arduino UNO**. Los ocho flip-flops D viven en el sketch; el circuito físico son tres pulsadores, ocho LEDs y un potenciómetro.

**Simulador en línea:** https://ddamianzr.github.io/practica2-registro-sipo/

La página incluye la protoboard interactiva, el circuito lógico equivalente con flip-flops D, la tabla de estados, la carta de tiempos, la guía de conexiones imprimible, el sketch, las mediciones esperadas con multímetro y los resultados que pide el enunciado. Todo sale de un solo modelo (`src/modelo.js`).

## Funcionamiento

En cada flanco de reloj: `Q0 ← DATO`, `Q1 ← Q0`, …, `Q7 ← Q6`. Las ocho Q son la salida paralela. Enviando primero el bit más significativo, después de 8 pulsos el byte se lee de Q7 a Q0.

| Pulso | DATO | Q7..Q0 | Hex |
|---|---|---|---|
| 0 | – | 00000000 | 00 |
| 1 | 1 | 00000001 | 01 |
| 2 | 0 | 00000010 | 02 |
| 3 | 1 | 00000101 | 05 |
| 4 | 1 | 00001011 | 0B |
| 5 | 0 | 00010110 | 16 |
| 6 | 0 | 00101100 | 2C |
| 7 | 1 | 01011001 | 59 |
| 8 | 1 | 10110011 | B3 |

El enunciado menciona también PISO y PIPO en el paso de pruebas; aquí se implementa solo el SIPO (título y objetivo) porque PISO y PIPO son la práctica 3.

## Conexiones

| Pin | Va a | Nota |
|---|---|---|
| 2 | Botón DATO → GND | `INPUT_PULLUP`; presionado = 1 |
| 3 | Botón CLK → GND | cada pulsación es un flanco |
| 4 | Botón CLR → GND | borrado asíncrono |
| 5 a 12 | LEDs Q0 a Q7 | cada LED con 220 Ω a GND |
| A5 | Cursor del potenciómetro VEL | a la izquierda: reloj manual; al girarlo: automático |
| 13 | LED "L" de la placa | cambia en cada flanco |

La guía hoyo por hoyo está en la sección **Armado** de la página (botón *Imprimir guía*).

## Archivos

- `arduino/registro_sipo/registro_sipo.ino`: sketch (Monitor Serie a 9600 baudios; acepta bits como `10110011` y `c` para CLR).
- `wokwi/diagram.json`: el mismo hardware para [Wokwi](https://wokwi.com/projects/new/arduino-uno).
- `src/`: modelo, hardware y contenido de la página. `kit/`: componentes comunes a las 10 prácticas (copia de [practicas-dsd](https://github.com/DDamianZR/practicas-dsd)).
- `tests/`: `npm test` (Node 20 o superior, sin dependencias).

## Pruebas

`npm test` verifica el byte de ejemplo, los 256 valores posibles, los límites (noveno bit, ceros, unos), las ecuaciones de entrada en sus 512 combinaciones, que el cableado dibujado sea eléctricamente correcto y que el sketch, compilado con g++ contra un Arduino simulado, produzca los mismos LEDs y el mismo Monitor Serie que el modelo de la página (se omite si no hay g++).

Para verlo en local: `npx serve .` o `python -m http.server` y abrir la dirección que indique (los módulos ES no cargan con `file://`).

Las otras prácticas: https://ddamianzr.github.io/practicas-dsd/
