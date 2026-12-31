// Quien baja desde el mapa de Meridiano llega directo al paisaje: nunca ve la pantalla de carga.
import fs from 'node:fs'
import {VALLES} from '../src/valles.js'
import {launch,assert,delay,direccion} from './base.mjs'
const RUTA=['triasico','jurasico','cretacico','cretacico-temprano']
for(const v of VALLES)for(const r of v.regiones){
 assert(r.mira>=0,r.id+' no dice desde dónde se mira')
 for(const [cola,tope] of[['',200],['-v',130]]){const f='docs/llegada/'+r.id+cola+'.webp';assert(fs.existsSync(f),'falta '+f+': node taller/llegadas.mjs '+r.id);assert(fs.statSync(f).size<tope*1000,f+' pesa de más')}
}
// Vigila cada cuadro desde el primero: qué texto se lee en la pantalla de carga y si el paisaje la cubre.
const vigia=()=>{
 window.malos=[];window.cuadros=0
 const ve=()=>{
  const v=document.getElementById('viaje')
  if(v&&!v.hidden){cuadros++;const e=getComputedStyle(v);if([...v.children].some(x=>x.getClientRects().length))malos.push('texto: '+v.innerText.slice(0,40));if(+e.opacity>.02&&!e.backgroundImage.includes('llegada/'))malos.push('fondo de carga')}
  requestAnimationFrame(ve)
 };requestAnimationFrame(ve)
}
async function prueba(w,h,extra,calma){
 const {p,errores,cierra}=await launch(w,h,1,extra)
 const lista=()=>p.waitForFunction(()=>window.meso?.M?.listo&&document.getElementById('viaje').hidden&&!document.documentElement.className,{timeout:30000})
 const ve=()=>p.evaluate(()=>window.meso?[location.hash.slice(1),meso.M.era,meso.M.zona.id,meso.M.ficha?.id||'',meso.modo].join(' '):document.title)
 const abre=async h=>{await p.goto('data:text/html,<title>antes</title>antes');await p.goto(direccion+'?nivel=0#'+h,{waitUntil:'domcontentloaded'});await lista();await delay(150)}
 try{
  await p.evaluateOnNewDocument(vigia);if(calma)await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  // A Fauna: frente al animal, con su ficha y con su dirección de siempre.
  await abre('meridiano/hellcreek/triceratops');await p.waitForFunction(()=>meso.M.ficha,{timeout:5000});await delay(200)
  assert.equal(await ve(),'triceratops 2 hellcreek triceratops valle')
  const [malos,cuadros,quietos]=await p.evaluate(()=>[malos,cuadros,[...document.querySelectorAll('[inert]')].length])
  assert.deepEqual(malos,[],'se vio la pantalla de carga');assert(cuadros>2);assert.equal(quietos,0,'los controles se quedaron apagados')
  await p.waitForFunction(()=>!meso.V.cam.volando,{timeout:9000});const cerca=await p.evaluate(()=>{const q=meso.V.sel.q,a=meso.V.cam.actual;return Math.hypot(q.x-a.x,q.z-a.z)});assert(cerca<4,'la cámara no llegó con el animal')
  // Un solo «atrás» regresa al mapa.
  await p.evaluate(()=>history.back()).catch(()=>{});await delay(900);assert.equal(await ve(),'antes','«atrás» no regresa al mapa')
  // A Ambiente: el paisaje de la región, con una dirección que se puede guardar.
  for(const [n,id] of[[1,'morrison'],[3,'yixian']]){
   await abre('meridiano/'+id);assert.equal(await ve(),RUTA[n]+'/'+id+' '+n+' '+id+'  valle');assert.deepEqual(await p.evaluate(()=>malos),[])
   const lejos=await p.evaluate(()=>{const r=meso.V.mundo.v.regiones.find(r=>r.id===meso.M.zona.id),a=meso.V.cam.actual;return Math.hypot(r.x-a.x,r.z-a.z)});assert(lejos<1,'no mira a su región')
  }
  await abre('cretacico-temprano/yixian');assert.equal(await ve(),'cretacico-temprano/yixian 3 yixian  valle','la dirección de una región')
  // Al irse de la región, la dirección vuelve a ser la del periodo.
  await p.evaluate(()=>meso.act('mira:iguanodon'));await p.waitForFunction(()=>meso.M.zona.id==='bernissart',{timeout:9000});await p.evaluate(()=>meso.act('cierra'));await delay(400);assert.match(await ve(),/^cretacico-temprano 3 bernissart/)
  assert.deepEqual(errores,[])
  // Una región que no existe no tiene foto y abre el valle de siempre.
  await abre('meridiano/atlantida/triceratops');assert.match(await ve(),/^jurasico 1 /)
  assert.deepEqual(errores.filter(e=>!/ERR_FILE_NOT_FOUND/.test(e)),[])
 }finally{await cierra()}
}
await prueba(1280,768);await prueba(390,844,{isMobile:true,hasTouch:true},true)
console.log('13 regiones con foto; Fauna y Ambiente llegan sin pantalla de carga, con atrás y con movimiento reducido OK')
process.exit(0)
