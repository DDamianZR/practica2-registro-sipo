import { fileURLToPath } from 'node:url';
import { probarHardware, probarSketch } from '../kit/pruebas.mjs';
import { hw } from '../src/hardware.js';
import { modelo } from '../src/modelo.js';
import { escenarios } from './escenarios.mjs';

const ruta = (r) => fileURLToPath(new URL(r, import.meta.url));
probarHardware({ hw, num: 2, wokwi: ruta('../wokwi/diagram.json') });
probarSketch({ sketch: ruta('../arduino/registro_sipo/registro_sipo.ino'), modelo, hw, escenarios });
