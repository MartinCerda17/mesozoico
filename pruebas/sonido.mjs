// La música espera al primer toque, se quita con un botón, recuerda la elección y no gasta cuando está apagada. Rugir suena siempre.
import fs from 'node:fs'
import {sala,assert,delay} from './base.mjs'
import {VOCES} from '../src/voces.js'
const {p,errores,cierra}=await sala('#jurasico',{w:1280,h:720}),estado=()=>p.evaluate(()=>meso.audio.reloj?.state??'nada'),boton=()=>p.$eval('[data-go=sound]',b=>[b.getAttribute('aria-pressed'),b.getAttribute('aria-label')])
const listo=()=>p.waitForFunction(()=>window.meso?.M?.listo&&document.getElementById('viaje').hidden,{timeout:40000})
try{
 await listo();assert.notEqual(await estado(), 'running', 'sonó antes de que alguien tocara la página');assert.deepEqual(await boton(),['true','Quitar la música'])
 await p.click('.eyebrow, h1').catch(()=>p.mouse.click(300,60));await delay(500);assert.equal(await estado(),'running')
 const mide=()=>p.evaluate(async()=>{const c=meso.audio.reloj,a=c.createAnalyser(),f=new Float32Array(2048);a.fftSize=2048;meso.audio.prueba(a);let m=0;for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,100));a.getFloatTimeDomainData(f);for(const x of f)m=Math.max(m,Math.abs(x))}return m})
 const v=await mide();assert(v>.002&&v<.35,'volumen fuera de lugar: '+v)
 await p.click('[data-go=sound]');assert.deepEqual(await boton(),['false','Poner música']);await delay(1000);assert.equal(await estado(),'suspended','sigue gastando en silencio')
 // Con la música apagada, el rugido se oye y luego todo vuelve a dormir.
 await p.evaluate(()=>meso.act('mira:allosaurus'));await delay(600);await p.click('[data-go=ruge]');await delay(700);assert.equal(await estado(),'running','el rugido no despertó al audio');assert.deepEqual(await boton(),['false','Poner música']);await delay(4200);assert.equal(await estado(),'suspended')
 await p.reload();await listo();await p.mouse.click(300,60);await delay(400);assert.equal(await estado(),'nada','olvidó que se quitó la música');await p.click('[data-go=sound]');await delay(500);assert.equal(await estado(),'running')
 for(const [k,d] of Object.entries(VOCES)){assert(fs.existsSync(`docs/voces/${k}.m4a`),'falta la grabación de '+k);assert(k==='saludo'||d.s>3&&d.t.length>20,k)}
 const id=Object.keys(VOCES).find(k=>k!=='saludo');if(id){
  await p.evaluate(id=>{location.hash=id},id);await p.waitForSelector(`[data-habla="${id}"]`,{visible:true,timeout:20000});await delay(900);await p.click(`[data-habla="${id}"]`);await delay(2500)
  const e=await p.evaluate(id=>{const b=document.querySelector(`[data-habla="${id}"]`);return {on:b.getAttribute('aria-pressed'),marca:CSS.highlights.get('voz')?.size,va:+b.style.getPropertyValue('--va')}},id);assert.equal(e.on,'true');assert.equal(e.marca,1);assert(e.va>.02)
  await p.evaluate(()=>meso.act('cierra'));await delay(300);assert.equal(await p.evaluate(()=>meso.audio.habla),null,'siguió hablando con la ficha cerrada')
 }
 assert.deepEqual(errores,[]);console.log('Música tras el primer toque, silencio que se recuerda, rugidos y voz ('+Object.keys(VOCES).length+' grabaciones) OK')
}finally{await cierra()}
