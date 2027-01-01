import { Color, DataTexture, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshDepthMaterial, MeshLambertMaterial, MeshPhysicalMaterial, RGBADepthPacking, RedFormat, RepeatWrapping, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three'
import { semilla } from './base.js'
import { RUIDO, TEJIDO } from './horno.js'

// Materiales vivos: follaje, madera y tejidos cercanos. Comparten reloj, viento y posición del ojo.
export const aire = {
  tiempo: { value: 0 },
  viento: { value: 1 },
  // Qué tan fina se lee la textura de las hojas. De lado y caminando conviene menos, para que los foliolos no centelleen.
  nitido: { value: -0.9 },
  sacude: { value: new Vector4(0, 0, 1, 0) }, // x, z, radio y fuerza: el árbol del que come un animal
  ojo: { value: new Vector3() },
  // Luz ambiente en dos colores: la que baja del cielo y la que rebota del suelo.
  cieloA: { value: new Color(1, 1, 1) },
  sueloA: { value: new Color(0.4, 0.4, 0.3) },
  // Muestras por pixel de la imagen en la que se pinta. Las avisa cada lente.
  muestras: { value: 1 },
  // Mayor que uno: el bosque cuenta como si estuviera más lejos y se dibuja con menos detalle.
  lupa: { value: 1 },
  granoT: { value: null },
}
let comun = () => {}
// Cada página puede sumar sus propios uniformes de luz (por ejemplo, la sombra de las copas).
export const alCompilar = (f) => (comun = f)

// Grano de hojas: cuando una hoja mide menos que un pixel, su promedio parece pincelada de acuarela. Este ruido va pegado
// a la rama y cambia de octava con la distancia, así la copa conserva hojas sueltas, huecos y sombra entre ellas.
// Cada nivel de la textura trae su propio ruido, con todo su contraste: una sola lectura da la octava correcta.
export const GRANO = `
uniform sampler2D granoT;
float grano(vec2 q){return texture2D(granoT,q/512.,1.35).r;}
`
function ruidoPorOctavas(n = 512) {
  const r = semilla(77), m = []
  for (let w = n; w >= 1; w >>= 1) m.push({ width: w, height: w, data: Uint8Array.from({ length: w * w }, () => (w < 4 ? 128 : 255 * r())) })
  const t = new DataTexture(m[0].data, n, n, RedFormat, UnsignedByteType)
  Object.assign(t, { mipmaps: m, generateMipmaps: false, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, needsUpdate: true })
  return t
}
const TRAMA = `
float trama(vec2 p){p=floor(p);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`
// Desvanecido entre niveles de detalle: dos versiones del mismo árbol usan pixeles complementarios.
// ind = [azar, crecimiento, número, qué tanto se ve]. Lo último baja a cero cuando la copa tapa lo que se mira, y hasta −1
// cuando estorba a la planta elegida: entonces se van también el pie del tronco y la sombra.
const V_TRAMO = `uniform vec4 tramo;uniform vec2 solo;uniform vec3 ojo;uniform float lupa;attribute vec4 ind;varying vec3 vTramo;varying vec4 vInd;varying float vPegada;
// Lo que queda pegado a la cámara se desvanece: nada tapa la vista de golpe.
void midePegada(vec3 p,float a,float b){vPegada=smoothstep(a,b,distance(p,ojo));}
float azV(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void mideTramo(vec3 o,float esc){float d=distance(o,ojo)*lupa/max(esc,.001);if(ind.z==solo.x)d*=solo.y;// Primero entra el nivel nuevo completo y después sale el viejo: nunca quedan huecos.
 vTramo.x=tramo.y>0.?smoothstep(tramo.x,mix(tramo.x,tramo.y,.5),d):1.;vTramo.y=1.-smoothstep(mix(tramo.z,tramo.w,.5),tramo.w,d);vTramo.z=ind.w;vInd=ind;}
`
const F_TRAMO = `
varying vec3 vTramo;varying vec4 vInd;varying float vPegada;${TRAMA}
// Lo que se desvanece pierde muestras de cada pixel, no pixeles completos: con cuatro muestras se funde sin punteado.
uniform float muestras;float velo=1.;
void cortaTramo(){float f=vTramo.x*vTramo.y*vTramo.z*vPegada;if(f<.999)velo=floor(f*muestras+trama(gl_FragCoord.xy))/muestras;if(velo<=0.)discard;}
void cortaTramoS(){float t=trama(gl_FragCoord.xy);if(t>=vTramo.y||t<1.-vTramo.x||t<-vInd.w)discard;}
`
const VIENTO = `uniform float tiempo,viento;uniform vec2 porte;uniform vec4 sacude;
vec3 mece(vec3 p,vec3 o,float hoja,float az){float h=clamp(p.y/porte.x,0.,1.2),f=dot(o.xz,vec2(.045,.062)),r=.55+.45*sin(tiempo*.31+f*1.7);
 float a=viento*r*porte.y*porte.x*h*h;
 vec3 d=vec3(sin(tiempo*.9+f*9.)+.4*sin(tiempo*2.3+f*21.),0.,.7*sin(tiempo*.7+f*13.+1.))*a;
 d+=hoja*viento*vec3(sin(tiempo*2.6+az*40.+p.x),.7*sin(tiempo*3.1+az*61.+p.z),sin(tiempo*2.2+az*23.+p.y))*(.35+.65*r);
 // Alguien jala las ramas de este árbol.
 if(sacude.w>0.){vec2 q=o.xz-sacude.xy;float w=sacude.w*step(dot(q,q),sacude.z*sacude.z);d+=w*(hoja*4.+h*.10)*vec3(sin(tiempo*7.+az*9.+p.y),.6*sin(tiempo*8.3+az*21.),cos(tiempo*6.1+az*13.));}
 return d;}
`
// Se leen al compilar: así cada página puede enlazar su propio reloj.
// solo: el número de la planta elegida y cuánto se le acorta la distancia. Ella sola se ve con más detalle, no toda su especie.
const u = (extra) => ({ ...extra, solo: { value: new Vector2(-1, 1) } })
const comunes = ['nitido', 'tiempo', 'viento', 'sacude', 'ojo', 'cieloA', 'sueloA', 'muestras', 'lupa', 'granoT']
export const F_AMBIENTE = `uniform vec3 cieloA,sueloA;
vec3 ambiente(vec3 n){float y=dot(n,viewMatrix[1].xyz)*.5+.5;return mix(sueloA,cieloA,y*y*(3.-2.*y));}
`

// La sombra lleva su propio tramo: puede venir de otro nivel de detalle que el que se ve.
const aparte = (u) => ({ ...u, tramo: { value: u.tramo.value.clone() }, solo: { value: u.solo.value.clone() } })
export function parcha(m, clave, uniforms, vert, frag) {
  m.onBeforeCompile = (s) => {
    comun(s)
    aire.granoT.value ??= ruidoPorOctavas()
    for (const k of comunes) s.uniforms[k] = aire[k]
    Object.assign(s.uniforms, uniforms)
    for (const [a, b] of vert) {
      if (!s.vertexShader.includes(a)) console.warn('sin ancla (vértice)', clave, a)
      s.vertexShader = s.vertexShader.replace(a, () => b)
    }
    for (const [a, b] of frag) {
      if (!s.fragmentShader.includes(a)) console.warn('sin ancla (fragmento)', clave, a)
      s.fragmentShader = s.fragmentShader.replace(a, () => b)
    }
  }
  m.customProgramCacheKey = () => clave
  m.uniforms = uniforms
  m.parche = [clave, vert, frag]
  return m
}
// El mismo material con su propio alcance: para dos grupos de una especie que cambian de detalle a distancias distintas.
export const gemelo = (m) => parcha(m.clone(), m.parche[0], aparte(m.uniforms), m.parche[1], m.parche[2])

// ---------- Follaje ----------
// temporada: x = cuánta hoja hay, y = floración, z = otoño, w = fruto
const V_HOJA = `attribute vec4 fuera;attribute vec4 vida;uniform float tam,crece;uniform vec2 rejilla,pega;uniform vec4 temporada;uniform vec4 cuales;varying vec2 vHoja;varying vec4 vDato;varying vec3 vLado;
${V_TRAMO}${VIENTO}
vec3 hojaPunto(vec4 q,out float cual,out float talla){
 // El azar q.w es el mismo en toda la carta: si cada esquina decidiera por su lado, una flor a medio abrir se estiraría sin fin.
 float cr=crece*ind.y,nace=smoothstep(vida.x*.92-.02,vida.x*.92+.13,cr*1.07);
 cual=floor(vida.y*255.+.5);float r=fract(q.w*11.01);talla=nace;
 if(vida.w>.5){if(r>=temporada.y)talla=0.;return talla<.002?vec3(1e5):position+fuera.xyz*tam*talla;}
 bool fl=cuales.y>=0.&&r<temporada.y,fr=cuales.w>=0.&&fract(r*9.7+.3)<temporada.w;
 // En los meses con flor y fruto a la vez se ven los dos: la mayoría de las cartas lleva fruto.
 if(fl&&!(fr&&fract(r*3.1+ind.x)<.7))cual=cuales.y;else if(fr)cual=cuales.w;
 else if(fract(r*5.3+.17)>temporada.x){if(cuales.z>=0.)cual=cuales.z;else talla=0.;}
 // Lo que no ha nacido o ya cayó se saca de la vista: plegado en su rama dejaba motitas.
 return talla<.002?vec3(1e5):position+fuera.xyz*tam*talla;}
`
const V_HOJA_FIN = `
#ifdef USE_INSTANCING
 mat4 mIns=modelMatrix*instanceMatrix;vec3 oIns=mIns[3].xyz;float eIns=length(instanceMatrix[1].xyz);
#else
 mat4 mIns=modelMatrix;vec3 oIns=mIns[3].xyz;float eIns=1.;
#endif
 float cualH,tallaH;vec4 qH=uv4;vec3 transformed=hojaPunto(qH,cualH,tallaH);transformed+=mece(transformed,oIns,.016*tam,vida.z);
 mideTramo(oIns,eIns);midePegada((mIns*vec4(position,1.)).xyz,pega.x*eIns,pega.y*eIns+.1);
 vec2 cH=vec2(mod(cualH,rejilla.x),floor(cualH/rejilla.x));vHoja=(cH+(qH.xy+.02)/1.04)/rejilla;vDato=vec4(qH.z,qH.w,vida.z,max(vida.w,cualH==cuales.y?.8:0.));
`
const RELIEVE_CARTA = `
 vec3 aP=dFdx(-vViewPosition),bP=dFdy(-vViewPosition);vec2 sU=dFdx(vHoja),tU=dFdy(vHoja);vec3 uP=cross(bP,normal),wP=cross(normal,aP);vec3 tT=uP*sU.x+wP*tU.x,bT=uP*sU.y+wP*tU.y;float mT=max(dot(tT,tT),dot(bT,bT));
 if(mT>1e-20){mT=inversesqrt(mT);normal=normalize(normal+(tT*nCarta.x+bT*nCarta.y)*mT*relieveC);}
`
// Luz que atraviesa la hoja y brillo de la cutícula.
const LUZ_HOJA = `
 {vec3 L=directLight.direction,lc=directLight.color*RECIPROCAL_PI;float nl=dot(normal,L),at=clamp(-nl*.75+.35,0.,1.),vl=pow(clamp(dot(-geometryViewDir,L),0.,1.),3.);
 vec3 cT=diffuseColor.rgb*mix(vec3(1.),mix(pasa,vec3(1.16,1.,1.08),esFlor),trH);reflectedLight.directDiffuse+=lc*cT*trH*(at*.42+vl*.60)*PI*.45;
 vec3 H=normalize(L+geometryViewDir);reflectedLight.directDiffuse+=directLight.color*pow(max(dot(normal,H),0.),mix(9.,46.,brH))*brH*.030*step(0.,nl);}
`
export function follaje({ cartas, tam, porte, columnas = 2, filas = 1, tramo = [0, 0, 1e9, 1e9], cuales = [0, -1, -1, -1], plana = false, relieve = 0.7, pasa = [1.25, 1.35, 0.42], temporada, tinte, crece, clave = '' }) {
  const uniforms = u({
    atlas: { value: cartas.color },
    atlasN: { value: cartas.normal },
    tam: { value: tam },
    // Una mata chica no estorba: se deja ver hasta muy cerca. Una rama entera sí se aparta.
    pega: { value: clave === 'm' ? new Vector2(tam * 0.1, tam * 0.3) : new Vector2(tam * 0.35, tam * 1.5 + 0.2) },
    porte: { value: new Vector2(...porte) },
    rejilla: { value: new Vector2(columnas, filas) },
    tramo: { value: new Vector4(...tramo) },
    cuales: { value: new Vector4(...cuales) },
    temporada: temporada || { value: new Vector4(1, 0, 0, 0) },
    tinteA: { value: new Vector3(1, 1, 1) },
    tinteB: { value: new Vector3(1, 1, 1) },
    crece: crece || { value: 1 },
    pasa: { value: new Vector3(...pasa) },
    relieveC: { value: relieve },
    ...(tinte || {}),
  })
  const m = new MeshLambertMaterial({ side: DoubleSide, alphaToCoverage: true })
  const corte = `${F_AMBIENTE}uniform float nitido;uniform sampler2D atlas,atlasN;uniform vec4 temporada;uniform vec3 tinteA,tinteB,pasa;uniform float relieveC;varying vec2 vHoja;varying vec4 vDato;
${F_TRAMO}
// El promedio de los mapas pequeños adelgaza las hojas; se compensa según qué tan lejos se ve.
float nivelH(vec2 q){vec2 t=vec2(textureSize(atlas,0)),a=dFdx(q)*t,b=dFdy(q)*t;return .5*log2(max(max(dot(a,a),dot(b,b)),1e-8));}
${GRANO}`
  parcha(
    m,
    'follaje' + (plana ? 1 : 0) + clave,
    uniforms,
    [
      ['#include <common>', '#include <common>\n#define uv4 uvH\nattribute vec4 uvH;\n' + V_HOJA],
      ['#include <begin_vertex>', V_HOJA_FIN],
    ],
    [
      ['#include <common>', '#include <common>\n' + corte],
      [
        '#include <map_fragment>',
        `cortaTramo();vec4 cA=texture2D(atlas,vHoja,nitido);float nvH=nivelH(vHoja),aA=cA.a*(1.+max(0.,nvH)*${plana ? '.34' : '.12'}),gnF=smoothstep(.3,1.7,nvH)*step(vDato.w,.5)*${plana ? '.35' : '1.'},gnH=.5;if(gnF>.01){gnH=grano(vHoja*vec2(textureSize(atlas,0))+floor(vDato.y*211.)*7.);aA+=(gnH-.52)*.85*gnF*step(.05,cA.a);}aA=(aA-.5)/max(fwidth(aA),.0001)+.5;if(aA<.02)discard;${plana ? '' : 'vec3 gC=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(vDato.w<.9)aA=min(aA,1.)*smoothstep(.09,.27,abs(dot(normalize(gC),normalize(vViewPosition))));if(aA<.04)discard;'}diffuseColor.a=clamp(aA,0.,1.)*velo;
 // La muestra nítida se compara con el promedio de su rama: así cada hoja se separa de la de atrás.
 vec3 alb=cA.rgb/max(cA.a,.02);alb*=alb;vec4 cM=texture2D(atlas,vHoja,3.);vec3 mM=cM.rgb/max(cM.a,.02);alb=max(alb*.4,mix(mM*mM,alb,1.65));alb*=mix(1.,mix(.42,1.55,smoothstep(.18,.82,gnH)),gnF*.85);float esFlor=step(.5,vDato.w),lumH=dot(alb,vec3(.3,.6,.1));
 vec3 oto=mix(tinteA,tinteB,fract(vDato.y*3.1+vInd.x*2.3))*(.45+lumH*4.2);alb=mix(alb,oto,clamp(temporada.z*1.5-fract(vDato.y*5.7+vInd.x)*.5,0.,1.)*(1.-esFlor));
 alb*=mix(.93,1.07,fract(vDato.y*8.3))*mix(vec3(.93,.98,.90),vec3(1.09,1.03,1.02),vInd.x);// El verde real es más apagado de lo que uno recuerda.
 float grH=dot(alb,vec3(.3,.6,.1));alb=mix(mix(vec3(grH),alb,.80)*vec3(1.05,.95,.92),mix(vec3(grH),alb,.92)/(1.+grH*1.15),esFlor);diffuseColor.rgb=alb;`,
      ],
      ['#include <normal_fragment_begin>', plana ? 'float faceDirection=gl_FrontFacing?1.:-1.;vec3 normal=normalize(vNormal)*faceDirection;' : 'float faceDirection=1.;vec3 normal=normalize(vNormal);'],
      ['#include <normal_fragment_maps>', 'vec4 nA=texture2D(atlasN,vHoja,nitido);nA/=max(cA.a,.02);vec2 nCarta=nA.xy*2.-1.;float trH=nA.z,brH=nA.w;' + RELIEVE_CARTA],
      [
        '#include <lights_fragment_begin>',
        '#include <lights_fragment_begin>\n' + LUZ_HOJA + 'float luzH=vDato.x*vDato.x;reflectedLight.directDiffuse*=mix(.45,1.,luzH)*mix(1.,.74,esFlor);vec3 rbH=mix(diffuseColor.rgb*3.+vec3(.02,.05,.0),vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*1.5+diffuseColor.rgb*.6,esFlor);vec3 amH=ambiente(normal);amH=mix(amH,vec3(dot(amH,vec3(.3,.6,.1)))*vec3(1.04,1.,1.02)*.88,esFlor*.8);irradiance+=amH*mix(.40,1.,luzH)+rbH*directionalLights[0].color*.085*(1.3-luzH);',
      ],
    ],
  )
  // Sombra con la misma silueta y el mismo viento.
  const d = new MeshDepthMaterial({ side: DoubleSide, depthPacking: RGBADepthPacking })
  parcha(
    d,
    'follajeS' + clave,
    aparte(uniforms),
    [
      ['#include <common>', '#include <common>\n#define uv4 uvH\nattribute vec4 uvH;\n' + V_HOJA],
      ['#include <begin_vertex>', V_HOJA_FIN],
    ],
    [
      ['#include <common>', '#include <common>\nuniform sampler2D atlas;varying vec2 vHoja;' + F_TRAMO],
      ['#include <map_fragment>', 'cortaTramoS();if(texture2D(atlas,vHoja,-.5).a<.42)discard;'],
    ],
  )
  return { m, d, uniforms }
}

// ---------- Madera ----------
export function madera({ corteza, porte, tramo = [0, 0, 1e9, 1e9], crece, conEje = false, liquen = 0, clave = '' }) {
  const uniforms = u({
    pielC: { value: corteza.color },
    pielN: { value: corteza.normal },
    porte: { value: new Vector2(...porte) },
    tramo: { value: new Vector4(...tramo) },
    crece: crece || { value: 1 },
    liquen: { value: liquen },
  })
  const V = `attribute vec4 vida;${conEje ? 'attribute vec3 eje;' : ''}uniform float crece;varying vec2 vPiel;varying vec4 vMad;varying vec3 vMundo;varying float vAlto;
${V_TRAMO}${VIENTO}`
  const fin = `
#ifdef USE_INSTANCING
 vec3 oIns=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float eIns=length(instanceMatrix[1].xyz);
#else
 vec3 oIns=modelMatrix[3].xyz;float eIns=1.;
#endif
 vec3 transformed=position;
 ${conEje ? 'float cr=crece*ind.y,nace=smoothstep(vida.x-.02,vida.x+.30,cr*1.32)*(.3+.7*cr);transformed=mix(eje,position,nace);' : ''}
 transformed+=mece(transformed,oIns,0.,0.);mideTramo(oIns,eIns);midePegada(oIns,-1.,0.);vTramo.z=max(ind.w,(1.-smoothstep(.1,1.5,(position.y+length(position.xz)*.5)*eIns))*clamp(1.+ind.w,0.,1.));// Del árbol que se aparta queda el pie del tronco, para saber que ahí está.
 vPiel=uv;vMad=vida;${conEje ? 'vMad.y=nace;' : ''}vMundo=(modelMatrix*vec4(transformed,1.)).xyz;vAlto=position.y*eIns;
`
  const m = parcha(
    new MeshLambertMaterial({ side: FrontSide, alphaToCoverage: true }),
    'madera' + (conEje ? 1 : 0) + clave,
    uniforms,
    [
      ['#include <common>', '#include <common>\n' + V],
      ['#include <begin_vertex>', fin],
    ],
    [
      ['#include <common>', '#include <common>\n' + F_AMBIENTE + 'uniform sampler2D pielC,pielN;uniform float liquen;varying vec2 vPiel;varying vec4 vMad;varying vec3 vMundo;varying float vAlto;' + F_TRAMO + RUIDO],
      [
        '#include <map_fragment>',
        `${conEje ? 'if(vMad.y<.004)discard;' : ''}cortaTramo();vec4 cA=texture2D(pielC,vPiel);vec3 alb=cA.rgb*cA.rgb;float aoM=cA.a;alb*=mix(.82,1.12,vInd.x);
 // La corteza envejece: manchas grandes, escurrimientos de lluvia y tierra salpicada al pie.
 {float gr=fb(vMundo.xz*.55+vMundo.y*vec2(.21,.17)),es=ru(vec2(atan(vMundo.x*3.1,vMundo.z*3.1)*9.+vMundo.x*2.3,vMundo.y*.35+vMundo.z*2.1));alb*=mix(.62,1.16,smoothstep(.25,.68,gr))*mix(.80,1.05,es);alb=mix(alb,alb*vec3(.62,.60,.46),(1.-smoothstep(.0,.9,vAlto))*.75);}
 float lq=smoothstep(.55,.75,ru(vMundo.xz*1.7+vMundo.y*vec2(1.3,.9)))*liquen;alb=mix(alb,vec3(.115,.150,.060)*(.6+cA.a),lq*.7);diffuseColor=vec4(alb,velo);`,
      ],
      ['#include <normal_fragment_maps>', 'vec4 nA=texture2D(pielN,vPiel);vec2 nCarta=nA.xy*2.-1.;float relieveC=.95;vec2 vHoja=vPiel;' + RELIEVE_CARTA],
      ['#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nfloat oc=aoM*mix(.45,1.,vMad.w);irradiance+=ambiente(normal);irradiance*=oc;reflectedLight.directDiffuse*=mix(.6,1.,aoM);'],
    ],
  )
  const d = parcha(
    new MeshDepthMaterial({ depthPacking: RGBADepthPacking }),
    'maderaS' + (conEje ? 1 : 0) + clave,
    aparte(uniforms),
    [
      ['#include <common>', '#include <common>\n' + V],
      ['#include <begin_vertex>', fin],
    ],
    [
      ['#include <common>', '#include <common>\n' + (conEje ? 'varying vec4 vMad;' : '') + F_TRAMO],
      ['#include <map_fragment>', (conEje ? 'if(vMad.y<.004)discard;' : '') + 'cortaTramoS();'],
    ],
  )
  return { m, d, uniforms }
}

// ---------- Cuerpos: cactus, magueyes, flores y frutos con volumen, repetidos por todo el jardín ----------
// verticilo guarda la época: 100-169 solo en flor, 180-249 solo con fruto, 10-95 momento de la vida en que nace.
const V_EPOCA = `attribute vec4 dato;attribute float verticilo;uniform float crece;uniform vec4 temporada;
float epoca(float cr){if(verticilo>179.5)return smoothstep(0.,.12,temporada.w-(verticilo-180.)/70.)*smoothstep(.45,.75,cr);if(verticilo>99.5)return smoothstep(0.,.12,temporada.y-(verticilo-100.)/70.)*smoothstep(.4,.7,cr);if(verticilo>9.5)return smoothstep(0.,.22,cr*1.25-(verticilo-10.)/85.);return 1.;}
`
export function solido({ porte, tramo = [0, 0, 1e9, 1e9], temporada, crece, conEje = false }) {
  const uniforms = u({ porte: { value: new Vector2(...porte) }, tramo: { value: new Vector4(...tramo) }, crece: crece || { value: 1 }, temporada: temporada || { value: new Vector4(1, 0, 0, 0) } }),
    V = `${conEje ? 'attribute vec3 eje;' : ''}varying vec2 vQ;flat varying vec4 vDt;
${V_EPOCA}${V_TRAMO}${VIENTO}`,
    fin = `
#ifdef USE_INSTANCING
 vec3 oIns=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float eIns=length(instanceMatrix[1].xyz);
#else
 vec3 oIns=modelMatrix[3].xyz;float eIns=1.;
#endif
 float crS=crece*ind.y,epS=epoca(crS);vec3 transformed=${conEje ? 'mix(eje,position,epS)' : 'position*step(.5,epS)'};transformed*=mix(.04,1.,crS);
 transformed+=mece(transformed,oIns,0.,0.);mideTramo(oIns,eIns);midePegada(oIns,-1.,0.);vQ=uv;vDt=vec4(dato.x,dato.yzw/255.);
`,
    m = parcha(
      new MeshLambertMaterial({ side: DoubleSide, vertexColors: true, alphaToCoverage: true }),
      'solido' + (conEje ? 1 : 0),
      uniforms,
      [
        ['#include <common>', '#include <common>\n' + V],
        ['#include <begin_vertex>', fin],
        ['#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=color.rgb*color.rgb;'],
      ],
      [
        ['#include <common>', '#include <common>\n' + F_AMBIENTE + 'varying vec2 vQ;flat varying vec4 vDt;' + F_TRAMO + RUIDO + TEJIDO],
        ['#include <color_fragment>', 'cortaTramo();vec3 alb=vColor.rgb;vec2 rel=vec2(0.);float trH,brH,soH;tejido(vQ,vDt,alb,rel,trH,brH,soH);diffuseColor=vec4(alb*mix(.94,1.06,vInd.x),velo);vec3 pasa=vDt.x==3.?vec3(1.25,1.1,1.1):vec3(1.2,1.25,.55);'],
        ['#include <normal_fragment_maps>', 'normal=relieve(-vViewPosition,normal,vQ,rel*faceDirection);'],
        [
          '#include <lights_fragment_begin>',
          `#include <lights_fragment_begin>
 {vec3 L=directLight.direction,H=normalize(L+geometryViewDir);float nl=dot(normal,L),at=clamp(-nl*.8+.30,0.,1.),vl=pow(clamp(dot(-geometryViewDir,L),0.,1.),4.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*mix(vec3(1.),pasa,trH)*trH*(at*.40+vl*.5)*.30;
 reflectedLight.directDiffuse+=directLight.color*pow(max(dot(normal,H),0.),mix(12.,70.,brH))*brH*.035*step(0.,nl);}irradiance+=ambiente(normal);irradiance*=soH;`,
        ],
      ],
    ),
    d = parcha(
      new MeshDepthMaterial({ side: DoubleSide, depthPacking: RGBADepthPacking }),
      'solidoS' + (conEje ? 1 : 0),
      aparte(uniforms),
      [
        ['#include <common>', '#include <common>\n' + V],
        ['#include <begin_vertex>', fin],
      ],
      [
        ['#include <common>', '#include <common>\n' + F_TRAMO],
        ['#include <map_fragment>', 'cortaTramoS();'],
      ],
    )
  return { m, d, uniforms }
}

// ---------- Tejido cercano: hojas, flores y frutos que se miran a unos centímetros ----------
export function tejido({ abre, clave = '', brillo = 1 } = {}) {
  const uniforms = u({ abre: abre || { value: new Vector4(0, 0, 0, 0) }, resalta: { value: -1 }, brilloT: { value: brillo } })
  const V = `attribute vec4 dato;attribute float verticilo;uniform vec4 abre;varying vec2 vQ;flat varying vec4 vDt;varying vec3 vPos;flat varying float vVer;`
  const m = parcha(
    new MeshPhysicalMaterial({ side: DoubleSide, vertexColors: true, roughness: 0.6, sheen: 0 }),
    'tejido' + clave,
    uniforms,
    [
      ['#include <common>', '#include <common>\n' + V],
      ['#include <begin_vertex>', 'vec3 transformed=position;vQ=uv;vDt=vec4(dato.x,dato.yzw/255.);vVer=verticilo;'],
      ['#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=color.rgb*color.rgb;'],
    ],
    [
      ['#include <common>', '#include <common>\nuniform float resalta,brilloT;varying vec2 vQ;flat varying vec4 vDt;flat varying float vVer;\n' + RUIDO + TEJIDO],
      ['#include <color_fragment>', 'vec3 alb=vColor.rgb;vec2 rel=vec2(0.);float trH,brH,soH;tejido(vQ,vDt,alb,rel,trH,brH,soH);if(resalta>=0.){float s=abs(vVer-resalta)<.5?1.:0.;alb=mix(alb*.22+dot(alb,vec3(.33))*.10,alb*1.12,s);}diffuseColor.rgb=alb;vec3 pasa=vec3(1.2,1.25,.55);if(vDt.x==3.)pasa=vec3(1.25,1.1,1.1);'],
      ['#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(1.-brH*.72*brilloT,.12,1.);'],
      ['#include <normal_fragment_maps>', 'normal=relieve(-vViewPosition,normal,vQ,rel*faceDirection);'],
      ['#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n{vec3 L=directLight.direction;float nl=dot(normal,L),at=clamp(-nl*.8+.30,0.,1.),vl=pow(clamp(dot(-geometryViewDir,L),0.,1.),4.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*mix(vec3(1.),pasa,trH)*trH*(at*.50+vl*.6)*.55;}irradiance*=soH;'],
    ],
  )
  return { m, uniforms }
}
