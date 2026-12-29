import * as T from 'three'
import {random,child,mesh} from './fauna.js'
const TAU=Math.PI*2,{sin,cos,pow,max,min,abs}=Math
const C=a=>new T.Color(a)
function texture(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex
}
const field=(x,z)=>.53*sin(x*1.746+1.814*z)+.36*cos(x*3.47-z*2.21)+.25*sin(x*6.02+z*5.15)+.088*sin(x*13.277-z*8.386)
function fernTexture(type){
 return texture(256,600,(ctx,W,H)=>{
  const rnd=random(type*104+25)
  ctx.fillStyle='#cddd92'
  ctx.beginPath();ctx.moveTo(121,600);ctx.lineTo(128,5);ctx.lineTo(136,600);ctx.fill()
  const N=type===1?54:type===0?41:29
  for(let j=0;j<N;j++)for(let s of [-1,1]){
   const r=j/N,x=128,y=58+r*486+rnd()*8,w=(18+100*pow(sin(Math.PI*pow(r,1.3)),.61))*(.9+rnd()*.12),v=55+39*rnd(),k=type===1?9:type===0?14:21
   const hue=74+rnd()*23,light=51+rnd()*24
   ctx.fillStyle='hsl('+hue+',45%,'+light+'%)'
   ctx.beginPath();ctx.moveTo(x,y)
   ctx.bezierCurveTo(x+w*s*.35,y-k*.95,x+w*s*.83,y-v+k,x+w*s,y-v)
   ctx.bezierCurveTo(x+w*s*.96,y-v+k*1.25,x+w*s*.53,y+k*.32,x,y+k*.39);ctx.fill()
   ctx.strokeStyle='#e6faab77';ctx.lineWidth=1.3
   ctx.beginPath();ctx.moveTo(x,y+k*.23);ctx.quadraticCurveTo(x+w*s*.66,y-v*.27,x+w*s*.965,y-v*.919);ctx.stroke()
  }
 })
}
function pineTexture(){
 return texture(384,768,(c,w,h)=>{
 const rand=random(270)
 c.fillStyle='#555343';c.beginPath();c.moveTo(w*.48,h);c.lineTo(w*.5,15);c.lineTo(w*.52,h);c.fill()
 for(let i=0;i<97;i++){
  const r=1-i/99,x=w*.5,y=r*h*.84+16,span=(.5+.54*rand())*(w*.44)*pow(r,.57),dy=span*(.21+rand()*.54-.93*r)
  for(const s of [-1,1]){
   c.strokeStyle='hsl('+(94+rand()*42)+',25%,'+(20+rand()*35+i*.089)+'%)'
   c.lineWidth=1.8+rand()*3.1
   c.beginPath()
   for(let j=0;j<23;j++){
    let a=j/22,u=x+span*a*s,b=y+dy*a+sin(Math.PI*a)*16
    c.moveTo(u,b);c.lineTo(u+s*rand()*15,b-(3+rand()*32)*(1.25-.59*a))
    c.moveTo(u,b-1);c.lineTo(u+s*8,b+rand()*18)
   }
   c.stroke()
  }
 }
 })
}
function geometry(p,i,c,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i)
 if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 return g
}
function vegetation(mat){
 const pos=[],idx=[],col=[],uv=[]
 function leaf(x,y,z,l,w,a,lift,drop,color){
  const start=pos.length/3,dx=cos(a),dz=sin(a)
  for(let i=0;i<=6;i++){
   const t=i/6,u=l*t,h=y+lift*t-drop*t*t,c=1-.78*(1-t)**2
   for(let s of [-1,1]){
    pos.push(x+u*dx-s*dz*w,h,z+u*dz+s*dx*w)
    uv.push(s===1?1:0,t)
    col.push(color.r*c,color.g*c,color.b*c)
   }
   const j=start+i*2
   if(i>0)idx.push(j-2,j,j+1,j-2,j+1,j-1)
  }
 }
 function card(x,y,z,h,w,a,color){
  const j=pos.length/3,dx=cos(a)*w,dz=sin(a)*w
  pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+h,z+dz,x-dx,y+h,z-dz)
  idx.push(j,j+1,j+2,j,j+2,j+3);uv.push(0,0,1,0,1,1,0,1)
  for(let k=0;k<4;k++)col.push(color.r,color.g,color.b)
 }
 return {leaf,card,build(parent){if(!pos.length)return;let o=mesh(parent,geometry(pos,idx,col,uv),mat);o.castShadow=false;return o}}
}
function leavesMaterial(map,time,tree=false){
 const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.45})
 m.onBeforeCompile=s=>{
  s.uniforms.now=time
  s.vertexShader='uniform float now;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  transformed.x += sin(position.x*1.4 + position.z*.93+now*1.75)*uv.y*uv.y*${tree?'.115':'.052'};
  transformed.y += sin(position.x*2.13 + position.z*.81+now*2.2)*uv.y*${tree?'.024':'.043'};`)
 }
 return m
}
function mountain(group,rnd,distance,peak,base,material){
 const pos=[],idx=[],colors=[]
 const N=240
 for(let i=0;i<=N;i++){
  const x=(i/N-.5)*distance*3
  const h=peak*(.78+.291*sin(x*.168+distance)+.12*sin(x*.641)+.214*cos(x*.371)+rnd()*.091)
  for(let j=0;j<=8;j++){
   const t=j/8,y=h*t+base
   const z=-distance+(1-t)*.21*distance+field(x,t)*2.1
   pos.push(x,y,z)
   const c=C(t>.899?'#99a397':'#4b6958').multiplyScalar(.9+field(x*.27,t)*.36)
   colors.push(...c.toArray())
   const a=i*9+j
   if(i&&j)idx.push(a-10,a-1,a,a-10,a,a-9)
  }
 }
 const o=mesh(group,geometry(pos,idx,colors),material);o.castShadow=false
}
function sandtex(){
 return texture(768,768,(ctx,w,h)=>{
  const rnd=random(767)
  ctx.fillStyle='#b6a882';ctx.fillRect(0,0,w,h)
  for(let k=0;k<31000;k++){
   const x=rnd()*w,y=rnd()*h,s=(k<1200?30:3)*rnd()
   ctx.fillStyle=rnd()<.55?'#fce9ad31':'#4b3c2928'
   ctx.beginPath();ctx.ellipse(x,y,s,s*.61,rnd()*3.14,0,TAU);ctx.fill()
  }
 })
}
export function biotope(parent,era,clock){
 const dry=era===0,bloom=era===2,rnd=random(383+era*859),rand=(a,b)=>a+(b-a)*rnd()
 const land=child(parent)
 const forests=[0,1,2].map(k=>leavesMaterial(fernTexture(k),clock)),pine=leavesMaterial(pineTexture(),clock,true)
 const fibres=sandtex();fibres.wrapS=fibres.wrapT=T.RepeatWrapping;fibres.repeat.set(3,2)
 const bark=new T.MeshStandardMaterial({map:fibres,bumpMap:fibres,bumpScale:.15,color:dry?'#754a2d':'#604f45'})
 const jagged=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:false})
 const groundColors=dry?['#e9b36a','#b5623b','#979151']:bloom?['#c4a666','#779952','#487249']:['#c2a264','#94a96e','#41785c']
 mountain(land,rnd,62,10.1,-5,jagged);mountain(land,rnd,41,7.75,-4,jagged)
 // La vegetación se organiza en planos de profundidad con paralaje.
 const pineBatch=vegetation(pine)
 for(let k=0;k<160;k++){
  const x=rand(-48,48),h=rand(2.5,dry?4.7:5.97),z=rand(-29,-15)
  pineBatch.card(x,-.5,z,h,h*rand(.19,.31),rand(-.6,.6),C(dry?'#c6ae71':'#91bb91').multiplyScalar(rand(.63,1.55)))
 }
 pineBatch.build(land)
 const stone=new T.DodecahedronGeometry(1,1)
 function rocks(parent,items){
  const o=new T.InstancedMesh(stone,new T.MeshStandardMaterial({flatShading:false,roughness:1}),items.length)
  const temp=new T.Object3D()
  items.forEach(([x,y,z,s,a,b,c],i)=>{
   temp.position.set(x,y,z);temp.scale.set(s,a,b);temp.rotation.set(rand(0,.31),rnd()*3,rand(0,.25));temp.updateMatrix()
   o.setMatrixAt(i,temp.matrix);o.setColorAt(i,C(c).multiplyScalar(rand(.55,1.3)))
  })
  o.receiveShadow=true;parent.add(o)
 }
 const cliff=[]
 for(let k=0;k<95;k++){
  const x=rand(-29,29),z=rand(-16.3,-10.7),h=1.15+abs(sin(x*.354))*1.12+rand(0,1.18)
  cliff.push([x,-.98,z,rand(1.3,3.8),h,rand(1.22,2.64),dry?'#ad683e':'#536853'])
 }
 rocks(land,cliff)
 const sand=sandtex();sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.repeat.set(13,6)
 const floorMaterial=new T.MeshLambertMaterial({map:sand,vertexColors:true})
 floorMaterial.onBeforeCompile=s=>{
  s.uniforms.now=clock
  s.fragmentShader='uniform float now;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=vMapUv*4.4;
  float dap=sin(p.x+2.*cos(p.y+now*.13))+sin(p.y*2.2+sin(p.x*1.71))+sin(3.2*p.x+p.y*.65);
  diffuseColor.rgb*=.43+.46*smoothstep(-1.5,1.1,dap);
  diffuseColor.rgb*=.6+.7*texture2D(map,vMapUv*6.1).r+.21*fract(sin(dot(floor(vMapUv*376.),vec2(16.31,77.38)))*17354.23);`)
 }
 function strip(g,z0,z1,back=false){
  const geo=new T.PlaneGeometry(76,z1-z0,235,32).rotateX(-Math.PI/2)
  const p=geo.attributes.position,col=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)+(z0+z1)/2,n=field(x*.318,z*.717),v=field(x,z)
   const edge=back?1:min(1,max(0,(abs(z)-1.14)*.61))
   const y=back?.04+min(1,(-z-8.8)*.35)*(.41+.22*v):edge*(.103*n+.028*v+.126)+min(0,(z+2.27)*.44)
   p.setXYZ(i,x,y,z)
   const c=C(groundColors[0]).lerp(C(groundColors[1]),T.MathUtils.clamp(edge*.9+.28*n+.26,0,1)).lerp(C(groundColors[2]),T.MathUtils.clamp(edge+.38*v-.25,0,1)).multiplyScalar(rand(.81,1.26))
   col.push(...c.toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
  const o=mesh(g,geo,floorMaterial);o.castShadow=false;return o
 }
 strip(land,-25,-8.2,true)
 const lagoon=new T.MeshPhongMaterial({color:dry?'#799987':'#3d6965',specular:'#ffffd1',shininess:65})
 lagoon.onBeforeCompile=s=>{
  s.uniforms.now=clock
  s.fragmentShader='uniform float now;varying vec3 vP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float a=sin(vP.z*47.+now*1.9+sin(8.*vP.x+now))*.48+sin(vP.x*3.1+sin(vP.z*24.-now))*.29+sin(vP.z*67.+vP.x*4.9+now)*.21;
  diffuseColor.rgb*=.98+.16*a+.46*sin(vP.x+sin(vP.z*14.+now)*.35);
  diffuseColor.rgb+=vec3(.81,.72,.49)*smoothstep(.794,1.05,a);`)
  s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;')
 }
 const pond=mesh(land,new T.PlaneGeometry(85,12).rotateX(-Math.PI/2),lagoon,0,-.12,-7.88);pond.castShadow=false
 const lush=forests.map(v=>vegetation(v)),trunks=[]
 function fern(batch,x,y,z,r,n=11,palm=false){
  const b=batch[Math.floor(rand(0,3))]
  for(let i=0;i<n;i++){
   const a=i*2.4+rnd()*.34,t=rand(.66,1.17),length=r*t
   const c=C((dry?['#d1b870','#9dae73','#949651']:['#6faa77','#578d65','#9bc663','#b3d75c','#499d83'])[Math.floor(rand(0,dry?3:5))]).multiplyScalar(rand(.52,1.19))
   b.leaf(x,y,z,length*rand(.68,1.27),length*rand(.125,.245),a,length*rand(1.48,2.62),length*rand(1.48,palm?2.87:1.94),c)
  }
 }
 function tree(x,y,z,h,top){
  const rad=h*rand(.028,.048),lean=rand(-.055,.055)
  const g=child(land,x,y,z);g.rotation.z=lean
  const trunk=mesh(g,new T.CylinderGeometry(rad*.62,rad,h,10),bark,0,h/2,0);trunk.castShadow=false
  if(top){
   fern(lush,x-sin(lean)*h,h+y,z,h*rand(.35,.48),22,true)
   for(let j=0;j<4;j++)trunks.push([x-sin(lean)*h,h+y-j*rad,z,rad*1.39,rad*.72,rad*1.34,'#5c4022'])
  }else for(let l=0;l<4;l++)fern(lush,x-sin(lean)*h*.85,y+h*(.671+l*.116),z,h*(.233-l*.04),11,true)
 }
 for(let j=0;j<(dry?23:62);j++){
  const x=rand(-26,26),z=rand(-14.9,-9)
  if(x>-.56&&x<10.5)continue
  tree(x,.18,z,rand(2.1,6.85),rnd()>.54)
 }
 for(let i=0;i<190;i++)fern(lush,rand(-26,26),.18,rand(-11,-8.2),rand(.42,1.58),9)
 for(const s of [-1,1]){
  tree(s*8.58,0,-2.6,s<0?5.25:4.77,true)
  tree(s*9.47,0,-3.44,7.9,false)
  for(let i=0;i<13;i++){
   const x=s*rand(6.6,15)
   fern(lush,x,0,rand(-3,-1.9),rand(1,2.1),12)
  }
 }
 rocks(land,trunks)
 lush.forEach(b=>b.build(land))
 const ground=child(land)
 strip(ground,-4.4,12)
 const shrubs=forests.map(m=>vegetation(m))
 const stones=[]
 for(let i=0;i<400;i++){
  const x=rand(-37,37),z=rand(-2.99,4.35),edge=abs(z)>1.44,r=rand(.032,edge?.374:.09)
  stones.push([x,-.008,z,r,r*.68,r*.935,dry?'#905337':edge?'#506036':'#8c7956'])
 }
 for(let i=0;i<460;i++){
  const x=rand(-37,37),far=i%2===0,z=far?rand(-2.83,-1.42):rand(1.52,4.63),r=rand(.18,far?.838:z>3.4?.69:.31)*(dry?.68:1)
  fern(shrubs,x,.018,z,r,9)
  if(bloom&&rnd()<.324)for(let j=0;j<5;j++)stones.push([x+rand(-.36,.36),r*.784,z+rand(-.3,.3),.079,.051,.066,rnd()<.54?'#ffd24b':'#ff9169'])
 }
 for(let i=0;i<2100;i++){
  const x=rand(-32,32),z=(rnd()>.5?1:-1)*rand(.72,2.38),r=rand(.05,.24)
  shrubs[2].leaf(x,0,z,r*.65,r*.22,rnd()*6,r*1.586,r*.52,C('#cedf79'))
 }
 rocks(ground,stones)
 shrubs.forEach(b=>b.build(ground))
 const fringe=forests.map(m=>vegetation(m))
 for(const s of [-1,1])for(let k=0;k<10;k++)fern(fringe,s*rand(4.39,6.99),.05,rand(2.52,4.35),rand(.93,2.32),16)
 fringe.forEach(b=>b.build(land))
 return {land,ground,dispose(){
  const mats=new Set(),geos=new Set()
  land.traverse(o=>{if(o.material){mats.add(o.material);geos.add(o.geometry)}if(o.isInstancedMesh)o.dispose()})
  for(const m of mats){m.map?.dispose();m.dispose()}
  for(const g of geos)g.dispose()
  land.removeFromParent()
 }}
}
