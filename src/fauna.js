import {skin} from './piel.js'
import * as T from 'three'
const TAU=Math.PI*2,{sin,cos,abs,pow,max,min,sqrt}=Math
const color=x=>new T.Color(x),V=(...a)=>new T.Vector3(...a)
export function random(seed){let n=seed;return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
export function child(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
const sphere=new T.SphereGeometry(1,22,14)
const solids=new Map(),textures=new Map()
const hide=(geo,c)=>{
 if(!geo.attributes.hide)geo.setAttribute('hide',geo.attributes.position.clone())
 if(!textures.has(c))textures.set(c,skin(new T.MeshStandardMaterial({color:c,roughness:.73})))
 return textures.get(c)
}
function paint(c){
 if(!solids.has(c))solids.set(c,new T.MeshStandardMaterial({color:c,roughness:.79}))
 return solids.get(c)
}
export function mesh(parent,geo,m,x=0,y=0,z=0){
 const a=new T.Mesh(geo,m.isMaterial?m:paint(m));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;parent.add(a);return a
}
function oval(p,c,x,y,z,a,b,d,r=0){
 const o=mesh(p,sphere,a>.068&&b>.057&&d>.066&&a<.7?hide(sphere,c):c,x,y,z);o.scale.set(a,b,d);o.rotation.z=r;return o
}
const coneGeo=new T.ConeGeometry(1,1,26)
function cone(g,c,a,b,r){
 let A=V(...a),B=V(...b),o=mesh(g,coneGeo,r>.071?hide(coneGeo,c):c,...A.clone().lerp(B,.5).toArray())
 o.scale.set(r,A.distanceTo(B),r);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return o
}
const material=skin(new T.MeshStandardMaterial({vertexColors:true,roughness:.645,side:T.DoubleSide}))
function sample(P,t,j){
 const n=P.length-1,u=min(n-.00001,t*n),i=Math.floor(u),f=u-i
 const a=P[max(i-1,0)][j],b=P[i][j],c=P[i+1][j],d=P[min(i+2,n)][j]
 return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
}
// Anillos elípticos interpolados a lo largo de columna, hocico o extremidad.
function surface(p,P,tint,vertical=false,sub=5,S=24){
 const L=(P.length-1)*sub,N=(L+1)*S,geo=new T.BufferGeometry()
 const buf=new Float32Array(N*3),col=new Float32Array(N*3),idx=[]
 const a=new T.BufferAttribute(buf,3)
 geo.setAttribute('position',a)
 for(let i=0;i<L;i++)for(let j=0;j<S;j++){
  const k=i*S+j,m=i*S+(j+1)%S;idx.push(k,m,k+S,m,m+S,k+S)
 }
 geo.setIndex(idx)
 function update(Q,initial=false){
  for(let i=0;i<=L;i++){
   const t=i/L,x=sample(Q,t,0),y=sample(Q,t,1),r=max(.001,sample(Q,t,2)),w=max(.001,sample(Q,t,3)),z=Q[0].length>4?sample(Q,t,4):0
   for(let j=0;j<S;j++){
    const h=j*TAU/S,c=cos(h),q=sin(h),k=i*S+j
    a.setXYZ(k,x+(vertical?r*c:0),y+(vertical?0:r*c),z+w*q)
    if(initial)tint(t,c,q,h,x,y).toArray(col,k*3)
   }
  }
  a.needsUpdate=true;geo.computeVertexNormals()
 }
 update(P,true)
 geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setAttribute('hide',new T.BufferAttribute(buf.slice(),3))
 const object=mesh(p,geo,material);object.frustumCulled=false
 return {object,update,geo,buf}
}
const necks={
 stegosaurus:[[.7,1.53,.78,.63],[1.25,1.39,.57,.47],[1.73,1.23,.38,.34],[2.15,1.12,.27,.26],[2.45,1.13,.22,.21]],
 brachiosaurus:[[.72,2.18,1,.8],[1.42,2.56,.92,.76],[1.86,2.93,.72,.56],[2.25,3.68,.53,.45],[2.66,4.65,.43,.36],[3.1,5.57,.32,.28],[3.48,6.05,.24,.22],[3.78,6.13,.21,.19]],
 diplodocus:[[.83,1.78,.86,.7],[1.55,1.83,.65,.51],[2.25,1.9,.49,.39],[3.25,2.19,.37,.32],[4.36,2.6,.29,.24],[5.51,2.95,.23,.19],[6.5,3.05,.18,.15]],
 cetiosaurus:[[.87,1.87,.88,.72],[1.45,1.91,.73,.59],[2.11,2.11,.51,.46],[3.23,2.62,.40,.32],[4.3,3.3,.31,.24],[4.92,3.43,.24,.22]],
 plateosaurus:[[.77,1.85,.62,.5],[1.34,2.06,.43,.36],[1.86,2.45,.31,.28],[2.45,3.15,.23,.21],[2.92,3.44,.19,.16],[3.15,3.46,.18,.17]],
 triceratops:[[.76,1.52,.83,.73],[1.29,1.56,.72,.66],[1.6,1.63,.58,.6],[1.76,1.65,.48,.44]],
 ankylosaurus:[[.72,1.17,.68,.91],[1.29,1.21,.55,.63],[1.67,1.24,.4,.46],[1.92,1.19,.3,.34]],
 parasaurolophus:[[.7,1.81,.81,.6],[1.3,1.95,.61,.49],[1.78,2.38,.44,.38],[2.12,2.84,.31,.28],[2.36,2.97,.29,.29]],
 iguanodon:[[.7,1.79,.82,.69],[1.26,1.8,.65,.52],[1.88,2.05,.5,.39],[2.37,2.33,.35,.31],[2.65,2.39,.3,.28]]
}
const bodies={
 stegosaurus:[1.95,.99,.82,4.75,.94],triceratops:[1.62,.91,.79,3.61,.72],ankylosaurus:[1.31,.72,1.03,4.32,.85],
 diplodocus:[2.1,1.12,.89,9.1,1.32],cetiosaurus:[2.03,1.03,.85,6,1.08],brachiosaurus:[2.08,1.1,.93,5.07,.89],plateosaurus:[1.94,.74,.57,5.38,1.51],
 iguanodon:[2,.98,.77,5.28,1.45],parasaurolophus:[1.96,.94,.72,5.18,1.56],
 tyrannosaurus:[2.19,.99,.72,5.64,1.67],allosaurus:[2.06,.8,.57,5.52,1.57],dilophosaurus:[2.14,.69,.5,5.68,1.74],
 herrerasaurus:[1.94,.73,.53,5.3,1.23],coelophysis:[2.03,.56,.43,5.55,1.42],spinosaurus:[1.72,.87,.61,5.88,1.02]
}
function makeHead(parent,d,coat,shade,base,accent){
 const id=d.id,tri=id==='triceratops',had=['iguanodon','parasaurolophus'].includes(id),rex=id==='tyrannosaurus',fish=id==='spinosaurus',ank=id==='ankylosaurus',pred=d.meat
 const [l,h,w]=({tyrannosaurus:[1.75,1.22,.55],triceratops:[1.75,1.14,.63],stegosaurus:[.77,.52,.26],ankylosaurus:[.97,.71,.48],plateosaurus:[.67,.46,.21],brachiosaurus:[.76,.56,.28],cetiosaurus:[.74,.52,.24],diplodocus:[.6,.38,.19],iguanodon:[1.14,.75,.34],parasaurolophus:[1.11,.7,.32],spinosaurus:[2.24,.71,.31],coelophysis:[1.08,.5,.24],dilophosaurus:[1.32,.74,.32],herrerasaurus:[1.2,.71,.34],allosaurus:[1.53,.85,.42]})[id]
 const g=child(parent);g.scale.set(l,h,w)
 const dark=shade.getHex(),bronze=accent.clone().lerp(shade,.35).getHex(),horn='#ecd29e',lip='#432d26'
 const P=[[-.25,.08,.006,.01],[-.15,.05,.34,.7],[.03,.04,.48,1],[.25,.045,.47,.98],[.43,.035,.39,.86],[.62,-.018,.32,.71],[.85,-.046,.29,.64],[.964,-.078,.238,.47],[1,-.105,.14,.015]]
 if(rex||id==='allosaurus'||id==='herrerasaurus'){
  P.splice(1,8,[-.149,.03,.32,.68],[.01,.061,.438,.935],[.169,.078,.49,.926],[.265,.062,.486,.87],[.348,.051,.408,.82],[.51,.02,.367,.714],[.658,.026,.358,.649],[.772,.008,.34,.639],[.869,-.012,.331,.603],[.954,-.061,.275,.484],[.993,-.123,.204,.279],[1.012,-.16,.158,.01])
 }
 if(fish||id==='coelophysis'||had){
  P.splice(4,4,[.4,.043,.34,.75],[.52,-.048,.206,.51],[.7,-.136,.15,.4],[.87,-.116,.18,.61],[.98,-.133,.17,.51])
 }
 if(tri||ank)P.splice(4,4,[.44,-.014,.384,.79],[.63,-.123,.297,.65],[.83,-.17,.256,.57],[.96,-.245,.172,.43],[1,-.313,.095,.03])
 const skull=surface(g,P,(t,c,s,h,x)=>coat(t,c,s,h,x+1).lerp(shade,.09+(c<-.66?.37:0)),false,9,52)
 const cheek=skull.buf
 for(let i=0;i<cheek.length;i+=3){
  const x=cheek[i],y=cheek[i+1],z=cheek[i+2]
  const pit=(a,b,rx,ry)=>Math.exp(-(((x-a)/rx)**2+((y-b)/ry)**2))
  const shape=1-.135*pit(.244,.122,.081,.139)+.096*pit(.185,.263,.116,.085)+.10*pit(.219,-.119,.158,.105)-.136*pit(.55,.04,.14,.125)+.066*pit(.362,.157,.057,.28)+.058*pit(.835,.041,.116,.111)
  cheek[i+2]*=shape
  cheek[i+1]+=.014*sin(x*31+z*3)*pit(.53,.118,.62,.29)
  const ao=1-.57*pit(.244,.123,.088,.117)-.32*pit(.52,.054,.144,.114)-.27*pit(.86,.039,.079,.064)
  for(let k=0;k<3;k++)skull.geo.attributes.color.array[i+k]*=ao
 }
 skull.geo.computeVertexNormals()
 if(pred){
  for(const s of [-1,1]){
   const brow=surface(g,[[.044,.187,.014,.019],[.10,.217,.048,.074],[.173,.226,.056,.107],[.233,.199,.044,.093],[.29,.218,.058,.087],[.353,.193,.039,.078],[.39,.157,.014,.022]],(t,c)=>base.clone().lerp(shade,.47-.25*c).multiplyScalar(.89+.12*sin(t*19+c*7)))
   brow.object.position.z=s*(rex||id==='allosaurus'||id==='herrerasaurus'?.787:.839)
   brow.object.rotation.y=s*.124
  }
 }
 const jaw=child(g,.03,-.23,0)
 const lower=tri?-.16:0,high=fish||had?.047:0
 surface(jaw,[[-.16,-.02,.02,.04],[.02,-.06,.24,.845],[.164,-.125,.208,.811],[.25,-.151,.18,.756],[.47,-.195+lower*.56+high,.123,.61],[.74,-.205+lower+high,.129,.509],[.87,-.188+lower+high,.114,.438],[.93,-.177+lower+high,.01,.03]],(t,c)=>base.clone().lerp(color('#d1ab78'),.26).lerp(shade,.2*(c+1)))
 oval(jaw,lip,.45,-.095+lower*.6+high,0,.474,.041,fish?.36:.578,lower)
 if(pred)oval(g,'#231914',.44,-.324+high,0,.478,.061,fish?.29:.452,-.009)
 if(pred){
  const lipEdge=surface(g,[[.045,-.105,.03,.62],[.149,-.174,.161,.881],[.325,-.204,.133,.78],[.577,-.23,.119,fish?.412:.641],[.756,-.224,.112,fish?.424:.591],[.919,-.224,.116,.45],[.993,-.201,.071,.121]],(t,c)=>shade.clone().lerp(base,.56+.22*c))
  if(fish||id==='coelophysis'){lipEdge.object.scale.z=.777;lipEdge.object.position.y=.038}
  for(const sign of [-1,1])for(let k=0;k<(fish?16:12);k++){
   const a=k/(fish?16:12),x=.247+a*.737,z=sign*(.537-.215*a-(fish?.07:0)),y=-.286+high+.011*sin(a*8)
   const htooth=.14+.023*sin(k*1.76)+.014*cos(k)+.018*a
   const width=fish?.016:.024+.003*sin(k)
   const tip=child(g,x,y,z)
   surface(tip,[[0,.021,width*.77,width*.62],[0,-.033,width,width*.93],[-.001,-htooth*.67,width*.766,width*.59],[-.01,-htooth*.89,width*.396,width*.31],[-.019,-htooth,.001,.001]],(t,c)=>color('#a88959').lerp(color('#ffe8bb'),t).multiplyScalar(.76+.13*c),true,2,10)
   if(k%2===0)cone(jaw,horn,[x-.026,-.135+high,z*.88],[x-.04,-.046+high,z*.88],.021)
  }
 }else{
  oval(g,'#513c30',.916,tri?-.287:had?-.149:-.138,0,.105,tri?.17:.135,had?.6:.46,tri?-.85:0)
 }
 const eyes=[]
 for(const s of [-1,1]){
  const eye=child(g,tri?.276:.231,.117,s*(rex||id==='allosaurus'||id==='herrerasaurus'?.757:.85))
  const r=(rex?.051:.079)*h;eye.scale.set(r/l,r/h,r/w)
  oval(eye,dark,0,0,0,1.38,1.21,.52)
  const lid=child(eye);eyes.push(lid)
  oval(lid,'#c58939',0,0,.26*s,1,.88,.6)
  oval(lid,'#100f0c',.13,0,.635*s,.63,.69,.31)
  oval(lid,'#fffdec',.38,.32,.92*s,.14,.12,.08)
  oval(eye,shade.clone().lerp(base,.32).getHex(),-.19,1.18,-.61*s,1.76,.482,.989,-.184)
  const nostril=tri?-.179:fish?-.05:.028
  oval(g,shade.clone().lerp(base,.21).getHex(),.857,nostril,s*(fish?.56:.565),.049,.048,.084,.27)
  oval(g,'#211b14',.864,nostril+.005,s*(fish?.604:.62),.032,.031,.041,.26)
  if(id==='allosaurus')cone(g,bronze,[.22,.31,s*.69],[.28,.672,s*.79],.159)
  if(id==='dilophosaurus')oval(g,d.accent,.32,.475,s*.46,.36,.31,.099,-.26)
  if(tri){
   cone(g,horn,[.268,.32,.632*s],[1.02,.98,1.12*s],.166)
   oval(g,bronze,.24,.32,.68*s,.154,.16,.28)
  }
  if(ank)for(let j=0;j<2;j++)cone(g,horn,[.005,.21-j*.35,s*.71],[-.24,.42-j*.67,s*1.41],.19)
 }
 if(tri){
  const fr=child(g,-.078,.41);fr.rotation.z=.54
  oval(fr,bronze,0,0,0,.162,.853,1.57)
  oval(fr,d.accent,.047,.063,0,.129,.735,1.402)
  for(const s of [-1,1]){
   oval(fr,dark,.119,.292,.65*s,.052,.26,.43)
   oval(fr,'#ebb660',.167,.292,.65*s,.026,.147,.24)
  }
  for(let i=0;i<=16;i++){
   const t=(i-8)*.209
   cone(fr,horn,[0,.78*cos(t),1.51*sin(t)],[.03,.972*cos(t),1.83*sin(t)],.087)
  }
  cone(g,horn,[.775,.053,0],[.992,.49,0],.13)
 }
 if(id==='parasaurolophus'){
  surface(g,[[-1.18,1.19,.02,.02],[-1.1,1.23,.134,.22],[-.8,1.18,.158,.27],[-.48,1.04,.181,.3],[-.19,.85,.183,.32],[.09,.55,.182,.4],[.26,.32,.13,.48]],(t,c)=>accent.clone().lerp(shade,.33*(1-c)))
 }
 return {g,jaw,eyes,l,h,tri}
}
function plate(g,x,y,z,w,h,side,accent,shade){
 const base=child(g,x,y,z)
 base.rotation.x=side*.135;base.rotation.z=-x*.14
 const P=[[0,0,.36,.08],[.02,.26,.83,.195],[.01,.66,1,.168],[-.15,.86,.64,.086],[-.28,.965,.263,.049],[-.41,1,.002,.001]]
 const shape=surface(base,P,(t,c,q)=>shade.clone().lerp(accent,min(1,t*1.56)).lerp(color('#ffcf70'),pow(t,5)*.46).multiplyScalar(.62+.182*sin(c*14+3*t)),true,5)
 // Las secciones crecen hacia arriba, de modo que se invierte la cara exterior.
 const idx=shape.geo.index.array
 for(let i=0;i<shape.buf.length;i+=3){
  const [u,v,w]=[shape.buf[i],shape.buf[i+1],shape.buf[i+2]]
  shape.buf[i]+=.042*sin(17*v+x*36)+.02*sin(31*v+x)
  shape.buf[i+1]+=.021*sin(14*u+2*x)
  shape.buf[i+2]*=1.3+.32*sin(u*24+2*v)+.14*cos(45*u+v*5)
  shape.geo.attributes.hide.setXYZ(i/3,x+u*.53,v,w*.4)
 }
 for(let i=0;i<idx.length;i+=3){let a=idx[i];idx[i]=idx[i+1];idx[i+1]=a}
 shape.geo.computeVertexNormals()
 base.scale.set(w,h,w*.89)
 return base
}
export function dinosaur(d){
 const root=new T.Group(),torso=child(root),id=d.id
 const [H,R,W,L,Tail]=bodies[id],quad=d.legs===4,steg=id==='stegosaurus',ank=id==='ankylosaurus',tri=id==='triceratops',saur=['brachiosaurus','cetiosaurus','diplodocus'].includes(id)
 const base=color(d.skin),accent=color(d.accent),shade=base.clone().multiplyScalar(.27),belly=color('#e6c494'),rng=random(37+d.index)
 const coat=(t,c,s,h,x,y)=>{
  let value=base.clone()
  const stripe=sin(x*7.1+sin(x*3.6+c*3.8)+c*4+sin(h*7)*.25)
  const depth=sin(x*1.78+2)*.23+.43+stripe*.29
  const a=T.MathUtils.smoothstep(c+depth,-.41,.55)
  const bands=T.MathUtils.smoothstep(stripe,.15,.75)*a
  return value.lerp(shade,bands*.87+.04).lerp(accent,.095*(1+sin(h*3+x*4))*a).lerp(belly,.72*T.MathUtils.smoothstep(-c+.11*stripe,.36,1)).multiplyScalar(.92+rng()*.155)
 }
 const spine=[[-L,Tail,.01,.01],[-L*.91,Tail-.03,.078,.063],[-L*.7,Tail+.015,.175,.138],[-L*.51,Tail+(H-Tail)*.331,.29,.221],[-L*.36,Tail+(H-Tail)*.672,.508*R,.49*W],[-1.18,H*.964,.825*R,.779*W],[-.65,H,R,W],[-.026,H*.97,1.025*R,1.05*W]]
 if(id==='spinosaurus'){for(let k=1;k<=4;k++)spine[k][2]*=1.95}
 const thick=id==='tyrannosaurus',slim=id==='coelophysis',fish=id==='spinosaurus'
 const front=necks[id]||[[.68,H-.04,R*.91,W*.92],[1.14,H+.16,R*.72,W*.79],[1.52,H+.48,R*.62,W*.688],[1.77,H+.755,R*.57,W*.68],[2.09,H+.84,R*.55,W*.661]]
 if(thick){front.at(-1)[1]-=.12;front.at(-1)[2]+=.028}
 const last=front.at(-1),neckX=last[0],neckY=last[1]
 spine.push(...front)
 const body=surface(torso,spine,coat,false,12,68)
 const ca=body.geo.attributes.color.array
 for(let i=0;i<body.buf.length;i+=3){
  const x=body.buf[i],y=body.buf[i+1],z=body.buf[i+2]
  const k=(a,b,u,v)=>Math.exp(-(((x-a)/u)**2+((y-b)/v)**2))
  const rear=k(-.64,H-.30,.595,.74),fore=k(quad?1.07:1.14,H-.37,quad?.41:.236,.56)
  const ribs=k(.16,H,.71,.431)*sin(x*21-y*4.6)
  const fold=sin(x*34+sin(y*6.2+z)*1.49)*k(1.6,H,.64,.69)
  const muscle=.148*rear+.113*fore+.009*ribs+.008*fold+.009*sin(x*8+y*11+z*5)
  body.buf[i+2]*=1+muscle
  body.buf[i+1]+=.007*sin(x*17+y*12+z*7)
  for(let m=0;m<3;m++)ca[i+m]*=1-.35*rear-.29*fore+.049*ribs+.057*fold
 }
 body.geo.computeVertexNormals()
 const bind=body.buf.slice(),tailObjects=[]
 function lineAt(x){
  let l=0,h=1
  for(let i=0;i<15;i++){let t=(l+h)/2;if(sample(spine,t,0)>x)h=t;else l=t}
  return [1,2,3].map(j=>sample(spine,l,j))
 }
 const cape=child(torso,neckX,neckY,0),head=makeHead(cape,d,coat,shade,base,accent)
 const length=neckX+head.l+L
 const spineColor=base.clone().lerp(shade,.6).getHex()
 function tailItem(o){tailObjects.push([o,o.position.clone()])}
 if(steg){
  for(let i=0;i<17;i++){
   const x=-3.55+i*.35,a=Math.exp(-(((x+.61)/1.66)**2)),[y,h]=lineAt(x),s=i%2?1:-1
   tailItem(plate(torso,x,y+h-.098,.099*s,.114+.268*a,.255+1.035*a,s,accent,shade))
  }
  for(const s of [-1,1])for(let k=0;k<2;k++){
   let x=-4.18+k*.48,[y,r,w]=lineAt(x)
   tailItem(cone(torso,'#f0cca0',[x,y+r*.25,s*w*.55],[x-.475,y+.43+k*.18,s*(.85+k*.23)],.122))
  }
 }else if(ank){
  for(let i=0;i<13;i++){
   const x=-3.44+i*.422,[y,r,w]=lineAt(x),f=min(1,w*1.8)
   for(let j=-3;j<=3;j++){
    const width=(.21-.019*abs(j))*f
    const yy=y+cos(j*.389)*r-.02,z=w*sin(j*.39)
    tailItem(oval(torso,abs(j)%2?d.accent:'#b58f5b',x+.06*(j%2),yy,z,width*1.23,width*.75,width))
    if(abs(j)>=2)tailItem(cone(torso,d.accent,[x,yy,z],[x-.243,yy+.25*f,z+.18*j*f],width*.84))
   }
  }
  for(const s of [-1,1])tailItem(oval(torso,'#9c7b4d',-4.13,.85,s*.16,.395,.245,.274))
 }else if(fish){
  const parts=[]
  for(let i=0;i<=21;i++){
   const t=i/21,x=-2.35+t*3.77,[y,r]=lineAt(x),h=(sin(t*Math.PI)**.7)*1.57*(.89+.129*sin(t*10))
   parts.push([x,y+r*.848+h*.5,.075+h*.59,.05+.05*sin(t*Math.PI)])
  }
  surface(torso,parts,(t,c)=>base.clone().lerp(accent,T.MathUtils.smoothstep(c,-1,.7)).multiplyScalar(.8+.21*cos(t*TAU*21)),false,4,20)
 }else if(!tri&&!slim){
  for(let i=0;i<33;i++){
   const x=-L*.67+(neckX+L*.67-.28)*i/33,[y,h]=lineAt(x),q=min(1,h*2)*(.062+.053*rng())
   tailItem(cone(torso,spineColor,[x,y+h-.031,0],[x-.045,y+h+q,0],q*.61))
  }
 }
 const legs=[],pads=[]
 const clawColor=d.meat?'#292526':'#a38b67'
 for(let end=0;end<2;end++)for(const s of [-1,1]){
  const arm=!!end&&!quad,back=!end
  const ax=arm?1.155:back?-.688:saur?1.28:1.04
  const [cy,r,w]=lineAt(ax)
  const ay=arm?cy-.39*r:back?H*.98:cy+.02
  const sz=(back?1:arm?.41:saur?.88:.703)*(ank?.854:slim?.774:1)
  const az=s*w*(arm?1.055:back?.708:.706)
  const finger=arm?(thick?1.04:slim?.85:id==='plateosaurus'?1.42:1.16):1
  const muscular=(back&&!quad?1.28:1.135)*(saur?.83:1)
  const fat=sz*muscular
  const kneeHeight=ay*.56
  const P=[[ax,ay+.355*fat,.005,.003,az],[ax,ay+.18*fat,.391*fat,.242*fat,az],[ax,ay-.12*fat,.513*fat,.421*fat,az],[ax,kneeHeight+.19,.415*fat,.337*fat,az],[ax,kneeHeight,.29*fat,.242*fat,az],[ax,kneeHeight-.15,.241*fat,.216*fat,az],[ax,ay*.24,.161*sz,.147*sz,az],[ax,.175*sz,.146*sz,.154*sz,az],[ax,.08*sz,.01,.01,az]]
  const limb=surface(root,P,(t,c,q)=>base.clone().lerp(shade,.158+.44*pow(t,1.42)+.23*cos(t*22+q*2.75+sin(7*c))+.12*sin(9*q+4*t)).lerp(belly,.065*(1-c)).multiplyScalar((.75+rng()*.34)*(1-.53*(s<0?1:0)*Math.sin(t*2.7))),true,5,28)
  const foot=child(root),fScale=arm?finger*.458:sz
  foot.scale.setScalar(fScale)
  if(!arm)pads.push(foot)
  if(!arm)oval(foot,shade.clone().lerp(base,.61).getHex(),.002,.171,0,.188,.153,.19)
  if(arm)oval(foot,base.clone().lerp(shade,.37).getHex(),.059,.095,0,.236,.111,.153)
  else oval(foot,base.clone().lerp(shade,.374).getHex(),.037,.144,0,.241,.171,.201)
  const n=arm&&thick?2:quad&&!saur?4:3
  for(let j=0;j<n;j++){
   const m=j-(n-1)/2,toe=child(foot,.135,.013,m*.101);toe.rotation.y=-m*.259
   if(arm){
    toe.rotation.y=-m*.34
    const u=j===0?.404:.331
    surface(toe,[[-.073,.066,.01,.01],[.018,.049,.09,.064],[.093,.05,.076,.061],[.19,.064,.051,.039],[u*.76,.051,.053,.041],[u,.038,.021,.024]],(t,c)=>base.clone().lerp(shade,.42*t+.18*(1-c)),false,3,14)
    surface(toe,[[u-.071,.05,.029,.029],[u-.019,.046,.05,.036],[u+.031,.012,.033,.022],[u+.067,-.057,.017,.012],[u+.074,-.111,.002,.001]],(t,c)=>color('#352918').lerp(color('#ac8a58'),.36*t),false,2,10)
    continue
   }
   const extra=quad?-.081:0
   oval(toe,d.skin,.102,.077,0,.198+extra*.6,.085,.083)
   if(!saur||!end)cone(toe,clawColor,[.229+extra,.078,0],[.37+extra,.003,0],.069)
  }
  if(id==='iguanodon'&&end)cone(foot,'#e1bd85',[.14,.18,s*.121],[.44,.62,s*.217],.109)
  if(arm){foot.rotation.order='ZXY';foot.rotation.z=-1.175;foot.rotation.x=s*.38}
  const pose=(p,bob,roll,moving,growl)=>{
   const phase=(p+(s>0?0:.5)+(end?.728:0))%1
   const rise=phase<.59?0:sin((phase-.59)/.41*Math.PI)
   const stride=(quad?.56:.765)*(ank?.65:1)
   const delta=phase<.59?.5-phase/.59:-.5+(.5-.5*cos((phase-.59)/.41*Math.PI))
   const shift=delta*stride*moving+(1-moving)*s*(arm?.074:.14)
   const x=ax+.014+(back?.089:-.073)
   const fx=arm?ax+(.325+.102*sin(phase*TAU))*finger:x+shift
   const fy=arm?ay-(.63-.12*growl)*finger+bob:rise*.22*moving*sz
   const fz=az+(arm?.139:.093)*s
   foot.position.set(fx,fy,fz)
   if(arm)foot.position.x-=fScale*.123
   if(!arm)foot.rotation.z=-.35*rise*Math.cos(phase*7.66-4.51)
   const by=ay+bob-az*roll
   const dx=fx-ax,dy=by-fy
   const bend=(arm?-.464*finger:saur?.076:back?(quad?.205:.419):-.188)*sz
   const kx=ax+dx*.45+bend+(back?rise*.154:0),ky=by-dy*.437+rise*.063
   const ankleX=arm?fx-.12:fx+(back&&!quad?-.235:-.046)+shift*.23,ankleY=fy+(arm?.18:back&&!quad?.453:.33)*sz
   const joints=[[ax-.084,by+.35*fat],[ax,by+.193*fat],[ax+.025,by-.115*fat],[ax*.362+kx*.638,ky+dy*.197],[kx,ky],[kx*.601+ankleX*.399,ky*.602+ankleY*.398],[ankleX,ankleY],[fx,fy+.139*sz],[fx+.07*sz,fy+.054*sz]]
   for(let k=0;k<P.length;k++){P[k][0]=joints[k][0];P[k][1]=joints[k][1];P[k][4]=az+(fz-az)*k/8+.034*moving*sin(p*TAU-.8)*(1-k/8)-s*fat*(k===0?.38:k===1?.139:k===2?.033:0)}
   limb.update(P)
  }
  legs.push(pose)
 }
 const tail=s=>T.MathUtils.smoothstep(-s,1.12,L)
 const neck=s=>T.MathUtils.smoothstep(s,.84,neckX)
 // Pequeños escudos dérmicos a lo largo del flanco.
 const bumps=[],matrices=new T.Object3D(),count=steg||tri||ank?88:56
 const nodes=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.78}),count*2)
 nodes.frustumCulled=false;torso.add(nodes)
 for(let i=0;i<count;i++){
  const x=-L*.78+(neckX*.84+L*.78)*(i+rng()*.68)/count
  const [y,h,w]=lineAt(x),a=.68+.173*sin(x*4.37)+.143*rng()
  const size=(.019+rng()*.04)*min(1,h*1.7)
  for(const s of [-1,1]){
   nodes.setColorAt(bumps.length,base.clone().lerp(shade,rng()*.72).lerp(belly,.14*rng()))
   bumps.push([x,y+h*cos(a),s*sin(a)*w,size])
  }
 }
 const movement=[]
 for(let i=0;i<bind.length;i+=204){const x=bind[i];movement.push([i,tail(x),neck(x),x])}
 function pose(t,p,moving=1,growl=0){
  const phase=p*TAU
  const bob=.015*sin(t*2.37)+(quad?.034:.062)*moving*sin(phase*2-1.38)+.042*growl,roll=(quad?.023:.04)*moving*sin(phase-.77)
  torso.position.y=bob;torso.rotation.x=roll;torso.position.z=.034*moving*sin(phase-.8);torso.scale.z=1+.012*sin(t*2.47)
  const look=.114*sin(t*1.18)+.053*sin(t*2.81)+.178*growl
  const sway=.104*sin(phase)*moving+.093*sin(t*1.32)
  const up=.029*sin(t*2.03)+.019*cos(phase*2)*moving+(d.meat?.147:-.154)*growl
  const tailDelta=(a,x)=>a*(.178*sin(t*1.129+x*.62)+sway)*min(3,L*.456)
  for(const [k,a,b,x]of movement){
   const Y=b*up*(neckX-.54)+a*.124*sin(t*.773+x*.63)
   const Z=b*look+tailDelta(a,x)
   for(let j=k;j<k+204;j+=3){body.buf[j+1]=bind[j+1]+Y;body.buf[j+2]=bind[j+2]+Z}
  }
  body.geo.attributes.position.needsUpdate=true
  for(const [o,b] of tailObjects){const a=tail(b.x);o.position.z=b.z+tailDelta(a,b.x)+neck(b.x)*look;o.position.y=b.y+neck(b.x)*up*(neckX-.54)+a*.124*sin(t*.773+b.x*.63)}
  for(let i=0;i<bumps.length;i++){
   const [x,y,z,size]=bumps[i],a=tail(x),b=neck(x)
   matrices.position.set(x,y+b*up*(neckX-.54)+a*.124*sin(t*.773+x*.63),z+b*look+tailDelta(a,x))
   matrices.scale.set(size,size*.63,size*.56)
   matrices.updateMatrix();nodes.setMatrixAt(i,matrices.matrix)
  }
  nodes.instanceMatrix.needsUpdate=true
  cape.position.y=neckY+up*(neckX-.54);cape.position.z=look
  cape.rotation.y=-look*1.68-.162;cape.rotation.z=up+.044*sin(t*1.07)-(tri?.136:.045)
  head.jaw.rotation.z=-(d.meat?.043:.002)-(d.meat?.468:.123)*growl-.023*(.5+.5*sin(t*4))
  for(const eye of head.eyes)eye.scale.y=1-.94*pow(max(0,cos(t*1.67)),180)
  for(const leg of legs)leg(p,bob,roll,moving,growl)
 }
 pose(.9,.08,0)
 root.position.x=(L-head.l-neckX)/2
 const anchor=new T.Group();anchor.add(root)
 const targets={Pulgar:[1.25,.82],Cuello:[neckX*.825,neckY*.94],Mandíbula:[neckX+.39,neckY-.17],Cola:[-L*.716,Tail+.09],Dientes:[neckX+head.l*.68,neckY-head.h*.41],Manos:[1.44,1.48],Placas:[-.59,H+R+.73],Púas:[-L+.74,Tail+.3],Hombros:[1.36,2.58],Crestas:[neckX+.35,neckY+.43],Garras:[1.47,1.493],Hocico:[neckX+head.l*.828,neckY],Patas:[-.64,1.01],Brazos:[1.263,1.725],Cuernos:[neckX+.96,neckY+.72],Gola:[neckX-.405,neckY+.91],Armadura:[-.24,1.927],Maza:[-4.21,.88],Cresta:[neckX-.603,neckY+.693],Pico:[neckX+head.l*.91,neckY-.113],Vela:[-.56,3.39]}
 const point=key=>{
  const [x,y]=targets[key]
  if(key==='Dientes')return head.g.localToWorld(V(.684,-.398,.423))
  if(key==='Hocico')return head.g.localToWorld(V(.837,.007,.423))
  return root.localToWorld(V(x,y,.36))
 }
 return {anchor,root,pads,pose,point,length,H,step:(quad?.56:.765)*(ank?.65:1)/.59,head:()=>cape.getWorldPosition(new T.Vector3()),center:(neckX+head.l-L)/2}
}
