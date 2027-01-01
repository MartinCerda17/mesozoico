import * as T from 'three'
import {aire} from './materia.js'
// Cámara: rango dinámico alto, oclusión, desenfoque por profundidad, resplandor y revelado.
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function lente(R){
 const H={type:T.HalfFloatType,depthBuffer:false},rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4)}),ao=new T.WebGLRenderTarget(2,2,{depthBuffer:false}),bl=Array.from({length:5},()=>new T.WebGLRenderTarget(2,2,H)),up=Array.from({length:4},()=>new T.WebGLRenderTarget(2,2,H))
 aire.muestras.value=rt.samples
 const sc=new T.Scene(),ca=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q)
 const mat=(f,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+f})
 const cam={near:{value:.12},far:{value:170},tan:{value:new T.Vector2()}}
 const Z='uniform sampler2D prof;uniform float near,far;float zz(vec2 p){float d=texture2D(prof,p).r;return near*far/(far-(far-near)*d);}\n'
 const mAO=mat(Z+`uniform vec2 px,tan_;uniform float radio;vec2 v_;vec3 P(vec2 p){return vec3((p*2.-1.)*tan_,-1.)*zz(p);}
 void main(){v_=(floor(v/px)+.5)*px;vec3 c=P(v_);if(-c.z>60.){gl_FragColor=vec4(1.);return;}vec3 a=P(v_+vec2(px.x,0.))-c,a2=c-P(v_-vec2(px.x,0.)),b=P(v_+vec2(0.,px.y))-c,b2=c-P(v_-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2));
 float r=radio/-c.z/tan_.y*.5,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,s=0.;
 for(int i=0;i<11;i++){float k=(float(i)+.5)/11.;float g=f+float(i)*2.39996;vec2 o=vec2(cos(g)*tan_.y/tan_.x,sin(g))*r*sqrt(k);vec3 d=P(v_+o)-c;float l=dot(d,d);s+=max(0.,dot(d,n)-.0016*-c.z-.05*sqrt(l))/(l+.02)*sqrt(l)*smoothstep(radio*2.2,radio*.5,sqrt(l));}
 gl_FragColor=vec4(clamp(1.-s*.30,0.,1.));}`,{prof:{value:rt.depthTexture},near:cam.near,far:cam.far,tan_:cam.tan,px:{value:new T.Vector2()},radio:{value:.55}})
 const mB=mat('uniform sampler2D a;uniform vec2 px;uniform float corte;vec3 s(float x,float y){vec3 c=min(texture2D(a,v+vec2(x,y)*px).rgb,vec3(24.));return corte>0.?c*smoothstep(corte,corte*2.2,max(c.r,max(c.g,c.b))):c;}void main(){gl_FragColor=vec4(s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.);}',{a:{value:null},px:{value:new T.Vector2()},corte:{value:0}})
 const mU=mat('uniform sampler2D a,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float g=float(i)*.7854;c+=texture2D(a,v+vec2(cos(g),sin(g))*px*1.4).rgb;}gl_FragColor=vec4(texture2D(b,v).rgb+(c/8.)*.85,1.);}',{a:{value:null},b:{value:null},px:{value:new T.Vector2()}})
 const u={tex:{value:rt.texture},prof:{value:rt.depthTexture},near:cam.near,far:cam.far,luzB:{value:up[0].texture},ao:{value:ao.texture},res:{value:new T.Vector2()},foco:{value:14.8},abre:{value:1},noche:clima0(),expo:{value:1},sat:{value:1},frio:{value:0},natural:{value:0},t:{value:0},onda:{value:new T.Vector4(0,0,0,0)},velo:{value:0},veloC:{value:new T.Color()},papel:{value:0}}
 function clima0(){return{value:0}}
 const mF=mat(Z+`uniform sampler2D tex,luzB,ao;uniform vec2 res;uniform float foco,abre,noche,expo,sat,frio,natural,t,velo,papel;uniform vec4 onda;uniform vec3 veloC;
 float coc(float z){float d=z-foco;return clamp((abs(d)-1.7)*(d>0.?.16:.85),0.,d>0.?2.6:7.)*abre*res.y/860.;}
 vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
 // Revelado para láminas sobre papel: respeta los colores y sólo suaviza lo muy brillante.
 vec3 lamina(vec3 c){float k=max(c.r,max(c.g,c.b));if(k<.76)return c;float n=1.-.0576/(k-.52);c*=n/k;return mix(c,vec3(n),1.-1./(.15*(k-n)+1.));}
 void main(){vec2 p=v;if(onda.w>0.){vec2 d=(p-onda.xy)*vec2(res.x/res.y,1.);float l=length(d);p-=d/max(l,.001)*sin((l-onda.z)*70.)*exp(-pow((l-onda.z)*9.,2.))*.0045*onda.w;}
  float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(t)*61.,vec2(.06711056,.00583715))));float z=zz(p),c0=coc(z);
  float am=(texture2D(ao,p).r+texture2D(ao,p+vec2(1.5,.5)/res).r+texture2D(ao,p+vec2(-.5,1.5)/res).r+texture2D(ao,p+vec2(-1.5,-.5)/res).r+texture2D(ao,p+vec2(.5,-1.5)/res).r)*.2;
  vec3 c=texture2D(tex,p).rgb;float w=1.;float m=max(c0,abre>0.?5.*res.y/860.*abre:0.);
  if(abre>.01){for(int i=0;i<18;i++){float k=sqrt((float(i)+.5)/18.),g=gr*6.283+float(i)*2.39996;vec2 o=vec2(cos(g),sin(g))*k*m;vec2 s=p+o/res;float zs=zz(s),cs=coc(zs);float a=zs<z-.6?smoothstep(k*m-1.,k*m+1.,cs):smoothstep(k*m-1.,k*m+1.,min(cs,c0*1.6));vec3 q=min(texture2D(tex,s).rgb,vec3(14.));c+=q*a;w+=a;}c/=w;}
  c*=mix(1.,am,.82*smoothstep(46.,20.,z));
  c+=texture2D(luzB,p).rgb*mix(.050,.085,noche)*(1.-papel);
  c*=expo;c=papel>.5?lamina(c):aces(c*1.55);
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
  // El verde de las hojas tira a amarillo, no a esmeralda. El agua y el cielo no cambian.
  {float ve=natural*smoothstep(0.,.05,c.g-max(c.r,c.b));c.r+=ve*.16*(c.g-c.r);c.b-=ve*.34*max(0.,c.b-c.r*.45);
  // Una flor muy roja al sol no es neón: pierde algo de rojo y gana un poco de los otros dos.
  float ro=natural*smoothstep(.12,.6,c.r-max(c.g,c.b));c=mix(c,vec3(c.r*.74,c.g*.8+c.r*.045,c.b*.8+c.r*.035),ro);}
  c=mix(c,c*vec3(.93,1.,1.10),frio);c=mix(c,smoothstep(0.,1.,c),.16);c*=mix(vec3(1.),vec3(1.03,1.0,.955),smoothstep(.2,.9,l)*(1.-noche));
  vec2 vi=(v-.5)*vec2(1.,.9);c*=1.-.40*pow(dot(vi,vi)*1.6,1.35)*(1.-papel);
  c=mix(c,veloC,velo);
  c=pow(max(c,0.),vec3(1./2.2));c+=(gr-.5)*.016;gl_FragColor=vec4(c,1.);}`,u)
 function pasa(m,d){q.material=m;R.setRenderTarget(d);R.render(sc,ca)}
 let w=0,h=0
 function talla(){const s=u.res.value;R.getDrawingBufferSize(s);if(s.x===w&&s.y===h)return;w=s.x;h=s.y;rt.setSize(w,h);ao.setSize(max2(w/2),max2(h/2));bl.forEach((b,i)=>b.setSize(max2(w/2**(i+1)),max2(h/2**(i+1))));up.forEach((b,i)=>b.setSize(max2(w/2**(i+1)),max2(h/2**(i+1))))}
 const max2=x=>Math.max(2,Math.floor(x))
 return {u,mAO,
 // Compila antes de mostrar. Debe ser con el mismo destino en el que se pinta: si no, se preparan programas que nadie usa
 // y los buenos se compilan de golpe, a la vista de todos. que: lo nuevo; donde: la escena con sus luces.
 prepara(que,camara,donde=que){R.setRenderTarget(rt);try{return R.compileAsync(que,camara,donde)}finally{R.setRenderTarget(null)}},
 pinta(escena,camara,{abre=1,oclusion=1}={}){
  talla();cam.near.value=camara.near;cam.far.value=camara.far;const tn=Math.tan(camara.fov*Math.PI/360)/camara.zoom;cam.tan.value.set(tn*camara.aspect,tn);u.abre.value=abre
  R.setRenderTarget(rt);R.render(escena,camara)
  if(oclusion){mAO.uniforms.px.value.set(1/w,1/h);pasa(mAO,ao)}else{R.setRenderTarget(ao);R.setClearColor(0xffffff,1);R.clear();R.setClearColor(0,1)}
  for(let i=0;i<5;i++){const a=i?bl[i-1]:rt;mB.uniforms.a.value=a.texture;mB.uniforms.px.value.set(1/a.width,1/a.height);mB.uniforms.corte.value=i?0:.85;pasa(mB,bl[i])}
  for(let i=3;i>=0;i--){const a=i===3?bl[4]:up[i+1];mU.uniforms.a.value=a.texture;mU.uniforms.b.value=bl[i].texture;mU.uniforms.px.value.set(1/a.width,1/a.height);pasa(mU,up[i])}
  pasa(mF,null)
 }}
}
