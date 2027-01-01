import { DataTexture, DoubleSide, FrontSide, GLSL3, HalfFloatType, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshLambertMaterial, NoBlending, OrthographicCamera, PlaneGeometry, RawShaderMaterial, Scene, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three'
import { RUIDO, TEJIDO, blanco, mesa, pasa } from './horno.js'
import { F_AMBIENTE, GRANO, aire, parcha } from './materia.js'

// Árboles lejanos: cada especie se retrata desde muchos ángulos y a la distancia es una sola carta
// que elige el retrato correcto. Miles de árboles cuestan lo mismo que uno cercano.
export const LADO = 6
// Hemisferio plegado en un cuadrado: (u, v) de 0 a 1 ↔ dirección con y ≥ 0.
const aDir = (u, v) => {
  const x = u * 2 - 1,
    y = v * 2 - 1,
    a = (x + y) / 2,
    b = (x - y) / 2
  return new Vector3(a, 1 - Math.abs(a) - Math.abs(b), b).normalize()
}
const V_BASE = `uniform mat4 projectionMatrix,modelViewMatrix;out vec2 vU;out vec3 vN;out vec4 vD;`
const V_FOL = `in vec3 position;in vec4 fuera,normal,uvH,vida;uniform float tam;uniform vec2 rejilla;uniform vec4 temporada,cuales;${V_BASE}
void main(){float cual=floor(vida.y*255.+.5),r=fract(uvH.w*11.01),t=1.;
 if(vida.w>.5)t=step(r,temporada.y);else if(cuales.y>=0.&&r<temporada.y)cual=cuales.y;else if(cuales.w>=0.&&fract(r*9.7+.3)<temporada.w)cual=cuales.w;else if(fract(r*5.3+.17)>temporada.x){if(cuales.z>=0.)cual=cuales.z;else t=0.;}
 vec3 p=position+fuera.xyz*tam*t;vU=(vec2(mod(cual,rejilla.x),floor(cual/rejilla.x))+(uvH.xy+.02)/1.04)/rejilla;vN=normal.xyz;vD=vec4(uvH.z,uvH.w,vida.z,max(vida.w,cual==cuales.y?1.:0.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`
const F_FOL = `precision highp float;in vec2 vU;in vec3 vN;in vec4 vD;uniform sampler2D atlas,atlasN;uniform vec4 temporada;uniform vec3 tinteA,tinteB;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
// El follaje fino se retrata por trama: conserva la densidad real de la copa aunque cada hoja mida menos de un pixel.
void main(){vec4 c=texture(atlas,vU);float uT=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy)+floor(vD.y*197.)*vec2(5.,3.),vec2(.06711056,.00583715))));if(c.a<.08+.62*uT)discard;vec3 a=c.rgb/c.a;a*=a;float l=dot(a,vec3(.3,.6,.1));
 vec3 oto=mix(tinteA,tinteB,fract(vD.y*3.1))*(.45+l*4.2);a=mix(a,oto,clamp(temporada.z*1.5-fract(vD.y*5.7)*.5,0.,1.)*(1.-vD.w));a*=mix(.86,1.14,fract(vD.y*8.3));float g=dot(a,vec3(.3,.6,.1));a=mix(mix(vec3(g),a,.80)*vec3(1.05,.95,.92),mix(vec3(g),a,.92)/(1.+g*1.15),vD.w);
 vec4 n=texture(atlasN,vU)/c.a;float h=vD.x*vD.x;o0=vec4(sqrt(a*mix(.5,1.,h)),1.);o1=vec4(normalize(vN)*.5+.5,n.z);}`
const V_MAD = `in vec3 position;in vec4 normal,vida;in vec2 uv;${V_BASE}
void main(){vU=uv;vN=normal.xyz;vD=vida;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const F_MAD = `precision highp float;in vec2 vU;in vec3 vN;in vec4 vD;uniform sampler2D pielC;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec4 c=texture(pielC,vU);o0=vec4(c.rgb*sqrt(mix(.45,1.,vD.w)*.74),1.);o1=vec4(normalize(vN)*.5+.5,0.);}`
const V_SOL = `in vec3 position;in vec4 normal,color,dato;in vec2 uv;in float verticilo;uniform vec4 temporada;out vec2 vU;out vec3 vN,vC;flat out vec4 vD;uniform mat4 projectionMatrix,modelViewMatrix;
void main(){float t=verticilo>179.5?step((verticilo-180.)/70.+.06,temporada.w):verticilo>99.5?step((verticilo-100.)/70.+.06,temporada.y):1.;vU=uv;vN=normal.xyz;vC=color.rgb*color.rgb;vD=vec4(dato.x,dato.yzw/255.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position*t,1.);}`
const F_SOL = `precision highp float;in vec2 vU;in vec3 vN,vC;flat in vec4 vD;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;${RUIDO}${TEJIDO}
void main(){vec3 c=vC,n=normalize(vN);vec2 r=vec2(0.);float t,b,s;tejido(vU,vD,c,r,t,b,s);o0=vec4(sqrt(clamp(c*s,0.,1.)),1.);o1=vec4(n*.5+.5,t*.4);}`
const cam = new OrthographicCamera()

export function retrato(R, E, { px = 128, variante = 0 } = {}) {
  const partes = E.partes.filter((p) => p.v === variante),
    p = partes.find((p) => p.l === 1) ?? partes[partes.length - 1],
    esc = new Scene(),
    tira = []
  let radio = 1,
    cy = 1
  if (p.follaje) {
    const q = p.follaje,
      m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: V_FOL, fragmentShader: F_FOL, side: DoubleSide, blending: NoBlending, uniforms: q.uniforms }),
      o = new Mesh(q.g, m)
    o.frustumCulled = false
    esc.add(o)
    tira.push(m)
    if (!q.g.boundingBox) q.g.computeBoundingBox()
  }
  if (p.madera) {
    const m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: V_MAD, fragmentShader: F_MAD, side: FrontSide, blending: NoBlending, uniforms: p.madera.uniforms }),
      o = new Mesh(p.madera.g, m)
    o.frustumCulled = false
    esc.add(o)
    tira.push(m)
    if (!p.madera.g.boundingBox) p.madera.g.computeBoundingBox()
  }
  if (p.solido) {
    const m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: V_SOL, fragmentShader: F_SOL, side: DoubleSide, blending: NoBlending, uniforms: p.solido.uniforms }),
      o = new Mesh(p.solido.g, m)
    o.frustumCulled = false
    esc.add(o)
    tira.push(m)
    if (!p.solido.g.boundingBox) p.solido.g.computeBoundingBox()
  }
  // Cubo que contiene la planta desde cualquier ángulo.
  const b = [p.follaje, p.madera, p.solido].filter(Boolean).map((q) => q.g.boundingBox),
    m = p.follaje ? p.follaje.uniforms.tam.value * 0.55 : 0,
    x = Math.max(...b.map((q) => Math.max(-q.min.x, q.max.x, -q.min.z, q.max.z))) + m,
    y1 = Math.max(...b.map((q) => q.max.y)) + m,
    y0 = Math.min(0, ...b.map((q) => q.min.y))
  cy = (y0 + y1) / 2
  radio = Math.hypot(x, (y1 - y0) / 2) * 0.96
  const fin = blanco(LADO * px, LADO * px)
  const dibuja = () => {
    const auto = R.autoClear,
      t = mesa(LADO * px, LADO * px)
    R.setRenderTarget(t)
    R.setClearColor(0, 0)
    R.clear()
    R.autoClear = false
    for (let j = 0; j < LADO; j++)
      for (let i = 0; i < LADO; i++) {
        const d = aDir((i + 0.5) / LADO, (j + 0.5) / LADO)
        Object.assign(cam, { left: -radio, right: radio, top: radio, bottom: -radio, near: 0.1, far: radio * 4 })
        cam.updateProjectionMatrix()
        cam.up.set(0, 1, 0)
        cam.position.set(0, cy, 0).addScaledVector(d, radio * 2)
        cam.lookAt(0, cy, 0)
        cam.updateMatrixWorld()
        t.viewport.set(i * px, j * px, px, px)
        t.scissor.set(i * px + 1, j * px + 1, px - 2, px - 2)
        t.scissorTest = true
        R.setRenderTarget(t)
        R.render(esc, cam)
      }
    t.scissorTest = false
    t.viewport.set(0, 0, t.width, t.height)
    R.autoClear = auto
    pasa(R, t, fin)
  }
  dibuja()
  return { t: fin, radio, cy, dibuja, libera: () => (fin.dispose(), tira.forEach((m) => m.dispose())) }
}

const plano = new PlaneGeometry(2, 2)
// Una carta por árbol. El ángulo se decide en el vértice y los retratos vecinos se mezclan por trama.
export function lejanos(E, ret, tope, tramo) {
  const uniforms = { foto: { value: ret.t.textures[0] }, fotoN: { value: ret.t.textures[1] }, medida: { value: new Vector2(ret.radio, ret.cy) }, tramo: { value: new Vector4(...tramo) }, solo: { value: new Vector2(-1, 1) }, cal: { value: new Vector4(...(E.sp.lejos || [1, 1, 1, 0.37])) },
    // Un tronco corto bajo un penacho recibe sol: no va a la sombra de una copa.
    alSol: { value: E.sp.roseta && E.sp.tronco ? 1 : 0 }, temporada: E.temporada }
  const m = new MeshLambertMaterial({ alphaToCoverage: true, side: DoubleSide })
  parcha(
    m,
    'lejano',
    uniforms,
    [
      [
        '#include <common>',
        `#include <common>
attribute vec4 ind;uniform vec2 medida,solo;uniform vec4 tramo;uniform vec3 ojo;uniform float lupa;varying vec3 vPl,vEj;varying vec2 vPs;varying vec2 vOct;varying float vFun;varying vec4 vInd;varying mat3 vGiro;`,
      ],
      ['#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);'],
      [
        '#include <begin_vertex>',
        `mat4 mI=modelMatrix*instanceMatrix;float eI=length(mI[1].xyz);vec3 oI=mI[3].xyz;vec3 cI=oI+vec3(0.,medida.y*eI,0.);vec3 ve=normalize(ojo-cI);ve.y=max(ve.y,.03);ve=normalize(ve);
 vec3 rI=normalize(cross(vec3(0.,1.,0.),ve)),uI=cross(ve,rI);vec3 pI=(rI*position.x+uI*position.y)*medida.x;vPs=position.xy;
 mat3 gI=mat3(mI[0].xyz/eI,mI[1].xyz/eI,mI[2].xyz/eI);vGiro=gI;vPl=transpose(gI)*pI/medida.x;vec3 dO=transpose(gI)*ve;vEj=dO;dO/=abs(dO.x)+dO.y+abs(dO.z);vOct=vec2(dO.x+dO.z,dO.x-dO.z)*.5+.5;
 float dI=distance(oI,ojo)*lupa/eI;if(ind.z==solo.x)dI*=solo.y;vFun=smoothstep(tramo.x,mix(tramo.x,tramo.y,.5),dI);vInd=ind;vec3 transformed=transpose(gI)*(pI+vec3(0.,medida.y,0.))+transpose(gI)*ve*medida.x*.35;`,
      ],
    ],
    [
      [
        '#include <common>',
        `#include <common>
${F_AMBIENTE}${GRANO}uniform sampler2D foto,fotoN;uniform vec2 medida;uniform vec4 cal,temporada;uniform float muestras,alSol;varying vec3 vPl,vEj;varying vec2 vPs;varying vec2 vOct;varying float vFun;varying vec4 vInd;varying mat3 vGiro;
float trama(vec2 p){p=floor(p);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 desdeOct(vec2 q){q=q*2.-1.;float a=(q.x+q.y)*.5,b=(q.x-q.y)*.5;return normalize(vec3(a,1.-abs(a)-abs(b),b));}`,
      ],
      [
        '#include <map_fragment>',
        `float veL=vFun*vInd.w;if(veL<.999)veL=floor(veL*muestras+trama(gl_FragCoord.xy))/muestras;if(veL<=0.)discard;vec2 gL=clamp(vOct*${LADO}.-.5,vec2(0.),vec2(${LADO - 1}.)),iL=min(floor(gL),vec2(${LADO - 2}.)),fL=smoothstep(.35,.65,gL-iL);
 vec2 gx=dFdx(vPl.xy+vPl.zz)/${LADO * 2}.,gy=dFdy(vPl.xy+vPl.zz)/${LADO * 2}.;vec4 cA=vec4(0.);vec2 qL=vec2(0.);float mejor=-1.;
 // Mezcla de las cuatro vistas vecinas: la copa gira sin saltos ni punteado.
 for(int k=0;k<4;k++){vec2 e=vec2(float(k&1),float(k>>1)),i=iL+e;float w=mix(1.-fL.x,fL.x,e.x)*mix(1.-fL.y,fL.y,e.y);if(w<.02)continue;
  vec3 dL=desdeOct((i+.5)/${LADO}.),rL=normalize(cross(vec3(0.,1.,0.),dL)),uL=cross(dL,rL);vec2 pL=vec2(dot(vPl,rL),dot(vPl,uL))*.5+.5;if(any(lessThan(pL,vec2(.01)))||any(greaterThan(pL,vec2(.99))))continue;
  vec2 q=(i+pL)/${LADO}.;cA+=textureGrad(foto,q,gx,gy)*w;if(w>mejor){mejor=w;qL=q;}}
 if(mejor<0.)discard;// El grano sigue a la pantalla en octavas: de dos a cinco pixeles por mancha, del tamaño de un manojo de hojas.
 vec2 qG=vPs*medida.x*40.+vInd.x*97.;float gnL=grano(qG),gnA=1.-clamp(1.-temporada.x-temporada.y,0.,1.);cA.a+=(gnL-.5)*.5*gnA*smoothstep(.02,.2,cA.a)*(1.-smoothstep(.9,1.,cA.a)*.5);float aA=(cA.a-cal.w)/min(max(fwidth(vPl.y)*2.2,.18),cal.w*1.9)+.5;// Sin hojas, las varas finas se ven como una bruma de ramas y no como puntos.
 float dS=clamp(1.-temporada.x-temporada.y,0.,1.);aA=mix(aA,cA.a*cA.a*1.05,dS*.95);if(aA<.04)discard;diffuseColor.a=clamp(aA,0.,1.)*veL;
 vec3 alb=cA.rgb/max(cA.a,.02);alb*=alb*mix(vec3(.93,.98,.90),vec3(1.09,1.03,1.02),vInd.x);diffuseColor.rgb=alb*cal.rgb*mix(1.,mix(.48,1.5,smoothstep(.2,.8,gnL)),gnA*.8);// Donde la mejor vista no tiene copa, la normal sale de una copa redonda.
 float aN=textureGrad(foto,qL,gx,gy).a;vec3 pS=normalize(vPl+vEj*sqrt(max(0.,1.-dot(vPl,vPl)))+vec3(0.,.55,0.));vec4 nA=mix(vec4(pS*.5+.5,.4),textureGrad(fotoN,qL,gx,gy)/max(aN,.02),smoothstep(.04,.30,aN));nA=mix(nA,vec4(pS*.5+.5,0.),dS*.88);diffuseColor.rgb*=1.-.16*dS;float leS=alSol*(1.-smoothstep(.02,.12,nA.w));diffuseColor.rgb*=1.+1.5*leS;`,
      ],
      ['#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(mat3(viewMatrix)*(vGiro*(nA.xyz*2.-1.)));'],
      [
        '#include <lights_fragment_begin>',
        `#include <lights_fragment_begin>
 {float nl=dot(normal,directLight.direction);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.2,1.3,.5)*nA.w*clamp(-nl*.75+.35,0.,1.)*.19;
  // La copa se da sombra a sí misma: el lado contrario al sol queda más oscuro.
  float lS=smoothstep(-.35,.75,dot(normalize(mat3(viewMatrix)*(vGiro*pS)),directLight.direction));lS=mix(lS,max(lS,smoothstep(-.3,.6,dot(normal,directLight.direction))),leS);
  reflectedLight.directDiffuse*=mix(.22,1.28,lS);}irradiance+=ambiente(normal)*.86;`,
      ],
    ],
  )
  const g = plano.clone(),
    ind = new InstancedBufferAttribute(new Float32Array(tope * 4), 4)
  g.setAttribute('ind', ind)
  const o = new InstancedMesh(g, m, tope)
  o.frustumCulled = false
  o.receiveShadow = false
  o.count = 0
  o.userData = { ind, uniforms }
  return o
}
