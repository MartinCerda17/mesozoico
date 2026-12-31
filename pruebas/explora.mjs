// El valle: tocar animales y plantas, cambiar de periodo, misión, recorrido, caminar y hora del día.
import {sala,assert,delay} from './base.mjs'
import {groups} from '../src/atlas.js'
const {p,clic,act,n,txt,espera,quieta,errores,cierra}=await sala()
const abre=t=>espera(t=>document.querySelector('#ficha:not([hidden]) h2')?.textContent===t,t)
// La primera imagen de cada valle tiene dinosaurios, y las flechas de la orilla solo señalan a los que no se ven.
const llegada=async()=>{
 await quieta();await delay(1200)
 const {manadas,flechas,completos}=await p.evaluate(()=>{
  const V=meso.V,y0=document.getElementById('header').offsetHeight+40,y1=document.getElementById('dock').getBoundingClientRect().top-40,f=innerHeight*.5/Math.tan(V.cam.C.fov*Math.PI/360)
  return {manadas:V.mundo.M.map(m=>({id:m.d.id,n:m.ind.filter(q=>{const s=V.pantalla(q.x,q.y+q.alto*.5,q.z);return s.ve&&s.x>40&&s.x<innerWidth-40&&s.y>y0&&s.y<y1&&q.L*f/V.cam.C.position.distanceTo({x:q.x,y:q.y,z:q.z})>90}).length})),
   // De la manada que recibe: cuántos caben completos, de cabeza a cola, entre el título y la línea del tiempo.
   completos:V.busca(V.mundo.v.llega).ind.filter(q=>{const c=Math.cos(q.rumbo),s=-Math.sin(q.rumbo);return [[q.x+c*q.L*.4,q.y+q.alto,q.z+s*q.L*.4],[q.x-c*q.L*.5,q.y+q.alto*.4,q.z-s*q.L*.5]].every(e=>{const p=V.pantalla(...e);return p.ve&&p.x>0&&p.x<innerWidth&&p.y>y0-40&&p.y<y1+40})}).length,
   flechas:[...document.querySelectorAll('.rotulo.fuera')].filter(e=>e.style.visibility==='visible'&&+e.style.opacity>.5).map(e=>e.dataset.go.slice(5))}
 })
 assert(manadas.some(m=>m.n>1),'al llegar no se ve ninguna manada: '+JSON.stringify(manadas));assert(flechas.length,'nada señala a las otras manadas');assert(completos>1,'la manada que recibe no se ve completa: '+completos)
 for(const m of manadas)assert(!m.n||!flechas.includes(m.id),'una flecha manda a buscar a '+m.id+', que ya está a la vista')
}
try{
 assert.equal(await p.evaluate(()=>meso.M.era),1);assert.equal(await n('.mini'),groups[1].length);assert.equal(await n('.rotulo'),groups[1].length)
 await llegada()
 // Un clic sobre el animal abre su ficha.
 const punto=await p.evaluate(()=>{const q=meso.V.busca('diplodocus').ind[0];meso.V.pausa=true;meso.V.cam.pon({x:q.x,z:q.z,d:58,az:0,inc:.5});return new Promise(r=>setTimeout(()=>{const s=meso.V.pantalla(q.x,q.y+q.alto*.45,q.z);r([s.x,s.y])},400))})
 await p.mouse.click(...punto);await abre('Diplodocus');await espera(()=>location.hash==='#diplodocus');assert.equal(await n('.mini .visto'),1)
 await p.keyboard.press('Escape');assert.equal(await p.$('#ficha:not([hidden])'),null)
 // Un clic sobre una planta abre la suya.
 // Los animales caminan a su aire: si uno tapa la planta, se le busca otro lado.
 const mata=await p.evaluate(async()=>{
  const e=meso.V.ejemplar('cicadeoidea')
  for(let i=0;i<8;i++){
   meso.V.cam.pon({x:e.x,z:e.z,d:7,az:.6+i*.785,inc:.5});let a,s={x:0,y:0}
   do{a=s;await new Promise(r=>setTimeout(r,150));s=meso.V.pantalla(e.x,e.y+e.alto*.4,e.z)}while(Math.hypot(s.x-a.x,s.y-a.y)>.5)
   if(meso.V.toca(s.x,s.y)?.id==='cicadeoidea')return [s.x,s.y]
  }
 });assert(mata,'ningún lado deja tocar la planta')
 await p.mouse.click(...mata);await abre('Cycadeoidea')
 assert.equal(await n('.solapas [aria-pressed=true][data-go="solapa:plantas"]'),1)
 await clic('otra');await quieta();await clic('cierra')
 console.log('Llegar y ver a la manada, tocar animales y plantas OK')
 // Cada planta y cada pista existen de verdad en su valle.
 for(const i of [0,1,3,2]){const animales=groups[i].length
  if(await p.evaluate(()=>meso.M.era)!==i){
   // El letrero del viaje cuenta los años hasta los del periodo que se abre, no se queda con los del anterior.
   await p.evaluate(()=>{const v=document.getElementById('viaje'),L=window.anios=[];const f=()=>{if(!v.hidden){const n=+v.querySelector('b').textContent;if(L.at(-1)!==n)L.push(n)}requestAnimationFrame(f)};window.anios.length||f()})
   await clic('era:'+i);await espera(i=>meso.M.era===i&&meso.M.listo&&document.getElementById('viaje').hidden,i);await llegada()
   const [L,dice]=await p.evaluate(()=>[window.anios,+document.getElementById('edad').textContent]),es={0:210,1:150,2:67,3:125}[i];assert.equal(L.at(-1),es,'el letrero terminó en '+L.join(' → '));assert(L.length>4,'los años no corrieron: '+L.join(' → '));assert.equal(dice,es,'el título dice '+dice)
  }
  await clic('solapa:dinos').catch(()=>{});assert.equal(await n('.mini'),animales)
  const faltan=await p.evaluate(()=>{meso.act('solapa:plantas');return [...document.querySelectorAll('.mini')].map(b=>b.dataset.go.split(':')[1]).filter(id=>!meso.V.ejemplar(id))});assert.deepEqual(faltan,[])
 }
 console.log('Todas las plantas tienen un ejemplar en su región OK')
 // Misión completa: un error, una ayuda y cinco hallazgos.
 await clic('reto');assert.equal(await p.evaluate(()=>meso.M.reto.L.length),5)
 for(let i=0;i<5;i++){
  if(!i){await p.evaluate(()=>{const m=meso.M.reto.L[0];meso.act('mira:'+(m.dino==='triceratops'?'ankylosaurus':'triceratops'))});assert.match(await txt('#reto'),/Sigue buscando/);await clic('retoAyuda')}
  await p.evaluate(()=>{const m=meso.M.reto.L[meso.M.reto.i];meso.act((m.dino?'mira:':'planta:')+(m.dino||m.planta))});assert.match(await txt('#reto'),/Lo encontraste/);await clic('retoSigue')
 }
 assert.match(await txt('#reto'),/4 de 5/);await clic('reto')
 // Recorrido: empieza por el más antiguo y se detiene al pedirlo.
 await clic('tour');await abre([...groups[2]].sort((a,b)=>b.age-a.age)[0].name);await clic('tour');assert.equal(await p.evaluate(()=>meso.M.tour),false);await clic('cierra')
 console.log('Misión y recorrido OK')
 // Caminar entre los árboles.
 await clic('pie',900);const a=await p.evaluate(()=>[meso.V.cam.pie.x,meso.V.cam.pie.z]);await p.keyboard.down('w');await delay(900);await p.keyboard.up('w')
 const b=await p.evaluate(()=>[meso.V.cam.pie.x,meso.V.cam.pie.z]);assert(Math.hypot(a[0]-b[0],a[1]-b[1])>.8,'no caminó');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>meso.V.cam.modo),'aire')
 for(const h of['tarde','noche','dia'])await clic('hora:'+h,650)
 await clic('pausa',300);const c=()=>p.evaluate(()=>meso.V.mundo.M.map(m=>m.ind[0].x));const q0=await c();await delay(500);assert.deepEqual(await c(),q0);await clic('pausa')
 await clic('hide');assert(await p.$('body.clean'));await clic('hide')
 await p.keyboard.press('+');await p.mouse.move(600,350);await p.mouse.wheel({deltaY:-300});await p.mouse.down();await p.mouse.move(700,380,{steps:5});await p.mouse.up();await delay(300)
 assert.deepEqual(errores,[]);console.log('Caminar, hora, pausa y cámara OK')
}finally{await cierra()}
