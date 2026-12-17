/*
  Práctica 2: registro de corrimiento SIPO de 8 bits (entrada serie, salida paralela)
  Arduino UNO. Los 8 flip-flops D viven en el arreglo Q[]; el circuito físico son solo
  botones y LEDs. Equivalente en hardware: un 74HC164 (o cuatro 74LS74 en cascada).

  En cada flanco de reloj:   Q0 <- DATO,  Q1 <- Q0,  ...,  Q7 <- Q6
  Los 8 LEDs son la salida paralela. Si se envía primero el bit más significativo,
  después de 8 pulsos el byte completo se lee de Q7 a Q0.

  Conexiones (botones entre el pin y GND, con INPUT_PULLUP: presionado = LOW):
    D2  botón DATO   mantenlo presionado para meter un 1; suelto mete un 0
    D3  botón CLK    cada pulsación es un flanco de reloj
    D4  botón CLR    borrado asíncrono: pone los ocho flip-flops en 0
    D5..D12  LEDs Q0..Q7 (cada uno con su resistencia de 220 ohms a GND)
    A5  potenciómetro VEL: a la izquierda el reloj es manual; al girarlo, automático
    D13 LED "L" de la placa: cambia de estado en cada flanco

  Monitor serie a 9600 baudios: envía bits (por ejemplo 10110011) y cada uno entra con
  su pulso de reloj; 'c' equivale a CLR.
*/

const uint8_t N = 8;
const uint8_t PIN_DATO = 2, PIN_CLK = 3, PIN_CLR = 4;
const uint8_t PIN_Q[N] = {5, 6, 7, 8, 9, 10, 11, 12};   // Q0 .. Q7
const uint8_t PIN_VEL = A5;
const uint8_t PIN_LATIDO = LED_BUILTIN;                 // D13
const unsigned long REBOTE_MS = 30;

bool Q[N] = {0, 0, 0, 0, 0, 0, 0, 0};   // salidas de los flip-flops
unsigned int pulsos = 0;                // flancos de reloj desde el arranque
bool latido = false;
unsigned long tReloj = 0;               // instante del último flanco automático
unsigned int perAnterior = 0;           // para detectar que cambió la velocidad

// Botón con antirrebote: acepta el cambio de inmediato y luego ignora el pin 30 ms.
struct Boton { uint8_t pin; bool nivel; unsigned long t; };
Boton bDato = {PIN_DATO, false, 0}, bClk = {PIN_CLK, false, 0}, bClr = {PIN_CLR, false, 0};

// Devuelve 1 al presionar, -1 al soltar y 0 si no cambió.
int8_t leer(Boton &b) {
  bool n = digitalRead(b.pin) == LOW;
  if (n != b.nivel && millis() - b.t >= REBOTE_MS) { b.nivel = n; b.t = millis(); return n ? 1 : -1; }
  return 0;
}

// Periodo del reloj automático en ms (0 = reloj manual).
unsigned int periodo() {
  int v = analogRead(PIN_VEL);
  if (v < 24) return 0;
  return map(v, 24, 1023, 1500, 80);
}

// Valor de la salida paralela: Q7 es el bit más significativo y Q0 el menos significativo.
uint8_t valor() {
  uint8_t v = 0;
  for (uint8_t i = 0; i < N; i++) if (Q[i]) v |= (1 << i);
  return v;
}

void mostrar() {
  for (uint8_t i = 0; i < N; i++) digitalWrite(PIN_Q[i], Q[i] ? HIGH : LOW);
  digitalWrite(PIN_LATIDO, latido ? HIGH : LOW);
}

void imprimirEstado() {
  uint8_t v = valor();
  Serial.print(F("Q7..Q0="));
  for (int8_t i = N - 1; i >= 0; i--) Serial.print(Q[i] ? 1 : 0);
  Serial.print(F(" HEX="));
  if (v < 16) Serial.print('0');
  Serial.print(v, HEX);
  Serial.print(F(" DEC="));
  Serial.println(v);
}

// Flanco de subida del reloj común: los 8 flip-flops cargan su entrada D al mismo tiempo.
void flanco(bool dato) {
  for (int8_t i = N - 1; i > 0; i--) Q[i] = Q[i - 1];   // Di = Q(i-1)
  Q[0] = dato;                                           // D0 = DATO
  if (bClr.nivel) for (uint8_t i = 0; i < N; i++) Q[i] = 0;   // CLR tiene prioridad
  pulsos++;
  latido = !latido;
  mostrar();
  Serial.print(F("n=")); Serial.print(pulsos);
  Serial.print(F(" DATO=")); Serial.print(dato ? 1 : 0);
  Serial.print(' ');
  imprimirEstado();
}

void borrar() {
  for (uint8_t i = 0; i < N; i++) Q[i] = 0;
  mostrar();
  Serial.println(F("CLR -> Q7..Q0=00000000"));
}

void setup() {
  pinMode(PIN_DATO, INPUT_PULLUP);
  pinMode(PIN_CLK, INPUT_PULLUP);
  pinMode(PIN_CLR, INPUT_PULLUP);
  for (uint8_t i = 0; i < N; i++) pinMode(PIN_Q[i], OUTPUT);
  pinMode(PIN_LATIDO, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("Practica 2: registro SIPO de 8 bits"));
  Serial.println(F("DATO=D2 CLK=D3 CLR=D4. Envia bits (ej. 10110011) o 'c' para CLR."));
  Serial.print(F("n=0 "));
  imprimirEstado();
  mostrar();
}

void loop() {
  leer(bDato);                                  // DATO es un nivel: solo se actualiza
  if (leer(bClr) == 1) borrar();
  if (leer(bClk) == 1) flanco(bDato.nivel);     // reloj manual

  unsigned int per = periodo();                 // reloj automático

  if (per != perAnterior) {                     // al cambiar la velocidad no se acumulan pulsos atrasados

    perAnterior = per;

    if (per != 0 && millis() - tReloj > per) tReloj = millis() - per;

  }
  if (per == 0) tReloj = millis();
  else if (millis() - tReloj >= per) { tReloj += per; flanco(bDato.nivel); }

  while (Serial.available()) {
    char c = Serial.read();
    if (c == '0' || c == '1') flanco(c == '1');
    else if (c == 'c' || c == 'C') borrar();
  }
}
