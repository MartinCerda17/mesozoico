import {launch,delay} from './base.mjs'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const url=process.argv[2]||pathToFileURL(process.cwd()+'/docs/index.html').href
const {browser,p}=await launch(1280,768)
const errors=[]
p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))})
const click=async (key,wait=0)=>{
 const ok=await p.evaluate(k=>{
  const b=[...document.querySelectorAll('[data-go="'+k+'"]')].find(b=>b.offsetWidth)
  if(!b)return false
  b.click();return true
 },key)
 assert(ok,key)
 if(wait)await delay(wait)
}
const n=sel=>p.$$eval(sel,els=>els.length)
const txt=sel=>p.$eval(sel,el=>el.textContent)
const name=async ()=>p.$eval('.mini[aria-pressed=true]',el=>el.title)
const snap=async id=>p.screenshot({path:'pruebas/'+id+'.png'})
try{
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
 await p.waitForSelector('#loader[hidden]',{timeout:20000})
 assert.equal(await name(),'Stegosaurus')
 await snap('inicio')
 await click('pause')
 await click('period');await click('stage:temprano')
 assert.equal(await n('.speciesLine'),1)
 await click('visit:dilophosaurus')
 assert.equal(await name(),'Dilophosaurus')
 await click('era:0')
 assert.equal(await n('.mini'),3)
 await click('era:2')
 assert.equal(await n('.mini'),6)
 await click('open',410)
 await click('part:0',1950)
 await snap('detalle')
 const rect=await p.$eval('#jungle',c=>[c.offsetWidth,c.offsetHeight,c.offsetTop])
 await p.mouse.move(rect[0]/2,rect[2]+rect[1]*.5)
 await p.mouse.down()
 await p.mouse.move(rect[0]*.73,rect[2]+rect[1]*.49,{steps:5})
 await p.mouse.up()
 await click('reset');await click('in');await click('out')
 await click('spin',235);await click('spin')
 await click('save')
 await click('match');assert.equal(await n('#cmp0 option'),15)
 await p.select('#cmp1','6')
 await snap('comparacion')
 await click('dismiss');await click('back')
 await click('catalog')
 assert.equal(await n('.catalogCard'),15)
 await p.type('#query','Triceratops')
 assert.equal(await n('.catalogCard'),1)
 await click('filter:3');assert.equal(await n('.catalogCard'),1)
 await click('study:tyrannosaurus')
 await click('save');await click('back')
 await click('class')
 for(const choice of [1,0,2,0,1]){
  await click('answer:'+choice)
  if(choice===2){await delay(440);await snap('clase')}
  await click('advance')
 }
 assert.match(await txt('.finish h3'),/5 de 5/)
 await click('restart');await click('lesson:observa');await click('another')
 await click('dismiss')
 console.log('Catálogo, etapas, rotación, anatomía, búsqueda, colección, comparación y clase OK')
 await click('night');await click('rain');await click('climate')
 await p.$eval('#thermo',el=>{el.value=9;el.dispatchEvent(new Event('input'))})
 assert.equal(await txt('#temp'),'9°C')
 await click('closePop')
 await click('call')
 await delay(980)
 await snap('lluvia')
 await click('sound');await click('day');await click('rain')
 await click('rate');await click('hide');await click('hide')
 await click('tour')
 assert.equal(await name(),'Herrerasaurus')
 await click('tour')
 await click('pause')
 await click('how');assert.equal(await n('.refs a'),5)
 await click('dismiss')
 console.log('Noche, lluvia, temperatura, sonido y recorrido OK')
 // juego: comida, rocas, coletazo, caricia y arrastre no deben dejar errores
 for(const k of ['comida','rocas','cola','call'])await click(k,420)
 await p.mouse.click(660,330);await p.mouse.click(420,470)
 await p.mouse.move(600,260);await p.mouse.down();await p.mouse.move(760,280,{steps:6});await p.mouse.up()
 assert.equal(await p.$('#studio:not([hidden])'),null)
 await delay(900);await snap('juego')
 console.log('Comida, rocas, coletazo, caricia y arrastre OK')
 const ids=new Set()
 for(let i=0;i<3;i++){
  await click('era:'+i)
  for(const key of await p.$$eval('.mini',els=>els.map(e=>e.dataset.go))){
   await click(key);await click('open')
   const t=await txt('#file h2');ids.add(t)
   assert.equal(await n('#file .chip'),2)
   assert.match(await p.$eval('#file a[target=_blank]',a=>a.href),/nhm.ac.uk/)
   await click('part:1')
   await click('back')
  }
 }
 assert.equal(ids.size,15)
 console.log('15 animales en los tres hábitats y el visor 3D OK')
 for(const [w,h] of [[375,667],[390,844],[844,390],[1024,768],[1366,768]]){
  await p.setViewport({width:w,height:h,deviceScaleFactor:1})
  await click('era:2',230)
  const conflicts=await p.evaluate(()=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect()
   const collision=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
   return [['motion','identity'],['weather','heading'],['dock','motion'],['juega','motion'],['juega','weather'],['juega','identity'],['juega','heading']].filter(pair=>collision(...pair.map(rect)))
  })
  if(conflicts.length)console.warn('Revisar',w,conflicts)
  await snap('ancho'+w)
 }
 await p.goto(url.split('#')[0]+'#triceratops/3d')
 await p.reload()
 await p.waitForSelector('#file h2',{timeout:10000})
 assert.equal(await txt('#file h2'),'Triceratops')
 assert.deepEqual(errors,[])
 console.log('Acceso directo, tamaños de pantalla y consola OK')
}finally{await browser.close()}
