# Mesozoico: guía para agentes

Cuatro valles vivos con 32 dinosaurios y 64 plantas. Lee primero el [estándar de desarrollo](https://github.com/MartinCerda17/MartinCerda17.github.io/blob/main/ESTANDAR.md). Si las salas están juntas en tu computadora, es `../MuseoDeMundos/ESTANDAR.md`.

## Reglas que no cambian

- Trabaja en esta carpeta. No hagas copias, versiones paralelas ni respaldos.
- No hagas commit, no publiques y no gastes créditos sin permiso de quien mantiene el museo, cada vez.
- Edita `src`, nunca `docs/index.html`. Después: `npm run build`, `npm test` y mirar capturas en computadora y celular.
- Si cambió algo que se ve, se cuenta o se maneja, pon al día la Guía y el Cuaderno: `npm run guias`, en `../MuseoDeMundos`. Ahí mismo, `GUIAS.md` dice qué corregir a mano.
- Ocupa poco y gasta poco: genera con código antes que agregar archivos, carga lo pesado cuando se pida y no dibujes si nada cambia.
- Cada dato lleva una fuente que se pueda abrir. Lo imaginado se aclara en pantalla.
- Textos en español de México, de tú y con frases cortas.

## Lo propio de esta sala

- Al entrar a un periodo se ve una manada en la primera imagen, con su nombre y sin plantas que la tapen. `llega`, en `src/valles.js`, dice cuál.
- En cada región solo conviven los animales y plantas que comparten lugar y época. Antes de mover una especie, revisa sus fuentes en `src/atlas.js` o `src/flora.js`.
- Cada animal tiene dos modelos: `docs/ligeros` para el valle y `docs/modelos` para verlo de cerca. Si cambias el segundo, rehaz el primero con `node taller/ligeros.mjs <id>`.
- `src/vivo` (plantas y paisaje) y `src/comun` (música, voz, guía y botón «atrás») son copias de Botánica. Se cambian allá y se reparten con `npm run motor`.
- `src/animal.js`, `src/manada.js` y `src/sonido.js` son los originales; la portada lleva copia. Después de tocarlos, corre `npm run motor` en Botánica y compila la portada.
- Lo que se abre encima del valle se cuenta en `capas` y se cierra en `cierra`, en `src/main.js`. De ahí sale lo que hace «atrás».
- Los modelos se esculpen con los programas de Python de `taller`, en Blender 5.3. `node taller/empacar.mjs <carpeta> <id>` los deja a la medida de su ficha y `npm run miniaturas -- <id>` rehace su foto y su silueta. `pruebas/datos.mjs` no deja pasar un animal fuera de escala.
- Los valles son cuatro porque el Cretácico va en dos etapas. El temprano se agregó después y es el índice 3: el orden en pantalla es `ORDEN`, en `src/atlas.js`.
- `src/vida.js` son los encuentros: acecho, duelo, juego, llamado, beber y ramonear. Cada uno parte de una pista real, con su fuente en «Fuentes», y dice qué se imagina. Durante la misión, el recorrido y la guía no hay.
- Los pasos de la guía están en `src/guia.js` y la sala se acomoda para cada uno en `preparaGuia`, en `src/main.js`. Si cambia un botón que señala, corre `npm test -- 'guia raton' 'guia dedo' 'guia chico' 'guia traviesa' 'guia sola'`.
- «Ver de cerca» pone al animal entre las plantas de su región. `src/rincon.js` las siembra a lo largo de la senda y usa las que el valle ya hizo: no descarga ni hornea nada. Delante del animal solo crece lo bajo. Si cambias la flora de una región en `src/valles.js`, cambia en los dos lados. Lo revisa `npm test -- rincon`.
- `npm test -- roce` revisa que ningún dinosaurio atraviese a otro. `npm test -- hallazgos` guarda lo que alguien encontró a ojo: los 32 comen, el suelo avanza con ellos, caben en la pantalla y la sala se repone si falla la red. Una falla nueva se agrega ahí.
- La cámara, las plantas que se afinan al acercarse y `?mallas` funcionan como en Botánica: lo explica su `AGENTS.md`. Aquí, «Ver de cerca» pide primero las plantas de esa región ya completas (`afina`, en `src/valle.js`) y las devuelve antes de cambiar de periodo (`devuelve`, en `src/escena.js`).
- En celular de pie, la ficha se abre chica y se jala para leerla. Si cambias sus botones, deben caber en una fila a 320 px: lo miden `npm test -- tamanos` y `npm test -- hallazgos`.
- Las plumas se dibujan por capas a partir de `extra.plumas` de cada modelo. En el valle van pocas capas y de cerca todas.
- Desde Meridiano se llega con `#meridiano/región/animal`: mientras el valle se prepara se ve la foto de esa región, en `docs/llegada`, tomada con el mismo encuadre (`mira`, en `src/valles.js`). Si cambia el paisaje de una región, rehaz su foto con `node taller/llegadas.mjs <región>`.
- Topes: 3.5 MB para entrar a un valle, 120 MB el sitio, 9 ms por cuadro desde arriba y 14 ms a pie.
- En la consola, `meso` da acceso al valle, la interfaz y el sonido.
