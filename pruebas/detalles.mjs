// Fallas que ya pasaron una vez y no deben volver. Junta todas las que encuentre y las dice al final.
import {sala,assert,delay} from './base.mjs'
const cel={isMobile:true,hasTouch:true},mal=[],dice=(ok,que)=>{if(!ok)mal.push(que)}
const con=async(ruta,o,f)=>{const s=await sala(ruta,o);try{await f(s.p,s);assert.deepEqual(s.errores,[])}finally{await s.cierra()}}
const centro=(p,q)=>p.evaluate(q=>{const e=[...document.querySelectorAll(q)].find(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden');if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,libre:!!document.elementFromPoint(x,y)?.closest(q)}},q)
const noche=p=>p.evaluate(()=>{let n;meso.V.S.traverse(o=>{const u=o.material?.uniforms;if(u?.noche&&u.fugaz)n=u.noche.value});return [n,document.body.classList.contains('night')]})
const deCerca=p=>p.waitForFunction(()=>meso.modo==='cerca'&&meso.C?.listo,{timeout:20000})
// Botones que se quedan chicos para el dedo.
const chicos=(p,q,min=40)=>p.evaluate((q,min)=>[...document.querySelectorAll(q)].filter(b=>b.offsetWidth&&getComputedStyle(b).visibility!=='hidden').map(b=>{const r=b.getBoundingClientRect();return [b.dataset.go,Math.round(r.width),Math.round(r.height)]}).filter(x=>Math.min(x[1],x[2])<min).map(x=>x.join(' ')),q,min)
// Botones que se enciman.
const encima=(p,q)=>p.evaluate(q=>{const L=[...document.querySelectorAll(q)].filter(b=>b.offsetWidth&&getComputedStyle(b).visibility!=='hidden').map(b=>[b.dataset.go,b.getBoundingClientRect()]),m=[];L.forEach(([a,r],i)=>L.slice(i+1).forEach(([b,s])=>{if(r.left<s.right-1&&r.right>s.left+1&&r.top<s.bottom-1&&r.bottom>s.top+1)m.push(a+'/'+b)}));return m},q)
const BOTONES='#weather button,#juega button,#motion button,#heading button'
await Promise.all([
 (async()=>{
  // En vertical, la hora cambia con el dedo.
  await con('jurasico',{w:390,h:844,extra:cel},async p=>{
   const horas=[];for(let i=0;i<3;i++){const c=await centro(p,'#mando [aria-label="Hora del día"] .circle');await p.touchscreen.tap(c.x,c.y);await delay(900);horas.push((await noche(p))[1])}
   dice(horas.includes(true)&&horas.at(-1)===false,'en vertical no se puede cambiar la hora del valle: '+horas)
   // Un aviso abierto se quita al empezar una misión.
   await p.evaluate(()=>{const [a,b]=meso.V.mundo.M;meso.M.escena({a:a.ind[0],b:b.ind[0],texto:'Dos manadas se encuentran',pista:'juego'})});await delay(200);dice(await p.$('#escena:not([hidden])'),'el aviso de prueba no salió')
   await p.evaluate(()=>meso.act('reto'));await delay(200);dice(!await p.$('#escena:not([hidden])'),'el aviso de un encuentro sigue ahí durante la misión')
   // Al terminar, la misión propone el periodo que sigue en el tiempo.
   await p.evaluate(()=>{for(let i=0;i<5;i++){const m=meso.M.reto.L[meso.M.reto.i];meso.act((m.dino?'mira:':'planta:')+(m.dino||m.planta));meso.act('retoSigue')}});const va=await p.$eval('#reto [data-go^="era:"]',e=>e.dataset.go);dice(va==='era:3','después del Jurásico, la misión manda a '+va)
  })
  await con('catalogo',{w:320,h:568,extra:cel},async p=>{
   await p.waitForSelector('.catalogCard');await delay(600);const r=await p.evaluate(()=>Math.max(...[...document.querySelectorAll('.catalogCard')].map(e=>e.getBoundingClientRect().right))-document.querySelector('#gallery').parentElement.getBoundingClientRect().right);dice(r<=1,'a 320 px las tarjetas de «Dinosaurios» se salen '+r+' px')
  })
 })(),
 (async()=>{
  // La noche de la vista de cerca se queda allá.
  await con('triceratops/cerca',{w:1024,h:768},async(p,{clic})=>{
   await deCerca(p);await clic('night',900);await clic('valle');await p.waitForFunction(()=>meso.modo==='valle'&&meso.M.ficha);await delay(900);const [n,b]=await noche(p);dice(!b,'al volver de noche, el valle sigue con sonidos de noche');dice(n<.1,'al volver de noche, el valle queda con cielo y luz de noche: '+n)
   // Con una ficha abierta, el aviso se puede tocar entero.
   for(const w of [1024,1280,1366,1440]){
    await p.setViewport({width:w,height:768});await delay(500);await p.evaluate(()=>{const [a,b]=meso.V.mundo.M;meso.M.escena({a:a.ind[0],b:b.ind[0],texto:'Un Tyrannosaurus sigue de cerca a la manada',pista:'frente'})});await delay(600)
    for(const q of ['#escena [data-go=veEscena] i','#escena [data-go=cierraEscena]'])dice((await centro(p,q))?.libre,`a ${w} px, algo tapa ${q} con la ficha abierta`)
   }
   await clic('period:2').catch(()=>clic('period'));dice(!/\b1 plantas/.test(await p.evaluate(()=>document.body.innerText)),'dice «1 plantas»')
  })
  // Desde el 3D se compara al animal que se está viendo.
  await con('stegosaurus/3d',{w:1280,h:768},async(p,{clic,txt})=>{
   await deCerca(p);await p.waitForSelector('#file h2');await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>meso.C.listo&&document.querySelector('#file h2')?.textContent!=='Stegosaurus',{timeout:15000});const quien=await txt('#file h2');await clic('match',500);const c=await p.$eval('#cmp0',e=>e.selectedOptions[0].textContent);dice(c.includes(quien),`en el 3D de ${quien} se compara a ${c}`)
  })
 })(),
 (async()=>{
  // Arrastrar desde una etiqueta mueve el valle; tocarla abre su ficha.
  for(const movil of [true,false])await con('jurasico',{w:movil?320:1280,h:movil?568:768,extra:movil?cel:{}},async p=>{
   const hay=()=>p.waitForFunction(()=>[...document.querySelectorAll('.rotulo:not(.fuera)')].some(e=>getComputedStyle(e).visibility==='visible'&&+e.style.opacity>.8),{timeout:8000}).catch(()=>0)
   await p.waitForFunction(()=>!meso.V.cam.volando,{timeout:15000});if(!movil)await p.evaluate(()=>{const {x,z}=meso.V.busca('brachiosaurus').ind[0];meso.V.cam.vuela({x,z,d:90},.5)});await delay(900);await hay()
   const c=await centro(p,'.rotulo:not(.fuera)'),yo=()=>p.evaluate(()=>[meso.V.cam.meta.x,meso.V.cam.meta.z,meso.M.ficha?.id||'']),a=await yo(),de=movil?'con el dedo':'con el ratón';if(!c)return dice(false,'no hay etiqueta que arrastrar '+de)
   if(movil){await p.touchscreen.touchStart(c.x,c.y);for(let i=1;i<=8;i++){await p.touchscreen.touchMove(c.x-i*8,c.y+i*4);await delay(16)}await p.touchscreen.touchEnd()}else{await p.mouse.move(c.x,c.y);await p.mouse.down();await p.mouse.move(c.x-90,c.y+40,{steps:8});await p.mouse.up()}
   await delay(400);const b=await yo();dice(Math.hypot(a[0]-b[0],a[1]-b[1])>1,'arrastrar desde una etiqueta no mueve el valle '+de);dice(!b[2],'arrastrar desde una etiqueta abrió una ficha '+de)
   // Después de arrastrar, Enter sobre una etiqueta la abre a la primera.
   if(!movil){await hay();await p.evaluate(()=>[...document.querySelectorAll('.rotulo:not(.fuera)')].find(e=>getComputedStyle(e).visibility==='visible').focus());await p.keyboard.press('Enter');await delay(500);dice((await yo())[2],'tras arrastrar, el primer Enter sobre una etiqueta no hace nada');await p.evaluate(()=>meso.act('cierra'));await delay(900)}
   await delay(500);await hay();const d=await centro(p,'.rotulo:not(.fuera)');dice(d?.libre,'tras arrastrar no queda una etiqueta que tocar '+de);if(d?.libre){if(movil)await p.touchscreen.tap(d.x,d.y);else await p.mouse.click(d.x,d.y);await delay(500);dice((await yo())[2],'tocar una etiqueta ya no abre su ficha '+de)}
  })
  // De cerca y en 3D, los botones se alcanzan con el dedo y no se enciman.
  for(const [w,h] of [[390,844],[320,568],[844,390]])await con('stegosaurus/cerca',{w,h,extra:cel},async p=>{
   await deCerca(p);await delay(500);let m=await chicos(p,BOTONES+',#dock .row>.circle');dice(!m.length,`${w}×${h}, de cerca, botones chicos: ${m}`);m=await encima(p,BOTONES);dice(!m.length,`${w}×${h}, de cerca, botones encimados: ${m}`)
   await p.evaluate(()=>meso.act('open'));await p.waitForSelector('#file h2');await delay(600);m=await chicos(p,'.labTop button,.labBottom button,#file .circle');dice(!m.length,`${w}×${h}, en 3D, botones chicos: ${m}`)
   if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/mz3d-${w}.png`})
  })
  // Donde el navegador no tiene pantalla completa, no hay un botón que no haga nada.
  await con('',{w:390,h:844,extra:cel,antes:()=>{delete Element.prototype.requestFullscreen}},async p=>dice(!await p.evaluate(()=>[...document.querySelectorAll('[data-go=fullscreen]')].some(b=>b.offsetWidth)),'hay un botón de pantalla completa que no hace nada'))
 })(),
 // El encabezado cabe en todos los anchos: nada se encima ni se corta, y «Guía» se alcanza.
 con('',{w:1920,h:1000},async p=>{for(const movil of [false,true])for(const w of movil?[320,360,390,412,600,768]:[1920,1366,1280,1181,1180,1024,900,768]){
  await p.setViewport({width:w,height:movil?800:768,isMobile:movil,hasTouch:movil});await p.waitForFunction(()=>window.meso?.M?.listo&&document.getElementById('viaje').hidden,{timeout:30000});await delay(250)
  const r=await p.evaluate(()=>{const L=[...document.querySelectorAll('#header .brand,#header .site,#header nav button,.top-actions button')].filter(e=>e.offsetWidth).map(e=>[e.dataset.go||e.className,e.getBoundingClientRect()]),m=[];L.forEach(([a,r],i)=>{if(r.left<0||r.right>innerWidth+.5)m.push(a+' se sale');L.slice(i+1).forEach(([b,s])=>{if(r.left<s.right-1&&r.right>s.left+1&&r.top<s.bottom-1&&r.bottom>s.top+1)m.push(a+' sobre '+b)})});const g=document.querySelector('#header [data-guia=boton]')?.getBoundingClientRect();if(!g||Math.min(g.width,g.height)<(matchMedia('(pointer:coarse)').matches?44:32))m.push('Guía no se alcanza '+(g?g.width+'×'+g.height:'(no está)'));return m});dice(!r.length,`encabezado a ${w} px${movil?', con dedo':''}: ${r}`)
  if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/mzcab-${movil?'m':'p'}${w}.png`,clip:{x:0,y:0,width:w,height:100}})
 }})
])
if(mal.length){console.log(mal.map(x=>'· '+x).join('\n'));process.exit(1)}
console.log('Hora en vertical, noche, avisos, etiquetas, botones, comparador y encabezado OK')
