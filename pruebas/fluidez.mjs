// Cuánto tarda un cuadro completo (cálculo y tarjeta gráfica) en cada vista, con la calidad de computadora y en
// pantalla normal y retina. 16.6 ms = 60 cuadros por segundo.
import {sala,aterriza,assert} from './base.mjs'
const TOPE={llega:11,arriba:9,copas:12,pie:14,animal:13,noche:12,cerca:14},filas=[]
// De uno en uno: medir en paralelo falsearía el resultado.
for(const scale of[1,2]){
 const {p,cierra}=await sala('cretacico',{w:1440,h:810,scale,q:'?nivel=2'})
 try{
  assert.equal(await p.evaluate(()=>meso.V.nivel),2)
  for(const era of[2,1,0,3]){
   if(await p.evaluate(()=>meso.M.era)!==era){await p.evaluate(e=>meso.act('era:'+e),era);await p.waitForFunction(e=>meso.M.era===e&&meso.M.listo,{timeout:20000},era)}
   await aterriza(p)
   const r=await p.evaluate(async()=>{
    const {V}=meso,gl=document.getElementById('jungle').getContext('webgl2'),px=new Uint8Array(4),fin=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)},q=V.busca(V.mundo.v.llega).ind[0],sal={}
    const casos={llega:{...V.cam.actual},arriba:{x:4,z:4,d:172,az:.1},copas:{x:q.x,z:q.z,d:40,az:.3},animal:{x:q.x,z:q.z,d:Math.max(6,q.L*1.5),az:.4}}
    const mide=async()=>{for(let i=0;i<14;i++)V.anima(.016);fin();const t=performance.now();for(let i=0;i<24;i++)V.anima(.016);const cpu=(performance.now()-t)/24;fin();return [(performance.now()-t)/24,cpu]}
    for(const [k,c] of Object.entries(casos)){V.cam.pon({inc:0,alza:0,fija:0,...c});sal[k]=await mide()}
    V.cam.vista('pie');for(let i=0;i<90;i++)V.cam.actualiza(.05);sal.pie=await mide();V.cam.vista('aire');
    // De noche se suman la neblina, las luciérnagas y el cielo.
    if(V.era===2){await V.hora(21.5);for(let i=0;i<96;i++)V.anima(.016);V.cam.pon({inc:0,alza:0,fija:0,...casos.copas});sal.noche=await mide();await V.hora(11.4);for(let i=0;i<96;i++)V.anima(.016)}
    return sal
   })
   assert.deepEqual(await p.evaluate(()=>[meso.V.ritmo.pr>=1,meso.V.ritmo.ligero]),[true,false],'la medición bajó la calidad')
   filas.push([['Triásico','Jurásico','Cretácico','C. temprano'][era]+(scale>1?' retina':''),r])
  }
  // De cerca: el bosque de la región camina al lado del animal.
  for(const id of['tyrannosaurus','stegosaurus']){
   await p.evaluate(id=>{location.hash='#'+id+'/cerca'},id);await p.waitForFunction(id=>meso.modo==='cerca'&&meso.C.d?.id===id&&meso.C.listo&&document.getElementById('viaje').hidden,{timeout:20000},id);await new Promise(r=>setTimeout(r,900))
   const r=await p.evaluate(()=>{const C=meso.C,gl=document.getElementById('jungle').getContext('webgl2'),px=new Uint8Array(4),fin=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};for(let i=0;i<14;i++)C.cuadro(.016);fin();const t=performance.now();for(let i=0;i<30;i++)C.cuadro(.016);const c=(performance.now()-t)/30;fin();return {cerca:[(performance.now()-t)/30,c]}})
   filas.push([id+(scale>1?' ret.':''),r])
  }
 }finally{await cierra()}
}
for(const [n,r] of filas)console.log(n.padEnd(17)+Object.entries(r).map(([k,[t]])=>`${k} ${t.toFixed(1)}`).join('  ')+' ms')
for(const [n,r] of filas)for(const [k,[t]] of Object.entries(r))assert(t<TOPE[k]*(process.env.CI?4:1),`${n}, ${k}: ${t.toFixed(1)} ms, tope ${TOPE[k]}`)
