// El valle: etiquetas sobre las manadas, fichas de animales y plantas, cuaderno de campo, misiones y recorrido.
import {eras,groups,selected,epoca,ORDEN} from './atlas.js'
import {FICHAS} from './fichas.js'
import {giro} from './vivo/giro.js'
import {FLORA,floraDe} from './flora.js'
import {MISIONES} from './misiones.js'
import {VALLES} from './valles.js'
import {$,I,btn,icon,ext,calma,fila,guarda,mapa,sala} from './ui.js'
import {Sun,Sunset,MoonStar,Plus,Minus,Map as Mapa,Footprints,Play,Pause,Expand,MapPin,ChevronDown,X,Box,AudioLines,Leaf,Beef,Ruler,Check,Compass,CirclePlay,CirclePause,Lightbulb,Globe,Clock3,TreePine,Sprout,Shuffle,Baby,Eye,ArrowUp,Flower2,ChevronUp,Star,Telescope,Rotate3d,ChevronLeft,ChevronRight} from 'lucide'

const HORAS=[['dia',Sun,'De día'],['tarde',Sunset,'Atardecer'],['noche',MoonStar,'De noche']],HORA={tarde:16.6,noche:21.5}
const num=n=>n.toLocaleString('es-MX',{maximumFractionDigits:1})
const foto=o=>o.length?`<img src="animales/${o.id}.webp" alt="">`:`<img src="plantas/${o.modelo}.webp" alt="" loading="lazy" decoding="async">`
export function mirador({V,lienzo,nota,avisa,escucha=()=>'',ocupado=()=>false}){
 let era=1,zona=null,solapa='dinos',ficha=null,hora='dia',reto=null,tour=0,abriendo=false,rotulos=[],tic=0,tocoAlgo=false,alta=false
 const cuaderno=guarda.lee('meso-cuaderno',{dinos:[],plantas:[]})
 const vistos=k=>cuaderno[k]||[],angosto=()=>innerWidth<=760||innerWidth/innerHeight<9/11
 // De pie, la ficha es una hoja que se jala desde abajo; acostado va a un lado, completa. La misma regla está en valle.css.
 const DE_PIE=matchMedia('(max-width:760px) and (min-height:551px),(max-width:760px) and (orientation:portrait),(max-aspect-ratio:9/11)'),hoja=()=>DE_PIE.matches
 const plantas=()=>floraDe(era),dinos=()=>groups[era]
 function anota(k,id){if(vistos(k).includes(id))return false;cuaderno[k]=[...vistos(k),id];guarda.pon('meso-cuaderno',cuaderno);return true}

 // ---------- dónde estoy ----------
 function donde(){
  const z=zona||VALLES[era].regiones.at(-1)
  $('donde').innerHTML=`<div class="eyebrow"><i></i><span>Hace <b id="edad">${z.edad}</b> millones de años</span></div>${btn('period',(eras[era].parte?'<span>'+eras[era].parte[0]+' <em>'+eras[era].parte[1]+'</em></span>':eras[era].name)+I(ChevronDown,22),'eraName','Conoce el '+eras[era].name)}${btn('lugar',I(MapPin,15)+'<span>'+z.nombre+'<small> · hoy '+z.pais+'</small></span>','site lugar','Qué lugar es este')}`
 }
 // Al cruzar de una región a otra cambian el sitio y los millones de años.
 const situa=()=>{const z=V.region();if(z&&z!==zona)cambiaZona(z)}
 let cuenta=0
 function cambiaZona(z){
  const antes=zona?.edad??z.edad;zona=z;donde();avisa('zona',z)
  const s=$('donde');s.classList.remove('cruza');void s.offsetWidth;s.classList.add('cruza')
  marcaTiempo();cancelAnimationFrame(cuenta)
  if(calma||antes===z.edad)return
  const t0=performance.now(),va=t=>{const u=Math.min(1,(t-t0)/900),e=1-(1-u)**3,n=$('edad');if(!n)return;n.textContent=Math.round(antes+(z.edad-antes)*e);if(u<1)cuenta=requestAnimationFrame(va)}
  cuenta=requestAnimationFrame(va)
 }
 // ---------- línea del tiempo y tira de miniaturas ----------
 function marcaTiempo(){const m=$('cursorT');if(!m)return;const e=(zona||VALLES[era].regiones.at(-1)).edad,p=eras[era];m.style.left=((ORDEN.indexOf(era)+Math.min(1,Math.max(0,(p.de-e)/(p.de-p.a))))/ORDEN.length*100)+'%';m.title='Hace '+e+' millones de años'}
 function muelle(){
  const L=solapa==='dinos'?dinos():plantas(),v=vistos(solapa),n=L.filter(o=>v.includes(o.id)).length
  const donde=era+solapa,iba=donde===filaDe?$('strip')?.scrollLeft||0:0;filaDe=donde
  $('dock').innerHTML=`<section class="geo"><div class="dockNote"><span>Línea del tiempo</span>${btn('tour',I(tour?CirclePause:CirclePlay,16)+(tour?'Detener':'Recorrido'),'textBtn',tour?'Detener recorrido':'Visitar a los animales de este valle')}</div>
  <div class="geoScale">${ORDEN.map(i=>{const e=eras[i];return btn('era:'+i,'<b>'+(e.parte?e.parte[0]+' <span>'+e.parte[1]+'</span>':e.name)+'</b><small>'+e.bounds+' Ma</small>','periodBtn',e.name,i===era)}).join('')}<i id="cursorT"></i></div></section><i></i>
  <section class="select"><div class="dockNote"><div class="solapas" role="group" aria-label="Qué mostrar">${btn('solapa:dinos','Dinosaurios','','',solapa==='dinos')}${btn('solapa:plantas','Plantas','','',solapa==='plantas')}</div>
  <span class="avance" title="Los que ya anotaste en tu cuaderno de campo">${n} de ${L.length} en tu cuaderno</span>${btn('reto',I(Compass,16)+(reto?'Salir de la misión':'Misión'),'textBtn',reto?'Terminar la misión':'Buscar animales y plantas con pistas')}</div>
  <div id="strip">${L.map(o=>btn((solapa==='dinos'?'mira:':'planta:')+o.id,foto(o)+'<small>'+(o.length?o.name.split(' ')[0]:o.corto||o.nombre)+'</small>'+(v.includes(o.id)?'<i class="visto">'+I(Check,11)+'</i>':''),'mini',o.name||o.nombre,ficha?.id===o.id)).join('')}</div></section>`
  marcaTiempo();$('strip').scrollLeft=iba;centra();fila($('strip'))
 }
 let filaDe=''
 function centra(){const s=document.querySelector('.mini[aria-pressed="true"]'),b=$('strip');if(s)b.scrollTo({left:s.offsetLeft-b.clientWidth*.5+s.offsetWidth*.5,behavior:calma?'auto':'smooth'})}
 // ---------- mandos de cámara ----------
 function mando(){
  const pie=V.cam.modo==='pie',cen=V.cam.cenital,ahora=HORAS.find(h=>h[0]===hora)
  $('mando').innerHTML=`<div role="group" aria-label="Acercamiento">${icon('mas',Plus,'Acercar')}${icon('menos',Minus,'Alejar')}</div><div role="group" aria-label="Punto de vista">${icon('cenital',Mapa,'Vista desde arriba',cen)}${icon('pie',Footprints,'Caminar por el bosque',pie)}${icon('girar',Rotate3d,'Girar al arrastrar',V.cam.gira)}${icon('cielo',Telescope,'Mirar al cielo')}</div><div role="group" aria-label="Hora del día">${HORAS.map(([k,ic,t])=>icon('hora:'+k,ic,t,hora===k)).join('')}${btn('hora:sigue',I(ahora[1],19),'circle sigue','Cambiar la hora. Ahora: '+ahora[2].toLowerCase())}</div><div role="group" aria-label="Escena">${icon('pausa',V.pausa?Play:Pause,V.pausa?'Reanudar':'Pausar')}${icon('hide',Expand,'Ocultar controles')}</div>`
 }
 const rueda=giro($('giro'),V.cam,[ChevronUp,ChevronRight,ChevronDown,ChevronLeft].map(x=>I(x,20))),{norte}=rueda
 // ---------- lo que está pasando ----------
 // Un aviso corto cuando dos animales se encuentran. Se va solo; tocarlo lleva la cámara hasta allá.
 let suceso=null,seVa=0
 const PISTA={huye:'Correr también es defenderse. La mayoría de las cacerías falla.',cola:'Un hueso de Allosaurus tiene un agujero que coincide con una de sus púas.',frente:'Un cuerno de Triceratops conserva mordidas de tiranosaurio que sanaron.',defensa:'Nadie lo vio: se deduce por la forma de su cuerpo.',duelo:'Así compiten hoy muchos animales. Que lo hicieran ellos es una suposición.',craneo:'Varios cráneos tienen heridas ya curadas, quizá de peleas entre ellos.',juego:'No quedan fósiles del juego: lo suponemos por las crías de hoy.',llamado:'Nadie sabe cómo sonaban. Este llamado es imaginado.'}
 function escena(x){
  clearTimeout(seVa);const e=$('escena');suceso=x
  if(!x||reto||tour||ocupado()||abriendo!==false){e.hidden=true;return}
  e.innerHTML=btn('veEscena',`<img src="animales/${x.a.d.id}.webp" alt=""><span><b>${x.texto}</b><small>${PISTA[x.pista]||''}</small></span><i>Ver</i>`,'suceso','Ver: '+x.texto)+icon('cierraEscena',X,'Cerrar aviso');e.hidden=false
  seVa=setTimeout(()=>{e.hidden=true},13000)
 }
 function veEscena(){if(!suceso)return;para();cierra(false);V.pareja(suceso.a,suceso.b);clearTimeout(seVa);seVa=setTimeout(()=>{$('escena').hidden=true},9000)}
 // ---------- etiquetas ----------
 function etiqueta(){
  const D=$('rotulos');D.innerHTML='';rotulos=[]
  if(!V.mundo)return
  if(solapa==='dinos'||reto)for(const m of V.mundo.M){
   const n=m.ind.length;D.insertAdjacentHTML('beforeend',btn('mira:'+m.d.id,reto?'<span class="duda">?</span>':`<img src="animales/${m.d.id}.webp" alt=""><span><b>${m.d.name}</b><small>${n>3?'Manada de '+n:n>1?'Grupo de '+n:'Solitario'}</small></span>`,'rotulo'+(reto?' incognita':''),reto?'Un animal por descubrir':m.d.name))
   rotulos.push({el:D.lastElementChild,m,a:0,t:0,i:0,j:0,solo:false})
  }
  else for(const p of plantas()){
   D.insertAdjacentHTML('beforeend',btn('planta:'+p.id,I(p.flor?Flower2:p.arbol?TreePine:Sprout,15)+'<span><b>'+p.nombre+'</b></span>','rotulo hoja',p.nombre))
   rotulos.push({el:D.lastElementChild,p,a:0,q:null,t:0})
  }
  for(const r of rotulos){r.w=r.el.offsetWidth;r.h=r.el.offsetHeight}
 }
 // Cada etiqueta sigue a un animal que esté a la vista; si dos se enciman, queda la más cercana. Las manadas que
 // quedaron completas fuera de cuadro se anuncian en la orilla con una flecha: siempre se sabe hacia dónde caminar.
 function coloca(dt){
  // Durante una misión, un recorrido o la guía nadie arma escenas: los animales se quedan donde se les busca.
  V.tranquilo=!!reto||!!tour||ocupado()
  const w=lienzo.clientWidth,h=lienzo.clientHeight,pie=V.cam.modo==='pie',dist=V.cam.actual.d,puestas=[],mov=angosto(),fw=ficha&&!hoja()?$('ficha').offsetWidth+16:0
  const y0=$('header').offsetHeight+4,y1=h-$('dock').offsetHeight-8,dq=$('donde'),dx=dq.offsetLeft+dq.offsetWidth+14,dy=dq.offsetTop+dq.offsetHeight+10,mq=$('mando').getBoundingClientRect(),gq=$('giro').getBoundingClientRect(),eq=$('escena').getBoundingClientRect(),my=mq.top,mh=mq.height,x1=w-fw-(mov?66:mq.width+44)
  const avisos=!pie&&!ficha&&!reto&&!tour&&dist>26,C=V.cam.C.position,ca=Math.cos(V.cam.actual.az),sa=Math.sin(V.cam.actual.az)
  const fuera=o=>{const p=V.pantalla(o.x,o.y+o.alto*.5,o.z);return !p.fr||p.x<6||p.x>w-fw-6||p.y<y0||p.y>y1}
  // ¿La etiqueta cabe sobre este punto, sin tapar el título ni los botones?
  // Si el título o la barra de botones le estorban por poco, baja hasta librarlos: queda sobre el animal y se sigue leyendo.
  const lugar=(r,x,y,z)=>{const p=V.pantalla(x,y,z),mx=r.w*.5+8,px=Math.min(w-fw-mx,Math.max(mx,p.x)),tope=Math.max(y0,px-r.w*.5<dx?dy:0,mh<90&&px+r.w*.5>mq.left-10?my+mh+8:0)+r.h+1,py=p.y<tope&&p.y>tope-46?tope:p.y;return {p,px,py,dentro:p.fr&&py>=tope&&py<y1&&p.x>4&&p.x<w-fw-4&&!(px+r.w*.5>x1+20&&py>my-8&&py-r.h<my+mh+8)}}
  const cabe=(r,o)=>lugar(r,o.x,o.y+o.alto*1.12,o.z).dentro
  for(const r of rotulos){
   let x,y,z,lejos=0
   if(r.m){
    const L=r.m.ind
    // Si el animal que lleva el nombre salió de cuadro o quedó tras los botones, lo hereda otro de su manada.
    if((r.t-=dt)<0){r.t=.4;if(fuera(L[r.i])||!cabe(r,L[r.i])){const a=L.findIndex(o=>cabe(r,o)&&!fuera(o));r.i=a<0?Math.max(0,L.findIndex(o=>!fuera(o))):a}r.solo=fuera(L[r.i])}
    const q=L[r.i];x=q.x;z=q.z;y=q.y+q.alto*1.12;r.D=q.D;lejos=q.D>q.L*1.2+10&&ficha?.id!==r.m.d.id
   }
   else{
    // La planta que se rotula es la más cercana al centro de la vista.
    if((r.t-=dt)<0){r.t=1.6+Math.random();r.q=V.ejemplar(r.p.id)}
    const q=r.q;if(!q){r.ve=0;continue}
    x=q.x;z=q.z;y=q.y+q.alto*1.02;r.D=Math.hypot(C.x-x,C.y-y,C.z-z);lejos=!ficha&&r.D>q.alto*1.1+6&&r.D<150
   }
   const {p,px,py,dentro}=lugar(r,x,y,z);let f=0
   r.x=px;r.y=py;r.ve=lejos&&dentro&&!pie
   if(r.m&&r.solo&&avisos){
    // Lo que quedó detrás de la cámara se señala hacia abajo, del lado que le toca.
    if(!p.fr){const ex=x-C.x,ez=z-C.z;p.x=w*.5+(ca*ex-sa*ez)/(Math.abs(sa*ex+ca*ez)+1)*w*.6;p.y=h*2}
    f=1;r.ve=1;let v=Math.min(y1-26,Math.max(y0+26,p.y)),u=Math.min(v>my-34&&v<my+mh+34?mq.left-38:w-34,Math.max(34,p.x))
    // En un celular horizontal la flecha de abajo taparía a los animales: se va a la esquina de su lado.
    if(!mov&&h<560&&v>y1-40)u=p.x<w*.5?34:w-34
    // Ni encima del aviso de lo que pasa ni de la rueda de giro.
    if(eq.width&&u+30>eq.left&&u-30<eq.right&&v+30>eq.top)v=eq.top-34
    if(gq.width&&u-30<gq.right&&v+30>gq.top){if(p.x<u)v=gq.top-34;else u=gq.right+34}
    if(u-26<dx&&v-26<dy){if(dx+26-u<dy+26-v)u=dx+26;else v=dy+26}
    r.x=u;r.y=v;r.el.style.setProperty('--g',Math.atan2(p.y-v,p.x-u).toFixed(2)+'rad')
   }
   // Al cambiar de forma se desvanece y aparece en su sitio nuevo, sin saltos.
   if(f!==(r.f||0)||r.m&&r.i!==r.j){if(r.a>.05){r.ve=0;r.x=r.px;r.y=r.py}else{r.f=f;r.j=r.i;r.el.classList.toggle('fuera',!!f)}}
   r.px=r.x;r.py=r.y
  }
  rotulos.sort((p,q)=>(p.f||0)-(q.f||0)||p.D-q.D)
  for(const r of rotulos){
   const rw=r.f?48:r.w,rh=r.f?48:r.h,ry=r.f?r.y+24:r.y
   if(r.ve)for(const o of puestas)if(Math.abs(o.x-r.x)<(o.w+rw)*.5+6&&Math.abs(o.y-o.h*.5-ry+rh*.5)<(o.h+rh)*.5+6){r.ve=0;break}
   if(r.ve)puestas.push({x:r.x,y:ry,w:rw,h:rh})
   r.a+=((r.ve?1:0)-r.a)*Math.min(1,dt*7);const v=r.a>.02
   if(v!==r.v){r.v=v;r.el.style.visibility=v?'visible':'hidden'}
   if(v){r.el.style.opacity=r.a.toFixed(2);r.el.style.transform=`translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0) translate(-50%,${r.f?-50:-100}%)`;r.el.style.pointerEvents=r.a>.5?'auto':'none'}
  }
 }
 // Arrastrar o usar la rueda sobre una etiqueta mueve el valle, igual que en el paisaje. Un toque quieto sigue siendo del botón.
 {let p=null,jalo=false
 const R=$('rotulos'),pasa=(n,e,x=e.clientX,y=e.clientY)=>lienzo.dispatchEvent(new PointerEvent(n,{pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,button:p.b,buttons:e.buttons,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,clientX:x,clientY:y}))
 R.addEventListener('pointerdown',e=>{jalo=false;p={id:e.pointerId,x:e.clientX,y:e.clientY,b:e.button}})
 addEventListener('pointermove',e=>{
  if(!p||e.pointerId!==p.id||Math.hypot(e.clientX-p.x,e.clientY-p.y)<(e.pointerType==='touch'?14:7))return
  jalo=true;pasa('pointerdown',e,p.x,p.y);pasa('pointermove',e);p=null
 })
 for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{p=null;setTimeout(()=>{jalo=false})})
 R.addEventListener('click',e=>{if(jalo){jalo=false;e.stopPropagation()}},true)
 R.addEventListener('wheel',e=>{e.preventDefault();lienzo.dispatchEvent(new WheelEvent('wheel',e))},{passive:false})}
 // ---------- fichas ----------
 const chip=(op,o,t)=>btn(op+':'+o.id,foto(o)+'<span>'+(t||o.name||o.nombre)+'</span>','vecino')
 function fichaDino(d){
  const f=FICHAS[d.id],m=V.busca(d.id),z=REGION(d.id),otros=VALLES[era].manadas.filter(x=>x.region===z?.id&&x.id!==d.id).map(x=>selected(x.id)),verde=plantas().filter(p=>p.en.includes(z?.id)).slice(0,6)
  return `<div class="fichaTop"><div class="eyebrow">${epoca(d)}</div>${icon('cierra',X,'Cerrar ficha')}</div>
  <h2>${d.name}</h2><p class="significa">«${f.nombre}»</p>
  <div class="facts"><span>${I(d.meat?Beef:Leaf,16)}${d.diet}</span><span>${I(Ruler,16)}≈ ${num(d.length)} m</span><span>${I(Clock3,16)}${d.age} Ma</span></div>
  <div class="acciones">${escucha(d.id)}${btn('cerca',I(Eye,17)+'Verlo de cerca','accion fuerte')}${btn('open',I(Box,17)+'En 3D','accion mas')}${btn('ruge',I(AudioLines,17)+'Rugir','accion')}${m&&m.ind.some(q=>q.k<.7)?btn('cria',I(Baby,17)+'La cría','accion mas'):''}</div>
  <h3 class="gancho">${d.headline}</h3><p class="cuento" data-cuento="${d.id}">${f.historia}</p>
  <h4>${d.meat?'Cómo cazaba':'Cómo vivía'}</h4><p>${d.text}</p>
  ${otros.length?'<h4>Vivía junto a</h4><div class="vecinos">'+otros.map(o=>chip('mira',o)).join('')+'</div>':''}
  ${verde.length?'<h4>Plantas de su bosque</h4><div class="vecinos">'+verde.map(o=>chip('planta',o,o.corto||o.nombre)).join('')+'</div>':''}
  <div class="idea">${I(Lightbulb)}<span>${d.ask}</span></div>
  <div class="fileEnd"><a href="${mapa(d.id)}">${I(Globe,16)}Sus fósiles en el mapa</a>${ext('Fuente',d.link)}</div>
  ${f.mas?.length?'<div class="masFuentes">'+f.mas.map(([n,u])=>ext(n,u)).join('')+'</div>':''}
  <small class="disclaimer">${z?z.nombre+', '+z.pais+'. ':''}${f.nota?f.nota+' ':''}La piel, los colores, la voz y el comportamiento son interpretaciones.</small>`
 }
 const REGION=id=>{const m=VALLES[era].manadas.find(x=>x.id===id);return m&&VALLES[era].regiones.find(r=>r.id===m.region)}
 function fichaPlanta(p){
  const come=VALLES[era].manadas.filter(m=>p.en.includes(m.region)).map(m=>selected(m.id))
  return `<div class="fichaTop"><div class="eyebrow">${p.grupo}</div>${icon('cierra',X,'Cerrar ficha')}</div>
  <h2>${p.nombre}</h2><p class="significa"><i>${p.cientifico}</i></p>
  <div class="facts"><span>${I(Ruler,16)}${p.altura}</span><span>${I(Clock3,16)}${p.cuando||eras[era].name}</span></div>
  <div class="acciones">${escucha('planta-'+p.id)}${btn('otra',I(Shuffle,17)+'Ver otra','accion fuerte')}${p.hoy?`<a class="accion" href="${sala('botanica',p.hoy)}">${I(Sprout,17)}Su pariente de hoy</a>`:''}</div>
  <h3 class="gancho">${p.titulo}</h3><p class="cuento" data-cuento="planta-${p.id}">${p.texto}</p>
  <h4>Qué se encontró</h4><p>${p.hallazgo}</p>
  <h4>Qué imaginamos</h4><p>${p.idea}</p>
  <h4>Pariente vivo</h4><p>${p.pariente}</p>
  ${come.length?'<h4>Compartió valle con</h4><div class="vecinos">'+come.map(o=>chip('mira',o)).join('')+'</div>':''}
  <div class="fileEnd">${(p.fuentes||[]).slice(0,2).map(([n,u])=>ext(n,u)).join('')}</div>`
 }
 function abreFicha(o,html){
  const f=$('ficha'),nueva=!ficha;ficha=o;alta=false
  // La agarradera va después del texto: con teclado o lector, al terminar la frase lo que sigue es «Ampliar ficha».
  f.innerHTML=`<div class="fichaCuerpo" tabindex="-1">${html}</div><button type="button" class="asa" data-go="asa" aria-expanded="false" aria-label="Ampliar ficha"><i></i></button>`;sueltaHoja()
  f.hidden=false;f.classList.remove('alta');f.querySelector('.fichaCuerpo').scrollTop=0
  document.body.classList.add('conFicha');mideHoja();encuadra();muelle();avisa('ficha',o)
  if(nueva)f.querySelector('.fichaCuerpo').focus({preventScroll:true})
 }
 // La ficha ocupa un lado: el centro de la imagen se recorre al espacio libre.
 function encuadra(){
  if(!ficha){V.cam.corre(0,0);return}
  // En el celular, lo elegido queda al centro de lo que dejan libre la cabecera y la hoja.
  if(hoja()){const h=lienzo.clientHeight;V.cam.corre(0,1-($('header').getBoundingClientRect().bottom+h-(alta?altaDe():chica))/h)}else V.cam.corre(-Math.min(.36,($('ficha').offsetWidth+20)/innerWidth),.03)
 }
 function cierra(mueve=true){
  if(!ficha)return false
  ficha=null;sueltaHoja();$('ficha').hidden=true;document.body.classList.remove('conFicha');encuadra();V.elige(null);muelle();avisa('ficha',null)
  if(mueve&&V.cam.modo!=='pie'&&V.cam.actual.d<26)V.cam.vuela({d:34},1.6)
  return true
 }
 function elige(o,{vuela=true}={}){
  if(!o)return
  if(reto&&!o.libre)return responde(o)
  tocoAlgo=true;V.pausa=false
  const k=o.tipo==='dino'?'dinos':'plantas';if(k!==solapa){solapa=k;etiqueta()}
  if(o.tipo==='dino'){
   const m=V.busca(o.id);if(!m)return
   const q=o.q||m.ind[0],nuevo=anota('dinos',o.id);V.elige({tipo:'dino',id:o.id,q},{vuela});abreFicha({tipo:'dino',id:o.id,q},fichaDino(selected(o.id)));premio(nuevo,'dinos',selected(o.id).name)
  }else{
   const p=FLORA[o.id],e=o.g?o:V.ejemplar(o.id);if(!p||!e)return
   const nuevo=anota('plantas',o.id);V.elige({...e,tipo:'planta',id:o.id},{vuela});abreFicha({tipo:'planta',id:o.id,e},fichaPlanta(p));premio(nuevo,'plantas',p.nombre)
  }
  mando()
 }
 function premio(nuevo,k,n){
  if(!nuevo)return
  const L=k==='dinos'?dinos():plantas(),todos=L.every(o=>vistos(k).includes(o.id))
  nota(todos?`¡Completaste ${k==='dinos'?'los dinosaurios':'las plantas'} del ${eras[era].name}!`:`${n}, en tu cuaderno`,todos?4200:2200)
 }
 // Otro ejemplar de la misma planta, lejos del que se está viendo.
 function otra(){const e=ficha?.e&&V.ejemplar(ficha.id,ficha.e);if(e)elige({...e,libre:true})}
 // ---------- tocar el valle ----------
 function toca(x,y){
  const o=V.toca(x,y);if(!o)return void cierra()
  if(o.tipo==='dino'||o.tipo==='planta'&&FLORA[o.id])return elige(o)
  if(V.cam.modo==='pie')return void V.cam.caminaA(x,y)
  if(ficha)return void cierra()
  // Tocar el suelo desde el aire es entrar por ahí entre los árboles.
  if(V.cam.actual.d>30&&o.x!=null){V.cam.vuela({x:o.x,z:o.z,d:Math.max(17,V.cam.actual.d*.42)},1.8);mando()}
 }
 function sobre(x,y){const o=V.toca(x,y);return o?.tipo==='dino'?selected(o.id).name:o?.tipo==='planta'?FLORA[o.id]?.nombre:null}
 // ---------- misiones: encontrar con pistas ----------
 const baraja=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1])
 function mision(){
  if(reto){reto=null;$('reto').hidden=true;document.body.classList.remove('enReto');etiqueta();muelle();return}
  para();cierra(false);const M=MISIONES[era],a=baraja(M.filter(m=>m.dino)).slice(0,3),b=baraja(M.filter(m=>m.planta&&V.ejemplar(m.planta))).slice(0,2)
  reto={L:[a[0],b[0],a[1],b[1],a[2]].filter(Boolean),i:0,ok:0,falla:0,fin:false};escena(null);document.body.classList.add('enReto')
  V.cam.vuela({...VALLES[era].inicio,d:VALLES[era].inicio.d*.8},2);etiqueta();muelle();pintaReto()
 }
 function pintaReto(msj='',listo=false){
  const s=$('reto'),r=reto,otra=ORDEN[(ORDEN.indexOf(era)+1)%ORDEN.length];s.hidden=false
  if(r.i>=r.L.length){
   s.innerHTML=`<div class="retoTop"><div class="eyebrow">Misión cumplida</div>${icon('reto',X,'Cerrar')}</div><h3>${I(Star,24)} ${r.ok} de ${r.L.length} al primer intento</h3><div class="chips">${btn('retoOtro',I(Shuffle,16)+'Otra misión','primary')}${btn('era:'+otra,'Ir al '+eras[otra].name,'chip')}</div>`;return
  }
  const m=r.L[r.i]
  s.innerHTML=`<div class="retoTop"><div class="eyebrow">Misión ${r.i+1} de ${r.L.length} · ${m.dino?'busca un animal':'busca una planta'}</div>${icon('reto',X,'Salir de la misión')}</div><h3>${m.pista}</h3>${msj?`<p role="status">${msj}</p>`:''}${listo?btn('retoSigue',r.i+1<r.L.length?'Siguiente pista':'Ver resultado','primary'):btn('retoAyuda',I(Lightbulb,15)+'Ayúdame a encontrarlo','textBtn')}`
 }
 function responde(o){
  const m=reto.L[reto.i];if(!m||reto.listo)return
  const bien=(m.dino||m.planta)===o.id,n=o.tipo==='dino'?selected(o.id).name:FLORA[o.id]?.nombre
  if(bien){reto.listo=true;if(!reto.falla)reto.ok++;anota(o.tipo==='dino'?'dinos':'plantas',o.id);const q=o.q||V.busca(o.id)?.ind[0];V.elige(o.tipo==='dino'?{tipo:'dino',id:o.id,q}:{...(o.g?o:V.ejemplar(o.id)),tipo:'planta',id:o.id});avisa('acierto',o);muelle();pintaReto('<b>¡Lo encontraste! '+n+'.</b> '+m.bien,true)}
  else{reto.falla++;avisa('error',o);pintaReto('Eso es <b>'+n+'</b>. Sigue buscando.')}
 }
 function siguePista(){reto.i++;reto.falla=0;reto.listo=false;V.elige(null);V.cam.vuela({...VALLES[era].inicio,d:VALLES[era].inicio.d*.8},2);pintaReto()}
 function ayuda(){const m=reto.L[reto.i],id=m.dino||m.planta;reto.falla++;if(m.dino){const q=V.busca(id)?.ind[0];if(q)V.cam.vuela({x:q.x+9,z:q.z-7,d:q.L*2+34},2.4)}else{const e=V.ejemplar(id);V.cam.vuela({x:e.x+5,z:e.z-4,d:e.alto*2+24},2.4)}pintaReto('Está muy cerca del centro de la pantalla.')}
 // ---------- recorrido ----------
 let turno=0
 function para(){if(!tour)return false;tour=0;turno++;document.body.classList.remove('enTour');muelle();avisa('tour',false);return true}
 async function recorre(){
  if(para())return
  if(reto)mision()
  tour=1;document.body.classList.add('enTour');const mio=++turno,L=[...dinos()].sort((a,b)=>b.age-a.age);avisa('tour',true)
  for(const d of L){
   elige({tipo:'dino',id:d.id});await avisa('parada',d);if(mio!==turno)return
  }
  para();cierra(false);V.cam.vuela(VALLES[era].inicio,3);nota('Terminó el recorrido del '+eras[era].name,3200)
 }
 // ---------- abrir un periodo ----------
 // «en» es la región a la que se llega; sin ella, la que queda enfrente.
 // Quien pide el periodo que ya viene en camino espera la misma llegada.
 let llegando=null
 const abre=(n,o)=>abriendo===n?llegando:llegando=arma(n,o)
 async function arma(n,{progreso,en}={}){
  abriendo=n;escena(null);if(reto)mision();para();cierra(false);era=n;hora='dia';zona=en||null;solapa='dinos';$('rotulos').innerHTML='';rotulos=[]
  document.documentElement.style.setProperty('--era',eras[n].color);document.body.classList.remove('night');donde();muelle();mando()
  await V.abre(n,progreso);if(era!==n)return
  abriendo=false;zona=en||V.region();donde();marcaTiempo();etiqueta();mando();encuadra()
 }
 function vista(k){V.cam.vista(k==='pie'?(V.cam.modo==='pie'?'aire':'pie'):V.cam.cenital?'aire':'cenital');if(k==='pie'&&V.cam.modo==='pie'){cierra(false);if(!ocupado())nota(matchMedia('(pointer:coarse)').matches?'Arrastra para mirar y toca el suelo para caminar':'Arrastra para mirar. Camina con W A S D o haz clic en el suelo',4600)}mando()}
 // «sigue» pasa a la que sigue: en un celular la hora cambia con un solo botón.
 function ponHora(k){if(k==='sigue'){const [q,,t]=HORAS[(HORAS.findIndex(h=>h[0]===hora)+1)%3];k=q;nota(t,1600)}if(hora===k)return;hora=k;V.hora(HORA[k]??VALLES[era].hora,k==='tarde'?.9:0);document.body.classList.toggle('night',k==='noche');mando()}
 // Se abre chica: nombre, botones y una frase, para que el animal se vea entero. Al jalarla o tocar la frase, crece.
 let chica=230
 const altaDe=()=>Math.min(innerHeight*.62,640)
 function mideHoja(){
  const f=$('ficha');if(!ficha||!hoja()||!f.offsetHeight)return
  const c=f.querySelector('.fichaCuerpo'),era=f.classList.contains('alta');f.classList.remove('alta')
  // Acostado se pudo haber recorrido el texto: chica, siempre empieza por el nombre.
  if(!era)c.scrollTop=0
  chica=Math.round(Math.max(140,Math.min(innerHeight*.5,f.querySelector('.gancho').getBoundingClientRect().bottom-f.getBoundingClientRect().top+c.scrollTop+17+parseFloat(getComputedStyle(f).paddingBottom))))
  f.classList.toggle('alta',era);document.body.style.setProperty('--chica',chica+'px')
 }
 addEventListener('resize',()=>{if(ficha){mideHoja();encuadra()}})
 function asa(){alta=!alta;const f=$('ficha'),b=f.querySelector('.asa'),c=f.querySelector('.fichaCuerpo');if(!alta)c.scrollTop=0;f.classList.toggle('alta',alta);b.setAttribute('aria-expanded',alta);b.setAttribute('aria-label',alta?'Reducir ficha':'Ampliar ficha')
  // Quien la amplió con el teclado sigue leyendo desde el texto.
  if(alta&&document.activeElement===b)c.focus({preventScroll:true});encuadra()}
 // En el celular la ficha se sube, se baja o se cierra con el dedo.
 let jala=null
 function sueltaHoja(){jala=null;$('ficha').style.cssText='';$('ficha').classList.remove('crece')}
 const amplia=()=>{if(ficha&&hoja()&&!alta)asa()}
 $('ficha').addEventListener('wheel',e=>{if(e.deltaY>0&&!e.ctrlKey)amplia()},{passive:true})
 $('ficha').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='PageDown')amplia()})
 $('ficha').addEventListener('pointerdown',e=>{if(!e.isPrimary||!hoja()||alta&&!e.target.closest('.asa,.fichaTop'))return;jala={id:e.pointerId,y:e.clientY,m:0,h:$('ficha').offsetHeight}})
 $('ficha').addEventListener('pointermove',e=>{
  // Solo cuenta el primer dedo.
  if(e.pointerId!==jala?.id)return
  // Con ratón se pudo soltar afuera de la ficha.
  if(e.pointerType==='mouse'&&!e.buttons)return sueltaHoja()
  // Un dedo nunca cae quieto: hasta 14 px sigue siendo un toque al botón.
  const f=$('ficha'),m=jala.m=e.clientY-jala.y,toque=e.pointerType==='touch'?14:7;if(!jala.va&&Math.abs(m)<toque)return
  if(!jala.va){jala.va=Math.sign(m)*toque;f.setPointerCapture(e.pointerId)}
  const n=m-jala.va
  // La hoja sigue al dedo: crece hasta su tamaño completo y, más abajo de la chica, se va.
  f.style.cssText=`transition:none;height:${Math.min(altaDe(),Math.max(chica,jala.h-n))}px;translate:0 ${Math.max(0,chica-jala.h+n)}px`
  // Al crecer ya trae su texto.
  f.classList.toggle('crece',!alta&&jala.h-n>chica)
 })
 // Lo que se jala no aprieta además el botón que quedó debajo del dedo.
 $('ficha').addEventListener('click',e=>{if(performance.now()-freno<260){e.stopPropagation();e.preventDefault()}else if(hoja()&&!alta&&e.target.closest('.gancho'))asa()},true)
 for(const n of['pointerup','pointercancel'])$('ficha').addEventListener(n,e=>{if(e.pointerId!==jala?.id)return;const {m,h,va}=jala;sueltaHoja();if(!va)return;if(h-m<chica-60){para();cierra()}else if(alta?m>60:m<-40)asa();freno=performance.now()})
 let freno=0
 function cuadro(dt){
  if(!V.mundo)return
  coloca(dt);rueda.pinta(V.cam.rumbo)
  if((tic+=dt)<.3)return
  tic=0;situa()
 }
 // La parte de la pantalla que queda libre entre el título, los botones y la línea del tiempo, de -1 a 1.
 const libre=()=>{
  const w=lienzo.clientWidth,h=lienzo.clientHeight,mov=angosto(),d=$('donde'),q=$('mando').getBoundingClientRect(),dq=$('dock').offsetHeight
  // Celular horizontal: los botones van arriba, así que el hueco es el que queda a la derecha del título y debajo de ellos.
  if(!mov&&h<560)return [(d.offsetLeft+d.offsetWidth+14)/w*2-1,1-32/w,1-(h-dq-14)/h*2,1-(q.bottom+64)/h*2]
  const y0=mov?d.offsetTop+d.offsetHeight+56:$('header').offsetHeight+62,y1=h-dq-(mov?96:74),x0=mov?14:76,x1=q.left-(mov?4:24)
  return [x0/w*2-1,x1/w*2-1,1-y1/h*2,1-y0/h*2]
 }
 return {angosto,norte,escena,veEscena,situa,abre,cuadro,elige,libre,cierra,toca,sobre,mision,siguePista,ayuda,recorre,para,vista,ponHora,otra,mando,muelle,donde,etiqueta,encuadra,
  asa(){if(performance.now()-freno>260)asa()},
  cria(){const m=V.busca(ficha?.id);if(m)elige({tipo:'dino',id:m.d.id,q:m.ind.reduce((a,b)=>b.k<a.k?b:a)})},
  solapa(k){if(solapa===k)return;solapa=k;muelle();etiqueta()},
  get era(){return era},get ficha(){return ficha},get tour(){return !!tour},get reto(){return reto},get hora(){return hora},get zona(){return zona||VALLES[era].regiones.at(-1)},get tocoAlgo(){return tocoAlgo},get listo(){return abriendo===false}}
}
