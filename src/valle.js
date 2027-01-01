import * as T from 'three'
import {VALLES,region,senderos} from './valles.js'
import {manada} from './manada.js'
import {vida} from './vida.js'
import {selected} from './atlas.js'
import {FLORA,cual} from './flora.js'
import {ANTIGUAS} from './vivo/antiguas.js'
import {ESPECIES} from './vivo/especies.js'
import {especie,nitidez} from './vivo/planta.js'
import {bosque} from './vivo/bosque.js'
import {aire} from './vivo/materia.js'
import {clima} from './vivo/luz.js'
import {dia} from './vivo/dia.js'
import {terreno} from './vivo/terreno.js'
import {suelo} from './vivo/suelo.js'
import {agua} from './vivo/agua.js'
import {cesped} from './vivo/cesped.js'
import {noche} from './vivo/noche.js'
import {reparte} from './vivo/reparto.js'
import {paseo} from './vivo/camara.js'
import {ritmo} from './vivo/ritmo.js'
const {min,max,hypot,exp,sin,round,PI}=Math,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,ss=T.MathUtils.smoothstep
// Lo que cambia según el equipo: 0 celular, 1 equipo modesto, 2 computadora.
const CALIDAD=[
 {px:256,cupo:10,retrato:80,sombra:1024,lejana:1024,hierba:.34,arbol:.78,suelo:512,variantes:1,alcance:62,aniso:2,muestras:4},
 {px:384,cupo:20,retrato:128,sombra:1536,lejana:2048,hierba:.65,arbol:1,suelo:1024,variantes:2,alcance:90,aniso:4,muestras:4},
 {px:512,cupo:32,retrato:160,sombra:2048,lejana:2048,hierba:1,arbol:1,suelo:1024,variantes:2,alcance:120,aniso:4,muestras:4}]
const LADO=500
// La luna sale baja, a un lado del valle: cabe en la misma mirada que el agua y los animales.
const LUNA=[-.45,.32,.5],AZ_LUNA=Math.atan2(.45,-.5)
// Color promedio de una planta, para pintarla en el suelo cuando está muy lejos.
const medio=sp=>{const c=(sp.hoja?.col||['#3a5a28','#7a9a45']).map(x=>new T.Color(x)),l=c.length;return [0,1,2].map(i=>c.reduce((s,x)=>s+x.toArray()[i],0)/l*.82)}
const azar=(x,z)=>{const s=sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)}
// Cede el paso cada 40 ms, no en cada pieza: con muchas pausas seguidas, el navegador hace esperar 4 ms en cada una.
let plazo=0
const respira=async()=>{if(performance.now()<plazo)return;await(globalThis.scheduler?.yield?scheduler.yield():new Promise(r=>setTimeout(r)));plazo=performance.now()+40}
// Las pruebas que revisan vértices piden que no se suelten: ?mallas
const GUARDA=/[?&]mallas\b/.test(location.search)
export const plantaDe=id=>ANTIGUAS[id]||ESPECIES[id]
export function valle({R,foto,lienzo,nivel=2,calma=false,avisa=()=>{},alTocar=()=>{}}){
 const q=CALIDAD[nivel],S=new T.Scene(),D=dia(S,R,{sombra:q.sombra})
 let W=null,noc=0,tranquilo=false,turno=0,t=0,sel=null,pausa=false,hora=null,velo=1,veloM=1,marca=0,anillo=null,atento=null
 const suelta={altura:(x,z)=>W?W.G.altura(x,z):0}
 // A pie, los animales también ocupan su lugar: sin esto, una cola podía pasar por dentro de la cámara.
 // Solo cuenta lo que queda a la altura de los ojos o más abajo; entre las patas de un saurópodo sí se cabe.
 const ca=new T.Vector3,cb=new T.Vector3
 function cuerpos(x,z){
  const ojos=max(0,W.G.altura(x,z))+2,sal=[]
  for(const M of W.M)for(const q of M.ind){
   if(hypot(q.x-x,q.z-z)>q.L+3)continue
   q.an.raiz.updateMatrixWorld(true)
   for(const u of q.an.capsulas){
    ca.setFromMatrixPosition(u.a.matrixWorld);if(u.b)cb.setFromMatrixPosition(u.b.matrixWorld);else cb.copy(u.punta).applyMatrix4(u.a.matrixWorld)
    const r=u.r*q.k,n=Math.ceil(ca.distanceTo(cb)/.4)+1;for(let i=0;i<=n;i++){const y=ca.y+(cb.y-ca.y)*i/n;if(y-r<ojos)sal.push({x:ca.x+(cb.x-ca.x)*i/n,z:ca.z+(cb.z-ca.z)*i/n,r:r+.4})}
   }
  }
  return sal
 }
 const cam=paseo(lienzo,suelta,{limite:150,orilla:LADO/2-14,copas:38,cerca:4.5,lejos:215,fov:38,quieta:calma,alTocar,alMover:x=>avisa('camara',x),estorbos:(x,z)=>W?[...(W.troncos.get((x>>3)*4096+(z>>3))||[]),...cuerpos(x,z)]:[]})
 const F=new T.Frustum(),PV=new T.Matrix4(),E=new T.Sphere(),som=new T.Vector3(),cen=new T.Vector3(),v3=new T.Vector3()
 const ve=(x,y,z,r)=>{E.center.set(x,y,z);E.radius=r;return F.intersectsSphere(E)}
 function cierra(){
  if(!W)return
  avisa('cierra');W.noche.libera();W.C.forEach(x=>x.libera());W.vida.libera();W.M.forEach(m=>m.libera());W.B.libera();S.remove(W.G.malla,W.A);W.G.libera();W.A.userData.libera();W.suelos.forEach(x=>x.libera());W=null
 }
 // Construye un valle por pasos cortos: la página nunca se queda congelada.
 async function abre(era,progreso=()=>{}){
  const mio=++turno,v=VALLES[era];sel=null;anillo=null;veloM=1
  if(W){await new Promise(r=>setTimeout(r,calma?0:420));if(mio!==turno)return}
  cierra();cam.suelta()
  const pasos=6+v.flora.length+v.manadas.length;let k=0;const da=async()=>{progreso(++k/pasos);await respira();if(mio!==turno)throw 'otro'}
  const N={v,era,M:[],suelos:[],troncos:new Map(),especies:new Map()}
  try{
   // Los animales se piden desde el principio; mientras llegan se siembra el valle.
   for(const m of v.manadas)traeLuego(m.id)
   for(const [n,o] of v.suelos){N.suelos.push(suelo(R,n,o,q.suelo));await da()}
   hora=v.hora;D.pon({hora,azimut:v.azimut,era:v.cielo??era,agua:0,dorado:0,relleno:1.2,luna:LUNA});noc=clima.noche.value;S.fog.near=v.neblina[0];S.fog.far=v.neblina[1]
   N.G=terreno(R,{lado:LADO,semilla:v.semilla,ondula:v.ondula,borde:44,vega:26,rios:v.rios,lagos:v.lagos,claros:v.claros,verdor:v.verdor,tintes:v.regiones.map(z=>({x:z.x,z:z.z,r:z.r,c:z.tinte,seca:z.seca})),veredas:senderos(v)},{suelos:N.suelos,malla:nivel?256:192,mapa:512})
   // El terreno ya tiene su copia de los suelos. La vista de cerca solo usa el primero y el tercero.
   N.suelos[1].libera();N.suelos[3].libera()
   S.add(N.G.malla);N.A=agua(N.G,D);S.add(N.A);N.noche=noche(S,N.G,{luciernagas:v.luciernagas?[180,380,680][nivel]:0,neblina:nivel?2:1});
   // El suelo verde de entonces: helechos bajos, licopodios y musgo. Todavía no había praderas de pasto.
   {const c=[.3,.6,1][nivel],H=v.tapiz||{},comun={pie:['#2c3a18','#3a4b20'],punta:['#55803a','#86a04a'],seco:['#7d6238','#9a7d49'],...H};
    N.C=[cesped(S,N.G,{ancho:30,n:9000*c,forma:'fronda',hojas:5,tramos:7,radio:.12,hoja:.0044,talla:[.10,.34],ralo:.25,comba:1.1,semilla:21,...comun}),
     cesped(S,N.G,{ancho:96,n:21000*c,forma:'fronda',hojas:4,tramos:4,radio:.24,hoja:.0058,talla:[.16,.46],ralo:.2,comba:1.1,dentro:[9,13],grueso:.0008,semilla:23,...comun}),
     cesped(S,N.G,{ancho:20,n:11500*c,hojas:12,tramos:2,radio:.1,hoja:.0062,talla:[.025,.07],ralo:.5,comba:.9,semilla:25,...comun,punta:['#6d8a3a','#93a04c']})]}
   await da()
   nitidez.lejos=nivel>1?clamp(devicePixelRatio||1,1,1.5):1
   N.B=bosque(S,R,{px:q.retrato,alista:o=>foto.prepara(o,cam.C,S)})
   const receta=v.flora.map(e=>({...e,n:round(e.n*(e.bajo?q.hierba:q.arbol))}))
   const sitios=reparte(N.G,receta,{sem:v.semilla,libre:(x,z,e)=>{
    const zona=region(v,x,z).id,ralo=e.ralo?.[zona]
    if(e.en&&!e.en.includes(zona)||ralo!=null&&azar(x,z)>ralo)return false
    // Los senderos quedan libres: ningún tronco estorba el paso de la manada.
    const a=N.G.vereda(x,z);return e.bajo?a>.35:a>1.2+(e.radio||0)*.55}})
   await da()
   for(const e of receta){
    const l=sitios.get(e.id),sp=plantaDe(e.id);if(!l.length){await da();continue}
    if(e.agua)for(const p of l)p.y=.03
    const E=especie(R,sp,{px:e.bajo?max(192,q.px/2):q.px,corte:q.px,variantes:q.variantes,luego:true,ligera:!GUARDA})
    const g=N.B.siembra(E,l,e.bajo?{lejos:false,alcance:q.alcance,celda:14}:{foto:sp.alto>20&&nivel?1.4:sp.alto>7?1:sp.alto>3?.7:.45});g.id=e.id;N.especies.set(e.id,g)
    if(sp.tronco&&!sp.leno)for(const p of l){const k=(p.x>>3)*4096+(p.z>>3);for(const [i,j] of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const c=k+i*4096+j;N.troncos.has(c)||N.troncos.set(c,[]);N.troncos.get(c).push({x:p.x,z:p.z,r:(sp.tronco.radio||.2)*p.talla*1.3})}}
    await da()
   }
   N.G.mata(receta.filter(e=>e.bajo).map(e=>({lista:sitios.get(e.id),radio:N.especies.get(e.id)?.radio*.86||.6,col:medio(plantaDe(e.id)),fuerza:e.id==='equisetites'||e.id==='cola'?.5:1.1})),q.alcance*.62,q.alcance*.98)
   sombra(N);N.B.limpia();await da()
   // Si una manada no llega (una red inestable), el valle abre sin ella; solo falla si no llega ninguna.
   let falta
   for(const [i,m] of v.manadas.entries()){await manada(S,N.G,m,selected(m.id),N.G.veredas[i],{aniso:q.aniso,estorbos:(x,z)=>N.troncos.get((x>>3)*4096+(z>>3))||[]}).then(x=>N.M.push(x),e=>{falta=e;console.warn('No llegó la manada de '+m.id,e)});await da()}
   if(!N.M.length)throw falta
   claro(N,N.M.find(m=>m.d.id===v.llega));W=N;N.vida=vida({W:N,avisa,camara:{distancia:o=>hypot(o.x-cam.actual.x,o.z-cam.actual.z)+cam.actual.d*.4}});cam.pon({...v.inicio,inc:0,alza:0})
   aire.ojo.value.copy(cam.C.position);prepara(.016);await foto.prepara(S,cam.C);if(mio!==turno)throw 'otro'
   progreso(1);veloM=0;velo=1;avisa('listo',era)
  }catch(e){
   if(W!==N){N.noche?.libera();N.C?.forEach(x=>x.libera());N.M.forEach(m=>m.libera());N.B?.libera();for(const o of[N.G?.malla,N.A])if(o)S.remove(o);N.G?.libera();N.A?.userData.libera();N.suelos.forEach(x=>x.libera())}
   if(e!=='otro')throw e
  }
 }
 // Los animales reciben más luz del cielo de noche y al atardecer; si no, quedarían como siluetas. También desde lejos,
 // para distinguirlos bajo los árboles; de cerca se quedan con su sombra natural.
 const ambiental=()=>2.1+clima.noche.value*5.5+D.e.dorado*1.4+(cam.modo==='pie'?0:ss(cam.actual.d,14,44)*1.2*(1-clima.noche.value)*(1-D.e.dorado*.7))
 function sombra(N){D.sombraLejana(LADO/2,()=>N.B.todas(),q.lejana);N.B.vuelve();som.set(-D.dir.x/D.dir.y,0,-D.dir.z/D.dir.y)}
 function prepara(dt){
  const C=cam.C;C.updateMatrixWorld();F.setFromProjectionMatrix(PV.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse));aire.ojo.value.copy(C.position)
  const pie=cam.modo==='pie',a=cam.actual;atento=pie||a.d<11?C.position:null
  for(const m of W.M)m.actualiza(pausa?0:dt,C.position,ve,{atento})
  // Las copas que tapan lo elegido se abren; de lejos el bosque queda entero y se cierra poco a poco.
  let foco={x:a.x,y:0,z:a.z,r:0,dt}
  if(sel?.tipo==='dino'&&a.d<60)foco={x:sel.q.x,y:sel.q.y+sel.q.alto*.5,z:sel.q.z,r:sel.q.L*.42,dt,pie:sel.q.y+sel.q.alto*.3}
  else if(sel?.tipo==='planta'&&a.d<130)foco={x:sel.x,y:sel.y+sel.alto*.5,z:sel.z,r:clamp(max(sel.ancho*.9,sel.alto*.3),.1,12),dt,g:sel.g,i:sel.i,pie:sel.y+sel.alto*(mix(.24,.06,ss(sel.alto,.5,2.5))-.12*ss(sel.alto,4,12))}
  // Al entrar entre los árboles, las copas entre la cámara y el lugar que se mira también se abren.
  else if(!pie&&a.d<86*holga())foco={x:a.x,y:max(0,W.G.altura(a.x,a.z))+1.4,z:a.z,r:clamp(a.d/holga()*.17,2.2,9),dt}
  // La versión de muy cerca de cada planta se arma por partes, entre un cuadro y otro, cuando alguien se acerca.
  {const p=!pie&&sel?.tipo==='planta'?sel:null;W.B.cuida(dt,{ms:cam.volando?2.5:5,cupo:q.cupo,quieto:!cam.volando&&cam.ocio>.3,urge:p?.g,cual:p?.i,lejos:p?hypot(C.position.x-p.x,C.position.y-p.y,C.position.z-p.z)/p.talla:0})}
  W.B.reparte(C,som,foco)
  v3.set(0,0,-1).applyQuaternion(C.quaternion);for(const c of W.C)c.sigue(C.position,v3,pie?null:a,pie?1:1-ss(a.d,c.hasta*.7,c.hasta))
  if(pie){v3.set(0,0,-1).applyQuaternion(C.quaternion);cen.set(C.position.x+v3.x*22,0,C.position.z+v3.z*22);D.sigue(cen,34,true)}
  else{cen.set(a.x,0,a.z);D.sigue(cen,clamp(a.d*.82,18,150),true)}
 }
 // Si el equipo no alcanza, baja la resolución antes que la fluidez, y al final aligera el bosque.
 const rit=ritmo(min(devicePixelRatio||1,[1.25,1.3,1.5][nivel]),r=>{aire.lupa.value=r.ligero?1.6:1;mide()})
 function mide(){
  const w=lienzo.clientWidth,h=lienzo.clientHeight;if(!w||!h)return
  R.setPixelRatio(rit.pr);R.setSize(w,h,false);cam.mide(w,h)
 }
 // Sin nadie moviendo nada, el valle se dibuja a treinta cuadros: los animales van despacio y se ahorra la mitad.
 const reposa=()=>cam.ocio>12&&!cam.volando&&velo===veloM
 function anima(dt){
  if(!W)return false
  // En reposo se dibuja a la mitad a propósito: eso no cuenta como lentitud.
  if(velo<.5&&!reposa())rit.cuadro(dt)
  const h=min(dt,.05);if(!pausa){t+=h;aire.tiempo.value=t}
  velo+=(veloM-velo)*(1-exp(-dt*(veloM?7:2.2)));if(Math.abs(velo-veloM)<.004)velo=veloM
  // El clima es de los dos escenarios: al volver de la vista de cerca, el valle pone otra vez el suyo.
  clima.copaP.value.z=0;clima.humedad.value=0;clima.noche.value=noc
  if(!pausa)W.vida.actualiza(h,{quieto:tranquilo,pie:cam.modo==='pie'?cam.pie:null})
  cam.actualiza(h);estrella(h);prepara(h);W.noche.actualiza(cam.modo==='pie'?cam.pie:cam.actual,clima.noche.value,lienzo.height);S.environmentIntensity=ambiental()
  // Desde arriba se mira a través de menos bruma.
  {const v=W.v.neblina,lj=cam.modo==='pie'?0:cam.actual.d;S.fog.near=v[0]+lj*.9;S.fog.far=v[1]+lj*1.6}
  // Aro de lo elegido: entra y respira despacio, sin destellos.
  const m=W.G.uniforms.marca.value,z=sel&&(sel.tipo==='dino'?sel.q:sel);marca+=((z?1:0)-marca)*(1-exp(-dt*3))
  const r0=z?(sel.tipo==='dino'?z.L:max(z.alto,z.radio)):1
  if(z){const r=sel.tipo==='dino'?z.L*.5:max(.6,min(z.radio*.7,5));m.x=z.x;m.y=z.z;m.z=m.z===1||anillo!==z?r:mix(m.z,r,.1);anillo=z}
  // Al llegar se desvanece: de cerca no hace falta señalar nada.
  m.w=marca*(.42+.06*sin(t*1.1))*(cam.modo==='pie'?0:ss(cam.actual.d,r0*1.9,r0*1.9+30))
  const a=cam.actual,u=foto.u,n=clima.noche.value,cerca=cam.modo==='pie'?0:1-ss(a.d,14,42)
  u.foco.value=sel?hypot(cam.C.position.x-(z?.x||0),cam.C.position.y-(z?.y||0),cam.C.position.z-(z?.z||0)):a.d;u.velo.value=velo;u.veloC.value.set('#0c1c19');u.t.value=t%7;u.onda.value.w=0
  u.expo.value=mix(1.2,2.35,n)+D.e.dorado*.22;u.sat.value=1.02;u.natural.value=1-n*.7;u.frio.value=n*.5;u.noche.value=n;foto.mAO.uniforms.radio.value=.8
  foto.pinta(S,cam.C,{abre:sel&&nivel&&!rit.ligero?cerca*.30:0,oclusion:!rit.ligero&&(nivel||a.d<60)?1:0})
  return true
 }
 const holgura=d=>max(.05,d*.012)
 function toca(x,y){
  if(!W)return null
  const ry=cam.rayo(x,y);let mej=null
  for(const m of W.M){const r=m.toca(ry,holgura);if(r&&(!mej||r.t<mej.t))mej=r}
  // Punto donde el rayo entra al terreno.
  let piso=null,s=ry.direction.y<0?max(0,(46-ry.origin.y)/ry.direction.y):0;const p=v3
  for(let k=0;k<420&&s<700;k++){p.copy(ry.origin).addScaledVector(ry.direction,s);const e=p.y-max(-.05,W.G.altura(p.x,p.z));if(e<.04){piso=p.clone();break}s+=max(.06,e*.55)}
  if(mej&&(!piso||mej.t<s+mej.q.L))return {tipo:'dino',id:mej.q.d.id,q:mej.q,p:mej.p}
  const b=W.B.toca(ry,piso,{chicas:cam.actual.d<70||cam.modo==='pie',vale:g=>g.id!=='roca'&&g.id!=='arenisca'&&g.id!=='leno'})
  // La misma forma puede ser otra planta según la región: la ficha sale del lugar donde crece.
  const f=b&&cual(W.era,b.g.id,region(W.v,b.x,b.z).id);if(f)return {tipo:'planta',...b,ancho:b.g.ancho*b.g.t[b.i],id:f.id}
  return piso?{tipo:'suelo',x:piso.x,z:piso.z}:null
 }
 // El animal elegido se cambia por su modelo completo cuando la cámara ya llegó. Solo en computadora y sin ahorro de datos.
 let finos=[],luego=0
 const cuadro=()=>new Promise(requestAnimationFrame)
 function detalla(q){
  clearTimeout(luego);if(nivel<2||navigator.connection?.saveData||rit.ligero)return
  luego=setTimeout(async()=>{
   if(sel?.q!==q||!W?.M.includes(q.manada))return
   // Las texturas suben a la tarjeta de una en una, en cuadros distintos.
   await q.manada.viste(q,true,async an=>{for(const t of[an.piel.map,an.piel.normalMap,an.piel.roughnessMap]){await cuadro();R.initTexture(t)}await cuadro()}).catch(()=>{})
   finos=finos.filter(x=>x!==q&&W?.M.includes(x.manada));finos.push(q);if(finos.length>2){const v=finos.shift();v.manada.viste(v,false).catch(()=>{})}
  },calma?200:2300)
 }
 function elige(o,{vuela=true}={}){
  sel=o;if(!o){cam.suelta();return}
  if(o.tipo==='dino')detalla(o.q)
  if(!vuela)return
  if(o.tipo==='dino'){const z=o.q,d=(z.L*1.34+4.8)*holga();cam.vuela({x:z.x,z:z.z,obj:z,d,alza:z.alto*.50,inc:cam.aNivel(d,.17),az:lado(z),cerca:max(3,z.L*.5)},2.6);cam.sigue(z)}
  else{
   // De pie, en el celular, lo que manda es lo ancho de la copa.
   const d=max(max(1.6,o.alto*(1.72+.34*ss(o.alto,4,14))+o.radio*.5+.35)*(1+(holga()-1)*.58),o.ancho*1.8/(.69*cam.C.aspect))
   cam.vuela({x:o.x,z:o.z,d,alza:o.alto*.5,inc:cam.aNivel(d,mix(mix(.5,.33,ss(o.alto,.12,.5)),.13,ss(o.alto,.6,9))),cerca:clamp(o.alto*.8,.55,4.5),az:mira(o,d)},2.4)
  }
 }
 // Se busca un ángulo sin troncos gruesos ni copas en medio, del lado al que le da el sol y cerca del que ya se tenía.
 function mira(o,d){
  const a0=cam.actual.az,sol=Math.atan2(D.dir.x,D.dir.z);let mej=a0,k=1e9
  for(let i=0;i<12;i++){
   const az=a0+(i%2?1:-1)*Math.ceil(i/2)*.42,sa=sin(az),cz=Math.cos(az);let pena=Math.ceil(i/2)*.35+1.8*ss(Math.abs(Math.atan2(sin(az-sol),Math.cos(az-sol))),1.3,2.7)
   for(const g of W.especies.values())if(g.alto>1.5)for(let j=0;j<g.n;j++){
    if(g===o.g&&j===o.i)continue
    const dx=g.x[j]-o.x,dz=g.z[j]-o.z,u=dx*sa+dz*cz;if(u<.4||u>d)continue
    if(Math.abs(dx*cz-dz*sa)<g.radio*g.t[j]*.55+.4)pena+=.3
   }
   if(pena<k){k=pena;mej=az}
  }
  return mej
 }
 // La manada protagonista empieza en el mejor claro de su sendero: con sol y sin copas encima. Después camina libre.
 function claro(N,m){
  const A=[...N.especies.values()].filter(g=>g.alto>4),s2=som.x*som.x+som.z*som.z;let mejor=-1e9,en=m.s
  for(let s=0;s<m.largo;s+=5){
   m.lleva(s);let p=0
   for(const q of m.ind)for(const g of A)for(let i=0;i<g.n;i++){
    const dx=q.x-g.x[i],dz=q.z-g.z[i];if(dx>60||dx<-60||dz>60||dz<-60)continue
    const alto=g.alto*g.t[i],r=g.radio*g.t[i],h=(dx*som.x+dz*som.z)/s2
    // h: a qué altura del árbol pasa el sol que llega a este animal.
    if(h>alto*.25&&h<alto&&hypot(dx-som.x*h,dz-som.z*h)<r)p-=2
    if(hypot(dx,dz)<r+q.L*.45)p-=.35
   }
   if(p>mejor){mejor=p;en=s}
  }
  // Unos pasos antes: así llega caminando a su mejor lugar.
  m.lleva(en-4)
 }
 // Al llegar se baja desde lo alto hasta la manada: completa, de tres cuartos y del lado del sol.
 function llegada(caja,seg=4.4){
  if(!W)return // otro periodo empezó a cargar antes de llegar a este
  const m=busca(W.v.llega)||W.M[0],sol=Math.atan2(D.dir.x,D.dir.z),dif=x=>Math.abs(Math.atan2(sin(x-sol),Math.cos(x-sol)));let hx=0,hz=0,x=0,z=0
  for(const q of m.ind){hx+=Math.cos(q.rumbo);hz-=sin(q.rumbo);x+=q.x/m.ind.length;z+=q.z/m.ind.length}
  const f=Math.atan2(hx,hz),az=dif(f+.98)<dif(f-.98)?f+.98:f-.98,L=[...m.ind].sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)),k=holga()
  // De cada animal: cabeza, cola y patas, en donde estarán cuando termine de bajar la cámara. Si la manada va muy
  // separada, se queda con los que van juntos.
  const P=o=>{const c=Math.cos(o.rumbo),s=-sin(o.rumbo),a=m.vel*4.6,q={x:o.x+c*a,y:o.y,z:o.z+s*a,L:o.L,alto:o.alto};return [{x:q.x+c*q.L*.4,y:q.y+q.alto,z:q.z+s*q.L*.4},{x:q.x-c*q.L*.5,y:q.y+q.alto*.4,z:q.z-s*q.L*.5},{x:q.x,y:q.y,z:q.z}]}
  let v;do{v=cam.encuadra(L.flatMap(P),{az,d0:42*k,d1:84*k,caja});L.pop()}while(!v.cabe&&L.length)
  cam.vuela({x:v.x,z:v.z,d:v.d,az},seg)
 }
 // El paisaje de una región, a la altura de los árboles. Es el mismo encuadre de la foto con la que se llega desde el mapa.
 function asoma(id){
  const r=W?.v.regiones.find(r=>r.id===id);if(!r)return null
  const o={x:r.x,z:r.z,d:42,az:r.mira,inc:cam.aNivel(42,.275),cie:.1,alza:0,fija:0};sel=null;cam.suelta();cam.pon(o);return o
 }
 // Se mira al animal de tres cuartos y de frente, por el costado más cercano a la cámara.
 function lado(z){const a=cam.actual.az,dif=x=>Math.abs(Math.atan2(sin(x-a),Math.cos(x-a))),p=z.rumbo+PI/2+.98,q=z.rumbo+PI/2-.98;return dif(p)<dif(q)?p:q}
 // Dos animales en la misma toma: la cámara se pone de lado y los sigue juntos.
 function pareja(a,b){
  sel=null;cam.suelta();const D=hypot(a.x-b.x,a.z-b.z),L=max(a.L,b.L),g=Math.atan2(b.x-a.x,b.z-a.z)+PI/2,gira=x=>Math.abs(Math.atan2(sin(x-cam.actual.az),Math.cos(x-cam.actual.az))),az=gira(g)<gira(g+PI)?g:g+PI
  const o={get x(){return(a.x+b.x)/2},get z(){return(a.z+b.z)/2}};cam.vuela({x:o.x,z:o.z,obj:o,d:max(9,(D+L*1.3)*1.45)*holga(),alza:max(a.alto,b.alto)*.4,inc:.04,az,cerca:max(4,L*.6)},3);cam.sigue(o)
 }
 // Mirar al cielo: desde la orilla más abierta, hacia donde sale la luna. A pie, solo se levanta la cabeza.
 // Viendo al cielo no hay suelo de donde agarrar: arrastrar mira alrededor.
 function cielo(){
  if(cam.modo==='pie'){cam.voltea(AZ_LUNA,.36);return}
  const a=cam.actual,l=W.v.mirador||W.v.lagos[0],d=(l.r||14)*1.25+12
  sel=null;cam.suelta();cam.vuela({x:l.x,z:l.z,d,az:AZ_LUNA+(l.gira||0),...cam.haciaArriba(.55),alza:.76,fija:1,cerca:8},hypot(a.x-l.x,a.z-l.z)>40?3.4:2.6)
 }
 // De noche cae una estrella fugaz de vez en cuando, cerca de donde se mira. Con movimiento reducido no hay.
 let fug=4;const fz=D.bov.u.fugaz.value
 function estrella(dt){
  if(calma||clima.noche.value<.7){fz.w=0;return}
  if(fz.w>0||fug<0){
   if(fug<0){fug=7+Math.random()*13;const g=(cam.modo==='pie'?cam.pie.az:cam.actual.az)+PI;fz.set(g+(Math.random()-.5)*.9,.30+Math.random()*.35,0,.001)}
   fz.z+=dt*1.25;fz.w=sin(min(1,fz.z)*PI);if(fz.z>=1)fz.w=0
  }else fug-=dt
 }
 // En una pantalla angosta cabe menos a lo ancho: la cámara se aleja para que se vea completo.
 const holga=()=>{const k=cam.C.aspect;return k<1?1+(1-k)*.95:1}
 const busca=id=>W?.M.find(m=>m.d.id===id)
 // «Verlo de cerca» usa las plantas de la región con todo su detalle: las que falten se arman antes de entrar, sin congelar la página.
 async function afina(id){
  const w=W,r=w?.v.manadas.find(m=>m.id===id)?.region
  for(const e of w?.v.flora||[]){const E=(!e.en||e.en.includes(r))&&w.especies.get(e.id)?.E;if(E?.falta)for(const _ of E.afina()){await respira();if(W!==w)return}}
 }
 // Un ejemplar de la planta: el más cercano a donde se mira y con espacio para verlo, o uno al azar lejos de «lejosDe».
 function ejemplar(id,lejosDe){
  const f=FLORA[id];if(!f||!W)return null
  const a=cam.actual;let m=null,k=1e9,g=null
  for(const nombre of[f.modelo,...f.tambien||[]]){
   const s=W.especies.get(nombre);if(!s)continue
   for(let i=0;i<s.n;i++){
    const x=s.x[i],z=s.z[i],r=hypot(x,z);if(r>135||!f.en.includes(region(W.v,x,z).id))continue
    let d
    if(lejosDe){if(hypot(x-lejosDe.x,z-lejosDe.z)<20)continue;d=Math.random()}
    else{
     d=hypot(x-a.x,z-a.z)+Math.abs(s.t[i]-1)*40+(W.G.claro(x,z)>.2||W.G.vereda(x,z)<9?0:26)
     // Entre árboles pegados tampoco se distinguiría: mejor una con aire alrededor.
     if(s.alto>2.5){const R=s.radio*s.t[i]*1.5+2;for(const o of W.especies.values())if(o.alto>2.5)for(let j=0;j<o.n;j++)if((o!==s||j!==i)&&Math.abs(o.x[j]-x)<R&&Math.abs(o.z[j]-z)<R)d+=7}
     // Junto a un animal grande no se vería la planta.
     for(const m of W.M)for(const q of m.ind)if(hypot(x-q.x,z-q.z)<q.L*.8+3)d+=70
    }
    if(d<k){k=d;m=i;g=s}
   }
   if(g)break
  }
  return g&&{tipo:'planta',id,g,i:m,x:g.x[m],y:g.y[m],z:g.z[m],talla:g.t[m],alto:g.alto*g.t[m],radio:g.radio*g.t[m],ancho:g.ancho*g.t[m]}
 }
 function pantalla(x,y,z){v3.set(x,y,z).project(cam.C);return {x:(v3.x+1)/2*lienzo.clientWidth,y:(1-v3.y)/2*lienzo.clientHeight,fr:v3.z<1,ve:v3.z<1&&Math.abs(v3.x)<1.02&&Math.abs(v3.y)<1.02}}
 return {S,cam,D,cielo,pareja,get vida(){return W?.vida},set tranquilo(x){tranquilo=x},abre,cierra,anima,mide,toca,elige,llegada,asoma,busca,afina,ejemplar,pantalla,nivel,
  get mundo(){return W},get sel(){return sel},get era(){return W?.era},reposa,
  region(){return W?region(W.v,cam.actual.x,cam.actual.z):null},
  get pausa(){return pausa},set pausa(x){pausa=x},
  async hora(h,dorado=0){hora=h;if(!W)return;veloM=1;await new Promise(r=>setTimeout(r,calma?0:420));D.pon({hora:h,dorado});noc=clima.noche.value;sombra(W);veloM=0},
  ruge(q){const m=q?.manada;if(m?.ruge(q))setTimeout(()=>avisa('rugido',q),320)},
  set velo(x){velo=veloM=x},get ritmo(){return {pr:rit.pr,ligero:rit.ligero,visibles:W?.B.visibles}}}
}
const pedidos=new Set()
import {traer} from './animal.js'
function traeLuego(id){if(!pedidos.has(id)){pedidos.add(id);traer(id+'~').catch(()=>pedidos.delete(id))}}
