// Lo que alguien encontró a ojo: cada falla que se corrigió deja aquí su prueba.
//   node pruebas/hallazgos.mjs come|comeCel|cambios|celular|camara
import {sala,assert,delay,aterriza} from './base.mjs'
const parte=process.argv[2]||'cambios',cel=/cel/i.test(parte)
const s=await sala(parte==='cambios'?'jurasico':parte==='celular'||parte==='camara'?'cretacico':'stegosaurus/cerca',cel?{w:390,h:844,extra:{isMobile:true,hasTouch:true}}:{w:1366,h:768,...(parte==='camara'&&{q:'?nivel=2'})}),{p,errores,cierra,act,espera}=s
const cerca=async id=>{await p.evaluate(id=>{location.hash='#'+id+'/cerca'},id);await espera(id=>meso.modo==='cerca'&&meso.C.d?.id===id&&meso.C.taller.an?.id===id&&meso.C.taller.mundo&&document.getElementById('viaje').hidden,id)}
// Adelanta la vista de cerca sin esperar: n cuadros de dt segundos.
const pasa=(n,dt)=>p.evaluate((n,dt)=>{for(let i=0;i<n;i++)meso.C.cuadro(dt)},n,dt)
try{
 if(parte==='celular'){
  // Con algo elegido, subir y bajar el dedo no lo saca de su lugar ni manda la vista al cielo. Y la ficha se abre chica.
  const mira=()=>p.evaluate(()=>{const s=meso.V.sel,o=s.q||s,C=meso.V.cam.C,g=o.g,v=C.position.clone().set(...(g?[g.x[o.i],g.y[o.i]+g.alto*g.t[o.i]*.5,g.z[o.i]]:[o.x,o.y+o.alto*.5,o.z])).project(C);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,cie:meso.V.cam.actual.cie,ficha:document.getElementById('ficha').getBoundingClientRect().top,cabeza:document.getElementById('header').getBoundingClientRect().bottom}})
  const dedo=async(x,a,b)=>{await p.touchscreen.touchStart(x,a);for(let i=1;i<=8;i++){await p.touchscreen.touchMove(x,a+(b-a)*i/8);await delay(16)}await p.touchscreen.touchEnd()}
  await aterriza(p)
  for(const orden of['planta:laurofila','mira:triceratops']){
   await act(orden,400);await aterriza(p);await delay(700);const q0=await mira(),m=(q0.ficha+q0.cabeza)/2
   assert(q0.ficha>844*.62,`${orden}: la ficha tapa de más: empieza en ${q0.ficha}`);assert(Math.abs(q0.y-m)<60&&Math.abs(q0.x-195)<60,`${orden}: no queda al centro de lo que se ve ${JSON.stringify(q0)}`)
   for(const [a,b] of[[460,180],[460,180],[180,460],[180,460],[460,180]]){await dedo(60,a,b);await delay(260);const q=await mira();assert(q.cie<.02&&Math.hypot(q.x-q0.x,q.y-q0.y)<(orden[0]==='p'?14:70),`${orden}: se fue de su lugar ${JSON.stringify([q0,q])}`)}
   // La hoja se jala hacia arriba para leer y hacia abajo para volver a ver. Mientras, los letreros de las plantas no estorban.
   const jala=async(a,b)=>{await dedo(195,a,b);await delay(600);return p.evaluate(()=>[document.getElementById('ficha').classList.contains('alta'),document.body.classList.contains('conFicha')])}
   assert.deepEqual(await jala(q0.ficha+14,q0.ficha-130),[true,true],orden+': la ficha no creció');assert.deepEqual(await jala((await mira()).ficha+14,q0.ficha-10),[false,true],orden+': la ficha no se hizo chica')
   // Mientras se jala ya se ve su texto, un segundo dedo no la mueve y al soltar no queda a medias.
   {const y=(await mira()).ficha+14,ve=()=>p.evaluate(()=>{const f=document.getElementById('ficha');return [getComputedStyle(f.querySelector('.gancho+*')).visibility,Math.round(f.getBoundingClientRect().height),f.style.cssText]});const a=await ve();await p.touchscreen.touchStart(195,y);for(let i=1;i<=6;i++){await p.touchscreen.touchMove(195,y-i*12);await delay(16)}
    await p.evaluate(()=>{const f=document.getElementById('ficha'),q=(t,y)=>f.dispatchEvent(new PointerEvent(t,{pointerId:77,pointerType:'touch',isPrimary:false,clientX:60,clientY:y,bubbles:true}));q('pointerdown',700);q('pointermove',300);q('pointerup',300)});const b=await ve();assert(b[0]==='visible'&&b[1]>a[1]+30&&b[1]<a[1]+90,orden+': la ficha crece vacía o brinca: '+JSON.stringify([a,b]))
    await p.touchscreen.touchMove(195,y);await p.touchscreen.touchEnd();await delay(600);const c=await ve();assert(c[1]===a[1]&&!c[2]&&c[0]==='hidden',orden+': la ficha quedó a medias: '+JSON.stringify([a,c]))}
   assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.rotulo.hoja:not(.fuera)')].filter(e=>e.style.visibility==='visible'&&+e.style.opacity>.3).length),0,orden+': hay letreros de otras plantas encima')
  }
  // Acostado la ficha va a un lado, completa; al regresar de pie vuelve a estar chica y empieza por el nombre.
  const pon=async(w,h)=>{await p.setViewport({width:w,height:h,isMobile:true,hasTouch:true,deviceScaleFactor:1});await delay(600)},hoja=()=>p.evaluate(()=>{const q=s=>document.querySelector('#ficha '+s),f=document.getElementById('ficha').getBoundingClientRect(),h=q('h2').getBoundingClientRect(),c=q('.fichaCuerpo'),b=q('.acciones').getBoundingClientRect();return {alto:f.height,ancho:f.width,nombre:h.top>=f.top&&h.bottom<=f.bottom,botones:b.top>=f.top&&b.bottom<=f.bottom,lee:getComputedStyle(c).overflowY!=='hidden'&&getComputedStyle(q('.gancho').nextElementSibling).visibility==='visible'}})
  for(const [w,h] of[[667,375],[740,360],[844,390]]){await pon(w,h);await p.evaluate(()=>{document.querySelector('#ficha .fichaCuerpo').scrollTop=0});const q=await hoja();assert(q.lee&&q.nombre&&q.alto>h*.8&&q.ancho<w*.62,`ficha acostada a ${w}×${h}: ${JSON.stringify(q)}`);await p.evaluate(()=>{document.querySelector('#ficha .fichaCuerpo').scrollTop=260})}
  await pon(390,844);const q=await hoja();assert(q.alto>150&&q.alto<330&&q.nombre&&q.botones,'al regresar de pie la ficha quedó mal: '+JSON.stringify(q))
  assert.deepEqual(errores,[]);console.log('Ficha chica que se jala, también al girar el celular, y cámara que no suelta lo elegido, con el dedo')
 }else if(parte==='camara'){
  const cam=()=>p.evaluate(()=>{const c=meso.V.cam;return {az:c.meta.az,x:c.meta.x,z:c.meta.z,cie:c.mirada,sube:c.C.position.y,fija:c.meta.fija}}),quieta=async()=>{await aterriza(p);await delay(900)}
  const arrastra=async(...l)=>{await p.mouse.move(...l[0]);await p.mouse.down();for(const q of l.slice(1))await p.mouse.move(...q,{steps:12});await p.mouse.up();await delay(900)}
  // Viendo al cielo, arrastrar mira alrededor; ida y vuelta deja la mirada igual, y al alejarse se vuelve a ver el valle.
  await aterriza(p);await act('cielo');await quieta();const a=await cam();assert(a.cie>.2,'el telescopio no mira al cielo')
  await arrastra([620,260],[760,260]);const b=await cam();assert(Math.abs(b.az-a.az)>.1&&Math.hypot(b.x-a.x,b.z-a.z)<1,'viendo al cielo, arrastrar no gira: '+JSON.stringify([a,b]))
  await arrastra([620,220],[620,420],[620,220]);const c=await cam();assert(Math.abs(c.cie-b.cie)<.08,'ida y vuelta viendo al cielo: '+JSON.stringify([b,c]))
  for(let i=0;i<7;i++)await act('menos',60);await delay(1500);const d=await cam();assert(d.cie<.01&&d.sube>20&&d.fija<.1,'al alejarse del cielo no se ve el valle: '+JSON.stringify(d))
  // Lo más abajo que llega de lejos: sobre las copas y dentro del terreno, nunca detrás de los cerros ni entre los troncos.
  assert.deepEqual(await p.evaluate(async()=>{const c=meso.V.cam,mal=[],cuadro=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));for(const d of[120,215])for(let i=0;i<8;i++){const az=i*.785;c.pon({x:20,z:14,d,az,inc:-9});await cuadro();const q=c.C.position,e=Math.atan2(q.y,Math.hypot(q.x-20,q.z-14)),orilla=d*Math.sin(.33)/Math.sin(e+.33);if(q.y<36||orilla>240)mal.push([d,az,q.y,orilla].map(Math.round))}return mal}),[],'de lejos, la cámara baja de más')
  // La aguja endereza la vista sin soltar lo elegido.
  await act('mira:triceratops',300);await quieta();await p.click('#giro [data-norte]');await quieta();const n=await p.evaluate(()=>{const s=meso.V.sel,o=s.q||s,C=meso.V.cam.C,m=meso.V.cam.meta;return [meso.M.ficha?.id,Math.hypot(C.position.x-o.x,C.position.z-o.z),m.d,m.fija,Math.abs(Math.sin(m.az))]});assert(n[0]==='triceratops'&&n[1]<n[2]*1.3+4&&n[3]>.9&&n[4]<.05,'la aguja soltó al animal: '+n)
  // «Ver desde arriba» a medio vuelo sube sobre el animal, y el viaje siguiente no regresa a él.
  await act('mira:triceratops',300);await act('cenital',2600);await act('cenital',300);await p.evaluate(()=>meso.V.cam.vuela({x:-90,z:-60,d:60},.5));await quieta();const r=await cam();assert(Math.hypot(r.x+90,r.z+60)<1,'el viaje regresó al animal anterior: '+JSON.stringify(r))
  // En «Ver de cerca», la misma especie crece junto al animal y al fondo, con distinto detalle. Cada grupo usa su alcance: si lo comparten, unas plantas no se dibujan.
  for(const id of['plateosaurus','triceratops']){
   await cerca(id);const r=await p.evaluate(()=>{const mal=[],alc=new Map();for(const g of meso.C.taller.mundo.plantas.B.grupos)for(const k of g.sale)for(const o of k.mallas){const t=o.material.uniforms?.tramo?.value.toArray();if(!t)continue;if(t.some((x,i)=>Math.abs(x-k.tramo[i])>1e-3*Math.max(1,x)))mal.push([k.l,t,k.tramo]);if(!k.l)alc.set(g.E,new Set([...(alc.get(g.E)||[]),t[3].toFixed(2)]))}return {mal:mal.slice(0,3),dos:[...alc.values()].filter(l=>l.size>1).length}})
   assert.deepEqual(r.mal,[],id+': hay plantas que no se dibujan');if(id==='plateosaurus')assert(r.dos>0,'ninguna especie está cerca y al fondo: la prueba ya no dice nada')
  }
  assert.deepEqual(errores,[]);console.log('Cielo que gira y regresa, aguja que no suelta y plantas del rincón completas')
 }else if(parte!=='cambios'){
  const todos=await p.evaluate(()=>meso.V.era===undefined?null:[...document.querySelectorAll('#strip .mini')].length)
  assert(todos>3)
  const {default:lista}=await import('../src/valles.js').then(m=>({default:m.VALLES.flatMap(v=>v.manadas.map(m=>m.id))}))
  const sin=[],cuello=[],ids=[...new Set(lista)]
  for(const id of ids){
   await cerca(id);await delay(260)
   const r=await p.evaluate(()=>{
    const C=meso.C,g=C.taller,an=g.an;C.cuadro(.016)
    // El suelo avanza junto con las plantas.
    const antes=g.mundo.piso.position.x;for(let i=0;i<40;i++)C.cuadro(.033);const suelo=g.mundo.piso.position.x-antes
    // La comida llega a la boca.
    C.act('comida');let come=false;for(let i=0;i<260&&!come;i++){C.cuadro(.033);come=!!g.comida?.f}
    // Aunque el equipo vaya lento y a 1.5×, el cuello no se tuerce.
    C.act('rate');let tuerce=0;for(let i=0;i<70;i++){C.cuadro(.05);for(const b of[...Object.entries(an.H)].filter(([k])=>/^cuello|^cabeza/.test(k)).map(x=>x[1]))tuerce=Math.max(tuerce,2*Math.acos(Math.min(1,Math.abs(b.quaternion.w))))}
    // La cabeza cabe en la pantalla mientras camina.
    let orilla=0;const v=an.raiz.position.clone();for(let i=0;i<60;i++){C.cuadro(.05);v.set(an.D.cabeza.e*.95,0,0).applyMatrix4(an.H.cabeza.matrixWorld).project(g.cam);orilla=Math.max(orilla,v.x)}
    C.act('rate');C.act('rate');return {suelo,come,tuerce,orilla}})
   assert(r.orilla<.99,`${id}: la cabeza se sale de la pantalla (${r.orilla.toFixed(2)})`)
   assert(r.suelo<-.2||r.suelo>20,`${id}: el suelo no avanza (${r.suelo.toFixed(2)})`)
   if(!r.come)sin.push(id);if(!(r.tuerce<1.3))cuello.push(id+' '+r.tuerce.toFixed(2))
  }
  assert.deepEqual(sin,[],'no comieron');assert.deepEqual(cuello,[],'cuello torcido')
  assert.deepEqual(errores,[]);console.log(`${ids.length} animales comen, pisan un suelo que avanza, no se tuercen y caben en la pantalla`)
 }else{
  // Desde «Observación» se puede pasar a animales de otro periodo.
  await act('estudia:parasaurolophus');await espera(()=>meso.C?.lab&&meso.C.d.id==='parasaurolophus'&&meso.C.taller.an?.id==='parasaurolophus')
  for(let i=0;i<2;i++){await act('next');const id=await p.evaluate(()=>meso.C.d.id);await espera(id=>meso.C.taller.an?.id===id,id);assert(await p.evaluate(()=>!!meso.C.taller.an.raiz.parent),id+' no se ve en el visor')}
  // Regresar al valle antes de que llegue el animal no deja plantas prestadas de un valle que ya se cerró.
  await cerca('stegosaurus');await act('choose:brachiosaurus');await act('valle');await espera(()=>meso.modo==='valle'&&meso.M.listo)
  await act('era:3');await espera(()=>meso.M.listo&&meso.V.era===3&&document.getElementById('viaje').hidden);await act('era:1');await espera(()=>meso.M.listo&&meso.V.era===1&&document.getElementById('viaje').hidden)
  await cerca('brachiosaurus');assert(await p.evaluate(()=>meso.C.taller.mundo.de===meso.V.mundo),'el paisaje es de un valle que ya se cerró')
  // Dos direcciones seguidas: manda la última.
  await p.evaluate(()=>{location.hash='#triceratops/cerca'});await delay(500);await p.evaluate(()=>{location.hash='#stegosaurus/cerca'})
  await espera(()=>meso.modo==='cerca'&&meso.C.d.id==='stegosaurus'&&meso.C.taller.an?.id==='stegosaurus'&&meso.V.era===1&&meso.C.taller.mundo?.de===meso.V.mundo)
  // Interrumpir la carga de un periodo no deja su césped en el valle siguiente.
  const pasto=()=>p.evaluate(()=>{let n=0;meso.V.S.traverse(o=>{if(o.material?.uniforms?.centro||o.userData?.cesped)n++});return [n,meso.V.mundo.C.length,meso.V.mundo.C.filter(c=>c.malla.parent).length]})
  await p.evaluate(()=>{location.hash='#cretacico'});await delay(900);await p.evaluate(()=>{location.hash='#triasico'});await espera(()=>meso.V.era===0&&meso.M.listo&&!meso.C?.lab&&document.getElementById('viaje').hidden)
  const mallas=await p.evaluate(()=>{const C=meso.V.mundo.C.map(c=>c.malla),g=C[0].material;return meso.V.S.children.filter(o=>o.isMesh&&o.material.type===g.type&&o.geometry.isInstancedBufferGeometry&&o.geometry.instanceCount>1000&&!C.includes(o)&&C.some(c=>Object.keys(c.geometry.attributes).join()===Object.keys(o.geometry.attributes).join())).length})
  assert.equal(mallas,0,`quedó césped de otro periodo (${await pasto()})`)
  // El aviso de un valle se va con él.
  await p.evaluate(()=>{const M=meso.V.mundo.M;meso.M.escena({texto:'prueba',a:{d:M[0].d},b:{d:M[0].d},pista:'juego'})});await act('era:3');await espera(()=>meso.M.listo&&meso.V.era===3);assert(await p.evaluate(()=>document.getElementById('escena').hidden),'el aviso del otro periodo sigue')
  // Sin red, avisa y se queda con el animal que sí se ve; si no hay ninguno, regresa al valle.
  await cerca('ankylosaurus');await p.evaluate(()=>{globalThis.MESO_RAIZ=globalThis.MESO_LIGEROS='no-hay/'})
  const avisa=()=>espera(()=>/No se pudo cargar/.test(document.getElementById('message').textContent)&&!document.getElementById('message').hidden)
  await act('choose:edmontosaurus');await avisa();assert.equal(await p.evaluate(()=>meso.C.d.id+document.querySelector('#identity h1').textContent),'ankylosaurusAnkylosaurus');assert.equal(await p.evaluate(()=>location.hash),'#ankylosaurus/cerca')
  await act('valle');await espera(()=>meso.modo==='valle'&&meso.M.listo);await delay(4300);await p.evaluate(()=>{document.getElementById('message').textContent='';location.hash='#pachycephalosaurus/cerca'});await avisa();await espera(()=>meso.modo==='valle'&&!meso.V.cam.volando)
  // Si la tarjeta de video se reinicia, la sala se vuelve a cargar en el mismo lugar.
  const carga=p.waitForNavigation({timeout:15000});await p.evaluate(()=>{const x=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),300)});await carga
  await p.waitForFunction(()=>globalThis.meso?.V?.era===2&&document.getElementById('viaje').hidden,{timeout:20000})
  assert.deepEqual(errores.filter(e=>!/ERR_FAILED|ERR_FILE_NOT_FOUND|CONTEXT_LOST|Context Lost|Failed to (load|fetch)/i.test(e)),[])
  console.log('Visor de otro periodo, regresos a media carga, avisos, sin red y reinicio de la tarjeta OK')
 }
}finally{await cierra()}
