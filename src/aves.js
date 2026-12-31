import * as T from 'three'
import {comun} from './vivo/luz.js'
// Pterosaurios a lo lejos: bandada que sigue reglas sencillas y se dispersa con los rugidos.
const {sin,cos,abs,PI,random,min,max,hypot}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function cuerpo(cresta){
 const p=[],n=[],ix=[],al=[];const v=(x,y,z,a)=>{p.push(x,y,z);al.push(a);return p.length/3-1}
 // tronco, cuello, cráneo y cresta
 const eje=[[-.34,0,.015],[-.22,.0,.06],[0,.02,.10],[.18,.05,.075],[.34,.10,.045],[.46,.13,.055],[.60,.12,.040],[.95,.05,.006]];let ant=null
 for(const [x,y,r] of eje){const an=[];for(let i=0;i<8;i++){const a=i/8*2*PI;an.push(v(x,y+cos(a)*r,sin(a)*r*.8,0))}if(ant)for(let i=0;i<8;i++){const j=(i+1)%8;ix.push(ant[i],an[i],an[j],ant[i],an[j],ant[j])}ant=an}
 if(cresta){const a=v(.60,.15,0,0),b=v(.46,.18,0,0),c=v(.10,.40,0,0),d=v(.42,.14,0,0);ix.push(a,b,c,b,d,c)}
 // alas: hombro, codo, muñeca y el dedo que sostiene la membrana
 for(const s of[-1,1]){const S=9,q=[];for(let i=0;i<=S;i++){const t=i/S,z=s*(.06+t*1.75),fr=.13+(t<.38?t*.42:.16-(t-.38)*.62),at=t<.38?-.20-.12*t:-.246+(t-.38)*.02-(1-t)*.02+t*t*-.02,cu=max(0,1-t)**.55;q.push([v(fr,.04,z,t*s),v(fr*.4+at*.6*cu+(fr)*(1-cu)*.6,.035,z,t*s),v(fr+(at-fr)*cu*(1-.12*sin(t*PI*3)**2),.02,z,t*s)])}
  for(let i=0;i<S;i++)for(let j=0;j<2;j++){const a=q[i][j],b=q[i+1][j],c=q[i+1][j+1],d=q[i][j+1];s>0?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('al',new T.Float32BufferAttribute(al,1));g.setIndex(ix);g.computeVertexNormals();return g
}
export function aves(){
 const g=new T.Group(),N=11,L=[];let susto=0,era=1
 const mat=()=>{const U={bate:{value:0},plan:{value:0}},m=new T.MeshStandardMaterial({color:'#5b5048',roughness:.8,side:T.DoubleSide});m.customProgramCacheKey=()=>'ptero';m.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,U);s.vertexShader='attribute float al;uniform float bate,plan;varying float vA;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float t=abs(al),sg=sign(al);vA=t;float a=mix(sin(bate),.22,plan)*.62,b=mix(sin(bate-.9),.05,plan)*.55;float l1=min(t,.38)*1.75,l2=max(0.,t-.38)*1.75;if(t>0.){transformed.y+=sin(a)*l1+sin(a+b)*l2;transformed.z=sg*(.06+cos(a)*l1+cos(a+b)*l2);}`);
  s.fragmentShader='varying float vA;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vec3(1.25,.92,.70),smoothstep(.02,.2,vA));').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.,.62,.42)*saturate(-dot(normal,directionalLights[0].direction))*.06*step(.03,vA);')};return {m,U}}
 const geo=[cuerpo(false),cuerpo(true)]
 for(let i=0;i<N;i++){const {m,U}=mat(),o=new T.Mesh(geo[0],m);o.frustumCulled=false;g.add(o);L.push({o,U,p:V(random()*30-15,4.2+random()*2,-20-random()*10),v:V(1.6,0,0),f:random()*6,r:.9+random()*.35,ang:0})}
 const a=V(),b=V(),c=V(),q=new T.Quaternion(),m4=new T.Matrix4()
 return {g,era(e){era=e=Math.min(e,2);L.forEach((x,i)=>{x.o.visible=i<[3,7,11][e];x.o.geometry=geo[e===2?1:0];x.o.scale.setScalar([.55,.75,1.05][e]*x.r)})},
 asusta(){susto=1},
 mueve(h,t,da){if(h<=0)return;susto*=Math.exp(-h*.32)
  for(const x of L){if(!x.o.visible)continue
   const c0=a.set(sin(t*.05)*7+4*sin(t*.11),4.9+.8*sin(t*.09)+susto*2.2,-23+6*cos(t*.06));b.set(0,0,0)
   for(const y of L){if(y===x||!y.o.visible)continue;c.subVectors(x.p,y.p);const d=c.length();if(d<1.9)b.addScaledVector(c,(1.9-d)*.9/max(.1,d));else if(d<7)b.addScaledVector(y.v,.018)}
   c.subVectors(c0,x.p);b.addScaledVector(c,.05+.03*x.r);b.x+=sin(t*.4+x.f)*.35;b.z+=cos(t*.33+x.f*2)*.35
   if(susto>.05){b.x+=(x.f>3?1:-1)*susto*5;b.y+=susto*1.6;b.z-=susto*2}
   const an=x.v.x;x.v.addScaledVector(b,h);const s=x.v.length(),vm=1.7+susto*4;x.v.multiplyScalar(1+(vm/max(.1,s)-1)*min(1,h*2));x.v.y*=1-h*2.2;const vh=hypot(x.v.x,x.v.z);x.v.y=max(-vh*.4,min(vh*.45,x.v.y));x.p.addScaledVector(x.v,h);x.p.x-=da*.12
   if(x.p.x<-24)x.p.x=24;if(x.p.x>24)x.p.x=-24;x.p.y=min(9,max(3.4,x.p.y))
   const pl=susto<.15&&sin(t*.5+x.f*3)>.15?1:0;x.U.plan.value+=(pl-x.U.plan.value)*min(1,h*2.5);x.U.bate.value+=h*(7.5+susto*9)/x.r
   x.ang+=((x.v.x-an)/h*.25-x.ang)*min(1,h*2);c.copy(x.v).normalize();const d=V(0,1,0),z=V().crossVectors(c,d).normalize();d.crossVectors(z,c);m4.makeBasis(c,d,z);x.o.quaternion.setFromRotationMatrix(m4).multiply(q.setFromAxisAngle(V(1,0,0),max(-.8,min(.8,x.ang*(x.v.z>0?1:-1)))));x.o.position.copy(x.p)
  }}}
}
