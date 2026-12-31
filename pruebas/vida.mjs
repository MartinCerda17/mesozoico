// Lo que los animales hacen entre ellos: cada escena empieza, se anuncia, termina, y nadie se teletransporta ni camina de lado.
import {sala,assert} from './base.mjs'
const RUTAS=['triasico','jurasico','cretacico-temprano','cretacico']
await Promise.all([RUTAS.slice(0,2),RUTAS.slice(2)].map(async L=>{for(const ruta of L){
 const {p,errores,cierra}=await sala(ruta,{w:900,h:600,q:'?nivel=0'})
 try{
  await p.waitForFunction(()=>window.meso?.M.listo&&!meso.V.cam.volando,{timeout:30000})
  const r=await p.evaluate(()=>{
   const {V}=meso,v=V.vida,M=V.mundo.M,ojo=V.cam.C.position,H=1/24,sal={};V.pausa=true
   const paso=(R,nada)=>{
    v.actualiza(H,{quieto:nada});for(const m of M)m.actualiza(H,ojo,()=>true,{})
    for(const m of M)for(const q of m.ind){
     const a=R.pre.get(q);if(a){const d=Math.hypot(q.x-a[0],q.z-a[1])/H,g=Math.abs(Math.atan2(Math.sin(q.rumbo-a[2]),Math.cos(q.rumbo-a[2])))/H;if(d>q.L*1.1+4)R.salto=Math.max(R.salto,d/q.L);if(g>4)R.trompo=Math.max(R.trompo,g)}
     if(!Number.isFinite(q.x+q.z+q.rumbo+q.y))R.roto=q.d.id
     R.pre.set(q,[q.x,q.z,q.rumbo])}}
   for(const tipo of['acecho','duelo','juego','llamado']){
    // Antes de cada escena todos vuelven a su sendero.
    const R={pre:new Map(),salto:0,trompo:0,roto:''};let t=0;for(;t<40&&M.some(m=>m.ind.some(q=>q.meta||q.libre));t+=H)paso(R,true)
    if(!v.pide(tipo))continue
    const quien=v.escena.M.map(m=>m.d.id).join(' y ');let dura=0,vista=false;while(v.escena&&dura<190){paso(R,true);dura+=H;vista||=!!v.escena?.vista}
    sal[tipo]={quien,vista,acaba:!v.escena,dura:Math.round(dura),salto:+R.salto.toFixed(1),trompo:+R.trompo.toFixed(1),roto:R.roto}
   }
   V.pausa=false;return sal})
  assert(Object.keys(r).length>=2,ruta+': casi no pasa nada: '+JSON.stringify(r))
  for(const [k,x] of Object.entries(r)){assert(x.acaba,`${ruta}: el ${k} de ${x.quien} no termina`);assert(x.vista,`${ruta}: el ${k} de ${x.quien} nunca se anuncia`);assert.equal(x.salto,0,`${ruta}: en el ${k} de ${x.quien} alguien da un salto`);assert.equal(x.trompo,0,`${ruta}: en el ${k} de ${x.quien} alguien gira de golpe`);assert.equal(x.roto,'')}
  assert.deepEqual(errores,[]);console.log(ruta+': '+Object.entries(r).map(([k,x])=>k+' ('+x.quien+', '+x.dura+' s)').join(', ')+' OK')
 }finally{await cierra()}
}}))
