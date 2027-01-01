// A pie, nadie atraviesa la cámara: ni al entrar en medio de una manada ni cuando la manada te pasa al lado.
// Antes, una cola cruzaba la lente y se veía como un triángulo de piel estirada.
import {sala,assert} from './base.mjs'
const {p,errores,cierra}=await sala('triasico',{w:640,h:360}),sale=[]
try{
 for(const e of[0,1,2,3]){
  if(await p.evaluate(()=>meso.M.era)!==e){await p.evaluate(e=>meso.act('era:'+e),e);await p.waitForFunction(e=>meso.M.era===e&&meso.M.listo,{timeout:20000},e)}
  const r=await p.evaluate(()=>{
   const {V}=meso,c=V.cam.C.position,v=c.clone(),w=c.clone(),o=c.clone()
   const roce=()=>{let m=99;for(const M of V.mundo.M)for(const q of M.ind){if(Math.hypot(q.x-c.x,q.z-c.z)>q.L+2)continue;q.an.raiz.updateMatrixWorld(true);for(const u of q.an.capsulas){
    v.setFromMatrixPosition(u.a.matrixWorld);if(u.b)w.setFromMatrixPosition(u.b.matrixWorld);else w.copy(u.punta).applyMatrix4(u.a.matrixWorld);w.sub(v)
    const t=Math.max(0,Math.min(1,o.copy(c).sub(v).dot(w)/w.lengthSq()));m=Math.min(m,o.copy(v).addScaledVector(w,t).distanceTo(c)-u.r*q.k)}}return m}
   const sal={entra:99,pasa:99}
   for(const M of V.mundo.M){
    // Parado justo donde está el segundo animal (o el único): la manada sigue su camino.
    const q=M.ind[Math.min(1,M.ind.length-1)];V.cam.vista('aire');V.cam.pon({x:q.x,z:q.z,d:14,az:q.i,inc:0,alza:0,fija:0});V.cam.vista('pie')
    for(let i=0;i<40;i++)V.cam.actualiza(.05)
    sal.entra=Math.min(sal.entra,roce())
    if(M.ind.length>2)for(let i=0;i<160;i++){V.anima(.05);if(i%4===0)sal.pasa=Math.min(sal.pasa,roce())}
   }
   V.cam.vista('aire');return sal
  })
  sale.push(['Triásico','Jurásico','Cretácico','C. temprano'][e]+` ${r.entra.toFixed(2)} y ${r.pasa.toFixed(2)} m`)
  assert(r.entra>.2,'al caminar entre una manada, la cámara quedó dentro de un animal: '+sale.at(-1));assert(r.pasa>.12,'un animal atravesó la cámara: '+sale.at(-1))
 }
 assert.deepEqual(errores,[])
 console.log('a pie, lo más cerca que pasa un animal (al entrar y al pasar): '+sale.join(' · '))
}finally{await cierra()}
