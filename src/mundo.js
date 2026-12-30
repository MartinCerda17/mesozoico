import * as T from 'three'
import {clima,comun,semilla} from './vivo/luz.js'
import {traer,textura} from './animal.js'
// Paisaje sin fin: todo se repite cada LARGO unidades y se recorre con clima.avance.
export const LARGO=88
const {sin,cos,abs,PI,min,max,sqrt,exp,floor}=Math,TAU=PI*2
const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const mod=(x,l)=>((x%l)+l)%l
export const empuje=Array.from({length:8},()=>new T.Vector4(0,-99,1,0)),rafaga={value:new T.Vector4(0,0,0,0)}
let texturas
export async function materia(){
 if(texturas)return texturas
 const p=await traer('entorno'),o={}
 await Promise.all(Object.keys(p).map(async k=>{const t=await textura(p[k],k.endsWith('color'),8);t.wrapS=t.wrapT=/barro|hojarasca|roca|corteza/.test(k)?T.RepeatWrapping:T.ClampToEdgeWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;o[k]=t}))
 return texturas=o
}
// ruido periódico en x
const ond=[[3,.31,.2,.5],[5,-.53,1.7,.34],[9,.83,4.1,.22],[14,-1.3,.9,.14],[23,1.9,2.7,.08],[37,2.9,5.1,.045]]
const ruido=(x,z,s=0)=>{let v=0;for(const [k,f,p,a] of ond)v+=a*sin(k*x*TAU/LARGO+z*f+p+s*1.7+1.3*sin(z*f*.6+k+s));return v}
export function altura(x,z){
 const o=ruido(x,z)*.42+.05,fino=ruido(x*1,z*2.7,3)*.05
 const senda=ss(1.15,3.1,abs(z+.05))
 let y=senda*(.10+o*.22)+fino*.35
 const orilla=-4.7+.55*sin(x*TAU*4/LARGO+1)+.35*sin(x*TAU*9/LARGO)
 y=y*(1-ss(orilla+.9,orilla-.5,z))+ -.62*ss(orilla+.7,orilla-1.6,z)
 const lejos=ss(-9.6,-12.4,z+.7*sin(x*TAU*3/LARGO));y=y*(1-lejos)+lejos*(.22+.5*(o+.2)+.05*max(0,-z-12))
 if(z>3.4)y+=(z-3.4)*.02+.10*o
 return y
}
const NIV=-.235 // nivel del agua
const glPlanta=`
attribute vec4 a0,a1,a2;uniform float avance,tiempo,viento;uniform vec4 empuje[8];uniform vec4 rafaga;varying vec4 vTinte;varying float vT;
vec3 gN;vec2 gU;
vec3 planta(vec3 pos,vec2 q){
 float t=q.y,s=q.x-.5,L=a1.x;float wx=mod(a0.x-avance+${(LARGO/2).toFixed(1)},${LARGO.toFixed(1)})-${(LARGO/2).toFixed(1)};
 vec2 base=vec2(wx,a0.z);float on=length(base-rafaga.xy)-rafaga.z;float gol=exp(-on*on*.35)*rafaga.w;
 float f=a2.w*6.28,w=(sin(tiempo*1.1+f+wx*.35)+.5*sin(tiempo*2.7+f*3.+wx*.8))*(.5+.5*sin(tiempo*.31+wx*.11))*viento+gol*sin(tiempo*17.+f)*1.6;
 float yaw=a0.w+w*.045,e0=a1.y+w*.030-gol*.35,c=a1.z+w*.10*(.4+t)+gol*.5;c=abs(c)<.02?.02:c;
 float al=e0-c*t,r=(sin(e0)-sin(al))/c*L,h=(cos(al)-cos(e0))/c*L;
 vec3 d=vec3(cos(yaw),0.,sin(yaw)),la=vec3(-sin(yaw),0.,cos(yaw)),n=normalize(-d*sin(al)+vec3(0.,cos(al),0.));
 vec3 p=vec3(wx,a0.y,a0.z)+d*r+vec3(0.,h,0.)+la*s*.5*L*a1.w+n*abs(s)*.13*L;
 for(int i=0;i<8;i++){vec4 e=empuje[i];vec2 v=p.xz-e.xy;float k=exp(-dot(v,v)/(e.z*e.z))*e.w*t;p.xz+=normalize(v+vec2(1e-3))*k*e.z*.75;p.y=mix(p.y,min(p.y,a0.y+.10+.12*L*t),min(1.,k*.85));}
 gN=normalize(n-la*s*.55);return p;}
vec2 cuadro(vec2 q){float i=floor(a3i+.5);return vec2((mod(i,4.)+q.x)/4.,(1.-floor(i/4.)+q.y)/2.);}
`
function parche(m,U,sombra=false){
 m.onBeforeCompile=s=>{
  comun(s);Object.assign(s.uniforms,{avance:clima.avance,tiempo:clima.tiempo,viento:clima.viento,empuje:{value:empuje},rafaga})
  s.vertexShader='attribute float a3i;\n'+glPlanta+s.vertexShader
   .replace('#include <uv_vertex>',`#include <uv_vertex>
   gU=cuadro(uv);
   #ifdef USE_MAP
    vMapUv=gU;
   #endif
   #ifdef USE_NORMALMAP
    vNormalMapUv=gU;
   #endif
   #ifdef USE_ALPHAMAP
    vAlphaMapUv=gU;
   #endif
   vec3 pPl=planta(position,uv);vTinte=vec4(a2.rgb,a2.w);vT=uv.y;`)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=gN;')
   .replace('#include <begin_vertex>','vec3 transformed=pPl;')
  if(!sombra)s.fragmentShader='varying vec4 vTinte;varying float vT;\n'+s.fragmentShader
   .replace('#include <alphamap_fragment>',`float al_=texture2D(alphaMap,vAlphaMapUv).g;vec2 tx=vAlphaMapUv*2048.;float lod=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));al_*=1.+max(0.,lod-1.)*.10;diffuseColor.a=clamp((al_-.46)/max(fwidth(al_)*1.1,.10)+.5,0.,1.);`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(vec3(lum),diffuseColor.rgb,.80)*vTinte.rgb*(.40+.72*smoothstep(-.05,.65,vT));`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.62,.28,humedad);')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   {vec3 ld=directionalLights[0].direction;float atras=saturate(-dot(normal,ld));float hacia=pow(saturate(dot(-geometryViewDir,ld)),3.);
    float so=1.;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
     so=canopia(vDirectionalShadowCoord[0].xyz);
    #endif
    reflectedLight.directDiffuse+=directionalLights[0].color*so*diffuseColor.rgb*vec3(1.05,1.15,.45)*(atras*.55+hacia*.9)*RECIPROCAL_PI*vT;}
   #endif`)
   .replace('void main() {','uniform float humedad;\nvoid main() {')
  if(!sombra)s.uniforms.humedad=clima.humedad
 }
 return m
}
class Plantas{
 constructor(){this.d=[]}
 fronda(x,y,z,yaw,L,e0,c,ancho,tile,col,f){this.d.push([x,y,z,yaw,L,e0,c,ancho,col.r,col.g,col.b,f,tile])}
 malla(tx,sombra){
  const n=this.d.length,g=new T.InstancedBufferGeometry(),S=7,p=[],uv=[],ix=[]
  for(let i=0;i<=S;i++)for(let j=0;j<3;j++){p.push(0,0,0);uv.push(j/2,i/S);if(i&&j){const k=i*3+j;ix.push(k-4,k-3,k,k-4,k,k-1)}}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3));g.setIndex(ix)
  const A=[0,1,2].map(()=>new Float32Array(n*4)),a3=new Float32Array(n);this.d.forEach((v,i)=>{for(let k=0;k<12;k++)A[k>>2][i*4+k%4]=v[k];a3[i]=v[12]})
  A.forEach((a,i)=>g.setAttribute('a'+i,new T.InstancedBufferAttribute(a,4)));g.setAttribute('a3i',new T.InstancedBufferAttribute(a3,1));g.instanceCount=n
  const m=parche(new T.MeshStandardMaterial({map:tx.hojas_color,normalMap:tx.hojas_normal,alphaMap:tx.hojas_alfa,side:T.DoubleSide,alphaTest:.12,alphaToCoverage:true,normalScale:new T.Vector2(.9,.9)}))
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true
  if(sombra){o.castShadow=true;o.customDepthMaterial=parche(new T.MeshDepthMaterial({alphaMap:tx.hojas_alfa,alphaTest:.45,side:T.DoubleSide}),0,true)}
  return o
 }
}
const NIDO=`float nx=mod(a0.x-avance+${(LARGO/2).toFixed(1)},${LARGO.toFixed(1)})-${(LARGO/2).toFixed(1)};`
function arboles(lista,tx){ // árboles completos pintados con luz propia, siempre de frente a la cámara
 const n=lista.length,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setIndex([0,1,2,0,2,3])
 const a=new Float32Array(n*4),b=new Float32Array(n*4);lista.sort((p,q)=>q[2]-p[2]).forEach((v,i)=>{a.set(v.slice(0,4),i*4);b.set(v.slice(4,8),i*4)})
 g.setAttribute('a0',new T.InstancedBufferAttribute(a,4));g.setAttribute('a1',new T.InstancedBufferAttribute(b,4));g.instanceCount=n
 const m=new T.MeshStandardMaterial({map:tx.arboles_color,normalMap:tx.arboles_normal,alphaMap:tx.arboles_alfa,alphaTest:.5,alphaToCoverage:true,roughness:.85,side:T.DoubleSide})
 m.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,{avance:clima.avance,tiempo:clima.tiempo,viento:clima.viento})
  s.vertexShader='attribute vec4 a0,a1;uniform float avance,tiempo,viento;varying vec2 vI;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  vec2 q=uv;if(a1.y>.5)q.x=1.-q.x;q=vec2((a1.x+.004+q.x*.992)/5.,.002+q.y*.996);vMapUv=vNormalMapUv=vAlphaMapUv=q;vI=vec2(a1.z,uv.y);${NIDO}
  vec3 b=vec3(nx,a0.y,a0.z),al=normalize(vec3(cameraPosition.x-b.x,0.,cameraPosition.z-b.z)),de=vec3(al.z,0.,-al.x);`)
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=al;')
  .replace('#include <begin_vertex>','float w=sin(tiempo*.9+a0.x)*.5+.3*sin(tiempo*2.1+a0.x*2.);vec3 transformed=b+de*(position.x*.75*a0.w+w*.012*a0.w*uv.y*uv.y*viento)+vec3(0.,position.y*a0.w,0.);')
  s.fragmentShader='varying vec2 vI;\n'+s.fragmentShader.replace('#include <alphamap_fragment>',`float al_=texture2D(alphaMap,vAlphaMapUv).g;vec2 tx=vAlphaMapUv*vec2(3840.,1024.);float lod=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));al_*=1.+lod*.28;diffuseColor.a=clamp((al_-.40)/max(fwidth(al_),.0001)+.5,0.,1.);`)
  .replace('#include <color_fragment>','#include <color_fragment>\nfloat lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(vec3(lum),diffuseColor.rgb,.74)*vI.x*(.5+.5*smoothstep(.0,.45,vI.y));')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 ld=directionalLights[0].direction;reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.,1.05,.5)*pow(saturate(dot(-geometryViewDir,ld)),2.)*.22;}`)}
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=false;return o
}
function troncos(lista,tx,sombra=true){
 const S=18,N=14,p=[],u=[],ix=[]
 for(let i=0;i<=N;i++)for(let j=0;j<=S;j++){p.push(j/S,i/N,0);u.push(j/S,i/N);if(i&&j){const k=i*(S+1)+j;ix.push(k-S-2,k-S-1,k,k-S-2,k,k-1)}}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
 const n=lista.length,a=new Float32Array(n*4),b=new Float32Array(n*4);lista.forEach((v,i)=>{a.set(v.slice(0,4),i*4);b.set(v.slice(4,8),i*4)})
 g.setAttribute('a0',new T.InstancedBufferAttribute(a,4));g.setAttribute('a1',new T.InstancedBufferAttribute(b,4));g.instanceCount=n
 const pt=m=>{m.onBeforeCompile=s=>{comun(s);s.uniforms.avance=clima.avance;s.uniforms.humedad=clima.humedad
  s.vertexShader='attribute vec4 a0,a1;uniform float avance;varying vec2 vM;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  float an=uv.x*6.2832,h=uv.y,R=a1.x;${NIDO}
  float raiz=exp(-h*a0.w/R*.42);float lob=.5+.5*sin(an*5.+a1.z*9.);float rr=R*(1.-.42*h)+R*raiz*(.35+.85*lob*lob)+R*.07*sin(an*3.+h*7.+a1.z*7.);
  vec3 eje=vec3(nx+a1.y*a0.w*h*h+R*.35*sin(h*4.+a1.z*5.),a0.y-.12+h*a0.w,a0.z+R*.3*sin(h*5.+a1.z*3.));vec3 nn=vec3(cos(an),0.,sin(an));vM=vec2(h*a0.w,raiz);
  #ifdef USE_NORMALMAP
   vMapUv=vNormalMapUv=vec2(uv.x*max(2.,floor(R*9.)),h*a0.w*max(2.,floor(R*9.))/(6.2832*R)*.62);
  #endif`).replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(nn+vec3(0.,raiz*.6,0.));').replace('#include <begin_vertex>','vec3 transformed=eje+nn*rr;')
  s.fragmentShader='varying vec2 vM;uniform float humedad;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.40,1.,smoothstep(-.1,.7,vM.x));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.065,.018)*(.6+2.*diffuseColor.g),smoothstep(.9,.0,vM.x)*.55);diffuseColor.rgb*=1.-.4*humedad;')}
  return m}
 const o=new T.Mesh(g,pt(new T.MeshStandardMaterial({map:tx.corteza_color,normalMap:tx.corteza_normal,roughness:.93,normalScale:new T.Vector2(1.3,1.3)})));o.frustumCulled=false;o.receiveShadow=true
 if(sombra){o.castShadow=true;o.customDepthMaterial=pt(new T.MeshDepthMaterial({side:T.DoubleSide}))}
 return o
}
// piedra con forma irregular; textura proyectada desde tres lados
const geoRoca=new Map()
export function roca(k=0){
 if(geoRoca.has(k))return geoRoca.get(k)
 const g=new T.IcosahedronGeometry(1,9),p=g.attributes.position,r=semilla(50+k),dir=Array.from({length:13},()=>[new T.Vector3(r()-.5,r()-.5,r()-.5).normalize(),.62+r()*.30]),v=new T.Vector3()
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let s=1;for(const [d,c] of dir){const q=v.dot(d);if(q>c)s=min(s,c/q+.012)};s*=1+.05*sin(v.x*5+k)*sin(v.y*6)*sin(v.z*5+2*k)+.018*sin(v.x*17+v.y*13)*sin(v.z*19);v.multiplyScalar(s);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();const q=T.BufferGeometry.prototype.toNonIndexed?g:g;geoRoca.set(k,q)
 // normales suaves aunque la malla no comparta vértices
 const m=new Map(),n=q.attributes.normal,key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(z=>z.toFixed(3)).join();for(let i=0;i<p.count;i++){const c=key(i),a=m.get(c)||new T.Vector3();a.add(v.fromBufferAttribute(n,i));m.set(c,a)}for(let i=0;i<p.count;i++){v.copy(m.get(key(i))).normalize();n.setXYZ(i,v.x,v.y,v.z)}
 return q
}
export function matRoca(tx,tinte='#ffffff',anda=false){
 const m=new T.MeshStandardMaterial({map:tx.roca_color,normalMap:tx.roca_normal,color:tinte,roughness:.88})
 m.customProgramCacheKey=()=>'roca'+anda
 m.onBeforeCompile=s=>{comun(s);s.uniforms.avance=clima.avance;s.uniforms.humedad=clima.humedad
  s.vertexShader=(anda?'attribute vec4 a0,a1;uniform float avance;':'')+'varying vec3 vO,vNo;varying float vY;\n'+s.vertexShader
  if(anda)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`float ca=cos(a1.z),sa=sin(a1.z);mat3 gi=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca);vec3 objectNormal=normalize(gi*(normal/vec3(a1.x,a1.y,a1.w)));${NIDO}`).replace('#include <begin_vertex>','vec3 lo=gi*(position*vec3(a1.x,a1.y,a1.w));vO=(position*vec3(a1.x,a1.y,a1.w))*.9+a0.xyz*.13;vNo=normal;vY=lo.y/max(a1.y,.01);vec3 transformed=vec3(nx,a0.y,a0.z)+lo;')
  else s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position*.42;vNo=normal;vY=1.;')
  s.fragmentShader='varying vec3 vO,vNo;varying float vY;uniform float humedad;\n'+s.fragmentShader
  .replace('#include <map_fragment>','vec3 pw=pow(abs(vNo),vec3(5.));pw/=pw.x+pw.y+pw.z;diffuseColor.rgb*=texture2D(map,vO.zy).rgb*pw.x+texture2D(map,vO.xz).rgb*pw.y+texture2D(map,vO.xy).rgb*pw.z;diffuseColor.rgb*=mix(.35,1.,smoothstep(-.5,.5,vY))*(1.-.42*humedad);')
  .replace('#include <normal_fragment_maps>',`vec3 tn=(texture2D(normalMap,vO.zy).xyz*pw.x+texture2D(normalMap,vO.xz).xyz*pw.y+texture2D(normalMap,vO.xy).xyz*pw.z)*2.-1.;
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);normal=normalize(normal+normalize(dx)*tn.x*.65+normalize(dy)*tn.y*.65);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.34,humedad);')}
 return m
}
function piedras(lista,tx,k,tinte){
 const g=new T.InstancedBufferGeometry(),b=roca(k);g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.setAttribute('uv',b.attributes.uv);if(b.index)g.setIndex(b.index)
 const n=lista.length,a=new Float32Array(n*4),c=new Float32Array(n*4);lista.forEach((v,i)=>{a.set(v.slice(0,4),i*4);c.set(v.slice(4,8),i*4)});g.setAttribute('a0',new T.InstancedBufferAttribute(a,4));g.setAttribute('a1',new T.InstancedBufferAttribute(c,4));g.instanceCount=n
 const o=new T.Mesh(g,matRoca(tx,tinte,true));o.frustumCulled=false;o.receiveShadow=true;return o
}
// ---------- huellas: el suelo recuerda cada pisada ----------
export function huellas(){
 const W=2048,H=512,rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping}),sc=new T.Scene(),ca=new T.OrthographicCamera(0,1,1,0,-1,1),q=[]
 const m=new T.ShaderMaterial({transparent:true,depthTest:false,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{tipo:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float tipo;float b(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return 1.-smoothstep(.55,1.05,length(d));}
 float forma(vec2 p){float a;if(tipo<.5){a=b(p,vec2(-.30,0.),vec2(.34,.30));for(int i=-1;i<2;i++){float f=float(i);vec2 d=vec2(cos(f*.52),sin(f*.52));vec2 k=p-vec2(-.28,0.);float l=dot(k,d);float w=abs(dot(k,vec2(-d.y,d.x)));a=max(a,(1.-smoothstep(.10,.17,w*(.75+.45*l)))*step(0.,l)*(1.-smoothstep(.75+.12*(1.-abs(f)),.95+.12*(1.-abs(f)),l)));}}
  else{a=b(p,vec2(-.05,0.),vec2(.66,.62));for(int i=-1;i<2;i++){float f=float(i)*.55;a=max(a,b(p,vec2(cos(f),sin(f))*.62,vec2(.20,.19)));}}return a;}
 void main(){float a=forma(v);float o=smoothstep(1.,.62,length(v))*(1.-a);gl_FragColor=vec4(a,o*.55,0.,1.);}`})
 const o=new T.Mesh(new T.PlaneGeometry(1,1),m);sc.add(o)
 const f=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,uniforms:{k:{value:.01}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float k;void main(){gl_FragColor=vec4(0.,0.,0.,k);}'})),sf=new T.Scene();sf.add(f)
 const AN=24,AL=6;let acum=0
 return {tex:rt.texture,AN,AL,pisa(x,z,r,ang,tipo){q.push([mod(x,AN)/AN,(z+AL/2)/AL,r,ang,tipo])},
 pinta(R,dt,ll){const p=R.getRenderTarget();R.autoClear=false;R.setRenderTarget(rt);acum+=dt;if(acum>.5){f.material.uniforms.k.value=ll>.3?.075:.026;R.render(sf,ca);acum=0}
  for(const [x,y,r,a,t] of q.splice(0)){m.uniforms.tipo.value=t;for(const k of[-1,0,1]){o.position.set(x+k,y,0);o.scale.set(1,1,1);o.matrixAutoUpdate=false;const c=cos(a),s=sin(a);o.matrix.set(r*2*c/AN,-r*2*s/AN,0,x+k,r*2*s/AL,r*2*c/AL,0,y,0,0,1,0,0,0,0,1);R.render(sc,ca)}}
  R.setRenderTarget(p);R.autoClear=true},
 limpia(R){const p=R.getRenderTarget();R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.setRenderTarget(p)}}
}
function suelo(tx,era,hu,ondas){
 const nx=260,nz=120,g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,c=new Float32Array(p.count*4),uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),x=(u-.5)*LARGO,z=v<.42?12-(v/.42)*15:-3-((v-.42)/.58)**1.35*37,y=altura(x,z);p.setXYZ(i,x,y,z)
  const n=ruido(x,z*1.3,5)*.55,hoj=ss(.9,2.4,abs(z+.05)+n*1.5)*(1-ss(-3.2,-4.6,z+n*.5))+ss(-11,-13,z),moj=ss(NIV+.30,NIV-.02,y),ro=ss(.35,.62,n+.10*(z<-10))
  c.set([era===0?hoj*.42:hoj,moj,ro*.0,.5+n],i*4)
 }
 g.setAttribute('mez',new T.BufferAttribute(c,4));g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({map:tx.barro_color,normalMap:tx.barro_normal,roughness:.95,normalScale:new T.Vector2(1.1,1.1)}),TL=LARGO/36
 const tinta=[['#d79a66','#c08a52'],['#a0927c','#a9b088'],['#aa9880','#b0ab86']][era]
 m.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,{hojC:{value:tx.hojarasca_color},hojN:{value:tx.hojarasca_normal},huella:{value:hu.tex},humedad:clima.humedad,tiempo:clima.tiempo,avance:clima.avance,cA:{value:new T.Color(tinta[0])},cB:{value:new T.Color(tinta[1])}})
  s.vertexShader='attribute vec4 mez;varying vec4 vZ;varying vec3 vW;varying vec2 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=mez;vG=position.xz;vW=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=`varying vec4 vZ;varying vec3 vW;varying vec2 vG;uniform sampler2D hojC,hojN,huella;uniform float humedad,tiempo,avance;uniform vec3 cA,cB;float charco,kH;vec2 u1,u2,u3;
  float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  vec2 gotas(vec2 p){vec2 n=vec2(0.);for(int k=0;k<2;k++){vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+float(k)*7.);float t=fract(tiempo*1.4+r);vec2 c=(vec2(h1(i+3.1),h1(i+9.2))-.5)*.5;vec2 d=f-c;float l=length(d);n+=d/max(l,.001)*sin((l-t*.5)*52.)*smoothstep(.09,.0,abs(l-t*.42))*(1.-t);p=p*1.31+4.7;}return n;}
  `+s.fragmentShader.replace('#include <map_fragment>',`
  u1=vG/${TL.toFixed(5)};u2=vG.yx/${(LARGO/29).toFixed(5)}+.37;u3=vG/${(LARGO/4).toFixed(5)};
  vec3 gr=texture2D(map,u3).rgb;float gn=texture2D(map,vG.yx/${(LARGO/9).toFixed(5)}).g;float me=smoothstep(.35,.65,gn*1.6+gr.r*.9-.35);
  vec3 ba=mix(texture2D(map,u1).rgb,texture2D(map,u2).rgb,me)*cA*1.55;vec3 ho=mix(texture2D(hojC,u1*.83).rgb,texture2D(hojC,u2).rgb,me)*cB*1.9;
  float al=dot(ho,vec3(.33));kH=smoothstep(.42,.60,vZ.x+(al-.10)*1.4+(gn-.3)*.55);
  vec3 co=mix(ba,ho,kH);co*=.72+.85*gr.g+.25*vZ.w;
  vec4 pi_=vec4(0.);vec2 uh=vec2((vW.x+avance)/${hu.AN.toFixed(1)},(vW.z+${(hu.AL/2).toFixed(1)})/${hu.AL.toFixed(1)});if(uh.y>0.&&uh.y<1.)pi_=texture2D(huella,uh);
  co*=1.-.50*pi_.r;co*=1.+.18*pi_.g;
  charco=smoothstep(.50,.72,(1.-gn*1.9)*.62+pi_.r*.45+vZ.w*.25)*humedad*(1.-kH*.8);float mo=max(vZ.y,humedad*.85);
  co*=mix(1.,.42,mo);co=mix(co,co*.5,charco);diffuseColor.rgb*=co;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.96,.46,mo),.035,charco);')
  .replace('#include <normal_fragment_maps>',`vec3 n1=mix(mix(texture2D(normalMap,u1).xyz,texture2D(normalMap,u2).yxz,me),mix(texture2D(hojN,u1*.83).xyz,texture2D(hojN,u2).yxz,me),kH)*2.-1.;
  if(uh.y>.01&&uh.y<.99){vec2 e=vec2(1.5/2048.,1.5/512.);float a=pi_.r*.9-pi_.g*.5;vec2 qx=texture2D(huella,uh+vec2(e.x,0.)).rg,qy=texture2D(huella,uh+vec2(0.,e.y)).rg;n1.xy+=vec2(qx.r*.9-qx.g*.5-a,-(qy.r*.9-qy.g*.5-a))*vec2(1.,-1.)*3.4;}
  n1.xy*=1.-.96*charco;if(humedad>.05)n1.xy+=gotas(vG*2.4)*humedad*(.10+.45*charco);
  vec3 gx=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),gz=normalize((viewMatrix*vec4(0.,0.,-1.,0.)).xyz);normal=normalize(gx*n1.x*1.1+gz*n1.y*1.1+normal*max(n1.z,.25));`)}
 const a=new T.Group();for(const k of[-1,0,1]){const o=new T.Mesh(g,m);o.receiveShadow=true;o.position.x=k*LARGO;o.frustumCulled=false;a.add(o)}
 return a
}
function rio(era,ondas){
 const m=new T.MeshStandardMaterial({color:['#5a5a3c','#1f3a34','#23423a'][era],roughness:.05,metalness:0,transparent:true,envMapIntensity:1.15})
 const g=new T.PlaneGeometry(LARGO*1.6,9.6,200,1).rotateX(-PI/2)
 m.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,{tiempo:clima.tiempo,avance:clima.avance,humedad:clima.humedad,ondas:{value:ondas}})
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=`varying vec3 vW;uniform float tiempo,avance,humedad;uniform vec4 ondas[8];
  float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  float ola(vec2 p){float t=tiempo;return nn(p*vec2(1.1,3.2)+vec2(t*.35,t*.5))*.5+nn(p*vec2(2.6,6.5)+vec2(-t*.6,t*.4))*.25+nn(p*vec2(6.,14.)+vec2(t*1.1,-t*.8))*.11;}
  float ori(float x){float k=${(TAU/LARGO).toFixed(6)};return -4.7+.55*sin(x*k*4.+1.)+.35*sin(x*k*9.);}
  `+s.fragmentShader.replace('#include <color_fragment>',`vec2 pw=vec2(vW.x+avance,vW.z);float prof=clamp((ori(pw.x)-.05-vW.z)*.9,0.,1.);float pf2=clamp((vW.z+11.4)*.7,0.,1.);prof=min(prof,pf2);
  diffuseColor.rgb=mix(diffuseColor.rgb*2.2+vec3(.05,.04,.02),diffuseColor.rgb*.55,smoothstep(0.,.9,prof));diffuseColor.a=smoothstep(0.,.16,prof)*mix(.62,.97,prof);`)
  .replace('#include <normal_fragment_maps>',`float e=.05;float o0=ola(pw);vec2 dn=vec2(ola(pw+vec2(e,0.))-o0,ola(pw+vec2(0.,e))-o0)/e*.055;
  for(int i=0;i<8;i++){vec4 q=ondas[i];float ed=tiempo-q.z;if(ed<0.||ed>5.||q.w<=0.)continue;vec2 d=vec2(vW.x-(q.x-avance),(vW.z-q.y));float l=length(d);float r=ed*1.25;float a=exp(-pow((l-r)/(.22+.10*ed),2.))*exp(-ed*.9)*q.w;dn+=d/max(l,.01)*cos((l-r)*17.)*a*.75;}
  if(humedad>.05){vec2 c=floor(pw*3.),f=fract(pw*3.)-.5;float r=hh(c),t=fract(tiempo*1.3+r);float l=length(f);dn+=f/max(l,.01)*sin((l-t*.5)*45.)*smoothstep(.1,0.,abs(l-t*.45))*(1.-t)*.5*humedad;}
  normal=normalize((viewMatrix*vec4(-dn.x,1.,-dn.y,0.)).xyz);`)
  .replace('#include <opaque_fragment>',`float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.);diffuseColor.a=mix(diffuseColor.a,1.,fr*.7);
  float es=smoothstep(.10,.0,abs(prof-.05-.035*sin(pw.x*3.+tiempo*.8)))*nn(pw*vec2(7.,16.)+tiempo*.2);outgoingLight+=es*.10*(directionalLights[0].color+.4);
  #include <opaque_fragment>`)}
 const o=new T.Mesh(g,m);o.position.set(0,NIV,-8);o.receiveShadow=true;o.renderOrder=2;return o
}
function lluviaMalla(){
 const N=2600,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(N*4),r=semilla(5);for(let i=0;i<N*4;i++)a[i]=r();g.setAttribute('a0',new T.InstancedBufferAttribute(a,4));g.instanceCount=N
 const U={tiempo:clima.tiempo,k:{value:0},luzc:{value:new T.Color()}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`attribute vec4 a0;uniform float tiempo,k;varying float vA;varying vec2 q;
 void main(){q=position.xy+vec2(.5,0.);vec3 b=vec3((a0.x-.5)*30.,0.,-13.+a0.y*24.);float v=11.+5.*a0.w;float y=mod(a0.z*13.-tiempo*v,13.)-.4;b.x+=y*.13;b.y=y;vec3 al=normalize(vec3(cameraPosition.x-b.x,0.,cameraPosition.z-b.z)),de=vec3(al.z,0.,-al.x);
 float d=length(cameraPosition-b);vec3 p=b+de*position.x*(.008+.0012*d)+vec3(.06,.5,0.)*position.y*(.7+.6*a0.w);vA=step(a0.w,k)*(.5+.5*a0.x);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:'varying float vA;varying vec2 q;uniform vec3 luzc;uniform float k;void main(){float a=vA*k*sin(q.y*3.14)*(1.-pow(abs(q.x*2.-1.),2.));gl_FragColor=vec4(luzc,a*.34);}'})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;o.visible=false
 // salpicaduras
 const M=520,h=new T.InstancedBufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));h.setIndex([0,1,2,0,2,3]);const b=new Float32Array(M*4);for(let i=0;i<M*4;i++)b[i]=r();h.setAttribute('a0',new T.InstancedBufferAttribute(b,4));h.instanceCount=M
 const m2=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`attribute vec4 a0;uniform float tiempo,k;varying vec2 q;varying float t,va;float h(float n){return fract(sin(n*78.233)*43758.5);}
 void main(){float c=tiempo*(2.2+a0.z)+a0.w*9.;float i=floor(c);t=fract(c);q=position.xy;vec3 b=vec3((h(i*1.7+a0.x*91.)-.5)*26.,.03,-4.+h(i*2.3+a0.y*57.)*9.);vec3 al=normalize(vec3(cameraPosition.x-b.x,0.,cameraPosition.z-b.z)),de=vec3(al.z,0.,-al.x);float s=.05+.11*t;va=k*step(a0.x,k);gl_Position=projectionMatrix*viewMatrix*vec4(b+de*q.x*s+vec3(0.,q.y*s*1.2,0.),1.);}`,
 fragmentShader:'varying vec2 q;varying float t,va;uniform vec3 luzc;void main(){vec2 p=q;float y=t*(1.-t)*3.2;float d=1e3;for(int i=0;i<5;i++){float f=float(i)-2.;vec2 c=vec2(f*.34*(.4+t),y*(1.-.18*abs(f)));d=min(d,length((p-c)*vec2(1.,1.)));}float a=smoothstep(.12,.03,d)*(1.-t);a+=smoothstep(.10,0.,abs(length(p*vec2(1.,4.))-t))*.35*(1.-t);gl_FragColor=vec4(luzc,a*va*.55);}'})
 const o2=new T.Mesh(h,m2);o2.frustumCulled=false;o2.renderOrder=6;const gr=new T.Group();gr.add(o,o2);return {malla:gr,U,pon(k){U.k.value=k;gr.visible=o.visible=k>.02}}
}
function motas(){ // polen de día, luciérnagas de noche
 const N=420,g=new T.BufferGeometry(),a=new Float32Array(N*4),r=semilla(33);for(let i=0;i<N*4;i++)a[i]=r();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(N*3),3));g.setAttribute('a0',new T.BufferAttribute(a,4))
 const U={tiempo:clima.tiempo,noche:clima.noche,avance:clima.avance,k:{value:1},px:{value:1},raton:{value:new T.Vector3(0,-9,0)}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,vertexShader:`attribute vec4 a0;uniform float tiempo,avance,noche,px;uniform vec3 raton;varying float vB,vR;
 void main(){vec3 p=vec3(mod(a0.x*26.-avance+13.,26.)-13.,.15+a0.y*(noche>.5?2.4:5.),-9.+a0.z*15.);float f=a0.w*60.;p+=vec3(sin(tiempo*.5+f),sin(tiempo*.7+f*1.7)*.6,cos(tiempo*.43+f*2.1))*.45;vec3 d=p-raton;p+=normalize(d)*1.1*exp(-dot(d,d)*.9);
 vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vR=a0.w;vB=mix(.30+.3*sin(tiempo+f),pow(max(0.,sin(tiempo*(.9+a0.x)+f)),6.),noche);gl_PointSize=px*mix(16.+20.*a0.w,70.,noche)/-v.z;}`,
 fragmentShader:'varying float vB,vR;uniform float noche,k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=mix(exp(-d*d*5.),exp(-d*d*9.)*.35+smoothstep(.22,.0,d),noche);vec3 c=mix(vec3(1.,.86,.55)*.30,vec3(1.1,1.5,.28)*2.4,noche);gl_FragColor=vec4(c*a*vB*k*(1.-smoothstep(.9,1.,d)),1.);}'})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=7;return {malla:o,U}
}
function haces(){ // rayos de sol entre las copas
 const N=13,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(N*4),r=semilla(12);for(let i=0;i<N;i++){a[i*4]=(i+.3+r()*.6)/N;a[i*4+1]=r();a[i*4+2]=r();a[i*4+3]=r()}g.setAttribute('a0',new T.InstancedBufferAttribute(a,4));g.instanceCount=N
 const U={tiempo:clima.tiempo,avance:clima.avance,dir:{value:new T.Vector3(0,1,0)},col:{value:new T.Color()},k:{value:1}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec4 a0;uniform float tiempo,avance;uniform vec3 dir;varying vec2 q;varying float s;
 void main(){q=position.xy+vec2(.5,0.);float x=mod(a0.x*40.-avance+20.,40.)-20.;vec3 b=vec3(x,-.4,-9.+a0.y*8.);vec3 v=normalize(cameraPosition-b),de=normalize(cross(dir,v));float an=.5+1.3*a0.z;s=(.35+.65*a0.w)*(.65+.35*sin(tiempo*.35+a0.z*20.))*smoothstep(20.,14.,abs(x));gl_Position=projectionMatrix*viewMatrix*vec4(b+dir*position.y*15.+de*position.x*an*(1.+position.y*.4),1.);}`,
 fragmentShader:'varying vec2 q;varying float s;uniform vec3 col;uniform float k,tiempo;void main(){float x=abs(q.x*2.-1.);float a=exp(-x*x*3.2)*(1.-smoothstep(.85,1.,x))*smoothstep(0.,.16,q.y)*(1.-smoothstep(.45,1.,q.y));gl_FragColor=vec4(col*a*s*k*.085*(.8+.2*sin(q.y*23.-tiempo*.4+s*9.)),1.);}'})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;return {malla:o,U}
}
const C=h=>new T.Color(h)
export function bioma(tx,era,k,hu,ondas){
 // k: unidades por metro ya comprimidas, para que un animal chico se vea entre plantas enormes
 const r=semilla(400+era*31),de=(a,b)=>a+(b-a)*r(),g=new T.Group(),cerca=new Plantas(),lejos=new Plantas(),tr=[],ar=[],pi=[[],[],[]]
 const tono=(h,v=.28)=>C(h).multiplyScalar(1+(r()-.5)*2*v),seco=era===0
 g.add(suelo(tx,era,hu,ondas))
 const agua=rio(era,ondas);g.add(agua)
 const verdes=seco?['#e6d68f','#d9c98a','#c9d08a']:['#ffffff','#e9f7d0','#d3efc6','#fff3bf'],pon=(P,...a)=>P.fronda(...a)
 function helecho(P,x,z,R,tile=0,n=11,y0){const y=y0??altura(x,z)-.02,f=r();for(let i=0;i<n;i++){const q=i/n;pon(P,x+de(-.03,.03),y,z+de(-.03,.03),i*2.4+de(-.3,.3),R*de(.78,1.15),1.38-q*.72+de(-.1,.1),1.35+q*.55+de(-.2,.3),de(.8,1.05),tile,tono(verdes[floor(r()*verdes.length)]),fr(f,i))}}
 const fr=(f,i)=>(f+i*.137)%1
 function cicada(P,x,z,R){const y=altura(x,z),h=R*de(.18,.55);tr.push([x,y,z,h*1.15,R*.115,0,r(),0]);for(let i=0;i<20;i++){const q=i/20;pon(P,x,y+h*.98,z,i*2.4+de(-.15,.15),R*de(.85,1.1),1.45-q*1.25,.55+q*.75,.85,2,tono(verdes[i%verdes.length],.2),r())}}
 function arborescente(P,x,z,H,R,y0){const y=y0??altura(x,z),le=de(-.05,.05);tr.push([x,y,z,H,H*.034+.03,le,r(),0]);for(let i=0;i<24;i++){const q=i/24;pon(P,x+le*H,y+H*.97-.1,z,i*2.4,R*de(.88,1.12),1.30-q*1.25,1.15+q*.55,.95,0,tono(verdes[i%verdes.length],.2),r())}}
 function cola(P,x,z,R,n=7){for(let i=0;i<n;i++){const X=x+de(-.35,.35)*R,Z=z+de(-.3,.3)*R;pon(P,X,altura(X,Z)-.03,Z,r()*6.3,R*de(.6,1.15),1.5,de(-.12,.22),.62,3,tono(seco?'#d8d79a':'#e9f7c8'),r())}}
 function mata(P,x,z,R,tile,n=12){const y=altura(x,z);for(let i=0;i<n;i++)pon(P,x+de(-.12,.12)*R,y+de(-.05,.12)*R,z+de(-.12,.12)*R,i*2.4+de(-.4,.4),R*de(.6,1.1),de(.35,1.4),de(.15,.7),de(.95,1.2),tile,tono(tile===6?'#f2f0c0':'#ffffff',.22),r())}
 const X=()=>de(0,LARGO)
 // orillas de la senda
 const nS=seco?150:330
 for(let i=0;i<nS;i++){const lado=r()<.52?-1:1,z=lado<0?-de(1.55,4.1):de(1.75,5.6),x=X(),R=de(.34,.95)*k*(abs(z)<2.1?.55:1);if(z>4.2&&R>1.0)continue;const q=r()
  if(seco)q<.45?helecho(cerca,x,z,R*.8,1,8):q<.62?cicada(cerca,x,z,R*1.1):q<.8?cola(cerca,x,z,R*1.3,4):mata(cerca,x,z,R*.8,4,8)
  else q<.55?helecho(cerca,x,z,R,r()<.7?0:1,10):q<.68?cicada(cerca,x,z,R*1.15):q<.80?helecho(cerca,x,z,R*1.1,1,13):era===2?mata(cerca,x,z,R*1.05,r()<.62?7:6,13):q<.93?cola(cerca,x,z,R*1.3,5):mata(cerca,x,z,R,6,10)}
 // brotes bajos sobre el suelo
 for(let i=0;i<(seco?160:620);i++){const z=(r()<.5?-1:1)*de(1.05,3.4),x=X(),R=de(.08,.24)*min(1.5,k);helecho(cerca,x,z,R,r()<.6?0:1,5)}
 // carrizal de la orilla
 for(let i=0;i<(seco?46:90);i++)cola(cerca,X(),de(-5.6,-4.1),de(.8,1.7)*min(1.5,k),6)
 // otra orilla: bosque
 for(let i=0;i<(seco?70:210);i++){const x=X(),z=de(-15.5,-11.1),R=de(.8,1.9)*min(1.6,max(.8,k));r()<.72?helecho(lejos,x,z,R,r()<.6?0:1,9):era===2?mata(lejos,x,z,R*1.2,r()<.7?7:6,10):cicada(lejos,x,z,R)}
 for(let i=0;i<(seco?7:20);i++)arborescente(lejos,X(),de(-16,-11.6),de(2.6,5.2)*min(1.4,max(.85,k)),de(1.6,2.6)*min(1.4,max(.85,k)))
 const H=[[4,.62],[0,.45],[0,.34]][era]
 const n1=seco?70:150
 for(let i=0;i<n1;i++){const z=-de(13,40),q=r();let t=seco?(q<.62?4:q<.86?0:2):era===1?(q<.42?0:q<.80?1:q<.93?2:3):(q<.26?0:q<.46?1:q<.66?2:3);const al=[de(8,14),de(9,15),de(4.4,7),de(6,10),de(6,11)][t]*min(1.35,max(.72,k));const x=X();ar.push([x,altura(x,max(z,-39))-.12,z,al,t,r()<.5?1:0,de(.75,1.25)*(seco&&t!==2?1.5:1),0])}
 for(let i=0;i<(seco?1:3);i++){const x=(i+.5+de(-.2,.2))*LARGO/3;arborescente(cerca,x,de(-3.7,-3.1),de(2.6,3.6)*min(1.5,k**.5),de(1.8,2.3)*min(1.5,k**.5))}
 // troncos grandes a los lados: enmarcan y dan escala
 const nT=seco?5:11;for(let i=0;i<nT;i++){const x=(i+.5+de(-.32,.32))*LARGO/nT,z=r()<.72?de(-4.0,-2.75):-de(11.6,13),R=de(.20,.40)*min(1.7,max(.7,k**.7));tr.push([x,altura(x,z),z,de(11,14),R,de(-.012,.012),r(),0]);if(r()<.6)helecho(cerca,x+R*1.6,z+.2,de(.6,.9)*k**.6,0,9)}
 // piedras
 for(let i=0;i<(seco?170:120);i++){const orilla=r()<.35,z=orilla?de(-5.4,-4.2):(r()<.5?-1:1)*de(1.3,4.6),x=X(),R=de(.04,.17)*(r()<.14?2.6:1)*(seco?1.25:1)*min(1.4,max(.8,k));pi[i%3].push([x,altura(x,z)-R*.12,z,0,R*de(.9,1.4),R*de(.55,.9),r()*6.3,R*de(.8,1.2)])}
 pi.forEach((l,i)=>g.add(piedras(l,tx,i,seco?'#d9a07c':'#c9c6bb')))
 g.add(cerca.malla(tx,true),lejos.malla(tx,false),arboles(ar,tx),troncos(tr,tx))
 return {g,agua,n:cerca.d.length+lejos.d.length,libera(){g.traverse(o=>{if(o.isMesh){if(![...geoRoca.values()].includes(o.geometry))o.geometry.dispose();o.material.dispose();o.customDepthMaterial?.dispose()}});g.removeFromParent()}}
}
export {lluviaMalla,motas,haces,NIV}
