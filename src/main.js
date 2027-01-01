import {eras,selected} from './atlas.js'
import {FLORA} from './flora.js'
import {VALLES} from './valles.js'
import {motor} from './escena.js'
import {valle} from './valle.js'
import {mirador} from './mirador.js'
import {cerca} from './cerca.js'
import {salon} from './salon.js'
import {atmosphere} from './sonido.js'
import {nivelDeEquipo} from './vivo/ritmo.js'
import {regreso} from './comun/regreso.js'
import {ICONO} from './comun/guia.js'
import {recorrido} from './guia.js'
import {$,I,btn,icon,ext,portal,museum,local,sala,calma} from './ui.js'
import {Trees,LibraryBig,Ruler,GraduationCap,Volume2,VolumeX,Maximize,Minimize,Info,Sprout,ArrowLeft} from 'lucide'
const {min,max,round}=Math,canvas=$('jungle'),body=document.body,audio=atmosphere({cambia:()=>cabeza(),falla:()=>nota('No se pudo abrir la grabación')})
const huella='<svg width="40" height="42" viewBox="0 0 46 46" fill="currentColor" aria-hidden="true"><g transform="rotate(18,23,23)"><path d="M17 36C16 32 13 27 10 23Q5 19 4 10Q10 11 16 18Q21 26 20 15C19 10 20 4 24 0C28 5 29 10 27 17Q26 25 31 18Q37 10 43 10Q42 18 36 24C32 28 31 30 30 35Q32 44 23 44Q14 44 17 36"/></g></svg>'
// Orden de las rutas: #jurasico, #jurasico/morrison, #stegosaurus, #stegosaurus/cerca, #stegosaurus/3d, #planta/ginkgo-j, #clase…
const RUTA=['triasico','jurasico','cretacico','cretacico-temprano'],pedido=()=>location.hash.slice(1).split('/')
let modo='valle',V,M,C,G,mot,aviso=0
const estado={d:selected(pedido()[0]==='meridiano'?pedido()[2]:pedido()[0])||selected('stegosaurus'),get era(){return modo==='valle'?M.era:C.d.era}}
// Un aviso de falla no se tapa con otro hasta que se pudo leer.
let firme=0
function nota(t,ms=2700,falla){const m=$('message'),ya=performance.now();if(!falla&&ya<firme)return;firme=falla?ya+ms:0;m.hidden=false;m.textContent=t;clearTimeout(aviso);aviso=setTimeout(()=>m.hidden=true,ms)}
// ---------- dirección y botón «atrás» ----------
// Lo que se ve tiene su dirección, y cada cosa abierta encima del valle es una capa que «atrás» quita.
const VENTANA={catalog:'catalogo',plantas:'plantas',compare:'comparar',class:'clase',how:'fuentes'}
const capas=()=>(G?.capas||0)+(S?.abierto?1:0)+(modo==='cerca'?1:0)+(M?.ficha||M?.reto||M?.tour?1:0)+(modo==='valle'&&V?.cam.modo==='pie'?1:0)
let yendo=0,pase=0,lugar='' // la región que alguien pidió, mientras siga en ella
const donde=()=>VENTANA[S?.abierto]||(modo==='cerca'?C.d.id+(C.lab?'/3d':'/cerca'):M?.ficha?(M.ficha.tipo==='dino'?'':'planta/')+M.ficha.id:RUTA[M?.era??1]+(lugar&&M.zona.id===lugar?'/'+lugar:''))
const marca=regreso({
 capas,encima:()=>G?.capas||0,sube:()=>G.abre(),donde,ve:()=>sitio(),ocupada:()=>yendo>0||entrando,
 cierra(n){
  if(capas()>n&&G?.capas)G.cierra()
  if(capas()>n&&S.abierto)S.dismiss()
  if(capas()>n&&modo==='cerca')n?vuelve():sale()
  if(capas()>n&&(M.ficha||M.reto||M.tour)){M.para();if(M.reto)M.mision();M.cierra()}
  if(capas()>n&&V.cam.modo==='pie')M.vista('pie')
 }
})
// Un navegador sin pantalla completa para páginas, como el del iPhone, no enseña el botón.
const plena=!!document.documentElement.requestFullscreen&&document.fullscreenEnabled!==false
// El botón de la guía es siempre el mismo elemento: el encabezado se redibuja y el foco tiene a dónde volver.
const molde=document.createElement('template');molde.innerHTML='<button type="button" data-go="guia" data-guia="boton" class="circle guiaB" aria-label="Guía" title="Cómo se usa la sala" aria-haspopup="dialog">'+ICONO+'<span>Guía</span></button>'
const bGuia=molde.content.firstElementChild
function cabeza(){
 const a=S?.abierto,suyo=document.activeElement===bGuia
 $('header').innerHTML=`<a class="brand" href="${portal}" title="Visitar el Museo de Mundos">${huella}<div><b>Mesozoico</b><small>Museo de Mundos</small></div></a>
 <nav aria-label="Secciones">${[['valle',Trees,'Valle'],['catalog',LibraryBig,'Dinosaurios'],['plantas',Sprout,'Plantas'],['compare',Ruler,'Comparar'],['class',GraduationCap,'Modo clase']].map(([id,ic,t])=>btn(id,I(ic,18)+'<span>'+t+'</span>',(a&&a!=='how'&&a!=='home'?a:'valle')===id?'active':'',t)).join('')}</nav>
 <div class="top-actions">${icon('how',Info,'Fuentes')}${icon('sound',audio.on?Volume2:VolumeX,audio.on?'Quitar la música':'Poner música',audio.on)}${plena?icon('fullscreen',document.fullscreenElement?Minimize:Maximize,'Pantalla completa'):''}</div>`
 $('header').lastElementChild.prepend(bGuia);if(suyo)bGuia.focus({preventScroll:true})
}
// ---------- viaje entre periodos ----------
let anio=0,viaje=0
function viaja(n){
 const e=eras[n],{manadas,regiones,llega}=VALLES[n],a=regiones.find(r=>r.id===manadas.find(m=>m.id===llega).region).edad,de=anio||0,v=$('viaje'),mio=++viaje
 v.hidden=false;v.classList.remove('sale');v.style.setProperty('--era',e.color)
 v.innerHTML=`<small>Hace</small><b id="anios">${de||a}</b><span>millones de años</span><strong>${e.name}</strong><i role="progressbar" aria-label="Preparando el valle" aria-valuemin="0" aria-valuemax="100"><u></u></i>`
 const barra=v.querySelector('i'),linea=v.querySelector('u'),num=v.querySelector('b'),t0=performance.now();anio=a
 // Los años corren hasta los del periodo que se abre: llegan en poco más de un segundo aunque el valle tarde.
 let p=0;const cuenta=()=>{if(mio!==viaje||v.classList.contains('sale'))return;const k=calma?1:min(1,max(p,(performance.now()-t0)/1200)),s=k*k*(3-2*k);num.textContent=round((de||a)+(a-(de||a))*s);if(k<1)requestAnimationFrame(cuenta)};cuenta()
 return {avance(x){if(mio!==viaje)return;p=x;linea.style.scale=p+' 1';barra.setAttribute('aria-valuenow',Math.round(p*100))},
  llega(){if(mio!==viaje)return;num.textContent=a;v.classList.add('sale');setTimeout(()=>{if(mio===viaje)v.hidden=true},calma?0:900)}}
}
async function abre(n){
 if(n===M.era&&V.mundo)return
 lugar='';const v=viaja(n);await M.abre(n,{progreso:v.avance});if(M.era===n){v.llega();V.llegada(hueco())}marca()
}
// Llegada desde el mapa de Meridiano, #meridiano/región o #meridiano/región/animal. La foto de esa región se queda
// a la vista hasta que el valle de verdad, en el mismo encuadre, la releva. Si pidió un animal, de ahí la cámara va con él.
const visible=()=>new Promise(r=>document.prerendering?document.addEventListener('prerenderingchange',r,{once:true}):r()),cuadro=()=>new Promise(requestAnimationFrame)
async function baja(region,id){
 const n=VALLES.findIndex(v=>v.regiones.some(r=>r.id===region)),v=$('viaje'),raiz=document.documentElement,manos=[$('valle'),$('dock')]
 if(n<0)return false
 for(const m of manos)m.inert=true
 anio=VALLES[n].regiones.find(r=>r.id===region).edad
 try{
  await M.abre(n,{en:VALLES[n].regiones.find(r=>r.id===region)});V.velo=0;const o=V.asoma(region);lugar=region
  // Los primeros cuadros preparan sombras y materiales: se dibujan detrás de la foto.
  await visible();for(let i=0;i<5;i++)await cuadro()
  v.classList.add('sale');viaje++
  setTimeout(()=>{v.hidden=true;raiz.classList.remove('llega')},calma?0:1400)
  if(id&&selected(id)?.era===n){await new Promise(r=>setTimeout(r,calma?0:650));await ve(id)}
  else if(!calma)V.cam.vuela({...o,d:35,az:o.az+.16,...V.cam.haciaArriba(.08)},8)
 }finally{for(const m of manos)m.inert=false}
 return true
}
// ---------- cambio de vista ----------
function pon(m){
 modo=m;body.classList.toggle('enValle',m==='valle');if(m==='valle')body.classList.toggle('night',M.hora==='noche');$('valle').hidden=m!=='valle';$('explore').hidden=m==='valle';$('dock').hidden=false
 V.cam.activa=m==='valle';C?.duerme(m==='valle');audio.tema(m==='cerca'?'estudio':'valle')
}
let entrando=false
async function acerca(id,lab=false){
 if(entrando)return;entrando=true;const d=selected(id);estado.d=d;M.para()
 V.velo=1;await new Promise(r=>setTimeout(r,calma?0:320))
 C??=cerca({canvas,motor:mot,valle:V,audio,nota,vuelve(){vuelve()},alElegir(x,regresa){estado.d=x;if(regresa)marca()}})
 pon('cerca');body.classList.remove('conFicha')
 await C.elige(d);if(lab&&modo==='cerca')C.inspecciona(true)
 $('viaje').hidden=true;entrando=false;marca()
}
async function vuelve(){
 const d=C.d;if(C.lab)C.inspecciona(false)
 pon('valle');V.mide();V.velo=1
 if(!V.mundo||V.era!==d.era)await abre(d.era)
 M.donde();M.mando();M.muelle();V.velo=0;await ve(d.id,false);marca()
}
// Deja la vista de cerca sin abrir la ficha de nadie.
function sale(){
 if(C.lab)C.inspecciona(false)
 pon('valle');V.mide();M.cierra(false);M.donde();M.mando();M.muelle();V.velo=0;marca()
}
// Va al valle correcto y abre la ficha de un animal o una planta.
async function ve(id,vuela=true){
 const d=selected(id),p=FLORA[id],o=d||p;if(!o)return
 if(modo!=='valle'){if(C.lab)C.inspecciona(false);pon('valle');V.mide()}
 if(M.era!==o.era||!V.mundo)await abre(o.era);else{M.donde();M.mando()}
 V.velo=0
 M.elige({tipo:d?'dino':'planta',id,libre:true},{vuela})
}
// Abre lo que pide la dirección: un periodo, un animal, una planta o una sección.
async function sitio(){
 const [pide,como]=pedido(),p=pide==='planta'?FLORA[como]:null,d=selected(pide),i=RUTA.indexOf(pide),ventana=Object.keys(VENTANA).find(k=>VENTANA[k]===pide),mio=++pase
 yendo++
 try{
  if(pide==='guia'){if(!V.mundo)await abre(M.era);if(pedido()[0]!==pide)return;history.replaceState(history.state,'','#'+donde());G.abre();return}
  G.cierra();if(S.abierto)S.dismiss()
  if(pide==='meridiano'){const[,,id]=pedido();document.documentElement.classList.add('llega');if(await baja(como,id))return;document.documentElement.classList.remove('llega')}
  // El periodo que se pide puede ser otro: primero se sale de la vista de cerca.
  if(modo==='cerca'&&!(d&&como))sale()
  await abre(p?p.era:d?d.era:i<0?V.mundo?M.era:1:i)
  // Si mientras cargaba se pidió otra dirección, esta ya no manda.
  if(mio!==pase)return
  if(d&&como)await acerca(d.id,como==='3d')
  else if(p||d)await ve((p||d).id)
  else if(ventana)S.act(ventana)
  else if(VALLES[i]?.regiones.some(r=>r.id===como)){M.cierra();V.asoma(como);M.situa();lugar=como}
  else{M.cierra();setTimeout(()=>{if(!M.tocoAlgo&&!G.capas)nota('Acércate y toca un dinosaurio o una planta',5200)},1500)}
 }finally{yendo--;marca()}
}
// ---------- órdenes ----------
let S
let jugadas=0,arrastrado=0 // lo que ha hecho la persona, para la guía
function act(cmd){if(modo==='cerca'&&!C.lab&&/^(call|comida|cola|rocas)$/.test(cmd))jugadas++;hace(cmd);marca()}
function hace(cmd){
 const [op,key]=cmd.split(':')
 if(modo==='cerca'&&op!=='open'&&C.act(op,key))return
 if(S.act(op,key)){if(op==='another')return;return}
 switch(op){
 case 'guia':G.abre();break
 case 'valle':if(S.abierto)S.dismiss();if(modo==='cerca')vuelve();break
 case 'sound':audio.alterna();break
 case 'voz':audio.alterna_voz(key);break
 case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>nota('Pantalla completa no disponible'));break
 case 'hide':limpia();break
 case 'visita':S.dismiss();ve(key);break
 case 'verPlanta':S.dismiss();ve(key);break
 case 'estudia':S.dismiss();abre(selected(key).era).then(()=>acerca(key,true)).catch(e=>{console.warn(e);nota('No se pudo cargar este animal. Revisa tu conexión.',4200,true)});break
 case 'zona':{const z=VALLES[estado.era].regiones.find(r=>r.id===key);S.dismiss();if(modo!=='valle')vuelve();M.para();M.cierra(false);V.cam.vuela({x:z.x,z:z.z,d:70},3);lugar=key;break}
 case 'era':S.dismiss();abre(+key);break
 case 'mira':M.elige({tipo:'dino',id:key});break
 case 'planta':M.elige({tipo:'planta',id:key});break
 case 'cierra':M.para();M.cierra();break
 case 'asa':M.asa();break
 case 'solapa':M.solapa(key);break
 case 'cerca':acerca(M.ficha.id);break
 case 'open':if(modo==='cerca')C.act('open');else acerca(M.ficha.id,true);break
 case 'ruge':audio.despierta();V.ruge(M.ficha.q);break
 case 'cria':M.cria();break
 case 'otra':M.otra();break
 case 'mas':V.cam.acerca(.72);break
 case 'menos':V.cam.acerca(1/.72);break
 case 'cenital':case 'pie':M.para();M.vista(op);if(cita&&V.cam.modo==='pie')Object.assign(V.cam.pie,enfrente());break
 case 'hora':M.ponHora(key);break
 case 'norte':M.norte();break
 case 'veEscena':M.veEscena();break
 case 'cierraEscena':M.escena(null);break
 case 'girar':V.cam.gira=!V.cam.gira;M.mando();nota(V.cam.gira?'Ahora arrastrar gira y levanta la mirada':'Ahora arrastrar mueve el mapa',2600);break
 case 'cielo':M.para();M.cierra(false);V.cielo();if(document.body.classList.contains('night'))nota('El cielo es una recreación: nadie sabe cómo se veían sus estrellas',4200);break
 case 'pausa':V.pausa=!V.pausa;M.mando();break
 case 'reto':M.mision();break
 case 'retoOtro':M.mision();M.mision();break
 case 'retoSigue':M.siguePista();break
 case 'retoAyuda':M.ayuda();break
 case 'misionClase':S.dismiss();if(modo!=='valle')vuelve();if(!M.reto)M.mision();break
 case 'tour':M.recorre();break
 }
}
function limpia(){const on=body.classList.toggle('clean');$('return').hidden=!on;$('tag').style.display='none'}
// Lo que el valle avisa hacia afuera.
let espera=null
function deValle(que,x){
 if(que==='cierra')return C?.devuelve()
 if(M)marca()
 if(que==='ficha'){if(!M?.tour)audio.calla();if(x){G?.noInvita();audio.toca(x.tipo==='planta'?2:1);if(x.tipo==='dino')estado.d=selected(x.id)}}
 // En el recorrido se queda con cada animal hasta que termina la voz o da tiempo de leer.
 else if(que==='parada')return new Promise(r=>{clearTimeout(espera);audio.cuenta(x.id).then(hubo=>{espera=setTimeout(r,hubo?1500:13000)})})
 else if(que==='tour'&&!x)audio.calla()
 else if(que==='rugido')audio.call(x.d,x.lejos!=null?Math.max(.08,1-x.lejos/100)**1.6:1)
 else if(que==='bebe')audio.evento('agua',.16)
 else if(que==='escena')M?.escena(x)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]')
 if(!$('pop').hidden&&!e.target.closest('#pop')&&b?.dataset.go!=='climate')C?.cierraClima()
 if(b)act(b.dataset.go);else if(e.target===$('overlay'))S.dismiss()
})
document.addEventListener('fullscreenchange',cabeza)
document.addEventListener('keydown',e=>{
 if(G?.hoja)return
 if(e.key==='Escape'){
  if(S.abierto)S.dismiss()
  else if(!$('pop').hidden)C.cierraClima()
  else if(body.classList.contains('clean'))limpia()
  else if(modo==='cerca'){C.lab?C.act('back'):vuelve()}
  else if(M.tour)M.para()
  else if(M.reto)M.mision()
  else if(!M.cierra()&&V.cam.modo==='pie')M.vista('pie')
  marca();return
 }
 if(S.abierto){if(e.key==='Tab')S.tab(e);return}
 if(/INPUT|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();act(modo==='cerca'?'pause':'pausa')}
 if(modo!=='cerca'){if(/^(Arrow\w+|[wasd])$/i.test(e.key)&&pasea())arrastrado+=70;return}
 if(e.key==='ArrowLeft')act('prev');if(e.key==='ArrowRight')act('next')
 const t={r:'call',c:'comida',v:'cola',x:'rocas'}[e.key.toLowerCase()];if(t&&(!C.lab||t==='call'))act(t)
})
// Cuánto ha arrastrado la persona, en pixeles. La cámara también se mueve sola: por eso la guía se fija en esto.
const dedos=new Map(),pasea=()=>modo==='valle'&&!M.ficha&&V.cam.modo==='aire'
canvas.addEventListener('pointerdown',e=>dedos.set(e.pointerId,[e.clientX,e.clientY]))
canvas.addEventListener('pointermove',e=>{const p=dedos.get(e.pointerId);if(!p)return;if(dedos.size===1&&pasea())arrastrado+=Math.hypot(e.clientX-p[0],e.clientY-p[1]);p[0]=e.clientX;p[1]=e.clientY})
for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>dedos.delete(e.pointerId))
// Con ratón, el nombre aparece al pasar por encima.
let hoverT=0
canvas.addEventListener('pointermove',e=>{
 if(modo!=='valle'||e.pointerType!=='mouse'||performance.now()-hoverT<110)return
 hoverT=performance.now();const n=!e.buttons&&M.listo&&M.sobre(e.clientX,e.clientY),t=$('tag')
 canvas.style.cursor=n?'pointer':'';if(!n)return void(t.style.display='none')
 t.style.cssText='display:block;left:'+Math.min(e.clientX+16,innerWidth-200)+'px;top:'+(e.clientY-42)+'px';t.innerHTML='<span class="dotTag">'+n+'</span>'
})
canvas.addEventListener('pointerleave',()=>$('tag').style.display='none')
let last=0,tic=0,sinTarjeta=false
function loop(ms){
 if(sinTarjeta)return
 requestAnimationFrame(loop)
 // Una pantalla de 120 o 144 cuadros pide el doble de trabajo y aquí no se nota: con sesenta se ve igual de suave.
 if(ms-last<9.5)return
 const dt=Math.min((ms-last)/1000,.185)
 if(S.abierto||G?.hoja||document.hidden){last=ms;return}
 if(modo==='cerca'){last=ms;return C.cuadro(dt)}
 // Si nadie toca nada, baja a treinta cuadros y ahorra batería.
 if(V.reposa()&&!M.tour&&ms-last<28)return
 last=ms;V.anima(dt);M.cuadro(dt)
 if((tic+=dt)>.25){tic=0;audio.update(false,body.classList.contains('night'),ms/1000)}
}
// ---------- la guía ----------
const hasta=(f,ms)=>new Promise(ok=>{const t=performance.now(),v=()=>f()||performance.now()-t>ms?ok():setTimeout(v,50);v()})
// cita: el paso de caminar quedó de llevar a la persona frente a la manada, aunque mientras lee la manada camine o la cámara siga en vuelo.
let cita=false
// Deja el valle a la vista, sin nada abierto, desde donde se esté.
async function despeja(){
 cita=false;if(S.abierto)S.dismiss()
 if(body.classList.contains('clean'))limpia()
 await hasta(()=>M.listo&&V.mundo&&!entrando&&!yendo&&$('viaje').hidden,25000)
 if(modo==='cerca'){C.act('day');sale()}
 M.para();if(M.reto)M.mision();M.escena(null);M.cierra(false);if(V.cam.modo==='pie')M.vista('pie')
 V.cam.gira=V.pausa=false;M.ponHora('dia');M.solapa('dinos');M.mando();$('message').hidden=true
}
// El de la ficha abierta o, si no hay, uno de este valle que además cuenta su historia.
const alguno=()=>(M.ficha?.tipo==='dino'?M.ficha.id:['plateosaurus','stegosaurus','triceratops','iguanodon'][M.era])
// En un celular, la manada se acomoda en lo que la tarjeta de la guía deja libre: arriba de ella o, acostado, a su izquierda.
function hueco(){
 const [a,b,c,d]=M.libre(),w=canvas.clientWidth,h=canvas.clientHeight
 return !G?.capas?[a,b,c,d]:h<560?[32/w-1,836/w-1.06,c,1-260/h]:M.angosto()&&h<700?[a,b,Math.max(c,524/h-1),d+.1]:[a,b,c,d]
}
// Unos pasos delante de la manada y mirándola: del lado con menos árboles en medio y sin agua bajo los pies; si da igual, el que pida menos giro.
function enfrente(){
 const q=(V.busca(VALLES[M.era].llega)||V.mundo.M[0]).ind[0],r=q.L*1.1+9,yo=V.cam.actual.az,troncos=[...V.mundo.troncos.values()].flat()
 const tapa=az=>{const s=Math.sin(az),c=Math.cos(az),n=new Set
  for(const t of troncos){const x=t.x-q.x,z=t.z-q.z,l=x*s+z*c;if(l>0&&l<r+2&&Math.abs(x*c-z*s)<1.5+l*.12)n.add(t.x+','+t.z)}
  return n.size+(V.mundo.G.altura(q.x+s*r,q.z+c*r)<.2?9:0)}
 const [az]=[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.2,-2.2,2.7,-2.7].map(k=>[yo+k,tapa(yo+k)+Math.abs(k)*.3]).sort((a,b)=>a[1]-b[1])[0]
 return {x:q.x+Math.sin(az)*r,z:q.z+Math.cos(az)*r,az:canvas.clientHeight<560?az-.33:az}
}
function preparaGuia(){
 // Un paso no empieza a acomodar la sala hasta que terminó el anterior, y los vuelos no se esperan: la tarjeta sale enseguida.
 // Y si la persona ya cerró la guía, lo que faltaba acomodar se queda sin hacer.
 let fila=Promise.resolve();const enFila=f=>()=>(fila=fila.then(f).catch(e=>console.warn('guía',e))),paso=f=>enFila(()=>G.capas&&f())
 let puesta=false;const llega=()=>{puesta=true;V.llegada(hueco(),1.8)}
 G=recorrido({
  ruta:id=>id==='museo'?portal:sala(id),pdf:local?'../../MuseoDeMundos/docs/':museum,calla:()=>audio.corta(),
  cambia(){if(G.capas)M.escena(null);else cita=false;last=performance.now();marca()},
  puede:()=>modo==='valle'&&M.listo&&!yendo&&!entrando&&!V.cam.volando&&V.cam.ocio>1.5&&V.cam.modo==='aire'&&!capas()&&!audio.habla&&$('viaje').hidden&&$('message').hidden&&$('escena').hidden,
  angosta:M.angosto,arrastrado:()=>arrastrado,jugo:()=>jugadas,lejos:()=>pasea()&&!V.cam.volando?V.cam.meta.d:0,ficha:()=>M.ficha?.tipo,
  cerca:()=>modo==='cerca'&&!entrando&&!!C.listo&&!C.lab,afuera:()=>modo==='valle'&&!!M.ficha,noche:()=>body.classList.contains('night'),pie:()=>V.cam.modo==='pie',era:()=>M.listo&&$('viaje').hidden?M.era:null,
  limpia:enFila(async()=>{await despeja();puesta=false;V.llegada(M.libre(),1.8)}),
  valle:paso(async()=>{await despeja();if(!puesta||V.cam.meta.d<24)llega()}),
  manada:paso(async()=>{await despeja();llega()}),
  conFicha:paso(async()=>{if(modo==='cerca'&&!S.abierto){C.act('day');await vuelve()}if(M.ficha?.tipo!=='dino'||S.abierto||M.reto||M.tour){const id=alguno();await despeja();if(G.capas)M.elige({tipo:'dino',id})}}),
  deCerca:paso(async()=>{const id=alguno();if(modo!=='cerca'){if(M.ficha?.tipo!=='dino'||M.reto||M.tour)await despeja();if(G.capas)await Promise.race([acerca(id),hasta(()=>0,3000)])}else if(C.lab)C.inspecciona(false);if(S.abierto)S.dismiss()}),
  dia:()=>G.capas&&C?.act('day'),
  frente:paso(async()=>{await despeja();if(G.capas){llega();cita=true}})
 })
}
function boot(){
 try{mot=motor(canvas)}catch(e){
  console.error(e);$('viaje').innerHTML='<strong>Mesozoico</strong><p>Para recorrer el valle, abre esta página en un navegador con WebGL 2 y aceleración gráfica.</p>'+ext('Volver al museo',museum);return
 }
 V=valle({...mot,lienzo:canvas,nivel:nivelDeEquipo(mot.R.getContext()),calma,avisa:deValle,alTocar:(x,y)=>{if(!S.abierto&&M.listo){M.para();M.toca(x,y)}}})
 M=mirador({V,lienzo:canvas,nota,avisa:deValle,escucha:audio.boton,ocupado:()=>!!G&&(G.capas>0||G.invitando)})
 S=salon({estado:()=>estado,guardados:()=>C?.guardados()||[],alAbrir(){G?.noInvita();M.para();cabeza();marca()},alCerrar(){cabeza();last=performance.now();marca()}})
 $('app').insertAdjacentHTML('beforeend','<button id="return" hidden class="glass back" data-go="hide">'+I(ArrowLeft,16)+'Ver controles</button>')
 // Si el equipo reinicia la tarjeta de video, lo que se pintó en ella se pierde. La dirección guarda el lugar: se vuelve a cargar.
 // Mientras, no se dibuja: las mallas ya no tienen copia en la memoria.
 canvas.addEventListener('webglcontextlost',()=>{sinTarjeta=true});canvas.addEventListener('webglcontextrestored',()=>location.reload())
 preparaGuia();cabeza();V.mide();new ResizeObserver(()=>{if(modo==='valle'){V.mide();M.encuadra()}}).observe(canvas)
 const directo=pedido()[0];sitio().then(visible).then(()=>{setTimeout(audio.saluda,700,'saludo','mesozoico');if(!directo)G.invita(7200)}).catch(e=>{console.error(e);$('viaje').innerHTML='<strong>Mesozoico</strong><p>No se pudo preparar el valle. Revisa tu conexión y vuelve a abrir la página.</p>'+ext('Volver al museo',museum)})
 requestAnimationFrame(loop)
}
// De regreso con «atrás», el navegador puede devolver la página tal como quedó: sin velo y sin pausa.
addEventListener('pageshow',e=>{if(!e.persisted)return;last=performance.now();if(M?.listo){$('viaje').hidden=true;V.velo=0}})
globalThis.meso={get V(){return V},get M(){return M},get C(){return C},get S(){return S},get G(){return G},get modo(){return modo},audio,act}
boot()
