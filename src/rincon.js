import * as T from 'three'
import {bosque} from './vivo/bosque.js'
import {cesped} from './vivo/cesped.js'
import {semilla} from './vivo/luz.js'
import {plantaDe} from './valle.js'
import {altura,franja,empuje,LARGO,NIV} from './mundo.js'
// Las plantas que se ven de cerca: las mismas del valle y solo las de la región del animal, sembradas a lo largo de la senda.
// La siembra mide LARGO y se repite. Las especies son prestadas del valle: aquí no se hornea nada.
const {min,max,hypot,round,abs,PI}=Math,SUBE=.36
// Franjas a lo ancho, en z: la senda va en cero, la cámara en +14 y el río en −8.
const ENFRENTE=[2.1,5.5],ATRAS=[-4.3,-1.75],ORILLA=[-5.5,-4.45],OTRA=[-12.3,-11.1],FONDO=[-17,-12.2],MONTE=[-41,-13.6]
export function rincon(S,R,W,lugar,k,{nivel=2}={}){
 const r=semilla(700+lugar.edad),B=bosque(S,R),c=[.42,.72,1][nivel],seca=lugar.seca||0,puestas=[],L=new Map()
 const mide=x=>abs(x-LARGO*round(x/LARGO)),cabe=(x,z,d)=>!puestas.some(q=>hypot(mide(q[0]-x),q[1]-z)<d+q[2])
 const E=W.v.flora.filter(e=>!e.en||e.en.includes(lugar.id)).map(e=>{const sp=plantaDe(e.id);return {id:e.id,e,sp,g:W.especies.get(e.id),ralo:e.ralo?.[lugar.id]??1,t:e.talla||[.8,1.2]}}).filter(o=>o.g)
 // tope: qué tan alta puede ser ahí. grupo: [cuántas juntas, a qué distancia].
 function siembra(o,n,[z0,z1],{tope=99,aire=0,grupo=null,cerca=true,y=null,hunde=.03,giro=null,talla=k,sesgo=1}={}){
  const llave=o.id+(cerca?'':'~');if(!L.has(llave))L.set(llave,{o,cerca,l:[]});const l=L.get(llave).l
  let nido=null
  for(let i=0,hechas=0;i<n*14&&hechas<n;i++){
   let x=r()*LARGO-LARGO/2,z=z0+(z1-z0)*r()
   if(grupo){if(nido&&nido.q-->0){const a=r()*2*PI,d=Math.sqrt(r())*grupo[1];x=nido.x+Math.cos(a)*d;z=nido.z+Math.sin(a)*d*.6;if(z<z0||z>z1)continue}else nido={x,z,q:round(grupo[0]*(.4+r()))}}
   const s=min((o.t[0]+(o.t[1]-o.t[0])*r()**sesgo)*talla,tope/o.sp.alto);if(aire&&!cabe(x,z,aire*s))continue
   if(aire)puestas.push([x,z,aire*s])
   l.push({x,y:y??altura(x,z)-hunde*s,z,giro:giro===null?r()*2*PI:giro+(r()-.5)*.5,talla:s,azar:r(),v:Math.floor(r()*8)});hechas++
  }
 }
 const roca=o=>o.id==='roca'||o.id==='arenisca',junco=o=>!roca(o)&&o.e.orilla?.[1]<=9,es=f=>E.filter(f),
  arboles=es(o=>!o.e.bajo&&!o.e.agua&&!roca(o)&&!junco(o)&&o.id!=='leno'&&o.sp.alto>=7.5),
  medianos=es(o=>!o.e.bajo&&!o.e.agua&&!roca(o)&&!junco(o)&&o.id!=='leno'&&o.sp.alto<7.5&&o.sp.alto>=2.6),
  matas=es(o=>!o.e.bajo&&!o.e.agua&&!roca(o)&&!junco(o)&&o.id!=='leno'&&o.sp.alto<2.6),
  tapiz=es(o=>o.e.bajo&&!junco(o)),pesa=l=>l.reduce((s,o)=>s+o.e.n*o.ralo,0)||1
 // Primero lo grande: pocos troncos junto al río para dar escala, y el monte del otro lado.
 // El tronco más cercano al paso queda detrás del animal; nada alto crece del lado de la cámara.
 // Una copa ancha y baja alcanzaría al animal: esas crecen en la otra orilla.
 const junto=(o,z)=>o.g.alto<1.68*o.g.radio||o.id==='conifera'&&k>1.9?[-12.6,-11.6]:[-4.3,z]
 for(const o of arboles){const q=o.e.n*o.ralo/pesa(arboles);siembra(o,round(5*q+.3),junto(o,-3.5),{aire:2.6});siembra(o,round(64*q*(1-seca*.6)*(.6+.4*c)),MONTE,{aire:o.e.radio*.62,cerca:false})}
 for(const o of medianos){const q=o.e.n*o.ralo/pesa(medianos);siembra(o,round(7*q+.4),junto(o,-3.3),{aire:1.3,tope:6});siembra(o,round(30*q*(1-seca*.5)),[-24,-12.4],{aire:o.e.radio*.6,cerca:false})}
 for(const o of matas){const q=o.e.n*o.ralo/pesa(matas),arena=seca>.8;siembra(o,round(15*q),ATRAS,{aire:.55,tope:arena?1.5:2.1,grupo:[3,arena?1.6:3]});siembra(o,round((arena?4:7)*q),[3.4,5.5],{aire:.6,tope:arena?.5:.62});siembra(o,round((arena?34:26)*q),arena?[-30,-5]:FONDO,{aire:.8,tope:arena?2.6:99,grupo:arena?[4,2.5]:null,cerca:false})}
 for(const o of es(junco)){siembra(o,round(150*c),ORILLA,{grupo:[16,1.5],hunde:.1,talla:min(1.5,k)});siembra(o,round(110*c),OTRA,{grupo:[16,2],hunde:.1,cerca:false,talla:min(1.5,k)})}
 for(const o of es(o=>o.e.agua))siembra(o,round(9*c),[-10.4,-6.4],{y:NIV+.02,aire:.7,talla:min(1.1,k)*.62})
 for(const o of tapiz){const q=o.e.n>1e4?1:.30,g=[9,1.7];siembra(o,round(330*q*c),ATRAS,{grupo:g,tope:1.35});siembra(o,round(170*q*c),[2.1,3.4],{grupo:g,tope:.36});siembra(o,round(150*q*c),[3.4,5.6],{grupo:g,tope:.56});siembra(o,round(240*q*c),FONDO,{grupo:g,cerca:false})}
 for(const o of es(roca)){const p={sesgo:5,grupo:[8,1.5],hunde:.26,talla:min(1.35,k)},t=seca>.8?1.6:1;siembra(o,round(120*t*c),ATRAS,{...p,tope:.9});siembra(o,round(80*t*c),ENFRENTE,{...p,tope:.42});if(franja.rio)siembra(o,round(70*c),[-5.6,-4.3],{...p,tope:.8});siembra(o,round(26*t),seca>.8?[-30,-6]:FONDO,{...p,sesgo:2,cerca:false})}
 for(const o of es(o=>o.id==='leno')){siembra(o,1,[-3.7,-3.2],{giro:0,talla:.62*min(1.3,k),aire:1});siembra(o,2,[-15,-12.8],{giro:0,cerca:false})}
 for(const {o,cerca,l} of L.values())if(l.length)B.siembra(o.g.E,l,{presta:o.g,celda:9,sombra:cerca,fino:cerca?[1,1.8,2][nivel]:1,...((o.g.alcance<1e8||o.sp.flores?.flota)&&{lejos:false,alcance:o.g.alcance})})
 // ---------- la alfombra de helechos bajos ----------
 const N=512,al=new Uint16Array(N*N),mp=new Uint8Array(N*N*4),ss=T.MathUtils.smoothstep
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*LARGO,z=((j+.5)/N-.5)*LARGO,q=j*N+i;al[q]=T.DataUtils.toHalfFloat(altura(x,z)+SUBE);mp[q*4+1]=255*(1-ss(abs(z+.05),.85,2.0))}
 const tex=(d,f,t,n=N)=>{const o=new T.DataTexture(d,n,n,f,t);o.wrapS=T.RepeatWrapping;o.minFilter=o.magFilter=T.LinearFilter;o.needsUpdate=true;return o},
  altoT=tex(al,T.RedFormat,T.HalfFloatType),mapaT=tex(mp,T.RGBAFormat,T.UnsignedByteType),regionT=tex(new Uint8Array([...lugar.tinte.map(v=>min(255,v*127.5)),seca*255]),T.RGBAFormat,T.UnsignedByteType,1)
 const piso={alturas:altoT,uniforms:{mapaT:{value:mapaT},regionT:{value:regionT},ladoT:{value:LARGO}}},H=W.v.tapiz||{},comun={pie:['#2c3a18','#3a4b20'],punta:['#55803a','#86a04a'],seco:['#7d6238','#9a7d49'],...H},t=min(1.7,k)
 const C=seca>.8?[]:[
  cesped(S,piso,{ancho:34,n:13000*c,forma:'fronda',hojas:5,tramos:7,radio:.12*t,hoja:.0044*t,talla:[.09*t,.30*t],ralo:.25,comba:1.1,semilla:21,pisan:empuje,...comun}),
  cesped(S,piso,{ancho:34,n:13000*c,hojas:12,tramos:2,radio:.1*t,hoja:.0062,talla:[.025*t,.07*t],ralo:.5,comba:.9,semilla:25,...comun,punta:['#6d8a3a','#93a04c']}),
  cesped(S,piso,{ancho:88,n:9000*c,forma:'fronda',hojas:4,tramos:4,radio:.24*t,hoja:.0058*t,talla:[.16*t,.44*t],ralo:.3,comba:1.1,grueso:.0008,semilla:23,...comun})]
 // delante: lo más alto que crece entre la cámara y el animal. Lo cuida una prueba.
 return {B,delante:max(0,...[...L.values()].flatMap(({o,l})=>l.filter(q=>q.z>1).map(q=>q.talla*o.sp.alto))),ids:[...new Set([...L.values()].filter(q=>q.l.length).map(q=>q.o.id))],
  // avance: cuánto se ha caminado. som: hacia dónde cae la sombra, por metro de altura.
  mueve(cam,avance,som){
   B.corre(avance,LARGO);B.reparte(cam,som,null)
   C.forEach((q,i)=>{q.malla.matrix.makeTranslation(-avance,-SUBE,0);q.malla.matrixWorldNeedsUpdate=true;q.uniforms.centro.value.set(avance+cam.position.x*.25,i<2?-.5:-24)})
  },
  libera(){B.libera();C.forEach(q=>q.libera());for(const q of[altoT,mapaT,regionT])q.dispose()}}
}
