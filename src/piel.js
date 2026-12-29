import * as T from 'three'
// Atlas periódico. R relieve, G melanina, B moteado de baja frecuencia, A grano.
function dermis(){
 const S=512,N=22,b=new Uint8Array(S*S*4)
 let seed=321
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grid=Array.from({length:N*N},()=>[.22+.56*rand(),.21+.58*rand(),rand()])
 const wrap=(v,n)=>(v+n)%n
 const P=Float32Array.from({length:65536},rand)
 const s=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t
 const f=(x,y,n)=>{
  x*=n;y*=n
  let i=Math.floor(x),j=Math.floor(y)
  const a=s(x-i),q=s(y-j),i1=wrap(i+1,n),j1=wrap(j+1,n)*256
  i=wrap(i,n);j=wrap(j,n)*256
  return mix(mix(P[i+j],P[i1+j],a),mix(P[i+j1],P[i1+j1],a),q)
 }
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
  const u=i/S,v=j/S,grain=rand(),tone=f(u,v,16)*.44+f(u,v,37)*.27+f(u,v,82)*.19+f(u,v,179)*.1
  const x=u*N+f(u,v,7)*.66+tone*.24,y=v*N+f(v,u,8)*.58+tone*.35
  let a=5,c=5,e=0
  const k=Math.floor(x),l=Math.floor(y)
  for(let z=l-1;z<=l+1;z++)for(let m=k-1;m<=k+1;m++){
   const [X,Y,shade]=grid[wrap(m,N)+wrap(z,N)*N]
   const d=(m+X-x)**2+(z+Y-y)**2
   if(d<a){c=a;a=d;e=shade}else if(d<c)c=d
  }
  const line=Math.sqrt(c)-Math.sqrt(a)
  const bed=s(Math.min(1,line*7.8)),r=s(Math.min(1,line*3))
  const h=bed*.36+r*.21+(1-a)*.22+tone*.14+grain*.07
  const slot=4*(j*S+i)
  b[slot]=h*255;b[slot+1]=(bed*.45+.28*e+.15*tone+.12*grain)*255
  b[slot+2]=(f(u,v,4)*.47+f(u,v,9)*.26+tone*.27)*255
  b[slot+3]=tone*255
 }
 const tex=new T.DataTexture(b,S,S)
 tex.wrapT=tex.wrapS=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 tex.needsUpdate=true;return tex
}
let map
export function skin(mat){
 mat.onBeforeCompile=s=>{
  s.uniforms.dermis={value:map??=dermis()}
  s.vertexShader='attribute vec3 hide; varying vec3 vHide; varying vec3 vOrient;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHide=hide; vOrient=normal;')
  s.fragmentShader=`varying vec3 vHide;
 varying vec3 vOrient;
 uniform sampler2D dermis;
 vec4 triplanar(vec3 co,vec3 w){
  return texture2D(dermis,co.zy)*w.x+texture2D(dermis,co.xz)*w.y+texture2D(dermis,co.xy)*w.z;
 }
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 wt=pow(abs(vOrient),vec3(5.));
 wt/=max(.00001,dot(wt,vec3(1.)));
 vec3 st=vHide*vec3(.707,.871,.792);
 vec4 field=triplanar(st*.35,wt);
 vec4 grain=triplanar(st*2.83,wt);
 vec4 scale=triplanar(st+field.b*.073,wt);
 float mottle=smoothstep(.514,.633,field.b+grain.a*.14);
 float crease=sin(52.*vHide.x+field.b*11.+5.*scale.a+2.8*sin(8.*vHide.y+vHide.z));
 float vein=pow(crease*.5+.5,5.)*smoothstep(.27,.62,scale.b);
 float pit=smoothstep(.57,.68,scale.b*.66+.22*grain.g+field.a*.18);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.26,.60,.14))),.19);
 diffuseColor.rgb*=max(.15,(.29+.94*scale.g+.51*(scale.a-.50)+.44*(grain.g-.66))*(.85+.33*mottle-.35*pit-.22*vein+1.21*(field.a-.5)));
 diffuseColor.rgb+=vec3(.053,.042,.022)*smoothstep(.68,.82,scale.a)*scale.g;
 float relief=.0106*(scale.r+.22*grain.r+.49*field.a-.39*vein+field.b);
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
 vec3 r1=cross(dy,normal),r2=cross(normal,dx);
 float det=dot(dx,r1);
 vec3 slope=sign(det)*(r1*dFdx(relief)+r2*dFdy(relief));
 normal=normalize(normal*max(1e-11,abs(det))-slope);
 `)
 }
 return mat
}
