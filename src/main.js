import {eras,list,groups,selected} from './atlas.js'
import pics from './animales.json'
import {habitat} from './escena.js'
import {atmosphere} from './sonido.js'
import { Trees, LibraryBig, Ruler, GraduationCap, Sun, Volume2, VolumeX, Maximize, Minimize, MoonStar, CloudRain, Thermometer, X, ChevronRight, ChevronLeft, ChevronDown, ChevronUp, Play, Pause, AudioLines, Rotate3D, ZoomIn, ZoomOut, LocateFixed, Box, Leaf, Beef, ArrowUpRight, ArrowLeft, Bookmark, Check, Wind, Clock3, MapPin, Search, Lightbulb, Info, Earth, RefreshCw, Eye, Expand, Star, Sparkles, SunMoon, Footprints, BookOpen, Camera, Share2, Shuffle, CloudSun, MousePointerClick, Move3D, CircleHelp, Mouse, Fish, Mountain, Globe, CirclePlay, CirclePause } from 'lucide'
const $=id=>document.getElementById(id), canvas=$('jungle')
const footprint='<svg width="40" height="42" viewBox="0 0 46 46" fill="currentColor" aria-hidden="true"><g transform="rotate(18,23,23)"><path d="M17 36C16 32 13 27 10 23Q5 19 4 10Q10 11 16 18Q21 26 20 15C19 10 20 4 24 0C28 5 29 10 27 17Q26 25 31 18Q37 10 43 10Q42 18 36 24C32 28 31 30 30 35Q32 44 23 44Q14 44 17 36"/></g></svg>'
function I(ic,size=18){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ic.map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'}
const esc=t=>String(t).replace(/[<>"'&]/g,x=>'&#'+x.charCodeAt(0)+';')
const btn=(id,v,cls='',label='',active=null)=>`<button type="button" data-go="${id}" class="${cls}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''} ${active==null?'':'aria-pressed="'+active+'"'}>${v}</button>`
const icon=(n,ic,label,active=null)=>btn(n,I(ic,19),'circle',label,active)
const ext=(name,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ${I(ArrowUpRight,14)}</a>`
const img=d=>`<img src="${pics[d.id]}" alt="">`
const museum='https://martincerda17.github.io/',local=location.protocol==='file:'
const mapa=id=>(local?'../../'+(location.pathname.includes('Mesozoico-v2')?'Meridiano-v2':'Meridiano-publico')+'/docs/index.html':museum+'meridiano/')+'#dinos'+(id?'/'+id:'')
const colaSvg='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19c7 1 11-2 11-7 0-3 1.500-4.500 3.500-4.500"/><circle cx="19.300" cy="6.200" r="2.200"/><path d="M4 10a13 13 0 0 1 6-6M7.500 13a8 8 0 0 1 3.500-4.500"/></svg>'
const audio=atmosphere()
const env={temp:26,night:false,rain:false,auto:true}
let g,d=selected(location.hash.slice(1).split('/')[0])||selected('stegosaurus'),sound=false,modal='',part=0,rate=1,saved=[],nightOffset=0,timer=0,story=false,tour=0,filter=-1,quiz=0,score=0,currentQuestion,answered=false,lesson='reto',comparison=[d.index,9],lastFocus,marker,first=true
if(comparison[0]===9)comparison[1]=3
try{saved=JSON.parse(localStorage.getItem('meso-coleccion')||'[]').filter(selected)}catch{}
const has=d=>saved.includes(d.id)
const header=()=>{
 $('header').innerHTML=`<a class="brand" href="${location.protocol==='file:'?'../../MuseoDeMundos/docs/index.html':museum}" title="Visitar el Museo de Mundos">${footprint}<div><b>Mesozoico</b><small>Museo de Mundos</small></div></a>
 <nav>${[['home',Trees,'Hábitat'],['catalog',LibraryBig,'Dinosaurios'],['compare',Ruler,'Comparar'],['class',GraduationCap,'Modo clase']].map(([id,ic,title])=>btn(id,I(ic,18)+'<span>'+title+'</span>',(id===(modal||'home')?'active':''),title)).join('')}</nav>
 <div class="top-actions">${icon('how',Info,'Guía y fuentes')}${icon('sound',sound?Volume2:VolumeX,sound?'Silenciar':'Activar sonidos del bosque',sound)}${icon('fullscreen',document.fullscreenElement?Minimize:Maximize,'Pantalla completa')}</div>`
}
function note(txt,ms=2700){
 $('message').hidden=false;$('message').textContent=txt
 clearTimeout(timer);timer=setTimeout(()=>$('message').hidden=true,ms)
}
function heading(){
 const era=eras[d.era]
 document.documentElement.style.setProperty('--era',era.color)
 $('heading').innerHTML=`<div class="eyebrow"><i></i>Hace ${d.age} millones de años</div>${btn('period',era.name+I(ChevronDown,23),'eraName','Conoce el '+era.name)}<a class="site" href="${mapa(d.id)}" title="Ver en el mapamundi dónde se hallaron sus fósiles">${I(Globe,15)}Fósiles en ${d.place}${I(ArrowUpRight,14)}</a>`
}
function atmosphereUI(){
 document.body.classList.toggle('night',env.night);document.body.classList.toggle('rain',env.rain)
 $('weather').innerHTML=`<div class="glass climate">${icon('day',Sun,'Día',!env.night)}${icon('night',MoonStar,'Noche',env.night)}<i></i>${icon('rain',CloudRain,'Activar o detener lluvia',env.rain)}<i></i>${btn('climate',I(Thermometer,17)+'<span id="temp">'+env.temp+'°C</span>'+I(ChevronDown,14),'temp','Temperatura y clima')}</div>`
}
function transport(){
 $('motion').innerHTML=`<div class="glass pads">${icon('pause',g.paused?Play:Pause,g.paused?'Reanudar':'Pausar')}${btn('rate',rate+'×','circle','Velocidad de marcha')}<i></i>${icon('out',ZoomOut,'Alejar')}${icon('in',ZoomIn,'Acercar')}${icon('hide',Expand,'Ocultar interfaz')}</div>`
}
function juegos(){
 const b=(id,ic,t,l)=>btn(id,'<i>'+ic+'</i><span>'+t+'</span>','jugar',l)
 $('juega').innerHTML=b('call',I(AudioLines,22),'Rugir','Hacer que '+d.name+' llame (tecla R)')+b('comida',I(d.id==='spinosaurus'?Fish:d.meat?Beef:Leaf,22),'Alimentar','Darle de comer a '+d.name+' (tecla C)')+b('cola',colaSvg,'Coletazo','Dar un coletazo (tecla V)')+b('rocas',I(Mountain,22),'Rocas','Soltar rocas (tecla X)')
}
const facts=a=>`<div class="facts"><span>${I(a.meat?Beef:Leaf,16)}${a.diet}</span><span>${I(Ruler,16)}≈ ${a.length} m</span><span>${I(Footprints,16)}${a.legs} patas</span></div>`
function selection(){
 const e=eras[d.era],set=groups[d.era]
 juegos()
 $('identity').innerHTML=`<div><h1>${d.name}</h1>${facts(d)}</div>${btn('open',I(Box,18)+'Explorar en 3D'+I(ChevronRight,16),'primary')}`
 $('dock').innerHTML=`<section class="geo"><div class="dockNote">Línea del tiempo ${btn('tour',I(story?CirclePause:CirclePlay,16)+(story?' Detener':' Recorrido'),'textBtn',story?'Detener recorrido':'Recorrer los 15 dinosaurios')}</div><div class="geoScale">${eras.map((e,i)=>btn('era:'+i,'<b>'+e.name+'</b><small>'+e.bounds+' Ma</small>','periodBtn',e.name,i===d.era)).join('')}</div></section><i></i>
 <section class="select"><div class="dockNote">Dinosaurios del ${e.name} ${btn('catalog','Ver los 15 '+I(ChevronRight,14),'textBtn')}</div>
 <div class="row">${icon('prev',ChevronLeft,'Anterior')}<div id="strip">${set.map(a=>btn('choose:'+a.id,img(a)+'<small>'+a.name.split(' ')[0]+'</small>','mini',a.name,d===a)).join('')}</div>${icon('next',ChevronRight,'Siguiente')}</div></section>`
 const sel=document.querySelector('.mini[aria-pressed="true"]'),box=$('strip')
 if(sel)box.scrollLeft=sel.offsetLeft-box.clientWidth*.5+sel.offsetWidth*.5
 $('tag').innerHTML=btn('open',I(MousePointerClick,15)+'Examinar','dotTag')
}
function url(){
 try{history.replaceState(null,'','#'+d.id+(g.lab?'/3d':''))}catch{}
}
function select(next,manual=true){
 if(!next)return
 if(manual)story=false
 let newEra=next.era!==d.era
 d=next
 if(newEra&&env.auto){env.temp=[31,26,28][d.era]-(env.night?7:0);env.rain=false;nightOffset=0}
 const este=d,espera=setTimeout(()=>document.body.classList.add('cargando'),320)
 g.choose(d).then(()=>{clearTimeout(espera);if(este===d)document.body.classList.remove('cargando')})
 first=false
 heading();selection();atmosphereUI();transport();url()
 if(g.lab){part=0;g.reset();labUI()}
}
function step(dir){
 const set=groups[d.era]
 select(set[(set.indexOf(d)+dir+set.length)%set.length])
}
function closePop(){ $('pop').hidden=true }
function climate(){
 if(!$('pop').hidden){closePop();return}
 $('pop').innerHTML=`<div class="between"><h3>Clima del valle</h3>${icon('closePop',X,'Cerrar clima')}</div><div class="between"><label for="thermo">Temperatura</label><b id="degrees">${env.temp} °C</b></div>
 <input id="thermo" type="range" min="5" max="40" value="${env.temp}"><div class="between caps"><span>5 °C</span><span>40 °C</span></div>
 ${btn('auto',I(CloudSun,18)+'Clima cambiante <em></em>','switch','Alternar cambios de clima',env.auto)}
 <p id="weatherFact">${temperatureFact()}</p><small>Simulación para explorar el paisaje. Las temperaturas antiguas exactas se desconocen.</small>`
 $('pop').hidden=false
 $('thermo').oninput=e=>{
  env.temp=+e.target.value;env.auto=false
  $('degrees').textContent=env.temp+' °C';$('temp').textContent=env.temp+'°C';$('weatherFact').textContent=temperatureFact()
  $('pop').querySelector('.switch').setAttribute('aria-pressed','false')
 }
}
function temperatureFact(){return env.temp<16?'El aire fresco favorece la neblina cuando hay suficiente humedad.':env.temp>30?'Con el calor aumenta la evaporación del agua del río.':'Observa los cambios de luz entre las hojas. El tiempo de hoy y el clima de una región se miden a escalas diferentes.'}
const labLink=a=>btn('study:'+a.id,img(a)+'<b>'+a.name+'</b><small>'+eras[a.era].name+' · '+a.length+' m</small>'+(has(a)?'<i>'+I(Bookmark,15)+'</i>':''),'catalogCard')
function show(id,title,html,small=false){
 if(!modal)lastFocus=document.activeElement
 story=false;closePop();$('message').hidden=true;if(!g.lab)selection()
 modal=id;header()
 $('overlay').hidden=false
 $('overlay').innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}" class="sheet ${small?'narrow':''}"><div class="sheetTitle"><h2>${title}</h2>${icon('dismiss',X,'Cerrar')}</div><div class="scroll">${html}</div></section>`
 $('overlay').querySelector('.circle').focus({preventScroll:true})
}
function dismiss(){
 modal='';$('overlay').hidden=true;$('overlay').innerHTML='';header();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
}
function catalog(){
 show('catalog','Dinosaurios',`<div class="catalogTools"><div class="chips">${['Todos',...eras.map(e=>e.name),'Guardados'].map((t,i)=>btn('filter:'+(i-1),t,'chip','',filter===i-1)).join('')}</div><label>${I(Search,17)}<input type="search" placeholder="Buscar dinosaurio" aria-label="Buscar dinosaurio" id="query"></label></div><div id="gallery"></div>`)
 const fill=()=>{
  const q=$('query').value.trim().toLowerCase()
  $('gallery').innerHTML=list.filter(a=>(filter===-1||filter===a.era||(filter===3&&has(a)))&&[a.name,a.id,a.diet,a.place].join(' ').toLowerCase().includes(q)).map(labLink).join('')||'<p class="nothing">'+(filter===3?'Usa el marcador en la vista 3D para guardar tus favoritos.':'Prueba con otro nombre o periodo.')+'</p>'
 }
 fill();$('query').oninput=fill
}
function period(stage){
 const e=eras[d.era]
 show('home',e.name,`<article><div class="eyebrow">Hace ${e.bounds} millones de años</div><p>${e.intro}</p><h3>Elige una etapa</h3>
 <div class="chips stages">${['Todas',...new Set([...groups[d.era]].sort((a,b)=>b.age-a.age).map(a=>a.time))].map((s,i)=>btn('stage:'+(i?s:''),s[0].toUpperCase()+s.slice(1),'chip','',i?stage===s:!stage)).join('')}</div>
 ${[...groups[d.era]].sort((a,b)=>b.age-a.age).filter(a=>!stage||a.time===stage).map(a=>btn('visit:'+a.id,img(a)+'<div><strong>'+a.name+'</strong><small>'+e.name+' '+a.time+' · '+a.age+' Ma</small></div>'+I(ChevronRight,17),'speciesLine')).join('')}
 <div class="idea">${I(Lightbulb)}${e.question}</div><p class="sub">Ma significa millones de años antes del presente. Cada paisaje representa un momento del periodo. Los animales del catálogo pudieron vivir en lugares o tiempos diferentes.</p></article>`,true)
}
function inspect(value){
 if(value){dehover();story=false;closePop();if(modal)dismiss();part=0}
 document.body.classList.toggle('examining',value)
 $('studio').hidden=!value;$('explore').hidden=value
 g.inspect(value)
 if(value){g.reset();labUI()}
 else{marker=null;$('studio').innerHTML='';heading();selection();transport();atmosphereUI()}
 url()
}
function labUI(){
 $('studio').innerHTML=`<div class="labTop">${btn('back',I(ArrowLeft,16)+'Volver al hábitat','glass back')}<div>${icon('share',Share2,'Copiar enlace')}${icon('save',Bookmark,has(d)?'Quitar de guardados':'Guardar dinosaurio',has(d))}</div></div>
 <div id="hot"></div>
 <div class="labBottom"><div class="tip">${I(Move3D,16)} Arrastra para girar · Acércate con la rueda o pellizcando · Cada cuadro mide 1 m y la silueta, 1.30 m</div><div class="glass pads">${icon('spin',Rotate3D,'Giro automático')}${icon('pause',g.paused?Play:Pause,g.paused?'Reanudar':'Pausar')}${icon('call',AudioLines,'Llamada ilustrativa')}${icon('out',ZoomOut,'Alejar')}${icon('in',ZoomIn,'Acercar')}${icon('reset',LocateFixed,'Centrar modelo')}</div></div>
 <aside id="file"><div class="between"><div class="eyebrow">${eras[d.era].name} ${d.time}</div><div>${icon('prev',ChevronLeft,'Anterior')}${icon('next',ChevronRight,'Siguiente')}</div></div>
 <h2>${d.name}</h2>${facts(d)}<div class="metas"><div>${I(Clock3,17)}<span>Hace unos<b>${d.age} millones de años</b></span></div><div>${I(MapPin,17)}<span>Hallazgos en<b>${d.place}</b></span></div></div>
 <h3>${d.headline}</h3><p>${d.text}</p><div class="chips">${d.parts.map(([k],i)=>btn('part:'+i,(i+1)+' · '+k,'chip','',i===part)).join('')}</div>
 <p class="explainer">${d.parts[part][1]}</p>
 <div class="idea">${I(Lightbulb)}${d.ask}</div>
 <div class="fileEnd">${btn('match',I(Ruler,17)+'Comparar tamaño','textBtn')}<a href="${mapa(d.id)}">${I(Globe,16)}Ver en el mapamundi</a>${ext('Fuente',d.link)}</div>
 <small class="disclaimer">Modelo artístico. La edad representa un momento aproximado y la longitud es orientativa. Las proporciones, la piel y las llamadas son interpretaciones.</small></aside>`
 marker=$('hot')
 marker.innerHTML=btn('part:'+(1-part),'<i>'+(part+1)+'</i>'+d.parts[part][0],'hotLabel','Cambiar detalle anatómico')
}
function compare(){
 const [x,y]=comparison.map(i=>list[i]),longest=maxLength(x,y),units=Math.ceil(longest/5)*5
 const lines=Array.from({length:6},(_,i)=>'<span>'+fmt(i*units/5)+' m</span>').join('')
 const option=(k)=>`<label>${k?'Segundo dinosaurio':'Primer dinosaurio'}<select id="cmp${k}">${list.map(a=>'<option '+(a.index===comparison[k]?'selected':'')+' value="'+a.index+'">'+a.name+'</option>').join('')}</select></label>`
 const bars=[x,y].map(a=>`<div class="cmpBar">${img(a)}<div><div class="between"><b>${a.name}</b><strong>${a.length} m</strong></div><i style="width:${a.length/units*100}%"></i></div></div>`).join('')
 show('compare','Comparar longitudes',`<div class="options">${option(0)+option(1)}</div>
 <div class="measure">${bars}<div class="cmpBar"><div class="human">${I(Footprints,26)}</div><div><div class="between"><b>Persona de referencia</b><strong>1.5 m</strong></div><i style="width:${150/units}%"></i></div></div><div class="ruler">${lines}</div></div>
 <div class="idea">${I(Ruler)}<span>${x.length===y.length?'Los dos tienen una longitud estimada similar.':(longest===x.length?x.name:y.name)+' medía cerca de '+fmt(longest/Math.min(x.length,y.length))+' veces la longitud de '+(longest===x.length?y.name:x.name)+'.'} ${x.age===y.age?'Sus escenas representan la misma época.':'Las escenas están separadas por unos '+Math.abs(x.age-y.age)+' millones de años.'}</span></div>
 <p class="sub">Las barras están a escala. Las miniaturas sirven para identificar a cada animal. Comparamos la longitud del hocico a la cola con la estatura de una persona.</p>`)
 for(let k=0;k<2;k++)$('cmp'+k).onchange=e=>{comparison[k]=+e.target.value;compare();$('cmp'+k).focus()}
}
function maxLength(a,b){return Math.max(a.length,b.length,1.5)}
function fmt(n){return n.toLocaleString('es-MX',{maximumFractionDigits:1})}


const questions=[
 [3,'¿Qué ves a lo largo del lomo del Stegosaurus?',['Cuernos','Placas','Una sola vela'],1,'Las placas de hueso estaban en la piel. Aún se estudia para qué servían.'],
 [4,'¿Qué animal llegaría más fácilmente a las ramas altas?',['Brachiosaurus','Ankylosaurus','Triceratops'],0,'El cuello largo y las patas delanteras altas del Brachiosaurus elevaban su cabeza entre los árboles.'],
 [9,'¿En qué periodo vivió el T. rex?',['Triásico','Jurásico','Cretácico'],2,'Vivió a finales del Cretácico, millones de años después de Stegosaurus.'],
 [11,'¿Qué parte del Ankylosaurus terminaba en una maza?',['La cola','La cabeza','La pata'],0,'Los huesos del extremo de la cola formaban una estructura pesada que pudo usar para defenderse.'],
 [6,'Si Diplodocus medía unos 26 metros, ¿cuántas reglas de un metro se necesitarían para medirlo de punta a punta?',['13','26','52'],1,'Cada regla mide un metro. Si las colocas sin dejar huecos ni encimarlas, las 26 juntas miden 26 metros.']
]
function classroom(){
 const tabs='<div class="chips">'+btn('lesson:reto',I(Star,16)+' Reto de 5 preguntas','chip','',lesson==='reto')+btn('lesson:observa',I(Eye,16)+' Observación','chip','',lesson==='observa')+'</div>'
 let content=''
 if(lesson==='observa'){
  content=`<div class="qgrid"><div>${img(d)}<small>${d.name} · ${eras[d.era].name}</small></div><div><div class="eyebrow">Pregunta al grupo</div><h3>${d.ask}</h3>
  <details><summary>Pista para la clase</summary><p>${d.text}</p></details><div class="chips">${btn('study:'+d.id,I(Box)+'Ver en 3D','primary')}${btn('another',I(Shuffle)+'Otro animal','chip')}</div></div></div>`
 }else if(quiz>=questions.length){
  content=`<div class="finish">${I(Star,44)}<h3>${score} de ${questions.length} aciertos</h3><p>Elijan un dinosaurio y expliquen qué pista del cuerpo les ayudó a reconocerlo.</p>${btn('restart',I(RefreshCw)+'Jugar de nuevo','primary')}</div>`
 }else{
  const [i,prompt,options,right,reason]=questions[quiz]
  content=`<div class="qgrid"><div>${img(list[i])}<small>${list[i].name}</small></div><div><div class="eyebrow">Pregunta ${quiz+1} de 5</div><h3>${prompt}</h3>
  ${options.map((opt,j)=>btn('answer:'+j,'<b>'+('ABC'[j])+'</b>'+opt+(answered&&j===right?I(Check):''),'answer'+(answered?(j===right?' yes':currentQuestion===j?' no':''):''))).join('')}
  ${answered?'<p role="status"><strong>'+(currentQuestion===right?'¡Acertaron!':'Veamos la pista.')+'</strong> '+reason+'</p>'+btn('advance',(quiz===4?'Ver resultado':'Siguiente')+I(ChevronRight),'primary'):''}</div></div>`
 }
 show('class','Modo clase',tabs+content)
 if(answered){const f=document.querySelector('[data-go="advance"]');f?.focus()}
}
function guide(){
 show('how','Guía de campo',`<article>
 <h3>Un paseo por 186 millones de años</h3>
 <p>Toca al dinosaurio y verás cómo reacciona. Con los botones de la derecha puedes hacerlo rugir, darle de comer, pedirle un coletazo o soltar rocas. Si tocas el suelo o el río, lanzas una piedra. Arrastra para mirar alrededor y usa la rueda o dos dedos para acercarte.</p>
 <p>Toca al animal del fondo o elige una miniatura para conocer a otro. Pulsa el nombre del periodo para viajar a sus distintas etapas. Con <b>Recorrido</b> conocerás los 15 animales del más antiguo al más reciente.</p>
 <p>Selecciona <b>Explorar en 3D</b> para girar el modelo. Pulsa el nombre de una parte para verla de cerca. Cada cuadro del piso mide un metro y la silueta de la niña, 1.30 m. El botón de centrar vuelve a mostrar el cuerpo completo. La barra espaciadora pausa la marcha, las flechas cambian el animal y Escape vuelve atrás.</p>
 <h3>Para el salón</h3>
 <p>Abre <b>Modo clase</b> para proyectar un reto o conversar sobre el animal que elegiste. En <b>Comparar</b> puedes medir dos dinosaurios de épocas diferentes.</p>
 <h3>Qué sabemos y qué imaginamos</h3>
 <p>Las longitudes y edades son estimaciones redondeadas. Ma equivale a millones de años. Los colores de la piel, las voces, la marcha, el comportamiento y el clima de cada escena son interpretaciones artísticas. Los paisajes reúnen elementos representativos de un periodo.</p>
 <p>El termómetro ajusta la luz y la neblina. Con el clima cambiante verás pasar lluvias. Tus favoritos se guardan en este dispositivo cuando el navegador lo permite.</p>
 <h3>Para seguir investigando</h3>
 <div class="refs">${ext('Fichas · Natural History Museum','https://www.nhm.ac.uk/discover/dino-directory.html')}${ext('Los tres periodos · NHM','https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html')}${ext('Escala geológica · ICS','https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf')}${ext('Formación Morrison · NPS','https://www.nps.gov/dino/learn/nature/morrisonformationutah.htm')}${ext('El Cretácico · AMNH','https://www.amnh.org/explore/ology/ology-cards/030-cretaceous-period')}</div>
 <p>Modelos y paisajes creados para Museo de Mundos. Cada ficha enlaza su fuente. ${ext('Créditos de software','https://github.com/MartinCerda17/mesozoico/blob/main/LICENCIAS.txt')}</p>
 </article>`,true)
}
const ordered=[...list].sort((a,b)=>b.age-a.age)
function refreshPlay(){
 if(!g.lab)transport()
 else{
  const b=document.querySelector('#studio [data-go="pause"]')
  b.outerHTML=icon('pause',g.paused?Play:Pause,g.paused?'Reanudar':'Pausar')
 }
}
function toggleSound(){
 try{sound=audio.toggle();header()}catch{note('Tu navegador no pudo activar el audio.')}
}
function toggleClean(){
 const on=document.body.classList.toggle('clean')
 $('return').hidden=!on
 $('tag').hidden=on
}
function act(cmd){
 const [op,key]=cmd.split(':')
 switch(op){
 case 'home':if(g.lab)inspect(false);break
 case 'back':inspect(false);break
 case 'period':period();break
 case 'stage':period(key);break
 case 'catalog':filter=-1;catalog();break
 case 'filter':filter=+key;catalog();break
 case 'match':
 case 'compare':comparison=[d.index,comparison[1]===d.index?(d.index===9?3:9):comparison[1]];compare();break
 case 'class':classroom();break
 case 'lesson':lesson=key;classroom();break
 case 'another':select(list[(d.index+1+Math.floor(Math.random()*14))%15]);classroom();break
 case 'answer':if(!answered){answered=true;currentQuestion=+key;if(+key===questions[quiz][3])score++;classroom()}break
 case 'advance':quiz++;answered=false;classroom();break
 case 'restart':quiz=score=0;answered=false;classroom();break
 case 'dismiss':dismiss();break
 case 'how':guide();break
 case 'sound':toggleSound();break
 case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>note('Pantalla completa no disponible'));break
 case 'night':
 case 'day':if((op==='night')!==env.night){
  env.night=op==='night';env.temp=Math.min(40,Math.max(5,env.temp+(env.night?-7:7)));atmosphereUI()
 }break
 case 'rain':env.rain=!env.rain;nightOffset=env.rain?36:0;atmosphereUI();break
 case 'climate':climate();break
 case 'auto':env.auto=!env.auto;nightOffset=env.rain?36:0;closePop();climate();break
 case 'closePop':closePop();break
 case 'call':if(!sound)toggleSound();g.gesture();refreshPlay();break
 case 'comida':{const q=g.alimenta();if(q)note(q==='pez'?'Un pez saltó del río':q==='carne'?'Hora de comer':'Hojas frescas');refreshPlay();break}
 case 'rocas':g.rocas();refreshPlay();break
 case 'cola':g.azota();refreshPlay();break
 case 'pause':g.pause(!g.paused);refreshPlay();break
 case 'rate':rate=rate===1?1.5:rate===1.5?.5:1;g.rate(rate);transport();break
 case 'in':g.zoom(1.22);break
 case 'out':g.zoom(1/1.22);break
 case 'hide':toggleClean();break
 case 'tour':story=!story;tour=0;if(story){g.pause(false);select(ordered[0],false)}else selection();break
 case 'era':select(groups[+key][0]);break
 case 'choose':select(selected(key));break
 case 'prev':step(-1);break
 case 'next':step(1);break
 case 'open':inspect(true);break
 case 'study':
 case 'visit':dismiss();select(selected(key));inspect(op==='study');break
 case 'spin':document.querySelector('[data-go="spin"]').setAttribute('aria-pressed',String(g.turn()));break
 case 'part':{
  const scroll=$('file').scrollTop;part=+key;g.detail(d.parts[part][0]);document.querySelector('[data-go=spin]').setAttribute('aria-pressed','false')
  for(const b of $('file').querySelectorAll('[data-go^="part"]'))b.setAttribute('aria-pressed',String(+b.dataset.go.split(':')[1]===part))
  $('file').querySelector('.explainer').textContent=d.parts[part][1]
  marker.innerHTML=btn('part:'+(1-part),'<i>'+(part+1)+'</i>'+d.parts[part][0],'hotLabel','Cambiar detalle anatómico')
  $('file').scrollTop=scroll;break
 }
 case 'reset':g.reset();document.querySelector('[data-go="spin"]').setAttribute('aria-pressed','false');break
 case 'save':{
  saved=has(d)?saved.filter(k=>k!==d.id):[...saved,d.id]
  const b=document.querySelector('[data-go="save"]')
  b.outerHTML=icon('save',Bookmark,has(d)?'Quitar de guardados':'Guardar dinosaurio',has(d))
  try{localStorage.setItem('meso-coleccion',JSON.stringify(saved));note(has(d)?'Guardado en Dinosaurios':'Quitado de guardados')}catch{note('Solo se conservará durante esta visita')}
  break
 }
 case 'share':{
  const link=museum+'mesozoico/#'+d.id+'/3d'
  navigator.clipboard?.writeText(link).then(()=>note('Enlace copiado')).catch(()=>note(link))??note(link)
  break
 }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]')
 if(!$('pop').hidden&&!e.target.closest('#pop')&&b?.dataset.go!=='climate')closePop()
 if(b)act(b.dataset.go)
 else if(e.target===$('overlay'))dismiss()
})
document.addEventListener('fullscreenchange',header)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(modal)dismiss()
  else if(!$('pop').hidden)closePop()
  else if(document.body.classList.contains('clean'))toggleClean()
  else if(g.lab)inspect(false)
  return
 }
 if(modal&&e.key==='Tab'){
  const nodes=[...$('overlay').querySelectorAll('a,button,input,summary,select')]
  if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}
  else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}
 }
 if(modal||/INPUT|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='ArrowLeft')step(-1)
 if(e.key==='ArrowRight')step(1)
 const tecla={r:'call',c:'comida',v:'cola',x:'rocas'}[e.key.toLowerCase()];if(tecla&&(!g.lab||tecla==='call'))act(tecla)
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();act('pause')}
})
let hoverT=0
function dehover(){canvas.style.cursor='';$('tag').style.display='none'}
canvas.addEventListener('pointermove',e=>{
 if(g.lab||e.pointerType!=='mouse'||performance.now()-hoverT<100)return
 hoverT=performance.now()
 const id=g.hit(e.clientX,e.clientY)
 if(!id)return dehover()
 canvas.style.cursor='pointer';$('tag').style.cssText='display:block;left:'+Math.min(e.clientX+16,innerWidth-165)+'px;top:'+(e.clientY-40)+'px'
 $('tag').innerHTML='<span class="dotTag">'+I(MousePointerClick,15)+(id===d.id?'Acaríciame':'Conoce a '+selected(id).name)+'</span>'
})
canvas.addEventListener('pointerleave',dehover)
let bajo=[0,0]
canvas.addEventListener('pointerdown',e=>{bajo=[e.clientX,e.clientY]})
canvas.addEventListener('click',e=>{
 if(modal||!$('pop').hidden||Math.hypot(e.clientX-bajo[0],e.clientY-bajo[1])>8)return
 const que=g.toca(e.clientX,e.clientY),vecino=que&&selected(que)
 if(vecino){dehover();select(vecino)}
})
let last=0,soundTick=0
function loop(ms){
 requestAnimationFrame(loop)
 const dt=Math.min((ms-last)/1000,.185);last=ms
 if(modal||document.hidden)return
 if(!g.paused&&!g.lab){
  if(story&&(tour+=dt)>10){
   const next=ordered[ordered.indexOf(d)+1];tour=0
   if(next)select(next,false);else {story=false;selection();note('Recorrido completo · 15 dinosaurios')}
  }
  if(env.auto){
   const before=nightOffset;nightOffset=(nightOffset+dt)%49
   if(nightOffset<before||before<36&&nightOffset>=36){
    env.rain=nightOffset>=36;env.temp=Math.min(40,Math.max(5,env.temp+(env.rain?-3:3)))
    atmosphereUI()
   }
  }
 }
 g.animate(dt,env)
 if(g.lab&&marker){
  const [x,y]=g.focus(d.parts[part][0])
  marker.style.transform='translate('+x+'px,'+y+'px)'
  marker.style.setProperty('--label-offset',Math.min(-15,canvas.clientWidth-x-marker.offsetWidth-3)+'px');marker.hidden=x<0||x>canvas.clientWidth||y<0||y>canvas.clientHeight
 }
 if(sound){
  const [,t]=g.motion
  if((soundTick+=dt)>.22){soundTick=0;audio.update(!g.lab&&env.rain,env.night,t)}
 }
}
function boot(){
 const hash=location.hash
 try{g=habitat(canvas)}catch(e){
  console.error(e)
  $('loader').innerHTML='<h2>Mesozoico</h2><p>Para recorrer el valle, abre esta página en un navegador con WebGL 2 y aceleración gráfica.</p>'+ext('Volver al museo',museum)
  return
 }
 $('app').insertAdjacentHTML('beforeend','<button id="return" hidden class="glass back" data-go="hide">'+I(ArrowLeft,16)+'Ver controles</button>')
 g.oye((que,f)=>{if(que==='rugido')audio.call(d);else if(que==='fallo')$('loader').innerHTML='<h2>Mesozoico</h2><p>No se pudieron cargar los dinosaurios. Revisa tu conexión y vuelve a abrir la página.</p>'+ext('Volver al museo',museum);else audio.evento(que,f)})
 header();select(d)
 if(hash.endsWith('/3d'))inspect(true)
 g.listo.then(()=>{g.animate(.016,env);if(!g.motion[1])return;$('loader').classList.add('sale');setTimeout(()=>$('loader').hidden=true,520);if(!hash)setTimeout(()=>note('Toca al dinosaurio, dale de comer o arrastra para mirar alrededor',5200),900)})
 if(hash==='#clase')classroom()
 if(hash==='#comparar')compare()
 if(hash==='#catalogo')catalog()
 requestAnimationFrame(loop)
}
boot()
