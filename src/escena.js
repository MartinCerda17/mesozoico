import {lens} from "./lente.js"
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {dinosaur,random,child,mesh} from './fauna.js'
import {biotope} from './bosque.js'
import {selected} from './atlas.js'
const {sin,cos,abs,PI,pow,min,max}=Math,TAU=2*PI
const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,C=x=>new T.Color(x)
function sky(scene,clock){
 const u={time:clock,night:{value:0},storm:{value:0},aspect:{value:1.5},dry:{value:0}}
 const m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 v;uniform float time,night,storm,aspect,dry;
 float rnd(vec2 p){return fract(sin(dot(p,vec2(44.25,78.91)))*4643.11);}
 float noise(vec2 p){
  vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
  return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),a.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.)),a.x),a.y);
 }
 float cloud(vec2 p){
  float s=0.,a=.52;
  for(int i=0;i<5;i++){s+=a*noise(p);a*=.51;p=p*2.1+vec2(4.,7.);}
  return s;
 }
 void main(){
 vec2 q=vec2((v.x-.71)*aspect,v.y-.796);
 float d=length(q);
 float h=smoothstep(.52,.99,v.y);
 vec3 day=mix(mix(vec3(.99,.86,.603),vec3(1.,.633,.389),dry),vec3(.205,.565,.649),h);
 vec3 n=mix(vec3(.155,.26,.387),vec3(.014,.035,.10),h);
 vec3 col=mix(day,n,night);
 vec2 skyUV=vec2(v.x*aspect,v.y);
 vec2 p=skyUV*vec2(3.,7.)+vec2(time*.009,0.);
 float c=smoothstep(.45,.77,cloud(p)+storm*.32);
 vec3 cloudCol=mix(vec3(1.,.937,.81),vec3(.164,.216,.38),night);
 col=mix(col,cloudCol,c*mix(.75,.34,night));
 vec2 st=skyUV*87.;
 float b=rnd(floor(st));
 float star=smoothstep(.863,1.,b)*(1.-smoothstep(.015,.171,length(fract(st)-.5)));
 col+=star*night*(.76+.24*sin(b*73.+time*2.));
 vec3 sun=mix(vec3(1.,.71,.23),vec3(.51,.77,1.),night);
 col+=sun*exp(-d*9.)*mix(.84,.35,night);
 col=mix(col,mix(vec3(1.,1.,.856),vec3(.775,.899,1.),night),1.-smoothstep(.031,.033,d));
 vec3 overcast=mix(vec3(.36,.49,.51),vec3(.069,.108,.177),night)*(.72+.46*cloud(p*.937));
 gl_FragColor=vec4(mix(col,overcast,storm*.95),1.);
 }`})
 const o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.frustumCulled=false;o.renderOrder=-999;scene.add(o)
 return u
}
function shadow(){
 const a=document.createElement('canvas');a.width=a.height=128
 const c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#071512db');g.addColorStop(.52,'#05180db0');g.addColorStop(1,'#01170900')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 return new T.CanvasTexture(a)
}
function elements(scene){
 const rnd=random(727),n=1230
 const rain=new Float32Array(n*6),dots=new Float32Array(350*3),base=Array.from({length:n},()=>[rnd()*23-11.5,rnd()*10,rnd()*18-11,rnd()])
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(rain,3))
 const lines=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0xccefff}))
 lines.frustumCulled=false;scene.add(lines)
 const p=new T.BufferGeometry();p.setAttribute('position',new T.BufferAttribute(dots,3))
 const moths=new T.Points(p,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{level:{value:1}},vertexShader:'void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(145./-v.z,2.,17.);}',fragmentShader:'uniform float level;void main(){float d=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(1.,.869,.36,(exp(-d*8.)+.54*(1.-smoothstep(.018,.114,d)))*level);}'}))
 moths.frustumCulled=false;scene.add(moths)
 return function(t,r,night){
  lines.visible=r>.02;lines.material.opacity=r*.49
  for(let j=0;j<n;j++){
   let [x,y,z,k]=base[j]
   if(r>.02){
    const f=10-((y+t*(7.2+4*k))%10),a=x+.21*f,i=j*6
    rain[i]=a;rain[i+1]=f-.09;rain[i+2]=z
    rain[i+3]=a+.049;rain[i+4]=f+.16;rain[i+5]=z
   }
   if(j<350){dots[j*3]=x+.41*sin(t*.8+j);dots[j*3+1]=.12+y*.61+.28*sin(t*.71+j*.33);dots[j*3+2]=z+.35*cos(t*.86+j)}
  }
  g.attributes.position.needsUpdate=p.attributes.position.needsUpdate=true
  moths.material.uniforms.level.value=(.23+night*.8)*(1-r)
 }
}
const palettes=[
 ['#f3c185','#a3d4da','#ffdf8e'],
 ['#ffe5a3','#c0ebe9','#ffe291'],
 ['#ffdc99','#b8dcea','#ffc36d']
]
export function habitat(canvas){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const film=lens(renderer),scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.12,170)
 scene.fog=new T.Fog('#f9d7a6',14.5,54)
 const clock={value:0},u=sky(scene,clock),weather=elements(scene)
 const skyFill=new T.HemisphereLight('#cffaff','#ddbc87',1.7)
 const light=new T.DirectionalLight(0xffecbe,2.56),rim=new T.DirectionalLight(0xffd477,3.6)
 light.position.set(4,6.1,4.69);rim.position.set(6.7,7.6,-5.1)
 rim.castShadow=true;rim.shadow.mapSize.set(1536,1536)
 Object.assign(rim.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.2,far:34})
 rim.shadow.camera.updateProjectionMatrix();rim.shadow.bias=-.00047;rim.shadow.normalBias=.018
 scene.add(skyFill,light,rim)
 const matte=new T.MeshBasicMaterial({transparent:true,map:shadow(),opacity:.85,depthWrite:false})
 const shade=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),matte)
 shade.position.y=.012;scene.add(shade)
 const museum=new T.Scene(),labCam=new T.PerspectiveCamera(34,1,.04,120),controls=new OrbitControls(labCam,canvas)
 controls.enableDamping=true;controls.enablePan=true;controls.zoomToCursor=true;controls.enabled=false;controls.autoRotateSpeed=.98;controls.maxPolarAngle=PI*.546
 const lamp=new T.DirectionalLight('#fff0cc',2.68),halo=new T.DirectionalLight('#fbd58e',4.31),bounce=new T.DirectionalLight('#a9ffe5',1.53)
 lamp.position.set(4,6,5);halo.position.set(-3,4,-5);bounce.position.set(-3,1,4)
 museum.add(lamp,halo,bounce,new T.HemisphereLight('#f6feff','#b8d3d7',1.57))
 museum.background=C('#112d2a');museum.fog=new T.FogExp2(0x102b28,.033)
 const floor=new T.GridHelper(140,140,0x669082,0x467970)
 floor.material.transparent=true;floor.material.opacity=.34;museum.add(floor)
 const stand=mesh(museum,new T.CylinderGeometry(5.19,5.3,.19,110),'#25443e',0,-.103,0)
 const ring=mesh(museum,new T.TorusGeometry(5.04,.015,7,120),'#f9bd60',0,.003,0);ring.rotation.x=PI/2
 const shadow2=shade.clone();museum.add(shadow2)
 const pads=Array.from({length:4},()=>shade.clone())
 function contact(){
  pads.forEach((pad,i)=>{
   pad.visible=!!animal.pads[i]
   if(!pad.visible)return
   animal.pads[i].getWorldPosition(pad.position)
   const depth=clamp(1-pad.position.y*2.6,.23,1)
   pad.position.x+=.125*worldScale;pad.position.y=lab?.008:.019
   pad.scale.setScalar(worldScale*depth*.9)
  })
 }
 let arena,animal,d,companion,pal,era=-1,t=.83,phase=.089,walk=0,action=-5,sunset=0,wet=0,zoom=1,zGoal=1,paused=reduce,lab=false,speed=1,worldScale=1,screenH=9,screenW=14,ratio=1
 let observer,focusTarget=null
 controls.addEventListener('start',()=>{focusTarget=null})
 function detail(label){
  if(!lab)return
  controls.autoRotate=false
  
  focusTarget={label,start:controls.target.clone(),from:labCam.position.clone(),elapsed:0}
 }

 const animals=new Map()
 const get=id=>{if(!animals.has(id))animals.set(id,dinosaur(selected(id)));return animals.get(id)}
 const bounds=new Map()
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  ratio=w/h
  renderer.setPixelRatio(min(devicePixelRatio,w<780?1.55:1.4))
  renderer.setSize(w,h,false)
  camera.aspect=labCam.aspect=u.aspect.value=ratio
  const small=w<760
  screenH=9.28;screenW=ratio*screenH
  camera.position.set(0,3.56,screenH/(2*Math.tan(35*PI/360)))
  camera.lookAt(0,1.83,0)
  camera.updateProjectionMatrix();labCam.updateProjectionMatrix()
  if(animal)scale(small)
 }
 function scale(small=canvas.clientWidth<760){
  focusTarget=null
  let box=bounds.get(d.id)
  if(!box){
   animal.anchor.scale.setScalar(1);animal.anchor.position.set(0,0,0);animal.anchor.rotation.y=0
   animal.pose(1.4,.145,.25)
   box=new T.Box3().setFromObject(animal.anchor).getSize(new T.Vector3());bounds.set(d.id,box)
  }
  if(lab){
   worldScale=min(9.6/box.x,5.9/box.y)
   animal.anchor.scale.setScalar(worldScale)
   animal.anchor.position.set(0,0,0);animal.anchor.rotation.y=0
   const h=box.y*worldScale
   const distance=max(9.65/(.53*ratio),h/.485,11.2)
   controls.target.set(0,h*.471,0);controls.cursor.copy(controls.target);controls.maxTargetRadius=4.3;labCam.position.set(distance*.214,h*.51+distance*.093,distance)
   controls.minDistance=2.4;controls.maxDistance=distance*1.75;controls.update()
   shadow2.scale.set(7,2.47,1)
  }else{
   worldScale=min(screenW*(small?.808:.624)/box.x,screenH*(small?.414:.46)/box.y)
   animal.anchor.scale.setScalar(worldScale);animal.anchor.rotation.y=-.161
   shade.scale.set(worldScale*box.x*.69,worldScale*2.22,1)
   if(companion){
    const size=min(screenW*.29,6.32)
    companion.anchor.scale.setScalar(size/companion.length)
   }
  }
 }
 function choose(next){
  d=next
  ;(lab?museum:scene).add(...pads)
  animal?.anchor.removeFromParent();companion?.anchor.removeFromParent()
  companion=null
  if(era!==d.era){era=d.era;arena?.dispose();arena=biotope(scene,era,clock);pal=palettes[era].map(C);u.dry.value=era===0?1:0}
  animal=get(d.id)
  ;(lab?museum:scene).add(animal.anchor)
  const neighbors={stegosaurus:'brachiosaurus',allosaurus:'diplodocus',diplodocus:'stegosaurus',brachiosaurus:'diplodocus',tyrannosaurus:'triceratops',triceratops:'ankylosaurus',ankylosaurus:'triceratops'}
  if(neighbors[d.id]){
   companion=get(neighbors[d.id])
   scene.add(companion.anchor);companion.anchor.rotation.y=PI+.13
  }
  walk=0;phase=.083;action=-5
  scale()
 }
 function inspect(on){
  lab=on
  ;(lab?museum:scene).add(...pads)
  controls.enabled=on
  controls.autoRotate=false
  ;(lab?museum:scene).add(animal.anchor)
  resize()
 }
 function animate(dt,env){
  const delta=paused?0:min(dt,.075)*speed
  t+=delta
  clock.value=t
  const leap=1-Math.exp(-dt*(reduce?20:2.25))
  sunset=mix(sunset,env.night?1:0,leap);wet=mix(wet,env.rain?1:0,leap)
  const call=Math.max(0,1-abs((t-action)-.918)/.919)
  const move=(paused?.0:1)*(1-pow(call,.7))
  if(!paused){
   const last=phase
   phase=(phase+delta*(d.length>13?.48:d.length>6?.602:.808)*move)%1
   walk+=((phase-last+1)%1)*animal.step*worldScale
  }
  animal.pose(t,phase,1-call,Math.sin(call*PI/2))
  if(lab){
   if(focusTarget){
    const f=focusTarget
    f.elapsed+=dt
    const target=animal.point(f.label),pos=target.clone().add(new T.Vector3(1.52,.762,max(5.1,4.6/ratio)))
    const a=reduce?1:T.MathUtils.smootherstep(f.elapsed,0,.82)
    controls.target.lerpVectors(f.start,target,a)
    labCam.position.lerpVectors(f.from,pos,a)
    if(a===1)focusTarget=null
   }
   contact();controls.update(dt)
   renderer.render(museum,labCam)
   return
  }
  const z=zGoal+call*.08
  zoom=mix(zoom,z,leap)
  camera.zoom=zoom;camera.updateProjectionMatrix()
  const shift=sin(walk*.276)*min(.727,screenW*.044)
  const x=shift+screenW*.003
  animal.anchor.position.set(x,0,0)
  shade.position.x=x+.37*worldScale
  arena.ground.position.x=shift-(walk%50)
  if(arena.ground.position.x< -25)arena.ground.position.x+=50
  if(companion){
   companion.anchor.position.set(screenW*.5-((walk*.37)% (screenW*1.94)),-.045,-8.75)
   if(companion.anchor.position.x< -screenW*.982)companion.anchor.position.x+=screenW*1.94
   companion.pose(t+.56,(t*.325)%1,1)
  }
  u.night.value=sunset;u.storm.value=wet
  const heat=clamp((env.temp-10)/27,0,1)
  scene.fog.color.copy(pal[1]).lerp(pal[0],heat*.36).lerp(C('#153d59'),sunset).lerp(C('#638186'),wet*(1-sunset*.78))
  scene.fog.near=14.7-wet*2-Math.max(0,.48-heat)*9;scene.fog.far=58-wet*20+heat*4
  skyFill.color.copy(C('#dcfaff')).lerp(C('#97d7ff'),sunset)
  skyFill.groundColor.copy(C('#efcea1')).lerp(C('#42617c'),sunset)
  skyFill.intensity=1.07-.24*sunset-.21*wet
  light.color.copy(C('#fffafa')).lerp(pal[0],heat*.52).lerp(C('#84bcff'),sunset)
  light.intensity=(2.76-1.36*sunset)*(1-wet*.574)
  rim.color.copy(pal[2]).lerp(C('#b2e6ff'),sunset)
  rim.intensity=(5.5-2.55*sunset)*(1-wet*.774)
  contact();weather(t,wet,sunset)
  film(scene,camera,sunset,wet)
 }
 function screen(point){
  const v=point.project(lab?labCam:camera)
  return [(v.x+1)*.5*canvas.clientWidth,(1-v.y)*.5*canvas.clientHeight]
 }
 function hit(x,y){
  const b=canvas.getBoundingClientRect(),caster=new T.Raycaster()
  caster.setFromCamera({x:(x-b.left)/b.width*2-1,y:1-(y-b.top)/b.height*2},camera)
  for(const a of [animal,companion])if(a&&caster.intersectObject(a.anchor,true).length)return a===animal?d.id:[...animals.entries()].find(([,v])=>v===a)[0]
 }
 resize();observer=new ResizeObserver(resize);observer.observe(canvas)
 return {detail,choose,animate,inspect,hit,focus:x=>screen(animal.point(x)),get paused(){return paused},pause:v=>paused=v,
 gesture(){action=t;paused=false},get lab(){return lab},turn(){return controls.autoRotate=!controls.autoRotate},
 zoom(v){focusTarget=null;if(lab){const offset=labCam.position.clone().sub(controls.target).multiplyScalar(1/v);labCam.position.copy(controls.target).add(offset);controls.update()}else zGoal=clamp(zGoal*v,.81,1.5)},
 reset:()=>{zGoal=1;controls.autoRotate=false;scale()},rate:v=>speed=v,
 get motion(){return [phase,t]},get camera(){return labCam.position.toArray()}}
}
