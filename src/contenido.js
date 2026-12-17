// Texto de la práctica: objetivo, marco teórico, resultados que pide el enunciado y cierre.
export const contenido = {
  objetivo: `<p>Implementar y probar un registro de corrimiento con entrada serie y salida paralela (SIPO) de 8 bits: meter un byte bit por bit con un pulso de reloj por bit y comprobar que, después de 8 pulsos, el byte completo está disponible al mismo tiempo en las ocho salidas.</p>`,
  teoria: [
    { t: 'Tipos de registro de corrimiento', html: `<p>Un registro de corrimiento es una cadena de flip-flops con reloj común en la que la salida de cada uno alimenta al siguiente. Según cómo entra y cómo sale el dato hay cuatro tipos:</p>
<ul><li><b>SISO</b> (serie a serie): entra y sale un bit por pulso. Es una línea de retardo (práctica 1).</li>
<li><b>SIPO</b> (serie a paralelo): entra un bit por pulso y todas las Q se leen a la vez. Convierte de serie a paralelo. Es el de esta práctica.</li>
<li><b>PISO</b> (paralelo a serie): todos los bits se cargan en un solo pulso y luego salen uno por uno. Convierte de paralelo a serie (práctica 3).</li>
<li><b>PIPO</b> (paralelo a paralelo): se carga y se lee en paralelo; es un registro de almacenamiento (práctica 3).</li></ul>` },
    { t: 'El registro SIPO de 8 bits', html: `<p>Sus ecuaciones de entrada son las del SISO: <code>D0 = DATO</code> y <code>Di = Q(i−1)</code>. Lo que cambia es que las ocho salidas Q0 a Q7 son terminales del circuito. Cada pulso desplaza todo una posición, así que correr equivale a multiplicar por 2 y sumar el bit que entra: <code>valor⁺ = (2·valor + DATO) mod 256</code>.</p>
<p>Si el byte se envía empezando por su bit más significativo, el primer bit recorre los ocho flip-flops y termina en Q7; el último se queda en Q0. Por eso después de 8 pulsos el byte se lee de Q7 a Q0 en el orden normal. Con menos de 8 pulsos el dato está incompleto, y con un noveno pulso el primer bit se sale por Q7 y se pierde.</p>` },
    { t: 'El registro integrado', html: `<p>El circuito integrado típico para esto es el <b>74HC164</b>: registro SIPO de 8 bits con dos entradas serie unidas por una AND (A y B), reloj activo en flanco de subida y borrado asíncrono activo en bajo. El <b>74HC595</b> agrega un segundo registro de salida con su propio reloj (<i>latch</i>), para que las salidas no cambien mientras el dato va entrando. Con flip-flops sueltos harían falta cuatro 74LS74.</p>` },
    { t: 'Cómo lo hace el Arduino UNO', html: `<p>La profesora autorizó implementar la lógica dentro del Arduino. Los ocho flip-flops son el arreglo <code>Q[8]</code> y un flanco de reloj es la función <code>flanco()</code>, que recorre el arreglo de Q7 a Q0 (<code>Q[i] = Q[i-1]</code>) para que cada posición reciba el valor previo de su vecina, igual que con un reloj común. La salida paralela son los pines 5 a 12, cada uno con su LED. El circuito físico se reduce a tres pulsadores, ocho LEDs y un potenciómetro.</p>` },
  ],
  equivalente: [
    ['74HC164', 'Registro de corrimiento SIPO de 8 bits con CLR asíncrono', 'El arreglo <code>Q[8]</code>, la función <code>flanco()</code> y <code>borrar()</code>'],
    ['74HC595', 'SIPO de 8 bits con registro de salida (latch) y tercer estado', 'Alternativa cuando las salidas no deben cambiar durante la carga'],
    ['4 × 74LS74', 'Ocho flip-flops D sueltos en cascada', 'La misma cadena, armada con flip-flops individuales'],
    ['Resistencias de 10 kΩ', 'Pull-up o pull-down de las entradas', 'El modo <code>INPUT_PULLUP</code> de los pines'],
  ],
  resultados: `<p><b>Diagramas.</b> El circuito lógico está en la sección <a href="#logica">Circuito lógico</a> y el plano del montaje, con la lista de pines y el armado paso a paso, en <a href="#armado">Armado</a>.</p>
<p><b>Funcionamiento.</b> Al enviar <code>10110011</code> la tabla de estados muestra cómo el primer 1 avanza de Q0 a Q7 y, en el pulso 8, las salidas quedan en Q7..Q0 = 10110011 (0xB3 = 179). El Monitor Serie imprime el mismo valor en cada pulso y la carta de tiempos muestra cada Q repitiendo a su vecina un periodo después.</p>
<p><b>Mediciones con multímetro.</b> Valores esperados en el montaje alimentado por USB, midiendo respecto a GND. Sirven para comprobar el cableado antes de probar la lógica; anota junto a cada uno lo que midas.</p>
<div class="tabla-caja libre"><table class="tabla-doc">
<thead><tr><th>Punto de medición</th><th>Condición</th><th>Valor esperado</th></tr></thead>
<tbody>
<tr><td>Riel + (5 V)</td><td>Siempre</td><td>4.75 a 5.25 V</td></tr>
<tr><td>Pin de salida (5 a 12)</td><td>Q = 1</td><td>4.6 a 5.0 V</td></tr>
<tr><td>Pin de salida (5 a 12)</td><td>Q = 0</td><td>0 a 0.1 V</td></tr>
<tr><td>Entre las patas del LED rojo</td><td>Encendido</td><td>1.8 a 2.1 V</td></tr>
<tr><td>Entre los extremos de la resistencia de 220 Ω</td><td>LED encendido</td><td>≈ 2.9 V, es decir ≈ 13 mA</td></tr>
<tr><td>Pin de un botón (2, 3 o 4)</td><td>Suelto</td><td>≈ 5 V (pull-up interno)</td></tr>
<tr><td>Pin de un botón (2, 3 o 4)</td><td>Presionado</td><td>0 V</td></tr>
<tr><td>Cursor del potenciómetro (A5)</td><td>De un extremo al otro</td><td>0 a 5 V, de forma continua</td></tr>
</tbody></table></div>
<p>Con los ocho LEDs encendidos el Arduino entrega cerca de 105 mA en total, por debajo del límite de 200 mA del microcontrolador y de 20 mA recomendados por pin.</p>
<p><b>Aplicaciones reales.</b> El SIPO es la mitad receptora de casi toda comunicación serie: el receptor de un UART o de SPI es un registro que junta los bits que llegan por una línea y los entrega en paralelo. También se usa para ampliar salidas de un microcontrolador: con tres pines y varios 74HC595 en cascada se manejan decenas de LEDs, displays de 7 segmentos o matrices. Otros usos son las tiras de LEDs direccionables, los teclados que se leen en serie y las líneas de retardo digitales.</p>`,
  decisiones: [
    'Todo se implementa en el Arduino UNO, como autorizó la profesora. El 74HC164 aparece solo como equivalente teórico.',
    'El título y el objetivo del enunciado piden solo SIPO, pero el paso de pruebas menciona SIPO, PISO y PIPO. Se implementa <b>solo el SIPO</b>: PISO y PIPO son la práctica 3. Los tres tipos sí se estudian en el marco teórico.',
    'Q0 es el flip-flop que recibe el dato y Q7 el último. Enviando primero el bit más significativo, el byte se lee de Q7 a Q0; la tabla y el Monitor Serie lo muestran en ese orden y en hexadecimal.',
    'DATO es un nivel y CLK un pulso aparte. En la protoboard real se mantiene presionado DATO mientras se pulsa CLK, o se usa el reloj automático del potenciómetro.',
    'El material del enunciado pide multímetro: se incluye la tabla de voltajes esperados para llenarla al armar.',
  ],
  problemas: [
    { p: 'Un solo toque del pulsador de reloj metía varios bits (rebote).', s: 'Antirrebote por software: se acepta el primer cambio y se ignora el pin durante 30 ms.' },
    { p: 'El byte se leía al revés.', s: 'Se fijó la convención: se envía primero el bit más significativo y se lee de Q7 a Q0. Los LEDs van de Q0 (izquierda) a Q7 (derecha), en el sentido del corrimiento.' },
    { p: 'Meter 8 bits a mano sosteniendo DATO es lento y fácil de equivocar.', s: 'El sketch acepta el byte completo por el Monitor Serie (<code>10110011</code>) y hay reloj automático con el potenciómetro.' },
    { p: 'Los pines 0 y 1 dejaban de funcionar para el Monitor Serie si se usaban como salidas.', s: 'Las salidas se colocaron del pin 5 al 12; los pines 0 y 1 quedan libres para el Serial.' },
  ],
  conclusiones: `<p>El registro SIPO convierte un dato serie en paralelo: después de exactamente 8 pulsos de reloj el byte enviado aparece completo en las ocho salidas, y la prueba exhaustiva confirma que ocurre para los 256 valores posibles. Antes del octavo pulso el dato está incompleto y con un noveno se pierde el primer bit, así que quien usa el registro necesita contar los pulsos o tener una señal que indique cuándo leer.</p>
<p>El circuito es el mismo que el SISO de la práctica 1; lo único que cambia es qué salidas se aprovechan. Esa es la razón por la que un 74HC164 sirve para las dos cosas, y por la que la conversión inversa (paralelo a serie) solo requiere agregar la carga paralela, que es el tema de la práctica 3.</p>`,
};
