import * as T from 'three'
import {comun} from './vivo/luz.js'
// Sala de examen: luz de estudio, piso con cuadros de un metro y una niña de 1.30 m como referencia.
export function estudio(R){
 const S=new T.Scene(),fo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 v;void main(){vec2 p=(v-vec2(.5,.56))*vec2(1.15,1.35);float d=length(p);vec3 c=mix(vec3(.050,.115,.098),vec3(.0045,.013,.0115),smoothstep(.0,.72,d));gl_FragColor=vec4(c,1.);}'}))
 fo.frustumCulled=false;fo.renderOrder=-999;S.add(fo)
 const kl=new T.DirectionalLight('#ffe9cc',4.6);kl.castShadow=true;kl.shadow.mapSize.set(2048,2048);Object.assign(kl.shadow.camera,{left:-8,right:8,top:8,bottom:-6,near:1,far:40});kl.shadow.bias=-.0004;kl.shadow.normalBias=.02;kl.shadow.radius=3;kl.position.set(7,12,9)
 const re=new T.DirectionalLight('#7fd0ff',3.0);re.position.set(-9,5,-8);const re2=new T.DirectionalLight('#ffb36a',2.2);re2.position.set(8,4,-9);S.add(kl,re,re2)
 const U={k:{value:1},R:{value:9}}
 const m=new T.MeshStandardMaterial({color:'#0b1f1a',envMapIntensity:.25,roughness:.96,metalness:0,transparent:true});m.onBeforeCompile=s=>{comun(s);Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vW;uniform float k,R;\nfloat linea(vec2 p,float g){vec2 f=abs(fract(p-.5)-.5)/fwidth(p);return 1.-min(min(f.x,f.y)/g,1.);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat r=length(vW.xz);float l=linea(vW.xz/k,1.1)*.10+linea(vW.xz/k/5.,1.4)*.22;float a=smoothstep(R*1.15,R*.35,r);diffuseColor.rgb+=vec3(.55,.75,.62)*l*a;diffuseColor.rgb+=vec3(1.,.72,.30)*smoothstep(.022,.0,abs(r-R*.62))*.55;diffuseColor.a=a;').replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;')}
 const piso=new T.Mesh(new T.CircleGeometry(14,96).rotateX(-Math.PI/2),m);piso.receiveShadow=true;S.add(piso)
 // silueta de referencia
 const s=new T.Shape(),B=(...c)=>{for(let i=0;i<c.length;i+=6)s.bezierCurveTo(...c.slice(i,i+6))}
 // media figura de pies a cuello; la otra mitad es su espejo
 const M=[[.030,.0],[.030,.045],[.036,.30],[.030,.50],[.020,.565],[.0,.575]],D=[[.125,.0],[.150,.012],[.150,.040],[.105,.062],[.108,.30],[.122,.52],[.205,.545],[.150,.80],[.158,.86],[.222,.655],[.248,.60],[.276,.606],[.280,.640],[.258,.70],[.196,.950],[.150,1.005],[.060,1.03],[.046,1.065]]
 s.moveTo(...M[0]);s.splineThru([[.09,-.002],D[0],D[1],D[2]].map(p=>new T.Vector2(...p)));D.slice(3).forEach(p=>s.lineTo(...p));s.absarc(0,1.178,.122,-1.18,Math.PI+1.18,false);[...D].reverse().forEach(([x,y])=>s.lineTo(-x,y));s.lineTo(-M[0][0],0);M.slice(1).forEach(([x,y])=>s.lineTo(-x,y));[...M].reverse().slice(1).forEach(([x,y])=>s.lineTo(x,y))
 const nina=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelSize:.010,bevelThickness:.016,bevelSegments:5,curveSegments:40}),new T.MeshStandardMaterial({color:'#ffcf7e',roughness:.55,emissive:'#5a3a10',emissiveIntensity:.35}));nina.castShadow=true;S.add(nina)
 for(const x of[-1,1]){const c=new T.Mesh(new T.SphereGeometry(.05,18,14),nina.material);c.position.set(x*.150,1.215,.02);c.scale.set(1,1.25,.7);nina.add(c)}
 let env
 return {S,nina,
 entorno(){if(env)return env;const e=new T.Scene();e.background=new T.Color('#0a1a17');const caja=(x,y,z,w,h,c,i)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};caja(0,9,0,9,9,'#fff3e0',4.2);caja(8,4,6,6,5,'#ffe2ba',5);caja(-9,3,4,4,8,'#a8dcd0',2.4);caja(-6,4,-8,8,4,'#8fd4ff',3.2);caja(7,3,-8,5,6,'#ffb98a',2.4);caja(0,-6,0,20,20,'#17352d',.8);env=new T.PMREMGenerator(R).fromScene(e,.03).texture;S.environmentIntensity=.85;return env},
 escala(k,bb){U.k.value=k;const L=(bb.max.x-bb.min.x)*k;U.R.value=Math.max(9,L*.95);nina.scale.setScalar(k);const z=Math.min(2.7,Math.max(bb.max.y*k+.35+.35*k,1.1));nina.position.set(-L*.36,0,z*.8);nina.rotation.y=.35}}
}
