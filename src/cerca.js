// Vista de cerca y laboratorio 3D: el animal a unos pasos, para tocarlo, darle de comer y girarlo.
import {FICHAS} from './fichas.js'
import {eras,groups,selected,epoca} from './atlas.js'
import {habitat} from './escena.js'
import {$,I,btn,icon,ext,fila,mapa,museum,guarda} from './ui.js'
import {Sun,MoonStar,CloudRain,Thermometer,X,ChevronRight,ChevronLeft,ChevronDown,Play,Pause,AudioLines,Rotate3D,ZoomIn,ZoomOut,LocateFixed,Box,Leaf,Beef,ArrowUpRight,ArrowLeft,Bookmark,Clock3,MapPin,Lightbulb,Expand,Footprints,Ruler,Share2,Move3D,MousePointerClick,CloudSun,Globe,Fish,Mountain} from 'lucide'
const colaSvg='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19c7 1 11-2 11-7 0-3 1.500-4.500 3.500-4.500"/><circle cx="19.300" cy="6.200" r="2.200"/><path d="M4 10a13 13 0 0 1 6-6M7.500 13a8 8 0 0 1 3.500-4.500"/></svg>'
export const datos=a=>`<div class="facts"><span>${I(a.meat?Beef:Leaf,16)}${a.diet}</span><span>${I(Ruler,16)}≈ ${a.length} m</span><span>${I(Footprints,16)}${a.legs} patas</span></div>`
export function cerca({canvas,motor,valle,audio,nota,vuelve,alElegir=()=>{}}){
 const env={temp:26,night:false,rain:false,auto:true},g=habitat(canvas,motor,valle)
 let d=null,part=0,rate=1,tiempo=0,marker=null,tic=0,saved=guarda.lee('meso-coleccion',[]).filter(selected)
 const has=x=>saved.includes(x.id)
 g.oye((que,f)=>{if(que==='rugido')audio.call(d);else if(que==='fallo')nota('No se pudo cargar este animal. Revisa tu conexión.',4200,true);else audio.evento(que,f)})
 function heading(){
  document.documentElement.style.setProperty('--era',eras[d.era].color)
  $('heading').innerHTML=`<div class="eyebrow"><i></i><span>Hace ${d.age} millones de años</span></div>${btn('valle',I(ArrowLeft,17)+'Volver al valle','glass back')}<a class="site" href="${mapa(d.id)}" title="Ver en el mapamundi dónde se hallaron sus fósiles">${I(Globe,15)}Fósiles en ${d.place}${I(ArrowUpRight,14)}</a>`
 }
 function atmosphereUI(){
  document.body.classList.toggle('night',env.night);document.body.classList.toggle('rain',env.rain)
  $('weather').innerHTML=`<div class="glass climate">${icon('day',Sun,'Día',!env.night)}${icon('night',MoonStar,'Noche',env.night)}<i></i>${icon('rain',CloudRain,'Activar o detener lluvia',env.rain)}<i></i>${btn('climate',I(Thermometer,17)+'<span id="temp">'+env.temp+'°C</span>'+I(ChevronDown,14),'temp','Temperatura y clima')}</div>`
 }
 function transport(){$('motion').innerHTML=`<div class="glass pads">${icon('pause',g.paused?Play:Pause,g.paused?'Reanudar':'Pausar')}${btn('rate',rate+'×','circle','Velocidad de marcha')}<i></i>${icon('out',ZoomOut,'Alejar')}${icon('in',ZoomIn,'Acercar')}${icon('hide',Expand,'Ocultar interfaz')}</div>`}
 function juegos(){
  const b=(id,ic,t,l)=>btn(id,'<i>'+ic+'</i><span>'+t+'</span>','jugar',l)
  $('juega').innerHTML=b('call',I(AudioLines,22),'Rugir','Hacer que '+d.name+' llame (tecla R)')+b('comida',I(d.id==='spinosaurus'?Fish:d.meat?Beef:Leaf,22),'Alimentar','Darle de comer a '+d.name+' (tecla C)')+b('cola',colaSvg,'Coletazo','Dar un coletazo (tecla V)')+b('rocas',I(Mountain,22),'Rocas','Soltar rocas (tecla X)')
 }
 function selection(){
  juegos()
  $('identity').innerHTML=`<div><h1>${d.name}</h1>${datos(d)}</div>${btn('open',I(Box,18)+'Explorar en 3D'+I(ChevronRight,16),'primary')}`
  if(!g.lab)$('dock').innerHTML=`<section class="geo"><div class="dockNote"><span>De cerca</span></div>${btn('valle',I(ArrowLeft,17)+'Volver al valle','chip')}</section><i></i>
  <section class="select"><div class="dockNote"><span>Dinosaurios del ${eras[d.era].name}</span></div>
  <div class="row">${icon('prev',ChevronLeft,'Anterior')}<div id="strip">${groups[d.era].map(a=>btn('choose:'+a.id,`<img src="animales/${a.id}.webp" alt=""><small>${a.name.split(' ')[0]}</small>`,'mini',a.name,d===a)).join('')}</div>${icon('next',ChevronRight,'Siguiente')}</div></section>`
  const s=document.querySelector('.mini[aria-pressed="true"]'),box=$('strip');if(s&&box)box.scrollLeft=s.offsetLeft-box.clientWidth*.5+s.offsetWidth*.5;fila(box)
 }
 async function elige(n){
  if(!n)return
  if(!d||n.era!==d.era&&env.auto){env.temp=[31,26,28,18][n.era]-(env.night?7:0);env.rain=false;tiempo=0}
  d=n;alElegir(n);const espera=setTimeout(()=>document.body.classList.add('cargando'),320),p=g.choose(d)
  heading();selection();atmosphereUI();transport();if(g.lab){part=0;g.reset();labUI()}
  const r=await p;clearTimeout(espera);if(n!==d)return
  document.body.classList.remove('cargando');if(!r?.falla)return
  if(!r.sigue)return vuelve()
  d=r.sigue;alElegir(d,true);heading();selection();if(g.lab){part=0;labUI()}
 }
 const paso=k=>{const s=groups[d.era];elige(s[(s.indexOf(d)+k+s.length)%s.length])}
 const cierraClima=()=>{$('pop').hidden=true}
 const dice=()=>env.temp<16?'El aire fresco favorece la neblina cuando hay suficiente humedad.':env.temp>30?'Con el calor aumenta la evaporación del agua del río.':'Observa los cambios de luz entre las hojas. El tiempo de hoy y el clima de una región se miden a escalas diferentes.'
 function climate(){
  if(!$('pop').hidden)return cierraClima()
  $('pop').innerHTML=`<div class="between"><h3>Clima del valle</h3>${icon('closePop',X,'Cerrar clima')}</div><div class="between"><label for="thermo">Temperatura</label><b id="degrees">${env.temp} °C</b></div>
  <input id="thermo" type="range" min="5" max="40" value="${env.temp}"><div class="between caps"><span>5 °C</span><span>40 °C</span></div>
  ${btn('auto',I(CloudSun,18)+'Clima cambiante <em></em>','switch','Alternar cambios de clima',env.auto)}
  <p id="weatherFact">${dice()}</p><small>Simulación para explorar el paisaje. Las temperaturas antiguas exactas se desconocen.</small>`
  $('pop').hidden=false
  $('thermo').oninput=e=>{env.temp=+e.target.value;env.auto=false;$('degrees').textContent=env.temp+' °C';$('temp').textContent=env.temp+'°C';$('weatherFact').textContent=dice();$('pop').querySelector('.switch').setAttribute('aria-pressed','false')}
 }
 function inspecciona(on){
  cierraClima();part=0;document.body.classList.toggle('examining',on);$('studio').hidden=!on;$('explore').hidden=on;$('dock').hidden=on
  g.inspect(on);if(on){g.reset();labUI()}else{marker=null;$('studio').innerHTML='';heading();selection();transport();atmosphereUI()}
 }
 function labUI(){
  $('studio').innerHTML=`<div class="labTop">${btn('back',I(ArrowLeft,16)+'Volver','glass back')}<div>${icon('share',Share2,'Copiar enlace')}${icon('save',Bookmark,has(d)?'Quitar de guardados':'Guardar dinosaurio',has(d))}</div></div>
  <div id="hot"></div>
  <div class="labBottom"><div class="tip">${I(Move3D,16)} Arrastra para girar · Acércate con la rueda o pellizcando · Cada cuadro mide 1 m y la silueta, 1.30 m</div><div class="glass pads">${icon('spin',Rotate3D,'Giro automático')}${icon('pause',g.paused?Play:Pause,g.paused?'Reanudar':'Pausar')}${icon('call',AudioLines,'Llamada ilustrativa')}${icon('out',ZoomOut,'Alejar')}${icon('in',ZoomIn,'Acercar')}${icon('reset',LocateFixed,'Centrar modelo')}</div></div>
  <aside id="file"><div class="between"><div class="eyebrow">${epoca(d)}</div><div>${icon('prev',ChevronLeft,'Anterior')}${icon('next',ChevronRight,'Siguiente')}</div></div>
  <h2>${d.name}</h2>${datos(d)}<div class="metas"><div>${I(Clock3,17)}<span>Hace unos<b>${d.age} millones de años</b></span></div><div>${I(MapPin,17)}<span>Hallazgos en<b>${d.place}</b></span></div></div>
  <h3>${d.headline}</h3><p>${d.text}</p><div class="chips">${d.parts.map(([k],i)=>btn('part:'+i,(i+1)+' · '+k,'chip','',i===part)).join('')}</div>
  <p class="explainer">${d.parts[part][1]}</p>
  <div class="idea">${I(Lightbulb)}${d.ask}</div>
  <div class="fileEnd">${btn('match',I(Ruler,17)+'Comparar tamaño','textBtn')}<a href="${mapa(d.id)}">${I(Globe,16)}Ver en el mapamundi</a>${ext('Fuente',d.link)}</div>
  <small class="disclaimer">Modelo artístico. ${FICHAS[d.id]?.nota?FICHAS[d.id].nota+' ':''} La edad representa un momento aproximado y la longitud es orientativa. Las proporciones, la piel y las llamadas son interpretaciones.</small></aside>`
  marker=$('hot');senala()
 }
 const senala=()=>{marker.innerHTML=btn('part:'+(1-part),'<i>'+(part+1)+'</i>'+d.parts[part][0],'hotLabel','Cambiar detalle anatómico')}
 function pausaUI(){if(!g.lab)transport();else document.querySelector('#studio [data-go="pause"]').outerHTML=icon('pause',g.paused?Play:Pause,g.paused?'Reanudar':'Pausar')}
 // Devuelve true cuando la orden era de esta vista.
 function act(op,key){
  switch(op){
  case 'back':inspecciona(false);vuelve();return true
  case 'open':inspecciona(true);return true
  case 'night':case 'day':if((op==='night')!==env.night){env.night=op==='night';env.temp=Math.min(40,Math.max(5,env.temp+(env.night?-7:7)));atmosphereUI()}return true
  case 'rain':env.rain=!env.rain;tiempo=env.rain?36:0;atmosphereUI();return true
  case 'climate':climate();return true
  case 'auto':env.auto=!env.auto;tiempo=env.rain?36:0;cierraClima();climate();return true
  case 'closePop':cierraClima();return true
  case 'call':audio.despierta();g.gesture();pausaUI();return true
  case 'comida':{const q=g.alimenta();if(q)nota(q==='pez'?'Un pez saltó del río':q==='carne'?'Hora de comer':'Hojas frescas');pausaUI();return true}
  case 'rocas':g.rocas();pausaUI();return true
  case 'cola':g.azota();pausaUI();return true
  case 'pause':g.pause(!g.paused);pausaUI();return true
  case 'rate':rate=rate===1?1.5:rate===1.5?.5:1;g.rate(rate);transport();return true
  case 'in':g.zoom(1.22);return true
  case 'out':g.zoom(1/1.22);return true
  case 'choose':elige(selected(key));return true
  case 'prev':paso(-1);return true
  case 'next':paso(1);return true
  case 'spin':document.querySelector('[data-go="spin"]').setAttribute('aria-pressed',String(g.turn()));return true
  case 'part':{
   const s=$('file').scrollTop;part=+key;g.detail(d.parts[part][0]);document.querySelector('[data-go=spin]').setAttribute('aria-pressed','false')
   for(const b of $('file').querySelectorAll('[data-go^="part"]'))b.setAttribute('aria-pressed',String(+b.dataset.go.split(':')[1]===part))
   $('file').querySelector('.explainer').textContent=d.parts[part][1];senala();$('file').scrollTop=s;return true
  }
  case 'reset':g.reset();document.querySelector('[data-go="spin"]').setAttribute('aria-pressed','false');return true
  case 'save':{
   saved=has(d)?saved.filter(k=>k!==d.id):[...saved,d.id]
   document.querySelector('[data-go="save"]').outerHTML=icon('save',Bookmark,has(d)?'Quitar de guardados':'Guardar dinosaurio',has(d))
   nota(!guarda.pon('meso-coleccion',saved)?'Solo se conservará durante esta visita':has(d)?'Guardado en Dinosaurios':'Quitado de guardados');return true
  }
  case 'share':{const l=museum+'mesozoico/#'+d.id+'/3d';navigator.clipboard?.writeText(l).then(()=>nota('Enlace copiado')).catch(()=>nota(l))??nota(l);return true}
  }
  return false
 }
 // ---------- el ratón ----------
 let hoverT=0,bajo=[0,0]
 const suelta=()=>{canvas.style.cursor='';$('tag').style.display='none'}
 canvas.addEventListener('pointermove',e=>{
  if(g.duerme||g.lab||e.pointerType!=='mouse'||performance.now()-hoverT<100)return
  hoverT=performance.now();const id=g.hit(e.clientX,e.clientY);if(!id)return suelta()
  canvas.style.cursor='pointer';$('tag').style.cssText='display:block;left:'+Math.min(e.clientX+16,innerWidth-165)+'px;top:'+(e.clientY-40)+'px'
  $('tag').innerHTML='<span class="dotTag">'+I(MousePointerClick,15)+(id===d.id?'Acaríciame':'Conoce a '+selected(id).name)+'</span>'
 })
 canvas.addEventListener('pointerleave',()=>{if(!g.duerme)suelta()})
 canvas.addEventListener('pointerdown',e=>{bajo=[e.clientX,e.clientY]})
 canvas.addEventListener('click',e=>{
  if(g.duerme||!$('pop').hidden||Math.hypot(e.clientX-bajo[0],e.clientY-bajo[1])>8)return
  const q=g.toca(e.clientX,e.clientY),v=q&&selected(q);if(v){suelta();elige(v)}
 })
 function cuadro(dt){
  if(!g.paused&&!g.lab&&env.auto){
   const antes=tiempo;tiempo=(tiempo+dt)%49
   if(tiempo<antes||antes<36&&tiempo>=36){env.rain=tiempo>=36;env.temp=Math.min(40,Math.max(5,env.temp+(env.rain?-3:3)));atmosphereUI()}
  }
  g.animate(dt,env)
  if(g.lab&&marker){
   const [x,y]=g.focus(d.parts[part][0]);marker.style.transform='translate('+x+'px,'+y+'px)'
   marker.style.setProperty('--label-offset',Math.min(-15,canvas.clientWidth-x-marker.offsetWidth-3)+'px');marker.hidden=x<0||x>canvas.clientWidth||y<0||y>canvas.clientHeight
  }
  if((tic+=dt)>.22){tic=0;audio.update(!g.lab&&env.rain,env.night,g.motion[1])}
 }
 return {elige,inspecciona,act,cuadro,cierraClima,suelta,get d(){return d},get lab(){return g.lab},get listo(){return !!g.motion[1]},get taller(){return g.taller},guardados:()=>saved,
  // El valle va a cambiar de periodo: se le regresan las plantas antes de que las suelte.
  devuelve:()=>g.devuelve(),
  duerme(x){g.duerme=x;if(x){suelta();cierraClima();document.body.classList.remove('rain')}}}
}
