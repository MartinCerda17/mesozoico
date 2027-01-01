// «Ver de cerca»: cada animal camina entre las plantas de su región, nada le tapa las patas y al volver no queda nada ocupado.
import {VALLES} from '../src/valles.js'
import {sala,assert,delay} from './base.mjs'
const {p,errores,cierra}=await sala('tyrannosaurus/cerca',{q:'?nivel=0'})
try{
 const vistas=new Set()
 for(const v of VALLES)for(const q of v.regiones){
  const m=v.manadas.find(m=>m.region===q.id);if(!m)continue
  await p.evaluate(id=>{location.hash='#'+id+'/cerca'},m.id)
  await p.waitForFunction((id,lugar)=>meso.modo==='cerca'&&meso.C.d?.id===id&&meso.C.taller.mundo?.lugar===lugar,{timeout:20000},m.id,q.id)
  const r=await p.evaluate(()=>{const M=meso.C.taller.mundo;return {lugar:M.lugar,ids:M.plantas.ids,delante:M.plantas.delante,rio:M.agua.visible}})
  assert(r.ids.length>1,q.id+': casi no hay plantas')
  for(const id of r.ids){const f=v.flora.find(f=>f.id===id);assert(f&&(!f.en||f.en.includes(q.id)),id+' no es de '+q.id)}
  assert(r.delante<.7,`${q.id}: una planta de ${r.delante.toFixed(2)} tapa al animal`);assert.equal(r.rio,(q.seca||0)<=.8,q.id);vistas.add(q.id)
 }
 const libres=()=>p.evaluate(()=>meso.C.taller.R.info.memory.geometries),ida=async()=>{await p.evaluate(()=>{location.hash='#iguanodon/cerca'});await p.waitForFunction(()=>meso.modo==='cerca'&&meso.C.taller.mundo,{timeout:20000});await delay(600);await p.evaluate(()=>{location.hash='#iguanodon'});await p.waitForFunction(()=>meso.modo==='valle'&&!meso.C.taller.mundo,{timeout:20000});await delay(900)}
 await ida();const a=await libres();await ida();await ida();const b=await libres();assert(b-a<12,`quedaron ${b-a} mallas sin soltar`)
 assert.deepEqual(errores,[]);console.log(`${vistas.size} regiones, cada una con sus plantas`)
}finally{await cierra()}
