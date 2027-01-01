// Lo que alguien encontró a ojo: cada falla que se corrigió deja aquí su prueba.
//   node pruebas/hallazgos.mjs come|comeCel|cambios
import {sala,assert,delay} from './base.mjs'
const parte=process.argv[2]||'cambios',cel=parte==='comeCel'
const s=await sala(parte==='cambios'?'jurasico':'stegosaurus/cerca',cel?{w:390,h:844,extra:{isMobile:true,hasTouch:true}}:{w:1366,h:768}),{p,errores,cierra,act,espera}=s
const cerca=async id=>{await p.evaluate(id=>{location.hash='#'+id+'/cerca'},id);await espera(id=>meso.modo==='cerca'&&meso.C.d?.id===id&&meso.C.taller.an?.id===id&&meso.C.taller.mundo&&document.getElementById('viaje').hidden,id)}
// Adelanta la vista de cerca sin esperar: n cuadros de dt segundos.
const pasa=(n,dt)=>p.evaluate((n,dt)=>{for(let i=0;i<n;i++)meso.C.cuadro(dt)},n,dt)
try{
 if(parte!=='cambios'){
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
    C.act('comida');let come=false;for(let i=0;i<150&&!come;i++){C.cuadro(.033);come=!!g.comida?.f}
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
