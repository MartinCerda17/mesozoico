import { DataTexture, DoubleSide, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RepeatWrapping, Scene, Vector2, Vector3, WebGLArrayRenderTarget, WebGLRenderTarget } from 'three'
import { Malla, tono } from './base.js'

// El horno dibuja una sola vez, en la tarjeta gráfica, lo que después se repite miles de veces:
// ramitas, frondas, cortezas y suelos. Nada de esto se descarga.

export const RUIDO = `
float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hz2(vec2 p){float n=hz(p);return vec2(n,hz(p+n+17.3));}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`
// Nervaduras, poros y manchas de cada tejido. q = coordenadas de la hoja; d = [clase, luz, brillo, azar].
export const TEJIDO = `
void tejido(vec2 q,vec4 d,inout vec3 c,inout vec2 rel,inout float tr,inout float br,inout float som){
 float k=floor(d.x+.5),x=abs(q.x-.5)*2.,l=sign(q.x-.5);
 tr=d.y;br=d.z;som=1.;
 if(k==1.){
  float w=.055*(1.-q.y*.7),m=smoothstep(w,w*.25,x),f=q.y*9.-pow(x,.82)*2.6+l*.18+d.w,s=abs(fract(f)-.5)*2.;
  float v=smoothstep(.80,.97,s)*(1.-x*.7)*smoothstep(1.,.86,q.y),g=ru(vec2(q.x*46.,q.y*88.)+d.w*40.),h=ru(vec2(q.x*7.,q.y*11.)+d.w*31.);
  c*=.80+.30*h+.16*(g-.5);c=mix(c,c*1.55+vec3(.020,.026,.006),max(m*.75,v*.42));
  c*=1.-.20*smoothstep(.82,1.,x);
  rel=vec2(l*(m*.9-x*.10),(fract(f)-.5)*.55*(1.-v)*(1.-m)*smoothstep(0.,.2,x));tr*=1.-.55*max(m,v*.5);
 }else if(k==2.){
  float p=q.x*22.+d.w*9.,v=abs(fract(p)-.5)*2.,m=smoothstep(.075,.0,x);
  c*=.82+.26*ru(vec2(q.x*30.,q.y*4.)+d.w*17.)+.10*v;c=mix(c,c*1.5+vec3(.015,.02,.004),m*.7);rel=vec2((fract(p)-.5)*.35+l*m*.8,0.);tr*=1.-.4*m;
 }else if(k==3.){
  float p=(q.x-.5)*(16.+10.*q.y)+ru(q*vec2(6.,9.)+d.w*20.)*1.2,v=abs(fract(p)-.5)*2.;
  c*=.93+.09*ru(q*vec2(26.,40.)+d.w*50.);c=mix(c,c*vec3(.86,.80,.86),smoothstep(.72,1.,v)*.40*(1.-q.y*.55));rel=vec2((fract(p)-.5)*.16,0.);
 }else if(k==4.){
  float g=ru(q*vec2(70.,60.)+d.w*9.),h=fb(q*vec2(9.,7.)+d.w*13.);c*=.84+.30*h;c=mix(c,c*1.4+.02,smoothstep(.86,.98,g)*.5);rel=vec2(g-.5,ru(q*vec2(70.,60.)+31.)-.5)*.16;
 }else if(k==5.){
  float m=smoothstep(.34,.0,x);c*=.78+.34*q.y+.12*(d.w-.5);c=mix(c,c*.72,m*.5);rel=vec2(l*.35*(1.-m),0.);
 }else if(k==6.){
  vec2 p=q*vec2(26.,22.);float g=ru(p*2.),h=length(fract(p)-.5);c*=.62+.62*smoothstep(.55,.1,h)+.2*(g-.5);rel=(fract(p)-.5)*1.1*smoothstep(.55,.2,h);som=.72+.28*smoothstep(.55,.1,h);
 }else if(k==7.){
  float p=q.x*18.,g=fb(vec2(q.x*40.,q.y*6.)+d.w*9.);c*=.62+.75*g;rel=vec2((fract(p)-.5)*.5,(g-.5)*.4);tr*=.35;
 }else if(k==8.){
  // q.x cuenta costillas y q.y cuenta areolas: en la cresta de cada costilla nace un haz de espinas. d.y = 1: penca lisa, sin costillas.
  float u=fract(q.x)-.5,y=fract(q.y+step(.5,fract(q.x*.5))*.5)-.5,e=length(vec2(u*1.25,y)),a=atan(y,u*1.25),g=ru(vec2(q.x*9.,q.y*5.));
  c*=mix(mix(.42,1.12,smoothstep(.50,.10,abs(u))),1.,d.y)*(.86+.24*g);float ar=smoothstep(.15,.06,e)*mix(1.,.8,d.y),es=smoothstep(.50,.16,e)*smoothstep(.55,.92,abs(cos(a*3.5+floor(q.y)*1.7)));
  c=mix(c,vec3(.52,.44,.28),clamp(ar+es*mix(.85,.3,d.y),0.,1.)*.9);rel=vec2(u*.4,y*.25)*(1.-ar)*(1.-d.y);tr=0.;br*=1.-ar;
 }else if(k>=9.){
  // Hojas que nacen de un punto: p es el lugar en la hoja, con el pecíolo en el origen. d.w guarda la medida de cada estilo.
  vec2 p=(q-.5)/.45,g2;float R=length(p),a=atan(p.x,p.y),m=0.,v=0.,g=ru(p*34.),h=ru(p*5.+d.w*31.);l=p.x<0.?-1.:1.;
  if(k<9.5){
   // Abanico: cada nervio se parte en dos conforme se aleja, y así la distancia entre ellos no cambia.
   float N=d.w*10.,o=log2(max(1.,R*(4.6+(d.w-.35)*11.7))),F=N*exp2(floor(o)),c2=fract(a*F)-.5,s=abs(c2)-.25*fract(o),z=abs(s)*2.;
   v=smoothstep(.30,.06,z)*smoothstep(1.02,.90,R);g2=vec2(cos(a),-sin(a))*sign(s)*sign(c2)*v*.55;
  }else if(k<10.5){
   // Mano: varios nervios grandes salen del pecíolo y de cada uno nacen los demás.
   float D=d.w*1.5708,i=clamp(floor(a/D+.5),-2.,2.),e=i*D,al=R*cos(a-e),pe=R*sin(a-e),ap=abs(pe),w=.020*(1.-.8*min(R,1.))+.004,f=(al-ap*.80-ap*ap*.45)*8.6+(pe>0.?.45:0.),s=abs(fract(f)-.5)*2.;
   m=smoothstep(w,w*.3,ap)*step(0.,al);v=smoothstep(.84,.97,s)*smoothstep(1.,.80,R)*step(.0,f);
   g2=vec2(cos(e),-sin(e))*sign(pe)*(m*.8-ap*.15)+vec2(sin(e),cos(e))*(fract(f)-.5)*.42*(1.-v)*(1.-m);
  }else{
   // Arco: un nervio central y muchos que salen de él y se curvan hacia la orilla.
   float X=abs(p.x),y0=p.y-X*.50-X*X*.9,f=y0>0.?y0*15.:-atan(-y0,X)*7.,s=abs(fract(f)-.5)*2.,w=.026*(1.-.75*max(p.y,0.));
   m=smoothstep(w,w*.3,X)*step(0.,p.y);v=smoothstep(.78,.97,s)*.8;g2=vec2(l*(m*.9-X*.1),(fract(f)-.5)*.34*(1.-v)*(1.-m));
  }
  c*=.80+.30*h+.16*(g-.5);c=mix(c,c*1.55+vec3(.020,.026,.006),max(m*.75,v*.42));rel=g2;tr*=1.-.55*max(m,v*.5);
 }else{
  float g=fb(vec2(q.x*24.,q.y*30.)+d.w*7.);c*=.74+.52*g;rel=vec2(g-.5,ru(q*vec2(30.,50.))-.5)*.5;tr=0.;
 }
}
// Marco local a partir de las derivadas: no hace falta guardar tangentes.
vec3 relieve(vec3 p,vec3 n,vec2 q,vec2 r){
 vec3 a=dFdx(p),b=dFdy(p);vec2 s=dFdx(q),t=dFdy(q);vec3 u=cross(b,n),w=cross(n,a);
 vec3 T=u*s.x+w*t.x,B=u*s.y+w*t.y;float m=max(dot(T,T),dot(B,B));if(m<1e-20)return n;m=inversesqrt(m);
 return normalize(n-(T*r.x+B*r.y)*m*.9);
}
`
const VS = `in vec3 position;in vec3 normal;in vec2 uv;in vec4 color;in vec4 dato;uniform mat4 projectionMatrix,modelViewMatrix;
out vec3 vP,vN,vC;out vec2 vQ;flat out vec4 vD;
void main(){vP=position;vN=normal;vC=color.rgb*color.rgb;vQ=uv;vD=vec4(dato.x,dato.yzw/255.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const FS = `precision highp float;in vec3 vP,vN,vC;in vec2 vQ;flat in vec4 vD;uniform vec2 hondo;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
${RUIDO}${TEJIDO}
void main(){vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.),c=vC;vec2 r=vec2(0.);float tr,br,so;tejido(vQ,vD,c,r,tr,br,so);
 n=relieve(vP,n,vQ,r);if(n.z<0.)n.z=-n.z;n=normalize(n);
 // Lo que queda detrás recibe menos cielo: ese oscurecimiento da volumen a una carta plana.
 float z=smoothstep(hondo.x,hondo.y,vP.z);c*=mix(.42,1.,z)*so;
 o0=vec4(sqrt(clamp(c,0.,1.)),1.);o1=vec4(n.xy*.5+.5,tr,br);}`

const camara = new OrthographicCamera(-0.5, 0.5, 1, 0, 0.01, 8)
camara.position.z = 4

// Bordes suaves cuestan cuatro veces más memoria, pero solo mientras se dibuja: se trabaja en una mesa compartida
// y el resultado pasa a una textura sencilla.
let tabla = null
export function mesa(w, h) {
  if (tabla?.width !== w || tabla.height !== h) {
    tabla?.dispose()
    tabla = new WebGLRenderTarget(w, h, { count: 2, samples: 4, depthBuffer: true, generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter })
  }
  return tabla
}
export function limpiaMesa() {
  tabla?.dispose()
  tabla = null
}
let copia
export function pasa(R, de, a) {
  copia ??= material('precision highp float;in vec2 v;uniform sampler2D a,b;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o0=texelFetch(a,p,0);o1=texelFetch(b,p,0);}', { a: { value: null }, b: { value: null } }, PLANO, { depthTest: false, depthWrite: false })
  copia.uniforms.a.value = de.textures[0]
  copia.uniforms.b.value = de.textures[1]
  cuadro.material = copia
  R.setRenderTarget(a)
  R.render(teatro, camara)
  R.setRenderTarget(null)
}
export function blanco(w, h, { repite = false, aniso = 4 } = {}) {
  const t = new WebGLRenderTarget(w, h, { count: 2, samples: 0, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter })
  for (const x of t.textures) {
    x.anisotropy = aniso
    if (repite) x.wrapS = x.wrapT = RepeatWrapping
  }
  return t
}
// Cada programa se compila una sola vez y lo comparten todas las especies: en un celular, compilar es de lo más lento.
const hechos = new Map()
function material(fs, uniforms = {}, vs = VS) {
  const k = fs.length + vs + fs
  let m = hechos.get(k)
  if (!m) hechos.set(k, (m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: vs, fragmentShader: fs, uniforms, side: DoubleSide, blending: NoBlending })))
  else for (const u in uniforms) m.uniforms[u].value = uniforms[u].value
  return m
}

// Manchas grandes del suelo (humedad, prados, tonos): ruido que solo cambia cada varios metros. Calcularlo en cada pixel y en
// cada cuadro era la mitad del costo del suelo; así se calcula una vez. La textura guarda tres juegos de cuatro
// manchas y, en la esquina que sobra, puntos al azar que se repiten cada 256: con una lectura dan el grano fino.
const MANCHAS = `precision highp float;in vec2 v;uniform float lado,lugar;out vec4 o;${RUIDO}
void main(){vec2 q=v*2.,c=min(floor(q),1.),p=(q-c-.5)*lado;
 o=c.y<.5?(c.x<.5?vec4(ru(p*.21),fb(p*.035+3.),ru(p*.13+9.),fb(p*.013+20.)):vec4(fb(p*.075+11.),fb(p*.055+40.),ru(p*.06+11.),ru(p*.045+3.))):(c.x<.5?vec4(fb(p*.16+31.),fb(p*.05+70.),fb(p*.22),fb(p*.045)):vec4(hz(mod(floor(gl_FragCoord.xy)-lugar,256.)+.5)));}`
export function manchas(R, lado, px = 1024) {
  const t = new WebGLRenderTarget(px * 2, px * 2, { depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter })
  cuadro.material = material(MANCHAS, { lado: { value: lado }, lugar: { value: px } }, PLANO)
  R.setRenderTarget(t)
  R.render(teatro, camara)
  R.setRenderTarget(null)
  return t
}

// Junta varios tapetes en una sola textura de capas: primero sus colores y luego sus relieves. Una tarjeta admite dieciséis
// texturas por material; sueltos, los tapetes ocupaban la mitad.
export function capas(R, tapetes, aniso = 4) {
  const { width: px } = tapetes[0].color.image ?? tapetes[0].color,
    todas = [...tapetes.map((x) => x.color), ...tapetes.map((x) => x.normal)],
    t = new WebGLArrayRenderTarget(px, px, todas.length, { depthBuffer: false, generateMipmaps: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, anisotropy: aniso }),
    m = material('precision highp float;in vec2 v;uniform sampler2D a;out vec4 o;void main(){o=texelFetch(a,ivec2(gl_FragCoord.xy),0);}', { a: { value: null } }, PLANO)
  cuadro.material = m
  todas.forEach((x, i) => {
    m.uniforms.a.value = x
    t.texture.generateMipmaps = i === todas.length - 1
    R.setRenderTarget(t, i)
    R.render(teatro, camara)
  })
  R.setRenderTarget(null)
  return t
}

// Hornea varias cartas en una cuadrícula. dibujos: funciones que llenan una Malla en x ∈ [-.5, .5], y ∈ [0, 1].
export function cartas(R, dibujos, { columnas = 2, ancho = 512, alto = 512, margen = 0.02 } = {}) {
  const filas = Math.ceil(dibujos.length / columnas),
    fin = blanco(columnas * ancho, filas * alto),
    t = mesa(columnas * ancho, filas * alto),
    m = material(FS, { hondo: { value: new Vector2(-0.12, 0.1) } }),
    esc = new Scene()
  R.setRenderTarget(t)
  R.setClearColor(0x000000, 0)
  R.clear()
  const auto = R.autoClear,
    tijera = R.getScissorTest()
  R.autoClear = false
  dibujos.forEach((dibuja, i) => {
    if (!dibuja) return
    const M = new Malla()
    dibuja(M)
    if (!M.idx.length) return
    const g = M.geometria()
    let a = 1e9,
      b = -1e9
    for (let k = 2; k < M.pos.length; k += 3) ((a = Math.min(a, M.pos[k])), (b = Math.max(b, M.pos[k])))
    m.uniforms.hondo.value.set(a - (b - a) * 0.15, b)
    const o = new Mesh(g, m)
    o.frustumCulled = false
    esc.add(o)
    const x = (i % columnas) * ancho,
      y = Math.floor(i / columnas) * alto
    camara.left = -0.5 - margen
    camara.right = 0.5 + margen
    camara.bottom = -margen
    camara.top = 1 + margen
    camara.updateProjectionMatrix()
    // Un pixel de aire evita que una carta se filtre en la vecina.
    t.viewport.set(x, y, ancho, alto)
    t.scissor.set(x + 1, y + 1, ancho - 2, alto - 2)
    t.scissorTest = true
    R.setRenderTarget(t)
    R.render(esc, camara)
    esc.remove(o)
    g.dispose()
  })
  t.scissorTest = false
  t.viewport.set(0, 0, t.width, t.height)
  R.setScissorTest(tijera)
  R.autoClear = auto
  pasa(R, t, fin)
  return { color: fin.textures[0], normal: fin.textures[1], columnas, filas, libera: () => fin.dispose() }
}

// ---------- Cortezas y suelos que se repiten sin costura ----------
const PLANO = 'in vec3 position;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
const TEJA = `precision highp float;in vec2 v;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform vec3 c1,c2,c3;uniform float f1,f2,px;uniform int tipo;uniform vec3 musgo;uniform float cuanto;
float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// Ruido periódico: n es el número de celdas por lado.
float rp(vec2 p,vec2 n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,n),b=mod(i+1.,n);return mix(mix(hz(a),hz(vec2(b.x,a.y)),f.x),mix(hz(vec2(a.x,b.y)),hz(b),f.x),f.y);}
float fp(vec2 u,vec2 n,float s){float r=0.,a=.5;for(int i=0;i<5;i++){r+=a*rp(u*n+s,n);n*=2.;a*=.5;s+=3.;}return r;}
// Celdas: x = distancia al borde, y = azar de la celda, z = distancia al centro.
vec3 ce(vec2 u,vec2 n,float j){vec2 p=u*n,i=floor(p),f=fract(p);float d=9.,e=9.,h=0.;vec2 m=vec2(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n);vec2 o=g+.5+(vec2(hz(c),hz(c+7.7))-.5)*j-f;float q=dot(o,o);if(q<d){d=q;m=o;h=hz(c+3.3);}}
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),c=mod(i+g,n);vec2 o=g+.5+(vec2(hz(c),hz(c+7.7))-.5)*j-f;if(dot(o-m,o-m)>1e-4)e=min(e,dot(.5*(o+m),normalize(o-m)));}
 return vec3(e,h,sqrt(d));}
float alto(vec2 u){
 float w=fp(u,vec2(4.,3.),1.);
 if(tipo==0){vec2 q=u+vec2((fp(u,vec2(3.,3.),5.)-.5)*.16+(fp(u,vec2(9.,12.),8.)-.5)*.035,0.);
  // Crestas alargadas que se unen y separan, con grietas finas atravesadas.
  vec3 k=ce(q,vec2(f1,max(1.,floor(f1*.28+.5))),.95);float g=smoothstep(-.02,.34,k.x+.10*(fp(u,vec2(22.,9.),6.)-.5));g=.25+.75*g;float t=smoothstep(.10,.0,abs(fract(q.y*f1*1.6+k.y*5.+(fp(u,vec2(12.,8.),3.)-.5)*1.4)-.5)-.02)*.22;
  return clamp(g*(.62+.24*k.y)-t*g+.26*(fp(u,vec2(30.,12.),4.)-.5)+.06,0.,1.);}
 if(tipo==1){vec2 q=u+(vec2(fp(u,vec2(5.),3.),fp(u,vec2(5.),8.))-.5)*.09;vec3 k=ce(q,vec2(f1,f1*f2),.92);float g=smoothstep(-.01,.15,k.x+.05*(fp(u,vec2(18.),6.)-.5));vec3 k2=ce(q+.37,vec2(f1*3.,f1*f2*2.),.9);return clamp(.12+g*(.46+.30*k.y+.14*smoothstep(0.,.12,k2.x))+.20*(fp(u,vec2(20.,34.),6.)-.5)*g,0.,1.);}
 if(tipo==2){return clamp(.62+.30*(fp(u,vec2(5.,14.),2.)-.5)+.12*(fp(u,vec2(28.,40.),7.)-.5)-.22*smoothstep(.62,.75,fp(u,vec2(3.,22.),12.)),0.,1.);}
 if(tipo==3){float a=fp(u,vec2(3.,30.),4.),l=smoothstep(.60,.72,a)*smoothstep(.35,.6,fp(u,vec2(9.,7.),21.));return clamp(.66-.45*l+.10*(fp(u,vec2(24.,60.),3.)-.5),0.,1.);}
 if(tipo==4){vec2 q=u+vec2((fp(u,vec2(4.,2.),5.)-.5)*.13,0.);float a=fp(q,vec2(f1*4.,2.),2.),b=1.-abs(fp(q,vec2(f1*1.5,1.),9.)*2.-1.),d=1.-abs(fp(q+.4,vec2(f1*5.,2.),5.)*2.-1.);return clamp(.42+a*.75-.42*pow(b,5.)-.24*pow(d,4.),0.,1.);}
 if(tipo==5){float y=u.y*f1+(fp(u,vec2(3.,2.),3.)-.5)*.35,r=abs(fract(y)-.5)*2.;return clamp(.72-.55*smoothstep(.80,1.,r)+.22*(fp(u,vec2(30.,8.),4.)-.5),0.,1.);}
 if(tipo==6){vec2 p=u*vec2(f1,floor(f1*f2+.5));vec2 d=vec2(p.x+p.y,p.x-p.y),f=fract(d)-.5,i=floor(d);float r=max(abs(f.x),abs(f.y)),z=hz(mod(vec2(i.x+i.y,i.x-i.y),vec2(f1*2.,floor(f1*f2+.5)*2.)));
  float a=1.-smoothstep(.34,.50,r);return clamp(.06+a*(.50+.40*smoothstep(.45,-.35,f.x-f.y))*(.80+.35*z)+.22*(fp(u,vec2(30.,30.),4.)-.5),0.,1.);}
 return clamp(.5+.9*(w-.5),0.,1.);}
void main(){vec2 e=vec2(px,0.);float h=alto(v),hx=alto(v+e)-alto(v-e),hy=alto(v+e.yx)-alto(v-e.yx);
 float g=fp(v,vec2(5.,4.),31.),k=fp(v,vec2(40.,40.),14.);vec3 c=mix(c1,c2,smoothstep(.12,.82,h+(k-.5)*.30));c=mix(c,c3,smoothstep(.46,.72,g+(h-.5)*.25)*.55);
 c*=.88+.42*k;float s=smoothstep(.0,.55,h);c*=mix(.52,1.08,s);
 float mu=smoothstep(.52,.66,fp(v,vec2(6.,5.),44.)+(k-.5)*.3)*cuanto;c=mix(c,musgo*(.6+.8*k),mu);
 vec3 n=normalize(vec3(-hx,-hy,px*22.));o0=vec4(sqrt(clamp(c,0.,1.)),mix(.45,1.,s));o1=vec4(n.xy*.5+.5,h,.5+.4*k);}`
// ---------- Suelos: tierra con hojarasca, pasto o piedras esparcidas de verdad y vistas desde arriba ----------
const V_SUELO = `in vec3 position;in vec3 normal;in vec2 uv;in vec4 color;in vec4 dato;uniform vec2 mueve;
out vec3 vP,vN,vC;out vec2 vQ;flat out vec4 vD;
void main(){vP=position;vN=normal;vC=color.rgb*color.rgb;vQ=uv;vD=vec4(dato.x,dato.yzw/255.);vec2 p=(position.xy+mueve)*2.-1.;gl_Position=vec4(p,.5-position.z*4.,1.);}`
// Lo que sale por un borde entra por el opuesto: el tapete se repite sin costura.
export function tapete(R, { base, dibuja, px = 1024, hondo = [-0.004, 0.03] }) {
  const fin = blanco(px, px, { repite: true, aniso: 8 }),
    t = mesa(px, px),
    b = base.col.map((x) => new Vector3(...tono(x))),
    fondo = material(TEJA, { c1: { value: b[0] }, c2: { value: b[1] }, c3: { value: b[2] || b[1] }, f1: { value: base.celdas ?? 6 }, f2: { value: base.razon ?? 1 }, px: { value: 1 / px }, tipo: { value: TIPO[base.tipo ?? 'tierra'] }, musgo: { value: new Vector3(...tono(base.musgo || '#5b6b32')) }, cuanto: { value: base.cubre ?? 0 } }, PLANO, { depthTest: false, depthWrite: false })
  const auto = R.autoClear
  R.setRenderTarget(t)
  R.setClearColor(0, 0)
  R.clear()
  R.autoClear = false
  cuadro.material = fondo
  R.render(teatro, camara)
  if (dibuja) {
    const M = new Malla()
    dibuja(M)
    const g = M.geometria(),
      m = material(FS, { hondo: { value: new Vector2(...hondo) }, mueve: { value: new Vector2() } }, V_SUELO),
      o = new Mesh(g, m),
      e = new Scene()
    o.frustumCulled = false
    e.add(o)
    for (const x of [0, 1, -1])
      for (const y of [0, 1, -1]) {
        m.uniforms.mueve.value.set(x, y)
        R.render(e, camara)
      }
    g.dispose()
  }
  R.autoClear = auto
  pasa(R, t, fin)
  return { color: fin.textures[0], normal: fin.textures[1], libera: () => fin.dispose() }
}
const TIPO = { fisurada: 0, placas: 1, lisa: 2, lenticelas: 3, fibrosa: 4, anillos: 5, bases: 6, tierra: 7 }
const cuadro = new Mesh(new PlaneGeometry(2, 2))
cuadro.frustumCulled = false
const teatro = new Scene()
teatro.add(cuadro)
export function corteza(R, k, talla = 512) {
  const t = blanco(talla, talla, { repite: true, aniso: 8 }),
    c = (k.col || ['#3d3227', '#7d6a55', '#8f8370']).map((x) => new Vector3(...tono(x))),
    m = material(TEJA, { c1: { value: c[0] }, c2: { value: c[1] }, c3: { value: c[2] || c[1] }, f1: { value: k.celdas ?? 6 }, f2: { value: k.razon ?? 0.6 }, px: { value: 1 / talla }, tipo: { value: TIPO[k.tipo] ?? 0 }, musgo: { value: new Vector3(...tono(k.musgo || '#5b6b32')) }, cuanto: { value: k.cubre ?? 0 } }, PLANO, { depthTest: false, depthWrite: false })
  cuadro.material = m
  R.setRenderTarget(t)
  R.render(teatro, camara)
  R.setRenderTarget(null)
  return { color: t.textures[0], normal: t.textures[1], libera: () => t.dispose() }
}
let vacia
export function blanca() {
  if (!vacia) {
    vacia = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
    vacia.needsUpdate = true
  }
  return vacia
}
