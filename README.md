# Shooting Star Fight

**[Jugar en el navegador](https://arigatodon.github.io/shooting-star-fight/)**

![Portada de Shooting Star Fight](captura.jpg)

Juego de pelea 2D donde **cada botón lanza proyectiles** y no hay golpes cuerpo a cuerpo: Street Fighter II edición arcoíris cruzado con DoDonPachi. HTML5 Canvas y JavaScript, sin dependencias ni compilación.

**Para jugar:** abre `index.html` en Chrome o Firefox. Modos: Arcade (5 rivales y jefe), contra la CPU, dos jugadores y CPU contra CPU.

Controles de fábrica (todos se cambian en **Opciones > Controles**, también desde la pausa):

| | Un jugador | Jugador 1 (dos) | Jugador 2 (dos) | Mando |
|---|---|---|---|---|
| Moverse, saltar, agacharse | Flechas | WASD | Flechas | Palanca |
| Proyectiles 1 2 3 4 | A S Z X | F G V B | U I J K | X Y A B |
| Dash (invencible) | D | C | L | RB |
| Súper (barra llena) | C | T | O | RT |
| Escudo (40 de barra) | Espacio | R | P | LB |

## Reglas
- Solo daña lo que toca el **núcleo** (el punto brillante del pecho). Rozar balas llena la barra.
- Arriba y abajo inclinan el disparo. Abajo dos veces, o abajo + salto, baja de una plataforma. Mantener el botón repite el ataque.
- Los poderes de bandos contrarios se anulan al chocar. Los grandes aguantan varios choques (`hp`) y los del súper, al menos 3. A los 35 s del final hay 25 % más balas.
- Opciones: cantidad de balas (4 niveles), dificultad, rounds y volumen. PRISMA se desbloquea al ganar el Arcade.

## Archivos
- `js/nucleo.js` utilidades, teclado y mandos · `js/audio.js` efectos y música sintetizados · `js/balas.js` motor y dibujos de balas
- `js/personajes.js` esqueleto, poses y dibujo de los 7 personajes · `js/ataques.js` los 28 proyectiles y 7 súper (aquí se balancea, junto con `vida` y `vel`)
- `js/escenarios.js` 7 fondos · `js/pelea.js` física, CPU y reglas · `js/pantallas.js` menús, HUD y bucle
- `tools/simula.py 2,1,1,1` simula peleas CPU contra CPU (repeticiones,nivelA,nivelB,densidad) · `tools/hoja.html#poses` muestrario de personajes

En el celular aparecen controles táctiles (`js/tactil.js`): palanca flotante a la izquierda y botones a la derecha.

Fuente: Bangers (licencia OFL, en `fuentes/`).
