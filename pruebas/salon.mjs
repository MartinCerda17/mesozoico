// Catálogos, comparador, modo clase, guía y rutas.
import {sala,assert,direccion} from './base.mjs'
import {list,groups} from '../src/atlas.js'
import {FLORA} from '../src/flora.js'
import fs from 'node:fs'
const {p,clic,n,txt,espera,errores,cierra}=await sala('clase')
// En «Comparar», un metro mide lo mismo para todos, y cada modelo mide lo que dice su ficha.
const PERFILES=JSON.parse(fs.readFileSync('src/perfiles.json')),escala=async()=>{const K=await p.evaluate(()=>[...document.querySelectorAll('.figura')].map(e=>e.offsetWidth/parseFloat(e.style.getPropertyValue('--w'))));for(const k of K)assert(Math.abs(k/K[0]-1)<.12||Math.abs(k-K[0])<2,'no están a la misma escala: '+K.map(x=>x.toFixed(1)))}
for(const d of list){const l=PERFILES[d.id]?.[0];assert(l<d.length*1.06&&l>d.length*.72,`${d.name}: la ficha dice ${d.length} m y el modelo ocupa ${l} m`)}
try{
 await espera(()=>document.querySelector('.answer'))
 for(let i=0;i<5;i++){
  // Se responde bien leyendo la opción correcta que marca la propia página.
  await clic('answer:0');assert.equal(await n('.answer.yes'),1);assert.match(await txt('[role=status]'),/Acertaron|pista/);await clic('advance')
 }
 assert.match(await txt('.finish h3'),/\d de 5/);await clic('restart');await clic('lesson:observa');await clic('another');await clic('lesson:busca');await clic('misionClase');assert(await p.evaluate(()=>!!meso.M.reto));await clic('reto')
 await clic('catalog');assert.equal(await n('.catalogCard'),list.length);await p.type('#query','tric');assert.equal(await n('.catalogCard'),1);await clic('dismiss')
 await clic('plantas');assert.equal(await n('.catalogCard'),Object.keys(FLORA).length);await clic('filtroP:0');assert.equal(await n('.catalogCard'),Object.values(FLORA).filter(f=>f.era===0).length);await p.type('#queryP','helecho');assert(await n('.catalogCard')>1)
 // Las miniaturas cargan de verdad.
 await clic('filtroP:-1');await p.waitForFunction(()=>{const i=[...document.querySelectorAll('.catalogCard img')].slice(0,6);return i.every(x=>x.complete&&x.naturalWidth>0)},{timeout:8000})
 await clic('dismiss');await clic('compare');assert.equal(await n('#cmp0 option'),list.length);await p.select('#cmp1','6');await escala();await clic('vistaCmp:todos');assert.equal(await n('.desfile .figura'),list.length+1);await escala();await clic('dismiss')
 await clic('how');assert.equal(await n('.refs a'),10);await clic('dismiss');await clic('period');assert.equal(await n('.zona'),3);await clic('zona:oxford')
 console.log('Clase, catálogos, comparador y fuentes OK')
 for(const [r,s] of [['catalogo','.catalogCard'],['comparar','#cmp0'],['plantas','#queryP'],['planta/loto','#ficha h2'],['triasico','.mini']]){
  await p.goto(direccion+'?r='+r.replace('/','-')+'#'+r);await espera(s=>window.meso&&document.getElementById('viaje').hidden&&document.querySelector(s),s)
  if(r==='triasico')assert.equal(await n('.mini'),groups[0].length);if(r==='planta/loto')assert.equal(await txt('#ficha h2'),'Pariente del loto')
 }
 assert.deepEqual(errores,[]);console.log('Rutas directas OK')
}finally{await cierra()}
