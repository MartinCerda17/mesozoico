// Las fotos con las que se llega a cada región desde el mapa de Meridiano, tomadas en el propio valle y sin animales:
// ellos aparecen cuando el valle de verdad releva a la foto. Una horizontal y otra vertical por región.
// Si una pesa más de su tope (200 y 130 kB), se comprime un poco más.
//   node taller/llegadas.mjs [región …]
import fs from 'node:fs'
import {VALLES} from '../src/valles.js'
import {launch,direccion} from '../pruebas/base.mjs'
const pide=process.argv.slice(2),RUTA=['triasico','jurasico','cretacico','cretacico-temprano'];fs.mkdirSync('docs/llegada',{recursive:true})
for(const [w,h,cola] of[[1280,720,''],[540,1170,'-v']]){
 const {p,cierra}=await launch(w,h)
 try{
  for(const [n,v] of VALLES.entries()){
   const L=v.regiones.filter(r=>!pide.length||pide.includes(r.id));if(!L.length)continue
   await p.goto('about:blank');await p.goto(direccion+'?nivel=2#'+RUTA[n]);await p.waitForFunction(()=>window.meso&&document.getElementById('viaje').hidden,{timeout:45000})
   await p.addStyleTag({content:'header,#valle,#dock,.vignette,#message,#tag{display:none!important}'})
   for(const r of L){
    await p.evaluate(id=>{const{V}=meso;V.pausa=false;V.asoma(id);for(const m of V.mundo.M)for(const q of m.ind)q.an.malla.visible=false;V.velo=0;for(let i=0;i<40;i++)V.anima(.016);V.pausa=true},r.id)
    await new Promise(r=>setTimeout(r,120))
    const f='docs/llegada/'+r.id+cola+'.webp';let q=58,b;do{b=await p.screenshot({type:'webp',quality:q});q-=3}while(b.length>(cola?130:200)*980&&q>30);fs.writeFileSync(f,b);console.log(f,Math.round(fs.statSync(f).size/1000)+' kB')
   }
  }
 }finally{await cierra()}
}
process.exit(0)
