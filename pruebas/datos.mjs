// Sin navegador: que los datos, los modelos y los valles digan lo mismo.
import fs from 'node:fs'
import zlib from 'node:zlib'
import {assert} from './base.mjs'
import {list,eras,ORDEN,groups} from '../src/atlas.js'
import {VALLES,region} from '../src/valles.js'
import {FLORA} from '../src/flora.js'
import {FICHAS} from '../src/fichas.js'
import {MISIONES} from '../src/misiones.js'
import {largo,lee} from '../taller/medidas.mjs'
// Cada animal mide lo que dice su ficha, de la punta de la cola al hocico, en sus dos versiones.
let peor=0
for(const d of list)for(const c of['modelos','ligeros']){
 const {D}=lee(fs.readFileSync(`docs/${c}/${d.id}.js`,'utf8'),zlib),k=largo(D)/d.length-1;peor=Math.max(peor,Math.abs(k))
 assert(Math.abs(k)<.04,`${c}/${d.id}: la ficha dice ${d.length} m y el modelo mide ${largo(D).toFixed(2)} m`)
}
console.log(`${list.length} animales a la medida de su ficha (diferencia mayor: ${(peor*100).toFixed(1)} %) OK`)
// Todo animal vive en un valle de su etapa, en una región con su edad y dentro de ella.
assert.equal(ORDEN.length,eras.length);assert.equal(VALLES.length,eras.length)
for(const d of list){
 const v=VALLES[d.era],m=v.manadas.find(m=>m.id===d.id);assert(m,d.name+' no aparece en su valle')
 const r=v.regiones.find(r=>r.id===m.region);assert(Math.abs(r.edad-d.age)<=6,`${d.name} es de hace ${d.age} y ${r.nombre} de hace ${r.edad} millones de años`)
 assert(r.edad<=eras[d.era].de&&r.edad>=eras[d.era].a,r.nombre+' queda fuera de su etapa');assert.equal(region(v,m.x,m.z).id,m.region,d.name+' camina fuera de su región')
 assert(m.tallas.length>=m.n,d.name+': faltan tallas');assert(FICHAS[d.id]?.historia.length>120,d.name+' no tiene historia');assert(d.headline&&d.text&&d.ask,d.name+' tiene la ficha incompleta')
 for(const c of['animales','perfiles'])assert(fs.existsSync(`docs/${c}/${d.id}.webp`),`falta la imagen docs/${c}/${d.id}.webp`)
}
for(const f of Object.values(FLORA)){const v=VALLES[f.era];for(const r of f.en){assert(v.regiones.some(x=>x.id===r),`${f.id}: la región ${r} no está en su valle`);assert(v.flora.some(x=>x.id===f.modelo&&(!x.en||x.en.includes(r))),`${f.id} no crece en ${r}`)}}
VALLES.forEach((v,i)=>{for(const e of v.flora)for(const r of e.en||v.regiones.map(r=>r.id)){assert(v.regiones.some(x=>x.id===r),`${e.id}: no existe la región ${r}`);if(!['roca','arenisca','leno'].includes(e.id))assert(Object.values(FLORA).some(f=>f.era===i&&[f.modelo,...f.tambien||[]].includes(e.id)&&f.en.includes(r)),`${e.id} crece en ${r} y no tiene ficha`)}})
MISIONES.forEach((L,i)=>{for(const m of L)assert(m.dino?groups[i].some(d=>d.id===m.dino):FLORA[m.planta]?.era===i,`la misión de ${m.dino||m.planta} está en otro valle`)
 for(const d of groups[i])assert(L.some(m=>m.dino===d.id),`${d.name} no tiene pista en Misión`)})
console.log('Cada quien en su lugar, su época y con su ficha OK')
