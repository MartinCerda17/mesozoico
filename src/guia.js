// El recorrido de la sala: nueve cosas que se hacen en el valle de verdad y una para seguir. La tarjeta, el pasaporte y los PDF son de src/comun/guia.js.
import {guia} from './comun/guia.js'
// M es lo que la sala sabe hacer, en src/main.js. valle, manada, conFicha, deCerca y frente la dejan lista para un paso, venga de donde venga.
// arrastrado, lejos y jugo miden lo que hizo la persona: la cámara y los animales también se mueven solos.
// La tarjeta no tapa a los animales (#centro). En una pantalla angosta no hay lugar para todo: ahí sí puede cubrir la barra de abajo y el texto de la ficha.
const ANCHA='#header, #donde, #mando, #dock, #giro, #message, #centro',CON_FICHA='#header, #ficha, #mando, #message, #centro',CERCA='#header, #heading, #weather, #juega, #motion, #message, #dock .select, #centro'
const ANGOSTA='#header, #juega, #centro, #ficha .fichaTop, #ficha h2, #ficha .significa, #ficha .facts, #ficha .acciones'
// Ya con la ficha a la vista, es ella la que no se tapa: en un celular de pie la tarjeta sube y cubre lo de atrás. Acostado, la ficha va a un lado y caben las dos.
const LEE='#ficha .fichaTop, #ficha h2, #ficha .facts, #ficha .acciones'
export const recorrido=M=>{
 // Si la persona abrió otra cosa, el aro señala primero cómo regresar: gana lo primero de la lista que esté a la vista.
 const senala=(...L)=>()=>{for(let q of ['#overlay [data-go=dismiss]','#return','.labTop .back',...L]){if(q.call)q=q();const e=q?document.querySelector(q):null;if(e?.getClientRects().length&&getComputedStyle(e).visibility!=='hidden')return e}return null}
 const X='#ficha [data-go=cierra]',tapa=()=>M.angosta()&&X,VUELVE='#heading [data-go=valle]',CERCANO='#ficha [data-go=cerca]',DINO=['#reto [data-go=reto]',tapa,'#dock [data-go="solapa:dinos"][aria-pressed=false]','#strip']
 const paisaje=senala(VUELVE,X,'#mando [data-go=pie][aria-pressed=true]')
 // Lo que no se tapa se decide en el momento: el celular se puede girar a medio paso.
 const evita=()=>M.angosta()?ANGOSTA:M.cerca()?CERCA:M.ficha()?CON_FICHA:ANCHA
 const leyendo=()=>M.angosta()&&innerHeight>innerWidth&&M.ficha()==='dino'&&!M.cerca()?LEE:evita()
 // Acercarse cuenta desde lo más lejos que se estuvo: quien junta los dedos se aleja, y luego se corrige.
 let tope=0
 return guia({
  sala:'mesozoico',nombre:'Mesozoico',dura:'dos minutos',
  ruta:M.ruta,pdf:M.pdf,evita,limpia:M.limpia,puede:M.puede,cambia:M.cambia,calla:M.calla,
  capitulos:[
   {id:'valle',titulo:'El valle',pasos:[
    {t:'Recorre el valle',d:'Es más grande de lo que se ve, y hay manadas por todos lados.',haz:'Arrastra el paisaje',gesto:'arrastra',en:paisaje,antes:M.valle,mira:M.arrastrado,listo:(a,b)=>b-a>60,ya:M.angosta()?'¡Eso! Y todavía falta mucho por recorrer.':'¡Eso! Los círculos de la orilla son más manadas.'},
    {t:'Acércate',d:'De lejos parece un mapa. De cerca, estás entre los árboles.',haz:matchMedia('(pointer:coarse)').matches?'Separa dos dedos':'Usa la rueda o toca +',gesto:'acerca',en:paisaje,antes(){tope=0;return M.valle()},mira:M.lejos,listo:(a,b)=>{tope=b&&Math.max(tope,b);return b<tope*.8},ya:'Así se llega a cualquier rincón.'},
    {t:'Toca un dinosaurio',d:'Todos tienen su ficha. Las plantas también.',haz:'Toca uno, en el valle o aquí abajo',en:senala(VUELVE,...DINO),evita:leyendo,antes:M.manada,mira:M.ficha,listo:(a,b)=>b==='dino',ya:'Esta es su ficha. Busca cuánto medía.'}
   ]},
   {id:'cerca',titulo:'Frente a frente',pasos:[
    {t:'Míralo de cerca',d:'Ponte frente a él, a unos pasos.',haz:'Toca «Verlo de cerca»',en:senala(CERCANO,...DINO),evita:()=>M.cerca()?evita():(M.angosta()?'#header':CON_FICHA)+', #ficha .fichaTop, #ficha .fichaCuerpo>:not(.acciones)',antes:M.conFicha,mira:M.cerca,listo:(a,b)=>b,ya:'Ahí está. Tócalo para acariciarlo.'},
    {t:'Juega con él',d:'Puede rugir, comer y dar coletazos. Su voz la imaginamos.',haz:'Toca uno de los cuatro botones',en:senala('#juega',CERCANO,...DINO),antes:M.deCerca,mira:M.jugo,listo:(a,b)=>b>a,ya:'Prueba los otros, si quieres.'},
    {t:'Que se haga de noche',d:'Apaga el sol y mira cómo cambia el bosque.',haz:'Toca la luna',en:senala('#weather [data-go=night]',CERCANO,...DINO),antes:async()=>{await M.deCerca();M.dia()},mira:M.noche,listo:(a,b)=>b,ya:'En el valle también hay noche, con estrellas.'},
    {t:'Vuelve al valle',d:'Allá afuera están los demás.',haz:'Toca «Volver al valle»',en:senala(VUELVE),evita:leyendo,antes:M.deCerca,mira:M.afuera,listo:(a,b)=>!a&&b,ya:'De vuelta, con su ficha abierta.'}
   ]},
   {id:'viaje',titulo:'Más allá',pasos:[
    {t:'Camina entre ellos',d:'Baja al suelo y mira qué tan grandes son.',haz:'Toca el botón de los pasos',en:senala(VUELVE,tapa,'#mando [data-go=pie]'),antes:M.frente,mira:M.pie,listo:(a,b)=>b,ya:'Arrastra para mirar y toca el suelo para andar.'},
    {t:'Viaja en el tiempo',d:'Son cuatro valles, cada uno con sus animales. Entre ellos pasaron millones de años.',haz:'Toca otro periodo',en:senala(VUELVE,tapa,()=>M.era()!=null&&'#dock .geoScale'),antes:M.manada,mira:M.era,listo:(a,b)=>b!=null&&b!==a,ya:'Llegaste. Aquí viven otros animales.'},
    {t:'Ahora sigue tú',d:'Arriba están los catálogos, el comparador y el modo clase, con preguntas y una búsqueda por pistas.',en:senala('#header nav'),antes:M.valle}
   ]}
  ],
  manejo:[
   ['Moverte','Arrastra','Arrastra con un dedo','Flechas o W A S D'],
   ['Acercarte','Rueda, o los botones + y −','Separa dos dedos','+ y −'],
   ['Girar y mirar arriba','Clic derecho y arrastra, o la rueda de flechas','Gira o desliza dos dedos','Q, E, R y F'],
   ['Conocer un animal o una planta','Clic','Tócalo','Tab y Enter'],
   ['Caminar','Botón de los pasos y clic en el suelo','Botón de los pasos y toca el suelo','Botón de los pasos y W A S D'],
   ['De cerca: rugir, comer, coletazo y rocas','Sus cuatro botones','Sus cuatro botones','R, C, V y X'],
   ['Cerrar o regresar','La X, o «atrás»','La X, o el gesto «atrás»','Esc']
  ],
  ideas:[['Acariciar a un Spinosaurus','#spinosaurus/cerca'],['Comparar tamaños','#comparar'],['Contestar el reto de clase','#clase']]
 })
}
