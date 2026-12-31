// De 320 a 1920 px: nada se encima, nada se sale y los botones se alcanzan con el dedo.
import {sala,aterriza,assert,delay} from './base.mjs'
import {MISIONES} from '../src/misiones.js'
const LARGA=MISIONES.flat().map(m=>m.pista).sort((a,b)=>b.length-a.length)[0]
const grupos=[[[320,568],[375,667],[390,844]],[[844,390],[768,1024],[1024,768]],[[1280,720],[1366,768],[1920,1080]]]
const mide=()=>{
 const c=s=>{const e=document.querySelector(s);if(!e||!e.offsetWidth||getComputedStyle(e).visibility==='hidden')return null;return e.getBoundingClientRect()},choca=(a,b)=>a&&b&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1
 const P=[['#donde','#mando'],['#donde','#dock'],['#mando','#dock'],['#header','#donde'],['#header','#mando'],['#ficha','#mando'],['#reto','#mando'],['#reto','#donde']],mal=P.filter(q=>choca(...q.map(c)))
 const w=innerWidth,h=innerHeight,fuera=[...document.querySelectorAll('#header button,#mando button,#donde button,#dock .geo button,#ficha .circle')].filter(b=>b.offsetWidth&&getComputedStyle(b).visibility!=='hidden').filter(b=>{const r=b.getBoundingClientRect();return r.left<-1||r.right>w+1||r.top<-1||r.bottom>h+1}).map(b=>b.dataset.go)
 const min=matchMedia('(pointer:coarse)').matches?40:24,chicos=[...document.querySelectorAll('#mando button,#header .circle,#ficha .circle,.accion,.periodBtn')].filter(b=>b.offsetWidth&&getComputedStyle(b).visibility!=='hidden').filter(b=>{const r=b.getBoundingClientRect();return Math.min(r.width,r.height)<min-4}).map(b=>b.dataset.go+' '+Math.round(b.getBoundingClientRect().height))
 return {mal:mal.map(x=>x.join('/')),fuera,chicos:[...new Set(chicos)],ancho:document.documentElement.scrollWidth-w}
}
await Promise.all(grupos.map(async g=>{
 const [w,h]=g[0],movil=w<900,{p,act,errores,cierra}=await sala('jurasico',{w,h,extra:{isMobile:movil,hasTouch:movil}})
 try{for(const [w,h] of g){
  // El modo táctil no cambia dentro del grupo: cambiarlo recarga la página y se mediría la cortina de entrada.
  await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:movil,hasTouch:movil});await delay(350);assert(await p.evaluate(()=>!document.querySelector('#loader')?.offsetWidth),'todavía se ve la entrada')
  for(const [n,orden] of [['valle',''],['ficha','mira:stegosaurus'],['reto','reto']]){
   if(orden)await act(orden,650);
   // La pista más larga, para que no dependa de la suerte.
   if(n==='reto')await p.evaluate(t=>{document.querySelector('#reto h3').textContent=t},LARGA);const r=await p.evaluate(mide);if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/mz${w}-${n}.png`})
   assert.deepEqual(r,{mal:[],fuera:[],chicos:[],ancho:0},w+'×'+h+' '+n+' '+JSON.stringify(r));if(n==='ficha')await act('cierra',300);if(n==='reto')await act('reto',200)
  }
 }
 // Al llegar a cada periodo se lee el nombre de la manada que recibe, en la pantalla más chica y en la más grande.
 for(const [w,h] of[g[0],g.at(-1)]){
  await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:movil,hasTouch:movil});await delay(200)
  for(const era of[2,0,3,1]){
   await act('era:'+era,200);await p.waitForFunction(e=>meso.M.era===e&&meso.M.listo&&document.getElementById('viaje').hidden,{timeout:25000},era);await aterriza(p)
   await p.waitForFunction(()=>[...document.querySelectorAll('.rotulo:not(.fuera):not(.hoja)')].some(e=>e.style.visibility==='visible'&&+e.style.opacity>.8),{timeout:6000}).catch(()=>{throw Error(`${w}×${h}: al llegar a la era ${era} no se lee ninguna manada`)})
   if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/mz${w}-era${era}.png`})
  }
 }
 assert.deepEqual(errores,[]);console.log(g.map(x=>x.join('×')).join(', ')+' OK')}finally{await cierra()}
}))
