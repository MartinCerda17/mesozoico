// Pistas para encontrar animales y plantas dentro de cada valle.
export const MISIONES=[
 [
  {dino:'herrerasaurus',pista:'Cazador de dos patas, con garras curvas. Anda por el valle de los volcanes.',bien:'Sus garras sujetaban a la presa mientras mordía.'},
  {dino:'coelophysis',pista:'Son muchos, flacos y ligeros. Andan juntos cerca del río.',bien:'Sus huesos eran huecos, por eso pesaban tan poco.'},
  {dino:'plateosaurus',pista:'Cuello largo, cola larga y manos capaces de jalar ramas.',bien:'Caminaba en dos patas y estiraba el cuello para comer más arriba.'},
  {dino:'eoraptor',pista:'Pequeño, con una raya oscura a lo largo del cuerpo y cinco dedos en cada mano.',bien:'Tenía dientes de dos formas. Quizá comía de todo.'},
  {dino:'liliensternus',pista:'Rojizo y esbelto, con el cuello largo y dos crestas bajas en el hocico.',bien:'Lleva el apellido del médico que lo encontró y que tenía un museo en su castillo.'},
  {planta:'sanmiguelia',pista:'Una mata baja con hojas plegadas como abanico.',bien:'Nadie sabe todavía quiénes son sus parientes.'},
  {planta:'neocalamites',pista:'Crece en la orilla. Su tallo tiene nudos, como un carrizo gigante.',bien:'Casi todos sus parientes de hoy apenas llegan a la cintura.'},
  {planta:'clathropteris',pista:'Una planta que se abre como paraguas.',bien:'De cerca, sus nervios forman una reja.'},
  {planta:'wielandiella',pista:'Un arbusto que se parte en dos, y cada rama, otra vez en dos.',bien:'En cada punta lleva un penacho de hojas.'},
  {planta:'rexoxilon',pista:'Un árbol con hojas de helecho que se abren en horqueta.',bien:'Parece helecho, pero hacía semillas.'}
 ],[
  {dino:'stegosaurus',pista:'Dos hileras de placas en el lomo y cuatro púas en la cola.',bien:'Un hueso de Allosaurus tiene un agujero que coincide con una de esas púas.'},
  {dino:'brachiosaurus',pista:'Sus patas de adelante son más largas que las de atrás.',bien:'Por eso su lomo baja hacia la cola, como en la jirafa.'},
  {dino:'diplodocus',pista:'El más largo del valle: casi todo es cuello y cola.',bien:'Medía más que dos autobuses en fila.'},
  {dino:'allosaurus',pista:'Es el gran cazador de este valle. Tiene cuernitos frente a los ojos.',bien:'Sus dientes tenían filo de sierra.'},
  {dino:'dilophosaurus',pista:'Lleva dos crestas delgadas sobre la cabeza y vive en la tierra más seca.',bien:'Y no: no escupía veneno.'},
  {dino:'cetiosaurus',pista:'Su nombre quiere decir lagarto ballena, pero camina en tierra.',bien:'Se lo pusieron cuando solo tenían unos cuantos huesos enormes.'},
  {dino:'megalosaurus',pista:'Verde, robusto y sin cuernos. Sus brazos son cortos y muy fuertes.',bien:'Fue el primer dinosaurio con nombre científico. Se lo pusieron en 1824.'},
  {dino:'ceratosaurus',pista:'Lleva un cuerno sobre la nariz y dos más chicos delante de los ojos.',bien:'Una hilera de huesitos le recorre el lomo. Pocos cazadores tenían algo así.'},
  {planta:'cicadeoidea',pista:'Un barril con penacho de hojas.',bien:'Su tronco está forrado con la base de hojas viejas.'},
  {planta:'ginkgo-j',pista:'Un árbol con hojas en forma de abanico. Todavía existe.',bien:'Es de los pocos árboles que siguen casi iguales.'},
  {planta:'dicksonia',pista:'Un helecho que creció tanto que tiene tronco.',bien:'En los bosques de niebla de México quedan parientes suyos.'},
  {planta:'equisetum-j',pista:'Tallos verdes con nudos, a la orilla del agua.',bien:'Donde crece cola de caballo, hay agua cerca.'},
  {planta:'williamsonia',pista:'Parece tener flores, pero son hojas alrededor de un cono.',bien:'Las flores verdaderas aún no aparecen.'}
 ],[
  {dino:'triceratops',pista:'Tres cuernos en la cara y un escudo detrás de la cabeza.',bien:'Su cráneo llegaba a medir dos metros y medio.'},
  {dino:'tyrannosaurus',pista:'Brazos cortitos y una mordida que rompe huesos.',bien:'En sus años de más crecimiento subía cerca de un kilo al día.'},
  {dino:'ankylosaurus',pista:'Una armadura con patas y una maza en la punta de la cola.',bien:'Las placas eran hueso y crecían dentro de su piel.'},
  {dino:'parasaurolophus',pista:'Lleva una cresta larga hacia atrás. Suena grave y retumba.',bien:'La cresta es hueca: el aire pasaba por dentro.'},
  {dino:'spinosaurus',pista:'Búscalo en el agua. Tiene una vela en el lomo.',bien:'Comía peces, de eso casi nadie duda.'},
  {dino:'gorgosaurus',pista:'Parece un tirano ligero, con patas largas y un cuernito delante de cada ojo.',bien:'A uno joven se le encontraron en el vientre las patas de sus últimas dos presas.'},
  {dino:'styracosaurus',pista:'Un solo cuerno largo, en la nariz, y la gola llena de púas.',bien:'A veces sus púas no eran iguales de un lado y del otro.'},
  {dino:'edmontosaurus',pista:'Pico ancho de pato y una hilera de púas de la cadera a la cola.',bien:'Los dedos de sus patas traseras terminaban en pezuñas.'},
  {dino:'pachycephalosaurus',pista:'Camina en dos patas y lleva un casco liso con picos alrededor.',bien:'Su domo medía más de veinte centímetros de grueso.'},
  {dino:'velociraptor',pista:'Pequeño y emplumado. Camina con una garra levantada en cada pie.',bien:'En su brazo quedaron las marcas donde se sujetaban las plumas.'},
  {dino:'protoceratops',pista:'Cabezón, de cuatro patas y con una gola ancha, pero sin cuernos largos.',bien:'Su gola crecía más rápido que el resto del cuerpo.'},
  {dino:'carcharodontosaurus',pista:'Un cazador enorme de tierra firme, con la cabeza larga y muy angosta.',bien:'Sus dientes se parecen tanto a los de un tiburón que de ahí salió su nombre.'},
  {planta:'palma-k',pista:'Un tronco sin ramas con hojas enormes de abanico.',bien:'Donde hay palmas casi no hiela: aquí el invierno era suave.'},
  {planta:'loto',pista:'Flota en el agua, cerca de la vela más famosa del Cretácico.',bien:'Sus hojas eran casi iguales a las del loto.'},
  {planta:'cobbania',pista:'Una roseta de hojas redondas que flota en agua quieta.',bien:'Hacía copias de sí misma con guías.'},
  {planta:'weichselia-k',pista:'El helecho del fuego: tronco café y hojas grandes que se arquean.',bien:'Lo más común es encontrarlo convertido en carbón.'},
  {planta:'cicada-k',pista:'La más rara: tronco corto y una corona de hojas duras.',bien:'Quizá las plantas con flor le ganaron el lugar.'}
 ],[
  {dino:'iguanodon',pista:'Tiene una púa en lugar de pulgar.',bien:'Alguna vez dibujaron esa púa como cuerno en la nariz.'},
  {dino:'sinosauropteryx',pista:'Pequeñito, con antifaz oscuro y una cola larguísima con anillos.',bien:'Su dibujo no es inventado: quedó marcado en sus plumas fósiles.'},
  {dino:'psittacosaurus',pista:'Camina en dos patas, tiene cara de loro y cerdas en la cola.',bien:'Se sabe que era oscuro por arriba y claro por abajo.'},
  {dino:'yutyrannus',pista:'Es grande, gris y peludo, con una cresta baja en el hocico.',bien:'No es pelo: son plumas en forma de hilo. Algunas medían hasta veinte centímetros.'},
  {dino:'deinonychus',pista:'Negro, con la cabeza rojiza y una garra enorme levantada en cada pie.',bien:'Ayudó a descubrir que las aves son dinosaurios.'},
  {dino:'tenontosaurus',pista:'Tiene pico, camina en cuatro patas y su cola parece no acabar nunca.',bien:'Unos tendones de hueso le mantenían tiesa la cola.'},
  {dino:'sauropelta',pista:'Va acorazado, con púas grandes en los hombros y sin maza en la cola.',bien:'Sus púas crecían del cuello hacia los hombros.'},
  {planta:'weichselia',pista:'Un helecho con tronco y hojas enormes que se arquean.',bien:'Es de las plantas más comunes entre los iguanodontes de Bernissart.'}
 ]
]
