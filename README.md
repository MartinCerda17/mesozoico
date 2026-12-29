# Mesozoico

**[Entrar al valle](https://martincerda17.github.io/mesozoico/)** · [Abrir el reto en clase](https://martincerda17.github.io/mesozoico/#clase) · [Comparar tamaños](https://martincerda17.github.io/mesozoico/#comparar) · [Museo de Mundos](https://martincerda17.github.io/)

Explora 15 dinosaurios del Triásico, Jurásico y Cretácico. Toca el nombre del periodo para seleccionar una etapa con ejemplares disponibles. El recorrido automático avanza desde los más antiguos. Los animales que aparecen juntos representan faunas compatibles en tiempo y región.

![Stegosaurus en el valle](docs/valle.jpg)

## Una actividad para el salón

1. Observen [Stegosaurus](https://martincerda17.github.io/mesozoico/#stegosaurus). ¿Podía comer de los árboles más altos?
2. Prueben con [Brachiosaurus](https://martincerda17.github.io/mesozoico/#brachiosaurus/3d). Giren el modelo y señalen los hombros. ¿Qué diferencias ven?
3. En **Comparar** elijan ambos animales. Las barras muestran longitudes, no alturas. ¿Pueden explicar cómo aprovecharían distintas partes del bosque?
4. Abran **Modo clase** para jugar en equipo. En la pestaña **Observación** cada dinosaurio tiene una pregunta y una pista.

Las flechas cambian el animal y la barra espaciadora pausa la marcha. En el visor, arrastra para girar, acerca con la rueda o dos dedos y pulsa un detalle anatómico para verlo de cerca. Escape vuelve atrás. El cielo, el tiempo atmosférico y la vegetación son parte de la escena. El icono de audio activa el ambiente. Las llamadas son efectos sintetizados.

## Criterios y fuentes

La selección, longitudes redondeadas, dieta y ejemplos de hallazgos se basan en el [Dino Directory del Natural History Museum](https://www.nhm.ac.uk/discover/dino-directory.html). Cada ficha enlaza la página del animal. Los nombres geográficos indican dónde se hallaron fósiles en la geografía actual. La edad ubica la ilustración dentro de un intervalo aproximado. Se distingue entre los periodos y sus etapas según la [escala de la Comisión Internacional de Estratigrafía](https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf). Ma significa millones de años antes del presente.

Para ampliar, consulta [la cronología del museo de Londres](https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html), [el entorno de la formación Morrison en el National Park Service](https://www.nps.gov/dino/learn/nature/morrisonformationutah.htm) y [la flora del Cretácico en el AMNH](https://www.amnh.org/explore/ology/ology-cards/030-cretaceous-period).

El tamaño del modelo se adapta al encuadre. Usa las barras de comparación para ver la escala relativa. Las reconstrucciones 3D son ilustraciones didácticas originales. Su anatomía, coloración, tegumento, movimiento y sonidos contienen decisiones artísticas. El termómetro controla la iluminación y la bruma de la simulación. Las temperaturas no son mediciones del pasado.

## Desarrollo

Se puede abrir `docs/index.html` directamente en un navegador moderno con WebGL 2. El archivo incluye los modelos, las fichas, las miniaturas y las fuentes tipográficas. No requiere conexión para explorar la sala. Los marcadores se guardan localmente en el navegador.

Con Node.js 22 y Chrome instalados, ejecuta `npm ci`, `npm run build` y `npm test`. Si Chrome está en otra ruta, define la variable `CHROME_PATH`. Usa `npm run miniaturas` antes de compilar si cambias las formas de los animales. GitHub Pages sirve la carpeta `docs` de la rama principal.

- `src/atlas.js` contiene las fichas y la línea del tiempo.
- `src/fauna.js` y `src/piel.js` generan las formas, los movimientos y el relieve de la piel.
- `src/escena.js`, `src/lente.js` y `src/bosque.js` controlan la cámara, la iluminación, las plantas y el clima.
- `src/sonido.js` sintetiza los efectos de sonido al solicitarlos.
- `src/main.js` controla la navegación y las actividades.

Para proponer una corrección, incluye el nombre del dinosaurio, el cambio y un enlace al museo o artículo de investigación que lo respalda. Las licencias de Three.js, Lucide, Fraunces y DM Sans están en [LICENCIAS.txt](LICENCIAS.txt).
