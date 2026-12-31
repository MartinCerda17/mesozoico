import {Vector3} from 'three'
import {aire} from './vivo/materia.js'
const aqui=new Vector3()
// Lo que los animales hacen entre ellos y con su valle: beber, jalar ramas, jugar, llamarse, medir fuerzas y defenderse.
// Cada escena sale de una pista fósil, pero la escena en sí es imaginada. Nadie muere: la mayoría de las cacerías falla.
const {hypot,atan2,cos,sin,PI,min,max,abs,random}=Math
const uno=L=>L[random()*L.length|0]
// Cómo responde cada herbívoro cuando se acerca un cazador: con la cola, de frente, o huye.
const DEFIENDE={stegosaurus:'cola',ankylosaurus:'cola',diplodocus:'cola',brachiosaurus:'cola',cetiosaurus:'cola',sauropelta:'frente',triceratops:'frente',styracosaurus:'frente',protoceratops:'frente',iguanodon:'frente'}
// Comían lagartijas y otros animales pequeños: no rondan a nadie de su tamaño.
const CHICOS=new Set(['sinosauropteryx','eoraptor','coelophysis'])
const DUELO=new Set(['triceratops','styracosaurus','protoceratops','pachycephalosaurus','ankylosaurus','stegosaurus','ceratosaurus','megalosaurus','iguanodon'])
const LLAMA=new Set(['parasaurolophus','edmontosaurus','brachiosaurus','diplodocus','cetiosaurus','plateosaurus','tenontosaurus','iguanodon','psittacosaurus'])
// Los que alcanzan las ramas de un árbol sin treparse.
const RAMAS=new Set(['plateosaurus','brachiosaurus','cetiosaurus','diplodocus','iguanodon','edmontosaurus','parasaurolophus','tenontosaurus','stegosaurus'])
export function vida({W,avisa=()=>{},camara}){
 const G=W.G,gota=W.A.userData.gota,arboles=[...W.especies.values()].filter(g=>g.alto>4)
 let escena=null,prox=9+random()*6,ultima='',rama=null,sac=0
 const seco=(x,z,r=0)=>hypot(x,z)<138&&G.rio(x,z)>r
 // Baja por la pendiente hasta dejar el cuerpo a esta distancia de la orilla.
 function orilla(x,z,a){
  for(let i=0;i<46;i++){const d=G.rio(x,z)-a;if(abs(d)<.35)break;const gx=G.rio(x+1.2,z)-G.rio(x-1.2,z),gz=G.rio(x,z+1.2)-G.rio(x,z-1.2),l=hypot(gx,gz)||1;x-=gx/l*d*.6;z-=gz/l*d*.6}
  const gx=G.rio(x+1.2,z)-G.rio(x-1.2,z),gz=G.rio(x,z+1.2)-G.rio(x,z-1.2)
  return abs(G.rio(x,z)-a)<1.2?{x,z,rumbo:atan2(gz,-gx)}:null
 }
 const suelta=q=>{q.meta=null;q.atento=null;q.prisa=1;q.alzaM=q.mascaM=0}
 // ---------- cada manada cuando se detiene ----------
 function alParar(M){
  if(escena?.M?.includes(M)||M.m.agua)return
  const L=M.d.length,q0=M.ind[0],r=random()
  // Beber: van a la orilla uno junto a otro y bajan la cabeza.
  if(G.rio(q0.x,q0.z)<24+L*.3&&r<.6){
   const o=orilla(q0.x,q0.z,L*.33+.4);if(!o)return
   const tx=sin(o.rumbo),tz=cos(o.rumbo);let k=0
   for(const q of M.ind){const j=(k%2?1:-1)*Math.ceil(k/2);k++;const e=j*(L*.42+1.1),p=orilla(o.x+tx*e,o.z+tz*e,q.L*.33+.4);if(!p||hypot(p.x-q.x,p.z-q.z)>L*1.5+34)continue
    q.meta={...p,tipo:'bebe',alLlegar:q=>{q.meta.come=1;q.fin=8+random()*6;q.gt=1.6}}}
   return
  }
  // Ramonear: cada quien busca un árbol cerca y estira el cuello.
  if(RAMAS.has(M.d.id)&&r<.85){const ya=new Set();for(const q of M.ind)if(q.k>.6&&random()<.8)ramonea(q,ya)}
 }
 function ramonea(q,ya){
  let m=null,k=q.L*.9+20
  for(const g of arboles)for(let i=0;i<g.n;i++){const x=g.x[i],z=g.z[i],d=hypot(x-q.x,z-q.z);if(d>k||d<q.L*.45)continue;const c=((x*8|0)*7919+(z*8|0));if(ya.has(c))continue;const e=q.L*.47+g.radio*g.t[i]*.42,px=x+(q.x-x)/d*e,pz=z+(q.z-z)/d*e;if(!seco(px,pz,2))continue;k=d;m={x,z,px,pz,c,r:g.radio*g.t[i],h:g.alto*g.t[i]}}
  if(!m)return
  ya.add(m.c);q.meta={x:m.px,z:m.pz,rumbo:atan2(-(m.z-m.pz),m.x-m.px),tipo:'rama',arbol:m,alLlegar:q=>{q.alzaM=min(1,max(.35,(m.h*.5-q.alto*.4)/(q.alto*.6)));q.mascaM=1;q.fin=9+random()*7}}
 }
 // ---------- escenas entre varios ----------
 const pausa=function*(s,f){let t=0;while(t<s){if(f?.())return true;t+=yield}return false}
 const llego=q=>()=>q.meta?.ya
 const hacia=(q,o)=>atan2(-(o.z-q.z),o.x-q.x)
 const junto=(q,o,e)=>{const d=hypot(q.x-o.x,q.z-o.z)||1;return {x:o.x+(q.x-o.x)/d*e,z:o.z+(q.z-o.z)/d*e,rumbo:hacia(q,o)}}
 function ruge(q){if(q.manada.ruge(q)&&camara.distancia(q)<95)avisa('rugido',{d:q.d,lejos:camara.distancia(q)})}
 function anuncia(texto,a,b,pista){escena.a=a;escena.b=b;escena.vista=true;avisa('escena',{texto,a,b,pista})}
 function* acecho(C,P){
  const c=C.ind[0];let p=P.ind.reduce((m,q)=>q.k>.8&&hypot(q.x-c.x,q.z-c.z)<hypot(m.x-c.x,m.z-c.z)?q:m)
  const modo=P.d.length>C.d.length*.55?DEFIENDE[P.d.id]||'huye':'huye',R=(c.L+p.L)*.62+3
  P.estado='quieta';P.t=0;P.dura=110;c.prisa=1.7;c.atento=p
  // Se acerca sin avisar; la escena se anuncia cuando ya va a pasar algo.
  let t=0;while(t<100){c.meta={...junto(c,p,R),cerca:1.2};if(hypot(c.x-p.x,c.z-p.z)<R+9)break;t+=yield}
  if(t>=100)return
  anuncia(`${C.d.name} ronda a ${P.d.name}`,c,p,modo==='huye'||P.d.id==='stegosaurus'||P.d.id==='triceratops'?modo:'defensa')
  c.prisa=.9;for(const q of P.ind)q.atento=c
  yield* pausa(3.2,()=>hypot(c.x-p.x,c.z-p.z)<R+1.5);ruge(p);yield* pausa(1.6)
  if(modo==='huye'){
   c.meta={...junto(c,p,p.L*.5)};c.prisa=1.9;ruge(c)
   P.estado='anda';P.prisa=2.1;P.dura=99;yield* pausa(1)
   let s=0;while(s<8){c.meta={x:p.x,z:p.z};s+=yield}
   c.meta={x:c.x,z:c.z,rumbo:hacia(c,p)};P.prisa=1.5;yield* pausa(2);ruge(c);yield* pausa(3)
  }else{
   const crias=P.ind.filter(q=>q.k<.75);for(const q of crias){const e=p.L*.7+2,d=hypot(p.x-c.x,p.z-c.z)||1;q.prisa=1.7;q.meta={x:p.x+(p.x-c.x)/d*e,z:p.z+(p.z-c.z)/d*e}}
   for(const q of P.ind)if(q.k>=.75)q.meta={x:q.x,z:q.z,rumbo:hacia(q,c)+(modo==='cola'?PI*.86:0)}
   yield* pausa(6,llego(p))
   for(let i=0;i<3;i++){
    if(modo==='cola'){for(const q of P.ind)if(q.k>=.75)q.an.azota(1.2)}
    else{p.prisa=1.7;p.meta={...junto(p,c,(c.L+p.L)*.52)};p.comeM=.4}
    if(!i)ruge(p);yield* pausa(1.5)
    const d=hypot(c.x-p.x,c.z-p.z)||1,e=2.2+i;c.meta={x:c.x+(c.x-p.x)/d*e*.2,z:c.z+(c.z-p.z)/d*e*.2,rumbo:hacia(c,p)};if(i===1)ruge(c);yield* pausa(1.9)
   }
  }
  // Se rinde y regresa a su sendero.
  c.prisa=1.1;c.meta=null;c.atento=null;yield* pausa(3)
 }
 function* duelo(M,a,b){
  const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,d=hypot(a.x-b.x,a.z-b.z)||1,ux=(a.x-b.x)/d,uz=(a.z-b.z)/d,e=a.L*.40
  const pon=(k)=>{a.meta={x:mx+ux*e*k,z:mz+uz*e*k,rumbo:atan2(uz,-ux),cerca:.5+a.L*.05};b.meta={x:mx-ux*b.L*.40*k,z:mz-uz*b.L*.40*k,rumbo:atan2(-uz,ux),cerca:.5+a.L*.05}}
  a.atento=b;b.atento=a;pon(1.75);yield* pausa(16,()=>a.meta.ya&&b.meta.ya)
  anuncia(`Dos ${M.d.name} miden fuerzas`,a,b,['triceratops','pachycephalosaurus'].includes(M.d.id)?'craneo':'duelo');yield* pausa(1.5);ruge(a)
  for(let i=0;i<4;i++){pon(1.12);a.prisa=b.prisa=1.5;a.meta.come=b.meta.come=.38;yield* pausa(1.7);pon(1.42);a.prisa=b.prisa=.9;yield* pausa(1.8)}
  ruge(uno([a,b]))
 }
 function* juego(M,h,m){
  h.prisa=1.75;m.atento=h;m.meta={x:m.x,z:m.z,rumbo:m.rumbo};let g=atan2(h.z-m.z,h.x-m.x);const s=random()<.5?1:-1
  anuncia(`Una cría de ${M.d.name} corre alrededor de un adulto`,m,h,'juego')
  for(let i=0;i<9;i++){g+=s*.78;const e=m.L*.62+h.L*.4;h.meta={x:m.x+cos(g)*e,z:m.z+sin(g)*e,cerca:h.L*.5};yield* pausa(4,llego(h))}
  h.meta=junto(h,m,m.L*.42);h.prisa=1;yield* pausa(4)
 }
 function* llamado(M,otros){
  const a=M.ind[0];for(const q of M.ind)if(q!==a)q.atento=a
  M.estado='quieta';M.t=0;M.dura=16;anuncia(`${M.d.name} llama a los suyos`,a,M.ind[1]||a,'llamado');yield* pausa(1.2);ruge(a);yield* pausa(3)
  for(const q of M.ind.slice(1,4)){ruge(q);yield* pausa(1.6)}
  const o=otros.length&&uno(otros);if(o){for(const q of o.ind)q.atento=a;ruge(o.ind[0]);yield* pausa(3);for(const q of o.ind)q.atento=null}
 }
 // ---------- cuál toca ----------
 function escoge(solo){
  const L=[],F=W.M.filter(M=>!M.ind.some(q=>q.meta||q.libre)),c=M=>camara.distancia(M.ind[0])
  // Solo ronda a quien alcanza a pie en poco más de un minuto.
  for(const C of F)if(C.d.meat&&!C.m.agua&&!CHICOS.has(C.d.id))for(const P of F)if(!P.d.meat&&P.region===C.region){const d=hypot(C.ind[0].x-P.ind[0].x,C.ind[0].z-P.ind[0].z);if(d<min(118,C.vel*130))L.push({tipo:'acecho',M:[C,P],cerca:min(c(C),c(P))*.8,hace:()=>acecho(C,P)})}
  for(const M of F){
   const A=M.ind.filter(q=>q.k>.8),h=M.ind.find(q=>q.k<.75)
   if(DUELO.has(M.d.id)&&A.length>1)L.push({tipo:'duelo',M:[M],cerca:c(M),hace:()=>duelo(M,A[0],A[1])})
   if(h&&A.length&&!M.d.meat)L.push({tipo:'juego',M:[M],cerca:c(M),hace:()=>juego(M,h,A[0])})
   if(LLAMA.has(M.d.id))L.push({tipo:'llamado',M:[M],cerca:c(M),hace:()=>llamado(M,F.filter(o=>o!==M&&o.region===M.region))})
  }
  const V=solo?L.filter(o=>o.tipo===solo):L.filter(o=>o.tipo+o.M[0].d.id!==ultima)
  if(!V.length)return null
  // De preferencia, lo que está cerca de donde se mira.
  V.sort((a,b)=>a.cerca*(.6+random()*.8)-b.cerca*(.6+random()*.8));return V[0]
 }
 function empieza(o){if(!o)return false;escena={...o,g:o.hace()};ultima=o.tipo+o.M[0].d.id;escena.g.next();return true}
 function termina(){if(!escena)return;for(const M of escena.M){M.prisa=1;M.t=0;M.dura=8+random()*8;M.estado='anda';for(const q of M.ind)suelta(q)}escena=null;prox=16+random()*16;avisa('escena',null)}
 W.M.forEach(M=>{M.alParar=alParar})
 return {
  get escena(){return escena},escoge,termina,
  // Empieza una escena de este tipo ahora mismo (o la que se pueda).
  pide(tipo){termina();return empieza(escoge(tipo))},
  // Si se elige a un animal que está en una escena, la escena sigue: es justo lo que se quiere ver.
  actualiza(dt,{quieto=false,pie=null}={}){
   for(const M of W.M)for(const q of M.ind){
    const m=q.meta
    if(m?.ya&&q.fin!=null&&(q.fin-=dt)<0){q.fin=null;q.alzaM=q.mascaM=0;q.meta=null}
    if(m?.tipo==='bebe'&&m.ya&&q.come>.7&&q.vis&&(q.gt-=dt)<0){q.gt=.9+random()*.8;q.an.cabeza(aqui);const f=cos(q.rumbo)*q.L*.05,h=-sin(q.rumbo)*q.L*.05;gota(aqui.x+f,aqui.z+h,.55);if(q.D<34)avisa('bebe',q)}
    // Al vadear, cada pisada deja su anillo.
    if(q.vis&&q.D<90&&q.mov>.2&&G.rio(q.x,q.z)<.4)for(const p of q.an.est.golpes){aqui.copy(p);q.an.cuerpo.localToWorld(aqui);gota(aqui.x,aqui.z,.9)}
    // Quien camina entre ellos los pone alerta: los chicos se apartan.
    if(pie&&q.L<4&&!q.meta&&!escena&&hypot(q.x-pie.x,q.z-pie.z)<q.L*.8+2.4&&M.prisa===1){M.estado='anda';M.prisa=2;M.t=0;M.dura=6;M.susto=5}
   }
   for(const M of W.M)if(M.susto>0&&(M.susto-=dt)<=0)M.prisa=1
   // El árbol más cercano a la cámara del que alguien come se mueve de verdad.
   let mejor=null,k=1e9;for(const M of W.M)for(const q of M.ind)if(q.meta?.tipo==='rama'&&q.meta.ya&&q.vis&&q.D<k){k=q.D;mejor=q}
   const tira=mejor?(.5+.5*sin(mejor.an.est.t*1.7))**2*mejor.alza:0;sac+=(tira-sac)*min(1,dt*4)
   if(mejor)rama=mejor.meta.arbol
   aire.sacude.value.set(rama?.x||0,rama?.z||0,.8,rama&&sac>.01?sac*.10:0)
   if(escena){const r=escena.g.next(dt);if(r.done)termina()}
   else if(!quieto&&(prox-=dt)<0&&!empieza(escoge()))prox=8
  },
  libera(){aire.sacude.value.w=0;escena=null}
 }
}
