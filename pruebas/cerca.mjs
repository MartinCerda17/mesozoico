// La vista de cerca y el laboratorio 3D: jugar con el animal, clima, anatomía y regreso al valle.
import {groups} from '../src/atlas.js'
import {sala,assert,delay} from './base.mjs'
const {p,clic,n,txt,espera,errores,cierra}=await sala('triceratops')
try{
 await espera(()=>document.querySelector('#ficha h2'));assert.equal(await txt('#ficha h2'),'Triceratops')
 await clic('cerca');await espera(()=>meso.modo==='cerca'&&meso.C?.listo);assert.equal(await txt('#identity h1'),'Triceratops');await espera(()=>location.hash==='#triceratops/cerca')
 for(const k of['comida','rocas','cola','call'])await clic(k,320)
 await p.mouse.click(660,330);await p.mouse.move(600,260);await p.mouse.down();await p.mouse.move(760,280,{steps:6});await p.mouse.up()
 await clic('night');await clic('rain');await clic('climate');await p.$eval('#thermo',e=>{e.value=9;e.dispatchEvent(new Event('input'))});assert.equal(await txt('#temp'),'9°C');await clic('closePop')
 await clic('day');await clic('rain');await clic('rate');await clic('pause');await clic('pause');await clic('next');assert.equal(await n('.mini[aria-pressed=true]'),1)
 console.log('Comida, rocas, coletazo, rugido y clima OK')
 await clic('choose:stegosaurus').catch(()=>{});await clic('open');await espera(()=>document.querySelector('#file h2'))
 const vistos=new Set();for(let i=0;i<6;i++){vistos.add(await txt('#file h2'));assert.equal(await n('#file .chip'),2);assert.match(await p.$eval('#file a[target=_blank]',a=>a.href),/nhm.ac.uk/);await clic('part:1');await p.evaluate(()=>document.querySelector('#file [data-go=next]').click())}
 assert.equal(vistos.size,6);await clic('part:0',500);await clic('spin',200);await clic('spin');await clic('in');await clic('out');await clic('reset');await clic('save')
 const quien=await txt('#file h2');await clic('back');await espera(()=>meso.modo==='valle'&&document.querySelector('#ficha h2'));assert.equal(await txt('#ficha h2'),quien)
 console.log('Visor 3D, partes, guardado y regreso al valle OK')
 await clic('catalog');await clic('filter:3');assert.equal(await n('.catalogCard'),groups[3].length);await clic('dismiss')
 await p.goto(p.url().split('#')[0]+'#tyrannosaurus/3d');await p.reload();await espera(()=>window.meso&&document.querySelector('#file h2'));assert.equal(await txt('#file h2'),'Tyrannosaurus rex')
 assert.deepEqual(errores,[]);console.log('Acceso directo al visor OK')
}finally{await cierra()}
