// Ventanas del museo: catálogos, periodos, comparador, modo clase y guía.
import PERFILES from './perfiles.json'
import {eras,list,groups,selected,ORDEN} from './atlas.js'
import {FLORA,floraDe} from './flora.js'
import {VALLES} from './valles.js'
import {$,I,btn,icon,ext,guarda,museum} from './ui.js'
import {datos} from './cerca.js'
import {X,ChevronRight,Bookmark,Search,Lightbulb,Ruler,Check,Star,Eye,Box,Shuffle,RefreshCw,Compass,MapPin,Trees} from 'lucide'
const img=o=>o.length?`<img src="animales/${o.id}.webp" alt="">`:`<img src="plantas/${o.modelo}.webp" alt="" loading="lazy" decoding="async">`
const fmt=n=>n.toLocaleString('es-MX',{maximumFractionDigits:1})
// [quién sale en la foto, pregunta, opciones, correcta, explicación]
const PREGUNTAS=[
 ['stegosaurus','¿Qué ves a lo largo del lomo del Stegosaurus?',['Cuernos','Placas','Una sola vela'],1,'Las placas de hueso estaban en la piel. Aún se estudia para qué servían.'],
 ['brachiosaurus','¿Qué animal llegaría más fácilmente a las ramas altas?',['Brachiosaurus','Ankylosaurus','Triceratops'],0,'El cuello largo y las patas delanteras altas del Brachiosaurus elevaban su cabeza entre los árboles.'],
 ['tyrannosaurus','¿En qué periodo vivió el T. rex?',['Triásico','Jurásico','Cretácico'],2,'Vivió a finales del Cretácico, millones de años después de Stegosaurus.'],
 ['ankylosaurus','¿Qué parte del Ankylosaurus terminaba en una maza?',['La cola','La cabeza','La pata'],0,'Los huesos del extremo de la cola formaban una estructura pesada que pudo usar para defenderse.'],
 ['diplodocus','Si Diplodocus medía unos 26 metros, ¿cuántas reglas de un metro se necesitarían para medirlo de punta a punta?',['13','26','52'],1,'Cada regla mide un metro. Si las colocas sin dejar huecos ni encimarlas, las 26 juntas miden 26 metros.'],
 ['coniopteris','¿Qué cubría el suelo en el Jurásico?',['Pasto','Helechos','Tréboles'],1,'El pasto todavía no existía. El suelo era de helechos y otras plantas bajas.'],
 ['williamsonia','La Williamsonia parece una flor. ¿Qué es en realidad?',['Un cono rodeado de hojas','Una flor verdadera','Una fruta'],0,'Las flores verdaderas aparecieron después, en el Cretácico.'],
 ['ginkgo-j','¿Cuál de estas plantas del Jurásico tiene hoy un pariente casi igual?',['El ginkgo','Cycadeoidea','Williamsonia'],0,'Queda una sola especie de ginkgo, y sus hojas se parecen mucho a las fósiles.'],
 ['spinosaurus','¿Qué comía Spinosaurus?',['Hojas','Peces','Semillas'],1,'Sus dientes en forma de cono y el lugar donde vivía apuntan a los peces.'],
 ['palma-k','En Dakota se han encontrado palmas fósiles. ¿Qué nos dicen del clima de entonces?',['Que casi no helaba','Que nevaba mucho','Que nunca llovía'],0,'Las palmas casi no soportan las heladas. Donde crecen, el invierno es suave.'],
 ['tyrannosaurus','¿De quién está más cerca el T. rex en el tiempo?',['De Stegosaurus','De nosotros','De Coelophysis'],1,'Nos separan unos 67 millones de años. De Stegosaurus lo separaban unos 80.'],
 ['parasaurolophus','¿Para qué pudo servir la cresta hueca de Parasaurolophus?',['Para hacer sonidos','Para guardar agua','Para volar'],0,'El aire recorría sus tubos y todo el cráneo resonaba, como un trombón.'],
 ['velociraptor','¿Qué tan grande era un Velociraptor de verdad?',['Te llegaba a la cadera','Era más alto que tu papá','Como un elefante'],0,'Pesaba unos siete kilos. Los del cine están basados en Deinonychus, un pariente más grande.'],
 ['sinosauropteryx','¿Cómo se supo que Sinosauropteryx tenía antifaz y cola con anillos?',['Por sus plumas fósiles','Por un dibujo antiguo','Lo inventaron'],0,'Algunas de sus plumas conservan zonas oscuras y claras. Es de los pocos dinosaurios de los que conocemos el dibujo.'],
 ['megalosaurus','¿Qué récord tiene Megalosaurus?',['Fue el más grande','Fue el primer dinosaurio con nombre científico','Fue el más veloz'],1,'William Buckland lo nombró en 1824. La palabra dinosaurio todavía no existía.'],
 ['yutyrannus','Yutyrannus tenía plumas y no volaba. ¿Para qué pudieron servirle?',['Para nadar','Para abrigarse o lucirse','Para cavar'],1,'Eran como hilos largos. Vivía en un lugar fresco, así que quizá lo abrigaban.'],
 ['protoceratops','En el desierto de Gobi apareció un Protoceratops trabado con otro animal. ¿Con quién?',['Con un T. rex','Con un Velociraptor','Con un Stegosaurus'],1,'Quedaron enterrados en plena pelea, quizá bajo una duna.']
]
export function salon({estado,guardados,alAbrir,alCerrar}){
 let modal='',filter=-1,filtroP=-1,quiz=0,score=0,elegida,answered=false,lesson='reto',ronda=[],comparison=[3,9],desfile=false,lastFocus
 const rondaNueva=()=>{ronda=PREGUNTAS.map(q=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(x=>x[1]);quiz=score=0;answered=false};rondaNueva()
 const has=a=>guardados().includes(a.id),dino=()=>estado().d
 function show(id,title,html,small=false){
  if(!modal)lastFocus=document.activeElement
  $('message').hidden=true;modal=id;$('overlay').hidden=false
  $('overlay').innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}" class="sheet ${small?'narrow':''}"><div class="sheetTitle"><h2>${title}</h2>${icon('dismiss',X,'Cerrar')}</div><div class="scroll">${html}</div></section>`
  $('overlay').querySelector('.circle').focus({preventScroll:true});alAbrir(id)
 }
 function dismiss(){if(!modal)return;modal='';$('overlay').hidden=true;$('overlay').innerHTML='';alCerrar();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})}
 const tarjeta=a=>btn('visita:'+a.id,img(a)+'<b>'+a.name+'</b><small>'+eras[a.era].name+' · '+a.length+' m</small>'+(has(a)?'<i>'+I(Bookmark,15)+'</i>':''),'catalogCard')
 const buscador=(t,id)=>`<label>${I(Search,17)}<input type="search" placeholder="${t}" aria-label="${t}" id="${id}"></label>`
 const limpio=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 function catalog(){
  show('catalog','Dinosaurios',`<div class="catalogTools"><div class="chips">${[-1,...ORDEN,9].map(k=>btn('filter:'+k,k<0?'Todos':eras[k]?.name||'Guardados','chip','',filter===k)).join('')}</div>${buscador('Buscar dinosaurio','query')}</div><div id="gallery"></div>`)
  const fill=()=>{const q=limpio($('query').value.trim());$('gallery').innerHTML=list.filter(a=>(filter===-1||filter===a.era||(filter===9&&has(a)))&&limpio([a.name,a.id,a.diet,a.place].join(' ')).includes(q)).map(tarjeta).join('')||'<p class="nothing">'+(filter===9?'Usa el marcador en la vista 3D para guardar tus favoritos.':'Prueba con otro nombre o periodo.')+'</p>'}
  fill();$('query').oninput=fill
 }
 function plantas(){
  show('plantas','Plantas del Mesozoico',`<div class="catalogTools"><div class="chips">${[-1,...ORDEN].map(k=>btn('filtroP:'+k,k<0?'Todas':eras[k].name,'chip','',filtroP===k)).join('')}</div>${buscador('Buscar planta','queryP')}</div><p class="sub">Cada una aparece solo en la región donde se han encontrado sus fósiles. Elige una para ir a verla.</p><div id="gallery"></div>`)
  const fill=()=>{const q=limpio($('queryP').value.trim());$('gallery').innerHTML=Object.values(FLORA).filter(p=>(filtroP===-1||p.era===filtroP)&&limpio([p.nombre,p.corto,p.cientifico,p.grupo].join(' ')).includes(q)).map(p=>btn('verPlanta:'+p.id,img(p)+'<b>'+p.nombre+'</b><small>'+eras[p.era].name+' · '+p.grupo.split(' · ')[0]+'</small>','catalogCard planta')).join('')||'<p class="nothing">Prueba con otro nombre o periodo.</p>'}
  fill();$('queryP').oninput=fill
 }
 function period(){
  const n=estado().era,e=eras[n],v=VALLES[n]
  show('home',e.name,`<article><div class="eyebrow">Hace ${e.bounds} millones de años</div><p>${e.intro}</p><h3>Lugares de este valle</h3>
  <p class="sub">Cada zona representa un sitio y un momento reales. Al cruzar de una a otra cambian los millones de años.</p>
  ${v.regiones.map(r=>btn('zona:'+r.id,I(MapPin,18)+'<div><strong>'+r.nombre+'</strong><small>'+r.pais+' · hace '+r.edad+' millones de años</small><small>'+v.manadas.filter(m=>m.region===r.id).map(m=>selected(m.id).name).join(', ')+' · '+floraDe(n).filter(p=>p.en.includes(r.id)).length+' plantas</small></div>'+I(ChevronRight,17),'speciesLine zona')).join('')}
  <div class="idea">${I(Lightbulb)}${e.question}</div></article>`,true)
 }
 // Siluetas de costado, todas con los mismos metros por pixel: lo que se ve grande era grande.
 const persona=()=>`<span class="figura gente" style="--w:.62;--h:1.7"><svg viewBox="0 0 62 170" aria-hidden="true"><circle cx="31" cy="13" r="12.5"/><path d="M31 29c-12 0-19 7-19 18v40c0 4 2 6 5 6s5-2 5-6V54h1v110c0 4 2 6 5 6s5-2 5-6v-62h-4 8v62c0 4 2 6 5 6s5-2 5-6V54h1v33c0 4 2 6 5 6s5-2 5-6V47c0-11-7-18-19-18z"/></svg></span>`
 const figura=a=>{const [w,h]=PERFILES[a.id]||[a.length,a.length*.4];return `<span class="figura" style="--w:${w};--h:${h}"><img src="perfiles/${a.id}.webp" alt="${a.name} de costado" loading="lazy" decoding="async"></span>`}
 const alto=a=>(PERFILES[a.id]||[0,a.length*.4])[1],ancho=a=>(PERFILES[a.id]||[a.length])[0]
 function compare(){
  const [x,y]=comparison.map(i=>list[i]),mayor=x.length>=y.length?x:y,menor=mayor===x?y:x,todosL=[...list].sort((a,b)=>a.length-b.length)
  const option=k=>`<label>${k?'Segundo dinosaurio':'Primer dinosaurio'}<select id="cmp${k}">${list.map(a=>'<option '+(a.index===comparison[k]?'selected':'')+' value="'+a.index+'">'+a.name+'</option>').join('')}</select></label>`
  const tabs=`<div class="chips tabs">${btn('vistaCmp:dos','Uno junto a otro','chip','',!desfile)}${btn('vistaCmp:todos','Todos en fila','chip','',desfile)}</div>`
  const pie=a=>`<b>${a.name}</b><small>${fmt(a.length)} m</small>`
  const dos=()=>`<div class="options">${option(0)+option(1)}</div>
  <div class="escala" style="--fila:${(ancho(x)+ancho(y)+.62+(ancho(x)+ancho(y))*.09+1).toFixed(2)};--col:${(Math.max(ancho(x),ancho(y))*1.05+1.4).toFixed(2)};--alto:${Math.max(alto(x),alto(y),1.8).toFixed(2)};--suma:${(alto(x)+alto(y)).toFixed(2)}">
   <div class="puesto">${figura(x)+pie(x)}</div><div class="puesto">${persona()}<b>Persona</b><small>1.7 m</small></div><div class="puesto">${figura(y)+pie(y)}</div></div>
  <div class="idea">${I(Ruler)}<span>${x.length===y.length?'Los dos medían casi lo mismo de largo.':mayor.name+' medía cerca de '+fmt(mayor.length/menor.length)+' veces lo que '+menor.name+'.'} ${x.age===y.age?'Vivieron en la misma época.':'Los separan unos '+Math.abs(x.age-y.age)+' millones de años.'}</span></div>`
  const todos=()=>`<div class="desfile" tabindex="0" role="group" aria-label="Todos los dinosaurios a la misma escala, del más chico al más grande"><div class="puesto">${persona()}<b>Persona</b><small>1.7 m</small></div>${todosL.map(a=>btn('visita:'+a.id,figura(a)+pie(a),'puesto','Ir a ver a '+a.name)).join('')}</div>`
  show('compare','Comparar tamaños',tabs+(desfile?todos():dos())+`<p class="sub">Todos están a la misma escala. El largo se mide sobre la columna, del hocico a la punta de la cola, y sale de la ficha del Museo de Historia Natural de Londres. Son estimaciones: casi nunca aparece un esqueleto completo.</p>`)
  if(!desfile)for(let k=0;k<2;k++)$('cmp'+k).onchange=e=>{comparison[k]=+e.target.value;compare();$('cmp'+k).focus()}
 }

 function classroom(){
  const d=dino(),tabs='<div class="chips">'+[['reto',Star,'Reto de 5 preguntas'],['observa',Eye,'Observación'],['busca',Compass,'Búsqueda en el valle']].map(([k,ic,t])=>btn('lesson:'+k,I(ic,16)+' '+t,'chip','',lesson===k)).join('')+'</div>'
  let c=''
  if(lesson==='busca')c=`<div class="finish">${I(Compass,44)}<h3>Encuéntrenlos por sus pistas</h3><p>El grupo lee la pista, explora el valle del ${eras[estado().era].name} desde arriba y decide qué animal o qué planta tocar. Son cinco pistas.</p>${btn('misionClase',I(Compass)+'Empezar la búsqueda','primary')}</div>`
  else if(lesson==='observa')c=`<div class="qgrid"><div>${img(d)}<small>${d.name} · ${eras[d.era].name}</small></div><div><div class="eyebrow">Pregunta al grupo</div><h3>${d.ask}</h3>
   <details><summary>Pista para la clase</summary><p>${d.text}</p></details><div class="chips">${btn('estudia:'+d.id,I(Box)+'Ver en 3D','primary')}${btn('another',I(Shuffle)+'Otro animal','chip')}</div></div></div>`
  else if(quiz>=ronda.length)c=`<div class="finish">${I(Star,44)}<h3>${score} de ${ronda.length} aciertos</h3><p>Elijan un dinosaurio o una planta y expliquen qué pista les ayudó a reconocerlo.</p>${btn('restart',I(RefreshCw)+'Jugar de nuevo','primary')}</div>`
  else{
   const [id,prompt,options,right,reason]=ronda[quiz],o=selected(id)||FLORA[id]
   c=`<div class="qgrid"><div>${img(o)}<small>${o.name||o.nombre}</small></div><div><div class="eyebrow">Pregunta ${quiz+1} de 5</div><h3>${prompt}</h3>
   ${options.map((t,j)=>btn('answer:'+j,'<b>'+('ABC'[j])+'</b>'+t+(answered&&j===right?I(Check):''),'answer'+(answered?(j===right?' yes':elegida===j?' no':''):''))).join('')}
   ${answered?'<p role="status"><strong>'+(elegida===right?'¡Acertaron!':'Veamos la pista.')+'</strong> '+reason+'</p>'+btn('advance',(quiz===4?'Ver resultado':'Siguiente')+I(ChevronRight),'primary'):''}</div></div>`
  }
  show('class','Modo clase',tabs+c);if(answered)document.querySelector('[data-go="advance"]')?.focus()
 }
 function guide(){
  show('how','Guía de campo',`<article>
  <h3>Cuatro valles, 186 millones de años</h3>
  <p>Cada etapa es un valle vivo que se mira desde arriba. Arrastra para moverte, acércate con la rueda o con dos dedos y toca lo que te llame la atención: un animal, un árbol o la mata más chica. Con el botón de los pasos bajas a caminar entre los árboles.</p>
  <p>El valle no es un lugar único. Está dividido en regiones, y cada una representa un sitio y un momento reales. Por eso cambia el número de millones de años cuando cruzas de una a otra, y por eso verás juntos solo a los animales que sí convivieron.</p>
  <p>Lo que encuentras se anota en tu cuaderno de campo. Con <b>Misión</b> buscas animales y plantas por sus pistas, y con <b>Recorrido</b> te llevamos con cada manada.</p>
  <p>Desde la ficha de un dinosaurio puedes <b>verlo de cerca</b> para darle de comer, pedirle un coletazo o soltar rocas, y abrirlo <b>en 3D</b> para girarlo y revisar cada parte.</p>
  <p>Con la rueda de flechas giras el mapa y levantas la mirada; en pantalla táctil, gira con dos dedos. De noche, el telescopio te lleva a ver el cielo.</p>
  <p>De vez en cuando dos animales se encuentran: un aviso te lleva a verlos. Beben, comen de los árboles, se llaman, juegan, miden fuerzas y se defienden.</p>
  <p>Teclado: flechas o W A S D para moverte, Q y E para girar, R y F para subir o bajar la mirada, + y − para acercarte, espacio para pausar y Escape para volver.</p>
  <h3>Para el salón</h3>
  <p><b>Modo clase</b> tiene preguntas para proyectar, una guía de observación y una búsqueda para todo el grupo. En <b>Comparar</b> mides dos dinosaurios de épocas diferentes.</p>
  <h3>Qué sabemos y qué imaginamos</h3>
  <p>De casi todas las plantas quedan partes sueltas: una hoja, un tronco, un cono. La ficha de cada una separa lo que se encontró de lo que se dedujo. Donde nadie ha calculado la altura, lo decimos.</p>
  <p>Las longitudes y edades de los animales son estimaciones redondeadas. Los colores, las voces, la marcha y el comportamiento son interpretaciones. Los encuentros entre animales también: parten de pistas reales, como mordidas que sanaron, pero nadie los vio. El cielo es una recreación, porque las estrellas de entonces estaban en otro lugar.</p>
  <h3>Para seguir investigando</h3>
  <div class="refs">${ext('Fichas · Natural History Museum','https://www.nhm.ac.uk/discover/dino-directory.html')}${ext('Los tres periodos · NHM','https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html')}${ext('Escala geológica · ICS','https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf')}${ext('Base de datos de fósiles · PBDB','https://paleobiodb.org/')}${ext('Formación Morrison · NPS','https://www.nps.gov/dino/learn/nature/morrison-formation.htm')}</div>
  <h3>De dónde salen los encuentros y la noche</h3>
  <div class="refs">${ext('La púa de Stegosaurus y la herida de Allosaurus · Smithsonian','https://www.smithsonianmag.com/science-nature/watch-out-for-that-thagomizer-98891562/')}${ext('Un cuerno de Triceratops mordido que sanó · Museo de Florida','https://www.floridamuseum.ufl.edu/fossilproject/blog/featured-fossil-triceratops-vs-tyrannosaurus')}${ext('Heridas en golas de Triceratops · National Geographic','https://www.nationalgeographic.com/science/article/old-wounds-show-that-triceratops-used-its-horns-for-combat')}${ext('Golpes en cráneos con domo · PLOS ONE','https://pmc.ncbi.nlm.nih.gov/articles/PMC3712952')}${ext('Una luciérnaga en ámbar de hace 99 millones de años · PubMed','https://pubmed.ncbi.nlm.nih.gov/39255838/')}</div>
  <p>Modelos, plantas y paisajes creados para Museo de Mundos. Cada ficha enlaza su fuente. ${ext('Créditos de software','https://github.com/MartinCerda17/mesozoico/blob/main/LICENCIAS.txt')}</p>
  </article>`,true)
 }
 function act(op,key){
  switch(op){
  case 'period':case 'lugar':period();return true
  case 'catalog':filter=-1;catalog();return true
  case 'filter':filter=+key;catalog();return true
  case 'plantas':filtroP=-1;plantas();return true
  case 'filtroP':filtroP=+key;plantas();return true
  case 'match':case 'compare':{const i=dino().index;comparison=[i,comparison[1]===i?(i===9?3:9):comparison[1]];compare();return true}
  case 'vistaCmp':desfile=key==='todos';compare();document.querySelector('.tabs [aria-pressed="true"]')?.focus({preventScroll:true});return true
  case 'class':classroom();return true
  case 'lesson':lesson=key;classroom();return true
  case 'another':estado().d=list[(dino().index+1+Math.floor(Math.random()*(list.length-1)))%list.length];classroom();return true
  case 'answer':if(!answered){answered=true;elegida=+key;if(+key===ronda[quiz][3])score++;classroom()}return true
  case 'advance':quiz++;answered=false;classroom();return true
  case 'restart':rondaNueva();classroom();return true
  case 'dismiss':dismiss();return true
  case 'how':guide();return true
  }
  return false
 }
 // El foco no se sale de la ventana abierta.
 function tab(e){const n=[...$('overlay').querySelectorAll('a,button,input,summary,select')];if(e.shiftKey&&document.activeElement===n[0]){e.preventDefault();n.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===n.at(-1)){e.preventDefault();n[0].focus()}}
 return {act,dismiss,catalog,plantas,compare:()=>act('compare'),classroom,tab,get abierto(){return modal}}
}
