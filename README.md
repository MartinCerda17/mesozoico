# Mesozoico

**[Entrar al valle](https://martincerda17.github.io/mesozoico/)** · [Abrir el reto en clase](https://martincerda17.github.io/mesozoico/#clase) · [Comparar tamaños](https://martincerda17.github.io/mesozoico/#comparar) · [Plantas](https://martincerda17.github.io/mesozoico/#plantas) · [Ver dónde los encontraron](https://martincerda17.github.io/meridiano/#dinos) · [Museo de Mundos](https://martincerda17.github.io/)

Cuatro valles vivos, del Triásico al Cretácico tardío, con 32 dinosaurios y 64 plantas de su tiempo. Los miras desde arriba, te acercas, te metes entre los árboles y tocas lo que te dé curiosidad para leer su historia.

![Tyrannosaurus rex en el bosque](docs/valle.jpg)

## Qué se puede hacer

- **Aprender a usarla.** El botón **Guía** abre un recorrido de dos minutos en el que se hace todo de verdad, y al terminar da el sello de la sala. También trae los controles y dos PDF para imprimir.
- **Recorrer el valle.** Arrastra para moverte, acerca con la rueda o con dos dedos y gira con la rueda de flechas, el clic derecho o dos dedos. Las flechas de la orilla señalan a las manadas que no se ven. **Caminar por el bosque** te baja a la altura de los ojos.
- **Tocar un dinosaurio o una planta.** Su ficha dice cuándo y dónde vivió, qué comía o quién se la comía, y de dónde sale el dato. Muchas plantas enlazan a su pariente de hoy en [Botánica](https://martincerda17.github.io/botanica/).
- **Verlos convivir.** Beben, comen de los árboles, se llaman, juegan, miden fuerzas y se defienden. Un aviso te lleva a verlo.
- **Mirar al cielo.** De noche hay luna, estrellas, neblina y, en el Cretácico tardío, luciérnagas.
- **Misión.** Cinco pistas para encontrar animales y plantas dentro del valle. Lo que descubres se anota en tu cuaderno.
- **Recorrido.** Visita a los animales del valle, del más antiguo al más reciente.
- **Día, tarde y noche**, música tranquila y sonidos del bosque. La sala te saluda una vez por visita y quince de los dinosaurios cuentan su historia en voz alta. El botón de la bocina lo apaga todo y el navegador lo recuerda.

Los enlaces se pueden compartir: `#triasico`, `#stegosaurus`, `#stegosaurus/cerca`, `#stegosaurus/3d`, `#planta/ginkgo-j`, `#plantas`, `#clase`, `#fuentes`, `#guia`.

## Juega con ellos

**Verlo de cerca** pone al animal frente a ti, y entonces puedes:

- **Rugir** (`R`). Los demás voltean y el suelo vibra.
- **Alimentar** (`C`). Cae carne, peces u hojas según la dieta, y el dinosaurio va por su comida.
- **Coletazo** (`V`). Mueve la cola con fuerza y empuja lo que encuentra.
- **Rocas** (`X`). Caen piedras que chocan con el cuerpo, el piso y entre ellas.
- Tocarlo para acariciarlo. En **Ver en el mapamundi** se abre el sitio de sus fósiles en Meridiano.

## Una actividad para el salón

1. Observen [Stegosaurus](https://martincerda17.github.io/mesozoico/#stegosaurus). ¿Podía comer de los árboles más altos?
2. Prueben con [Brachiosaurus](https://martincerda17.github.io/mesozoico/#brachiosaurus/3d). Giren el modelo y señalen los hombros. ¿Qué diferencias ven?
3. En **Comparar** elijan ambos animales. Las siluetas están a la misma escala, junto a una persona. ¿Pueden explicar cómo aprovecharían distintas partes del bosque?
4. Abran **Modo clase** para jugar en equipo. En la pestaña **Observación** cada dinosaurio tiene una pregunta y una pista.

De cerca, las flechas cambian de animal y la barra espaciadora pausa la marcha. En el visor 3D, arrastra para girar, acerca con la rueda o con dos dedos y pulsa un detalle anatómico para verlo. Escape vuelve atrás.

## Criterios y fuentes

La selección, longitudes redondeadas, dieta y ejemplos de hallazgos se basan en el [Dino Directory del Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory.html). Cada ficha enlaza la página del animal. Los nombres geográficos indican dónde se hallaron fósiles en la geografía actual. La edad ubica la ilustración dentro de un intervalo aproximado. Se distingue entre los periodos y sus etapas según la [escala de la Comisión Internacional de Estratigrafía](https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf). Ma significa millones de años antes del presente.

Para ampliar, consulta [la cronología del museo de Londres](https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html), [el entorno de la formación Morrison en el National Park Service](https://www.nps.gov/dino/learn/nature/morrisonformationutah.htm) y [la flora del Cretácico en el AMNH](https://www.amnh.org/explore/ology/ology-cards/030-cretaceous-period).

Cada valle reúne varios lugares: en el Jurásico, por ejemplo, Kayenta, Oxfordshire y la Formación Morrison. Son regiones separadas del paisaje, y solo comparten región los animales y plantas del mismo lugar y época. Al cruzar de una a otra cambian el sitio y los millones de años que se leen arriba. La cantidad de árboles, el relieve y el río son una composición.

Cada planta enlaza las fuentes que se usaron para describirla. De varias solo se conocen las hojas o la madera, y su ficha aclara qué parte del dibujo es imaginada.

Cada modelo mide lo que dice su ficha, de la nariz a la cola y siguiendo la columna. En el valle están a escala entre ellos y con las plantas. De cerca, la cámara se acomoda a cada animal; para ver quién es más grande usa **Comparar**, que los pone a la misma escala. Las reconstrucciones 3D son ilustraciones didácticas originales. Su anatomía, coloración, tegumento, movimiento y sonidos contienen decisiones artísticas. El termómetro controla la iluminación y la bruma de la simulación. Las temperaturas no son mediciones del pasado.

## Desarrollo

`docs/index.html` se abre con doble clic en un navegador con WebGL 2, sin conexión. Si llevas la sala a otra computadora, copia `docs` completa. Los marcadores y el cuaderno se guardan en el navegador.

Con Node.js 22 y Chrome instalados: `npm ci`, `npm run build` y `npm test`. Si Chrome está en otra ruta, define `CHROME_PATH`. GitHub Pages sirve la carpeta `docs` de la rama principal.

| Orden | Para qué |
| --- | --- |
| `npm run build` | Compila `src` en `docs/index.html` |
| `npm test` | Tamaños de pantalla, valle, vista de cerca, plantas de cada región, ventanas, sonido, botón «atrás», guía, detalles que ya fallaron una vez, peso y fluidez. Tarda entre cuatro y cinco minutos |
| `npm run miniaturas` | Vuelve a retratar a los animales del catálogo y sus siluetas |
| `npm run plantas` | Vuelve a retratar las plantas en `docs/plantas` |
| `node taller/empacar.mjs` | Junta un modelo recién horneado en `docs/modelos`, a la medida de su ficha |
| `node taller/ligeros.mjs` | Rehace las versiones ligeras de los animales, las que usa el valle |

- `src/valles.js` describe cada valle: ríos, regiones, manadas y flora. `src/valle.js` lo construye y lo dibuja, `src/mirador.js` es su interfaz, `src/manada.js` mueve a los animales y `src/vida.js` cuenta lo que pasa entre ellos.
- `src/atlas.js` y `src/fichas.js` son los dinosaurios, `src/flora.js` las plantas y `src/misiones.js` las pistas.
- `src/cerca.js`, `src/escena.js`, `src/mundo.js`, `src/rincon.js` y `src/fisica.js` forman la vista de cerca: el animal camina entre las plantas de su región. `src/salon.js` son las ventanas: catálogos, comparador, clase y fuentes. `src/guia.js` tiene los pasos de la guía.
- `src/animal.js` carga cada modelo y calcula la marcha, la respiración, la mirada y la cola. `src/sonido.js` sintetiza llamadas, viento y aves.
- `src/vivo` (plantas y paisaje) y `src/comun` (música, voz, guía y botón «atrás») son copias exactas. El original vive en [Botánica](https://github.com/MartinCerda17/botanica): se cambia allá y se reparte con `npm run motor`.
- `docs/modelos` tiene un paquete de 1 a 3.5 MB por animal, que solo se descarga al elegirlo o verlo de cerca. `docs/ligeros` tiene las versiones del valle, de unos 360 kB.
- Los modelos se esculpen y pintan con los programas de Python de `taller`, que necesitan Blender 5.3.
- `pruebas/marcha.mjs` genera las tiras animadas que usa Meridiano. `pruebas/visor.mjs` y `pruebas/toma.mjs` sacan fotos para revisar un animal.

Entrar al Jurásico descarga unos 2 MB, y cada cuadro del valle se dibuja muy por debajo de los 16 ms. Las pruebas cuidan esos topes. El [estándar de desarrollo](https://github.com/MartinCerda17/MartinCerda17.github.io/blob/main/ESTANDAR.md) explica cómo se construyen las salas.

Para proponer una corrección, incluye el nombre del dinosaurio o la planta, el cambio y un enlace al museo o artículo de investigación que lo respalda. Las licencias de Three.js, Lucide, Fraunces y DM Sans están en [LICENCIAS.txt](LICENCIAS.txt).
