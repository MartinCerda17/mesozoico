import * as T from 'three'
import {animal} from './animal.js'
// Una manada recorre su sendero: camina, se detiene a comer, mira y a veces llama. Cada animal avanza con su propio paso.
// Si alguien le pone una meta (`q.meta`), deja el sendero, camina hasta ahí por su cuenta, hace lo suyo y vuelve. Eso lo reparte vida.js.
const {sin,cos,abs,min,max,exp,hypot,atan2,random,PI}=Math,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp
const V=()=>new T.Vector3(),a=V(),b=V(),c=V(),h=V(),TAU=PI*2
const giraA=(x,y)=>{let d=(y-x)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d}
export const cadencia=L=>L>13?.44:L>6?.60:.92
export async function manada(S,G,m,d,linea,{aniso=4,estorbos=null}={}){
 // Sendero medido cada medio metro para ir a cualquier punto sin buscar.
 const L=linea.length,ac=[0];for(let i=0;i<L;i++){const p=linea[i],q=linea[(i+1)%L];ac.push(ac[i]+hypot(q[0]-p[0],q[1]-p[1]))}
 const largo=ac[L],N=Math.ceil(largo/.5),cx=new Float32Array(N),cz=new Float32Array(N)
 for(let i=0,j=0;i<N;i++){const s=i/N*largo;while(ac[j+1]<s)j++;const u=(s-ac[j])/(ac[j+1]-ac[j]||1),p=linea[j%L],q=linea[(j+1)%L];cx[i]=mix(p[0],q[0],u);cz[i]=mix(p[1],q[1],u)}
 // Suaviza: un animal de veinte metros no puede dar vueltas cerradas.
 const v=max(2,Math.round(d.length*.5));for(let t=0;t<3;t++)for(const C of[cx,cz]){const o=C.slice();let s=0;for(let i=-v;i<=v;i++)s+=o[(i+N)%N];for(let i=0;i<N;i++){C[i]=s/(2*v+1);s+=o[(i+v+1)%N]-o[(i-v+N)%N]}}
 const en=(C,s)=>{const x=((s/largo%1+1)%1)*N,i=x|0,u=x-i;return C[i%N]*(1-u)+C[(i+1)%N]*u}
 const ans=await Promise.all(m.tallas.slice(0,m.n).map(()=>animal(d.id+'~',{aniso})))
 const cad=cadencia(d.length),Lg=d.length
 let hueco=0
 const ind=ans.map((an,i)=>{
  const k=m.tallas[i],caza=d.meat
  // Los jóvenes van junto a un adulto; el resto guarda distancia de cuerpo entero.
  if(i)hueco+=(k<.7?.42:Lg>13?1.12:.86)*Lg
  const lado=i?(i%2?1:-1)*(Lg>13?.20:.42)*Lg*(k<.7?1.25:.8+.4*random()):0
  an.raiz.scale.setScalar(k);an.raiz.rotation.order='YZX';S.add(an.raiz)
  return {an,k,i,gap:hueco,s:0,lado,ladoA:lado,fase:random(),mov:.8,rumbo:0,x:0,y:0,z:0,meta:null,libre:false,dx:0,dz:0,prisa:1,alza:0,alzaM:0,masca:0,mascaM:0,atento:null,L:Lg*k,cad:cad/Math.sqrt(k),come:0,comeM:0,ruge:-9,t0:random()*9,deuda:0,dt:0,manada:null,d,vis:true}
 })
 // La manada va al paso del más lento.
 const vel=min(...ind.map(q=>q.cad*q.an.paso*q.k))*.80
 const M={d,m,ind,vel,s:random()*largo,estado:'anda',t:0,dura:9+random()*14,largo,region:m.region,alto:0,prisa:1,alParar:null}
 M.alto=ans[0].malla.geometry.boundingBox?.max.z||(ans[0].malla.geometry.computeBoundingBox(),ans[0].malla.geometry.boundingBox.max.z)
 for(const q of ind){q.manada=M;q.alto=M.alto*q.k;q.s=M.s-q.gap;q.rumbo=null}
 function pon(q,dt){
  const x0=en(cx,q.s),z0=en(cz,q.s),e=max(1.2,q.L*.22),x1=en(cx,q.s+e),z1=en(cz,q.s+e),x2=en(cx,q.s-e),z2=en(cz,q.s-e)
  let tx=x1-x2,tz=z1-z2;const l=hypot(tx,tz)||1;tx/=l;tz/=l
  q.ladoA+=(q.lado*(1+.25*sin(M.s*.05+q.i*2.1))-q.ladoA)*(dt?1-exp(-dt*.5):1)
  q.dx*=dt?exp(-dt*.9):0;q.dz*=dt?exp(-dt*.9):0
  q.x=x0-tz*q.ladoA+q.dx;q.z=z0+tx*q.ladoA+q.dz
  const meta=atan2(-tz,tx)
  if(q.rumbo===null)q.rumbo=meta
  const g=giraA(q.rumbo,meta),w=dt?1-exp(-dt*(1.1+q.mov*1.6)):1;q.rumbo+=g*w
  // Curvatura del camino: el cuerpo se arquea al dar vuelta.
  const va=atan2(-(z1-z0),x1-x0),vb=atan2(-(z0-z2),x0-x2);q.giro=clamp(giraA(vb,va)*1.1,-.9,.9)*min(1,q.mov*1.4)
  asienta(q,dt)
 }
 // Apoya al animal en el terreno y lo inclina con la pendiente.
 function asienta(q,dt){
  const f=max(1,q.L*.24)*(d.legs===4?1:.5),ux=cos(q.rumbo),uz=-sin(q.rumbo),y0=G.altura(q.x,q.z),y1=G.altura(q.x+ux*f,q.z+uz*f)
  const y=max(y0,-1.7),pen=clamp(atan2(max(y1,-1.7)-y,f),-.35,.35)*(d.legs===4?1:.35)
  q.y+=(y-.02-q.y)*(dt?1-exp(-dt*9):1);q.pen=mix(q.pen||0,pen,dt?1-exp(-dt*4):1)
  const r=q.an.raiz;r.position.set(q.x,q.y,q.z);r.rotation.set(0,q.rumbo,q.pen)
 }
 // Lugar que le toca en el sendero, para saber a dónde volver.
 function sitio(q,o){
  const e=max(1.2,q.L*.22),x0=en(cx,q.s),z0=en(cz,q.s);let tx=en(cx,q.s+e)-en(cx,q.s-e),tz=en(cz,q.s+e)-en(cz,q.s-e);const l=hypot(tx,tz)||1;tx/=l;tz/=l
  o.x=x0-tz*q.ladoA;o.z=z0+tx*q.ladoA;o.rumbo=atan2(-tz,tx);return o
 }
 // Camina por su cuenta hacia un punto. Solo avanza hacia donde mira, así los pies nunca patinan, y rodea los troncos.
 const vuelta={x:0,z:0,rumbo:0}
 function camina(q,dt){
  const a=q.meta||sitio(q,vuelta),dx=a.x-q.x,dz=a.z-q.z,D=hypot(dx,dz),llega=q.meta?(a.cerca??q.L*.10+.25):q.L*.12+.5
  if(!q.meta&&D<llega*1.6&&abs(giraA(q.rumbo,a.rumbo))<1.1){q.libre=false;q.dx=dx*-1;q.dz=dz*-1;return pon(q,dt)}
  let ux=dx/(D||1),uz=dz/(D||1);const fx=cos(q.rumbo),fz=-sin(q.rumbo)
  if(estorbos&&D>llega)for(const s of estorbos(q.x+fx*q.L*.45,q.z+fz*q.L*.45)){
   const ex=q.x+fx*q.L*.35-s.x,ez=q.z+fz*q.L*.35-s.z,l=hypot(ex,ez),r=s.r+q.L*.16+1.1
   if(l<r&&l>.01){const w=(1-l/r)*1.7;ux+=ex/l*w;uz+=ez/l*w}
  }
  const lejos=D>llega,quiere=lejos?atan2(-uz,ux):a.rumbo??q.rumbo,g=giraA(q.rumbo,quiere),prisa=q.prisa
  // Llegó: solo le falta voltear. Da pasitos en su lugar.
  const v=lejos?clamp(D/(q.L*.4+.6),.42,1)*(abs(g)>1.1?.55:1):abs(g)>.16?.34:0
  q.mov+=(v-q.mov)*(1-exp(-dt*2.2));if(!v&&q.mov<.05)q.mov=0
  const w=(.20+.62*q.mov*prisa)*(q.L>13?.62:q.L<4?1.9:1.15);q.rumbo+=clamp(g*2.4,-w,w)*dt
  q.giro=clamp(g*.8,-.8,.8)*min(1,q.mov*1.4)
  const paso=dt*q.cad*prisa*(q.mov>.01?.4+.6*q.mov:0),av=lejos?paso*q.an.paso*min(1.1,q.mov)*q.k:0
  q.fase=(q.fase+paso)%1;q.x+=cos(q.rumbo)*av;q.z-=sin(q.rumbo)*av;asienta(q,dt)
  if(q.meta&&!q.meta.ya&&!lejos&&abs(g)<.2){q.meta.ya=true;q.meta.alLlegar?.(q)}
 }
 ind.forEach(q=>pon(q,0))
 function actualiza(dt,ojo,ve,{noche=0,atento=null}={}){
  // Con alguien fuera del sendero, los demás esperan.
  const fuera=ind.some(q=>q.meta||q.libre)
  if(!fuera)M.t+=dt
  if(M.t>M.dura&&M.prisa<=1){M.t=0;if(M.estado==='anda'){M.estado='quieta';M.dura=7+random()*11;M.alParar?.(M)}else{M.estado='anda';M.dura=14+random()*20}}
  if(M.estado==='anda'&&!fuera)M.s+=vel*M.prisa*dt
  for(const q of ind){
   if(q.meta&&!q.libre)q.libre=true
   if(q.libre)camina(q,dt)
   else{
   const falta=M.s-q.gap-q.s,quieto=q.ruge>0
   const quiere=quieto?0:M.estado==='anda'?clamp(.8+falta/(q.L*.6+1),0,1.2):falta>q.L*.22?.7:0
   q.mov+=(quiere-q.mov)*(1-exp(-dt*1.5));if(!quiere&&q.mov<.05)q.mov=0
   const paso=dt*q.cad*M.prisa*(q.mov>.01?.4+.6*q.mov:0);q.fase=(q.fase+paso)%1;q.s+=paso*q.an.paso*min(1.1,q.mov)*q.k
   pon(q,dt)
   }
   // Mientras descansan, unos comen y otros vigilan.
   if(q.libre)q.comeM=q.meta?.ya&&q.meta.come?q.meta.come:0
   else if((q.t0-=dt)<0){q.t0=3.5+random()*6;q.comeM=q.mov<.05&&!d.meat&&random()<.72?1:d.id==='spinosaurus'&&q.mov<.05&&random()<.5?1:0}
   if(q.mov>.3)q.comeM=0
   q.alza+=(q.alzaM-q.alza)*(1-exp(-dt*1.4));q.masca+=(q.mascaM-q.masca)*(1-exp(-dt*3))
   q.come+=(q.comeM-q.come)*(1-exp(-dt*1.6))
   if(q.ruge>-5)q.ruge-=dt
   // Lo que no se ve no se calcula; lo lejano se mueve con menos cuadros.
   const dx=q.x-ojo.x,dy=q.y-ojo.y,dz=q.z-ojo.z,D=hypot(dx,dy,dz);q.D=D;q.vis=ve(q.x,q.y+q.alto*.5,q.z,q.L*.75+q.alto*.6)
   q.an.raiz.visible=q.vis;if(!q.vis){q.dt=0;continue}
   q.dt+=dt;const cada=D>q.L*16?.066:D>q.L*8?.033:0;if(q.dt<cada)continue
   const rr=2.3-q.ruge,ru=q.ruge>0?T.MathUtils.smoothstep(rr,.12,.55)*(1-T.MathUtils.smoothstep(rr,1.55,2.25)):0
   // Voltea a ver lo que le importa: a otro animal si hay algo entre ellos; si no, a ti cuando estás cerca.
   const otro=q.atento,at=otro?{x:otro.x,y:otro.y+otro.alto*.7,z:otro.z}:atento
   if(q.alza>.05)q.an.mira({x:.12*sin(M.t*.7+q.i),y:.62*q.alza})
   else if(at&&(otro||hypot(at.x-q.x,at.z-q.z)<max(14,q.L*2.4))&&q.come<.3){q.an.cabeza(h);const g=giraA(q.rumbo,atan2(-(at.z-h.z),at.x-h.x));q.an.mira(abs(g)<2?{x:clamp(g,-1,1),y:clamp(atan2(at.y-h.y,hypot(at.x-h.x,at.z-h.z))*.8,-.35,.4)}:null)}else q.an.mira(null)
   q.an.mueve(min(.05,q.dt),{fase:q.fase,mov:min(1,q.mov),ruge:ru,come:q.come,giro:q.giro,masca:q.masca});q.dt=0
   const cerca=D<q.L*3+14;for(const e of q.an.ojos)if(e.o.visible!==cerca)e.o.visible=cerca
   q.an.capas(D<q.L*3+10?12:D<q.L*8+26?6:0)
   q.an.marfil.visible=D<q.L*9+20
  }
 }
 // Rayo contra las cápsulas del cuerpo. holgura: metros extra para que un animal lejano se pueda tocar con el dedo.
 function toca(ry,holgura){
  let mej=null
  for(const q of ind){
   if(!q.vis)continue
   a.set(q.x,q.y+q.alto*.5,q.z);if(ry.distanceSqToPoint(a)>(q.L*.75+q.alto+holgura(q.D))**2)continue
   q.an.raiz.updateMatrixWorld(true)
   for(const u of q.an.capsulas){
    a.setFromMatrixPosition(u.a.matrixWorld);if(u.b)b.setFromMatrixPosition(u.b.matrixWorld);else b.copy(u.punta).applyMatrix4(u.a.matrixWorld)
    const s=ry.distanceSqToSegment(a,b,c,h),r=u.r*q.k*1.1+holgura(q.D);if(s<r*r){const t=c.distanceTo(ry.origin);if(!mej||t<mej.t)mej={t,q,p:c.clone()}}
   }
  }
  return mej
 }
 return Object.assign(M,{actualiza,toca,
  // Lleva a la manada completa a un punto del sendero.
  lleva(s){M.s=s;for(const q of ind){q.meta=null;q.libre=false;q.atento=null;q.alzaM=q.mascaM=q.dx=q.dz=0;q.prisa=1;q.s=s-q.gap;q.rumbo=null;pon(q,0)}},
  // Cambia a un animal por su versión completa (o de regreso a la ligera) sin que se note: misma pose y mismo lugar.
  async viste(q,fino,prepara){
   if(q.fino===fino||q.vistiendo)return;q.vistiendo=true
   try{
    const an=await animal(d.id+(fino?'':'~'),{aniso});if(prepara)await prepara(an)
    if(M.fuera){an.libera();return}
    an.raiz.scale.setScalar(q.k);an.raiz.rotation.order='YZX';an.est.t=q.an.est.t
    for(let i=0;i<24;i++)an.mueve(1/30,{fase:q.fase,mov:min(1,q.mov),come:q.come,giro:q.giro,masca:q.masca})
    an.raiz.position.copy(q.an.raiz.position);an.raiz.rotation.copy(q.an.raiz.rotation);an.raiz.visible=q.vis
    S.add(an.raiz);q.an.raiz.removeFromParent();q.an.libera();q.an=an;q.fino=fino
   }finally{q.vistiendo=false}
  },
  ruge(q=ind[0]){if(q.ruge<=0){q.ruge=2.3;q.comeM=0;return true}},
  libera(){M.fuera=true;for(const q of ind){q.an.raiz.removeFromParent();q.an.libera()}}})
}
