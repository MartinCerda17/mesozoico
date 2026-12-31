import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, RGBAFormat, RepeatWrapping, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three'
import { aire, parcha } from './materia.js'
import { RUIDO } from './horno.js'
import { PI, TAU, cos, round, semilla, sin } from './base.js'

// Agua quieta de río y laguna: color por profundidad, cielo reflejado y ondas suaves.
function ondas(n = 128) {
  const r = semilla(77),
    q = Array.from({ length: 26 }, () => [round((r() - 0.5) * 14), round((r() - 0.5) * 14), r() * TAU, 0.3 + r()]).filter((w) => w[0] || w[1]),
    d = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let x = 0,
        y = 0
      for (const [a, b, f, k] of q) {
        const c = (cos(((a * i + b * j) / n) * TAU + f) * k) / Math.hypot(a, b)
        x += c * a
        y += c * b
      }
      d.set([128 + x * 13, 128 + y * 13, 0, 255], (j * n + i) * 4)
    }
  const t = new DataTexture(d, n, n, RGBAFormat, UnsignedByteType)
  t.wrapS = t.wrapT = RepeatWrapping
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}
let ola
export function agua(T, D, { fondo = '#2c3a24', nivel = 0, corre = [0.05, 0.02], claro = [0.085, 0.125, 0.068] } = {}) {
  ola ??= ondas()
  const gotas = Array.from({ length: 6 }, () => new Vector4(0, 0, -99, 0))
  let ig = 0
  const uniforms = { gotas: { value: gotas }, ola: { value: ola }, alturas: { value: T.alturas }, ladoT: { value: T.lado }, solD: { value: D.astro || D.dir }, solC: { value: D.sol.color }, solI: { value: 1 }, corre: { value: new Vector2(...corre) }, claroA: { value: new Vector3(...claro) } }
  const m = parcha(
    new MeshBasicMaterial({ transparent: true }),
    'agua',
    uniforms,
    [
      ['#include <common>', '#include <common>\nvarying vec3 vMu;'],
      ['#include <begin_vertex>', 'vec3 transformed=position;vMu=(modelMatrix*vec4(position,1.)).xyz;'],
    ],
    [
      ['#include <common>', '#include <common>\nuniform sampler2D ola,alturas;uniform vec4 gotas[6];uniform float ladoT,tiempo,solI;uniform vec3 solD,solC,cieloA,sueloA,ojo,claroA;uniform vec2 corre;varying vec3 vMu;' + RUIDO],
      [
        '#include <map_fragment>',
        `vec2 pA=vMu.xz;float hA=texture2D(alturas,pA/ladoT+.5).r,pr=vMu.y-hA;if(pr<-.05)discard;vec3 ve=normalize(ojo-vMu);float dA=distance(ojo,vMu);
 // Tres capas de rizos a escalas que no coinciden y rachas de viento: hay zonas lisas como espejo.
 float ra=smoothstep(.34,.66,fb(pA*.021+vec2(tiempo*.018,-tiempo*.011))),lj=smoothstep(12.,120.,dA);
 vec2 n1=texture2D(ola,mat2(.93,.37,-.37,.93)*pA*.043+corre*tiempo*.5).xy-.5,n2=texture2D(ola,mat2(.55,.83,-.83,.55)*pA*.137-corre.yx*tiempo*.9).xy-.5,n3=texture2D(ola,mat2(.2,.98,-.98,.2)*pA*.41+corre*tiempo*1.7).xy-.5;
 vec2 nq=(n1*.10+n2*mix(.05,.13,ra)+n3*mix(.02,.12,ra)*(1.-lj))*mix(1.,.5,lj);
 // Anillos donde alguien bebe o pisa el agua.
 for(int i=0;i<6;i++){vec4 g=gotas[i];float ed=tiempo-g.z;if(ed<3.5&&g.w>0.){vec2 dg=pA-g.xy;float lg=length(dg)+.001;nq+=dg/lg*sin(lg*8.-ed*11.)*exp(-lg*.55-ed*1.1)*smoothstep(ed*2.4+.3,ed*2.4-.5,lg)*g.w*.34;}}
 vec3 nA=normalize(vec3(nq.x,1.,nq.y));
 float fr=.02+.98*pow(1.-max(dot(nA,ve),0.),5.);vec3 rA=reflect(-ve,nA);rA.y=abs(rA.y);
 vec3 cie=mix(fogColor*1.05,cieloA*.36,smoothstep(.0,.55,rA.y));
 // Silueta de los árboles de la otra orilla, reflejada con altura irregular.
 float az=atan(rA.z,rA.x)*7.+pA.x*.013,li=.10+.16*ru(vec2(az,3.))+.09*ru(vec2(az*4.3,7.))+.03*ru(vec2(az*19.,1.));
 vec3 mon=cieloA*vec3(.050,.082,.040)*(.7+.6*ru(vec2(az*6.,rA.y*22.)));cie=mix(mon,cie,smoothstep(li-.035,li+.045,rA.y));
 float mA=fb(pA*.028+vec2(tiempo*.006,0.));vec3 ag=claroA*mix(vec3(1.25,1.08,.72),vec3(.80,1.05,1.0),smoothstep(.3,.7,mA))*(cieloA*.62+solC*solI*.24);ag=mix(ag,ag*vec3(.40,.58,.52),smoothstep(.2,1.8,pr))*mix(.86,1.16,ra)*(1.+(n1.x+n2.y)*1.1);
 vec3 co=mix(ag,cie,clamp(fr*1.35+.03,0.,1.));float br=pow(max(dot(rA,solD),0.),520.)*9.+pow(max(dot(rA,solD),0.),60.)*.10;co+=solC*solI*br*.35;
 float es=smoothstep(.10,.02,abs(pr-.05-.03*sin(tiempo*.7+pA.x*.6+pA.y*.4)))*.16;co+=es*cieloA*.5;
 diffuseColor=vec4(co,mix(.18,.96,smoothstep(.0,1.15,pr)));diffuseColor.a=max(diffuseColor.a*step(0.,pr),es*step(0.,pr));`,
      ],
    ],
  )
  const o = new Mesh(new PlaneGeometry(T.lado, T.lado).rotateX(-PI / 2), m)
  o.position.y = nivel
  o.renderOrder = 5
  o.frustumCulled = false
  o.userData.uniforms = uniforms
  o.userData.gota = (x, z, f = 1) => gotas[(ig = (ig + 1) % 6)].set(x, z, aire.tiempo.value, f)
  o.userData.libera = () => (o.geometry.dispose(), m.dispose())
  return o
}
