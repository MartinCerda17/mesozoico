// La guía, haciendo cada cosa con ratón o dedo de verdad: cada paso se cumple al hacerlo y nunca solo.
//   raton   el recorrido completo en computadora, y cómo se cierra
//   dedo    lo mismo en un celular · chico   y en el más chico
//   traviesa alguien abre otra cosa a medio paso: no se da por hecho lo que no hizo y el aro le enseña cómo regresar
//   sola    nadie toca nada: ningún paso se cumple solo, se puede regresar y empezar por cualquier capítulo; invitación y #guia
import {sala,assert,delay,direccion} from './base.mjs'
const VE=()=>{
 const t=document.querySelector('.guiaT.ve'),a=document.querySelector('.guiaA.ve'),c=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}
 return {paso:meso.G.paso,hecho:meso.G.hecho,titulo:t?.querySelector('h2').textContent,t:t&&c(t),a:a&&!a.matches('.no')&&+getComputedStyle(a).opacity>.5?c(a):null}
}
const cruza=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
// El recorrido, en orden: qué se hace y qué se señala.
const PASOS=[['Recorre el valle','arrastra'],['Acércate','acerca'],['Toca un dinosaurio','#strip .mini','#strip'],['Míralo de cerca','#ficha [data-go="cerca"]'],['Juega con él','#juega [data-go="comida"]','#juega'],['Que se haga de noche','#weather [data-go="night"]'],['Vuelve al valle','#heading [data-go="valle"]'],['Camina entre ellos','#mando [data-go="pie"]'],['Viaja en el tiempo','#dock [data-go="era:2"]','#dock .geoScale'],['Ahora sigue tú','','#header nav']]
const abre=async(w,h,movil,ruta='')=>{
 const s=await sala(ruta,{w,h,guia:true,extra:{isMobile:movil,hasTouch:movil}}),{p}=s,de=`${w}×${h}`
 // Se toca lo que ya está quieto, como haría una persona: la tarjeta se muda de lugar al abrir una ficha.
 const toca=async q=>{const e=await p.waitForSelector(q,{visible:true,timeout:8000});let b=await e.boundingBox();for(let i=0;i<20;i++){await delay(50);const c=await e.boundingBox();if(!c)break;const ya=Math.hypot(c.x-b.x,c.y-b.y)<.5;b=c;if(ya)break}const x=b.x+b.width/2,y=b.y+b.height/2;if(movil)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)}
 // Un lugar del paisaje sin botones encima, con espacio para arrastrar.
 const libre=()=>p.evaluate(()=>{for(let k=0;k<400;k++){const x=innerWidth*(.1+.75*(k*.618%1)),y=innerHeight*(.2+.55*(k*.383%1));if([[0,0],[-24,0],[24,0],[0,18],[0,-18]].every(([a,b])=>document.elementFromPoint(x+a,y+b)?.id==='jungle'))return [x,y]}})
 const hace={
  async arrastra(){const [x,y]=await libre();if(movil){await p.touchscreen.touchStart(x,y);for(let i=1;i<=10;i++)await p.touchscreen.touchMove(x+i*9,y+i*3);await p.touchscreen.touchEnd()}else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+95,y+35,{steps:8});await p.mouse.up()}},
  async acerca(de=20,a=60){
   const [x,y]=await libre();if(!movil){await p.mouse.move(x,y);for(let i=0;i<4;i++){await p.mouse.wheel({deltaY:-120});await delay(60)}return}
   const c=await p.createCDPSession(),T=(type,d)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:x-d,y,id:1},{x:x+d,y,id:2}]:[]});await T('touchStart',de);for(let i=1;i<=10;i++){await T('touchMove',de+i*(a-de)/10);await delay(16)}await T('touchEnd')}
 }
 const llega=i=>p.waitForFunction(i=>meso.G.paso===i&&document.querySelector('.guiaT.ve .gVa')?.getAttribute('aria-label').startsWith('Paso '+(i+1)+' '),{timeout:9000},i).catch(async()=>assert(false,`${de}: el paso ${i+1} no llegó: `+await p.evaluate(()=>[meso.G.paso,meso.modo,meso.C?.listo,meso.M.ficha?.id,meso.S.abierto,meso.V.cam.volando,document.querySelector('.guiaT')?.className].join())))
 // La tarjeta cabe, lo que señala existe y se ve, y no lo tapa.
 const revisa=async(i,cuando)=>{
  const g=await p.evaluate(VE),[titulo,toque,que=toque]=PASOS[i],n=`${de}, «${titulo}»: `
  assert.equal(g.titulo,titulo);assert(!g.hecho,n+'se cumplió solo'+(cuando||''));assert(g.t.x>=0&&g.t.y>=0&&g.t.x+g.t.w<=w+1&&g.t.y+g.t.h<=h+1,n+'la tarjeta se sale '+JSON.stringify(g.t))
  if(!que||que in hace)return
  assert(g.a,n+'no señala nada');assert(cruza(g.t,g.a)<g.a.w*g.a.h*.12,n+'la tarjeta tapa lo que señala')
  const r=await p.$eval(que,e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});assert(r.w>20&&r.h>20&&cruza(r,{x:0,y:0,w,h})>r.w*r.h*.6,n+'lo que señala no se ve '+JSON.stringify(r));assert(cruza(r,g.a)>r.w*r.h*.6||cruza(r,g.a)>g.a.w*g.a.h*.6,n+'el aro está en otro lado')
 }
 // De cerca y a pie, la tarjeta deja ver al animal.
 const despeja=async i=>{await delay(400);const [t,c,n]=await p.evaluate(()=>['.guiaT','#centro','#identity h1'].map(q=>{const e=document.querySelector(q),r=e.checkVisibility({visibilityProperty:true})?e.getBoundingClientRect():{x:0,y:0,width:0,height:0};return {x:r.x,y:r.y,w:r.width,h:r.height}}));assert(cruza(t,c)<t.w*t.h*.08,`${de}, «${PASOS[i][0]}»: la tarjeta tapa al animal ${JSON.stringify([t,c])}`);assert(!cruza(t,n),`${de}, «${PASOS[i][0]}»: la tarjeta tapa el nombre`)}
 return {...s,de,toca,hace,llega,revisa,despeja}
}
// Cuántos animales se ven enteros en la pantalla, a menos de esos metros y sin la tarjeta encima.
const seVen=(p,m)=>p.evaluate(m=>{const t=document.querySelector('.guiaT').getBoundingClientRect();return meso.V.mundo.M.flatMap(M=>M.ind).filter(q=>{const c=meso.V.pantalla(q.x,q.y+q.alto*.5,q.z);return c.ve&&q.D<m&&!(c.x>t.left&&c.x<t.right&&c.y>t.top&&c.y<t.bottom)}).length},m)
const limpio=p=>p.evaluate(()=>[meso.modo,meso.M.ficha?.id,meso.M.reto,meso.M.tour,meso.S.abierto,meso.V.cam.modo,document.body.classList.contains('night'),meso.G.capas,document.querySelectorAll('.guiaT.ve,.guiaA.ve,.guiaH[open]').length].map(x=>x||'').join())
async function recorre(w,h,movil){
 const {p,de,toca,hace,llega,revisa,despeja,errores,cierra}=await abre(w,h,movil)
 try{
  // La invitación llega sola, cabe y no roba el foco.
  await p.waitForSelector('.guiaI.ve',{timeout:20000});await delay(500);assert(await p.evaluate(()=>document.activeElement===document.body),de+': la invitación robó el foco')
  const r=await p.$eval('.guiaI',e=>{const r=e.getBoundingClientRect(),b=['#dock','#mando','#donde'].map(q=>document.querySelector(q).getBoundingClientRect()).filter(b=>b.left<r.right-1&&b.right>r.left+1&&b.top<r.bottom-1&&b.bottom>r.top+1).length;return [r.left,r.top,innerWidth-r.right,innerHeight-r.bottom,-b]});assert(r.every(x=>x>=0),de+': la invitación se sale o tapa un botón '+r)
  await toca('.guiaI [data-guia=empieza]');assert.equal(await p.evaluate(()=>meso.G.pasos.length),PASOS.length)
  for(let i=0;i<PASOS.length;i++){
   await llega(i);await delay(900);await revisa(i);const [titulo,toque]=PASOS[i]
   if(toque){await (hace[toque]?hace[toque]():toca(toque));await p.waitForFunction(()=>meso.G.hecho,{timeout:7000}).catch(()=>assert(false,`${de}: «${titulo}» no se dio por hecho`));await delay(650)}
   if(!movil&&i>2&&i<6)await despeja(i)
   await toca('.guiaT [data-guia=sigue]')
  }
  // Al terminar quedan el sello y la sala como al llegar.
  await p.waitForFunction(()=>meso.G.hoja);assert(await p.evaluate(()=>JSON.parse(localStorage['museo:guia']).sellos.includes('mesozoico')),de+': no se guardó el sello')
  await p.keyboard.press('Escape');await delay(900);assert.equal(await limpio(p),'valle,,,,,aire,,,',de+': la sala no quedó como al llegar')
  // «Atrás» cierra la hoja y el foco regresa a su botón.
  await toca('#header [data-guia=boton]');await p.waitForFunction(()=>meso.G.hoja);await delay(300);await p.evaluate(()=>history.back());await delay(700);assert.equal(await p.evaluate(()=>meso.G.capas+' '+document.activeElement.dataset.guia+' '+location.hash),'0 boton #cretacico',de+': «atrás» no cerró la guía o el foco se perdió')
  // A media guía, Escape quita la guía y nada más.
  await toca('#header [data-guia=boton]');await toca('.guiaH [data-guia="cap:cerca"]');await llega(3);await delay(700);await p.keyboard.press('Escape');await delay(600);assert.deepEqual(await p.evaluate(()=>[meso.G.capas,meso.M.ficha?.tipo]),[0,'dino'],de+': Escape cerró de más')
  assert.deepEqual(errores,[]);console.log(de+': '+PASOS.length+' pasos hechos '+(movil?'con el dedo':'con el ratón')+', sello, Escape y «atrás» OK')
 }finally{await cierra()}
}
// En un celular de poca altura, al abrir la ficha se lee el nombre y lo que la tarjeta menciona: de pie, los botones y el asa para jalarla; acostado, sus datos.
async function fichaLibre(w,h){
 const {p,de,toca,llega,errores,cierra}=await abre(w,h,true,'jurasico'),ve=()=>p.evaluate(()=>{
  const q=['#ficha h2',...(document.querySelector('#ficha .asa').offsetWidth?['#ficha .asa','#ficha .acciones']:['#ficha .facts'])].map(s=>{const r=document.querySelector(s).getBoundingClientRect();let n=0,v=0;for(let i=1;i<12;i++)for(let j=1;j<6;j++){n++;const e=document.elementFromPoint(r.x+r.width*i/12,r.y+r.height*j/6);if(e?.closest('#ficha'))v++}return v/n});return q})
 try{
  await p.evaluate(()=>meso.G.empieza());await llega(0);await delay(600);for(const i of [1,2]){await toca('.guiaT [data-guia=sigue]');await llega(i);await delay(700)}
  await toca('#strip .mini');await p.waitForFunction(()=>meso.G.hecho,{timeout:7000});await delay(1500);assert.equal(await p.evaluate(()=>document.getElementById('app').scrollTop+scrollY),0,de+': la página se movió para enseñar algo');let v=await ve();assert(v.every(x=>x>.95),`${de}: la tarjeta tapa la ficha de la que habla ${v}`)
  for(const i of [3,4,5,6]){await toca('.guiaT [data-guia=sigue]');await llega(i);await delay(700)}
  await toca('#heading [data-go=valle]');await p.waitForFunction(()=>meso.G.hecho,{timeout:9000});await delay(1500);v=await ve();assert(v.every(x=>x>.95),`${de}: al volver, la tarjeta tapa la ficha ${v}`)
  assert.deepEqual(errores,[]);console.log(de+': la ficha se lee con la tarjeta puesta OK')
 }finally{await cierra()}
}
// Se adelanta, se regresa y abre otra cosa a medio paso.
async function traviesa(){
 const {p,toca,hace,llega,errores,cierra}=await abre(390,844,true,'jurasico'),act=(k,ms=900)=>p.evaluate(k=>meso.act(k),k).then(()=>delay(ms))
 const empieza=async(cap,i)=>{await toca('#header [data-guia=boton]');await toca(`.guiaH [data-guia="${cap}"]`);await llega(i);await delay(700)},sigue=async i=>{await toca('.guiaT [data-guia=sigue]');const t=Date.now();await llega(i);assert(Date.now()-t<1500,`el paso ${i+1} tardó ${Date.now()-t} ms en salir`);await delay(700)}
 // No se dio por hecho, y el aro está sobre ese botón, a la vista y sin la tarjeta encima.
 const falta=async(cuando,que)=>{
  const g=await p.evaluate(VE);assert(!g.hecho,`«${g.titulo}» se dio por hecho al ${cuando}`);if(!que)return assert(!g.a,`«${g.titulo}», al ${cuando}: el aro no señala nada que haga falta`)
  const c=await p.$eval(que,e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}).catch(()=>null);assert(g.a&&c&&c.w&&cruza(c,g.a)>c.w*c.h*.9&&cruza(c,{x:0,y:0,w:390,h:844})>c.w*c.h*.9&&!cruza(g.t,c),`«${g.titulo}», al ${cuando}: el aro no enseña cómo seguir ${JSON.stringify([g.a,c,g.t])}`)
 }
 const X='#ficha [data-go=cierra]'
 try{
  await empieza('empieza',0);await act('mira:stegosaurus');await falta('abrir una ficha',X)
  // El aviso dura poco: se espera desde antes, para que una computadora ocupada no lo pierda.
  const aviso=p.waitForFunction(()=>{const [m,f]=['message','ficha'].map(i=>document.getElementById(i).getBoundingClientRect());return m.height&&[m.bottom,f.top]},{timeout:9000}).then(q=>q.jsonValue())
  await hace.arrastra();await delay(300);await falta('arrastrar junto a la ficha',X)
  const [m,f]=await aviso;assert(m<=f,'el aviso quedó encima de la ficha '+[m,f])
  await toca(X);await delay(900);await act('catalog',600);await falta('abrir el catálogo','#overlay [data-go=dismiss]');await toca('#overlay [data-go=dismiss]');await delay(500)
  await sigue(1);await act('mira:stegosaurus',2600);await toca(X);await delay(2200);await falta('abrir y cerrar una ficha');await hace.acerca(60,15);await delay(700);await falta('juntar los dedos');await hace.acerca(20,60);await p.waitForFunction(()=>meso.G.hecho,{timeout:3000})
  // Después de acercarse a cualquier rincón, el paso de tocar un dinosaurio trae uno a la vista.
  await sigue(2);await delay(2000);assert(await seVen(p,200),'no hay ningún dinosaurio a la vista para tocar');await act('solapa:plantas',400);await falta('cambiar a las plantas','#dock [data-go="solapa:dinos"]');await act('planta:ginkgo-j').catch(()=>{})
  await act('mira:stegosaurus',300);await sigue(3);await toca(X);await delay(800);await falta('cerrar la ficha','#strip');await act('mira:stegosaurus',2600);await act('open',3000);await falta('abrirlo en 3D','.labTop .back');await p.keyboard.press('Escape');await delay(700)
  await empieza('cap:cerca',3);await toca('.guiaT [data-guia=sigue]');await llega(4);await delay(900);await toca('#heading [data-go=valle]');await p.waitForFunction(()=>meso.modo==='valle'&&!document.getElementById('ficha').hidden,{timeout:9000});await delay(900);await falta('volver sin jugar','#ficha [data-go=cerca]')
  await empieza('cap:viaje',7);await act('mira:stegosaurus');await falta('abrir una ficha',X);await toca(X);await delay(700)
  // Aunque lo pida antes de que la cámara llegue, baja frente a la manada.
  await toca('.guiaT [data-guia=sigue]');await llega(8);await delay(700);await toca('.guiaT [data-guia=atras]');await llega(7);await delay(500);await toca('#mando [data-go=pie]');await p.waitForFunction(()=>meso.G.hecho,{timeout:4000});await delay(2600);assert(await seVen(p,70),'al bajar a caminar no se ve ningún animal')
  await p.keyboard.press('Escape');await delay(400);assert.deepEqual(errores,[]);console.log('Quien abre otra cosa a medio paso no se pierde OK')
 }finally{await cierra()}
}
// Con el foco en la tarjeta, las flechas y el «+» mueven el valle de verdad, y Tab lleva a lo que señala.
async function teclado(){
 const {p,llega,errores,cierra}=await abre(1366,768,false,'jurasico'),k=(t,ms)=>p.keyboard.press(t,{delay:ms}),cam=()=>p.evaluate(()=>[meso.V.cam.actual.x,meso.V.cam.actual.z,meso.V.cam.actual.d])
 try{
  await p.focus('#header [data-guia=boton]');await k('Enter');await p.focus('.guiaH [data-guia=empieza]');await k('Enter');await llega(0);await delay(2300)
  const a=await cam();await k('ArrowRight',600);await delay(300);const b=await cam();assert(Math.hypot(a[0]-b[0],a[1]-b[1])>4&&await p.evaluate(()=>meso.G.hecho),'la flecha dio el paso por hecho sin mover el valle, o al revés')
  await k('Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.guia),'sigue');await k('Enter');await llega(1);await delay(400);const c=await cam();await k('+',800);await delay(400);assert((await cam())[2]<c[2]*.85&&await p.evaluate(()=>meso.G.hecho),'«+» no acercó el valle')
  assert.deepEqual(errores,[]);console.log('El recorrido se hace también con teclado OK')
 }finally{await cierra()}
}
// Cinco segundos en cada paso sin tocar nada, y después todos de regreso con «Atrás».
async function espera(cap,desde,hasta,ruta){
 const {p,toca,llega,revisa,errores,cierra}=await abre(1366,768,false,ruta)
 try{
  await toca('#header [data-guia=boton]');await toca(`.guiaH [data-guia="cap:${cap}"]`)
  for(let i=desde;i<=hasta;i++){await llega(i);await delay(5000);await revisa(i,' sin que nadie tocara nada');if(i<hasta)await toca('.guiaT [data-guia=sigue]')}
  for(let i=hasta-1;i>=desde;i--){await toca('.guiaT [data-guia=atras]');await llega(i);await delay(600);await revisa(i,' al regresar')}
  await p.keyboard.press('Escape');await delay(300);assert.deepEqual(errores,[])
 }finally{await cierra()}
}
// Quien dice «Ahora no» ya no la vuelve a ver. #guia abre la hoja, y cerrada la guía no deja relojes andando.
async function invita(){
 const {p,toca,errores,cierra}=await abre(1280,720,false)
 try{
  await p.waitForSelector('.guiaI.ve',{timeout:20000});await toca('.guiaI [data-guia=no]');await delay(300);assert(await p.evaluate(()=>!document.querySelector('.guiaI')&&JSON.parse(localStorage['museo:guia']).no===1))
  const n=await p.evaluate(()=>history.length);await p.evaluate(()=>{location.hash='#guia'});await p.waitForFunction(()=>meso.G.hoja,{timeout:5000});assert.equal(await p.evaluate(()=>location.hash),'#jurasico');assert(await p.evaluate(n=>history.length-n<=2,n),'#guia dejó pasos de más en el historial')
  assert.equal((await p.$$('.guiaH .gPdf a[download]')).length,2);assert.equal((await p.$$('.guiaH tbody tr')).length,7);await p.keyboard.press('Escape');await delay(300)
  // Se cuentan los relojes que se crean y se quitan mientras la guía abre un paso y se cierra.
  await p.evaluate(()=>{const v=window.vivos=new Set,a=setInterval,b=clearInterval;window.setInterval=(...x)=>{const i=a(...x);v.add(i);return i};window.clearInterval=i=>{v.delete(i);b(i)}})
  await toca('#header [data-guia=boton]');await toca('.guiaH [data-guia=empieza]');await p.waitForFunction(()=>meso.G.paso===0&&vivos.size,{timeout:9000});await p.keyboard.press('Escape');await delay(300);assert.equal(await p.evaluate(()=>vivos.size+meso.G.capas),0,'la guía cerrada dejó un reloj andando')
  await p.reload();await p.waitForFunction(()=>window.meso?.M?.listo&&document.getElementById('viaje').hidden,{timeout:30000});await delay(11000);assert.equal(await p.$('.guiaI'),null,'la invitación regresó')
  // Una dirección escrita mientras el valle todavía carga también se atiende.
  for(const d of ['guia','stegosaurus']){await p.goto('about:blank');await p.goto(direccion+'?nivel=0#jurasico',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.meso);await p.evaluate(d=>{location.hash='#'+d},d);await p.waitForFunction(d=>d==='guia'?meso.G.hoja:meso.M.ficha?.id===d,{timeout:20000},d).catch(()=>assert(false,'no se atendió #'+d+' durante la carga'))}
  assert.deepEqual(errores,[]);console.log('Invitación, #guia y relojes OK')
 }finally{await cierra()}
}
const modo=process.argv[2]
if(!modo||modo==='raton')await recorre(1366,768,false)
if(!modo||modo==='dedo')await recorre(390,844,true)
if(!modo||modo==='chico')await recorre(320,568,true)
if(!modo||modo==='ficha')await Promise.all([fichaLibre(390,664),fichaLibre(320,568),fichaLibre(667,375),fichaLibre(844,390)])
if(!modo||modo==='traviesa')await Promise.all([traviesa(),teclado()])
if(!modo||modo==='sola'){await Promise.all([espera('valle',0,2,'triasico'),espera('cerca',3,6,'cretacico'),espera('viaje',7,9,'planta/loto'),invita()]);console.log('Ningún paso se cumple solo, y se puede empezar por cualquier capítulo y regresar OK')}
