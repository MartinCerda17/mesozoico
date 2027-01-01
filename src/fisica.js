import * as T from 'three'
import {altura,roca,matRoca,NIV,LARGO} from './mundo.js'
import {semilla,comun} from './vivo/luz.js'
// Cuerpos rígidos sencillos (esferas con giro) que chocan con el suelo, el agua, entre sí y con el esqueleto del animal.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,PI,min,max,random,hypot}=Math
const NR=36
function carne(){
 const g=new T.Group(),rojo=new T.MeshPhysicalMaterial({color:'#7d1f1a',roughness:.38,clearcoat:.5,clearcoatRoughness:.3,vertexColors:true}),hueso=new T.MeshStandardMaterial({color:'#e8dcc0',roughness:.55})
 const s=new T.IcosahedronGeometry(1,7),p=s.attributes.position,c=[],v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const y=v.y;const k=.78-.24*y+.05*sin(v.x*7+y*5)+.03*sin(v.z*13);v.x*=k;v.z*=k*.86;v.y*=1.05;p.setXYZ(i,v.x,v.y,v.z);const f=.5+.5*sin(v.x*9+sin(y*6)*3+v.z*5);const gr=f>.86||y>.93?1:0;c.push(...(gr?[2.0,3.4,3.0]:[.75+.4*f,.8+.4*f,.8+.3*f]))}
 s.setAttribute('color',new T.Float32BufferAttribute(c,3));s.computeVertexNormals();const m=new T.Mesh(s,rojo);const h=new T.Mesh(new T.CylinderGeometry(.13,.15,1.3,14),hueso);h.position.y=1.35
 g.add(m,h);for(const x of[-.12,.12]){const b=new T.Mesh(new T.SphereGeometry(.18,16,12),hueso);b.position.set(x,2.0,0);g.add(b)}
 const o=new T.Group();g.rotation.z=1.25;g.scale.setScalar(.72);g.position.x=.3;o.add(g);return o
}
function pez(){
 const S=40,A=20,p=[],c=[],ix=[],C=(h)=>new T.Color(h),lomo=C('#2d4a52'),pla=C('#c9d6d4'),vi=C('#f0ead8')
 for(let i=0;i<=S;i++){const t=i/S,h=.40*Math.pow(sin(PI*min(1,t*.93+.05)),.8)*(1-.35*t)+.02,w=h*.46;for(let j=0;j<=A;j++){const a=j/A*2*PI,y=cos(a),z=sin(a);p.push(1-t*2.1,y*h,z*w);const k=lomo.clone().lerp(pla,T.MathUtils.smoothstep(-y,-.55,.05)).lerp(vi,T.MathUtils.smoothstep(-y,.3,.95));k.multiplyScalar(.75+.45*(.5+.5*sin(t*90)*sin(a*16)));c.push(k.r,k.g,k.b);if(i&&j){const q=i*(A+1)+j;ix.push(q-A-2,q-1,q,q-A-2,q,q-A-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
 const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.26,metalness:.25,clearcoat:.8,clearcoatRoughness:.15,side:T.DoubleSide}),o=new T.Group(),cu=new T.Mesh(g,m);o.add(cu)
 const al=(pts,col)=>{const s=new T.Shape(pts.map(q=>new T.Vector2(...q)));const f=new T.Mesh(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:col,roughness:.4,side:T.DoubleSide}));o.add(f);return f}
 al([[-1.0,0],[-1.62,.46],[-1.42,0],[-1.62,-.46]],'#4b6468');al([[.25,.32],[-.25,.62],[-.42,.24]],'#3c565c');al([[-.2,-.26],[-.5,-.46],[-.55,-.2]],'#8b9c98')
 for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.052,14,10),new T.MeshStandardMaterial({color:'#0b0b0b',roughness:.1}));e.position.set(.76,.07,s*.115);const a=new T.Mesh(new T.SphereGeometry(.068,14,10),new T.MeshStandardMaterial({color:'#e2c25a',roughness:.2}));a.position.set(.76,.07,s*.095);o.add(a,e)}
 o.scale.setScalar(.95);const w=new T.Group();w.add(o);return w
}
// Un manojo de ramas de una planta de la región: su dibujo sale de las mismas cartas con que se viste el árbol.
function manojo({cartas,ancho}){
 const o=new T.Group(),F=cartas.filas,m=new T.MeshStandardMaterial({map:cartas.color,alphaTest:.4,side:T.DoubleSide,roughness:.55})
 m.onBeforeCompile=s=>{comun(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 cH=texture2D(map,vMapUv);diffuseColor=vec4(cH.rgb*cH.rgb*1.25,cH.a);')}
 for(let i=0;i<13;i++){const p=[],u=[],ix=[],S=6,a=i*2.4,e=.9-i*.11,L=1.5*(.8+.4*((i*.37)%1));for(let k=0;k<=S;k++){const f=k/S,r=L*(f*cos(e)-.0*f),y=L*(f*sin(e)-.55*f*f);for(const s of[-1,1]){p.push(r,y-.35,s*.5*L*ancho);u.push(.004+(s+1)/2*.492,(.01+f*.98)/F);if(k&&s>0){const q=k*2+1;ix.push(q-3,q-2,q,q-3,q,q-1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const h=new T.Mesh(g,m);h.rotation.y=a;o.add(h)}
 const w=new T.Group();w.add(o);return w
}
export function fisica(tx,particulas,ondas,suena){
 const g=new T.Group(),L=[],mats=[0,1,2].map(i=>{const o=new T.InstancedMesh(roca(i),matRoca(tx,['#cfc9bd','#b7a894','#c4beb2'][i]),NR/3);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.count=0;g.add(o);return o})
 const M=new T.Matrix4(),n=V(),t=V(),r=V(),q=new T.Quaternion(),a=V(),b=V(),c=V(),vc=V(),S=V(),fab={carne,pez,hojas:()=>manojo(tx.rama)},caps=[]
 const norm=(x,z)=>{const e=.06;return n.set(altura(x-e,z)-altura(x+e,z),2*e,altura(x,z-e)-altura(x,z+e)).normalize()}
 function suelta(tipo,p,v,R){
  const o={tipo,p:p.clone(),v:v.clone(),w:V(random()*8-4,random()*4-2,random()*8-4),q:new T.Quaternion().setFromEuler(new T.Euler(random()*6,random()*6,random()*6)),r:R,esc:V(1+.25*random(),.78+.2*random(),.9+.25*random()),k:L.length%3,edad:0,quieto:0,mojado:false,come:1}
  if(tipo!=='roca'){o.malla=fab[tipo]();o.malla.traverse(h=>{h.castShadow=true;h.frustumCulled=false});g.add(o.malla);o.w.multiplyScalar(.5)}
  else{const n=L.filter(b=>b.tipo==='roca');if(n.length>=NR-3)quita(n[0]);const cu=[0,0,0];L.forEach(b=>{if(b.tipo==='roca')cu[b.k]++});o.k=cu.indexOf(min(...cu))}
  L.push(o);return o
 }
 function quita(o){const i=L.indexOf(o);if(i>=0)L.splice(i,1);if(o.malla){o.malla.removeFromParent();o.malla.traverse(h=>{h.geometry?.dispose();h.material?.dispose()})}}
 function esqueleto(an,dt,vx){ // posición y velocidad de cada hueso en la escena
  if(caps.an!==an){caps.length=0;caps.an=an;for(const k of an?.capsulas||[])caps.push({k,a:V(),b:V(),a0:V(),b0:V(),va:V(),vb:V(),n:0})}
  if(!an)return
  const E=an.raiz.scale.x
  for(const u of caps){u.a0.copy(u.a);u.b0.copy(u.b);u.a.setFromMatrixPosition(u.k.a.matrixWorld);if(u.k.b)u.b.setFromMatrixPosition(u.k.b.matrixWorld);else u.b.copy(u.k.punta).applyMatrix4(u.k.a.matrixWorld);u.r=u.k.r*E
   if(u.n++&&dt>1e-4){u.va.subVectors(u.a,u.a0).divideScalar(dt);u.vb.subVectors(u.b,u.b0).divideScalar(dt);u.va.x+=vx;u.vb.x+=vx;u.va.clampLength(0,26);u.vb.clampLength(0,26)}}
 }
 function paso(dt,avance,gr){
  for(const o of [...L]){
   o.edad+=dt;const wx=o.p.x+avance;o.v.y-=gr*dt
   if(o.p.y-o.r<NIV&&altura(wx,o.p.z)<NIV-.04){ // cayó al río
    const h=min(1,(NIV-(o.p.y-o.r))/(2*o.r));if(!o.mojado){o.mojado=true;const f=min(1.6,.35+Math.abs(o.v.y)*.14)*min(1.5,o.r*3.4);ondas(wx,o.p.z,f);particulas.agua(o.p.x,NIV,o.p.z,f);suena?.('agua',f)}
    o.v.multiplyScalar(1-min(.9,h*3.2*dt));o.v.y+=gr*h*(o.tipo==='roca'?.45:1.35)*dt;o.w.multiplyScalar(1-2*dt)
   }
   o.p.addScaledVector(o.v,dt)
   // giro
   const av=o.w.length();if(av>1e-3){q.setFromAxisAngle(t.copy(o.w).divideScalar(av),av*dt);o.q.premultiply(q).normalize()}
   const hs=altura(o.p.x+avance,o.p.z);if(o.p.y-o.r<hs){
    norm(o.p.x+avance,o.p.z);o.p.y=hs+o.r;const vn=o.v.dot(n);if(vn<0){if(vn<-1.4){const f=min(1,-vn*.09)*min(1.6,o.r*4);suena?.(o.tipo==='roca'?'piedra':'cae',f);if(hs>NIV)particulas.polvo(o.p.x,hs,o.p.z,f,o.v)}
     o.v.addScaledVector(n,-vn*(1+(vn<-1?(o.tipo==='roca'?.32:.20):0)));if(vn<-1&&o.tipo!=='roca')o.v.multiplyScalar(.3)}
    // fricción: el giro y el avance se igualan hasta rodar
    r.copy(n).multiplyScalar(-o.r);t.crossVectors(o.w,r).add(o.v);t.addScaledVector(n,-t.dot(n));const k=min(1,dt*(o.tipo==='roca'?16:11));o.v.addScaledVector(t,-k*.29);c.crossVectors(r,t).multiplyScalar(-k*.71/(o.r*o.r));o.w.add(c)
    const fr=Math.exp(-dt*(o.tipo==='roca'?.55:o.tipo!=='pez'||o.edad>.7?11:3.2)) /* la comida no rueda como piedra: cae y se queda */;o.v.multiplyScalar(fr);o.w.multiplyScalar(fr)
   }
  }
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const x=L[i],y=L[j];n.subVectors(y.p,x.p);const d=n.length(),R=x.r+y.r;if(d<R&&d>1e-4){n.divideScalar(d);const mx=x.r**3,my=y.r**3,s=mx+my;x.p.addScaledVector(n,-(R-d)*my/s);y.p.addScaledVector(n,(R-d)*mx/s);const vr=t.subVectors(y.v,x.v).dot(n);if(vr<0){const J=-(1.35)*vr/(1/mx+1/my);x.v.addScaledVector(n,-J/mx);y.v.addScaledVector(n,J/my);if(vr<-1.6)suena?.('piedra',min(1,-vr*.08))}}}
 }
 function contacto(o,dt,golpe){
  for(const u of caps){
   if(o.tipo!=='roca'&&(u.k.nm==='cabeza'||u.k.nm[0]==='c'&&u.k.nm[1]==='u'))continue
   a.subVectors(u.b,u.a);const l2=a.lengthSq();let s=l2>1e-8?T.MathUtils.clamp(b.subVectors(o.p,u.a).dot(a)/l2,0,1):0;c.copy(u.a).addScaledVector(a,s);n.subVectors(o.p,c);const d=n.length(),R=o.r+u.r;if(d>=R||d<1e-5)continue
   n.divideScalar(d);if(o.p.y<c.y+u.r&&n.y<-.2){n.y=0;n.z+=n.z>=0?.4:-.4;n.normalize()}
   o.p.addScaledVector(n,R-d);vc.lerpVectors(u.va,u.vb,s);const vr=t.subVectors(o.v,vc).dot(n);if(vr<0){o.v.addScaledVector(n,-vr*1.35);o.w.addScaledVector(r.crossVectors(n,vc),.8/max(.05,o.r)*.3);const f=-vr;if(f>1.5){golpe?.(c,min(1.5,f*.12),u);suena?.('golpe',min(1,f*.07))}}
  }
 }
 return {g,L,suelta,quita,caps,
 mueve(dt,avance,da,an,golpe,k=1){
  const vx=dt>1e-4?da/dt:0;for(const o of L)o.p.x-=da
  esqueleto(an,dt,vx);const N=dt>.02?3:2,h=dt/N,gr=9.8*T.MathUtils.clamp(k,.75,1.5)
  for(let i=0;i<N;i++){paso(h,avance,gr);if(an)for(const o of L)if(Math.abs(o.p.x)<14)contacto(o,h,golpe)}
  const cu=[0,0,0]
  for(const o of [...L]){if(Math.abs(o.p.x)>LARGO*.42||o.p.y<-4||(o.p.x<-13&&o.edad>4)){quita(o);continue}
   if(o.tipo==='roca'){const m=mats[o.k];if(cu[o.k]<NR/3)m.setMatrixAt(cu[o.k]++,M.compose(o.p,o.q,S.copy(o.esc).multiplyScalar(o.r*1.04)))}
   else{o.malla.position.copy(o.p);o.malla.quaternion.copy(o.q);o.malla.scale.setScalar(max(.001,o.r*1.25*o.come))}}
  mats.forEach((m,i)=>{m.count=cu[i];m.instanceMatrix.needsUpdate=true})
 },
 empuja(x,z,f){for(const o of L){const d=hypot(o.p.x-x,o.p.z-z);o.v.x+=(o.p.x-x)/max(.3,d)*f*Math.exp(-d*.3);o.v.y+=f*.35*Math.exp(-d*.3)}},
 // Al cambiar de región, la piedra y las ramas son las de ahí.
 viste(x){tx=x;for(const o of mats){o.material.map=x.roca.color;o.material.normalMap=x.roca.normal}},
 vacia(){for(const o of [...L])quita(o)}}
}
export function particulas(){
 const N=360,g=new T.BufferGeometry(),P=new Float32Array(N*3),C=new Float32Array(N*4),Z=new Float32Array(N),d=Array.from({length:N},()=>({v:V(),t:1,T:1,g:0,s:0,z:0,a:0}));let i=0
 P.fill(-99);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('col',new T.BufferAttribute(C,4));g.setAttribute('tam',new T.BufferAttribute(Z,1))
 const U={px:{value:1},luz:{value:new T.Color('#fff')}},m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:'attribute vec4 col;attribute float tam;varying vec4 c;uniform float px;void main(){c=col;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=tam*px*940./-v.z;}',fragmentShader:'varying vec4 c;uniform vec3 luz;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float a=smoothstep(1.,.15,d);gl_FragColor=vec4(c.rgb*luz,c.a*a);if(gl_FragColor.a<.004)discard;}'})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=6
 function echa(x,y,z,vx,vy,vz,T_,s,cr,a,gr,z2=1.6){const q=d[i];P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;q.v.set(vx,vy,vz);q.t=0;q.T=T_;q.s=s;q.z=z2;q.a=a;q.g=gr;C.set([cr[0],cr[1],cr[2],a],i*4);i=(i+1)%N}
 const tono={v:[.36,.29,.20]};let mojado=0
 return {malla:o,U,tono,lluvia(v){mojado=v},
 polvo(x,y,z,f,v){const n=min(16,4+f*12|0),c=tono.v;if(mojado>.4){for(let k=0;k<n;k++){const a=random()*6.3,s=(.6+random()*1.6)*(.5+f);echa(x,y+.03,z,cos(a)*s*.6,1+random()*2.2*(.4+f),sin(a)*s*.6,.6+random()*.4,.018+.03*random(),[c[0]*.5,c[1]*.5,c[2]*.5],.85,9,1)}return}
  for(let k=0;k<n;k++){const a=random()*6.3,s=(.3+random()*.8)*(.4+f);echa(x+cos(a)*.08,y+.05,z+sin(a)*.08,cos(a)*s,.25+random()*.5*f,sin(a)*s,.9+random()*1.1,.10+.16*random()*(.5+f),c.map(q=>q*(.8+random()*.4)),.20+.12*f,-.05,3.2)}
  for(let k=0;k<n*.5;k++){const a=random()*6.3,s=.6+random()*1.4;echa(x,y+.04,z,cos(a)*s,1.2+random()*1.8*f,sin(a)*s,.5+random()*.4,.012+.016*random(),c.map(q=>q*.45),.95,9,1)}},
 agua(x,y,z,f){for(let k=0;k<26;k++){const a=random()*6.3,s=(.2+random())*f;echa(x+cos(a)*.1,y+.02,z+sin(a)*.1,cos(a)*s,(1.4+random()*2.6)*f,sin(a)*s,.5+random()*.6,.016+.035*random(),[.75,.85,.88],.65,9,1)}},
 aliento(p,dx,f){for(let k=0;k<3;k++)echa(p.x,p.y,p.z,dx*(1.2+random())*f,.15+random()*.3,(random()-.5)*.5,.7+random()*.5,.08+.08*random(),[.85,.88,.9],.07*f,-.2,3.5)},
 hoja(x,y,z,vx){echa(x,y,z,vx*(1+random()),.8+random()*1.4,(random()-.5)*1.4,1.6+random(),.022+.022*random(),[.16+.2*random(),.24+.1*random(),.05],1,1.3,1)},
 migaja(p,c){echa(p.x+(random()-.5)*.12,p.y,p.z+(random()-.5)*.12,(random()-.5)*.8,.4+random()*.9,(random()-.5)*.8,.6+random()*.3,.016+.02*random(),c,1,8,1)},
 mueve(dt,da){for(let k=0;k<N;k++){const q=d[k];if(q.t>=1){P[k*3+1]=-99;Z[k]=0;continue}q.t=min(1,q.t+dt/q.T);q.v.y-=q.g*dt;const f=1-dt*(q.g>2?.6:1.6);q.v.x*=f;q.v.z*=f;P[k*3]+=q.v.x*dt-da;P[k*3+1]+=q.v.y*dt;P[k*3+2]+=q.v.z*dt;if(q.g>2&&P[k*3+1]<.01&&q.v.y<0)q.t=1;Z[k]=q.s*(1+(q.z-1)*q.t);C[k*4+3]=q.a*min(1,q.t*9)*(1-q.t)**(q.g>2?.4:1.3)}
  g.attributes.position.needsUpdate=g.attributes.col.needsUpdate=g.attributes.tam.needsUpdate=true}}
}
