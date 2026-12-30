export const eras = [
 {name:'Triásico',bounds:'252 – 201',place:'Riberas de Pangea',color:'#f4b06e',intro:'Las tierras emergidas se unían en Pangea. En sus riberas crecían coníferas y helechos. Los primeros dinosaurios aparecieron cuando el periodo ya había empezado.',question:'¿Por qué hay fósiles de animales parecidos en continentes que hoy están tan separados?'},
 {name:'Jurásico',bounds:'201 – 143',place:'Valle de las coníferas',color:'#a0e0bd',intro:'Pangea empezó a dividirse. En algunas llanuras, los ríos alimentaron grandes bosques de coníferas. Los saurópodos de cuello largo alcanzaron tamaños enormes.',question:'¿Cómo podrían comer dos herbívoros del mismo bosque sin competir por las mismas hojas?'},
 {name:'Cretácico',bounds:'143 – 66',place:'Bosque de flores',color:'#f9cb7c',intro:'Los continentes se separaron aún más. Se diversificaron las plantas con flores. Al final del periodo desaparecieron los dinosaurios no avianos. Las aves sobrevivieron y siguen siendo dinosaurios.',question:'Si las aves son dinosaurios, ¿qué dinosaurios puedes observar hoy cerca de tu escuela?'}
]
const records=[
// Periodo, género, longitud de referencia, edad de la escena, intervalo, región de ejemplo, dieta, locomoción, color, distintivo.
[0,'Plateosaurus',7,210,'tardío','Alemania',0,2,'#ad6841','#f3be64',
'Un gigante entre los primeros','Con un cuello largo y la cabeza pequeña, este pariente temprano de los saurópodos alcanzaba hojas a distintas alturas. Sus brazos podían acercar alimento al hocico.',
'Pulgar','Una gran garra sobresalía de la mano. Su forma pudo servir para sujetar ramas.','Cuello','Sus vértebras alargadas le daban alcance sin que tuviera que mover todo el cuerpo.','¿Qué cambia si un animal consigue alimento sin caminar tantos pasos?'],
[0,'Coelophysis',2,210,'tardío','Estados Unidos',1,2,'#808958','#e68946',
'Ligero y ágil','Tenía piernas largas, un hocico estrecho y huesos con cavidades. Su cuerpo liviano le habría ayudado a perseguir presas pequeñas.',
'Mandíbula','Sus dientes pequeños y afilados servían para sujetar animales.','Cola','Una cola larga ayudaba a equilibrar el cuerpo sobre las dos patas.','¿Qué parte de tu cuerpo extiendes al intentar mantener el equilibrio?'],
[0,'Herrerasaurus',3,228,'tardío','Argentina',1,2,'#976040','#eea25d',
'Un cazador de Pangea','Sus fósiles aparecieron en lo que hoy es Argentina. Sus extremidades traseras eran más largas que las delanteras y sostenían el cuerpo al caminar.',
'Dientes','Los bordes aserrados de los dientes ayudaban a cortar carne.','Manos','Los dedos con garras curvas permitían agarrar a una presa.','Si solo tuvieras sus dientes, ¿cómo deducirías qué comía?'],
[1,'Stegosaurus',9,150,'tardío','Estados Unidos',0,4,'#588476','#ed7434',
'Un lomo de placas','Caminaba en cuatro patas y tenía la cabeza cerca del suelo. Podía comer plantas bajas mientras otros herbívoros alcanzaban ramas mucho más altas.',
'Placas','Dos hileras alternadas de placas óseas recorrían su espalda. Quizá servían para exhibirse. Su función exacta sigue en discusión.','Púas','Cuatro púas largas en la punta de la cola podían defenderlo. Un hueso de Allosaurus conserva una lesión compatible con una de estas púas.','¿Qué parte del cuerpo tendría que orientar hacia un atacante para protegerse?'],
[1,'Brachiosaurus',22,150,'tardío','Estados Unidos',0,4,'#687e62','#d9904f',
'La copa del bosque','Sus largas patas delanteras elevaban los hombros por encima de las caderas. Su perfil permite distinguirlo de otros saurópodos.',
'Hombros','Las extremidades delanteras eran más largas que las traseras. Su nombre significa «lagarto brazo».','Cuello','Su cuello le daba acceso a vegetación elevada. La postura habitual de estos cuellos se investiga a partir de las vértebras.','¿Qué plantas alcanzaría este dinosaurio que quedarían fuera del alcance de Stegosaurus?'],
[1,'Allosaurus',9.7,150,'tardío','Estados Unidos',1,2,'#9a563c','#edac44',
'El cazador de las cejas','Compartió paisajes con Stegosaurus y Diplodocus. A pesar de su parecido con Tyrannosaurus, vivió más de 80 millones de años antes.',
'Crestas','Sobre los ojos sobresalían pequeñas crestas de hueso. La forma del cráneo las distingue de los cuernos de otros dinosaurios.','Garras','Cada mano tenía tres dedos con garras. Compara las manos con las de Tyrannosaurus.','¿Cómo demostrarías con la línea del tiempo que nunca persiguió a un Triceratops?'],
[1,'Diplodocus',26,150,'tardío','Estados Unidos',0,4,'#638a90','#d9ae77',
'Una cola interminable','Su cuello y su cola componen gran parte de su longitud. Muchos huesos de su cola presentan arcos dobles por debajo de las vértebras.',
'Dientes','Sus dientes estrechos se agrupaban en la parte delantera del hocico, como las púas de un peine.','Cola','Una larga serie de vértebras formaba una cola que se afinaba hacia la punta.','¿Cuántas veces cabría una persona de 1.5 m a lo largo de este dinosaurio?'],
[1,'Dilophosaurus',7,184,'temprano','Estados Unidos',1,2,'#638069','#f08847',
'Dos crestas reforzadas','Dos láminas de hueso recorrían la parte superior del cráneo. Eran delgadas, pero unos huecos de aire las reforzaban por dentro. Quizá servían para llamar la atención.',
'Crestas','Estas estructuras finas pudieron ayudar a reconocer a otros individuos. Su color es desconocido.','Hocico','El perfil de la mandíbula superior presenta una muesca. No hay evidencia fósil de que escupiera veneno.','¿Qué partes de su aspecto podemos conocer a partir de un cráneo?'],
[1,'Cetiosaurus',18,166,'medio','Reino Unido',0,4,'#8d8252','#b69249',
'El lagarto ballena','Cuando se describieron sus enormes huesos se interpretaron como restos de un gran reptil acuático. Nuevos hallazgos ayudaron a reconocer a un saurópodo terrestre.',
'Patas','Cuatro extremidades robustas distribuían el peso de su cuerpo.','Cola','Las grandes vértebras de la cola fueron una de las pistas para reconstruir su aspecto.','¿Cómo puede cambiar una explicación científica cuando se encuentra un esqueleto más completo?'],
[2,'Tyrannosaurus',12,67,'tardío','Estados Unidos',1,2,'#91583e','#eabe72',
'Una mordida poderosa','Una cabeza grande y una mandíbula robusta se equilibraban con una cola musculosa. Se han encontrado marcas de sus dientes en huesos de otros dinosaurios.',
'Dientes','Sus dientes gruesos y con bordes dentados podían resistir fuerzas enormes al morder.','Brazos','Sus brazos eran cortos en relación con el cuerpo y tenían dos dedos funcionales en cada mano. Su uso sigue en debate.','¿Por qué un diente grueso podría resistir mejor que uno delgado al morder un hueso?'],
[2,'Triceratops',9,67,'tardío','Canadá',0,4,'#7c8b78','#c25f37',
'Tres cuernos y un escudo','Su pico cortaba plantas y sus dientes las trituraban. En su época también vivió Tyrannosaurus. Algunas golas conservan marcas de mordidas.',
'Cuernos','Tenía dos cuernos largos sobre los ojos y otro más pequeño sobre la nariz.','Gola','Una estructura de hueso se extendía detrás del cráneo. Pudo intervenir en la defensa y el reconocimiento entre individuos.','¿Un dinosaurio con cuernos necesariamente comía carne? ¿Qué parte observarías para saberlo?'],
[2,'Ankylosaurus',8,67,'tardío','Estados Unidos',0,4,'#87724e','#d2aa6e',
'Una armadura viviente','Piezas de hueso formadas en la piel, llamadas osteodermos, protegían la parte superior de su cuerpo. Comía vegetación baja.',
'Armadura','Los osteodermos se distribuían sobre el lomo. Su disposición exacta se reconstruye también con ayuda de especies emparentadas.','Maza','En el extremo de la cola se unían grandes piezas óseas. Podía balancear la cola para golpear.','¿Qué ventajas y costos tendría cargar una armadura todo el día?'],
[2,'Parasaurolophus',9,75,'tardío','Canadá',0,4,'#be803e','#c04d2b',
'Un instrumento en la cabeza','Este herbívoro de pico ancho tenía una cresta hueca conectada con la nariz. Podía desplazarse tanto en dos como en cuatro patas.',
'Cresta','Los conductos del interior pudieron resonar y producir llamadas graves. No conocemos su sonido exacto.','Pico','El borde ancho permitía arrancar vegetación. Filas de dientes detrás del pico procesaban el alimento.','¿Qué pasaría con el sonido si el tubo de un instrumento fuera más largo?'],
[2,'Spinosaurus',14,97,'tardío','Marruecos',1,2,'#527978','#d6653c',
'Una vela junto al río','Sus mandíbulas largas y sus dientes cónicos servían para capturar peces. Qué tan bien nadaba y cómo obtenía sus presas siguen siendo preguntas abiertas.',
'Vela','Espinas muy largas de las vértebras sostenían una estructura dorsal. Su forma y función se discuten.','Hocico','El extremo ensanchado del hocico reunía dientes que podían retener presas resbaladizas.','¿Qué diferencias observas entre este hocico y el de Tyrannosaurus?'],
[2,'Iguanodon',10,125,'temprano','Bélgica',0,4,'#638c59','#e0b963',
'Un pulgar inesperado','Este gran herbívoro podía desplazarse sobre dos o cuatro patas. Sus dientes posteriores procesaban las plantas que arrancaba con el pico.',
'Pulgar','La pieza puntiaguda que al principio se reconstruyó como un cuerno en la nariz era una espina del pulgar.','Pico','En la parte delantera de su boca tenía un pico que podía cortar plantas.','¿Por qué encontrar dos manos completas ayuda a colocar un hueso suelto en el lugar correcto?']
]
export const list=records.map(([era,name,length,age,time,place,meat,legs,skin,accent,headline,text,part1,fact1,part2,fact2,ask],index)=>({
 era,name:name==='Tyrannosaurus'?'Tyrannosaurus rex':name,id:name.toLowerCase(),index,length,age,time,place,meat,legs,skin,accent,headline,text,parts:[[part1,fact1],[part2,fact2]],ask,
 diet:meat?'Carnívoro':'Herbívoro',link:'https://www.nhm.ac.uk/discover/dino-directory/'+name.toLowerCase()+'.html'
}))
export const groups=eras.map((e,i)=>list.filter(d=>d.era===i))
export const selected=id=>list.find(x=>x.id===id)

