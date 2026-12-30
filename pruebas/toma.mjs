// Fotos del hábitat: node pruebas/toma.mjs <carpeta> <ancho>x<alto> <id|az|el|zoom|noche|lluvia|segundos|acción|temp> ...
import {launch} from './base.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const [out,tam,...tomas]=process.argv.slice(2),[W,H]=tam.split('x').map(Number)
const js=(await build({stdin:{resolveDir:process.cwd(),contents:`
import {habitat,motor} from './src/escena.js';import {selected} from './src/atlas.js'
const c=document.querySelector('canvas'),g=habitat(c,motor(c));window.g=g;const ev=window.ev=[];g.oye((n,f)=>ev.push(n))
window.toma=async(id,az,el,zoom,noche,lluvia,seg,acc,temp)=>{
 if(window.id!==id){await g.choose(selected(id));window.id=id}
 const env={temp:temp||26,night:!!noche,rain:!!lluvia};if(g.lab!==(acc==='lab'||acc.startsWith('det')))g.inspect(!g.lab)
 g.taller.pon({az,el,zoom,noche,agua:lluvia});const n=Math.round(seg*30)
 if(acc==='ruge')g.gesture();if(acc==='come')g.alimenta();if(acc==='rocas')g.rocas();if(acc==='cola')g.azota();if(acc.startsWith('det'))g.detail(acc.split('=')[1]);if(acc.startsWith('clic')){const [,x,y]=acc.split('=');window.r=g.toca(+x,+y)}
 const t0=performance.now();for(let i=0;i<n;i++){g.animate(1/30,env);if(i%20===0)await new Promise(r=>setTimeout(r,0))}
 g.taller.pon({});g.animate(1/60,env);const gl=g.taller.R.getContext();gl.finish();return {ms:((performance.now()-t0)/n).toFixed(1),tri:g.taller.R.info.render.triangles,ev:[...new Set(ev.splice(0))].join(),err:gl.getError()}
}
window.listo=true`},bundle:true,write:false,format:'iife',target:'es2022'})).outputFiles[0].text
const HT='docs/_toma-'+process.pid+'.html',{p,browser}=await launch(W,H)
p.on('console',m=>{if(m.type()==='warn'&&!/useProgram/.test(m.text()))console.log('aviso',m.text().slice(0,300))})
try{
 fs.writeFileSync(HT,'<style>body{margin:0;background:#000}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script>'+js.replaceAll('</script','<\\/script')+'</script>')
 await p.goto('file://'+path.resolve(HT));await p.waitForFunction('window.listo',{timeout:20000})
 let i=0;for(const t of tomas){const [id,az=.2,el=.065,z=1,n=0,l=0,s=2,a='',te=26]=t.split('|');const r=await p.evaluate((...x)=>window.toma(...x),id,+az,+el,+z,+n,+l,+s,a,+te);console.log(id,a,JSON.stringify(r));await p.screenshot({path:out+'/t'+(i++)+'.png'})}
}finally{await browser.close();fs.rmSync(HT,{force:true})}
