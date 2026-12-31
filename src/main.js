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
import {$,I,btn,icon,ext,portal,museum,calma} from './ui.js'
import {Trees,LibraryBig,Ruler,GraduationCap,Volume2,VolumeX,Maximize,Minimize,Info,Sprout,ArrowLeft} from 'lucide'
const {min,max,round}=Math,canvas=$('jungle'),body=document.body,audio=atmosphere({cambia:()=>cabeza(),falla:()=>nota('No se pudo abrir la grabación')})
const huella='<svg width="40" height="42" viewBox="0 0 46 46" fill="currentColor" aria-hidden="true"><g transform="rotate(18,23,23)"><path d="M17 36C16 32 13 27 10 23Q5 19 4 10Q10 11 16 18Q21 26 20 15C19 10 20 4 24 0C28 5 29 10 27 17Q26 25 31 18Q37 10 43 10Q42 18 36 24C32 28 31 30 30 35Q32 44 23 44Q14 44 17 36"/></g></svg>'
// Orden de las rutas: #jurasico, #jurasico/morrison, #stegosaurus, #stegosaurus/cerca, #stegosaurus/3d, #planta/ginkgo-j, #clase…
const RUTA=['triasico','jurasico','cretacico','cretacico-temprano'],pedido=()=>location.hash.slice(1).split('/')
let modo='valle',V,M,C,mot,aviso=0
const estado={d:selected(pedido()[0]==='meridiano'?pedido()[2]:pedido()[0])||selected('stegosaurus'),get era(){return modo==='valle'?M.era:C.d.era}}
function nota(t,ms=2700){const m=$('message');m.hidden=false;m.textContent=t;clearTimeout(aviso);aviso=setTimeout(()=>m.hidden=true,ms)}
// ---------- dirección y botón «atrás» ----------
// Lo que se ve tiene su dirección, y cada cosa abierta encima del valle es una capa que «atrás» quita.
const VENTANA={catalog:'catalogo',plantas:'plantas',compare:'comparar',class:'clase',how:'guia'}
const capas=()=>(S?.abierto?1:0)+(modo==='cerca'?1:0)+(M?.ficha||M?.reto||M?.tour?1:0)+(modo==='valle'&&V?.cam.modo==='pie'?1:0)
let yendo=0,lugar='' // la región que alguien pidió, mientras siga en ella
const marca=regreso({
 capas,ve:()=>sitio(),ocupada:()=>yendo>0||entrando,
 donde:()=>VENTANA[S?.abierto]||(modo==='cerca'?C.d.id+(C.lab?'/3d':'/cerca'):M?.ficha?(M.ficha.tipo==='dino'?'':'planta/')+M.ficha.id:RUTA[M?.era??1]+(lugar&&M.zona.id===lugar?'/'+lugar:'')),
 cierra(n){
  if(capas()>n&&S.abierto)S.dismiss()
  if(capas()>n&&modo==='cerca')n?vuelve():sale()
  if(capas()>n&&(M.ficha||M.reto||M.tour)){M.para();if(M.reto)M.mision();M.cierra()}
  if(capas()>n&&V.cam.modo==='pie')M.vista('pie')
 }
})
function cabeza(){
 const a=S?.abierto
 $('header').innerHTML=`<a class="brand" href="${portal}" title="Visitar el Museo de Mundos">${huella}<div><b>Mesozoico</b><small>Museo de Mundos</small></div></a>
 <nav aria-label="Secciones">${[['valle',Trees,'Valle'],['catalog',LibraryBig,'Dinosaurios'],['plantas',Sprout,'Plantas'],['compare',Ruler,'Comparar'],['class',GraduationCap,'Modo clase']].map(([id,ic,t])=>btn(id,I(ic,18)+'<span>'+t+'</span>',(a&&a!=='how'&&a!=='home'?a:'valle')===id?'active':'',t)).join('')}</nav>
 <div class="top-actions">${icon('how',Info,'Guía y fuentes')}${icon('sound',audio.on?Volume2:VolumeX,audio.on?'Quitar la música':'Poner música',audio.on)}${icon('fullscreen',document.fullscreenElement?Minimize:Maximize,'Pantalla completa')}</div>`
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
 lugar='';const v=viaja(n);await M.abre(n,{progreso:v.avance});if(M.era===n){v.llega();V.llegada(M.libre())}marca()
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
  else if(!calma)V.cam.vuela({...o,d:35,az:o.az+.16,inc:V.cam.haciaArriba(35,.08)},8)
 }finally{for(const m of manos)m.inert=false}
 return true
}
// ---------- cambio de vista ----------
function pon(m){
 modo=m;body.classList.toggle('enValle',m==='valle');$('valle').hidden=m!=='valle';$('explore').hidden=m==='valle';$('dock').hidden=false
 V.cam.activa=m==='valle';C?.duerme(m==='valle');audio.tema(m==='cerca'?'estudio':'valle')
}
let entrando=false
async function acerca(id,lab=false){
 if(entrando)return;entrando=true;const d=selected(id);estado.d=d;M.para()
 V.velo=1;await new Promise(r=>setTimeout(r,calma?0:320))
 C??=cerca({canvas,motor:mot,audio,nota,vuelve(){vuelve()}})
 pon('cerca');body.classList.remove('conFicha')
 await C.elige(d);if(lab)C.inspecciona(true)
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
 const [pide,como]=pedido(),p=pide==='planta'?FLORA[como]:null,d=selected(pide),i=RUTA.indexOf(pide),ventana=Object.keys(VENTANA).find(k=>VENTANA[k]===pide)
 yendo++
 try{
  if(S.abierto)S.dismiss()
  if(pide==='meridiano'){const[,,id]=pedido();document.documentElement.classList.add('llega');if(await baja(como,id))return;document.documentElement.classList.remove('llega')}
  // El periodo que se pide puede ser otro: primero se sale de la vista de cerca.
  if(modo==='cerca'&&!(d&&como))sale()
  await abre(p?p.era:d?d.era:i<0?V.mundo?M.era:1:i)
  if(d&&como)await acerca(d.id,como==='3d')
  else if(p||d)await ve((p||d).id)
  else if(ventana)S.act(ventana)
  else if(VALLES[i]?.regiones.some(r=>r.id===como)){M.cierra();V.asoma(como);M.situa();lugar=como}
  else{M.cierra();setTimeout(()=>{if(!M.tocoAlgo)nota('Acércate y toca un dinosaurio o una planta',5200)},1500)}
 }finally{yendo--;marca()}
}
// ---------- órdenes ----------
let S
function act(cmd){hace(cmd);marca()}
function hace(cmd){
 const [op,key]=cmd.split(':')
 if(modo==='cerca'&&op!=='open'&&C.act(op,key))return
 if(S.act(op,key)){if(op==='another')return;return}
 switch(op){
 case 'valle':if(S.abierto)S.dismiss();if(modo==='cerca')vuelve();break
 case 'sound':audio.alterna();break
 case 'voz':audio.alterna_voz(key);break
 case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>nota('Pantalla completa no disponible'));break
 case 'hide':limpia();break
 case 'visita':S.dismiss();ve(key);break
 case 'verPlanta':S.dismiss();ve(key);break
 case 'estudia':S.dismiss();acerca(key,true);break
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
 case 'cenital':case 'pie':M.para();M.vista(op);break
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
 if(M)marca()
 if(que==='ficha'){if(!M?.tour)audio.calla();if(x){audio.toca(x.tipo==='planta'?2:1);if(x.tipo==='dino')estado.d=selected(x.id)}}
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
 if(modo!=='cerca')return
 if(e.key==='ArrowLeft')act('prev');if(e.key==='ArrowRight')act('next')
 const t={r:'call',c:'comida',v:'cola',x:'rocas'}[e.key.toLowerCase()];if(t&&(!C.lab||t==='call'))act(t)
})
// Con ratón, el nombre aparece al pasar por encima.
let hoverT=0
canvas.addEventListener('pointermove',e=>{
 if(modo!=='valle'||e.pointerType!=='mouse'||performance.now()-hoverT<110)return
 hoverT=performance.now();const n=!e.buttons&&M.listo&&M.sobre(e.clientX,e.clientY),t=$('tag')
 canvas.style.cursor=n?'pointer':'';if(!n)return void(t.style.display='none')
 t.style.cssText='display:block;left:'+Math.min(e.clientX+16,innerWidth-200)+'px;top:'+(e.clientY-42)+'px';t.innerHTML='<span class="dotTag">'+n+'</span>'
})
canvas.addEventListener('pointerleave',()=>$('tag').style.display='none')
let last=0,alterno=0,tic=0
function loop(ms){
 requestAnimationFrame(loop)
 const dt=Math.min((ms-last)/1000,.185)
 if(S.abierto||document.hidden){last=ms;return}
 if(modo==='cerca'){last=ms;return C.cuadro(dt)}
 // Si nadie toca nada por un minuto, dibuja la mitad de los cuadros y ahorra batería.
 if(V.cam.ocio>60&&!M.tour&&(alterno^=1))return
 last=ms;V.anima(dt);M.cuadro(dt)
 if((tic+=dt)>.25){tic=0;audio.update(false,body.classList.contains('night'),ms/1000)}
}
function boot(){
 try{mot=motor(canvas)}catch(e){
  console.error(e);$('viaje').innerHTML='<strong>Mesozoico</strong><p>Para recorrer el valle, abre esta página en un navegador con WebGL 2 y aceleración gráfica.</p>'+ext('Volver al museo',museum);return
 }
 V=valle({...mot,lienzo:canvas,nivel:nivelDeEquipo(mot.R.getContext()),calma,avisa:deValle,alTocar:(x,y)=>{if(!S.abierto&&M.listo)M.toca(x,y)}})
 M=mirador({V,lienzo:canvas,nota,avisa:deValle,escucha:audio.boton})
 S=salon({estado:()=>estado,guardados:()=>C?.guardados()||[],alAbrir(){M.para();cabeza();marca()},alCerrar(){cabeza();last=performance.now();marca()}})
 $('app').insertAdjacentHTML('beforeend','<button id="return" hidden class="glass back" data-go="hide">'+I(ArrowLeft,16)+'Ver controles</button>')
 cabeza();V.mide();new ResizeObserver(()=>{if(modo==='valle'){V.mide();M.encuadra()}}).observe(canvas)
 sitio().then(visible).then(()=>setTimeout(audio.saluda,700,'saludo','mesozoico')).catch(e=>{console.error(e);$('viaje').innerHTML='<strong>Mesozoico</strong><p>No se pudo preparar el valle. Revisa tu conexión y vuelve a abrir la página.</p>'+ext('Volver al museo',museum)})
 requestAnimationFrame(loop)
}
// De regreso con «atrás», el navegador puede devolver la página tal como quedó: sin velo y sin pausa.
addEventListener('pageshow',e=>{if(!e.persisted)return;last=performance.now();if(M?.listo){$('viaje').hidden=true;V.velo=0}})
globalThis.meso={get V(){return V},get M(){return M},get C(){return C},get S(){return S},get modo(){return modo},audio,act}
boot()
