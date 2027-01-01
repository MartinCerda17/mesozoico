import * as T from 'three'
import {clima,comun,semilla} from './vivo/luz.js'
import {rincon} from './rincon.js'
// Paisaje sin fin: todo se repite cada LARGO unidades y se recorre con clima.avance.
export const LARGO=88
const {sin,cos,abs,PI,min,max,sqrt,exp,floor}=Math,TAU=PI*2
const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const mod=(x,l)=>((x%l)+l)%l
export const empuje=Array.from({length:8},()=>new T.Vector4(0,-99,1,0)),rafaga={value:new T.Vector4(0,0,0,0)}
// El escenario usa lo mismo que el valle: sus suelos, su piedra y sus plantas. Guardan la raíz del color, así que al leerlos se elevan al cuadrado.
export const materia=W=>({hojarasca:W.suelos[0],barro:W.suelos[2],roca:(W.especies.get('roca')||W.especies.get('arenisca')).E.piel})
// Lo que cambia del terreno según la región: si pasa un río, y qué tan altas son las dunas del fondo.
export const franja={rio:1,duna:0}
// ruido periódico en x
const ond=[[3,.31,.2,.5],[5,-.53,1.7,.34],[9,.83,4.1,.22],[14,-1.3,.9,.14],[23,1.9,2.7,.08],[37,2.9,5.1,.045]]
const ruido=(x,z,s=0)=>{let v=0;for(const [k,f,p,a] of ond)v+=a*sin(k*x*TAU/LARGO+z*f+p+s*1.7+1.3*sin(z*f*.6+k+s));return v}
export function altura(x,z){
 const o=ruido(x,z)*.42+.05,fino=ruido(x*1,z*2.7,3)*.05
 const senda=ss(1.15,3.1,abs(z+.05))
 let y=senda*(.10+o*.22)+fino*.35
 const orilla=-4.7+.55*sin(x*TAU*4/LARGO+1)+.35*sin(x*TAU*9/LARGO)
 y=y*(1-franja.rio*ss(orilla+.9,orilla-.5,z))-.62*franja.rio*ss(orilla+.7,orilla-1.6,z)
 const lejos=ss(-9.6,-12.4,z+.7*sin(x*TAU*3/LARGO));y=y*(1-lejos)+lejos*(.22+.5*(o+.2)+.05*max(0,-z-12))
 if(franja.duna&&z<-7)y+=franja.duna*ss(-7,-27,z)*(3.1+1.9*sin(x*TAU*2/LARGO+z*.11)+1.1*sin(x*TAU*3/LARGO-z*.07+2))
 if(z>3.4)y+=(z-3.4)*.02+.10*o
 return y
}
const NIV=-.235 // nivel del agua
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
export function matRoca(tx,tinte='#ffffff'){
 const m=new T.MeshStandardMaterial({map:tx.roca.color,normalMap:tx.roca.normal,color:tinte,roughness:.88})
 m.onBeforeCompile=s=>{comun(s);s.uniforms.humedad=clima.humedad
  s.vertexShader='varying vec3 vO,vNo;varying float vY;\n'+s.vertexShader
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position*.42;vNo=normal;vY=1.;')
  s.fragmentShader='varying vec3 vO,vNo;varying float vY;uniform float humedad;\n'+s.fragmentShader
  .replace('#include <map_fragment>','vec3 pw=pow(abs(vNo),vec3(5.));pw/=pw.x+pw.y+pw.z;vec3 pi_=texture2D(map,vO.zy).rgb*pw.x+texture2D(map,vO.xz).rgb*pw.y+texture2D(map,vO.xy).rgb*pw.z;diffuseColor.rgb*=pi_*pi_*1.5;diffuseColor.rgb*=mix(.35,1.,smoothstep(-.5,.5,vY))*(1.-.42*humedad);')
  .replace('#include <normal_fragment_maps>',`vec3 tn=(texture2D(normalMap,vO.zy).xyz*pw.x+texture2D(normalMap,vO.xz).xyz*pw.y+texture2D(normalMap,vO.xy).xyz*pw.z)*2.-1.;
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);normal=normalize(normal+normalize(dx)*tn.x*.65+normalize(dy)*tn.y*.65);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.34,humedad);')}
 return m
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
function suelo(tx,hu,{tinte,seca=0}){
 const nx=260,nz=120,g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,c=new Float32Array(p.count*4),uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),x=(u-.5)*LARGO,z=v<.42?12-(v/.42)*15:-3-((v-.42)/.58)**1.35*37,y=altura(x,z);p.setXYZ(i,x,y,z)
  const n=ruido(x,z*1.3,5)*.55,hoj=ss(.9,2.4,abs(z+.05)+n*1.5)*(1-franja.rio*ss(-3.2,-4.6,z+n*.5))+franja.rio*ss(-11,-13,z),moj=ss(NIV+.30,NIV-.02,y)
  c.set([hoj*(1-seca),moj,0,.5+n],i*4)
 }
 g.setAttribute('mez',new T.BufferAttribute(c,4));g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({map:tx.barro.color,normalMap:tx.barro.normal,roughness:.95,normalScale:new T.Vector2(1.1,1.1)}),TL=LARGO/24
 m.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,{hojC:{value:tx.hojarasca.color},hojN:{value:tx.hojarasca.normal},huella:{value:hu.tex},humedad:clima.humedad,tiempo:clima.tiempo,avance:clima.avance,tinteS:{value:new T.Vector3(...tinte)},secaS:{value:seca}})
  s.vertexShader='attribute vec4 mez;varying vec4 vZ;varying vec3 vW;varying vec2 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=mez;vG=position.xz;vW=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=`varying vec4 vZ;varying vec3 vW;varying vec2 vG;uniform sampler2D hojC,hojN,huella;uniform float humedad,tiempo,avance,secaS;uniform vec3 tinteS;float charco,kH;vec2 u1,u2,u3;
  float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float rz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  vec2 gotas(vec2 p){vec2 n=vec2(0.);for(int k=0;k<2;k++){vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+float(k)*7.);float t=fract(tiempo*1.4+r);vec2 c=(vec2(h1(i+3.1),h1(i+9.2))-.5)*.5;vec2 d=f-c;float l=length(d);n+=d/max(l,.001)*sin((l-t*.5)*52.)*smoothstep(.09,.0,abs(l-t*.42))*(1.-t);p=p*1.31+4.7;}return n;}
  vec3 lee(sampler2D t,vec2 u){vec3 c=texture2D(t,u).rgb;return c*c;}
  vec3 relieve(sampler2D t,vec2 u){vec2 n=texture2D(t,u).xy*2.-1.;return vec3(n,sqrt(max(.1,1.-dot(n,n))));}
  `+s.fragmentShader.replace('#include <map_fragment>',`
  u1=vG/${TL.toFixed(5)};u2=vG.yx/${(LARGO/19).toFixed(5)}+.37;u3=vG/${(LARGO/4).toFixed(5)};
  vec3 gr=texture2D(map,u3).rgb;float gn=texture2D(map,vG.yx/${(LARGO/9).toFixed(5)}).g;float me=smoothstep(.35,.65,gn*1.1+gr.r*.7-.35);
  vec3 ba=mix(lee(map,u1),lee(map,u2),me)*1.55;vec3 ho=mix(lee(hojC,u1*.83),lee(hojC,u2),me)*1.75;
  float al=dot(ho,vec3(.33));kH=smoothstep(.42,.60,vZ.x+(al-.10)*1.4+(gn-.45)*.55);
  // En los lugares secos manda la arena: un solo color, ondas del viento y piedritas.
  float ond=0.;if(secaS>.02){vec2 wa=vec2(vW.x+avance,vW.z);float q=rz(wa*.35)+.5*rz(wa*.9+7.);ond=sin((wa.x*.5+wa.y*1.1)*8.5+q*7.);vec3 me9=textureLod(map,u1,8.).rgb;me9*=me9;vec3 ar=me9*vec3(3.1,2.85,2.5)*mix(.84,1.12,smoothstep(.3,1.1,q))*(1.+.07*ond*smoothstep(.9,1.9,abs(vW.z)));ba=mix(ba,ar,smoothstep(.15,.85,secaS)*(.80+.20*gn));}
  vec3 co=mix(ba,ho,kH)*tinteS;co*=.80+.55*gr.g+.20*vZ.w;
  vec4 pi_=vec4(0.);vec2 uh=vec2((vW.x+avance)/${hu.AN.toFixed(1)},(vW.z+${(hu.AL/2).toFixed(1)})/${hu.AL.toFixed(1)});if(uh.y>0.&&uh.y<1.)pi_=texture2D(huella,uh);
  co*=1.-.50*pi_.r;co*=1.+.18*pi_.g;
  charco=smoothstep(.50,.72,(1.-gn*1.5)*.62+pi_.r*.45+vZ.w*.25)*humedad*(1.-kH*.8);float mo=max(vZ.y,humedad*.85);
  co*=mix(1.,.42,mo);co=mix(co,co*.5,charco);diffuseColor.rgb*=co;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.96,.46,mo),.035,charco);')
  .replace('#include <normal_fragment_maps>',`vec3 n1=mix(mix(relieve(normalMap,u1),relieve(normalMap,u2).yxz,me),mix(relieve(hojN,u1*.83),relieve(hojN,u2).yxz,me),kH);
  n1.xy+=vec2(.5,1.1)*ond*.10*smoothstep(.3,.9,secaS)*smoothstep(.9,1.9,abs(vW.z));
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
// El paisaje de una región, a lo largo de la senda. k: unidades por metro ya comprimidas, para que un animal chico se vea entre plantas enormes.
export function bioma(R,W,lugar,k,hu,ondas,op){
 const seca=lugar.seca||0,g=new T.Group(),era=Math.min(2,W.era)
 // Entre las dunas no pasaba un río: el agua se queda bajo la arena.
 franja.rio=seca>.8?0:1;franja.duna=seca>.8?1:0
 const piso=suelo(materia(W),hu,lugar),agua=rio(era,ondas);g.add(piso,agua);agua.visible=!!franja.rio
 const P=rincon(g,R,W,lugar,k,op)
 return {g,piso,agua,plantas:P,lugar:lugar.id,libera(){P.libera();for(const o of[piso.children[0],agua]){o.geometry.dispose();o.material.dispose()}g.removeFromParent()}}
}
export {lluviaMalla,motas,haces,NIV}
