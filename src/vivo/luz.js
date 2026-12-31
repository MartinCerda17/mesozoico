import * as T from 'three'
// Clima, luz y cielo que comparten todos los materiales de la sala.
const V=(x,y,z)=>new T.Vector3(x,y,z)
export const clima={humedad:{value:0},viento:{value:1},tiempo:{value:0},avance:{value:0},noche:{value:0},copa:{value:null},copaP:{value:new T.Vector4(0,0,0,3)}}
// Sombra de las copas: se multiplica por la luz directa de cada material, en el mismo espacio que la sombra.
// Con dos soles, el segundo no alumbra: guarda la sombra de todo el terreno y se usa donde termina la cercana.
const K=T.ShaderChunk
if(!K.shadowmap_pars_fragment.includes('canopia')){
 K.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 uniform sampler2D copa;uniform vec4 copaP;
 float canopia(vec3 c){if(copaP.z<.01)return 1.;vec2 u=c.xy*copaP.w+copaP.xy;float a=texture2D(copa,u,1.6).r,b=texture2D(copa,u*.5+.31,2.4).r;
  return mix(1.,mix(.07,1.22,smoothstep(.30,.72,a*.55+b*.52)),copaP.z);}
 float orillaS(vec3 c){vec2 q=abs(c.xy-.5);return smoothstep(.44,.497,max(q.x,q.y));}
#endif
`
 const linea='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;'
 let q=K.lights_fragment_begin
 const antes=q
 q=q.replace(linea,`#if UNROLLED_LOOP_INDEX == 0
  if(directLight.visible&&receiveShadow){float sC=1.;vec3 cS=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
   #if NUM_DIR_LIGHT_SHADOWS > 1
    float oS=orillaS(cS),lS=max(oS,smoothstep(26.,48.,length(geometryPosition)));if(oS<1.)sC=getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
    // Los árboles que se dibujan como retrato no entran en la sombra cercana: a esa distancia se suma la del terreno.
    if(lS>0.){float fS=getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] );sC=mix(min(sC,mix(1.,fS,lS)),fS,oS);}
   #else
    sC=getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
   #endif
   directLight.color*=sC*canopia(vDirectionalShadowCoord[0].xyz);}
  #endif`)
 if(q===antes)console.warn('sin sombra de copas')
 // El sol de la sombra lejana no vuelve a iluminar.
 const ini=q.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),fin=q.indexOf('#pragma unroll_loop_end',ini)
 let dir=q.slice(ini,fin)
 dir=dir.replace('directionalLight = directionalLights[ i ];','\n#if UNROLLED_LOOP_INDEX == 0\n directionalLight = directionalLights[ i ];').replace('RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );','RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif\n').replace('#if UNROLLED_LOOP_INDEX == 0\n  if(','{\n  if(').replace('canopia(vDirectionalShadowCoord[0].xyz);}\n  #endif','canopia(vDirectionalShadowCoord[0].xyz);}\n  }')
 K.lights_fragment_begin=q.slice(0,ini)+dir+q.slice(fin)
}
export const comun=s=>{s.uniforms.copa=clima.copa;s.uniforms.copaP=clima.copaP}
T.Material.prototype.onBeforeCompile=comun
export function semilla(n){return()=>((n=Math.imul(n^n>>>15,2246822519)+0x9e3779b9|0,(n^n>>>13)>>>0)/4294967296)}
function copaTex(){
 const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=semilla(91);g.fillStyle='#fff';g.fillRect(0,0,S,S)
 for(let i=0;i<54;i++){const x=r()*S,y=r()*S,a=r()*6.3,L=60+r()*90;for(let k=0;k<30;k++){const t=k/30,w=L*.42*Math.sin(Math.PI*(.12+.86*t));for(const s of[-1,1])for(const X of[-S,0,S])for(const Y of[-S,0,S]){const px=x+X+Math.cos(a)*L*t,py=y+Y+Math.sin(a)*L*t;if(px<-90||px>S+90||py<-90||py>S+90)continue;g.save();g.translate(px,py);g.rotate(a+s*1.1);g.fillStyle='rgba(0,0,0,.8)';g.beginPath();g.ellipse(w/2,0,w/2,2.6,0,0,6.3);g.fill();g.restore()}}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t
}
clima.copa.value=copaTex()
const CIELO=`
uniform vec3 sol,luna;uniform vec4 fugaz;uniform float t,noche,lluvia,era,corre;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float fb3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 horizonte(){float seco=1.-smoothstep(0.,1.,era);vec3 d=mix(vec3(.60,.72,.76),vec3(.83,.70,.55),seco);
 d=mix(d,vec3(.40,.47,.50),lluvia*.85);float o=1.-abs(noche*2.-1.);d=mix(d,vec3(.95,.48,.26),o*.55*(1.-lluvia));return mix(d,vec3(.030,.062,.115)*(1.-.4*lluvia),smoothstep(.3,1.,noche));}
vec3 cupula(vec3 d){
 float y=max(d.y,0.),seco=1.-smoothstep(0.,1.,era),o=1.-abs(noche*2.-1.);vec3 h=horizonte();
 vec3 z=mix(mix(vec3(.075,.215,.50),vec3(.12,.25,.47),seco),vec3(.20,.24,.27),lluvia*.9);z=mix(z,vec3(.13,.13,.27),o*.6);z=mix(z,vec3(.0045,.010,.030),smoothstep(.3,1.,noche));
 vec3 c=mix(h,z,1.-pow(1.-min(1.,y*1.15),2.6));
 float mu=max(dot(d,sol),0.),dia=1.-smoothstep(.25,.75,noche);
 c+=vec3(1.,.72,.42)*(.30*pow(mu,6.)+.5*pow(mu,40.)+1.6*pow(mu,420.))*dia*(1.-lluvia*.92);
 c+=vec3(26.,21.,14.)*smoothstep(.99955,.99975,mu)*dia*(1.-lluvia);
 return c;}
vec3 cielo(vec3 d){
 vec3 c=cupula(d);float n=smoothstep(.3,1.,noche);
 if(d.y>.0&&n>.01){
  // Dos capas de estrellas: pocas grandes y de color, muchas pequeñas. Se apagan junto al horizonte y cerca de la luna.
  float lj=smoothstep(.0,.24,d.y)*(1.-.75*pow(max(dot(d,luna),0.),14.));vec3 es=vec3(0.);
  // Cada estrella vive en una celda del espacio, no en un mapa plano: por eso sale redonda en todo el cielo.
  for(int k=0;k<2;k++){float K=k==0?24.:62.;vec3 i=floor(d*K);vec2 h2=i.xy+i.z*vec2(17.13,31.7)+float(k)*7.7;float b=hs(h2),b2=hs(h2+9.1);
   if(b>(k==0?.62:.40)){vec3 e=normalize(i+.5+.6*(vec3(hs(h2+3.1),hs(h2+7.7),hs(h2+5.3))-.5));if(floor(e*K)==i){vec3 g=(d-e)*K;float gr=k==0?.62+.75*b2*b2:1.;
   vec3 tn=mix(vec3(.70,.82,1.),vec3(1.,.84,.62),smoothstep(.45,1.,b2));
   es+=tn*pow(smoothstep(k==0?.62:.40,1.,b),k==0?1.7:2.4)*exp(-dot(g,g)*(k==0?720.:210.)/gr)*(k==0?3.4:1.05)*(.88+.12*sin(t*(.6+b2)+b*90.));}}}
  // La Vía Láctea: una banda inclinada con nubes y grietas de polvo.
  float ej=dot(d,vec3(.50,.36,-.79));float bn=exp(-ej*ej*9.);vec2 mp=vec2(atan(d.y+.2*d.x,dot(d,vec3(.8,0.,.6))),ej)*vec2(2.2,3.4);float nb=fb(mp*1.7+4.),po=fb3(mp*vec2(2.6,5.)+11.);
  vec3 via=mix(vec3(.16,.21,.42),vec3(.62,.50,.46),smoothstep(.45,.8,nb)*exp(-ej*ej*30.))*bn*smoothstep(.28,.82,nb)*(1.-.72*smoothstep(.46,.68,po)*exp(-ej*ej*40.));
  es=es*(1.+1.3*bn)+via*.20;
  if(fugaz.w>0.){vec3 f0=normalize(vec3(sin(fugaz.x),fugaz.y,cos(fugaz.x))),fd=normalize(cross(f0,vec3(.3,1.,.2)));vec3 fp=normalize(f0+fd*fugaz.z*.62);float al=dot(d-fp,fd),la=length((d-fp)-fd*al);es+=vec3(.85,.93,1.)*5.*fugaz.w*exp(-la*la*4.2e5)*smoothstep(-.17,0.,al)*step(al,.002)*step(0.,dot(d,f0));}
  c+=n*(1.-lluvia)*es*lj;
  float m=dot(d,luna);if(m>.9985){vec3 u=normalize(cross(luna,vec3(0,1,0))),w=cross(u,luna);vec2 k=vec2(dot(d,u),dot(d,w))/.0475;float rr=dot(k,k);if(rr<1.){// Mares oscuros, tierras claras y unos cuantos cráteres con su borde.
   float cr=fb(k*1.5+4.),ma=smoothstep(.40,.60,cr),bo=0.;for(int j=0;j<5;j++){vec2 o=vec2(hs(vec2(float(j),2.7)),hs(vec2(4.1,float(j))))*1.3-.65;float q=length(k-o)/(.07+.10*hs(o+3.));bo+=exp(-pow((q-1.)*4.,2.))*.16-.10*smoothstep(1.,.5,q);}
   vec3 su=vec3(1.,.965,.88)*(.30+.62*ma+.20*(fb3(k*9.)-.4)+bo)*sqrt(max(0.,1.-rr*.80));c=mix(c,su*.92*n*(1.-lluvia*.9),smoothstep(1.,.955,rr));}}
  c+=n*(1.-lluvia*.8)*vec3(.35,.48,.75)*(.10*pow(max(m,0.),26.)+.26*pow(max(m,0.),420.));}
 if(d.y>.015){vec2 p=d.xz/(d.y+.16)*1.25+vec2(t*.010+corre*.003,t*.003);float w=fb3(p*.7+3.);float q=fb(p+w*.9),cob=mix(.52,.22,lluvia);
  float den=smoothstep(cob,cob+.30,q);if(den>.002){vec3 lz=mix(sol,luna,n);float q2=fb(p+w*.9+lz.xz*.22);float ab=clamp(.55+(q-q2)*2.8,0.,1.);
   vec3 cl=mix(vec3(.50,.57,.66),vec3(1.25,1.14,.98),ab);cl=mix(cl,mix(vec3(.17,.20,.23),vec3(.44,.48,.50),ab),lluvia);float o=1.-abs(noche*2.-1.);cl=mix(cl,cl*vec3(1.1,.62,.45),o*.7);cl=mix(cl,vec3(.020,.032,.058)+ab*vec3(.055,.075,.11),n);
   cl+=(1.-lluvia)*mix(vec3(1.,.7,.4)*.8*pow(max(dot(d,sol),0.),12.),vec3(.2,.27,.4)*pow(max(dot(d,luna),0.),20.),n);
   c=mix(c,cl,den*smoothstep(.015,.16,d.y)*.94);}}
 return c;}
`
export function cielo(){
 const u={sol:{value:V(0,1,0)},luna:{value:V(0,1,0)},t:clima.tiempo,noche:clima.noche,lluvia:{value:0},era:{value:1},corre:{value:0},inv:{value:new T.Matrix4()},cam:{value:new T.Matrix4()},rel:{value:0},fugaz:{value:new T.Vector4()}}
 // El cielo se pinta al final y al fondo: lo que tapan los árboles no se calcula.
 const m=new T.ShaderMaterial({uniforms:u,depthWrite:false,vertexShader:'varying vec3 d;uniform mat4 inv,cam;void main(){vec4 p=inv*vec4(position.xy,1.,1.);d=mat3(cam)*(p.xyz/p.w);gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'varying vec3 d;'+CIELO+`
 float cresta(float a,float f,float s){float x=a*f+s,h=0.,k=.5;for(int i=0;i<6;i++){h+=k*(1.-abs(ns(vec2(x,s))*2.-1.));x=x*2.07+3.1;k*=.48;}return h;}
 void main(){vec3 r=normalize(d);vec3 c=cielo(r);
  float n=smoothstep(.3,1.,noche);vec3 hz=horizonte();float az=atan(r.x,-r.z);vec3 lz=mix(sol,luna,n);
  float dia=mix(1.,.05,n)*(1.-.45*lluvia);
  if(r.y<.42&&r.y>-.2){
   if(era>1.5){float a0=az-.30+corre*.0004;float q=abs(a0);float hv=.205-.42*pow(q,.80)+.016*(ns(vec2(a0*30.,2.))-.5);hv=min(hv,.172+.010*sin(a0*60.));
    // columna de humo del volcán
    vec2 s=vec2(a0-.10*pow(max(0.,r.y-.17),.8)*3.,r.y);float an=.018+.42*max(0.,r.y-.165);float hu=exp(-pow(s.x/an,2.))*smoothstep(.160,.175,r.y)*(1.-smoothstep(.30,.42,r.y));float f=fb(vec2(s.x*22./(1.+an*16.),r.y*15.-t*.09));hu*=smoothstep(.28,.62,f);c=mix(c,mix(vec3(.30,.29,.31),vec3(.72,.68,.66),f)*dia+vec3(1.4,.30,.05)*n*exp(-(r.y-.165)*34.),hu*.9*(1.-.5*lluvia));
    if(r.y<hv){float g=fb(vec2(a0*26.,r.y*34.));float som=smoothstep(-.12,.14,a0*sign(lz.x)+(g-.5)*.16);vec3 k=mix(vec3(.10,.09,.10),vec3(.30,.25,.22),som)*(.6+.8*g)*dia;float la=smoothstep(.030,.0,abs(a0+.012+.020*sin(r.y*60.)+.02*(g-.5)))*smoothstep(.08,.17,r.y);k+=vec3(2.2,.42,.05)*la*(.10+.9*n)*(.6+.4*sin(t*1.3+r.y*80.));c=mix(k,hz,mix(.50,.93,smoothstep(.16,.0,r.y)));}}
   for(int i=0;i<3;i++){float fi=float(i),a=az+corre*(.0006+.0007*fi);float h=cresta(a,2.2+fi*1.6,3.+fi*9.)*(.200-.052*fi)-.062-.006*fi;
    if(r.y<h){float p=(h-r.y)/.1;float g=fb(vec2(a*(18.+fi*9.),r.y*(30.+fi*16.)));float g2=fb(vec2(a*(18.+fi*9.)+lz.x*.35,r.y*(30.+fi*16.)-lz.y*.25));
     vec3 rc=mix(vec3(.26,.25,.24),vec3(.40,.25,.17),1.-smoothstep(0.,1.,era));vec3 bo=mix(vec3(.060,.105,.060),vec3(.16,.14,.075),1.-smoothstep(0.,1.,era));
     vec3 k=mix(rc,bo,smoothstep(.05,.55,p*.8+(g-.5)*1.3+.12*fi));k*=clamp(.62+(g-g2)*4.5,.18,1.7)*dia*1.35;
     c=mix(k,hz,clamp(.74-.17*fi+.45*smoothstep(.0,1.3,p),0.,.97));}}
  }
  if(r.y<0.)c=mix(c,hz,smoothstep(0.,-.04,r.y));
  gl_FragColor=vec4(min(c,vec3(40.)),1.);}`})
 const o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.frustumCulled=false;o.renderOrder=900
 o.onBeforeRender=(r,s,c)=>{u.inv.value.copy(c.projectionMatrixInverse);u.cam.value.copy(c.matrixWorld)}
 // el mismo cielo alimenta los reflejos
 const dm=new T.ShaderMaterial({side:T.BackSide,uniforms:{...u,suelo:{value:new T.Color('#4a4330')}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 suelo;'+CIELO+`void main(){vec3 r=normalize(d);vec3 c=cielo(vec3(r.x,abs(r.y),r.z));float n=smoothstep(.3,1.,noche);vec3 lz=mix(sol,luna,n);c=min(c,vec3(9.));
  vec3 g=suelo*(horizonte()*.55+vec3(.9,.75,.5)*(1.-n)*(1.-lluvia)*.35);vec3 bosque=mix(vec3(.035,.060,.030),vec3(.010,.018,.022),n)*(1.6-n);c=mix(bosque+c*.10,c,smoothstep(.10,.34,r.y+.10*ns(r.xz*9.)));gl_FragColor=vec4(mix(g,c,smoothstep(-.05,.03,r.y)),1.);}`})
 const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(20,48,32),dm))
 let pm,rt
 return {malla:o,u,suelo:dm.uniforms.suelo.value,entorno(r){pm??=new T.PMREMGenerator(r);const nu=pm.fromScene(es,.015,.1,60);rt?.dispose();rt=nu;return nu.texture}}
}
// Color del horizonte en JS, para que la neblina de la escena coincida con el cielo.
export function horizonte(era,noche,lluvia,o=new T.Color()){
 const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
 let d=mx([.60,.72,.76],[.83,.70,.55],1-ss(0,1,era));d=mx(d,[.40,.47,.50],lluvia*.85);d=mx(d,[.95,.48,.26],(1-Math.abs(noche*2-1))*.55*(1-lluvia));d=mx(d,[.030,.062,.115].map(v=>v*(1-.4*lluvia)),ss(.3,1,noche))
 return o.setRGB(...d,T.LinearSRGBColorSpace)
}
