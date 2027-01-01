import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {clima,cielo,horizonte} from './vivo/luz.js'
import {animal} from './animal.js'
import {materia,bioma,huellas,altura,lluviaMalla,motas,haces,empuje,rafaga,NIV,LARGO} from './mundo.js'
import {plantaDe} from './valle.js'
import {aire} from './vivo/materia.js'
import {fisica,particulas} from './fisica.js'
import {aves} from './aves.js'
import {estudio} from './estudio.js'
import {lente} from './vivo/lente.js'
import {ritmo} from './vivo/ritmo.js'
import {selected} from './atlas.js'
const {sin,cos,abs,PI,min,max,exp,hypot,atan2,tan,random}=Math
const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,ss=T.MathUtils.smoothstep,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// Solo se cruzan animales que sí compartieron lugar y época.
const vecinos={stegosaurus:'brachiosaurus',allosaurus:'diplodocus',diplodocus:'stegosaurus',brachiosaurus:'diplodocus',tyrannosaurus:'triceratops',triceratops:'ankylosaurus',ankylosaurus:'triceratops'}
// Un solo renderizador para todo el museo: el valle, la vista de cerca y el laboratorio comparten lienzo y memoria.
export function motor(canvas){
 const R=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace
 return {R,foto:lente(R)}
}
export function habitat(canvas,{R,foto},valle){
 const calma=matchMedia('(prefers-reduced-motion: reduce)').matches
 // Mientras se pasea por el valle esta escena duerme: no escucha el lienzo ni cambia su tamaño.
 let duerme=false
 const S=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.12,170),bov=cielo()
 S.fog=new T.Fog('#fff',18,62);S.add(bov.malla)
 const sol=new T.DirectionalLight('#fff',4);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);const AN=24
 Object.assign(sol.shadow.camera,{left:-AN/2,right:AN/2,top:9,bottom:-7,near:1,far:52});sol.shadow.camera.updateProjectionMatrix();sol.shadow.bias=-.0004;sol.shadow.normalBias=.022;sol.shadow.radius=2.2;S.add(sol,sol.target);sol.target.position.set(0,1.2,-1.5)
 const hu=huellas(),ondas=Array.from({length:8},()=>new T.Vector4(0,0,-99,0));let io=0
 const onda=(x,z,f)=>{ondas[io].set(x,z,clima.tiempo.value,f);io=(io+1)%8}
 const llu=lluviaMalla(),mot=motas(),ray=haces(),par=particulas(),cie=aves();S.add(llu.malla,mot.malla,ray.malla,par.malla,cie.g)
 const lab=estudio(R),labCam=new T.PerspectiveCamera(32,1,.04,140),control=new OrbitControls(labCam,canvas)
 Object.assign(control,{enableDamping:true,enablePan:true,zoomToCursor:true,enabled:false,autoRotateSpeed:1.1,maxPolarAngle:PI*.52})
 let suena=()=>{}
 let fis,mundo,mundoK='',lugar={era:1,seca:0},an=null,visto=null,otro=null,otroX=0,otroF=0,d=null,enLab=false,turno=0,k=1,kl=1,caja=null
 let t=1,fase=.1,avance=0,mov=1,rug=-9,rug0=false,pausa=calma,vel=1,noche=0,agua=0,acerca=1,acercaM=1,az=.2,azM=.2,el=.065,elM=.065,sacude=0,velo=1,veloM=1,comida=null,comeN=0,ocio=16,ultimo=-9,envN=-9,envL=-9,envE=-9,envT=0,rayo=0,trueno=7,screenW=14,ratio=1.6,chico=false,enfoque=null
 const cursor=V(0,1,6),raton=new T.Vector2(),ro=new T.Raycaster(),a=V(),b=V(),c=V(),H=V(),tgt=V(),dirS=V(),som=V(),q=new T.Quaternion()
 // ---------- calidad según el equipo ----------
 const rit=ritmo(min(devicePixelRatio||1,innerWidth<780?1.7:1.5),()=>talla())
 function talla(){
  if(duerme)return
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
  R.setPixelRatio(rit.pr);R.setSize(w,h,false);ratio=w/h;chico=w<760;cam.aspect=labCam.aspect=ratio;screenW=9.28*ratio
  cam.updateProjectionMatrix();labCam.updateProjectionMatrix();if(an)coloca()
 }
 // ---------- animales ----------
 const guardados=new Map()
 async function get(id){
  if(!guardados.has(id))guardados.set(id,animal(id,{aniso:chico?4:8}).then(x=>{const bb=new T.Box3().setFromBufferAttribute(x.malla.geometry.attributes.position);x.caja=bb;return x}).catch(e=>{guardados.delete(id);throw e}))
  const p=guardados.get(id);guardados.delete(id);guardados.set(id,p)
  if(guardados.size>5)for(const [i,v] of guardados)if(i!==id&&i!==an?.id&&i!==otro?.id&&i!==d?.id){guardados.delete(i);v.then(x=>{x.raiz.removeFromParent();x.libera()}).catch(()=>{});break}
  return p
 }
 function coloca(){
  const bb=an.caja,L=bb.max.x-bb.min.x,Z=bb.max.z,largo=L>13?.86:.70
  k=min(screenW*(chico?.90:largo*(ratio>1.9?.84:1))/L,9.28*(chico?.35:.47)/Z);kl=min(9.8/L,5.9/Z)
  const e=enLab?kl:k;an.raiz.scale.setScalar(e);an.raiz.rotation.y=0;an.raiz.position.set(-(bb.min.x+bb.max.x)/2*e-(L>13&&!enLab?screenW*(chico?L>24?.075:.035:.065):0),0,0)
  if(enLab){
   lab.escala(kl,bb);const h=Z*kl,D=max(9.9/(2*tan(16*PI/180)*ratio)*1.24,h/(2*tan(16*PI/180))*1.38,10)
   enfoque=null;control.target.set(0,h*.47,0);control.maxTargetRadius=5;control.cursor.copy(control.target);labCam.position.set(D*.36,h*.55+D*.07,D*.90);control.minDistance=.7;control.maxDistance=D*1.7;control.update()
  }
 }
 // El lugar donde se hallaron sus fósiles, con las plantas de ahí. Todo lo presta el valle que ya está abierto.
 function paisaje(){
  const W=valle.mundo,kk=clamp((k/.72)**.6,.66,2.1),q=W.v.regiones.find(r=>r.id===W.v.manadas.find(m=>m.id===d.id).region),id=q.id+':'+Math.round(Math.log(kk)*5);if(id===mundoK&&mundo?.de===W)return
  // El cielo de un lugar seco es más polvoso.
  lugar={...q,seca:q.seca||0,era:mix(W.v.cielo??W.era,.35,ss(q.seca||0,.6,.9))}
  mundoK=id;mundo?.libera();const rama=W.v.flora.filter(e=>!e.en||e.en.includes(q.id)).map(e=>[plantaDe(e.id),W.especies.get(e.id)]).find(([sp,g])=>g?.E.cartas&&(sp.roseta||sp.ramita)),tx=materia(W)
  tx.rama=rama?{cartas:rama[1].E.cartas,ancho:rama[0].roseta?.ancho??.8}:null
  if(!fis){fis=fisica(tx,par,onda,(...x)=>suena(...x));S.add(fis.g)}else{fis.vacia();fis.viste(tx)}
  mundo=bioma(R,W,lugar,kk,hu,ondas,{nivel:valle.nivel});mundo.de=W;S.add(mundo.g);hu.limpia(R)
  const t=q.tinte;bov.u.era.value=lugar.era;bov.suelo.setRGB(.11*t[0],.085*t[1],.05*t[2]);par.tono.v=[.36*t[0],.28*t[1],.19*t[2]];envT=0;cie.era(min(2,d.era))
 }
 // Al dormir se devuelve lo prestado: el valle puede cambiar de periodo y soltar sus plantas.
 function devuelve(){mundo?.libera();mundo=null;mundoK='';fis?.vacia()}
 function suelta(){turno++;devuelve();aire.sacude.value.w=0;aire.viento.value=1;aire.nitido.value=-.9;for(const n of['cieloA','sueloA'])if(luzV)aire[n].value.copy(luzV[n]);if(luzV)aire.lupa.value=luzV.lupa;luzV=null}
 let luzV=null
 const pide=()=>{luzV??={cieloA:aire.cieloA.value.clone(),sueloA:aire.sueloA.value.clone(),lupa:aire.lupa.value}}
 function escena(){return enLab?lab.S:S}
 async function choose(next){
  d=next;const mio=++turno
  try{
   const [nu]=await Promise.all([get(next.id),valle.afina(next.id)]);if(mio!==turno)return
   const cambia=()=>{if(mio!==turno)return
    an?.raiz.removeFromParent();otro?.raiz.removeFromParent();otro=null;comida=null;comeN=0;an=nu;visto=next;an.mira(null);an.est.azote=0;coloca();paisaje();escena().add(an.raiz);fase=.1;rug=-9;rug0=false;mov=1;ocio=t+14+random()*8;veloM=0;az=azM=chico?.16:.20;el=elM=.065
    for(let i=0;i<30;i++)an.mueve(1/40,{fase:.1,mov:pausa?0:1})
    an.raiz.updateMatrixWorld(true)
    const v=vecinos[d.id];if(v)get(v).then(o=>{if(mio!==turno||o===an)return;otro=o;S.add(o.raiz);otroX=screenW*.62;otroF=.3}).catch(()=>{})}
   if(!an||enLab){cambia();velo=an===nu&&enLab?0:1}else{veloM=1;await new Promise(r=>setTimeout(r,calma?0:230));cambia()}
   listo.ok?.()
  }catch(e){
   console.warn('No se pudo mostrar',next.id,e);listo.ok?.();if(mio!==turno)return
   // Se queda el animal que sí se ve. Si no hay ninguno, quien llama regresa al valle.
   suena('fallo');const sigue=!!visto&&(enLab||!!mundo);if(sigue){d=visto;veloM=0}return {falla:true,sigue:sigue?visto:null}
  }
 }
 const listo={};const pListo=new Promise(r=>listo.ok=r)
 function inspect(on){
  enLab=on;control.enabled=on;control.autoRotate=false;clima.copaP.value.z=0
  talla();if(an){escena().add(an.raiz);coloca();velo=.6;veloM=0}
  envT=0
 }
 // ---------- acciones ----------
 const boca=(o=V())=>o.set(an.D.cabeza.e*.72,0,-.06*an.D.cabeza.e).applyMatrix4(an.H.cabeza.matrixWorld)
 const G=()=>9.8*clamp(k,.75,1.5)
 function lanza(tipo,p1,r,desde){
  const p0=desde||cam.localToWorld(V(.9,-1.1,-1.5)),dist=p0.distanceTo(p1),T_=.55+dist*.028,v=V().subVectors(p1,p0).divideScalar(T_);v.y+=.5*G()*T_
  return fis.suelta(tipo,p0,v,r)
 }
 function gesture(){rug=t;rug0=true;pausa=false}
 // otra: cuántas porciones se quedaron cortas. Cada una se lanza un poco más allá.
 function alimenta(otra=0){
  if(!an||enLab||comida)return false
  pausa=false;const tipo=d.id==='spinosaurus'?'pez':d.meat?'carne':'hojas',m=boca(),r=clamp(an.D.cabeza.e*k*(tipo==='hojas'?.34:.28),.11,.40),x=min(m.x+.9+r*2,screenW*.46)
  const p1=V(x,r+.05,.12-1.3*otra);let o
  if(tipo==='pez'){const p0=V(x+1.2,max(NIV,altura(x+1.2+avance,-5.3))+r+.1,-5.3);par.agua(p0.x,NIV,p0.z,1.4);onda(p0.x+avance,p0.z,1.3);suena('agua',1);o=lanza(tipo,p1,r,p0)}else o=lanza(tipo,p1,r)
  comida={o,t:0,f:0,otra};return tipo
 }
 function rocas(){
  if(!an||enLab||!fis)return;pausa=false
  const x0=min(boca().x+1.4,screenW*.45);for(let i=0;i<7;i++){const r=(.17+.24*random()**2)*clamp(k,.8,1.3);fis.suelta('roca',V(x0-1.2+random()*3.0,6.5+i*1.1+random(),-.9+random()*2.1),V(random()-.5,-1,random()-.5),r)}
 }
 function azota(){if(!an||enLab)return;pausa=false;an.azota(random()<.5?1:-1);suena('aire',1)
  // si no hay nada cerca de la cola, cae una roca justo donde va a pegar
  const N=an.H['cola'+max(3,an.D.huesos.filter(h=>/^cola/.test(h[0])).length-2)],p=N?N.getWorldPosition(V()):V(-3,1,0);const r=.17*clamp(k,.8,1.4)
  for(const s of[-1,1])for(let i=0;i<2;i++)fis.suelta('roca',V(p.x-.1+i*.55,max(.4,p.y+.3+i*.2),p.z+s*(.75+.35*i)),V(0,0,0),r*(1-.2*i))}
 // rayo contra las cápsulas del esqueleto: rápido y suficiente para tocar al animal
 function roza(x,m=1.12){
  if(!x)return null;let mej=null;const E=x.raiz.scale.x,ry=ro.ray
  for(const u of x.capsulas){a.setFromMatrixPosition(u.a.matrixWorld);if(u.b)b.setFromMatrixPosition(u.b.matrixWorld);else b.copy(u.punta).applyMatrix4(u.a.matrixWorld)
   const s=ry.distanceSqToSegment(a,b,c,H),r=u.r*E*m;if(s<r*r){const t_=c.distanceTo(ry.origin)-Math.sqrt(max(0,r*r/(m*m)-s));if(!mej||t_<mej.t)mej={t:t_,p:ry.at(t_,V())}}}
  return mej
 }
 function apunta(x,y,cm=enLab?labCam:cam){const r=canvas.getBoundingClientRect();raton.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ro.setFromCamera(raton,cm)}
 function hit(x,y){if(!an)return;apunta(x,y);if(roza(an))return d.id;if(!enLab&&otro&&roza(otro,1.05))return otro.id}
 function toca(x,y){ // devuelve qué se tocó
  if(!an)return null;apunta(x,y);const h=roza(an)
  if(h){an.toca(h.p,1);suena('toque',1);ultimo=t;cursor.copy(h.p);cursor.z+=2;return 'animal'}
  if(enLab)return null
  if(otro&&roza(otro,1.05))return otro.id
  const r=ro.ray;if(r.direction.y>-.012){cie.asusta();return 'cielo'}
  let s=-r.origin.y/r.direction.y,p=r.at(s,V());if(p.z<-34)return 'cielo'
  if(altura(p.x+avance,p.z)<NIV-.05){s=(NIV-r.origin.y)/r.direction.y;r.at(s,p)}
  if(fis.L.filter(o=>o.tipo==='roca').length<34)lanza('roca',p,(.15+.16*random())*clamp(k,.85,1.35));return 'suelo'
 }
 // ---------- cámara con el dedo o el ratón ----------
 const dedos=new Map();let arrastre=false,pinza=0
 canvas.addEventListener('pointerdown',e=>{if(enLab||duerme)return;dedos.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);if(dedos.size===1)arrastre=false;pinza=0;try{canvas.setPointerCapture(e.pointerId)}catch{}})
 canvas.addEventListener('pointermove',e=>{
  if(duerme)return
  if(!enLab&&an){apunta(e.clientX,e.clientY);const r=ro.ray,s=(1.6-r.origin.z)/r.direction.z;r.at(clamp(s,1,40),cursor);ultimo=t}
  const p=dedos.get(e.pointerId);if(!p||enLab)return
  const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY
  if(dedos.size===2){const [u,v]=[...dedos.values()],l=hypot(u[0]-v[0],u[1]-v[1]);if(pinza)zoom(l/pinza);pinza=l;arrastre=true;return}
  if(hypot(p[0]-p[2],p[1]-p[3])>7)arrastre=true
  if(arrastre){azM=clamp(azM-dx*.0032,-.46,.60);elM=clamp(elM+dy*.0022,-.045,.42)}
 })
 for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{dedos.delete(e.pointerId);pinza=0})
 canvas.addEventListener('wheel',e=>{if(enLab||duerme)return;e.preventDefault();zoom(exp(-e.deltaY*.0011))},{passive:false})
 const zoom=v=>{if(enLab){enfoque=null;const o=labCam.position.clone().sub(control.target).multiplyScalar(1/v);labCam.position.copy(control.target).add(o);control.update()}else acercaM=clamp(acercaM*v,.80,2.5)}
 // ---------- cada cuadro ----------
 function luces(env,dt){
  const calor=clamp((env.temp-8)/28,0,1),n=ss(noche,.25,.85),fl=rayo>0?(.5+.5*sin(rayo*60))*rayo*2:0
  dirS.set(mix(.70,-.30,n),mix(.56,.66,n),mix(.66,.62,n)).normalize()
  bov.u.sol.value.set(.80,mix(.56,-.12,ss(noche,0,.8)),-.30).normalize();bov.u.luna.value.set(chico?.05:.36,.125,-1).normalize()
  sol.position.copy(sol.target.position).addScaledVector(dirS,26)
  sol.color.set('#ffe3bd').lerp(b0,calor*.35).lerp(b1,n);const ocaso=1-abs(noche*2-1);sol.color.lerp(b2,ocaso*.6)
  sol.intensity=(mix(7.4,3.3,n)*(1-.80*agua)+fl*3)*(1-.35*ocaso)
  S.environmentIntensity=mix(1.45,3.4,n)*(1+fl*1.6)
  const kp=clima.copaP.value,m=sol.shadow.camera.matrixWorldInverse.elements;kp.z=(1-agua*.85)*mix(.46,.30,n)*(1-ss(lugar.seca,.3,.9));kp.w=2.35
  const w=kp.w/AN;kp.x=(avance*m[0]*w)%1;kp.y=(avance*m[1]*kp.w/16)%1
  horizonte(lugar.era,noche,agua,S.fog.color);if(calor<.35)S.fog.color.lerp(b3,(.35-calor)*1.1*(1-n))
  const niebla=max(0,.42-calor)*28*(1-n*.4),D=cam.position.length();S.fog.near=D+4-agua*4-niebla*.45;S.fog.far=D+52-agua*20-niebla
  ray.U.dir.value.copy(dirS);ray.U.col.value.copy(sol.color);ray.U.k.value=(1-agua)*mix(1.25,.35,n)*(1.15-lugar.seca)
  par.U.luz.value.copy(sol.color).multiplyScalar(sol.intensity*.17).addScalar(.10+.35*(1-n));llu.U.luzc.value.set('#dfeaf2').multiplyScalar(mix(.75,.22,n)+fl)
  mot.U.k.value=(1-agua)*(1-lugar.seca*mix(.5,.95,n));clima.viento.value=.75+agua*1.5
  // La luz pareja que reciben las plantas: la que baja del cielo y la que rebota del suelo.
  {const q=mix(1.15,.95,n)*(1-.25*agua)*(1+fl);aire.cieloA.value.set('#9fc4f2').lerp(b4.set('#cfd6da'),agua*.8).lerp(b4.set('#f3b98d'),ocaso*.35).lerp(b4.set('#4f6fae'),n).multiplyScalar(2.5*q);aire.sueloA.value.set('#8f8656').lerp(b4.set('#3a4a5e'),n).multiplyScalar(1.05*q)}
  // Un rugido sacude las hojas conforme avanza.
  const ra=rafaga.value;aire.viento.value=clima.viento.value*1.1;aire.sacude.value.set(ra.x,ra.y,ra.z+1,ra.w>.02?ra.w*.055:0);aire.lupa.value=lugar.seca>.8?1:rit.ligero?1.7:valle.nivel>1?1.05:1.3;aire.nitido.value=-.9*ss(R.getPixelRatio(),1,1.9)
  foto.u.expo.value=mix(1.34,1.30,n)*(1+agua*.16+fl*.10);foto.u.sat.value=1.04-.10*agua-.12*n;foto.u.frio.value=max(n*.55,agua*.4)+max(0,.3-calor)*.8*(1-n);foto.u.noche.value=n;foto.u.natural.value=1-n*.7
  envT-=dt;if(envT<=0&&(abs(envN-noche)>.05||abs(envL-agua)>.06||envE!==lugar.era)){envN=noche;envL=agua;envE=lugar.era;S.environment=bov.entorno(R);envT=.22}
 }
 const b0=new T.Color('#ffcd8a'),b1=new T.Color('#9fc4ff'),b2=new T.Color('#ff8a4a'),b3=new T.Color('#c9dbe2'),b4=new T.Color(),mv={}
 function vida(dt,h){ // qué está haciendo el animal
  const rr=t-rug,ruge=rr>0&&rr<2.3?ss(rr,.12,.55)*(1-ss(rr,1.55,2.25)):0
  if(rug0&&rr>.30){rug0=false;const p=boca();rafaga.value.set(p.x,p.z,.2,1);suena('rugido',1);cie.asusta();fis?.empuja(p.x,p.z,2.6*clamp(1.6-k*.4,.6,1.4));sacude=max(sacude,calma?0:.055);p.project(enLab?labCam:cam);foto.u.onda.value.set(p.x*.5+.5,p.y*.5+.5,0,calma?0:1)}
  if(ruge>.4&&h>0&&!enLab&&(noche>.4||agua>.3))par.aliento(boca(),1,ruge)
  const f=rafaga.value;f.z+=dt*8.5;f.w*=exp(-dt*1.15);const o=foto.u.onda.value;o.z+=dt*.62;o.w*=exp(-dt*2.6);if(o.w<.01)o.w=0
  let come=0,quiere=ruge>.05||rug0?0:1
  if(comida){const m=boca(),w=comida.o;comida.t+=h
   // Sale de junto a la cámara, o del río si es un pez: hasta que cae se sabe si quedó atrás o en el agua. Entonces llega otra.
   if(comida.f===0){if(comida.t>12||comida.t>1.5&&(w.p.x<m.x-1.2||altura(w.p.x+avance,w.p.z)<NIV-.04)){const n=comida.otra;comida=null;if(n<2)alimenta(n+1)}else if(w.p.x-m.x<.35+an.D.cabeza.e*k*.25&&abs(w.p.z-m.z)<2.6&&comida.t>.5){comida.f=1;comida.t=0}}
   else if(comida.f===1){quiere=0;come=1;if(comida.t>.9/Math.sqrt(1/max(.6,an.E**.5))+.35){comida.f=2;comida.t=0;suena('mordida',1)}}
   else{quiere=0;const u=comida.t;come=u<.45?1:max(0,.35-.2*(u-.45));w.v.set(0,0,0);w.w.multiplyScalar(.8);w.p.lerp(m,1-exp(-h*(u<.12?10:26)));w.come=max(0,1-max(0,u-.55)/1.5);if(h>0&&random()<.5&&u<1.9)par.migaja(m,d.id==='spinosaurus'?[.7,.75,.75]:d.meat?[.42,.10,.08]:[.17,.27,.06]);if(u>2.1){fis.quita(w);comida=null;an.est.parp=1}}
   if(comida&&comida.f)an.mira({x:clamp(-w.p.z*.3,-.3,.3),y:0})
  }else if(!enLab&&quiere&&t>ocio){quiere=0;if(t>ocio+3.4)ocio=t+15+random()*14}
  comeN=mix(comeN,come,1-exp(-h*3.4));if(!comida){
   if(t-ultimo<3.2&&ultimo>0){an.cabeza(H);b.copy(cursor).sub(H);an.mira({x:clamp(atan2(-b.z,b.x),-.95,.95),y:clamp(atan2(b.y,hypot(b.x,b.z))*.8,-.35,.4)})}else if(t>ocio&&t<ocio+3.4)an.mira({x:-.85,y:.05});else an.mira(null)}
  mov=mix(mov,quiere,1-exp(-h*2.8));if(!quiere&&mov<.04)mov=0
  return ruge
 }
 let ultimoMs=0
 function animate(dt,env){
  if(!an||!d||!mundo&&!enLab)return
  // si el equipo no alcanza, baja resolución antes que fluidez
  rit.cuadro(dt)
  const h=pausa?0:min(dt,.05)*vel,s=1-exp(-dt*(calma?20:1.9));t+=h
  noche=mix(noche,env.night?1:0,s);agua=mix(agua,env.rain?1:0,s);velo=mix(velo,veloM,1-exp(-dt*(veloM?16:5)));if(abs(velo-veloM)<.004)velo=veloM
  clima.tiempo.value=t;clima.noche.value=noche;bov.u.lluvia.value=agua;clima.humedad.value=enLab?0:agua
  const ruge=vida(dt,h),largo=d.length,cad=(largo>13?.44:largo>6?.60:.92)
  const da0=h*cad*(mov>.01?.40+.60*mov:0);fase=(fase+da0)%1;const da=enLab?0:da0*an.paso*mov*k;avance+=da
  Object.assign(mv,{fase,mov,ruge,come:comeN});if(h>0||enLab&&dt>0)an.mueve(h||1e-4,mv);an.raiz.updateMatrixWorld(true)
  if(enLab){
   if(enfoque){const f=enfoque;f.t+=dt;punto(f.l,a);const u=calma?1:T.MathUtils.smootherstep(f.t,0,1.05);control.target.lerpVectors(f.a,a,u);labCam.position.lerpVectors(f.b,b.copy(a).add(f.o),u);if(u===1)enfoque=null}
   control.update(dt);foto.u.velo.value=velo;foto.u.veloC.value.set('#0d211c');foto.u.foco.value=labCam.position.distanceTo(control.target);foto.u.expo.value=1;foto.u.sat.value=1.03;foto.u.frio.value=0;foto.u.noche.value=0;foto.u.t.value=t%7
   lab.S.environment??=lab.entorno();foto.pinta(lab.S,labCam,{abre:rit.ligero?0:.28,oclusion:rit.ligero?0:1});return
  }
  // El suelo avanza con las plantas y las pisadas: si no, las patas patinan y las rocas de las dunas quedan en el aire.
  clima.avance.value=avance;bov.u.corre.value=avance;mundo.piso.position.x=LARGO*Math.round(avance/LARGO)-avance
  // pisadas: polvo, huella, sacudida
  const peso=clamp(largo/12,.12,1.5);let ie=0
  an.pisadas.forEach((p,i)=>{a.copy(p.pos);an.cuerpo.localToWorld(a);empuje[ie++].set(a.x,a.z,.20*an.alto*k+.12,p.peso*.95)
   if(p.golpe){const cu=d.legs===4&&!['iguanodon','parasaurolophus'].includes(d.id),r=an.alto*k*(cu?.105:i>1?.07:.165);hu.pisa(a.x+avance,a.z,r,0,cu?1:0);par.polvo(a.x,.02,a.z,.28+.5*peso,null);if(!calma)sacude=max(sacude,.008*peso*peso);suena('paso',peso)}})
  for(;ie<4;ie++)empuje[ie].w=0
  empuje[4].set(cursor.x,cursor.z<-4?-99:cursor.z+1.2,.75,t-ultimo<1.4?.55:0)
  // el otro animal, a la misma escala, del otro lado del río
  if(otro){const o=otro,Lo=o.caja.max.x-o.caja.min.x,z=-13.2-max(0,Lo*k-8)*.72;otroF=(otroF+h*(Lo>13?.36:.48))%1;otroX-=da+h*(Lo>13?.36:.48)*o.paso*k*.9;const lim=(screenW*.5)*(15-z)/14.7+Lo*k*.7;if(otroX<-lim)otroX=lim+random()*8;o.raiz.scale.setScalar(k);o.raiz.rotation.y=PI;o.raiz.position.set(otroX,altura(otroX+avance,z)-.05,z);if(h>0&&abs(otroX)<lim+3)o.mueve(h,{fase:otroF,mov:.9})}
  if(rayo>0)rayo=max(0,rayo-dt*2.6);if(agua>.7&&h>0&&(trueno-=h)<0){trueno=9+random()*11;if(!calma)rayo=.55;setTimeout(()=>suena('trueno',1),500+random()*900)}
  // cámara
  const ea=1-exp(-dt*7);az=mix(az,azM,ea);el=mix(el,elM,ea);acerca=mix(acerca,acercaM,1-exp(-dt*5));sacude*=exp(-dt*5.5)
  const zc=ss(acerca,1.05,2.3);an.cabeza(H);const dist=14.72/acerca,vivo=calma?0:1
  tgt.set(mix(0,H.x-.35,zc),mix(chico?(ratio<1?.9:1.55):1.98,max(H.y*.80,.9),zc),mix(0,0,zc));const A=az+vivo*sin(t*.13)*.022,Ev=el+vivo*sin(t*.17+1)*.006
  cam.position.set(tgt.x+dist*sin(A)*cos(Ev),max(.45,tgt.y+dist*sin(Ev)),tgt.z+dist*cos(A)*cos(Ev))
  cam.lookAt(tgt);if(sacude>.0005){cam.position.y+=sin(t*47)*sacude;cam.position.x+=sin(t*39+1)*sacude*.6;cam.rotation.z+=sin(t*43)*sacude*.05}
  cam.updateMatrixWorld()
  luces(env,dt);sol.updateMatrixWorld();sol.target.updateMatrixWorld()
  llu.pon(agua);par.lluvia(agua);const px=R.domElement.height/860;par.U.px.value=px;mot.U.px.value=px*9;mot.U.raton.value.copy(cursor)
  aire.ojo.value.copy(cam.position);som.set(-dirS.x/dirS.y,0,-dirS.z/dirS.y);mundo.plantas.mueve(cam,avance,som)
  fis.mueve(h,avance,da,an,(p,f)=>{par.polvo(p.x,p.y,p.z,f*.4);if(!calma)sacude=max(sacude,.006*f)},k)
  par.mueve(h,da);if(h>0&&lugar.seca<.3&&random()<h*(.7+agua*3))par.hoja(random()*screenW-screenW*.3,3+random()*3,-3+random()*6,-.4-agua)
  cie.mueve(h,t,da);hu.pinta(R,h,agua)
  foto.u.foco.value=cam.position.distanceTo(tgt);foto.u.velo.value=velo;foto.u.veloC.value.copy(S.fog.color).multiplyScalar(.7);foto.u.t.value=t%7
  foto.pinta(S,cam,{abre:rit.ligero?0:1,oclusion:rit.ligero?0:1})
 }
 function punto(l,o=V()){const p=an?.D.extra.puntos?.[l];if(!p)return an?an.cabeza(o):o;return an.punto(p[0].replace(/I$/,'D'),[p[1][0],-abs(p[1][1]),p[1][2]],o)}
 function detail(l){if(!enLab||!an)return;control.autoRotate=false;punto(l,a);const p=an.D.extra.puntos?.[l],cab=/cabeza|mandibula/.test(p?.[0]||''),D=cab?max(1.5,an.D.cabeza.e*kl*3.1):/mano|antebrazo/.test(p?.[0])?max(1.7,an.alto*kl*.95):4.4;enfoque={l,t:0,a:control.target.clone(),b:labCam.position.clone(),o:V(.40,.13,.90).multiplyScalar(D/min(1,ratio*.8))}}
 function screen(p){const v=p.project(enLab?labCam:cam);return [(v.x+1)*.5*canvas.clientWidth,(1-v.y)*.5*canvas.clientHeight]}
 control.addEventListener('start',()=>{enfoque=null})
 talla();new ResizeObserver(talla).observe(canvas)
 return {get duerme(){return duerme},set duerme(x){duerme=x;dedos.clear();if(x){control.enabled=false;suelta()}else{pide();envT=0;talla()}},devuelve,detail,choose,animate,inspect,hit,toca,alimenta,rocas,azota,listo:pListo,oye(f){suena=f},focus:l=>an?screen(punto(l)):[-999,-999],
 get arrastre(){return arrastre},get paused(){return pausa},pause:v=>pausa=v,gesture,get lab(){return enLab},turn(){return control.autoRotate=!control.autoRotate},zoom,
 reset(){acercaM=1;azM=.2;elM=.065;control.autoRotate=false;if(an)coloca()},rate:v=>vel=v,get motion(){return [fase,t]},get camera(){return labCam.position.toArray()},
 // para revisar tomas
 taller:{get an(){return an},get otro(){return otro},get fis(){return fis},foto,cam,S,R,sol,get mundo(){return mundo},pon(o){if(o.az!=null)az=azM=o.az;if(o.el!=null)el=elM=o.el;if(o.zoom!=null)acerca=acercaM=o.zoom;if(o.noche!=null)noche=o.noche;if(o.agua!=null)agua=o.agua;ocio=t+99;velo=veloM=0},get comida(){return comida}}}
}
