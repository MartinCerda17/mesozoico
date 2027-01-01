import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshLambertMaterial, RGBAFormat, RedFormat, RepeatWrapping, UnsignedByteType, Vector2, Vector4 } from 'three'
import { F_AMBIENTE, parcha } from './materia.js'
import { RUIDO, capas, manchas } from './horno.js'
import { abs, ceil, cos, exp, floor, hypot, limita, max, mezcla, min, pow, round, semilla, sin, sqrt, suave } from './base.js'

// Terreno: relieve, río, lagos, veredas y claros a partir de una descripción corta.
function ruido(sem) {
  const r = semilla(sem),
    P = Float32Array.from({ length: 4096 }, r)
  const g = (x, y) => P[((x & 63) << 6) | (y & 63)]
  const v = (x, y) => {
    const i = floor(x),
      j = floor(y),
      a = x - i,
      b = y - j,
      u = a * a * (3 - 2 * a),
      w = b * b * (3 - 2 * b)
    return mezcla(mezcla(g(i, j), g(i + 1, j), u), mezcla(g(i, j + 1), g(i + 1, j + 1), u), w)
  }
  return (x, y, n = 4) => {
    let s = 0,
      a = 0.5
    for (let k = 0; k < n; k++) {
      s += a * v(x, y)
      const t = x * 1.62 + y * 1.18 + 7.3
      y = y * 1.62 - x * 1.18 + 3.1
      x = t
      a *= 0.5
    }
    return s
  }
}
// Curva suave que pasa por los puntos dados.
export function curva(P, pasos = 10, cierra = false) {
  const o = [],
    n = P.length,
    en = (i) => (cierra ? P[((i % n) + n) % n] : P[limita(i, 0, n - 1)])
  for (let i = 0; i < (cierra ? n : n - 1); i++) {
    const [a, b, c, d] = [en(i - 1), en(i), en(i + 1), en(i + 2)]
    for (let k = 0; k < pasos; k++) {
      const t = k / pasos,
        q = b.map((_, j) => 0.5 * (2 * b[j] + ((c[j] ?? 0) - (a[j] ?? 0)) * t + (2 * (a[j] ?? 0) - 5 * b[j] + 4 * (c[j] ?? 0) - (d[j] ?? 0)) * t * t + (3 * b[j] - (a[j] ?? 0) - 3 * (c[j] ?? 0) + (d[j] ?? 0)) * t * t * t))
      o.push(q)
    }
  }
  if (!cierra) o.push([...P[n - 1]])
  return o
}
// Una vereda cerrada repite su primer punto para no dejar hueco.
const v0 = (l, cierra) => (cierra ? [...l, l[0]] : l)
export function terreno(R, w, { malla = 256, mapa = 512, suelos }) {
  const L = w.lado,
    N = malla + 1,
    H = new Float32Array(N * N),
    f = ruido(w.semilla || 1),
    // Distancias a río, veredas y claros, guardadas en la misma rejilla del mapa.
    M = mapa,
    rio = new Float32Array(M * M).fill(99),
    ver = new Float32Array(M * M).fill(99),
    cla = new Float32Array(M * M).fill(0)
  const sella = (campo, linea, ancho, alcance) => {
    for (let i = 0; i < linea.length - 1; i++) {
      const [x1, z1, w1 = ancho] = linea[i],
        [x2, z2, w2 = ancho] = linea[i + 1],
        a = ((min(x1, x2) - alcance) / L + 0.5) * M,
        b = ((max(x1, x2) + alcance) / L + 0.5) * M,
        c = ((min(z1, z2) - alcance) / L + 0.5) * M,
        d = ((max(z1, z2) + alcance) / L + 0.5) * M,
        dx = x2 - x1,
        dz = z2 - z1,
        q = dx * dx + dz * dz || 1
      for (let j = max(0, floor(c)); j <= min(M - 1, ceil(d)); j++)
        for (let k = max(0, floor(a)); k <= min(M - 1, ceil(b)); k++) {
          const x = ((k + 0.5) / M - 0.5) * L,
            z = ((j + 0.5) / M - 0.5) * L,
            t = limita(((x - x1) * dx + (z - z1) * dz) / q),
            e = hypot(x - x1 - dx * t, z - z1 - dz * t) - mezcla(w1, w2, t)
          if (e < campo[j * M + k]) campo[j * M + k] = e
        }
    }
  }
  const rios = (w.rios || []).map((r) => curva(r.puntos, 12))
  rios.forEach((l, i) => sella(rio, l, w.rios[i].ancho || 5, 46))
  // Una laguna es la unión de varios charcos de distinto tamaño.
  for (const l of w.lagos || []) {
    const r = semilla(round(l.x * 7 + l.z * 13 + l.r)),
      n = l.n ?? 7
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + r(),
        d = i ? l.r * mezcla(0.35, 0.72, r()) : 0,
        k = l.r * (i ? mezcla(0.24, 0.46, r()) : 0.62),
        c = [l.x + cos(a) * d * (l.e || 1), l.z + sin(a) * d, k]
      sella(rio, [c, [c[0] + 0.1, c[1], k]], k, 46)
    }
  }
  // El azar deforma los trazos: orillas y veredas dejan de verse dibujadas con compás.
  const bulto = w.bulto ?? 1
  const lee = (campo, x, z) => {
    const X = x + (f(x * 0.042 + 3, z * 0.042 + 8, 3) - 0.44) * 17 * bulto,
      Z = z + (f(x * 0.042 + 40, z * 0.042 + 21, 3) - 0.44) * 17 * bulto
    x = X
    z = Z
    const a = limita((x / L + 0.5) * M - 0.5, 0, M - 1.001),
      b = limita((z / L + 0.5) * M - 0.5, 0, M - 1.001),
      i = floor(a),
      j = floor(b),
      u = a - i,
      v = b - j
    return mezcla(mezcla(campo[j * M + i], campo[j * M + i + 1], u), mezcla(campo[(j + 1) * M + i], campo[(j + 1) * M + i + 1], u), v)
  }
  // Las veredas pueden calcularse aquí mismo, ya con el río en su lugar.
  const trazos = typeof w.veredas === 'function' ? w.veredas({ rio: (x, z) => lee(rio, x, z), ruido: f }) : w.veredas || [],
    veredas = trazos.map((v) => curva(v.puntos, 10, v.cierra))
  veredas.forEach((l, i) => sella(ver, v0(l, trazos[i].cierra), trazos[i].ancho || 1.6, 12))
  for (const c of w.claros || [])
    for (let j = 0; j < M; j++)
      for (let k = 0; k < M; k++) {
        const x = ((k + 0.5) / M - 0.5) * L,
          z = ((j + 0.5) / M - 0.5) * L,
          d = hypot(x - c.x, z - c.z) / (c.r * (0.42 + 1.25 * f(x * 0.035 + 3, z * 0.035 + c.r, 4)))
        cla[j * M + k] = max(cla[j * M + k], 1 - suave(0.7, 1.1, d))
      }
  // El agua está siempre en y = 0; el relieve sube alrededor.
  const plano = w.plano || []
  function formula(x, z) {
    const d = hypot(x, z) / (L * 0.5),
      q = lee(rio, x, z),
      ola = f(x * 0.011 + 5, z * 0.011 + 9, 4) - 0.47,
      loma = f(x * 0.034 + 1, z * 0.034 + 2, 3) - 0.44
    let h = 1.5 + (w.ondula ?? 9) * ola + (w.menudo ?? 2) * loma + (w.borde ?? 34) * pow(suave(0.5, 1.02, d), 1.6) * (0.55 + 1.1 * f(x * 0.016 + 11, z * 0.016 + 4, 4))
    for (const p of plano) h = mezcla(h, p.y ?? 1.2, 1 - suave(p.r * 0.7, p.r * 1.25, hypot(x - p.x, z - p.z)))
    h = max(h, 0.55 + 0.5 * loma)
    // Vega: el terreno baja con suavidad hacia la orilla y sigue bajo el agua.
    h = mezcla(0.42 + 0.35 * loma, h, suave(0.5, w.vega ?? 34, q))
    if (q < 3) h = mezcla(-(w.hondo ?? 1.9), h, suave(-6, 2.2, q))
    return h
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = formula((i / malla - 0.5) * L, (j / malla - 0.5) * L)
  const altura = (x, z) => {
    const a = limita((x / L + 0.5) * malla, 0, malla - 0.001),
      b = limita((z / L + 0.5) * malla, 0, malla - 0.001),
      i = floor(a),
      j = floor(b),
      u = a - i,
      v = b - j,
      p = H[j * N + i],
      q = H[j * N + i + 1],
      r = H[(j + 1) * N + i],
      s = H[(j + 1) * N + i + 1]
    // Igual que los triángulos dibujados: así nada flota ni se hunde.
    return u + v < 1 ? p + (q - p) * u + (r - p) * v : s + (r - s) * (1 - u) + (q - s) * (1 - v)
  }
  const pendiente = (x, z) => hypot(altura(x + 1.5, z) - altura(x - 1.5, z), altura(x, z + 1.5) - altura(x, z - 1.5)) / 3
  const pos = new Float32Array(N * N * 3),
    nor = new Int8Array(N * N * 4),
    idx = new Uint32Array(malla * malla * 6),
    paso = L / malla
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const k = j * N + i,
        dx = H[j * N + min(malla, i + 1)] - H[j * N + max(0, i - 1)],
        dz = H[min(malla, j + 1) * N + i] - H[max(0, j - 1) * N + i],
        l = 1 / hypot(dx, 2 * paso, dz)
      pos.set([(i / malla - 0.5) * L, H[k], (j / malla - 0.5) * L], k * 3)
      nor.set([round(-dx * l * 127), round(2 * paso * l * 127), round(-dz * l * 127)], k * 4)
    }
  let c = 0
  for (let j = 0; j < malla; j++)
    for (let i = 0; i < malla; i++) {
      const a = j * N + i
      idx[c++] = a
      idx[c++] = a + N
      idx[c++] = a + 1
      idx[c++] = a + 1
      idx[c++] = a + N
      idx[c++] = a + N + 1
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('normal', new BufferAttribute(nor, 4, true))
  g.setIndex(new BufferAttribute(idx, 1))
  // Mapa de materiales: r = humedad, g = tierra pisada, b = claro, a = altura para el agua.
  const mm = new Uint8Array(M * M * 4),
    ha = new Uint16Array(M * M)
  for (let j = 0; j < M; j++)
    for (let i = 0; i < M; i++) {
      const k = j * M + i,
        x = ((i + 0.5) / M - 0.5) * L,
        z = ((j + 0.5) / M - 0.5) * L,
        n = f(x * 0.12, z * 0.12, 3) - 0.45
      mm[k * 4] = 255 * (1 - suave(-1, 9, lee(rio, x, z) + n * 9))
      mm[k * 4 + 1] = 255 * limita(1 - suave(-0.7, 1.5, lee(ver, x, z) + n * 2.4))
      mm[k * 4 + 2] = 255 * limita(lee(cla, x, z) + n * 0.3)
      mm[k * 4 + 3] = 255 * suave(0.45, 0.85, pendiente(x, z) + n * 0.25)
      ha[k] = DataUtils.toHalfFloat(altura(x, z))
    }
  // Color de la tierra por región: rojiza, clara u oscura según el lugar que se representa.
  const K = 64,
    ti = new Uint8Array(K * K * 4)
  for (let j = 0; j < K; j++)
    for (let i = 0; i < K; i++) {
      const x = ((i + 0.5) / K - 0.5) * L,
        z = ((j + 0.5) / K - 0.5) * L,
        a = [1, 1, 1]
      let s = 1,
        seca = 0
      for (const q of w.tintes || []) {
        // Las laderas que están detrás de una región son de su misma roca.
        const lejos = hypot(q.x, q.z) || 1,
          t = (x * q.x + z * q.z) / lejos,
          d = q.seca && t > lejos ? min(hypot(x - q.x, z - q.z), abs(x * q.z - z * q.x) / lejos) : hypot(x - q.x, z - q.z),
          p = 1.6 * (1 - suave(q.r * 0.6, q.r * 1.5, d + (f(x * 0.03, z * 0.03, 3) - 0.45) * q.r * 0.9))
        s += p
        // El cuarto canal dice qué tan seco es el lugar: ahí casi no hay musgo ni alfombra de helechos.
        seca = max(seca, (p / 1.6) * (q.seca || 0))
        for (let k = 0; k < 3; k++) a[k] += p * q.c[k]
      }
      ti.set([...a.map((v) => limita((v / s) * 127.5, 0, 255)), limita(seca) * 255], (j * K + i) * 4)
    }
  const tt = new DataTexture(ti, K, K, RGBAFormat, UnsignedByteType)
  tt.minFilter = tt.magFilter = LinearFilter
  tt.needsUpdate = true
  const tm = new DataTexture(mm, M, M, RGBAFormat, UnsignedByteType),
    ta = new DataTexture(ha, M, M, RedFormat, HalfFloatType)
  for (const t of [tm, ta]) {
    t.minFilter = t.magFilter = LinearFilter
    t.needsUpdate = true
  }
  // Mapa de matas: de cerca se dibuja cada helecho; de lejos, el suelo toma su color justo donde están.
  const MM = 512,
    tv = new DataTexture(new Uint8Array(MM * MM * 4), MM, MM, RGBAFormat, UnsignedByteType)
  tv.minFilter = tv.magFilter = LinearFilter
  tv.needsUpdate = true
  // matas: [{ lista, col: [r, g, b] lineal, radio }]
  function mata(grupos, cerca, lejos) {
    const A = new Float32Array(MM * MM * 4)
    for (const g of grupos)
      for (const q of g.lista) {
        const r = max(0.75, (g.radio * q.talla * MM) / L),
          x = (q.x / L + 0.5) * MM - 0.5,
          z = (q.z / L + 0.5) * MM - 0.5
        for (let j = max(0, ceil(z - r)); j <= min(MM - 1, floor(z + r)); j++)
          for (let i = max(0, ceil(x - r)); i <= min(MM - 1, floor(x + r)); i++) {
            const k = (j * MM + i) * 4,
              p = (1 - hypot(i - x, j - z) / (r * 1.25)) * (g.fuerza ?? 0.8),
              t = 0.8 + 0.4 * q.azar
            if (p <= 0) continue
            for (let c = 0; c < 3; c++) A[k + c] += p * g.col[c] * t
            A[k + 3] += p
          }
      }
    const d = tv.image.data
    for (let k = 0; k < A.length; k += 4) {
      const p = A[k + 3]
      if (p > 0) for (let c = 0; c < 3; c++) d[k + c] = 255 * sqrt(limita(A[k + c] / p))
      d[k + 3] = 255 * (1 - exp(-p * 1.15))
    }
    tv.needsUpdate = true
    uniforms.rangoM.value.set(cerca, lejos)
  }
  // Un jardín se dibuja como plano: rojo = grava de senderos, verde = hojarasca, azul = tierra labrada. Lo demás es pasto.
  let dib = null
  if (w.dibujo) {
    dib = new CanvasTexture(w.dibujo)
    dib.flipY = false
    dib.minFilter = LinearMipmapLinearFilter
    dib.anisotropy = 4
  }
  const man = manchas(R, L, mapa < 512 ? 512 : 1024),
    tap = capas(R, suelos)
  const uniforms = {
    tapT: { value: tap.texture },
    manT: { value: man.texture },
    ladoM: { value: man.width },
    dibT: { value: dib },
    mataT: { value: tv },
    rangoM: { value: new Vector2(80, 120) },
    mapaT: { value: tm },
    ladoT: { value: L },
    escala: { value: new Vector4(...(w.escala || [4, 4, 4, 5])) },
    tinteT: { value: new Color(...(w.tinte || [1, 1, 1])) },
    sombraT: { value: w.sotobosque ?? 1 },
    regionT: { value: tt },
    verdorT: { value: new Vector4(...(w.verdor || [0.05, 0.075, 0.025, 0])) },
    cespedT: { value: new Color(...(w.cesped?.sube || [1, 1, 1])) },
    cespedC: { value: new Color(...(w.cesped?.col || [0.05, 0.09, 0.02])) },
    pradoT: { value: w.cesped?.prado ?? 0 },
    bosqueT2: { value: new Color(...(w.cesped?.hojarasca || [1, 1, 1])) },
    // Aro de luz alrededor de lo elegido: x, z, radio y fuerza.
    marca: { value: new Vector4(0, 0, 1, 0) },
    marcaC: { value: new Color('#ffd185') },
  }
  const m = parcha(
    new MeshLambertMaterial(),
    dib ? 'terreno-plano' : 'terreno',
    uniforms,
    [
      ['#include <common>', '#include <common>\nvarying vec3 vMu;varying vec3 vNo;'],
      ['#include <begin_vertex>', 'vec3 transformed=position;vMu=position;vNo=normal.xyz;'],
    ],
    [
      [
        '#include <common>',
        `#include <common>
${F_AMBIENTE}${RUIDO}uniform vec3 ojo;uniform float lupa;uniform sampler2DArray tapT;uniform sampler2D manT,mapaT;uniform sampler2D regionT,mataT${dib ? ',dibT' : ''};uniform vec2 rangoM;uniform float ladoT,sombraT;uniform vec4 escala,marca;uniform vec3 tinteT,marcaC;uniform vec4 verdorT;uniform vec3 cespedT,cespedC,bosqueT2;uniform float pradoT;varying vec3 vMu,vNo;
// Dos lecturas a distinta escala y giro: el tapete no se nota repetido desde el aire.
// g: cómo cambia la posición entre pixeles vecinos, para leer bien aunque el tapete se salte donde no se ve. De lejos ya no hay relieve que leer.
void lee(float n,vec2 p,vec4 g,float e,float q,float cn,out vec3 a,out vec3 r){mat2 m=mat2(.8,.6,-.6,.8);vec2 u=p/e,w=m*p/(e*2.7)+.37,ux=g.xy/e,uy=g.zw/e,wx=m*ux/2.7,wy=m*uy/2.7;vec3 x=textureGrad(tapT,vec3(u,n),ux,uy).rgb,y=textureGrad(tapT,vec3(w,n),wx,wy).rgb;a=mix(x*x,y*y,q);r=vec3(0.,0.,mix(dot(x,vec3(.33)),dot(y,vec3(.33)),q));if(cn>0.)r.xy=(mix(textureGrad(tapT,vec3(u,n+4.),ux,uy).xy,textureGrad(tapT,vec3(w,n+4.),wx,wy).xy,q)*2.-1.)*cn;}
// Ruido de detalle con una sola lectura, y manchas ya horneadas.
uniform float ladoM;float rt(vec2 p){vec2 i=mod(floor(p),256.),f=fract(p);return textureLod(manT,.5+(i+f*f*(3.-2.*f)+.5)/ladoM,0.).r;}
vec4 man(float x,float y){return texture2D(manT,(clamp(vMu.xz/ladoT+.5,.001,.999)+vec2(x,y))*.5);}`,
      ],
      [
        '#include <map_fragment>',
        `vec2 pT=vMu.xz;vec4 mT=texture2D(mapaT,pT/ladoT+.5),mA0=man(0.,0.),mA1=man(1.,0.);${dib ? '' : 'vec4 mA2=man(0.,1.);'}float dT=length(vViewPosition),lj=smoothstep(14.,70.,dT),nT=mA0.r,nG=mA0.g,k1=mix(smoothstep(.3,.7,mA0.b),.62,lj),cn=1.-smoothstep(64.,110.,dT);vec4 gT4=vec4(dFdx(pT),dFdy(pT));
 vec3 a0,a1,a2,a3,r0,r1,r2,r3;lee(0.,pT,gT4,escala.x,k1,cn,a0,r0);a1=a2=a3=a0;r1=r2=r3=r0;
 // La mezcla respeta el relieve de cada tapete: las piedras asoman antes que la tierra.
 // Cada tapete se lee solo donde alcanza a asomarse: en casi todo el suelo hay uno o dos.
 float hu=mT.r,sqT=0.,cl,pi,ro;
 ${dib ? '' : `sqT=texture2D(regionT,pT/ladoT+.5).a;cl=mT.b+(nG-.47)*1.1;pi=mT.g*(.30+1.05*smoothstep(.30,.66,mA2.r));
 if(cl>.02)lee(1.,pT,gT4,escala.y,k1,cn,a1,r1);if(pi>.06||sqT>0.)lee(2.,pT,gT4,escala.z,k1,cn,a2,r2);if(mT.a>.01||hu>.06)lee(3.,pT,gT4,escala.w,k1,cn,a3,r3);
 cl=smoothstep(.28,.62,cl+(r1.z-r0.z)*.35);pi=smoothstep(.34,.80,pi+(r2.z-.4)*.45)*mix(.5,.26,lj);ro=smoothstep(.35,.65,mT.a+(r3.z-.4)*.6);`}
 ${dib ? '' : '// Los desiertos muestran su arena: casi sin musgo ni hojarasca. Sus piedritas siguen a la vista.\n {cl*=1.-.85*sqT;pi=max(pi,sqT*(.72+.28*k1));if(sqT>.02){vec3 mA=textureLod(tapT,vec3(pT*.01,2.),9.).rgb;mA*=mA;float oA=mA2.g,fO=(pT.x*.55+pT.y*.84)*9.+mA2.b*16.,on=sin(fO);vec3 ar=mA*vec3(1.75,1.62,1.45)*mix(.88,1.10,smoothstep(.25,.75,oA))*(.94+.12*rt(pT*3.))*(1.+on*.07*(1.-smoothstep(12.,60.,dT)));{vec2 uA=pT/escala.z*1.7+.13,uB=mat2(.8,.6,-.6,.8)*pT/escala.z*.9;vec3 wL=vec3(.33);float f1=dot(texture(tapT,vec3(uA,2.)).rgb,wL)/max(dot(textureLod(tapT,vec3(uA,2.),5.5).rgb,wL),.05),f2=dot(texture(tapT,vec3(uB,2.)).rgb,wL)/max(dot(textureLod(tapT,vec3(uB,2.),5.5).rgb,wL),.05);float fA=clamp(f1*f2,.45,1.7);ar*=mix(1.,fA*fA,.9);float pG=rt(pT*9.)*rt(pT*23.+5.);ar*=1.-.42*smoothstep(.52,.66,pG)*(1.-lj)+.10*smoothstep(.3,.1,pG);}float qA=sqT*(.62+.3*smoothstep(.35,.6,oA));a2=mix(a2,ar,qA);r2.xy=mix(r2.xy,vec2(.55,.84)*cos(fO)*.22*(1.-lj),qA);}}'}${dib ? `vec3 dj=texture2D(dibT,pT/ladoT+.5).rgb;float bo=(rt(pT*2.3)-.5)*mix(.34,.12,lj);if(dj.g+bo>.16)lee(1.,pT,gT4,escala.y,k1,cn,a1,r1);cl=smoothstep(.36,.64,dj.g+bo+(r1.z-r0.z)*.2);pi=smoothstep(.40,.60,dj.r+bo*.5);ro=smoothstep(.36,.64,dj.b+bo*.7);float ce=(1.-cl)*(1.-pi)*(1.-ro),bp=smoothstep(.10,.42,dj.r+bo*.35)*(1.-pi);if(pi>0.)lee(2.,pT,gT4,escala.z,k1,cn,a2,r2);if(ro>0.||bp>0.||hu>.06)lee(3.,pT,gT4,escala.w,k1,cn,a3,r3);` : ''}
 float gv=smoothstep(.55,.95,hu+(r3.z-.4)*.5+(nT-.5)*.35);
 vec3 aT=mix(a0,a1,cl),rT=mix(r0,r1,cl);aT=mix(aT,a2,pi);rT=mix(rT,r2,pi);aT=mix(aT,a3*mix(.85,.42,gv),max(ro,gv*.85));rT=mix(rT,r3,max(ro,gv*.85));
 ${dib ? `// El césped se aclara hasta igualar a las briznas que crecen encima; la grava se asienta y su orilla es de tierra.
 aT=mix(aT,mix(aT*cespedT,cespedC*(.55+rT.z*1.5),.55),ce);aT*=mix(vec3(1.),bosqueT2,cl*(1.-pi)*(1.-ro));aT=mix(aT,a3*1.15,bp*.75);aT*=mix(1.,mix(.58,.86,smoothstep(.50,.80,dj.r)),pi);
 {// Flores silvestres en manchones: de lejos son motas de color, no manchas.
  float pr=smoothstep(.46,.66,mA1.g),e1=rt(pT*2.1+7.),e2=rt(pT*.9+19.);vec3 cP=mix(vec3(.50,.40,.07),mix(vec3(.55,.54,.47),vec3(.40,.22,.42),step(.62,mA1.b)),step(.48,mA1.a));aT=mix(aT,cP,ce*pr*smoothstep(.55,.95,e1*.65+e2*.35)*.34*lj*pradoT);}
 ` : ''}${dib ? 'aT*=mix(.90,1.12,smoothstep(.22,.74,nG))*mix(.95,1.05,nT)*(1.+.055*(1.-cl)*(1.-pi)*(1.-ro)*smoothstep(-.25,.25,sin(pT.x*.78+pT.y*.46))*(1.-smoothstep(50.,120.,dT)));' : 'aT*=mix(.74,1.30,smoothstep(.22,.74,nG))*mix(.88,1.12,nT);'}float gT=dot(aT,vec3(.3,.6,.1));aT=mix(vec3(gT),aT,.78);aT=mix(aT,aT*vec3(1.10,.98,.80),smoothstep(.4,.8,mA0.a)*.6);aT*=tinteT*texture2D(regionT,pT/ladoT+.5).rgb*2.;
 float mj=smoothstep(.30,.95,hu);aT*=mix(1.,.46,mj);
 vec4 ma=texture2D(mataT,pT/ladoT+.5);float lM=smoothstep(rangoM.x,rangoM.y,distance(vMu,ojo)*lupa),nM=rt(pT*1.9+rt(pT*.7)*1.4),nM2=rt(pT*4.7+5.);
 // Musgos y brotes que tapizan la tierra húmeda.
 {float vd=smoothstep(.40,.66,mA1.r+(nM-.5)*.22)*verdorT.w*(1.-.9*sqT)*(1.-pi)*(1.-gv)*(1.-cl);aT=mix(aT,aT*.30+verdorT.rgb*mix(.55,1.25,nM*.5+nM2*.5)*mix(.35,1.75,smoothstep(.12,.62,rT.z)),vd);}
 // Bajo cada mata hay penumbra; de lejos la mata misma es color y volumen del suelo.
 aT*=1.-.42*ma.a*(1.-lM);float cM=lM*smoothstep(.18,.72,ma.a*1.15+(nM*.6+nM2*.4-.5)*.75);{vec3 vM=ma.rgb*ma.rgb;vM=mix(vec3(dot(vM,vec3(.3,.6,.1))),vM,.70);aT=mix(aT,vM*mix(.20,.66,nM*.55+nM2*.45)*mix(.55,1.6,smoothstep(.12,.62,rT.z)),cM*.9);}
 ${dib ? '' : `// Laderas secas: capas de roca de colores que siguen la altura, como en los cañones.
 {float la=smoothstep(.10,.34,1.-vNo.y/length(vNo))*smoothstep(.15,.55,sqT);if(la>.01){float yE=vMu.y*.62+mA2.a*2.6,e1=ru(vec2(yE,7.)),e2=ru(vec2(yE*3.1,19.)),e3=ru(vec2(yE*.37,41.)),gE=dot(aT,vec3(.3,.6,.1));
  vec3 cE=mix(vec3(1.22,.80,.60),vec3(1.16,1.04,.86),smoothstep(.35,.65,e1));cE=mix(cE,vec3(1.02,.66,.54),smoothstep(.62,.8,e3));aT=mix(aT,mix(gE,.17,.55)*cE*mix(.72,1.25,e2)*mix(.86,1.12,rt(pT*.9)),la*.86);}}`}
 diffuseColor.rgb=aT;`,
      ],
      ['#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 nW=normalize(vNo);nW=normalize(nW+vec3(rT.x,0.,-rT.y)*mix(.95,.4,lj)+vec3(nM-.5,0.,nM2-.5)*cM*1.1);vec3 normal=normalize((viewMatrix*vec4(nW,0.)).xyz);'],
      [
        '#include <lights_fragment_begin>',
        `#include <lights_fragment_begin>
 irradiance+=ambiente(normal)*mix(1.,.72,(1.-cl)*(1.-pi)*sombraT);{vec3 HT=normalize(directLight.direction+geometryViewDir);reflectedLight.directDiffuse+=directLight.color*pow(max(dot(normal,HT),0.),60.)*mj*.05;}
 if(marca.w>.001){float dM=distance(vMu.xz,marca.xy)/marca.z;totalEmissiveRadiance+=marcaC*marca.w*(exp(-pow((dM-1.)*marca.z/max(.10,distance(vMu,ojo)*.010),2.)));}`,
      ],
    ],
  )
  const o = new Mesh(g, m)
  // Después de las plantas y antes del cielo.
  o.renderOrder = 800
  o.receiveShadow = true
  o.frustumCulled = false
  o.matrixAutoUpdate = false
  const mide = (campo) => (x, z) => lee(campo, x, z)
  const libera = () => {
    g.dispose()
    m.dispose()
    for (const t of [tm, ta, tt, tv, dib, man, tap]) t?.dispose()
  }
  return { malla: o, libera, mata, altura, pendiente, rio: mide(rio), vereda: mide(ver), claro: mide(cla), rios, veredas, alturas: ta, lado: L, ruido: f, uniforms }
}
