import * as T from 'three'
// Animal con piel continua, esqueleto y movimiento calculado. Los modelos se esculpen en taller/ con Blender.
// Dentro del animal: x al frente, y a la izquierda, z arriba, en metros reales.
const {sin,cos,abs,PI,min,max,atan2,sqrt,acos,exp,hypot}=Math,TAU=PI*2
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
import {clima,comun} from './vivo/luz.js'
export {clima}
const paquetes=new Map(),espera=new Map()
globalThis.MESO_PAQUETE=(id,p)=>{paquetes.set(id,p);espera.get(id)?.(p)}
// Los modelos viajan como scripts para que la sala también abra desde un archivo local, sin servidor.
export function traer(id){
 if(paquetes.has(id))return Promise.resolve(paquetes.get(id))
 return new Promise((ok,no)=>{
  espera.set(id,ok)
  const s=document.createElement('script');s.src=id.endsWith('~')?(globalThis.MESO_LIGEROS||'ligeros/')+id.slice(0,-1)+'.js':(globalThis.MESO_RAIZ||'modelos/')+id+'.js';s.onerror=()=>no(new Error('No se pudo cargar '+id));document.head.append(s)
 })
}
// El navegador lo decodifica aparte, sin detener la página. Si no puede, se hace aquí.
const bytes=async b=>{try{return new Uint8Array(await(await fetch('data:application/octet-stream;base64,'+b)).arrayBuffer())}catch{return Uint8Array.from(atob(b),c=>c.charCodeAt(0))}}
export async function textura(b64,color,aniso){
 const blob=new Blob([await bytes(b64)],{type:'image/webp'})
 const im=await createImageBitmap(blob,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
 const t=new T.Texture(im);t.flipY=false;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=aniso;t.needsUpdate=true;return t
}
// Relieve fino repetible para acercamientos: escamitas y grietas que no caben en la textura horneada.
let fina
function detalle(){
 if(fina)return fina
 const S=256,N=20,b=new Uint8Array(S*S*4);let n=99
 const r=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296),g=Array.from({length:N*N},()=>[.15+.7*r(),.15+.7*r()]),w=v=>(v+N)%N
 const h=new Float32Array(S*S)
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
  const x=i/S*N,y=j/S*N,k=x|0,l=y|0;let a=9,c=9
  for(let z=l-1;z<=l+1;z++)for(let m=k-1;m<=k+1;m++){const [X,Y]=g[w(m)+w(z)*N],d=(m+X-x)**2+(z+Y-y)**2;if(d<a){c=a;a=d}else if(d<c)c=d}
  h[j*S+i]=min(1,(sqrt(c)-sqrt(a))*2.6)*.8+(1-a)*.25+r()*.05
 }
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
  const o=(a,c)=>h[((j+c+S)%S)*S+(i+a+S)%S],k=(j*S+i)*4
  b[k]=128+clamp((o(-1,0)-o(1,0))*95,-127,127);b[k+1]=128+clamp((o(0,-1)-o(0,1))*95,-127,127);b[k+2]=h[j*S+i]*230;b[k+3]=255
 }
 fina=new T.DataTexture(b,S,S);fina.wrapS=fina.wrapT=T.RepeatWrapping;fina.magFilter=T.LinearFilter;fina.minFilter=T.LinearMipmapLinearFilter;fina.generateMipmaps=true;fina.anisotropy=4;fina.needsUpdate=true;return fina
}
const irisMat=new Map()
function materialOjo(color,ranura){
 const k=color+ranura;if(irisMat.has(k))return irisMat.get(k)
 const m=new T.MeshPhysicalMaterial({color:'#fff',roughness:.12,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.25})
 m.onBeforeCompile=s=>{comun(s)
  s.uniforms.iris={value:new T.Color(color)};s.uniforms.ran={value:ranura==='ranura'?1:0}
  s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;')
  s.fragmentShader='varying vec3 vO;uniform vec3 iris;uniform float ran;\nfloat hh(float n){return fract(sin(n*91.7)*4375.5);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 o=normalize(vO);vec2 q=o.yz;float r=length(q),a=atan(q.y,q.x),k=a*38.;
  float fib=mix(hh(floor(k)),hh(floor(k)+1.),smoothstep(0.,1.,fract(k)));
  vec2 pq=mix(q*vec2(1.),q*vec2(3.1,.82),ran);float pup=1.-smoothstep(mix(.40,.27,ran),mix(.44,.31,ran),length(pq));
  vec3 ir=iris*(.20+.42*fib*smoothstep(.2,.45,r)+.34*smoothstep(.82,.36,r));
  ir=mix(ir,iris*vec3(1.35,1.15,.7),exp(-pow((r-mix(.50,.36,ran))/.07,2.))*.38);
  vec3 c=mix(ir,vec3(.030,.020,.015)*(.6+.6*fib),smoothstep(.70,.84,r));
  c*=1.-.72*smoothstep(.10,.72,o.z);
  c*=1.-.8*exp(-pow((r-.84)/.06,2.));
  c=mix(c,vec3(.004),o.x>0.?pup:0.);diffuseColor.rgb=c;`)
 }
 irisMat.set(k,m);return m
}
const dientes=new T.MeshStandardMaterial({vertexColors:true,roughness:.4})
dientes.onBeforeCompile=s=>{comun(s);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.66,.33,smoothstep(.02,.35,dot(vColor.rgb,vec3(.33))));')}
// En los emplumados esas mismas piezas son también plumas sueltas: van mates, o de canto brillarían en blanco.
const mates=new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
mates.onBeforeCompile=s=>{comun(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.12;material.specularF90=.06;')}
// Malla y texturas se comparten: una manada entera ocupa la memoria de un solo animal.
const modelos=new Map()
// Los modelos completos viajan comprimidos; los ligeros, tal cual.
const infla=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
function desteje(b,o,c,A,w){
 const a=new A(c),n=c/w,by=A.BYTES_PER_ELEMENT
 for(let j=0;j<w;j++){const r=o+j*n*by;let p=0;for(let i=0;i<n;i++){let d=b[r+i];for(let k=1;k<by;k++)d|=b[r+k*n+i]<<8*k;p=p+d|0;a[i*w+j]=p}}
 return a
}
async function modelo(id,aniso){
 const p=await traer(id),crudo=await bytes(p.bin),bin=p.z?await infla(crudo):crudo,dv=new DataView(bin.buffer),n=dv.getUint32(0,true)
 const D=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+n))),base=4+n
 const tipo={uint16:Uint16Array,int8:Int8Array,uint8:Uint8Array,uint32:Uint32Array}
 const lee=k=>{const [o,c,t,w]=D.buf[k];return p.z?desteje(bin,base+o,c,tipo[t],w):new tipo[t](bin.buffer.slice(base+o,base+o+c*tipo[t].BYTES_PER_ELEMENT))}
 const posi=k=>{const a=lee(k),m=a.length/4,f=new Float32Array(m*3);for(let i=0;i<m;i++)for(let j=0;j<3;j++)f[i*3+j]=a[i*4+j]/65535*D.esc+D.min[j];return new T.BufferAttribute(f,3)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',posi('pos'));g.setAttribute('normal',new T.BufferAttribute(lee('nor'),4,true));g.setAttribute('uv',new T.BufferAttribute(lee('uv'),2,true))
 g.setAttribute('skinIndex',new T.BufferAttribute(lee('hue'),4));g.setAttribute('skinWeight',new T.BufferAttribute(lee('pes'),4,true));g.setIndex(new T.BufferAttribute(lee('idx'),1))
 const x=new T.BufferGeometry(),xh=lee('xhue'),w=new Uint8Array(xh.length)
 for(let i=0;i<w.length;i+=4){w[i]=255;xh[i+1]=xh[i+2]=xh[i+3]=0}
 const xc=lee('xcol'),xf=new Float32Array(xc.length/4*3);for(let i=0;i<xf.length/3;i++)for(let j=0;j<3;j++)xf[i*3+j]=(xc[i*4+j]/255)**2.2
 x.setAttribute('position',posi('xpos'));x.setAttribute('normal',new T.BufferAttribute(lee('xnor'),4,true));x.setAttribute('color',new T.BufferAttribute(xf,3));x.setAttribute('skinIndex',new T.BufferAttribute(xh,4));x.setAttribute('skinWeight',new T.BufferAttribute(w,4,true));x.setIndex(new T.BufferAttribute(lee('xidx'),1))
 const [map,normalMap,orm]=await Promise.all([textura(p.color,true,aniso),textura(p.normal,false,aniso),textura(p.orm,false,4)])
 // Grosor de cada tramo del cuerpo, para tocarlo y para la física.
 const tramos=[]
 {const P=g.attributes.position.array,I=g.attributes.skinIndex.array,n=D.huesos.length,ds=Array.from({length:n},()=>[]),hijo=D.huesos.map((_,i)=>D.huesos.findIndex((b,j)=>b[1]===i&&b[0]!=='mandibula'))
  const a=V(),b=V(),q=V(),l=new T.Line3()
  for(let i=0;i<P.length/3;i+=id.endsWith('~')?1:5){const k=I[i*4],h=hijo[k];if(h<0)continue;a.set(...D.huesos[k][2]);b.set(...D.huesos[h][2]);q.set(P[i*3],P[i*3+1],P[i*3+2]);if(D.huesos[k][0][0]==='p'||D.huesos[k][0][0]==='l')q.y*=.8;l.set(a,b).closestPointToPoint(q,true,a);ds[k].push(a.distanceTo(q))}
  D.huesos.forEach(([nm],k)=>{const h=hijo[k];if(nm==='cabeza'){tramos.push({k,h:-1,r:D.cabeza.e*.24,nm});return}if(h<0||ds[k].length<8)return;ds[k].sort((x,y)=>x-y);tramos.push({k,h,r:ds[k][ds[k].length*.6|0],nm})})}
 return {D,g,x,map,normalMap,orm,tramos}
}
export async function animal(id,{aniso=8}={}){
 let ficha=modelos.get(id);if(!ficha)modelos.set(id,ficha={usos:0,p:modelo(id,aniso)})
 ficha.usos++
 const M=await ficha.p.catch(e=>{modelos.delete(id);throw e}),{D,g,x,map,normalMap,orm}=M
 const E=D.talla,raiz=new T.Group(),cuerpo=new T.Group();cuerpo.rotation.x=-PI/2;raiz.add(cuerpo)
 // esqueleto
 const huesos=D.huesos.map(([nombre])=>{const b=new T.Bone();b.name=nombre;return b}),H={},R0={}
 D.huesos.forEach(([nombre,pa,q],i)=>{
  H[nombre]=huesos[i];R0[nombre]=V(...q)
  if(pa<0){huesos[i].position.set(...q);cuerpo.add(huesos[i])}
  else{huesos[i].position.set(q[0]-D.huesos[pa][2][0],q[1]-D.huesos[pa][2][1],q[2]-D.huesos[pa][2][2]);huesos[pa].add(huesos[i])}
 })
 raiz.updateMatrixWorld(true);const esq=new T.Skeleton(huesos)
 const piel=new T.MeshStandardMaterial({map,normalMap,aoMap:orm,roughnessMap:orm,roughness:1,metalness:0,aoMapIntensity:1.15,normalScale:new T.Vector2(1.25,1.25)})
 const pecho=R0.lomo2||R0.lomo1||R0.pelvis
 const U={resp:{value:0},voz:{value:0},temblor:{value:V()},toque:{value:new T.Vector4(0,0,0,0)}}
 piel.onBeforeCompile=s=>{comun(s)
  Object.assign(s.uniforms,U,{fina:{value:detalle()},humedad:clima.humedad,pecho:{value:pecho},garganta:{value:R0.cuello2||R0.cabeza},E:{value:E}})
  s.vertexShader='uniform float resp,voz,E;uniform vec3 pecho,garganta,temblor;uniform vec4 toque;varying float vAlto;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 a=(position-pecho-vec3(.0,0.,-.35*E))/(vec3(1.15,.95,.95)*E);float w=exp(-dot(a,a));
  transformed+=objectNormal*w*resp*.030*E;transformed+=temblor*w;
  vec3 b=(position-garganta+vec3(-.1,0.,.25)*E)/(vec3(.6,.5,.5)*E);transformed+=objectNormal*exp(-dot(b,b))*voz*.032*E;
  vec3 c=(position-toque.xyz)/(.34*E);float h=dot(c,c);transformed-=objectNormal*(exp(-h)-.35*exp(-h*.35))*toque.w*.05*E;
  vAlto=objectNormal.z;}`)
  s.fragmentShader='uniform sampler2D fina;uniform float humedad;varying float vAlto;\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
  vec3 fn=texture2D(fina,vMapUv*31.).xyz;vec3 fn2=texture2D(fina,vMapUv*vec2(73.,67.)+.37).xyz;
  float bocaM=texture2D(aoMap,vMapUv).b;
  float cerca=1.-smoothstep(.0008,.0045,max(length(dFdx(vMapUv)),length(dFdy(vMapUv))));
  cerca*=1.-.9*bocaM;diffuseColor.rgb*=mix(1.,.62+.62*fn.z*(.6+.4*fn2.z),cerca*.75);
  float moja=humedad*(.45+.55*smoothstep(-.5,.6,vAlto));
  diffuseColor.rgb*=1.-.38*moja;`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=clamp(mix(roughnessFactor*1.02+.05,.23+.25*fn.z,moja*.85),.08,1.);`)
  .replace('#include <normal_fragment_maps>',`
  vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mapN.xy*=normalScale;
  mapN.xy+=((fn.xy-.502)*1.15+(fn2.xy-.502)*.7)*cerca;normal=normalize(tbn*normalize(mapN));`)
  .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
  // A la sombra, el cielo tiñe de azul; el ojo lo compensa y la piel conserva su color.
  iblIrradiance=mix(vec3(dot(iblIrradiance,vec3(.34,.42,.24))),iblIrradiance,.42);`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  // luz que atraviesa la piel en el borde de la sombra
  reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.16,.045,.02)*pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),2.)*.5;`)
  .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  reflectedLight.indirectSpecular*=1.-.95*bocaM;reflectedLight.directSpecular*=1.-.86*bocaM;reflectedLight.indirectDiffuse+=diffuseColor.rgb*bocaM*vec3(.20,.10,.09);`)
 }
 const malla=new T.SkinnedMesh(g,piel);cuerpo.add(malla);malla.bind(esq);malla.frustumCulled=false;malla.castShadow=malla.receiveShadow=true
 const marfil=new T.SkinnedMesh(x,D.extra.plumas?mates:dientes);cuerpo.add(marfil);marfil.bind(esq);marfil.frustumCulled=false;marfil.castShadow=true
 // Plumón: capas delgadas sobre la piel, peinadas hacia la cola. Cada hebra termina a distinta altura, por eso se ve suave.
 // Todas las capas salen en un solo dibujo. De lejos no se ven, así que no se dibujan.
 let plumon=null
 const plu=D.extra.plumas
 if(plu){
  if(!M.gp){
   const n=g.attributes.position.count,a=new Float32Array(n),I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array
   const sin_=D.huesos.map(([nm])=>(plu.pelonas||[]).some(p=>nm.startsWith(p))?0:nm==='cabeza'?.34:nm==='mandibula'?.12:/^cuello/.test(nm)?1.12:/^(musloI|musloD|brazo|antebrazo)/.test(nm)?.72:/^cola/.test(nm)?.86:1)
   for(let i=0;i<n;i++){let s=0;for(let j=0;j<4;j++)s+=W[i*4+j]/255*sin_[I[i*4+j]];a[i]=s}
   // El hocico va pelón: el plumón empieza detrás de los ojos.
   const P=g.attributes.position.array,ox=D.ojo.p[0];for(let i=0;i<n;i++)if(P[i*3]>ox-.02*E)a[i]*=max(0,1-(P[i*3]-ox+.02*E)/(D.cabeza.e*.22))
   const q=new T.InstancedBufferGeometry();q.index=g.index;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setAttribute('aPlu',new T.BufferAttribute(a,1));M.gp=q
  }
  const gp=new T.InstancedBufferGeometry();gp.index=M.gp.index;for(const k in M.gp.attributes)gp.setAttribute(k,M.gp.attributes[k]);gp.instanceCount=8
  const mp=new T.MeshStandardMaterial({map,roughness:.92,metalness:0}),UP={capas:{value:8},largoP:{value:plu.largo},densa:{value:plu.densa||(1/(plu.largo*.12+.0018))},puntaP:{value:new T.Color(plu.punta||'#fff')}}
  mp.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,U,UP,{pecho:{value:pecho},E:{value:E}})
   s.vertexShader='uniform float capas,largoP,resp,E;uniform vec3 pecho,temblor;attribute float aPlu;varying float vCapa,vPlu;varying vec3 vRep;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vCapa=(float(gl_InstanceID)+1.)/capas;vPlu=aPlu;vRep=position;
   {vec3 a=(position-pecho-vec3(.0,0.,-.35*E))/(vec3(1.15,.95,.95)*E);float w=exp(-dot(a,a));transformed+=objectNormal*w*resp*.030*E+temblor*w;
   vec3 at=vec3(-1.,0.,-.22)-objectNormal*dot(objectNormal,vec3(-1.,0.,-.22));transformed+=(objectNormal*(.62-.22*vCapa)+at*vCapa*1.15)*largoP*aPlu*vCapa;}`)
   s.fragmentShader='uniform float densa;uniform vec3 puntaP;varying float vCapa,vPlu;varying vec3 vRep;float hP(vec3 p){p=fract(p*.3183+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <map_fragment>',`
   if(vPlu<.04)discard;vec3 qP=vRep*densa;qP.x*=.24;qP.y+=sin(vRep.x*densa*.11)*.35;vec3 cP=floor(qP),fP=fract(qP)-.5;float hh=hP(cP);
   if(vCapa>.28+.80*hh||length(fP.yz)>.66*(1.-vCapa*.62))discard;
   #include <map_fragment>
   diffuseColor.rgb*=mix(.46,1.18,vCapa)*(.80+.36*hP(cP+7.3));diffuseColor.rgb=mix(diffuseColor.rgb,puntaP,.16*vCapa);`)}
  const o=new T.SkinnedMesh(gp,mp);cuerpo.add(o);o.bind(esq);o.frustumCulled=false;o.receiveShadow=true;plumon={o,U:UP,gp,mp}
 }
 // Cuántas capas de plumón se dibujan: 0 de lejos, unas pocas en el valle y todas en la vista de cerca.
 const capas=n=>{if(!plumon||plumon.n===n)return;plumon.n=n;plumon.o.visible=n>0;plumon.gp.instanceCount=max(1,n);plumon.U.capas.value=max(1,n)}
 capas(id.endsWith('~')?6:16)
 // ojos y párpados
 const ojos=[],{ojo}=D,pm=new T.MeshStandardMaterial({color:new T.Color().fromArray(ojo.parpado),roughness:.62})
 pm.onBeforeCompile=s=>{comun(s);s.uniforms.fina={value:detalle()};s.fragmentShader='uniform sampler2D fina;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 fp=texture2D(fina,vUv*vec2(1.7,.9)).xyz;diffuseColor.rgb*=.45+.9*fp.z;')};pm.defines={USE_UV:''}
 const esfera=new T.SphereGeometry(1,40,28),tapa=new T.SphereGeometry(1.075,40,14,0,PI,0,PI)
 for(const s of[1,-1]){
  const o=new T.Group();o.position.set(ojo.p[0],ojo.p[1]*s,ojo.p[2]).sub(R0.cabeza);o.scale.setScalar(ojo.r*1.02)
  const mira=V(ojo.mira[0],ojo.mira[1]*s,ojo.mira[2]).normalize(),q0=new T.Quaternion().setFromUnitVectors(V(1,0,0),mira)
  o.quaternion.copy(q0)
  // cada párpado es media esfera: su bisagra va de lagrimal a sien
  const globo=new T.Mesh(esfera,materialOjo(ojo.iris,ojo.pupila)),sup=new T.Mesh(tapa,pm),inf=new T.Mesh(tapa,pm)
  sup.castShadow=inf.castShadow=true
  o.add(globo,sup,inf);H.cabeza.add(o);ojos.push({o,globo,sup,inf,s})
 }
 const parpado=(m,ang)=>{m.quaternion.setFromAxisAngle(V(0,1,0),ang)}
 for(const e of ojos){e.sup.geometry=e.sup.geometry;}
 // patas
 const S=(h,k)=>({h:R0[h],k:R0[k]})
 const patas=[]
 const pata=(n,L,delante)=>{
  const [a,b,c,d]=n.map(q=>q+L),q=[R0[a],R0[b],R0[c],R0[d]],padre=delante?(D.huesos[D.huesos.findIndex(h=>h[0]===a)][1]):0
  const l1=hypot(q[1].x-q[0].x,q[1].z-q[0].z),l2=hypot(q[2].x-q[1].x,q[2].z-q[1].z),ang=(u,v)=>atan2(v.x-u.x,-(v.z-u.z))
  const cruz=(q[1].x-q[0].x)*(q[2].z-q[0].z)-(q[1].z-q[0].z)*(q[2].x-q[0].x)
  return {b:[H[a],H[b],H[c],H[d]],q,l1,l2,t:[ang(q[0],q[1]),ang(q[1],q[2]),ang(q[2],q[3])],dobla:cruz<0?1:-1,padre:huesos[padre],delante,izq:L==='I',meta:V().subVectors(q[3],q[2]),lat:atan2(q[2].y-q[0].y,-(q[2].z-q[0].z))}
 }
 const tras=['muslo','tibia','meta','dedos'],dela=['humero','antebrazo','mano','dedosm']
 for(const L of['I','D'])patas.push(pata(tras,L,false))
 if(D.cuad)for(const L of['I','D'])patas.push(pata(dela,L,true))
 const largoPata=R0.cadera||R0.musloI,alto=R0.musloI.z,paso=D.extra.paso||(D.cuad?.40:.46)*alto*(D.cuad?1:1.12),apoyo=D.cuad?.68:.62
 const m4=new T.Matrix4(),inv=new T.Matrix4(),vv=V(),qx=new T.Quaternion(),qy=new T.Quaternion(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),eu=new T.Euler()
 const pisadas=patas.map(()=>({pos:V(),peso:0,antes:0,golpe:false}))
 function enMarco(o){ // matriz del hueso respecto al cuerpo
  m4.identity();for(let k=o;k&&k!==cuerpo;k=k.parent){k.updateMatrix();m4.premultiply(k.matrix)}return m4
 }
 function resuelve(P,i,fase,mov,giro){
  const f=(fase+(P.izq?0:.5)+(P.delante?(D.extra.desfase??.23):0))%1,en=f<apoyo,u=en?f/apoyo:(f-apoyo)/(1-apoyo)
  const lee_=u*u*(3-2*u),dx=(en?mix(.5,-.5,u):mix(-.5,.5,lee_))*paso,sube=en?0:sin(PI*min(1,u*1.02))**1.2
  const levanta=sube*alto*(D.cuad?.105:.17)*mov
  // el talón sube al final del apoyo; en el aire los dedos cuelgan
  const talon=en?smooth(u,.55,1):1-smooth(u,.35,1),amp=(P.delante?.35:D.cuad?.42:.62)*mov
  const giraMeta=talon*amp+(en?-(.5-u)*.12*mov:sin(PI*min(1,u*1.5))*.30*mov-smooth(u,.6,1)*.06*mov)
  const q3=P.q[3],piso=q3.z
  const tx=q3.x+dx*mov+(1-mov)*(P.izq?.05:-.05)*alto*.6,ty=q3.y*(1-.10*mov),tz=piso+levanta
  const cb=cos(giraMeta),sb=sin(giraMeta)
  // rotación en Y de Blender: x'=x c+z s, z'=-x s+z c
  const rx=P.meta.x*cb+P.meta.z*sb,rz=-P.meta.x*sb+P.meta.z*cb
  vv.set(tx-rx,ty-P.meta.y,tz-rz)
  const pm_=enMarco(P.b[0].parent),pitch=atan2(-pm_.elements[2],pm_.elements[0])
  inv.copy(pm_).invert();vv.applyMatrix4(inv).sub(P.b[0].position)
  const fi=atan2(vv.y,-vv.z)-P.lat,h=hypot(vv.y,vv.z),dd=clamp(hypot(vv.x,h),abs(P.l1-P.l2)*1.02,(P.l1+P.l2)*.9985)
  const dir=atan2(vv.x,h),A=acos(clamp((P.l1**2+dd*dd-P.l2**2)/(2*P.l1*dd),-1,1)),C=acos(clamp((P.l2**2+dd*dd-P.l1**2)/(2*P.l2*dd),-1,1))
  const t1=dir+P.dobla*A,t2=dir-P.dobla*C,b1=-(t1-P.t[0]),b2=-(t2-P.t[1]),b3=giraMeta-pitch,bt=(en?0:sin(PI*u)*.62*mov)-pitch
  P.b[0].quaternion.setFromAxisAngle(X,fi).multiply(qy.setFromAxisAngle(Y,b1))
  P.b[1].quaternion.setFromAxisAngle(Y,b2-b1);P.b[2].quaternion.setFromAxisAngle(X,-fi*.8).multiply(qy.setFromAxisAngle(Y,b3-b2))
  P.b[3].quaternion.setFromAxisAngle(Y,bt*(1)-b3)
  const z=pisadas[i];z.pos.set(tx,ty,0);z.peso=en?smooth(u,0,.1)*(1-smooth(u,.88,1)):0;if(mov<.5)z.peso=1;z.golpe=mov>.3&&z.antes>apoyo&&en;z.antes=f
 }
 const capsulas=M.tramos.map(({k,h,r,nm})=>h<0?{a:huesos[k],b:null,punta:V(D.cabeza.e*.75,0,D.cabeza.e*.1),r,nm}:{a:huesos[k],b:huesos[h],r,nm})
 // resortes: cola y cuello tienen inercia propia
 const colas=D.huesos.filter(h=>/^cola/.test(h[0])).map(h=>H[h[0]]),cuellos=[...D.huesos.filter(h=>/^cuello/.test(h[0])).map(h=>H[h[0]]),H.cabeza]
 const resorte=n=>Array.from({length:n},()=>({y:0,p:0,vy:0,vp:0}))
 const rc=resorte(colas.length),rn=resorte(cuellos.length)
 const est={t:0,giro:0,mira:null,mx:0,my:0,parp:0,sigue:2,abre:0,azote:0,ta:0,jig:0,vj:0,golpes:[]}
 const quieto=D.extra.cuello0||0
 // Con pocos cuadros por segundo el paso es largo y un resorte duro se dispara: se reparte en pasos cortos.
 function resortes(a,dt,k,am,meta){
  const n=Math.ceil(dt*am*2.5)||1;dt/=n;const M=a.map((_,i)=>meta(i));for(let j=0;j<n;j++)
  for(let i=0;i<a.length;i++){
   const r=a[i],q=a[i-1],[ty,tp]=M[i],kk=k*(1-.45*i/a.length)
   r.vy+=((ty-r.y)*kk+(q?(q.y-r.y)*kk*.35:0)-r.vy*am)*dt;r.vp+=((tp-r.p)*kk+(q?(q.p-r.p)*kk*.25:0)-r.vp*am)*dt
   r.y+=r.vy*dt;r.p+=r.vp*dt
  }
 }
 const suelta=1/sqrt(E)
 function mueve(dt,{fase=0,mov=1,ruge=0,come=0,giro=0,masca=0}={}){
  const h=min(dt,.05);est.t+=h;est.giro=mix(est.giro,giro,1-exp(-h*3));const gi=est.giro;const t=est.t,F=fase*TAU
  const bal=(D.cuad?.035:.055)*mov,golpe=cos(F*2+(D.cuad?.4:.9))
  // pelvis: sube, baja, gira y traslada el peso a la pata que apoya
  const pe=H.pelvis;pe.position.copy(R0.pelvis);pe.position.z+=(golpe*.014-.018)*alto*mov+sin(t*1.3)*.0035*alto-(come?.05*alto*come:0);pe.position.y+=sin(F+.4)*(D.cuad?.018:.028)*alto*mov
  eu.set(sin(F+.35)*bal*.55,sin(F*2+.4)*.012*mov+ruge*(D.extra.alza??.05)*-1+come*.13,sin(F-.6)*bal*.9-(est.azote?sin(est.ta*TAU)*.10*est.azote:0),'ZYX');pe.quaternion.setFromEuler(eu)
  const lom=[H.lomo1,H.lomo2].filter(Boolean)
  for(const b of lom){eu.set(-sin(F+.35)*bal*.45,-sin(F*2+.4)*.008*mov-ruge*.03+come*.09,-sin(F-.6)*bal*.95+gi*.14,'ZYX');b.quaternion.setFromEuler(eu)}
  // mirada
  const mira=est.mira;let gx=sin(t*.37)*.22+sin(t*.83+1)*.10,gy=sin(t*.53+2)*.06
  if(mira){gx=clamp(mira.x,-1.05,1.05);gy=clamp(mira.y,-.5,.6)}
  est.mx=mix(est.mx,gx,1-exp(-h*2.6));est.my=mix(est.my,gy,1-exp(-h*2.6))
  const nc=cuellos.length
  resortes(rn,h,95*suelta,13*suelta,i=>{
   const peso=(i===nc-1?.36:.64/(nc-1))
   return [est.mx*peso+gi*.55*peso+sin(F-.5-i*.35)*.016*mov+ruge*sin(t*17+i)*.010,-est.my*peso-ruge*(D.extra.levanta??.30)*(i===nc-1?-.35:1)/(nc-1)*1.3+come*(D.extra.baja??1.0)/(nc)+cos(F*2-.8-i*.5)*.013*mov+sin(t*1.15-i*.4)*.006]
  })
  cuellos.forEach((b,i)=>{eu.set(i===nc-1?sin(t*.61)*.05+est.mx*.1+ruge*sin(t*21)*.03:0,rn[i].p,rn[i].y,'ZYX');b.quaternion.setFromEuler(eu)})
  const N=colas.length,lz=D.extra.cola??1
  if(est.azote){est.ta+=h/1.25;if(est.ta>=1){est.ta=0;est.azote=0}}
  const ta=est.ta,az=est.azote?(ta<.34?-.85*smooth(ta,0,.34):ta<.56?mix(-.85,1.55,smooth(ta,.34,.56)):1.55*(1-smooth(ta,.60,1)))*est.azote*.52:0
  resortes(rc,h,est.azote?150*suelta:46*suelta,est.azote?10*suelta:6.2*suelta,i=>{
   const u=(i+1)/N
   return [(sin(F-.9-i*.52)*(.028+.05*u)*mov+sin(t*.72-i*.42)*(.012+.035*u)+ruge*sin(t*3.1-i*.5)*.04)*lz-gi*.62/N+az*2.6/N*(1.25-u*.5),(cos(F*2-1.2-i*.5)*.012*mov+sin(t*.55-i*.35)*.012+ruge*.022)*lz]
  })
  colas.forEach((b,i)=>{eu.set(0,rc[i].p,rc[i].y,'ZYX');b.quaternion.setFromEuler(eu)})
  // mandíbula: cerrada en reposo; el modelo está esculpido con la boca entreabierta
  const jadeo=D.extra.jadeo??.10,abre=ruge>.02?mix(D.abertura*jadeo,D.abertura*(D.extra.ruge??1.75),min(1,ruge*1.15)):D.abertura*(jadeo+.05*sin(t*1.9))+(come||masca?max(0,sin(t*7))*D.abertura*.7*max(come,masca):0)
  est.abre=mix(est.abre,abre,1-exp(-h*9));H.mandibula.quaternion.setFromAxisAngle(Y,est.abre-D.abertura)
  U.resp.value=(.5+.5*sin(t*(1.25+mov*.55)*suelta*1.15))*(1+mov*.35)+ruge*.9;U.voz.value=ruge*(.6+.4*sin(t*41))+max(0,sin(t*.9)-.93)*4
  // brazos cortos
  if(!D.cuad&&H.humeroI)for(const [L,s] of [['I',1],['D',-1]]){
   const k=sin(F+(s>0?PI:0))*.10*mov+sin(t*.9+s)*.05
   H['humero'+L].quaternion.setFromEuler(eu.set(-s*.05-s*ruge*.12,.10+k-ruge*.25,0,'ZYX'));H['antebrazo'+L].quaternion.setFromAxisAngle(Y,-.12-k*.6-ruge*.35);H['mano'+L].quaternion.setFromAxisAngle(Y,.18*sin(t*1.7+s*2)*(.4+ruge))
  }
  est.golpes.length=0
  patas.forEach((P,i)=>{resuelve(P,i,fase,mov,0);if(pisadas[i].golpe){est.golpes.push(pisadas[i].pos);est.vj-=.9}})
  // vientre: masa blanda con rebote
  est.vj+=(-est.jig*210*suelta-est.vj*9)*h;est.jig+=est.vj*h;U.temblor.value.set(0,0,est.jig*.55*E)
  U.toque.value.w*=exp(-h*3.2)
  // parpadeo y movimientos rápidos de los ojos
  if(t>est.sigue){est.sigue=t+1.8+((sin(t*91.7)*.5+.5)**2)*5;est.parp=1}
  est.parp=max(0,est.parp-h*5.2);const c=sin(PI*min(1,est.parp))
  const sx=(((t*.7|0)*37)%7-3)*.035+est.mx*.12
  for(const e of ojos){
   const cierre=max(c,ruge*.30);parpado(e.sup,-PI/2+0);e.sup.rotation.set(0,-(.13-.39*cierre),0);e.inf.rotation.set(PI,-(.42-.32*cierre),0)
   e.globo.rotation.set(0,gy*.12,sx*e.s*0+sx)
  }
 }
 function toca(punto,fuerza=1){ // punto en coordenadas del mundo
  vv.copy(punto);cuerpo.worldToLocal(vv);U.toque.value.set(vv.x,vv.y,vv.z,fuerza)
  const s=vv.y>=0?-1:1
  if(vv.x<R0.pelvis.x-.3*E)rc.forEach((r,i)=>{const d=abs(colas[i].getWorldPosition(V()).distanceTo(punto));r.vy+=s*3.2*fuerza*exp(-d*.5);r.vp+=1.1*fuerza*exp(-d*.5)})
  else if(vv.x>R0.cuello1.x)rn.forEach(r=>{r.vy+=s*1.6*fuerza;r.vp-=.8*fuerza})
  est.vj-=1.1*fuerza
 }
 mueve(.016,{fase:.1,mov:0});mueve(.016,{fase:.1,mov:0})
 return {id,raiz,cuerpo,capas,malla,marfil,ojos,piel,D,H,R0,E,alto,paso:paso/apoyo,pisadas,est,mueve,toca,capsulas,azota(f=1){est.azote=f},
  mira(v){est.mira=v},cabeza:(o=V())=>H.cabeza.getWorldPosition(o),
  punto(hueso,q,o=V()){return o.set(...q).sub(R0[hueso]).applyMatrix4(H[hueso].matrixWorld)},
  libera(){piel.dispose();pm.dispose();plumon?.mp.dispose();if(--ficha.usos>0)return;for(const q of[g,x,map,normalMap,orm])q.dispose();for(const q of[map,normalMap,orm])q.image.close?.();modelos.delete(id);paquetes.delete(id)}}
}
