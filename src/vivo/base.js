import { Color, Matrix4, Quaternion, Vector3, BufferGeometry, BufferAttribute, Float32BufferAttribute } from 'three'

// Utilería común del motor de plantas.
export const { sin, cos, abs, PI, min, max, sqrt, exp, floor, pow, hypot, atan2, acos, asin, round, log, ceil, sign } = Math
export const TAU = PI * 2,
  RAD = PI / 180,
  DORADO = 137.50776 * RAD
export const limita = (x, a = 0, b = 1) => min(b, max(a, x))
export const mezcla = (a, b, t) => a + (b - a) * t
export const suave = (a, b, x) => ((x = limita((x - a) / (b - a))), x * x * (3 - 2 * x))
// Azar repetible: la misma semilla da siempre la misma planta.
export const semilla = (n) => () => ((n = (Math.imul(n ^ (n >>> 15), 2246822519) + 0x9e3779b9) | 0), (n ^ (n >>> 13)) >>> 0) / 4294967296
const tonos = new Map()
// Color CSS a componentes lineales, que es como calcula la luz la tarjeta gráfica.
export function tono(c) {
  if (typeof c !== 'string') return c
  if (!tonos.has(c)) tonos.set(c, new Color(c).toArray())
  return tonos.get(c)
}
export const funde = (a, b, t) => ((a = tono(a)), (b = tono(b)), [0, 1, 2].map((i) => mezcla(a[i], b[i], t)))
// Rampa de varios colores: rampa(['#fff', '#f0a'], .3)
export function rampa(lista, t) {
  if (!Array.isArray(lista) || typeof lista[0] === 'number') return tono(lista)
  const x = limita(t) * (lista.length - 1),
    i = min(lista.length - 2, floor(x))
  return lista.length === 1 ? tono(lista[0]) : funde(lista[i], lista[i + 1], x - i)
}
export const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const largo = (a) => sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
export const unidad = (a) => {
  const l = largo(a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
// Gira v alrededor del eje unitario k.
export function gira(v, k, a) {
  const c = cos(a),
    s = sin(a),
    d = punto(k, v) * (1 - c),
    x = cruz(k, v)
  return [0, 1, 2].map((i) => v[i] * c + x[i] * s + k[i] * d)
}
export const normalA = (v) => {
  const a = abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
  return unidad(cruz(v, a))
}
// Matriz que lleva +Y a la dirección dada, con giro propio y tamaño.
const mQ = new Quaternion(),
  mG = new Quaternion(),
  mY = new Vector3(0, 1, 0),
  mV = new Vector3()
export function coloca(p, dir = [0, 1, 0], giro = 0, talla = 1) {
  mQ.setFromUnitVectors(mY, mV.set(...unidad(dir)))
  mG.setFromAxisAngle(mY, giro)
  return new Matrix4().compose(new Vector3(...p), mQ.multiply(mG), typeof talla === 'number' ? new Vector3(talla, talla, talla) : new Vector3(...talla))
}

// Acumula superficies y las entrega como una sola geometría.
// «dato» describe el tejido: [clase, luz que deja pasar, brillo, azar].
export const CLASE = { tallo: 0, hoja: 1, paralela: 2, petalo: 3, piel: 4, aguja: 5, polen: 6, seco: 7, espina: 8, abanico: 9, mano: 10, arco: 11 }
const VECINAS = [0, 0, 0, 1, 0, -1, 1, 0, -1, 0, 1, 1, -1, -1]
export class Malla {
  pos = []
  nor = []
  uv = []
  col = []
  dat = []
  idx = []
  // Verticilo de cada vértice (0 fuera de la flor) y eje de apertura, para desarmar flores.
  ver = []
  verticilo = 0
  m = new Matrix4()
  get n() {
    return this.pos.length / 3
  }
  con(matriz, dibuja) {
    const antes = this.m
    this.m = antes.clone().multiply(matriz)
    dibuja(this)
    this.m = antes
    return this
  }
  // Dibuja una pieza que solo existe en su época. epoca: 'flor', 'fruto' o el momento de la vida (0 a 1) en que nace.
  // p es el punto del que brota: al aparecer crece desde ahí.
  brota(epoca, azar, p, dibuja) {
    const a = this.n,
      e = this.m.elements,
      k = epoca === 'flor' ? 100 + floor(azar * 70) : epoca === 'fruto' ? 180 + floor(azar * 70) : 10 + round(limita(epoca) * 85),
      q = [0, 1, 2].map((i) => e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2] + e[i + 12])
    dibuja(this)
    this.ejes ??= []
    while (this.ejes.length < a * 3) this.ejes.push(0)
    for (let i = a; i < this.n; i++) {
      this.ver[i] = k
      this.ejes.push(...q)
    }
    return this
  }
  // Añade una copia transformada de otra malla ya hecha.
  pega(o, matriz, tinte = 1) {
    const e = this.m.clone().multiply(matriz).elements,
      base = this.n,
      { pos, nor, uv, col, dat, ver, idx } = this,
      P = o.pos,
      N = o.nor
    // Por aquí pasan cientos de miles de vértices al abrir: la matriz se lee una vez y no en cada uno.
    const [e0, e1, e2, , e4, e5, e6, , e8, e9, e10, , e12, e13, e14] = e
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i],
        y = P[i + 1],
        z = P[i + 2],
        a = N[i],
        b = N[i + 1],
        c = N[i + 2],
        p = e0 * a + e4 * b + e8 * c,
        q = e1 * a + e5 * b + e9 * c,
        r = e2 * a + e6 * b + e10 * c,
        l = 1 / (sqrt(p * p + q * q + r * r) || 1)
      pos.push(e0 * x + e4 * y + e8 * z + e12, e1 * x + e5 * y + e9 * z + e13, e2 * x + e6 * y + e10 * z + e14)
      nor.push(p * l, q * l, r * l)
    }
    for (let i = 0; i < o.uv.length; i++) uv.push(o.uv[i])
    for (let i = 0; i < o.dat.length; i++) dat.push(o.dat[i])
    for (let i = 0; i < o.ver.length; i++) ver.push(o.ver[i])
    for (let i = 0; i < o.col.length; i++) col.push(o.col[i] * tinte)
    for (let i = 0; i < o.idx.length; i++) idx.push(o.idx[i] + base)
    return this
  }
  // Superficie paramétrica f(u, v) con u y v de 0 a 1. Las normales salen de la propia rejilla.
  // Por aquí pasa cada hoja y cada pétalo: se escribe directo en listas de números, sin crear objetos de paso.
  parche(nu, nv, f, { col = '#ffffff', dat = [0, 0, 0.3, 0.5], uv, cierra = false, voltea = false } = {}) {
    const e = this.m.elements,
      base = this.n,
      w = nu + 1,
      P = new Float64Array(w * (nv + 1) * 3),
      deCol = typeof col === 'function',
      deDat = typeof dat === 'function',
      fijo = deCol ? null : tono(col),
      k = voltea ? -1 : 1
    for (let j = 0, o = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++, o += 3) {
        const u = i / nu,
          v = j / nv,
          s = f(u, v),
          x = s[0],
          y = s[1],
          z = s[2]
        P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]
        P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]
        P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]
        const c = deCol ? col(u, v) : fijo
        this.col.push(c[0], c[1], c[2])
        if (uv) {
          const q = uv(u, v)
          this.uv.push(q[0], q[1])
        } else this.uv.push(u, v)
        const d = deDat ? dat(u, v) : dat
        this.dat.push(d[0], d[1], d[2], d[3])
        this.ver.push(this.verticilo)
      }
    const lado = (i) => (cierra ? ((i % nu) + nu) % nu : i < 0 ? 0 : i > nu ? nu : i)
    for (let j = 0, o = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++, o += 3) {
        let nx = 0,
          ny = 0,
          nz = 0,
          l = 0
        // Donde la rejilla se junta en un punto, la normal se toma de una casilla vecina.
        for (let h = 0; h < 14; h += 2) {
          const J = limita(j + VECINAS[h + 1], 0, nv),
            I = cierra ? i + VECINAS[h] : limita(i + VECINAS[h], 0, nu),
            c = lado(I),
            a1 = (J * w + lado(I + 1)) * 3,
            a0 = (J * w + lado(I - 1)) * 3,
            b1 = (min(nv, J + 1) * w + c) * 3,
            b0 = (max(0, J - 1) * w + c) * 3,
            ax = P[a1] - P[a0],
            ay = P[a1 + 1] - P[a0 + 1],
            az = P[a1 + 2] - P[a0 + 2],
            bx = P[b1] - P[b0],
            by = P[b1 + 1] - P[b0 + 1],
            bz = P[b1 + 2] - P[b0 + 2]
          nx = ay * bz - az * by
          ny = az * bx - ax * bz
          nz = ax * by - ay * bx
          l = sqrt(nx * nx + ny * ny + nz * nz)
          if (l > 1e-14) break
        }
        l = k / (l || 1)
        this.pos.push(P[o], P[o + 1], P[o + 2])
        this.nor.push(nx * l, ny * l, nz * l)
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = base + j * w + i,
          b = a + w
        if (voltea) this.idx.push(a, b, a + 1, a + 1, b, b + 1)
        else this.idx.push(a, a + 1, b, a + 1, b + 1, b)
      }
    return this
  }
  // Tallo o filamento que sigue una lista de puntos [x, y, z, radio].
  tubo(pts, lados, op = {}) {
    const n = pts.length - 1,
      marcos = []
    let N = normalA(unidad(resta(pts[1], pts[0])))
    for (let i = 0; i <= n; i++) {
      const d = unidad(resta(pts[min(n, i + 1)], pts[max(0, i - 1)]))
      N = unidad(resta(N, d.map((c) => c * punto(N, d))))
      marcos.push([N, cruz(d, N)])
    }
    const total = pts.reduce((s, p, i) => (i ? s + largo(resta(p, pts[i - 1])) : 0), 0)
    return this.parche(
      lados,
      n,
      (u, v) => {
        const i = round(v * n),
          p = pts[i],
          [a, b] = marcos[i],
          c = cos(u * TAU) * p[3],
          s = sin(u * TAU) * p[3]
        return [p[0] + a[0] * c + b[0] * s, p[1] + a[1] * c + b[1] * s, p[2] + a[2] * c + b[2] * s]
      },
      { cierra: true, uv: (u, v) => [u, v * total], voltea: true, ...op },
    )
  }
  // Cuerpo de revolución sobre +Y: perfil(v) devuelve [radio, altura].
  torno(lados, pasos, perfil, op = {}) {
    return this.parche(
      lados,
      pasos,
      (u, v) => {
        const [r, y] = perfil(v, u * TAU)
        return [cos(u * TAU) * r, y, -sin(u * TAU) * r]
      },
      { cierra: true, ...op },
    )
  }
  esfera(r, lados = 10, op = {}, alta = 1) {
    return this.torno(lados, max(4, round(lados * 0.6)), (v) => [sin(v * PI) * r, -cos(v * PI) * r * alta], op)
  }
  geometria({ verticilos = false, ejes = false } = {}) {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3))
    // Cuatro bytes por vértice: las tarjetas gráficas leen alineado y no tienen que convertir.
    const alinea = (Tipo, lista, f) => {
      const a = new Tipo((lista.length / 3) * 4)
      for (let i = 0, k = 0; i < lista.length; i += 3, k += 4) for (let j = 0; j < 3; j++) a[k + j] = f(lista[i + j])
      return new BufferAttribute(a, 4, true)
    }
    g.setAttribute('normal', alinea(Int8Array, this.nor, (x) => round(x * 127)))
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2))
    // Raíz cuadrada del color lineal: ocho bits alcanzan sin que se noten escalones en lo oscuro.
    g.setAttribute('color', alinea(Uint8Array, this.col, (x) => round(255 * sqrt(limita(x)))))
    const d = new Uint8Array(this.dat.length)
    for (let i = 0; i < d.length; i++) d[i] = i % 4 ? round(255 * limita(this.dat[i])) : this.dat[i]
    g.setAttribute('dato', new BufferAttribute(d, 4, false))
    if (verticilos) g.setAttribute('verticilo', new BufferAttribute(Uint8Array.from(this.ver), 1, false))
    if (ejes) {
      const q = new Float32Array(this.pos.length)
      q.set(this.ejes || [])
      g.setAttribute('eje', new BufferAttribute(q, 3))
    }
    g.setIndex(this.n > 65535 ? new BufferAttribute(Uint32Array.from(this.idx), 1) : new BufferAttribute(Uint16Array.from(this.idx), 1))
    return g
  }
}
