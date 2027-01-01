import { BufferAttribute, DataTexture, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Mesh, MeshLambertMaterial, RGBAFormat, RepeatWrapping, UnsignedByteType, Vector2, Vector4 } from 'three'
import { F_AMBIENTE, parcha } from './materia.js'
import { TAU, cos, floor, max, mezcla, min, pow, semilla, sin, sqrt } from './base.js'

// Alfombra viva: brizna por brizna cerca de la cámara y nada más allá. Las matas no se guardan por lugar:
// una misma cuadrícula se repite y sigue a quien mira, así que cuesta lo mismo en un jardín chico que en un valle.
// Cada mata lee del terreno su altura, su color y si ahí hay vereda, tierra labrada o agua.

// Una brizna es una tira que se adelgaza. lado, t = qué tan arriba, y de qué hoja de la mata es.
function brizna(G, r, { x, z, a, h, cae, tramos }) {
  const k = G.p.length / 3
  for (let i = 0; i <= tramos; i++) {
    const t = i / tramos
    for (const s of i < tramos ? [-1, 1] : [0]) { G.p.push(s * (1 - pow(t, 1.7) * 0.82), t, cae); G.h.push(x, z, a, h) }
    if (i && i < tramos) G.i.push(k + i * 2 - 2, k + i * 2 - 1, k + i * 2, k + i * 2 - 1, k + i * 2 + 1, k + i * 2)
  }
  const u = k + tramos * 2
  G.i.push(u - 2, u - 1, u)
}
// Una frondita de helecho: raquis y pinnas a los dos lados, más cortas hacia la punta.
function frondita(G, r, { x, z, a, h, cae, tramos }) {
  brizna(G, r, { x, z, a, h, cae, tramos: 2 })
  for (let i = 1; i <= tramos; i++) for (const s of [-1, 1]) {
    const k = G.p.length / 3, t = i / (tramos + 1), l = 30 * (1 - t) * (0.55 + t) * (0.9 + 0.2 * r())
    // Un lado mayor que uno se aparta del raquis; el signo de la caída avisa que es pinna.
    for (const [q, dt] of [[s * 0.4, -0.035], [s * 0.4, 0.05], [s * l, 0.07]]) { G.p.push(q, t + dt, cae); G.h.push(x, z, a, h) }
    G.i.push(k, k + 1, k + 2)
  }
}
function mata(sem, { hojas, tramos, radio, forma }) {
  const G = { p: [], h: [], i: [] }, r = semilla(sem)
  for (let i = 0; i < hojas; i++) {
    const a = r() * TAU, q = radio * sqrt(r())
    ;(forma === 'fronda' ? frondita : brizna)(G, r, { x: cos(a) * q, z: sin(a) * q, a: a + (r() - 0.5) * 2.2, h: mezcla(0.5, 1, r()), cae: mezcla(0.25, 1, r()), tramos })
  }
  return G
}
// Florecitas del césped: un tallito y unos pétalos abiertos hacia arriba.
function florecita(sem) {
  const G = { p: [], h: [], i: [] }, r = semilla(sem)
  brizna(G, r, { x: 0, z: 0, a: 0, h: 1, cae: 0.2, tramos: 2 })
  const n = 9, k = G.p.length / 3
  // cae = 2 dice «cabezuela»: lado y t guardan entonces el punto del pétalo.
  G.p.push(0, 0, 2); G.h.push(0, 0, 0, 1)
  for (let i = 0; i < n; i++) for (const [d, q] of [[-0.24, 0.72], [0, 1], [0.24, 0.72]]) { const a = (i + d * 1.2) / n * TAU; G.p.push(cos(a) * q, sin(a) * q, 2); G.h.push(0, 0, 0, 1) }
  for (let i = 0; i < n; i++) { const b = k + 1 + i * 3; G.i.push(k, b, b + 1, k, b + 1, b + 2) }
  return G
}

// Los cuatro ruidos de la alfombra en una textura que se repite cada 72 m: manchones, altura, orilla y viento.
// Calcularlos en cada punta de cada hoja costaba más que pintar la alfombra completa.
let ruidoT = null
function ruidos(n = 512) {
  const r = semilla(23), d = new Uint8Array(n * n * 4),
    red = (c) => { const t = Float32Array.from({ length: c * c }, () => r()); return (x, y) => { const u = (x / n) * c, v = (y / n) * c, i = floor(u), j = floor(v), q = (k) => k * k * (3 - 2 * k), a = q(u - i), b = q(v - j), g = (p, o) => t[((j + o) % c) * c + ((i + p) % c)]; return mezcla(mezcla(g(0, 0), g(1, 0), a), mezcla(g(0, 1), g(1, 1), a), b) } },
    f = [8, 16, 32, 64].map(red), m = red(40), o = red(166), w = red(5)
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) {
    d[k] = 255 * (f[0](x, y) * 0.5 + f[1](x, y) * 0.25 + f[2](x, y) * 0.125 + f[3](x, y) * 0.0625)
    d[k + 1] = 255 * m(x, y); d[k + 2] = 255 * o(x, y); d[k + 3] = 255 * w(x, y)
  }
  const t = new DataTexture(d, n, n, RGBAFormat, UnsignedByteType)
  return Object.assign(t, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearFilter, generateMipmaps: false, needsUpdate: true })
}

const V = `attribute vec4 sitio,hojaC;uniform sampler2D altoT,planoT,mapaT,regionT,ruidoC;uniform vec3 ojo;uniform vec2 centro,dentroC,tallaC,pisaC;uniform float ladoT,ancho,tiempo,viento,denso,lupa;uniform vec4 alfombra;
#ifdef PISAN
uniform vec4 pisan[PISAN];
#endif
varying vec4 vCe;varying vec3 vCol;varying vec2 vFl;varying float vSe;
float piso(vec2 p){return texture2D(altoT,p/ladoT+.5).r;}
`
// Lugar de la mata, si vive y qué tan alta es. pisaC.x: 1 si hay plano de jardín, 0 si manda el mapa del terreno.
const CUERPO = (flor) => `
 vec2 p0=sitio.xy*ancho,w=p0+floor((centro-p0)/ancho+.5)*ancho;float y0=piso(w);
 // Lo que no cabe en la pantalla se descarta aquí, antes de leer nada más. La mata entera decide igual, así que ninguna hoja queda a medias.
 {vec4 cl=projectionMatrix*modelViewMatrix*vec4(w.x,y0,w.y,1.);float bo=abs(cl.w)+2.4;if(cl.w<-.8||abs(cl.x)>bo||abs(cl.y)>bo){gl_Position=vec4(2.,2.,2.,1.);return;}}
 float az=sitio.z,az2=sitio.w,dC=distance(vec3(w.x,y0,w.y)+modelMatrix[3].xyz,ojo)*lupa;
 vec4 rC=textureLod(ruidoC,w/72.,0.),pl=textureLod(planoT,w/ladoT+.5,0.),mp=textureLod(mapaT,w/ladoT+.5,0.);
 float orC=(rC.b-.5)*.30,libre=mix((1.-smoothstep(.30,.62,mp.g*.9+orC))*(1.-smoothstep(.35,.75,mp.a+orC)),(1.-smoothstep(.34,.60,pl.r+orC))*(1.-smoothstep(.30,.56,pl.b+orC)),pisaC.x);
 float boC=smoothstep(.25,.6,pl.g+orC*.6);libre*=mix(1.,alfombra.z>.5?boC:1.-.80*boC,pisaC.x);
 libre*=smoothstep(.10,.30,y0);
 // Manchones: aquí tupido y alto, allá ralo y bajo. Con un solo largo parecería alfombra de sala.
 float mn=rC.r,mg=rC.g;libre*=mix(alfombra.x,1.,smoothstep(.30,.56,mn+mg*.14));
 libre*=smoothstep(dentroC.x,dentroC.y,dC)*(1.-smoothstep(ancho*.36,ancho*.495,distance(w,centro)))*denso;
 // Donde el clima es seco la alfombra se abre y deja ver el suelo.
 vec4 re=textureLod(regionT,w/ladoT+.5,0.);libre*=1.-re.a;
 float nace=smoothstep(0.,.22,libre-az*.98);
 if(nace<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
 float altoC=mix(tallaC.x,tallaC.y,clamp(smoothstep(.34,.72,mn)*.55+mg*.5+(az2-.5)*.5,0.,1.))*mix(.55,1.,libre)*nace;
 float gi=az2*6.2832+mn*9.,cg=cos(gi),sg=sin(gi);
 vec3 pC;vec3 nC;float tC=position.y;vFl=vec2(0.);
 {
  // El viento llega por rachas que cruzan el campo.
  float ra=viento*(.35+.65*smoothstep(.25,.75,textureLod(ruidoC,w/72.+vec2(tiempo*.064,tiempo*.026),0.).a))*.26;vec2 vi=vec2(.84,.54)*(ra*(1.+.45*sin(tiempo*2.3+w.x*.9+w.y*.7+az*3.)))+vec2(sin(tiempo*3.7+az*50.),cos(tiempo*3.1+az*37.))*.02*viento;
  // Se hace a un lado donde alguien pisa o pasa la mano.
#ifdef PISAN
  for(int i=0;i<PISAN;i++){vec4 e=pisan[i];vec2 v=w+modelMatrix[3].xz-e.xy;float k=exp(-dot(v,v)/(e.z*e.z))*e.w;vi+=normalize(v+vec2(1e-3))*k*1.5;altoC*=1.-.35*k;}
#endif
  ${flor ? `
  float hF=altoC*1.25+.03;float aF=.5+az*6.;vec2 rz=w;
  if(position.z>1.5){float rF=mix(.011,.019,az2)*nace*max(1.,dC*.075);vec2 q=position.xy*rF;pC=vec3(rz.x+q.x+vi.x*hF,piso(rz)+hF+length(position.xy)*rF*.22,rz.y+q.y+vi.y*hF);nC=normalize(vec3(position.x*.3,1.,position.y*.3));vFl=vec2(1.,length(position.xy));}
  else{pC=vec3(rz.x+position.x*.0016*max(1.,dC*.1)+vi.x*hF*tC*tC,piso(rz)+hF*tC,rz.y+vi.y*hF*tC*tC);nC=vec3(0.,1.,0.);}` : `
  vec2 of=vec2(hojaC.x*cg-hojaC.y*sg,hojaC.x*sg+hojaC.y*cg),rz=w+of;float a=hojaC.z+gi,hB=altoC*hojaC.w;vec2 di=vec2(cos(a),sin(a)),la=vec2(-di.y,di.x);
  // De lejos la brizna se ensancha: adelgazada a menos de un pixel, titilaría.
  float an=max(pisaC.y,dC*alfombra.w)*(.75+.5*hojaC.w),cu=position.z*alfombra.y;vec2 do_=di*cu*tC*tC+vi*tC*tC*1.5;float ll=length(do_);
  pC=vec3(rz.x,piso(rz)-.012,rz.y)+vec3(do_.x,tC*(1.-.38*min(ll,1.2)),do_.y)*hB+vec3(la.x,0.,la.y)*position.x*an;
  nC=normalize(vec3(la.x*position.x*.35-di.x*.25,1.,la.y*position.x*.35-di.y*.25));`}
 }
 vCe=vec4(tC,az,az2,mn);vCol=re.rgb*2.;vSe=re.a;
`
export function cesped(S, T, { ancho = 20, n = 9000, hojas = 7, tramos = 3, radio = 0.11, talla = [0.07, 0.2], hoja = 0.0032, dentro = [-2, -1], ralo = 0.35, comba = 0.85, grueso = 0.00062, hasta = ancho * 1.3, forma = 'pasto', bosque = false, flor = null, pie = ['#2b3d14', '#39501c'], punta = ['#7f9c43', '#a9b85c'], seco = ['#a89a5a', '#c9b877'], pisan = null, semilla: sem = 5 } = {}) {
  const F = flor ? florecita(sem) : mata(sem, { hojas, tramos, radio, forma }), g = new InstancedBufferGeometry(), r = semilla(sem * 7 + 1)
  g.setAttribute('position', new BufferAttribute(new Float32Array(F.p), 3))
  g.setAttribute('hojaC', new BufferAttribute(new Float32Array(F.h), 4))
  // three.js pide una normal para iluminar; la verdadera se calcula al colocar cada brizna.
  g.setAttribute('normal', new BufferAttribute(Int8Array.from({ length: (F.p.length / 3) * 4 }, (_, i) => (i % 4 === 1 ? 127 : 0)), 4, true))
  g.setIndex(F.i)
  // Rejilla con azar: reparte parejo sin que se note la cuadrícula. El orden revuelto permite dibujar menos sin dejar huecos.
  const L = floor(sqrt(n)), m = L * L, s = new Float32Array(m * 4), orden = Uint32Array.from({ length: m }, (_, i) => i)
  for (let i = m - 1; i > 0; i--) { const j = floor(r() * (i + 1)), q = orden[i]; orden[i] = orden[j]; orden[j] = q }
  orden.forEach((c, i) => s.set([((c % L) + r()) / L, (floor(c / L) + r()) / L, r(), r()], i * 4))
  g.setAttribute('sitio', new InstancedBufferAttribute(s, 4))
  g.instanceCount = m
  const t = T.uniforms, col = (c) => ({ value: c }),
    uniforms = {
      ruidoC: { value: (ruidoT ??= ruidos()) }, altoT: { value: T.alturas }, planoT: t.dibT?.value ? t.dibT : t.mapaT, mapaT: t.mapaT, regionT: t.regionT, ladoT: t.ladoT,
      centro: { value: new Vector2() }, dentroC: { value: new Vector2(...dentro) }, tallaC: { value: new Vector2(...talla) }, pisaC: { value: new Vector2(t.dibT?.value ? 1 : 0, hoja) },
      ancho: { value: ancho }, denso: { value: 1 }, alfombra: { value: new Vector4(ralo, comba, bosque ? 1 : 0, grueso) },
      pieA: col(rgb(pie[0])), pieB: col(rgb(pie[1])), puntaA: col(rgb(punta[0])), puntaB: col(rgb(punta[1])), secoA: col(rgb(seco[0])), secoB: col(rgb(seco[1])),
      florA: col(rgb(flor?.[0] || '#fff')), florB: col(rgb(flor?.[1] || '#fff')), botonC: col(rgb(flor?.[2] || '#e8b92c')), secaC: { value: 0.06 }, ...(pisan && { pisan: { value: pisan } }),
    },
    mat = parcha(
      new MeshLambertMaterial({ side: DoubleSide }),
      'cesped' + (flor ? 'F' : forma) + (pisan ? 'P' : ''),
      uniforms,
      [
        ['#include <common>', '#include <common>\n' + V],
        ['#include <beginnormal_vertex>', CUERPO(!!flor) + 'vec3 objectNormal=nC;'],
        ['#include <begin_vertex>', 'vec3 transformed=pC;'],
      ],
      [
        ['#include <common>', `#include <common>\n${F_AMBIENTE}varying vec4 vCe;varying vec3 vCol;varying vec2 vFl;varying float vSe;uniform vec3 pieA,pieB,puntaA,puntaB,secoA,secoB,florA,florB,botonC;uniform float secaC;`],
        ['#include <map_fragment>', `float tC=vCe.x,az=vCe.y,az2=vCe.z;vec3 alb=mix(mix(pieA,pieB,az2),mix(puntaA,puntaB,fract(az*7.3)),smoothstep(0.,1.,tC));alb=mix(alb,mix(secoA,secoB,az)*mix(.55,1.,tC),step(1.-secaC-max(0.,vCe.w-.52)*.5-.6*vSe,fract(az*13.7)));alb*=vCol*mix(.82,1.16,az2);
 ${flor ? 'if(vFl.x>.5)alb=mix(botonC,mix(florA,florB,step(.5,fract(az*31.))),smoothstep(.30,.42,vFl.y))*mix(.86,1.06,vFl.y);' : ''}diffuseColor.rgb=alb;`],
        ['#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);'],
        ['#include <lights_fragment_begin>', `#include <lights_fragment_begin>
 // A contraluz la hoja se enciende; abajo, entre las demás, casi no llega luz.
 {vec3 LC=directLight.direction;float vC=pow(clamp(dot(-geometryViewDir,LC),0.,1.),3.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.15,1.25,.5)*(.10+.55*vC)*smoothstep(.1,.9,tC)*${flor ? '.35' : '.42'};
 vec3 HC=normalize(LC+geometryViewDir);reflectedLight.directDiffuse+=directLight.color*pow(max(dot(normal,HC),0.),22.)*.012*tC;}
 float ocC=${flor ? 'mix(mix(.4,1.,tC),1.,vFl.x)' : 'mix(.34,1.,smoothstep(0.,.75,tC))'};reflectedLight.directDiffuse*=ocC;irradiance+=ambiente(normal)*1.05;irradiance*=ocC;`],
      ],
    )
  // pisan: lugares que doblan la alfombra, cada uno con x, z, radio y fuerza.
  if (pisan) mat.defines = { ...mat.defines, PISAN: pisan.length }
  const o = new Mesh(g, mat)
  o.frustumCulled = false
  o.matrixAutoUpdate = false
  o.receiveShadow = true
  // Entre las plantas y el suelo: lo que tapan los árboles no se pinta dos veces.
  o.renderOrder = 700
  S.add(o)
  return {
    malla: o, uniforms, total: m, hasta,
    // A pie la alfombra va delante de los ojos; desde arriba, alrededor de lo que se mira.
    // mira = { x, z, d } desde arriba o nada a pie; cuanta = qué parte de las matas se dibuja, de 0 a 1.
    sigue(ojo, frente, mira, cuanta = 1) {
      const c = uniforms.centro.value
      if (mira) {
        const dx = ojo.x - mira.x, dz = ojo.z - mira.z, l = max(0.001, sqrt(dx * dx + dz * dz)), k = min(l * 0.3, ancho * 0.24)
        c.set(mira.x + (dx / l) * k, mira.z + (dz / l) * k)
      } else {
        const k = ancho * 0.36, l = max(0.001, sqrt(frente.x * frente.x + frente.z * frente.z)), q = k * min(1, l * 1.4)
        c.set(ojo.x + (frente.x / l) * q, ojo.z + (frente.z / l) * q)
      }
      g.instanceCount = floor(m * min(1, max(0, cuanta)))
      o.visible = g.instanceCount > 0
    },
    libera() { S.remove(o); g.dispose(); mat.dispose() },
  }
}
// De color de pantalla a la cuenta lineal que usan los materiales.
const rgb = (h) => { const n = parseInt(h.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16), f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : pow((x + 0.055) / 1.055, 2.4) }; return [f(n >> 16), f((n >> 8) & 255), f(n & 255)] }
