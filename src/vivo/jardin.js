import { CLASE, DORADO, PI, RAD, TAU, abs, coloca, cos, cruz, floor, funde, limita, max, mezcla, min, normalA, pow, rampa, round, semilla, sin, sqrt, suave, suma, unidad, Malla } from './base.js'
import * as H from './hoja.js'
import { ESPECIES } from './especies.js'
import { ANTIGUAS } from './antiguas.js'
import { pinta } from './flor.js'
import * as F0 from './flores.js'
import * as U0 from './fruto.js'
import { LEJOS } from './lejos.js'

// Plantas de hoy: árboles, cactus, flores de jardín y cultivos. Medidas en metros.
// calidad.fino: en un jardín con miles de plantas cada pieza lleva menos triángulos que cuando se estudia una sola.
export const calidad = { fino: 1 }
const { foliolo, nervio } = H, { carta } = F0
const con = (f) => (M, h, r, o) => f(M, h, r, { ...o, fino: (o?.fino ?? 1) * calidad.fino })
const hoja = con(H.hoja), lamina = con(H.lamina), palmeada = con(H.palmeada), dibujaFlor = con(F0.dibujaFlor), dibujaFruto = con(U0.dibujaFruto)
const tallo = (r = 0.5) => [CLASE.tallo, 0.15, 0.35, r]
// ---------- Flores y frutos en las ramas ----------
// Una flor se arma una vez y se copia muchas: así un árbol florece completo sin tardar.
const FLOR_CHILE = { sepalos: { n: 5, largo: 0.16, ancho: 0.5, beta: [0.6, 1.1], col: ['#5b7d33', '#8bab52'], abre: 70, radio: 0.04 }, petalos: { n: 5, largo: 0.44, ancho: 0.52, beta: [0.7, 0.95], abre: 80, radio: 0.05, cae: 0.2, pinta: pinta({ base: '#f1efdc', punta: '#ffffff' }) }, estambres: { n: 5, largo: 0.1, abre: 14, col: '#e9ead0', antera: { largo: 0.09, grueso: 0.02, col: '#5f6d9a' } }, pistilo: { largo: 0.16, grueso: 0.014, col: '#a7bf58', estigma: { talla: 0.018 } } }
const copias = new Map()
const molde = (id, i, op) => {
  const k = id + i + JSON.stringify(op || 0) + calidad.fino
  if (!copias.has(k)) copias.set(k, dibujaFlor(new Malla(), id === 'chile' ? FLOR_CHILE : id, semilla(i * 17 + 5), { sinPie: true, fino: 0.4, ...op }))
  return copias.get(k)
}
// Racimos a lo largo de la ramita: n flores de cierta talla, abiertas hacia afuera.
const floresEnRama = ({ id, n = 40, talla = 0.12, desde = 0.2, junta = 1, fondo = 0.7, cuelga = 0, abre = 78 }) => (M, S, r) => {
  const total = S.reduce((s, x) => s + x[1], 0)
  for (const [en, l, ang] of S) {
    const m = max(1, round((n * l) / total))
    for (let i = 0; i < m; i++) {
      const t = mezcla(desde, 1, pow((i + r()) / m, 1 / junta)),
        p = en(limita(t)),
        a = ang + (r() - 0.5) * 2 * abre * RAD,
        k = talla * mezcla(0.8, 1.15, r()),
        d = [sin(a), cos(a) - cuelga, (r() - 0.2) * fondo * 2]
      M.pega(molde(id, i % 3), coloca([p[0] + d[0] * k * 0.35, p[1] + d[1] * k * 0.35, p[2] + (r() - 0.3) * 0.08], d, r() * TAU, k), mezcla(0.8, 1.1, r()))
    }
  }
}
// Panículas: flores apretadas alrededor de un eje que sale de la punta (jacaranda).
const paniculas = ({ id, n = 5, flores = 16, largo = 0.4, talla = 0.1, forma = (t) => sin(PI * (0.2 + 0.75 * t)), ancho = 0.12, col = '#8d7a5c' }) => (M, S, r) => {
  for (let k = 0; k < n; k++) {
    const [en, , ang] = S[k % S.length],
      o = en(0.98 - 0.3 * floor(k / S.length)),
      a = ang + (r() - 0.5) * 0.5,
      l = largo * mezcla(0.8, 1.15, r())
    M.tubo([[...o, 0.005], [o[0] + sin(a) * l, o[1] + cos(a) * l, o[2] + 0.04, 0.002]], 4, { col, dat: tallo() })
    for (let i = 0; i < flores; i++) {
      const t = (i + 0.5) / flores,
        g = i * DORADO,
        w = ancho * forma(t),
        p = [o[0] + sin(a) * l * t + cos(g) * w, o[1] + cos(a) * l * t + (r() - 0.5) * 0.02, o[2] + sin(g) * w * 0.8 + 0.03]
      M.pega(molde(id, i % 3), coloca(p, [cos(g), 0.1 + (r() - 0.5) * 0.7, sin(g) * 0.8 + 0.25], r() * TAU, talla * mezcla(0.8, 1.1, r())), mezcla(0.82, 1.08, r()))
    }
  }
}
// Frutos con volumen colgados de las ramas. Solo se ven en su temporada.
// Punto del tronco a cierta altura: [x, y, z, radio].
const enTronco = (E, y) => {
  const T = E.tallos[0].p,
    i = max(1, T.findIndex((p) => p[1] >= y)),
    a = T[i - 1],
    b = T[i],
    t = limita((y - a[1]) / (b[1] - a[1] || 1))
  return [0, 1, 2, 3].map((k) => mezcla(a[k], b[k], t))
}
const frutosEnRama = ({ id, n = 60, talla, racimo = 1, baja = 1.4, fuera = 0.55 }) => (M, r, lod, E) => {
  const B = E.brotes.filter((b) => b.p[1] > 0.6 && b.fin),
    c = [0, 1, 2].map((k) => B.reduce((s, b) => s + b.p[k], 0) / max(1, B.length)),
    F = new Malla()
  dibujaFruto(F, id, r, { fino: [0.55, 0.36, 0.28][lod], rabo: !lod })
  const m = [n, n, n * 0.6][lod]
  for (let i = 0; i < m && B.length; i++) {
    const b = B[floor(r() * B.length)]
    for (let j = 0; j < racimo; j++) {
      // Hacia la orilla de la copa, donde llega la luz.
      const o = suma(b.p, unidad([b.p[0] - c[0], (b.p[1] - c[1]) * 0.4, b.p[2] - c[2]]), fuera * (0.6 + 0.6 * r())),
        p = [o[0] + (r() - 0.5) * 2.4 * talla * (racimo - 1), o[1] - talla * baja - r() * 0.1, o[2] + (r() - 0.5) * 2.4 * talla * (racimo - 1)]
      M.brota('fruto', r(), suma(p, [0, 1, 0], talla * 0.6), () => M.pega(F, coloca(p, [(r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3], r() * TAU, talla * mezcla(0.85, 1.1, r())), mezcla(0.9, 1.06, r())))
    }
  }
}
// Flores de verdad donde de lejos hay cartas: E.flores guarda lugar, dirección y tamaño.
const floresEnteras = (id, op = {}) => (M, r, lod, E) => {
  if (lod) return
  const F = [0, 1].map((i) => dibujaFlor(new Malla(), id, semilla(i * 31 + 3), { fino: op.fino ?? 0.7, sinPie: op.sinPie ?? true }))
  E.flores.forEach((f, i) => M.brota('flor', f.az, f.p, () => M.pega(F[i % 2], coloca(f.p, f.n, f.az * TAU, f.t * (op.talla ?? 0.94)))))
}
// Celosía por la que trepa la enredadera.
const enrejado = (M, r, lod) => {
  const h = 2.35, w = 0.5, palo = (a, b) => M.tubo([[...a, 0.018], [...b, 0.018]], lod ? 3 : 5, { col: (u, v) => rampa(['#7d6748', '#a58c66', '#8a7352'], limita(0.5 + 0.5 * sin(v * 23 + u * 9))), dat: [CLASE.tallo, 0, 0.15, 0.5] })
  for (const x of [-w, w]) palo([x, 0, 0], [x, h, 0])
  for (let i = 1; i < 5; i++) palo([-w * 1.12, i * 0.55, 0.02], [w * 1.12, i * 0.55, 0.02])
}
const junta = (...f) => (M, r, lod, E) => f.forEach((g) => g(M, r, lod, E))

// ---------- Plantas de campo: un solo dibujo sirve de cerca (con volumen) y de lejos (como carta) ----------
// porte(M, r, op) dibuja la planta en una unidad de alto. op.vivo: con volumen; op.flor, op.fruto: qué lleva la carta.
const enEpoca = (M, r, op, cual, p, f) => (op.vivo ? M.brota(cual, r() * 0.94, p, f) : op[cual] && f())
const campo = (alto, sem, mata, porte, resto = {}) => ({
  alto, semilla: sem, rigidez: 0.05, detalle: 2, hoja: {}, florece: true,
  mata: { n: 5, radio: 0.4, alto, ancho: 0.8, abre: 10, dibujos: 2, cruce: 1, sombra: 0.55, dobla: 0.04, desde: 1, ...mata, dibuja: (M, r, i, flor, fruto) => porte(M, r, { flor, fruto, i }) },
  cuerpo: (M, r, lod, E) => { if (!lod) for (const f of E.pies) M.con(coloca(f.p, f.d, f.giro, f.h), () => porte(M, r, { vivo: true })) },
  ...resto,
})
// Tallo curvo con hojas alrededor. Devuelve cómo llegar a cualquier punto.
function vara(M, r, { alto = 1, grueso = 0.012, col = '#6b8a3f', o = [0, 0, 0], d = [0, 1, 0], comba = 0.12, lados = 6, punta = 0.55 }) {
  const f = r() * TAU,
    en = (t) => suma(suma(o, unidad(d), alto * t), [cos(f), 0, sin(f)], comba * alto * t * t)
  M.tubo([0, 0.25, 0.5, 0.75, 1].map((t) => [...en(t), grueso * mezcla(1, punta, t)]), lados, { col, dat: tallo() })
  return en
}
// Hojas en espiral a lo largo de una vara.
function hojas(M, r, en, h, { n = 10, desde = 0.08, hasta = 0.9, talla = 0.2, forma = () => 1, abre = [78, 40], giro = DORADO, fino = 0.7, opuestas = false }) {
  for (let i = 0; i < n; i++) {
    const t = mezcla(desde, hasta, n > 1 ? i / (n - 1) : 0.5),
      p = en(t),
      a0 = opuestas ? floor(i / 2) * (PI / 2) + (i % 2) * PI : i * giro + r() * 0.4,
      w = mezcla(abre[0], abre[1], t) * RAD + (r() - 0.5) * 0.25,
      k = talla * forma(t) * mezcla(0.85, 1.12, r()),
      // La cara de la hoja mira hacia arriba.
      d = [cos(a0) * sin(w), cos(w), sin(a0) * sin(w)]
    M.con(mira(p, d, k / (h.largo || 1)), () => hoja(M, h, r, { fino }))
  }
}
// Coloca una hoja que crece hacia d con el haz hacia arriba.
function mira(p, d, k) {
  const y = unidad(d),
    x = unidad(cruz(y, [0, 1, 0.0001])),
    z = cruz(x, y),
    m = coloca([0, 0, 0])
  m.set(x[0] * k, y[0] * k, z[0] * k, p[0], x[1] * k, y[1] * k, z[1] * k, p[1], x[2] * k, y[2] * k, z[2] * k, p[2], 0, 0, 0, 1)
  return m
}
const florEn = (M, r, op, id, p, d, k, o = {}) => enEpoca(M, r, op, 'flor', p, () => M.con(coloca(p, d, r() * TAU, k), () => dibujaFlor(M, id, r, { sinPie: true, fino: op.vivo ? 0.75 : 0.5, ...o })))
const frutoEn = (M, r, op, id, p, d, k, o = {}) => enEpoca(M, r, op, 'fruto', suma(p, d, k * 0.5), () => M.con(coloca(p, d, r() * TAU, k), () => dibujaFruto(M, id, r, { fino: op.vivo ? 0.7 : 0.4, ...o })))

// ---------- Cactus y magueyes ----------
// Columna con costillas y areolas; q.x cuenta costillas y q.y areolas para que la tarjeta gráfica pinte las espinas.
function columna(M, pts, n, lod, { col = ['#46663a', '#7c9a5b'], hondo = 0.2, areola = 0.09 } = {}) {
  const lados = n * [5, 3, 2][lod],
    N = normalA(unidad([0, 1, 0]))
  let s = 0
  const S = pts.map((p, i) => (i && (s += sqrt([0, 1, 2].reduce((q, k) => q + (p[k] - pts[i - 1][k]) ** 2, 0))), s))
  const marcos = []
  let X = N
  pts.forEach((p, i) => {
    const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], d = unidad([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
    X = unidad(suma(X, d, -(X[0] * d[0] + X[1] * d[1] + X[2] * d[2])))
    marcos.push([X, cruz(d, X)])
  })
  M.parche(lados, pts.length - 1, (u, v) => {
    const i = round(v * (pts.length - 1)), p = pts[i], [A, B] = marcos[i], a = u * TAU, q = p[3] * (1 - hondo * pow(abs(cos((a * n) / 2)), 1.4))
    return [0, 1, 2].map((k) => p[k] + (A[k] * cos(a) + B[k] * sin(a)) * q)
  }, { cierra: true, voltea: true, col: (u, v) => rampa(col, limita(0.25 + 0.6 * abs(sin((u * TAU * n) / 2)) + 0.15 * v)), dat: [CLASE.espina, 0, 0.35, 0.5], uv: (u, v) => [u * n + 0.0001, S[round(v * (pts.length - 1))] / areola] })
}
const cupula = (pts) => { const [x, y, z, R] = pts[pts.length - 1], a = pts[pts.length - 2], d = unidad([x - a[0], y - a[1], z - a[2]]); for (const t of [0.35, 0.65, 0.88, 1]) pts.push([x + d[0] * R * t, y + d[1] * R * t, z + d[2] * R * t, R * sqrt(max(0.0004, 1 - t * t))]); return pts }
const saguaro = {
  alto: 9, semilla: 201, rigidez: 0.001, hoja: {}, raiz: 'extendida',
  cuerpo(M, r, lod) {
    const n = 16, m = [22, 12, 7][lod], tronco = []
    for (let i = 0; i <= m; i++) { const t = i / m; tronco.push([0.1 * sin(t * 2), t * 8.6, 0.08 * sin(t * 3), 0.27 * mezcla(0.82, 1, sin(PI * limita(t * 0.85 + 0.12)))]) }
    columna(M, cupula(tronco), n, lod)
    const brazos = 4, puntas = [tronco[tronco.length - 1]]
    for (let i = 0; i < brazos; i++) {
      const a = i * DORADO + r(), y = mezcla(2.9, 4.9, r()), l = mezcla(1.6, 3.6, r()), fuera = mezcla(0.62, 0.9, r()), p = [], k = [16, 9, 6][lod], R = mezcla(0.15, 0.2, r())
      // Codo hacia afuera y luego hacia arriba.
      for (let j = 0; j <= k; j++) { const t = j / k, c = min(1, t * 2.6), x = sin(c * PI * 0.5) * fuera, h = (1 - cos(c * PI * 0.5)) * fuera * 0.8 + max(0, t - 0.385) * l * 1.6; p.push([cos(a) * x, y + h, sin(a) * x, R * mezcla(0.7, 1, min(1, t * 3))]) }
      M.brota(0.34 + i * 0.12, 0, [0, y, 0], () => columna(M, cupula(p), 12, lod))
      puntas.push(p[p.length - 1])
    }
    for (const [x, y, z, ] of puntas) for (let i = 0; i < (lod > 1 ? 4 : 9); i++) {
      const a = i * DORADO, q = 0.06 + 0.1 * sqrt(i / 9), p = [x + cos(a) * q, y - q * 0.5, z + sin(a) * q]
      M.brota('flor', r() * 0.9, p, () => (lod ? M.con(coloca(p, [cos(a) * 0.6, 1, sin(a) * 0.6], 0, 0.06), () => M.esfera(1, 5, { col: '#f4f1dc', dat: [CLASE.petalo, 0.6, 0.2, 0.5] })) : M.pega(molde('saguaro', i % 3), coloca(p, [cos(a) * 0.6, 1, sin(a) * 0.6], a, 0.13))))
      if (i % 2) M.brota('fruto', r() * 0.9, p, () => M.con(coloca(p, [cos(a) * 0.7, 1, sin(a) * 0.7], 0, 0.05), () => M.esfera(1, 6, { col: '#b3302f', dat: [CLASE.piel, 0.1, 0.5, 0.5] }, 1.5)))
    }
  },
}
const nopal = {
  alto: 2.8, semilla: 203, rigidez: 0.003, detalle: 1.6, hoja: {},
  cuerpo(M, r, lod) {
    const lados = [14, 9, 6][lod], alto = [9, 6, 4][lod], puntas = []
    // Penca: tallo aplanado. Las hojas verdaderas son diminutas y se caen pronto.
    const penca = (o, d, lado, L, nivel, nace) => {
      const y = unidad(d), x = unidad(suma(lado, y, -(lado[0] * y[0] + lado[1] * y[1] + lado[2] * y[2]))), z = cruz(x, y), W = L * 0.36
      M.brota(nace, 0, o, () => M.parche(lados, alto, (u, v) => { const a = u * TAU, h = pow(sin(PI * limita(v * 0.985 + 0.008)), 0.62) * mezcla(0.62, 1.08, pow(v, 0.7)), p = cos(a) * W * h, q = sin(a) * L * 0.062 * pow(max(h, 0.02), 0.6); return [0, 1, 2].map((k) => o[k] + x[k] * p + y[k] * v * L + z[k] * q) }, { cierra: true, voltea: true, col: (u, v) => rampa(nivel < 1 ? ['#6d6a44', '#7f8450'] : ['#4f7440', '#86a75c', '#9abf6a'], limita(nivel * 0.22 + v * 0.35)), dat: [CLASE.espina, 1, 0.4, 0.5], uv: (u, v) => [0.5 + (cos(u * TAU) * 0.5 + 0.5) * 5, v * 7] }))
      puntas.push({ o, x, y, z, L, W, nivel, nace })
      if (nivel > 3) return
      const n = nivel === 0 ? 3 : r() < 0.6 ? 2 : 1
      for (let i = 0; i < n; i++) {
        const s = n === 1 ? (r() - 0.5) * 0.9 : (i / (n - 1) - 0.5) * 1.5, p = [0, 1, 2].map((k) => o[k] + x[k] * sin(s) * W * 0.92 + y[k] * L * (0.55 + 0.42 * cos(s)))
        const g = (r() - 0.5) * 1.5
        penca(p, suma(suma(y, x, sin(s) * 0.95), z, (r() - 0.5) * 0.7), suma(x.map((c) => c * cos(g)), z, sin(g)), L * mezcla(0.76, 0.92, r()), nivel + 1, min(0.9, nace + 0.16))
      }
    }
    for (let i = 0; i < 3; i++) { const a = i * DORADO + r(); penca([cos(a) * 0.22, -0.05, sin(a) * 0.22], [cos(a) * 0.35, 1, sin(a) * 0.35], [sin(a), 0, -cos(a)], 0.78, 0, 0.01) }
    for (const q of puntas) if (q.nivel > 1) for (let i = 0; i < 4; i++) {
      const s = (i / 3 - 0.5) * 1.7, p = [0, 1, 2].map((k) => q.o[k] + q.x[k] * sin(s) * q.W * 0.94 + q.y[k] * q.L * (0.52 + 0.47 * cos(s))), d = suma(q.y, q.x, sin(s))
      if (r() < 0.3) M.brota('flor', r() * 0.9, p, () => (lod ? M.con(coloca(suma(p, d, 0.05), d, 0, 0.045), () => M.esfera(1, 5, { col: '#f2c12c', dat: [CLASE.petalo, 0.6, 0.2, 0.5] })) : M.pega(molde('cactus', i % 3), coloca(suma(p, d, 0.05), d, r() * 6, 0.1))))
      else if (r() < 0.8) M.brota('fruto', r() * 0.9, p, () => M.con(coloca(suma(p, d, 0.035), d, 0, 0.085), () => dibujaFruto(M, 'tuna', r, { fino: lod ? 0.35 : 0.6, rabo: false })))
    }
  },
}
const biznaga = {
  alto: 1.1, semilla: 205, rigidez: 0, detalle: 2, hoja: {},
  cuerpo(M, r, lod) {
    const n = 26, m = [16, 9, 6][lod], pts = []
    for (let i = 0; i <= m; i++) { const v = i / m; pts.push([0, 1.02 * (0.5 - 0.5 * cos(PI * mezcla(0.1, 0.985, v))) - 0.03, 0, 0.44 * pow(sin(PI * mezcla(0.1, 0.985, v)), 0.62)]) }
    columna(M, pts, n, lod, { col: ['#3f6136', '#6f9455'], hondo: 0.2, areola: 0.075 })
    if (!lod) for (let i = 0; i < n; i++) for (let j = 1; j < 15; j++) {
      // Espinas: son hojas modificadas, duras y sin verde.
      const a = ((i + 0.5) / n) * TAU + (j % 2 ? 0 : 0), t = mezcla(0.12, 0.96, j / 15), q = pts[round(t * m)], R = q[3], p = [-cos(a) * R, q[1], sin(a) * R], f = [-cos(a), 0.35 + (t - 0.5), sin(a)]
      for (let k = 0; k < 3; k++) { const e = suma(f, [(r() - 0.5) * 1.3, (r() - 0.5) * 1.3, (r() - 0.5) * 1.3]); M.tubo([[...p, 0.0035], [...suma(p, unidad(e), 0.055 + 0.03 * r()), 0.0006]], 3, { col: rampa(['#d9b45a', '#f1dfa4'], r()), dat: tallo(r()) }) }
    }
    M.torno(12, 3, (v) => [0.13 * sin(v * PI * 0.5), 1.0 - 0.03 * v], { col: '#d9cc9b', dat: [CLASE.polen, 0, 0.1, 0.5] })
    for (let i = 0; i < 12; i++) { const a = i * DORADO, q = 0.05 + 0.1 * sqrt(i / 12), p = [cos(a) * q, 1.0 - q * 0.2, sin(a) * q]; M.brota('flor', r() * 0.9, p, () => (lod ? M.con(coloca(p, [cos(a) * 0.4, 1, sin(a) * 0.4], 0, 0.035), () => M.esfera(1, 5, { col: '#f4cf35', dat: [CLASE.petalo, 0.6, 0.2, 0.5] })) : M.pega(molde('cactus', i % 3), coloca(suma(p, [0, 1, 0], 0.03), [cos(a) * 0.4, 1, sin(a) * 0.4], a, 0.085)))) }
  },
}
const maguey = {
  alto: 1.9, semilla: 207, rigidez: 0.002, detalle: 1.8, hoja: {},
  cuerpo(M, r, lod) {
    const n = 32, m = [11, 6, 4][lod], lados = [8, 6, 4][lod]
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = i * DORADO, inc = mezcla(4, 84, pow(t, 0.8)) * RAD, L = mezcla(1.3, 1.65, sin(PI * min(1, t + 0.2))) * mezcla(0.92, 1.06, r()), W = 0.25 * mezcla(0.7, 1.1, t), dir = [cos(a), sin(a)], lado = [-sin(a), 0, cos(a)]
      const en = (v) => { const w = inc + 0.2 * sin(PI * v) - 0.2 * v * v, s = L * v; return [dir[0] * (0.09 + sin(w) * s), 0.04 + 0.22 * (1 - t) + cos(w) * s, dir[1] * (0.09 + sin(w) * s), w] }
      M.brota(0.02 + 0.5 * (1 - t) * 0.9, 0, [0, 0.05, 0], () => M.parche(lados, m, (u, v) => {
        // Penca gruesa y acanalada, con aguijón en la punta.
        const [x, y, z, w] = en(v), an = u * TAU, h = pow(limita(1 - v), 0.62) * mezcla(0.72, 1.08, sin(PI * min(1, v * 1.5))) + 0.004, c = cos(an) * W * h, g = (sin(an) > 0 ? 0.16 : 0.5) * sin(an) * W * h * 0.8 + pow(cos(an), 2) * W * h * 0.42, nn = [-cos(w) * dir[0], sin(w), -cos(w) * dir[1]]
        return [x + lado[0] * c + nn[0] * g, y + nn[1] * g, z + lado[2] * c + nn[2] * g]
      }, { cierra: true, col: (u, v) => (v > 0.96 ? [0.03, 0.02, 0.015] : rampa(['#4c6d62', '#7f9f8f', '#a3bba8'], limita(0.2 + 0.5 * v + 0.25 * sin(u * TAU)))), dat: [CLASE.paralela, 0.1, 0.35, r()] }))
      if (!lod) for (let j = 1; j < 13; j++) for (const s of [-1, 1]) { const v = j / 14, [x, y, z, w] = en(v), h = pow(1 - v, 0.62) * mezcla(0.72, 1.08, sin(PI * min(1, v * 1.5))) * W, nn = [-cos(w) * dir[0], sin(w), -cos(w) * dir[1]], p = [x + lado[0] * s * h + nn[0] * h * 0.42, y + nn[1] * h * 0.42, z + lado[2] * s * h + nn[2] * h * 0.42]; M.tubo([[...p, 0.006], [p[0] + lado[0] * s * 0.02, p[1] + 0.006, p[2] + lado[2] * s * 0.02, 0.0008]], 3, { col: '#4a2f22', dat: tallo() }) }
    }
    // Quiote: florece una sola vez, después de muchos años. Al secarse sostiene las cápsulas con semillas.
    for (const epoca of ['flor', 'fruto']) M.brota(epoca, 0.05, [0, 0.4, 0], () => {
      const H = 5.4, seca = epoca === 'fruto'
      M.tubo([0, 0.3, 0.6, 1].map((t) => [0.04 * sin(t * 4), 0.3 + H * t, 0, mezcla(0.075, 0.02, t) * (seca ? 1.03 : 1)]), lod ? 5 : 9, { col: seca ? '#9c9565' : ['#7f9a5c', '#a5ab6c'][lod ? 1 : 0], dat: tallo() })
      for (let i = 0; i < 18; i++) { const t = mezcla(0.5, 0.98, i / 17), a = i * DORADO, l = mezcla(0.85, 0.2, (t - 0.5) * 2), y = 0.3 + H * t, e = [cos(a) * l, y + l * 0.35, sin(a) * l]; M.tubo([[0, y, 0, 0.018], [e[0] * 0.6, y + l * 0.12, e[2] * 0.6, 0.014], [...e, 0.01]], 4, { col: '#8f9c5a', dat: tallo() }); for (let j = 0; j < (lod ? 3 : seca ? 7 : 14); j++) { const p = suma(e, [(r() - 0.5) * 0.3, r() * 0.16, (r() - 0.5) * 0.3]); M.con(coloca(p, [(r() - 0.5), 1, (r() - 0.5)], 0, lod ? [0.13, 0.09, 0.13].map((x) => x * (seca ? 0.75 : 1)) : seca ? [0.026, 0.048, 0.026] : [0.018, 0.055, 0.018]), () => M.esfera(1, 5, { col: rampa(seca ? ['#7a7a48', '#5f5238'] : ['#b9b44a', '#e6cf56'], r()), dat: [seca ? CLASE.piel : CLASE.petalo, 0.5, 0.2, r()] })) } }
    })
  },
}

// ---------- Árboles ----------
const liso = (col, celdas = 9) => ({ tipo: 'lisa', col, celdas, talla: 1, liquen: 0.4 })
const conHorqueta = (n, desde, abre, pie) => ({ n, desde, abre, pie })
const { jacaranda, encino, pino, ahuehuete, ceiba, palma, secuoya, araucaria, helecho, helechito, cola, sauce } = ESPECIES
const { ginkgo, magnolia, cicada, nenufar } = ANTIGUAS
const cacaoEnTronco = (M, r, lod, E) => {
  // Caulifloria: el cacao da flor y fruto directamente en el tronco y las ramas viejas.
  const F = new Malla()
  dibujaFruto(F, 'cacao', r, { fino: [0.7, 0.42, 0.3][lod] })
  for (const [i, t] of E.tallos.slice(0, 7).entries()) for (let k = 0; k < (i ? 3 : 9); k++) {
    const q = i ? t.p[floor(mezcla(0.1, 0.6, r()) * (t.p.length - 1))] : enTronco(E, mezcla(0.6, 2.5, (k + r()) / 9))
    if (q[1] < 0.5 || q[3] < 0.02) continue
    const a = (i * 7 + k) * DORADO, p = [q[0] + cos(a) * (q[3] + 0.07), q[1] - 0.16, q[2] + sin(a) * (q[3] + 0.07)]
    M.brota('fruto', r() * 0.8, [q[0], q[1], q[2]], () => M.pega(F, coloca(p, [cos(a) * -0.25, 1, sin(a) * -0.25], r() * 6, 0.24 * mezcla(0.8, 1.1, r()))))
    if (!lod) for (let f = 0; f < 5; f++) { const b = a + 0.7 + f * 0.35, o = [q[0] + cos(b) * (q[3] + 0.012), q[1] + 0.05 * f - 0.1, q[2] + sin(b) * (q[3] + 0.012)]; M.brota('flor', r() * 0.8, o, () => M.pega(molde('chile', f % 3), coloca(o, [cos(b), 0.1, sin(b)], b, 0.026))) }
  }
}
const zancos = (M, r, lod, E) => {
  // Raíces aéreas: nacen del tronco, se arquean y entran al lodo.
  const n = [17, 12, 8][lod]
  for (let i = 0; i < n; i++) {
    const a = i * DORADO + r() * 0.4, y = mezcla(0.7, 2.9, r()), q = enTronco(E, y), l = mezcla(0.5, 1, r()) * (0.5 + y * 0.72), P = []
    for (let j = 0; j <= 8; j++) { const t = j / 8, x = l * sin(t * PI * 0.5); P.push([q[0] + cos(a) * x, y * (1 - pow(t, 2.1)) - 0.5 * pow(t, 5), q[2] + sin(a) * x, mezcla(0.05, 0.034, t)]) }
    M.brota(0.12 + 0.5 * r(), 0, [q[0], y, q[2]], () => M.tubo(P, [7, 5, 3][lod], { col: (u, v) => rampa(['#8a7460', '#6d5846', '#3f3a30'], v), dat: tallo(r()) }))
  }
  const B = E.brotes
  if (lod < 2) for (let i = 0; i < 46; i++) { const b = B[floor(r() * B.length)].p, l = 0.24 + 0.1 * r(); M.brota('fruto', r() * 0.9, b, () => M.tubo([[...b, 0.006], [b[0], b[1] - l * 0.2, b[2], 0.011], [b[0] + 0.01, b[1] - l * 0.8, b[2], 0.013], [b[0] + 0.012, b[1] - l, b[2], 0.003]], 5, { col: ['#6f8a3c', '#7d5a34'][i % 2], dat: tallo() })) }
}
const matorral = (sp) => ({ tronco: { radio: 0.045, punta: 0.006, curva: 0.05, raiz: { sube: 0.6, fuera: 0.2, lobulos: 3 } }, corteza: liso(['#5a4d3c', '#8d7c64', '#a2937a']), detalle: 1.5, rigidez: 0.03, ...sp })
const JARDIN = {
  ahuehuete, encino, ceiba, helecho, araucaria, helechito, cola, magnolia, nenufar, sauce,
  ginkgo: { ...ginkgo },
  cicada: { ...cicada },
  pino: { ...pino, cuerpo: (M, r, lod, E) => { if (lod > 1) return; const F = new Malla(); dibujaFruto(F, 'cono', r, { fino: lod ? 0.2 : 0.4 }); for (let i = 0; i < 40; i++) { const b = E.brotes[floor(r() * E.brotes.length)]; M.brota(0.6, 0, b.p, () => M.pega(F, coloca(suma(b.p, [0, -0.07, 0]), [(r() - 0.5) * 0.8, 1, (r() - 0.5) * 0.8], r() * 6, 0.13))) } } },
  secuoya,
  palma: { ...palma, cuerpo: (M, r, lod, E) => { const F = new Malla(), o = E.tallos[0].p.at(-1); dibujaFruto(F, 'coco', r, { fino: [0.6, 0.4, 0.3][lod], rabo: false }); for (let i = 0; i < 13; i++) { const a = i * DORADO, p = [o[0] + cos(a) * 0.3, o[1] - 0.12 - 0.3 * r(), o[2] + sin(a) * 0.3]; M.brota('fruto', r() * 0.6, o, () => M.pega(F, coloca(p, [cos(a) * -0.3, 1, sin(a) * -0.3], a, 0.27))) } } },
  jacaranda: { ...jacaranda, florece: { dibuja: paniculas({ id: 'jacaranda', n: 8, flores: 19, largo: 0.34, talla: 0.1, ancho: 0.12 }) } },
  oyamel: {
    alto: 32, semilla: 101,
    tronco: { radio: 0.5, conicidad: 0.85, curva: 0.01, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'placas', col: ['#3a332c', '#7d7264', '#958a7a'], celdas: 8, razon: 0.7, talla: 1.2, liquen: 0.4 },
    eje: { ramas: 95, verticilo: 5, base: 0.1, junta: 0.94, angulo: [102, 48], largo: (h) => 0.2 * pow(1 - h, 0.9) + 0.004, cae: 0.2, alza: 0.42, ramillas: 12, ancho: 0.42, abre: 48, desnuda: 0.16, fofo: 0.75 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.1, ancho: 0.5, n: 20, abre: 66, grueso: 0.03, col: ['#1d4a34', '#6d9a5e'], peciolo: 0 },
    ramita: { hojas: 70, talla: 0.24, laterales: 8, sub: 1, madera: '#6b5a44', angulo: 44 },
    follaje: { carta: 1.7, cada: 0.6, max: 2300, sombra: 0.3, cuelga: 0.26, pasa: [1.05, 1.1, 0.5] },
    cuerpo: (M, r, lod, E) => { for (const b of E.brotes) if (b.p[1] > 27 && r() < 0.3) M.brota('fruto', r() * 0.9, b.p, () => M.con(coloca(suma(b.p, [0, 0.09, 0]), [0, 1, 0], 0, [0.042, 0.085, 0.042]), () => M.esfera(1, lod ? 5 : 8, { col: '#4b3f63', dat: tallo(r()) }))) },
  },
  colorin: {
    alto: 8, semilla: 103,
    tronco: { radio: 0.24, punta: 0.02, curva: 0.12, raiz: { sube: 0.8, fuera: 0.4, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#5a5040', '#a59a80', '#bdb498'], celdas: 8, talla: 1, liquen: 0.4 },
    copa: { perfil: 'domo', radio: 4, base: 0.34, lobulos: 10, puntos: 800, finura: 34, horqueta: conHorqueta(3, 0.7, 42) },
    hoja: { tipo: 'digitada', foliolos: 3, tallito: 0.3, abre: 95, largo: 0.12, ancho: 0.85, beta: [0.7, 0.95], peciolo: 0.8, col: ['#2f6126', '#6f9d40'], brillo: 0.4, trans: 0.85 },
    ramita: { hojas: 50, talla: 0.165, laterales: 5, sub: 1, madera: '#8a7f67', punta: 0.3, grueso: 0.018 },
    follaje: { carta: 1.25, cada: 0.44, madera: 0.06, max: 1500 },
    caduca: true, otono: ['#c9a93a', '#9b7f2f'],
    florece: {
      dibuja(M, S, r) {
        // Racimos de «machetitos»: flores rojas en tubo, hechas para el pico del colibrí.
        for (const [en, l, ang] of S) {
          const o = en(1), L = 0.3
          M.tubo([[...o, 0.01], [o[0] + sin(ang * 0.4) * L, o[1] + L, o[2], 0.004]], 5, { col: '#8a3a2a', dat: tallo() })
          for (let i = 0; i < 30; i++) { const t = pow((i + 0.5) / 30, 0.8), a = i * DORADO, k = mezcla(0.13, 0.05, t), p = [o[0] + sin(ang * 0.4) * L * t, o[1] + L * t, o[2]], d = [cos(a) * 0.9, mezcla(0.25, 1.2, t), sin(a) * 0.9]; const q = suma(p, d, k * 0.5), f = suma(suma(p, d, k), [0, 1, 0], k * 0.18); M.tubo([[...p, 0.006], [...q, 0.013], [...f, 0.0035]], 5, { col: (u, v) => rampa(['#7d1518', '#d4201c', '#f0432c'], v), dat: [CLASE.petalo, 0.4, 0.5, r()] }) }
        }
      },
    },
    cuerpo: (M, r, lod, E) => { const F = new Malla(); dibujaFruto(F, 'colorin', r, { fino: lod ? 0.3 : 0.5 }); for (let i = 0; i < 50; i++) { const b = E.brotes[floor(r() * E.brotes.length)].p; M.brota('fruto', r() * 0.95, b, () => M.pega(F, coloca(suma(b, [0, -0.1, 0]), [(r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7], r() * 6, 0.17))) } },
  },
  framboyan: {
    alto: 10, semilla: 105,
    tronco: { radio: 0.34, punta: 0.014, curva: 0.08, raiz: { sube: 0.9, fuera: 0.7, lobulos: 6, filo: 1.8 } },
    corteza: liso(['#6d6353', '#a59b88', '#b8af9c']),
    copa: { perfil: 'parasol', radio: 8, base: 0.42, lobulos: 14, chato: 0.42, puntos: 1300, finura: 38, horqueta: conHorqueta(4, 0.72, 60) },
    hoja: { ...jacaranda.hoja, largo: 0.42, foliolos: 11, col: ['#2f6a22', '#79b03e'] },
    ramita: { hojas: 12, talla: 0.48, laterales: 4, sub: 0, madera: '#8a7f6c', angulo: 58, fondo: 0.5 },
    follaje: { carta: 1.35, cada: 0.45, madera: 0.08, max: 2100, plana: 0.8 },
    caduca: true, otono: ['#c7b13a', '#a88f2c'],
    florece: { conHoja: true, dibuja: floresEnRama({ id: 'framboyan', n: 105, talla: 0.15, desde: 0.3, junta: 1.5 }) },
    cuerpo: (M, r, lod, E) => { const F = new Malla(); dibujaFruto(F, 'framboyan', r, { fino: lod ? 0.22 : 0.4 }); for (let i = 0; i < 46; i++) { const b = E.brotes[floor(r() * E.brotes.length)].p; M.brota('fruto', r() * 0.95, b, () => M.pega(F, coloca(suma(b, [0, -0.28, 0]), [(r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3], r() * 6, 0.5))) } },
  },
  baobab: {
    alto: 18, semilla: 107,
    tronco: { radio: 2.3, punta: 0.03, curva: 0.012, panza: 0.34, raiz: { sube: 0.24, fuera: 0.2, lobulos: 6, filo: 0.8 }, acanala: 0.075 },
    corteza: { tipo: 'lisa', col: ['#6f6156', '#a3948a', '#bbada2'], talla: 2.6, liquen: 0.1 },
    copa: { perfil: 'abanico', radio: 8.6, base: 0.58, lobulos: 13, chato: 0.55, puntos: 620, finura: 30, reparto: 1.75, horqueta: conHorqueta(6, 0.92, 66) },
    hoja: { tipo: 'digitada', largo: 0.16, ancho: 0.36, foliolos: 5, beta: [1, 1.1], peciolo: 0.9, col: ['#3a6a26', '#7da343'], brillo: 0.4, trans: 0.85 },
    ramita: { hojas: 62, talla: 0.15, laterales: 6, madera: '#8a7c70', punta: 0.35, grueso: 0.016 },
    follaje: { carta: 1.6, cada: 0.6, madera: 0.16, max: 1100 },
    caduca: true, otono: ['#c2a03a', '#99802f'],
  },
  cerezo: {
    alto: 8, semilla: 109,
    tronco: { radio: 0.21, punta: 0.01, curva: 0.08, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'lenticelas', col: ['#3b2a24', '#7a5c4c', '#8f7262'], celdas: 6, talla: 0.7, liquen: 0.2 },
    copa: { perfil: 'abanico', radio: 4.8, base: 0.26, lobulos: 15, puntos: 1150, finura: 38, horqueta: conHorqueta(4, 0.62, 42) },
    hoja: { tipo: 'simple', largo: 0.1, ancho: 0.52, beta: [0.95, 1.15], dientes: [14, 0.12], col: ['#38642a', '#77a047'], brillo: 0.45, trans: 0.8 },
    ramita: { hojas: 80, talla: 0.135, laterales: 7, sub: 1, madera: '#5d463a' },
    follaje: { carta: 1.1, cada: 0.38, madera: 0.06, max: 2000 },
    caduca: true, otono: ['#d0602a', '#a83a24'],
    florece: { dibuja: floresEnRama({ id: 'cerezo', n: 150, talla: 0.085, desde: 0.08, abre: 90 }) },
    cuerpo: frutosEnRama({ id: 'cereza', n: 100, talla: 0.032, racimo: 2, baja: 2, fuera: 0.5 }),
  },
  arce: {
    alto: 19, semilla: 111,
    tronco: { radio: 0.38, punta: 0.012, curva: 0.04, raiz: { sube: 0.8, fuera: 0.45, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#443c33', '#8b8071', '#a39887'], celdas: 9, talla: 1.1, liquen: 0.5 },
    copa: { perfil: 'huevo', radio: 6, base: 0.22, lobulos: 18, puntos: 1500, finura: 42, horqueta: conHorqueta(3, 0.7, 30) },
    hoja: { tipo: 'palmeada', largo: 0.12, col: ['#2f6327', '#729c40'], trans: 0.9, brillo: 0.35, peciolo: 0.6, cae: 0.4, onda: 0.03, polar: H.SILUETA.arce },
    ramita: { hojas: 36, talla: 0.125, laterales: 6, lateral: 1.2, sub: 1, madera: '#7d715f', filo: 'opuesta', angulo: 60, fino: 0.8 },
    follaje: { carta: 1.15, cada: 0.3, madera: 0.08, max: 3600, revuelto: 1.5, sombra: 0.36 },
    caduca: true, otono: ['#e0521e', '#b3221c'],
  },
  abedul: {
    alto: 17, semilla: 113,
    tronco: { radio: 0.2, punta: 0.008, curva: 0.05, raiz: { sube: 0.7, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'lenticelas', col: ['#2c2823', '#ece8de', '#fbfaf5'], celdas: 6, talla: 0.9 },
    copa: { perfil: 'huevo', radio: 3.7, base: 0.2, lobulos: 18, puntos: 1500, finura: 44, sube: 0.24 },
    hoja: { tipo: 'simple', largo: 0.055, ancho: 0.82, beta: [0.5, 1.2], dientes: [9, 0.14], peciolo: 0.4, col: ['#4a7a2c', '#93b852'], brillo: 0.4, trans: 0.95 },
    ramita: { hojas: 130, talla: 0.1, laterales: 7, sub: 2, madera: '#5b4a3e' },
    follaje: { carta: 1.2, cada: 0.28, madera: 0.05, max: 2600, cuelga: 0.5, sube: -0.35 },
    caduca: true, otono: ['#edc43a', '#d2a028'],
  },
  mangle: {
    alto: 8.5, semilla: 115,
    tronco: { radio: 0.16, punta: 0.012, curva: 0.1, raiz: { sube: 0.3, fuera: 0.05, lobulos: 1 } },
    corteza: { tipo: 'lisa', col: ['#5a4a3a', '#8f7a64', '#a28e76'], talla: 0.9, liquen: 0.2 },
    copa: { perfil: 'domo', radio: 4, base: 0.42, lobulos: 13, puntos: 850, finura: 34, horqueta: conHorqueta(3, 0.62, 44) },
    hoja: { tipo: 'simple', largo: 0.12, ancho: 0.46, beta: [0.95, 0.85], col: ['#2a5a25', '#6b9a3c'], brillo: 0.9, trans: 0.5, nervio: '#a8b25c' },
    ramita: { hojas: 72, talla: 0.16, laterales: 6, sub: 1, madera: '#7a6650', punta: 0.45, filo: 'opuesta' },
    follaje: { carta: 1.1, cada: 0.42, madera: 0.06, max: 1700 },
    cuerpo: zancos,
  },
  cacao: {
    alto: 6, semilla: 117,
    tronco: { radio: 0.13, punta: 0.016, curva: 0.08, raiz: { sube: 0.8, fuera: 0.3, lobulos: 4 } },
    corteza: { tipo: 'lisa', col: ['#4a3c30', '#7d6a56', '#93806a'], talla: 0.8, liquen: 0.7 },
    copa: { perfil: 'domo', radio: 2.9, base: 0.38, lobulos: 9, puntos: 520, finura: 30, horqueta: conHorqueta(4, 0.66, 50) },
    hoja: { tipo: 'simple', largo: 0.28, ancho: 0.34, beta: [0.9, 1.0], cae: 0.75, col: ['#2f5a22', '#6d9638', '#a8703c'], brillo: 0.6, trans: 0.7 },
    ramita: { hojas: 20, talla: 0.36, laterales: 4, sub: 1, madera: '#6d5a48' },
    follaje: { carta: 1.15, cada: 0.4, madera: 0.05, max: 1200, cuelga: 0.35 },
    cuerpo: cacaoEnTronco,
  },
  aguacate: {
    alto: 10, semilla: 119,
    tronco: { radio: 0.26, punta: 0.012, curva: 0.06, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#433a30', '#877a69', '#9c8f7d'], celdas: 12, talla: 0.9, liquen: 0.4 },
    copa: { perfil: 'domo', radio: 4.6, base: 0.22, lobulos: 14, puntos: 1150, finura: 36, horqueta: conHorqueta(3, 0.6, 40) },
    hoja: { tipo: 'simple', largo: 0.19, ancho: 0.42, beta: [0.9, 1.05], col: ['#27521f', '#648f34'], brillo: 0.7, trans: 0.6, cae: 0.4 },
    ramita: { hojas: 48, talla: 0.22, laterales: 6, sub: 1, madera: '#6b5d48' },
    follaje: { carta: 1.2, cada: 0.4, madera: 0.07, max: 1900 },
    cuerpo: frutosEnRama({ id: 'aguacate', n: 170, talla: 0.18, fuera: 0.5 }),
  },
  naranjo: {
    alto: 5, semilla: 121,
    tronco: { radio: 0.13, punta: 0.01, curva: 0.05, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: liso(['#4a4133', '#83765f', '#978a72']),
    copa: { perfil: 'esfera', radio: 2.2, base: 0.22, lobulos: 12, puntos: 850, finura: 34, horqueta: conHorqueta(3, 0.7, 40) },
    hoja: { tipo: 'simple', largo: 0.1, ancho: 0.48, beta: [0.9, 1.0], col: ['#214e1d', '#5a8a30'], brillo: 0.9, trans: 0.5 },
    ramita: { hojas: 52, talla: 0.19, laterales: 6, sub: 1, madera: '#5f6b3a' },
    follaje: { carta: 0.8, cada: 0.27, madera: 0.045, max: 1900 },
    florece: { conHoja: true, dibuja: floresEnRama({ id: 'azahar', n: 46, talla: 0.08, desde: 0.2 }) },
    cuerpo: frutosEnRama({ id: 'naranja', n: 110, talla: 0.1, fuera: 0.42 }),
  },
  mango: {
    alto: 14, semilla: 123,
    tronco: { radio: 0.42, punta: 0.014, curva: 0.04, raiz: { sube: 0.8, fuera: 0.4, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#3b342b', '#7d7161', '#93866f'], celdas: 13, talla: 1, liquen: 0.5 },
    copa: { perfil: 'domo', radio: 6.6, base: 0.2, lobulos: 18, puntos: 1500, finura: 38, horqueta: conHorqueta(4, 0.66, 44) },
    hoja: { tipo: 'simple', largo: 0.24, ancho: 0.2, beta: [0.9, 1.05], cae: 0.6, col: ['#24501f', '#5d8a34'], brillo: 0.7, trans: 0.5 },
    ramita: { hojas: 66, talla: 0.245, laterales: 6, sub: 1, madera: '#6a6048', punta: 0.4 },
    follaje: { carta: 1.35, cada: 0.44, madera: 0.08, max: 2200 },
    florece: { conHoja: true, dibuja(M, S, r) { for (const [en, , ang] of S.slice(0, 6)) { const o = en(1), L = 0.3; for (let i = 0; i < 150; i++) { const t = r(), a = r() * TAU, w = 0.11 * (1 - t) + 0.01, p = [o[0] + sin(ang) * L * t + cos(a) * w * r(), o[1] + cos(ang) * L * t - 0.06, o[2] + sin(a) * w]; M.con(coloca(p, [0, 1, 0], 0, 0.008), () => M.esfera(1, 5, { col: rampa(['#e6d08a', '#e2a07c', '#f3e6b4'], r()), dat: [CLASE.petalo, 0.4, 0.2, r()] })) } M.tubo([[...o, 0.005], [o[0] + sin(ang) * L, o[1] + cos(ang) * L - 0.06, o[2], 0.002]], 4, { col: '#b5573f', dat: tallo() }) } } },
    cuerpo: frutosEnRama({ id: 'mango', n: 150, talla: 0.16, baja: 2, fuera: 0.75 }),
  },
  manzano: {
    alto: 6, semilla: 125,
    tronco: { radio: 0.18, punta: 0.01, curva: 0.08, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#453a30', '#8a7a66', '#9f907b'], celdas: 11, talla: 0.8, liquen: 0.6 },
    copa: { perfil: 'esfera', radio: 3.1, base: 0.26, lobulos: 12, puntos: 850, finura: 34, horqueta: conHorqueta(4, 0.68, 50) },
    hoja: { tipo: 'simple', largo: 0.08, ancho: 0.62, beta: [0.8, 0.95], dientes: [13, 0.1], col: ['#345f27', '#7ba04a'], brillo: 0.35, trans: 0.75 },
    ramita: { hojas: 54, talla: 0.15, laterales: 6, sub: 1, madera: '#6a5744' },
    follaje: { carta: 0.95, cada: 0.32, madera: 0.05, max: 1700 },
    caduca: true, otono: ['#d2b13c', '#a8772c'],
    florece: { dibuja: floresEnRama({ id: 'manzano', n: 105, talla: 0.085, desde: 0.1 }) },
    cuerpo: frutosEnRama({ id: 'manzana', n: 110, talla: 0.1, fuera: 0.5 }),
  },
  bugambilia: matorral({
    alto: 3.6, semilla: 127,
    copa: { perfil: 'esfera', radio: 2.3, base: 0.04, lobulos: 9, puntos: 520, finura: 26, chato: 0.8 },
    hoja: { tipo: 'simple', largo: 0.06, ancho: 0.66, beta: [0.7, 1.05], col: ['#33642a', '#76a044'], trans: 0.85, brillo: 0.4 },
    ramita: { hojas: 62, talla: 0.14, laterales: 6, sub: 1, madera: '#7a6248' },
    follaje: { carta: 0.85, cada: 0.27, madera: 0.03, max: 1500, cuelga: 0.35 },
    florece: { conHoja: true, dibuja: floresEnRama({ id: 'bugambilia', n: 130, talla: 0.105, desde: 0.25, junta: 1.7 }) },
  }),
  hibisco: matorral({
    alto: 2.6, semilla: 129,
    copa: { perfil: 'huevo', radio: 1.25, base: 0.05, lobulos: 12, puntos: 520, finura: 28, horqueta: conHorqueta(4, 0.1, 32, 0.12) },
    hoja: { tipo: 'simple', largo: 0.09, ancho: 0.66, beta: [0.62, 1.1], dientes: [7, 0.16], col: ['#24531f', '#5f8f34'], brillo: 0.85, trans: 0.6 },
    ramita: { hojas: 34, talla: 0.21, laterales: 5, sub: 1, madera: '#7a6a50' },
    follaje: { justo: true, carta: 0.6, cada: 0.2, madera: 0.03, max: 1100 },
    flores: { n: 72, talla: 0.22, copa: 0.3, lejos: 0.5, arriba: 0.4, desde: 1, dibuja: carta('hibisco') }, cuerpo: floresEnteras('hibisco', { fino: 0.45 }),
  }),
  nochebuena: matorral({
    alto: 2.6, semilla: 131,
    tronco: { radio: 0.04, punta: 0.006, curva: 0.05, raiz: { sube: 0.5, fuera: 0.2, lobulos: 3 } },
    copa: { perfil: 'abanico', radio: 1.25, base: 0.08, lobulos: 10, puntos: 500, finura: 28, horqueta: conHorqueta(5, 0.1, 38, 0.15) },
    hoja: { tipo: 'simple', largo: 0.14, ancho: 0.52, beta: [0.95, 1.1], lobulos: [2, 0.3], col: ['#24522a', '#5b8c3e'], brillo: 0.35, trans: 0.7, peciolo: 0.4 },
    ramita: { hojas: 26, talla: 0.28, laterales: 4, sub: 1, madera: '#7d7a58' },
    follaje: { justo: true, carta: 0.6, cada: 0.2, madera: 0.03, max: 1000 },
    flores: { n: 88, talla: 0.38, copa: -0.12, lejos: 0.55, arriba: 1.1, desde: 1, dibuja: carta('nochebuena') }, cuerpo: floresEnteras('nochebuena', { fino: 0.5 }),
  }),
  rosa: matorral({
    alto: 1.5, semilla: 133, detalle: 2,
    tronco: { radio: 0.024, punta: 0.004, curva: 0.05, raiz: { sube: 0.4, fuera: 0.2, lobulos: 3 } },
    corteza: liso(['#4c5a30', '#6f7d44', '#8a8f58']),
    // Un rosal no es un arbolito: son varias varas que salen casi del suelo.
    copa: { perfil: 'abanico', radio: 0.74, base: 0.07, lobulos: 10, puntos: 460, finura: 26, horqueta: conHorqueta(5, 0.1, 40, 0.09) },
    hoja: { tipo: 'pinnada', largo: 0.11, foliolos: 2, folio: { largo: 0.46, ancho: 0.64, beta: [0.8, 1.0], dientes: [9, 0.14], pasos: 6, cara: 2 }, abre: 66, col: ['#1f4622', '#557f38'], brillo: 0.6, trans: 0.6 },
    ramita: { hojas: 18, talla: 0.27, laterales: 4, sub: 1, madera: '#6b7a44' },
    follaje: { justo: true, carta: 0.4, cada: 0.15, madera: 0.02, max: 700 },
    flores: { n: 64, talla: 0.17, copa: 0.3, lejos: 0.55, arriba: 0.9, desde: 1, dibuja: carta('rosa') }, cuerpo: floresEnteras('rosa', { fino: 0.42 }),
  }),
  pasiflora: matorral({
    alto: 2.6, semilla: 135,
    tronco: { radio: 0.02, punta: 0.006, curva: 0.03, raiz: { sube: 0.4, fuera: 0.2, lobulos: 3 } },
    copa: { perfil: 'columna', radio: 0.72, base: 0.04, lobulos: 16, puntos: 520, finura: 30, chato: 0.8, horqueta: conHorqueta(3, 0.3, 12) },
    hoja: { tipo: 'palmeada', largo: 0.1, col: ['#2c5c26', '#6f9d40'], trans: 0.8, brillo: 0.6, peciolo: 0.4, polar: H.SILUETA.maracuya },
    ramita: { hojas: 34, talla: 0.22, laterales: 5, sub: 1, madera: '#7d8a4c' },
    follaje: { justo: true, carta: 0.5, cada: 0.19, madera: 0.03, max: 1100, cuelga: 0.3 },
    flores: { n: 70, talla: 0.19, copa: 0.2, lejos: 0.55, arriba: 0.1, desde: 1, dibuja: carta('pasiflora') },
    cuerpo: junta(floresEnteras('pasiflora', { fino: 0.4 }), frutosEnRama({ id: 'maracuya', n: 44, talla: 0.1, fuera: 0.1, baja: 0.9 }), enrejado),
  }),
  saguaro, nopal, biznaga, maguey,

  // ---------- Hojas grandes en roseta ----------
  platano: {
    alto: 5, semilla: 141, rigidez: 0.02,
    tronco: { alto: 2.5, radio: 0.16, punta: 0.72, curva: 0.06, raiz: { sube: 0.8, fuera: 0.3, lobulos: 1 } },
    corteza: { tipo: 'fibrosa', col: ['#77763f', '#a9b566', '#c0ad78'], celdas: 6, talla: 0.9 },
    roseta: { hojas: 11, angulo: [4, 74], largo: 2.6, ancho: 0.3, arco: 1.25, pliegue: 0.26, corona: 0.04, vence: 0.7, angosta: 0.42, secas: 0.12, pasos: [10, 6, 3] },
    hoja: { tipo: 'propia', largo: 1, col: ['#4f8a2e', '#9cc552'], dibuja(M, h, r) { nervio(M, 0.98, 0.02, '#c3cf83'); M.con(coloca([0, 0.13, 0]), () => lamina(M, { largo: 0.86, ancho: 0.3, beta: [0.34, 0.3], pasos: 26, cara: 6, cae: 0, varia: 0, onda: 0.02, trans: 0.95, brillo: 0.5, dientes: [15, 0.05], pinta: (u, v, az) => funde(h.col[0], h.col[1], limita(0.4 + 0.35 * abs(u) + 0.25 * sin(v * 150 + abs(u) * 6))) }, r)) } },
    cuerpo(M, r, lod, E) {
      // El racimo cuelga de un tallo que atraviesa toda la planta; en la punta queda la flor morada.
      const o = E.tallos[0].p.at(-1), F = new Malla(), a = 0.8, x = cos(a), z = sin(a), en = (t) => [o[0] + x * (0.12 + 0.5 * sin(t * 2.2)), o[1] + 0.32 * sin(t * 2.4) - 1.05 * t * t, o[2] + z * (0.12 + 0.5 * sin(t * 2.2))]
      dibujaFruto(F, 'platano', r, { fino: [0.6, 0.35, 0.25][lod] })
      M.brota('fruto', 0.05, o, () => {
        M.tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [...en(t), 0.03]), 6, { col: '#7f9348', dat: tallo() })
        for (let m = 0; m < 6; m++) for (let i = 0; i < (lod ? 7 : 12); i++) { const p = en(0.4 + m * 0.085), g = (i / (lod ? 7 : 12)) * TAU, d = [cos(g), 0, sin(g)]; M.con(coloca(suma(p, d, 0.1), [-d[0] * 0.75, -1, -d[2] * 0.75], -g, 0.19), () => M.pega(F, coloca([0, 0, 0]))) }
      })
      M.brota('flor', 0.05, o, () => { const p = en(1); M.tubo([0, 0.3, 0.6, 1].map((t) => [...en(t), 0.028]), 6, { col: '#7f9348', dat: tallo() }); M.con(coloca(suma(p, [0, -0.12, 0]), [0, -1, 0], 0, 1), () => M.torno(12, 8, (v) => [0.09 * pow(sin(PI * limita(v * 0.96 + 0.02)), 0.7) * (1.2 - v * 0.6), (v - 0.5) * 0.36], { col: (u, v) => rampa(['#5a1f3c', '#8a3352', '#a34a5e'], v), dat: [CLASE.paralela, 0.2, 0.5, 0.5] })) })
    },
  },
  maiz: {
    alto: 2.6, semilla: 143, rigidez: 0.06, detalle: 1.6,
    tronco: { alto: 2.1, radio: 0.017, punta: 0.5, curva: 0.03, raiz: { sube: 0.6, fuera: 0.6, lobulos: 1 } },
    corteza: { tipo: 'anillos', col: ['#5d7a34', '#8fab55', '#a3b866'], celdas: 2, talla: 0.3 },
    roseta: { hojas: 15, giro: 174, angulo: [20, 56], largo: 1.02, ancho: 0.18, arco: 1.6, pliegue: 0.5, corona: 19, vence: 0.6, angosta: 0.3, pasos: [10, 6, 3] },
    hoja: { tipo: 'simple', largo: 1, ancho: 0.165, peciolo: 0, vaina: 0.62, beta: [0.32, 0.75], clase: CLASE.paralela, col: ['#2f6526', '#7fae45'], nervio: '#c9d391', trans: 0.85, brillo: 0.4, pasos: 14, onda: 0.012 },
    cuerpo(M, r, lod, E) {
      const o = E.tallos[0].p.at(-1)
      // Espiga: las flores masculinas, arriba. El elote y sus cabellos: las femeninas, a media altura.
      M.brota('flor', 0.1, o, () => { for (let i = 0; i < (lod ? 5 : 11); i++) { const a = i * DORADO, w = i ? 0.55 : 0, L = i ? 0.26 : 0.4, d = unidad([cos(a) * w, 1, sin(a) * w]), f = suma(o, d, L); M.tubo([[...o, 0.005], [...suma(o, d, L * 0.5), 0.009], [...suma(f, [cos(a) * 0.05, -0.03, sin(a) * 0.05]), 0.004]], lod ? 3 : 5, { col: rampa(['#b8a45a', '#d9c57a'], r()), dat: [CLASE.polen, 0.2, 0.2, r()] }) } })
      for (const [k, y] of [0.42, 0.55].entries()) { const b = E.tallos[0].p[round(y * 14)], a = k * 2.9 + 0.5, d = unidad([cos(a) * 0.42, 1, sin(a) * 0.42]), p = suma(b.slice(0, 3), d, 0.13); M.brota('fruto', 0.1 + 0.3 * k, b.slice(0, 3), () => { M.con(coloca(p, d, 0, 1), () => { M.torno(lod ? 6 : 12, lod ? 4 : 8, (v) => [0.046 * pow(sin(PI * limita(v * 0.92 + 0.06)), 0.6), (v - 0.5) * 0.32], { col: (u, v) => rampa(['#6d9440', '#a9c26a', '#c3cf85'], v), dat: [CLASE.paralela, 0.4, 0.4, 0.5] }); if (!lod) for (let i = 0; i < 22; i++) { const g = r() * TAU, l = 0.05 + 0.05 * r(); M.tubo([[0, 0.12, 0, 0.0016], [cos(g) * l * 0.5, 0.15 + l * 0.5, sin(g) * l * 0.5, 0.0014], [cos(g) * l, 0.14, sin(g) * l, 0.001]], 3, { col: rampa(['#8a3f22', '#dcae52'], r()), dat: tallo(r()) }) } }) }) }
    },
  },
  pina: {
    alto: 1, semilla: 145, rigidez: 0.01, detalle: 1.8,
    tronco: { alto: 0.12, radio: 0.05, punta: 1, raiz: { sube: 0.5, fuera: 0.1, lobulos: 1 } }, corteza: { tipo: 'bases', col: ['#4c4a2c', '#7d7a48', '#8a8450'], celdas: 4, talla: 0.4 },
    roseta: { hojas: 44, angulo: [14, 84], largo: 0.95, ancho: 0.075, arco: 0.95, pliegue: 0.7, corona: 0.2, vence: 0.4, angosta: 0.25, pasos: [7, 4, 2] },
    hoja: { tipo: 'simple', largo: 1, ancho: 0.075, peciolo: 0, vaina: 0.95, beta: [0.24, 1.0], clase: CLASE.paralela, col: ['#4a6f4c', '#8fab72', '#a88a62'], dientes: [40, 0.12], trans: 0.3, brillo: 0.4, pasos: 12 },
    cuerpo(M, r, lod) { M.brota('fruto', 0.05, [0, 0.2, 0], () => { M.tubo([[0, 0.1, 0, 0.024], [0, 0.42, 0, 0.022]], 6, { col: '#7f8f52', dat: tallo() }); M.con(coloca([0, 0.56, 0], [0.04, 1, 0], 0, 0.36), () => dibujaFruto(M, 'pina', r, { fino: [0.9, 0.5, 0.35][lod] })) }) },
  },
}

// ---------- Flores de jardín ----------
const largas = { tipo: 'simple', largo: 1, ancho: 0.1, beta: [0.4, 0.9], clase: CLASE.paralela, trans: 0.7, brillo: 0.5, pasos: 9, cara: 3 }
Object.assign(JARDIN, {
  tulipan: campo(0.48, 151, { n: 9, radio: 0.32, ancho: 0.7, abre: 7 }, (M, r, op) => {
    for (let i = 0; i < 3; i++) { const a = i * DORADO + r(); M.con(mira([0, 0, 0], [cos(a) * mezcla(0.25, 0.6, r()), 1, sin(a) * mezcla(0.25, 0.6, r())], mezcla(0.6, 0.85, r())), () => lamina(M, { ...largas, ancho: 0.24, beta: [0.42, 0.85], cae: 0.5, pliegue: 0.5, col: ['#4f7d58', '#8cb07c'] }, r)) }
    enEpoca(M, r, op, 'flor', [0, 0.1, 0], () => { const en = vara(M, r, { alto: 0.82, grueso: 0.014, col: '#8aa968', comba: 0.03 }); M.con(coloca(en(0.99), [0, 1, 0], r() * 6, 0.24), () => dibujaFlor(M, 'tulipan', r, { sinPie: true, fino: op.vivo ? 0.8 : 0.6 })) })
  }),
  amapola: campo(0.62, 153, { n: 8, radio: 0.45, ancho: 0.8 }, (M, r, op) => {
    const h = { tipo: 'simple', largo: 1, ancho: 0.46, beta: [0.9, 1], lobulos: [6, 0.72], dientes: [16, 0.2], col: ['#3f6f3a', '#7ba25a'], trans: 0.7, brillo: 0.2 }
    for (let i = 0; i < 9; i++) { const a = i * DORADO; M.con(mira([0, 0.02, 0], [cos(a), mezcla(0.4, 1.2, r()), sin(a)], mezcla(0.3, 0.46, r())), () => lamina(M, h, r, { fino: 0.7 })) }
    for (let i = 0; i < 3; i++) enEpoca(M, r, op, i < 2 ? 'flor' : 'fruto', [0, 0.1, 0], () => { const a = i * 2.2 + r(), en = vara(M, r, { alto: mezcla(0.8, 1, r()) * 0.94, grueso: 0.007, d: [cos(a) * 0.2, 1, sin(a) * 0.2], comba: 0.08, col: '#6f8f4c' }), p = en(1); if (i < 2) M.con(coloca(p, [cos(a) * 0.3, 1, sin(a) * 0.3], r() * 6, 0.15), () => dibujaFlor(M, 'amapola', r, { sinPie: true, fino: op.vivo ? 0.75 : 0.55 })); else M.con(coloca(p, [0, 1, 0], 0, 0.06), () => dibujaFruto(M, 'amapola', r, { fino: 0.7, rabo: false })) })
  }),
  lirio: campo(1.05, 155, { n: 5, radio: 0.4, ancho: 0.62 }, (M, r, op) => {
    const en = vara(M, r, { alto: 0.86, grueso: 0.011, col: '#6d8f44', comba: 0.05 })
    hojas(M, r, en, { ...largas, ancho: 0.17, beta: [0.5, 1], col: ['#3c6d2e', '#7fa848'], cae: 0.55 }, { n: 26, desde: 0.08, hasta: 0.88, talla: 0.29, forma: (t) => mezcla(1, 0.45, t), abre: [84, 52] })
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), p0 = en(0.9 + i * 0.03), p = suma(p0, [cos(a) * 0.09, 0.06, sin(a) * 0.09]); enEpoca(M, r, op, 'flor', p0, () => { M.tubo([[...p0, 0.006], [...p, 0.005]], 5, { col: '#7f9a4c', dat: tallo() }); M.con(coloca(p, [cos(a), 0.45, sin(a)], r() * 6, 0.17), () => dibujaFlor(M, 'lirio', r, { sinPie: true, fino: op.vivo ? 0.75 : 0.55 })) }) }
  }),
  girasol: campo(2.3, 157, { n: 3, radio: 0.42, ancho: 0.62, abre: 4 }, (M, r, op) => {
    const en = vara(M, r, { alto: 0.93, grueso: 0.0095, col: '#6f8c42', comba: 0.03, punta: 0.8, lados: 8 })
    hojas(M, r, en, { tipo: 'palmeada', largo: 1, polar: H.SILUETA.girasol, col: ['#2f5f24', '#6d9a3c'], trans: 0.7, brillo: 0.2, peciolo: 0.42, cae: 0.7, onda: 0.05, nervio: '#8fa85a' }, { n: 14, desde: 0.1, hasta: 0.92, talla: 0.18, forma: (t) => mezcla(1.1, 0.5, t * t), abre: [70, 56] })
    enEpoca(M, r, op, 'flor', en(0.96), () => M.con(coloca(suma(en(1), [0.02, 0.012, 0.02]), op.vivo ? [0.45 * cos(r() * TAU), 0.55, 0.8] : [0.1, 0.4, 1], 0, 0.2), () => dibujaFlor(M, 'girasol', r, { sinPie: true, fino: op.vivo ? 0.8 : 0.55 })))
  }),
  cempasuchil: campo(0.82, 159, { n: 6, radio: 0.4, ancho: 0.8, abre: 12 }, (M, r, op) => {
    for (let k = 0; k < 6; k++) {
      const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.76, 0.95, r()), grueso: 0.011, d: [cos(a) * 0.34, 1, sin(a) * 0.34], comba: -0.1, col: '#66843c' })
      hojas(M, r, en, { tipo: 'pinnada', largo: 1, foliolos: 5, folio: { largo: 0.34, ancho: 0.32, beta: [0.8, 1], pasos: 4, cara: 2 }, abre: 58, col: ['#2c5a26', '#6a9640'], trans: 0.8, brillo: 0.3, peciolo: 0.05 }, { n: 9, desde: 0.12, hasta: 0.93, talla: 0.3, forma: (t) => mezcla(1, 0.62, t), giro: DORADO, abre: [68, 48] })
      florEn(M, r, op, 'cempasuchil', suma(en(1), [0, 0.03, 0]), [cos(a) * 0.35, 1, sin(a) * 0.35], 0.15, { fino: 0.45 })
    }
  }),
  dalia: campo(1.15, 161, { n: 5, radio: 0.45, ancho: 0.8 }, (M, r, op) => {
    for (let k = 0; k < 5; k++) {
      const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.72, 0.95, r()), grueso: 0.011, d: [cos(a) * 0.36, 1, sin(a) * 0.36], comba: -0.08, col: '#5f6f3c' })
      hojas(M, r, en, { tipo: 'pinnada', largo: 1, foliolos: 2, folio: { largo: 0.46, ancho: 0.56, beta: [0.85, 1], dientes: [8, 0.14], pasos: 6, cara: 3 }, abre: 62, col: ['#2b5426', '#64903c'], trans: 0.75, brillo: 0.35, peciolo: 0.2 }, { n: 8, desde: 0.12, hasta: 0.82, talla: 0.24, forma: (t) => mezcla(1.05, 0.65, t), opuestas: true })
      florEn(M, r, op, k % 3 === 2 ? 'daliaSilvestre' : 'dalia', suma(en(1), [0, 0.02, 0]), [cos(a) * 0.5, 0.9, sin(a) * 0.5 + (op.vivo ? 0 : 0.4)], 0.17, { fino: op.vivo ? 0.7 : 0.5 })
    }
  }),
  lavanda: campo(0.62, 163, { n: 7, radio: 0.34, ancho: 0.95, abre: 14 }, (M, r, op) => {
    for (let k = 0; k < 30; k++) { const a = k * DORADO, q = sqrt(k / 30) * 0.12, d = [cos(a) * mezcla(0.1, 0.62, q * 8), 1, sin(a) * mezcla(0.1, 0.62, q * 8)]; M.con(mira([cos(a) * q, 0, sin(a) * q], d, mezcla(0.3, 0.52, r())), () => lamina(M, { ...largas, ancho: 0.05, col: ['#5d7a62', '#a0b397'], pasos: 4, cara: 2, cae: 0.2 }, r)) }
    enEpoca(M, r, op, 'flor', [0, 0.2, 0], () => {
      for (let k = 0; k < 22; k++) {
        const a = k * DORADO, q = sqrt(k / 22), en = vara(M, r, { alto: mezcla(0.76, 0.98, r()), grueso: 0.0042, d: [cos(a) * q * 0.42, 1, sin(a) * q * 0.42], comba: 0.04, col: '#7f9a78', lados: 3 })
        for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const p = en(mezcla(0.76, 1, j / 7)), g = (i / 4) * TAU + j, w = 0.02 * sin(PI * mezcla(0.25, 0.95, j / 7)) + 0.004, q = [p[0] + cos(g) * w, p[1] + 0.012, p[2] + sin(g) * w]; M.tubo([[p[0], p[1], p[2], 0.003], [...q, 0.0105], [q[0] + cos(g) * 0.005, q[1] + 0.016, q[2] + sin(g) * 0.005, 0.002]], 4, { col: rampa(['#4b3a8f', '#7a62c4', '#a591e0'], r()), dat: [CLASE.petalo, 0.5, 0.2, r()] }) }
      }
    })
  }, { otono: ['#9aa58f', '#8d9a80'] }),
  alcatraz: campo(0.95, 165, { n: 4, radio: 0.4, ancho: 0.95 }, (M, r, op) => {
    for (let k = 0; k < 7; k++) { const a = k * DORADO + r() * 0.4, w = mezcla(0.16, 0.62, k / 6), en = vara(M, r, { alto: mezcla(0.5, 0.72, r()), grueso: 0.014, d: [cos(a) * w, 1, sin(a) * w], comba: 0.1, col: '#6f9a48' }); M.con(mira(en(1), [cos(a) * 0.8, 0.7, sin(a) * 0.8], 0.3), () => palmeada(M, { largo: 1, polar: H.SILUETA.alcatraz, cae: 0.7, onda: 0.05, col: ['#24571f', '#5f9636'], brillo: 0.9, trans: 0.7 }, r)) }
    for (let k = 0; k < 3; k++) { const a = k * 2.3 + 1; enEpoca(M, r, op, 'flor', [0, 0.1, 0], () => { const en = vara(M, r, { alto: mezcla(0.66, 0.84, r()), grueso: 0.015, d: [cos(a) * 0.24, 1, sin(a) * 0.24], comba: 0.06, col: '#7fa351' }); M.con(coloca(en(0.98), [cos(a) * 0.3, 1, sin(a) * 0.3], op.vivo ? r() * 6 : r() - 0.5, 0.2), () => dibujaFlor(M, 'alcatraz', r)) }) }
  }),
  paraiso: campo(1.3, 167, { n: 5, radio: 0.5, ancho: 0.8 }, (M, r, op) => {
    for (let k = 0; k < 6; k++) { const a = k * DORADO + r() * 0.4, w = mezcla(0.08, 0.42, k / 5), en = vara(M, r, { alto: mezcla(0.42, 0.56, r()), grueso: 0.012, d: [cos(a) * w, 1, sin(a) * w], comba: 0.05, col: '#7f9a5c' }); M.con(mira(en(1), [cos(a) * w, 0.95, sin(a) * w], 0.42), () => lamina(M, { largo: 1, ancho: 0.38, beta: [0.62, 0.75], cae: 0.18, pliegue: 0.5, col: ['#3c6a4a', '#7fa27a'], clase: CLASE.hoja, brillo: 0.5, trans: 0.45, pasos: 10, cara: 4 }, r)) }
    for (let k = 0; k < 2; k++) { const a = k * 2.6 + 0.4; enEpoca(M, r, op, 'flor', [0, 0.1, 0], () => { const en = vara(M, r, { alto: mezcla(0.8, 0.94, r()), grueso: 0.011, d: [cos(a) * 0.12, 1, sin(a) * 0.12], comba: 0.04, col: '#6f9250' }); M.con(coloca(en(1), [0, 1, 0], op.vivo ? r() * 6 : k * PI, 0.22), () => dibujaFlor(M, 'paraiso', r)) }) }
  }),
  orquidea: campo(0.42, 169, { n: 4, radio: 0.22, ancho: 0.95 }, (M, r, op) => {
    // Seudobulbos: tallos hinchados que guardan agua entre lluvia y lluvia.
    for (let k = 0; k < 6; k++) { const a = k * DORADO, q = 0.05 + 0.13 * sqrt(k / 6), x = cos(a) * q, z = sin(a) * q; M.con(coloca([x, 0.09, z], [cos(a) * 0.2, 1, sin(a) * 0.2], 0, [0.062, 0.12, 0.062]), () => M.esfera(1, 10, { col: '#8aa35c', dat: [CLASE.paralela, 0.1, 0.5, r()] })); M.con(mira([x, 0.2, z], [cos(a) * 0.7, 1, sin(a) * 0.7], 0.42), () => lamina(M, { ...largas, ancho: 0.17, beta: [0.5, 0.7], col: ['#43702f', '#84a94e'], cae: 0.35, pliegue: 0.35 }, r)) }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); enEpoca(M, r, op, 'flor', [0, 0.2, 0], () => { const en = vara(M, r, { alto: 0.72, grueso: 0.007, d: [cos(a) * 0.35, 1, sin(a) * 0.35], comba: 0.1, col: '#7f8f4c' }); M.con(coloca(en(1), op.vivo ? [0, 1, 0] : [0, 1, 0], op.vivo ? -a + PI / 2 : (r() - 0.5), 0.34), () => dibujaFlor(M, 'orquidea', r)) }) }
  }),

  // ---------- Huerto y milpa ----------
  jitomate: campo(1.35, 171, { n: 3, radio: 0.35, ancho: 0.66 }, (M, r, op) => {
    const h = { tipo: 'pinnada', largo: 1, foliolos: 3, folio: { largo: 0.4, ancho: 0.52, beta: [0.8, 1.1], lobulos: [3, 0.4], pasos: 7, cara: 3 }, abre: 66, col: ['#2f5c26', '#6f9a42'], trans: 0.75, brillo: 0.2, peciolo: 0.15, cae: 0.5 }
    for (let k = 0; k < 3; k++) { const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.78, 0.96, r()), grueso: 0.01, d: [cos(a) * 0.2, 1, sin(a) * 0.2], col: '#6f9048' }); hojas(M, r, en, h, { n: 9, desde: 0.14, hasta: 0.97, talla: 0.27, abre: [80, 44] })
      for (let j = 0; j < 3; j++) { const p = en(0.3 + j * 0.22), g = a + j * 2.2, o = suma(p, [cos(g) * 0.06, -0.03, sin(g) * 0.06]); for (let i = 0; i < 3; i++) frutoEn(M, r, op, 'jitomate', suma(o, [cos(i * 2.1) * 0.035, -0.02 * i, sin(i * 2.1) * 0.035]), [0, 1, 0], 0.062); florEn(M, r, op, 'jitomate', suma(p, [cos(g + 1) * 0.07, 0.02, sin(g + 1) * 0.07]), [cos(g), -0.3, sin(g)], 0.035) } }
  }, { fructifica: true }),
  chile: campo(0.8, 173, { n: 4, radio: 0.3, ancho: 0.85 }, (M, r, op) => {
    for (let k = 0; k < 6; k++) { const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.76, 0.95, r()), grueso: 0.011, d: [cos(a) * 0.5, 1, sin(a) * 0.5], comba: -0.12, col: '#5f8a3c' }); hojas(M, r, en, { tipo: 'simple', largo: 1, ancho: 0.46, beta: [0.8, 1.2], col: ['#2a5d22', '#64973a'], brillo: 0.6, trans: 0.75, peciolo: 0.3, pasos: 6 }, { n: 11, desde: 0.2, hasta: 0.98, talla: 0.145 })
      for (let j = 0; j < 3; j++) { const p = en(0.45 + j * 0.2), g = r() * TAU; frutoEn(M, r, op, 'chile', suma(p, [cos(g) * 0.03, -0.07, sin(g) * 0.03]), [(r() - 0.5) * 0.4, 1, (r() - 0.5) * 0.4], 0.12); florEn(M, r, op, FLOR_CHILE, suma(p, [cos(g) * 0.04, -0.01, sin(g) * 0.04]), [cos(g), -0.4, sin(g)], 0.035, { fino: 0.4 }) } }
  }, { fructifica: true }),
  calabaza: campo(0.62, 175, { n: 9, radio: 1.25, ancho: 1.5, abre: 4 }, (M, r, op) => {
    { const a = r() * TAU; M.tubo([0, 0.35, 0.7, 1].map((t) => [cos(a + t * 0.9) * 1.25 * t, 0.05 + 0.05 * sin(t * 7), sin(a + t * 0.9) * 1.25 * t, 0.02 - 0.012 * t]), 5, { col: '#86a04e', dat: tallo() }) }
    for (let k = 0; k < 7; k++) { const a = k * DORADO + r(), w = mezcla(0.5, 1.1, r()), en = vara(M, r, { alto: mezcla(0.55, 0.9, r()), grueso: 0.016, d: [cos(a) * w, 0.8, sin(a) * w], comba: 0, col: '#7f9a4c' }); M.con(mira(en(1), [cos(a), 0.35, sin(a)], 0.36), () => palmeada(M, { largo: 1, polar: H.SILUETA.calabaza, cae: 0.35, onda: 0.05, col: ['#2f5f27', '#6c9a42'], trans: 0.75, brillo: 0.15 }, r)) }
    const g = r() * TAU, p = [cos(g) * 0.3, 0, sin(g) * 0.3]
    florEn(M, r, op, 'calabaza', suma(p, [0, 0.42, 0]), [cos(g) * 0.4, 1, sin(g) * 0.4], 0.32)
    if (r() < 0.75) frutoEn(M, r, op, 'calabaza', [-p[0] * 1.1, 0.2, -p[2] * 1.1], [0.1, 1, 0.1], 0.42)
  }, { fructifica: true }),
  frijol: campo(0.6, 177, { n: 6, radio: 0.34, ancho: 0.9 }, (M, r, op) => {
    for (let k = 0; k < 4; k++) { const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.7, 0.95, r()), grueso: 0.008, d: [cos(a) * 0.4, 1, sin(a) * 0.4], col: '#6d9143' }); hojas(M, r, en, { tipo: 'digitada', foliolos: 3, tallito: 0.3, abre: 100, largo: 1, ancho: 0.8, beta: [0.62, 1.05], peciolo: 0.55, col: ['#33682a', '#77a848'], trans: 0.85, brillo: 0.2 }, { n: 7, desde: 0.2, hasta: 0.98, talla: 0.2 })
      for (let j = 0; j < 3; j++) { const p = en(0.4 + j * 0.2), g = r() * TAU; frutoEn(M, r, op, 'frijol', suma(p, [cos(g) * 0.05, -0.11, sin(g) * 0.05]), [cos(g) * -0.2, 1, sin(g) * -0.2], 0.2); enEpoca(M, r, op, 'flor', p, () => { for (let i = 0; i < 4; i++) { const q = suma(p, [cos(g) * 0.05, 0.03 + i * 0.02, sin(g) * 0.05]); for (const s of [-1, 0, 1]) M.con(coloca(q, [s * 0.7, 0.8, 0.4], 0, 1), () => lamina(M, { largo: 0.034, ancho: 1, beta: [0.8, 0.5], clase: CLASE.petalo, col: ['#e9d3f0', '#fbf4fb'], pasos: 3, cara: 2 }, r)) } }) } }
  }, { fructifica: true }),
  zanahoria: campo(0.42, 179, { n: 8, radio: 0.3, ancho: 0.95, abre: 14 }, (M, r) => {
    for (let k = 0; k < 9; k++) { const a = k * DORADO + r() * 0.3, w = mezcla(0.1, 0.75, k / 8); M.con(mira([0, 0, 0], [cos(a) * w, 1, sin(a) * w], mezcla(0.75, 1.02, r())), () => hoja(M, { tipo: 'fronda', largo: 1, ancho: 0.5, pinnas: 9, folio: { n: 7, ancho: 0.3 }, abre: 58, silueta: (t) => (t < 0.32 ? 0 : pow(sin(PI * limita((t - 0.3) / 0.72)), 0.7)), col: ['#3b7530', '#86b850'], nervio: '#8fae5c', sinPeciolo: true }, r)) }
  }, { florece: false }),
  papa: campo(0.6, 181, { n: 6, radio: 0.34, ancho: 0.95 }, (M, r, op) => {
    for (let k = 0; k < 5; k++) { const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.7, 0.92, r()), grueso: 0.013, d: [cos(a) * 0.4, 1, sin(a) * 0.4], col: '#6b8a48' }); hojas(M, r, en, { tipo: 'pinnada', largo: 1, foliolos: 3, folio: { largo: 0.42, ancho: 0.66, beta: [0.75, 0.95], pasos: 5, cara: 3 }, abre: 66, col: ['#2f5f28', '#6f9b45'], trans: 0.75, brillo: 0.25, peciolo: 0.12 }, { n: 8, desde: 0.16, hasta: 0.95, talla: 0.3 }); for (let j = 0; j < 3; j++) { const g = j * 2.1; florEn(M, r, op, 'papa', suma(en(1), [cos(g) * 0.05, 0.05, sin(g) * 0.05]), [cos(g) * 0.7, 1, sin(g) * 0.7], 0.07) } }
  }),
  fresa: campo(0.24, 183, { n: 7, radio: 0.3, ancho: 1.5, abre: 6 }, (M, r, op) => {
    for (let k = 0; k < 8; k++) { const a = k * DORADO + r() * 0.3, w = mezcla(0.2, 1.1, k / 7), en = vara(M, r, { alto: mezcla(0.6, 0.85, r()), grueso: 0.014, d: [cos(a) * w, 0.9, sin(a) * w], comba: 0.05, col: '#8fa35c' }); M.con(mira(en(1), [cos(a), 0.3, sin(a)], 0.42), () => hoja(M, { tipo: 'digitada', foliolos: 3, abre: 88, largo: 1, ancho: 0.82, beta: [0.85, 0.6], dientes: [7, 0.16], sinPeciolo: true, col: ['#2c6326', '#69a043'], trans: 0.7, brillo: 0.5 }, r)) }
    for (let k = 0; k < 5; k++) { const a = k * 1.9 + r(), p = [cos(a) * 0.5, 0.26, sin(a) * 0.5]; enEpoca(M, r, op, 'fruto', [0, 0.2, 0], () => { M.tubo([[0, 0.1, 0, 0.012], [p[0] * 0.6, 0.52, p[2] * 0.6, 0.01], [p[0], 0.42, p[2], 0.008]], 5, { col: '#8fa35c', dat: tallo() }); M.con(coloca(p, [0, 1, 0], 0, 0.2), () => dibujaFruto(M, 'fresa', r, { fino: 0.45 })) }); florEn(M, r, op, 'fresa', [cos(a + 0.8) * 0.42, 0.72, sin(a + 0.8) * 0.42], [cos(a + 0.8) * 0.3, 1, sin(a + 0.8) * 0.3], 0.2) }
  }, { fructifica: true }),
})

// ---------- Las que llegaron después ----------
Object.assign(JARDIN, {
  tule: campo(2.5, 211, { n: 9, radio: 0.5, ancho: 0.46, abre: 9, cruce: 2 }, (M, r, op) => {
    for (let i = 0; i < 13; i++) { const a = i * DORADO + r(), w = mezcla(0.02, 0.17, i / 12); M.con(mira([cos(a) * 0.012, 0, sin(a) * 0.012], [cos(a) * w, 1, sin(a) * w], mezcla(0.62, 1, r())), () => lamina(M, { ...largas, ancho: 0.019, beta: [0.25, 0.5], cae: 0.26 * r(), pliegue: 0.3, col: ['#55773c', '#9ab560'], pasos: 7, cara: 2 }, r)) }
    for (let i = 0; i < 2; i++) {
      const a = i * 2.6 + r(), h = mezcla(0.84, 0.98, r()), en = (t) => [cos(a) * (0.02 + 0.05 * t), h * t, sin(a) * (0.02 + 0.05 * t)], espiga = (t0, t1, R, c, d = CLASE.polen) => M.tubo([0, 0.06, 0.5, 0.94, 1].map((t) => [...en(mezcla(t0, t1, t)), R * [0.35, 1, 1, 0.95, 0.3][round(t * 4)]]), op.vivo ? 8 : 6, { col: (u, v) => rampa(c, limita(0.3 + 0.5 * v + 0.25 * sin(u * TAU * 2))), dat: [d, 0.1, 0.15, r()] })
      M.tubo([0, 0.4, 0.8].map((t) => [...en(t), 0.0042]), 5, { col: '#8aa352', dat: tallo() })
      // En flor lleva dos espigas; después solo queda la femenina, café y apretada.
      enEpoca(M, r, op, 'flor', en(0.6), () => { espiga(0.66, 0.8, 0.0086, ['#7d8a3c', '#a89a4a']); espiga(0.83, 1, 0.007, ['#d9a826', '#f3d25a']) })
      enEpoca(M, r, op, 'fruto', en(0.6), () => { espiga(0.64, 0.81, 0.0125, ['#4f2f18', '#7a4c28', '#8f6238']); M.tubo([[...en(0.81), 0.0022], [...en(0.97), 0.0008]], 4, { col: '#a08a5a', dat: tallo() }) })
    }
  }, { fructifica: true, rigidez: 0.09 }),
  lobelia: campo(1.1, 213, { n: 5, radio: 0.28, ancho: 0.5, abre: 7 }, (M, r, op) => {
    const en = vara(M, r, { alto: 0.93, grueso: 0.0085, col: '#7a5a3c', comba: 0.04 })
    hojas(M, r, en, { tipo: 'simple', largo: 1, ancho: 0.27, beta: [0.7, 1.1], dientes: [14, 0.08], col: ['#2f5f2a', '#74a046'], brillo: 0.4, trans: 0.75, pasos: 7, cae: 0.35 }, { n: 15, desde: 0.05, hasta: 0.6, talla: 0.2, forma: (t) => mezcla(1.1, 0.6, t), abre: [80, 50] })
    for (let i = 0; i < 24; i++) { const t = mezcla(0.58, 0.99, i / 23), a = i * DORADO, d = [cos(a), 0.5, sin(a)]; florEn(M, r, op, 'lobelia', suma(en(t), d, 0.012), d, mezcla(0.105, 0.045, pow(i / 23, 3)), { fino: 0.3 }) }
  }),
  liquidambar: {
    alto: 23, semilla: 215,
    tronco: { radio: 0.42, punta: 0.012, curva: 0.03, raiz: { sube: 0.8, fuera: 0.45, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#3f382e', '#857a68', '#9f9482'], celdas: 13, talla: 1, liquen: 0.5 },
    copa: { perfil: 'huevo', radio: 6.4, base: 0.16, lobulos: 22, puntos: 1700, finura: 44, sube: 0.2 },
    hoja: { tipo: 'palmeada', largo: 0.13, col: ['#2f6a2a', '#7fae48'], trans: 0.9, brillo: 0.6, peciolo: 0.6, cae: 0.35, onda: 0.02, polar: H.SILUETA.liquidambar },
    ramita: { hojas: 34, talla: 0.15, laterales: 6, sub: 1, madera: '#7a6a54', angulo: 54, fino: 0.8 },
    follaje: { justo: true, carta: 1.2, cada: 0.32, madera: 0.07, max: 3400, revuelto: 1.4, sombra: 0.36 },
    caduca: true, otono: ['#d8481c', '#7a1f3a'],
    cuerpo: frutosEnRama({ id: 'liquidambar', n: 120, talla: 0.07, baja: 2.6, fuera: 0.5 }),
  },
  madrono: {
    alto: 9, semilla: 217,
    tronco: { radio: 0.24, punta: 0.018, curva: 0.16, raiz: { sube: 0.7, fuera: 0.3, lobulos: 4 } },
    // La corteza vieja se pela y deja ver la nueva, lisa y rojiza.
    corteza: { tipo: 'lisa', col: ['#7d2f1c', '#c4603a', '#e3a87a'], celdas: 5, talla: 1.1, liquen: 0.05 },
    copa: { perfil: 'domo', radio: 3.9, base: 0.4, lobulos: 9, puntos: 620, finura: 32, chato: 0.6, horqueta: conHorqueta(4, 0.35, 40) },
    hoja: { tipo: 'simple', largo: 0.11, ancho: 0.42, beta: [0.75, 0.95], col: ['#2a5526', '#6f9a48'], brillo: 0.75, trans: 0.5, peciolo: 0.35, nervio: '#b9a86a' },
    ramita: { hojas: 44, talla: 0.185, laterales: 5, sub: 1, madera: '#b0532f', punta: 0.35, grueso: 0.016 },
    follaje: { justo: true, carta: 1.05, cada: 0.42, madera: 0.05, max: 1300 },
    florece: { conHoja: true, dibuja: paniculas({ id: 'madrono', n: 7, flores: 20, largo: 0.24, talla: 0.052, ancho: 0.07, col: '#c98a6a' }) },
    cuerpo: frutosEnRama({ id: 'madrono', n: 60, talla: 0.045, racimo: 5, baja: 1.2, fuera: 0.4 }),
  },
  cafe: matorral({
    alto: 3, semilla: 219,
    tronco: { radio: 0.05, punta: 0.007, curva: 0.03, raiz: { sube: 0.6, fuera: 0.2, lobulos: 3 } },
    copa: { perfil: 'columna', radio: 1.05, base: 0.09, lobulos: 14, lobulo: 0.8, puntos: 560, finura: 28, chato: 0.6, sube: -0.04, horqueta: conHorqueta(3, 0.4, 16) },
    hoja: { tipo: 'simple', largo: 0.17, ancho: 0.4, beta: [0.85, 1.2], onda: 0.06, col: ['#1f4a1c', '#56893a'], brillo: 1, trans: 0.5, cae: 0.4, nervio: '#7fa05a' },
    ramita: { hojas: 24, talla: 0.27, laterales: 4, sub: 1, madera: '#7a6a4c', filo: 'opuesta', angulo: 56 },
    follaje: { justo: true, carta: 0.74, cada: 0.2, madera: 0.03, max: 1100, cuelga: 0.35, sube: 0 },
    florece: { conHoja: true, dibuja: floresEnRama({ id: 'cafe', n: 90, talla: 0.075, desde: 0.1, junta: 0.8, abre: 60 }) },
    // Las cerezas se juntan en los nudos, pegadas a la rama.
    cuerpo: frutosEnRama({ id: 'cafe', n: 130, talla: 0.036, racimo: 6, baja: 0.7, fuera: 0.12 }),
  }),
  vainilla: campo(2.4, 221, { n: 1, radio: 0, ancho: 0.5, abre: 0, cruce: 2 }, (M, r, op) => {
    // Se trepa a un árbol tutor; las raíces que salen de cada nudo la sostienen.
    M.tubo([0, 0.3, 0.65, 0.97].map((t) => [0.012 * sin(t * 5), t, 0.01 * cos(t * 4), mezcla(0.024, 0.017, t)]), op.vivo ? 9 : 7, { col: (u, v) => rampa(['#4a4032', '#73674f', '#66683f'], limita(0.5 + 0.4 * sin(u * 19 + v * 30))), dat: [CLASE.tallo, 0, 0.15, 0.5] })
    for (let i = 0; i < 3; i++) M.con(mira([0, 0.95, 0], [cos(i * 2.1), 0.9, sin(i * 2.1)], 0.13), () => lamina(M, { ...largas, ancho: 0.4, col: ['#4f7a34', '#8fb052'] }, r))
    for (const g of [0, 2.1, 4.2]) {
      const en = (t) => { const a = g + t * 9.5, q = 0.032 + 0.016 * sin(t * 17 + g); return [cos(a) * q, 0.02 + t * 0.9, sin(a) * q] }
      M.tubo(Array.from({ length: 19 }, (_, i) => [...en(i / 18), 0.0064]), 6, { col: '#6f9a42', dat: tallo() })
      for (let i = 0; i < 17; i++) {
        const t = (i + 0.6) / 17.5, p = en(t), a = g + t * 9.5 + (i % 2 ? 0.9 : -0.9), d = [cos(a), mezcla(-0.1, 0.5, r()), sin(a)]
        M.con(mira(p, d, mezcla(0.115, 0.15, r())), () => lamina(M, { tipo: 'simple', largo: 1, ancho: 0.4, beta: [0.8, 0.95], clase: CLASE.paralela, col: ['#3f7a2c', '#86b54c'], brillo: 0.9, trans: 0.45, cae: 0.4, pasos: 7, cara: 3 }, r))
        if (op.vivo && i % 2) M.tubo([[...p, 0.0018], [p[0] * 0.55, p[1] - 0.02, p[2] * 0.55, 0.0008]], 3, { col: '#cfcfa0', dat: tallo() })
        if (i % 3 !== 1 || i < 3) continue
        const o = suma(p, d, 0.02)
        for (let k = 0; k < 3; k++) { const b = a + (k - 1) * 0.75, e = [cos(b), 0.25 + 0.2 * k, sin(b)]; enEpoca(M, r, op, 'flor', o, () => M.con(coloca(suma(o, e, 0.022), [0, 1, 0], PI / 2 - b, 0.062), () => dibujaFlor(M, 'vainilla', r))) }
        for (let k = 0; k < 4; k++) { const b = a + (k - 1.5) * 0.5; frutoEn(M, r, op, 'vainilla', suma(o, [cos(b) * 0.02, -0.045, sin(b) * 0.02]), [cos(b) * -0.22, 1, sin(b) * -0.22], 0.082) }
      }
    }
  }, { fructifica: true, rigidez: 0.004 }),
  ocotillo: {
    alto: 4.4, semilla: 223, rigidez: 0.02, detalle: 1.4,
    varas: { n: 21, abre: 24, radio: 0.2, arco: 0.42, corta: 0.62, punta: 0.34, tuerce: 0.9, tramos: 9 },
    tronco: { radio: 0.027, raiz: { sube: 1, fuera: 0, lobulos: 1 } },
    corteza: { tipo: 'fisurada', col: ['#4a4a38', '#8f8f72', '#b5ab8a'], celdas: 6, talla: 0.22, liquen: 0.3 },
    hoja: { tipo: 'simple', largo: 0.035, ancho: 0.46, beta: [1.15, 0.7], col: ['#4a7a2c', '#94ba50'], brillo: 0.35, trans: 0.85, peciolo: 0 },
    ramita: { hojas: 92, talla: 0.085, laterales: 0, sub: 0, madera: '#8a8a68', punta: 0.1, grueso: 0.004 },
    follaje: { justo: true, carta: 0.52, proporcion: 0.62, cada: 0.17, madera: 0.03, max: 1500, afuera: 0, sube: 0, revuelto: 0.12, cuelga: 0, mete: 0.05, sombra: 0.8 },
    caduca: true, otono: ['#c9a93a', '#b07a2c'],
    cuerpo(M, r, lod, E) {
      const n = [34, 14, 6][lod]
      for (const { p } of E.tallos) {
        const a = p.at(-1), b = p.at(-2), d = unidad([0, 1, 2].map((k) => a[k] - b[k])), o = a.slice(0, 3)
        // Espinas: lo que queda del pecíolo de cada hoja.
        if (!lod) for (let i = 0; i < 26; i++) { const q = p[1 + floor(r() * (p.length - 1))], f = r(), m = p[max(0, p.indexOf(q) - 1)], c = [0, 1, 2].map((k) => mezcla(m[k], q[k], f)), g = r() * TAU; M.tubo([[...suma(c, [cos(g), 0, sin(g)], q[3] * 0.8), 0.0022], [...suma(c, [cos(g), 0.35, sin(g)], q[3] + 0.028), 0.0004]], 3, { col: '#8a7a5c', dat: tallo(r()) }) }
        M.brota('flor', r() * 0.8, o, () => {
          for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, g = i * DORADO, s = suma(o, d, 0.36 * t - 0.04), k = mezcla(0.085, 0.03, t) * [1, 1.35, 1.9][lod], e = unidad([cos(g) + d[0], 0.55 + t, sin(g) + d[2]]); M.tubo([[...s, 0.003], [...suma(s, e, k * 0.6), k * 0.16], [...suma(s, e, k), k * 0.07]], [5, 4, 3][lod], { col: (u, v) => rampa(['#a8261a', '#e23a1c', '#f5642c'], v), dat: [CLASE.petalo, 0.55, 0.3, r()] }) }
        })
        if (lod < 2) M.brota('fruto', r() * 0.8, o, () => { for (let i = 0; i < 9; i++) { const t = i / 9, g = i * DORADO; M.con(coloca(suma(suma(o, d, 0.2 * t), [cos(g), 0.6, sin(g)], 0.016), [cos(g), 0.8, sin(g)], 0, [0.006, 0.012, 0.006]), () => M.esfera(1, 5, { col: '#a8905a', dat: tallo(r()) })) } })
      }
    },
  },
  sabila: {
    alto: 0.7, semilla: 225, rigidez: 0.004, detalle: 2, hoja: {}, ancha: 0.9,
    cuerpo(M, r, lod) {
      const m = [8, 5, 3][lod], lados = [8, 6, 4][lod]
      for (const [k, [x0, z0, T]] of [[0, 0, 1], [0.34, 0.16, 0.66], [-0.2, 0.34, 0.56], [-0.26, -0.24, 0.6]].entries()) {
        const n = k ? 9 : 15
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1), a = i * DORADO + k, inc = mezcla(6, 58, pow(t, 0.75)) * RAD, L = mezcla(0.5, 0.62, sin(PI * min(1, t + 0.25))) * T * mezcla(0.88, 1.08, r()), W = 0.052 * T, dir = [cos(a), sin(a)], lado = [-sin(a), 0, cos(a)],
            en = (v) => { const w = inc + 0.16 * v - 0.42 * v * v, s = L * v; return [x0 + dir[0] * (0.018 + sin(w) * s), 0.02 + cos(w) * s, z0 + dir[1] * (0.018 + sin(w) * s), w] }
          M.brota(0.04 + 0.5 * (1 - t), 0, [x0, 0.02, z0], () => M.parche(lados, m, (u, v) => {
            // Hoja gorda: plana por dentro y curva por fuera, llena de gel.
            const [x, y, z, w] = en(v), an = u * TAU, h = pow(limita(1 - v), 0.72) + 0.012, c = cos(an) * W * h, g = (sin(an) > 0 ? 0.12 : 0.62) * sin(an) * W * h + pow(cos(an), 2) * W * h * 0.3, nn = [-cos(w) * dir[0], sin(w), -cos(w) * dir[1]]
            return [x + lado[0] * c + nn[0] * g, y + nn[1] * g, z + lado[2] * c + nn[2] * g]
          }, { cierra: true, col: (u, v) => rampa(['#6f8f5a', '#93b277', '#a8bd84', '#b58a62'], limita(0.12 + 0.5 * v + 0.16 * sin(u * TAU) + 0.3 * pow(v, 6))), dat: [CLASE.paralela, 0.25, 0.55, r()] }))
          if (!lod) for (let j = 1; j < 10; j++) for (const s of [-1, 1]) { const v = j / 10.5, [x, y, z, w] = en(v), h = (pow(1 - v, 0.72) + 0.012) * W, nn = [-cos(w) * dir[0], sin(w), -cos(w) * dir[1]], p = [x + lado[0] * s * h + nn[0] * h * 0.3, y + nn[1] * h * 0.3, z + lado[2] * s * h + nn[2] * h * 0.3]; M.tubo([[...p, 0.0028], [p[0] + lado[0] * s * 0.009, p[1] + 0.003, p[2] + lado[2] * s * 0.009, 0.0005]], 3, { col: '#e3dcc0', dat: tallo() }) }
        }
        if (k > 1) continue
        const alto = 0.98 * mezcla(0.85, 1, T), eje = (t) => [x0 + 0.05 * t, 0.05 + alto * t, z0 + 0.03 * sin(t * 3)]
        for (const epoca of ['flor', 'fruto']) M.brota(epoca, 0.06 + 0.1 * k, [x0, 0.06, z0], () => {
          M.tubo([0, 0.35, 0.7, 1].map((t) => [...eje(t), mezcla(0.0085, 0.003, t)]), [6, 5, 4][lod], { col: epoca === 'flor' ? '#8f9a5c' : '#a08a5c', dat: tallo() })
          const c = [64, 30, 13][lod]
          for (let i = 0; i < c; i++) { const t = (i + 0.5) / c, a = i * DORADO, o = eje(mezcla(0.62, 1, t)), cae = mezcla(-0.95, 0.9, pow(t, 1.3)), q = 0.042 * mezcla(1, 0.4, t) * [1, 1.2, 1.6][lod], d = unidad([cos(a), cae, sin(a)]); if (epoca === 'flor') M.tubo([[...o, 0.002], [...suma(o, d, q * 0.6), q * 0.17], [...suma(o, d, q * 1.15), q * 0.12]], lod ? 3 : 5, { col: (u, v) => rampa(['#e0961c', '#f3c63a', '#f0e07a'], v * (1 - t * 0.5)), dat: [CLASE.petalo, 0.5, 0.35, r()] }); else if (i % 2) M.con(coloca(suma(o, [cos(a), 0.7, sin(a)], 0.013), [cos(a), 0.9, sin(a)], 0, [0.005, 0.011, 0.005]), () => M.esfera(1, 5, { col: '#8f8a52', dat: tallo(r()) })) }
        })
      }
    },
  },
  cazahuate: {
    alto: 7, semilla: 227,
    tronco: { radio: 0.22, punta: 0.016, curva: 0.14, raiz: { sube: 0.8, fuera: 0.4, lobulos: 5 } },
    corteza: { tipo: 'lisa', col: ['#8d8674', '#bdb5a2', '#d3ccba'], celdas: 7, talla: 1.2, liquen: 0.2 },
    copa: { perfil: 'abanico', radio: 3.9, base: 0.32, lobulos: 11, puntos: 700, finura: 32, horqueta: conHorqueta(4, 0.5, 46) },
    hoja: { tipo: 'simple', largo: 0.15, ancho: 0.32, beta: [0.62, 1.15], cae: 0.45, col: ['#4a7a34', '#93b562'], brillo: 0.25, trans: 0.85, peciolo: 0.4 },
    ramita: { hojas: 36, talla: 0.21, laterales: 5, sub: 1, madera: '#a59c86', punta: 0.35, grueso: 0.014 },
    follaje: { justo: true, carta: 1.1, cada: 0.42, madera: 0.055, max: 1300 },
    caduca: true, otono: ['#c9b04a', '#a08a3c'],
    florece: { dibuja: floresEnRama({ id: 'cazahuate', n: 46, talla: 0.125, desde: 0.35, junta: 1.5 }) },
    cuerpo: frutosEnRama({ id: 'cazahuate', n: 50, talla: 0.035, racimo: 2, baja: 0.4, fuera: 0.3 }),
  },
  plumeria: {
    alto: 6, semilla: 229,
    tronco: { radio: 0.19, punta: 0.034, curva: 0.12, raiz: { sube: 0.7, fuera: 0.3, lobulos: 4 } },
    corteza: { tipo: 'lisa', col: ['#7f796c', '#aaa496', '#c2bcae'], celdas: 6, talla: 0.8, liquen: 0.35 },
    // Ramas gordas y pocas: cada una termina en un ramillete de hojas.
    copa: { perfil: 'abanico', radio: 3, base: 0.3, lobulos: 0, puntos: 90, finura: 15, llega: 1.3, hueco: 0.35, reparto: 2.6, horqueta: conHorqueta(3, 0.62, 44) },
    hoja: { tipo: 'simple', largo: 0.32, ancho: 0.3, beta: [0.9, 1.0], cae: 0.45, col: ['#2f6a2c', '#79ab4c'], brillo: 0.5, trans: 0.75, nervio: '#c3cf8a', peciolo: 0.25 },
    ramita: { hojas: 15, talla: 0.52, laterales: 0, sub: 0, madera: '#8f8878', punta: 0.4, grueso: 0.02 },
    follaje: { justo: true, carta: 1.1, cada: 2.5, madera: 0.02, max: 700, dobles: 2, afuera: 0.2, sube: 0.35 },
    caduca: true, otono: ['#d0b03a', '#a8842c'],
    florece: { conHoja: true, dibuja(M, S, r) { const o = S[0][0](1); for (let i = 0; i < 17; i++) { const a = i * DORADO, q = sqrt((i + 0.4) / 17), d = unidad([cos(a) * q, 1.1 - q * 0.6, sin(a) * q + 0.35]), p = suma([o[0], o[1] - 0.12, o[2] + 0.05], d, 0.24); M.tubo([[o[0], o[1] - 0.12, o[2] + 0.03, 0.005], [...p, 0.004]], 3, { col: '#b5705a', dat: tallo() }); M.pega(molde('plumeria', i % 3), coloca(p, d, r() * TAU, 0.17 * mezcla(0.85, 1.1, r()))) } } },
    cuerpo(M, r, lod, E) { const F = new Malla(); dibujaFruto(F, 'plumeria', r, { fino: lod ? 0.25 : 0.45 }); const B = E.brotes.filter((b) => b.fin); for (let i = 0; i < 12 && B.length; i++) { const b = B[floor(r() * B.length)].p, g = r() * TAU; M.brota('fruto', r() * 0.9, b, () => { for (const s of [0, PI]) M.pega(F, coloca(suma(b, [cos(g + s) * 0.1, -0.06, sin(g + s) * 0.1]), [-cos(g + s), 0.45, -sin(g + s)], g, 0.24)) }) } },
  },
  camelia: matorral({
    alto: 4, semilla: 231, detalle: 1.3,
    copa: { perfil: 'columna', radio: 1.45, base: 0.08, lobulos: 15, puntos: 900, finura: 30, horqueta: conHorqueta(4, 0.2, 24) },
    tronco: { radio: 0.07, punta: 0.007, curva: 0.05, raiz: { sube: 0.6, fuera: 0.2, lobulos: 3 } },
    corteza: liso(['#4f4538', '#7f7360', '#968a74']),
    hoja: { tipo: 'simple', largo: 0.085, ancho: 0.52, beta: [0.8, 1.05], dientes: [16, 0.05], col: ['#16401a', '#4a7f34'], brillo: 1, trans: 0.4 },
    ramita: { hojas: 42, talla: 0.17, laterales: 6, sub: 1, madera: '#7d7058' },
    follaje: { justo: true, carta: 0.68, cada: 0.22, madera: 0.03, max: 1700, sombra: 0.32 },
    flores: { n: 120, talla: 0.19, copa: 0.55, lejos: 0.66, arriba: 0.25, desde: 1, dibuja: carta('camelia') },
    cuerpo: junta(floresEnteras('camelia', { fino: 0.32 }), frutosEnRama({ id: 'camelia', n: 26, talla: 0.045, fuera: 0.24 })),
  }),
  bambu: {
    alto: 14, semilla: 233, rigidez: 0.02,
    varas: { n: 13, abre: 5, radio: 1.7, arco: 0.62, corta: 0.62, punta: 0.22, tuerce: 0.06, tramos: 12, ramas: 26, desde: 0.44, largo: 0.082, lado: 66, pende: 0.4 },
    tronco: { radio: 0.07, raiz: { sube: 1, fuera: 0.02, lobulos: 1 } },
    corteza: { tipo: 'anillos', col: ['#4d7a34', '#8fb052', '#c9cf8a'], celdas: 4, talla: 0.42, liquen: 0 },
    hoja: { tipo: 'simple', largo: 0.11, ancho: 0.13, beta: [0.5, 1.1], clase: CLASE.paralela, cae: 0.5, col: ['#33661f', '#84ac42'], brillo: 0.4, trans: 0.85 },
    ramita: { hojas: 96, talla: 0.15, laterales: 7, sub: 1, madera: '#9aa850', angulo: 42 },
    follaje: { justo: true, carta: 1.25, cada: 0.5, madera: 0.03, max: 1500, cuelga: 0.5, sube: -0.25, afuera: 0.2, sombra: 0.34 },
  },
  mirasol: campo(1.25, 235, { n: 6, radio: 0.42, ancho: 0.72, abre: 11 }, (M, r, op) => {
    for (let k = 0; k < 5; k++) {
      const a = k * DORADO + r(), en = vara(M, r, { alto: mezcla(0.74, 0.97, r()), grueso: 0.0058, d: [cos(a) * 0.3, 1, sin(a) * 0.3], comba: -0.06, col: '#6f9244' })
      // Hojas partidas en hilos.
      hojas(M, r, en, { tipo: 'propia', largo: 1, dibuja(M) { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y = 0.16 + i * 0.13, l = 0.36 * sin(PI * (0.25 + i * 0.12)); M.tubo([[0, y, 0, 0.009], [s * l * 0.6, y + l * 0.55, 0.02, 0.008], [s * l, y + l * 1.05, 0, 0.003]], 3, { col: i % 2 ? '#7fae4c' : '#5f9238', dat: [CLASE.hoja, 0.6, 0.2, 0.5] }) } M.tubo([[0, 0, 0, 0.016], [0, 0.5, 0.02, 0.013], [0, 1, 0, 0.004]], 3, { col: '#6f9a40', dat: tallo() }) } }, { n: 10, desde: 0.06, hasta: 0.74, talla: 0.17, forma: (t) => mezcla(1.15, 0.6, t), opuestas: true, abre: [60, 36] })
      florEn(M, r, op, k % 5 === 3 ? 'mirasolBlanco' : 'mirasol', suma(en(1), [0, 0.012, 0]), [cos(a) * 0.55, 0.95, sin(a) * 0.55 + (op.vivo ? 0 : 0.5)], 0.165, { fino: op.vivo ? 0.6 : 0.5 })
      if (k % 2) { const p = en(0.72), d = [cos(a + 2) * 0.7, 1, sin(a + 2) * 0.7], q = suma(p, d, 0.12); enEpoca(M, r, op, 'flor', p, () => { M.tubo([[...p, 0.004], [...q, 0.0035]], 4, { col: '#6f9244', dat: tallo() }); M.con(coloca(q, d, r() * 6, 0.15), () => dibujaFlor(M, 'mirasol', r, { sinPie: true, fino: 0.45 })) }) }
    }
  }),
  tigridia: campo(0.62, 237, { n: 7, radio: 0.3, ancho: 0.72, abre: 6 }, (M, r, op) => {
    for (let i = 0; i < 4; i++) { const a = i * PI + (r() - 0.5) * 0.7, w = mezcla(0.1, 0.42, i / 3); M.con(mira([0, 0, 0], [cos(a) * w, 1, sin(a) * w], mezcla(0.62, 0.92, r())), () => lamina(M, { ...largas, ancho: 0.085, beta: [0.6, 0.9], pliegue: 0.6, cae: 0.14, col: ['#4a7a34', '#93b85a'], pasos: 8, cara: 4 }, r)) }
    const en = vara(M, r, { alto: 0.9, grueso: 0.011, col: '#7a9a48', comba: 0.04 })
    M.con(mira(en(0.62), [0.3, 1, 0.1], 0.3), () => lamina(M, { ...largas, ancho: 0.13, pliegue: 0.6, col: ['#5a8a3c', '#9cc060'] }, r))
    enEpoca(M, r, op, 'flor', en(0.95), () => M.con(coloca(en(1), op.vivo ? [0.55 * cos(r() * TAU), 0.8, 0.45] : [0, 0.6, 0.8], r() * 6, 0.27), () => dibujaFlor(M, 'tigridia', r, { sinPie: true, fino: op.vivo ? 0.7 : 0.6 })))
  }),
  amaranto: campo(1.9, 239, { n: 4, radio: 0.34, ancho: 0.5, abre: 5 }, (M, r, op) => {
    const en = vara(M, r, { alto: 0.7, grueso: 0.0085, col: '#a8476a', comba: 0.03, punta: 0.7, lados: 8 })
    hojas(M, r, en, { tipo: 'simple', largo: 1, ancho: 0.44, beta: [0.72, 1.1], col: ['#3f6f2c', '#8aa84a'], nervio: '#c77a92', brillo: 0.3, trans: 0.8, peciolo: 0.4, pasos: 7, cara: 3, cae: 0.45 }, { n: 30, desde: 0.08, hasta: 1.02, talla: 0.2, forma: (t) => mezcla(1.1, 0.5, t), abre: [72, 52] })
    // Panoja: miles de flores diminutas; madura inclinada por el peso del grano.
    for (const [epoca, c] of [['flor', ['#8d1048', '#cf2468', '#ea5a92']], ['fruto', ['#8a2a4a', '#b8546a', '#d99a80']]]) enEpoca(M, r, op, epoca, en(0.95), () => {
      const o = en(0.97), dobla = epoca === 'fruto' ? 0.1 : 0.03, eje = (t) => [o[0] + dobla * t * t, o[1] + 0.3 * t - dobla * 0.4 * t * t, o[2]]
      for (let i = 0; i < (op.vivo ? 34 : 26); i++) {
        const t = i / 34, a = i * DORADO, p = eje(t * 0.8), l = mezcla(0.12, 0.05, t), d = i ? unidad([cos(a), mezcla(0.75, 2.2, t) - dobla * 5, sin(a)]) : [0, 1, 0], q = suma(p, d, l), g = mezcla(0.0135, 0.009, t)
        M.tubo([[...p, g * 0.5], [...suma(p, d, l * 0.35), g], [...suma(q, d, -l * 0.25), g * 0.85], [q[0], q[1] - dobla * 0.1, q[2], g * 0.2]], op.vivo ? 6 : 5, { col: (u, v) => rampa(c, limita(0.45 + 0.35 * v + 0.35 * sin(u * 25 + v * 31))), dat: [CLASE.polen, 0.45, 0.12, r()] })
      }
      M.tubo([0, 0.4, 0.8, 1].map((t) => [...eje(t), mezcla(0.017, 0.004, t * t)]), 7, { col: (u, v) => rampa(c, limita(0.5 + 0.4 * sin(u * 25 + v * 40))), dat: [CLASE.polen, 0.45, 0.12, 0.5] })
    })
  }, { fructifica: true }),
  tejocote: {
    alto: 6.5, semilla: 241,
    tronco: { radio: 0.17, punta: 0.01, curva: 0.1, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#4a4034', '#8f806a', '#a5957d'], celdas: 12, talla: 0.7, liquen: 0.7 },
    copa: { perfil: 'domo', radio: 2.9, base: 0.28, lobulos: 11, puntos: 820, finura: 34, horqueta: conHorqueta(4, 0.5, 44) },
    hoja: { tipo: 'simple', largo: 0.08, ancho: 0.4, beta: [1.25, 0.9], dientes: [9, 0.16], col: ['#3a6428', '#86a54a'], brillo: 0.4, trans: 0.7 },
    ramita: { hojas: 62, talla: 0.14, laterales: 7, sub: 1, madera: '#7a6a54', angulo: 58 },
    follaje: { justo: true, carta: 0.92, cada: 0.32, madera: 0.045, max: 1600 },
    caduca: true, otono: ['#d8a53a', '#b5602a'],
    florece: { dibuja: floresEnRama({ id: 'tejocote', n: 110, talla: 0.07, desde: 0.15 }) },
    cuerpo: frutosEnRama({ id: 'tejocote', n: 170, talla: 0.062, racimo: 3, baja: 1.3, fuera: 0.56 }),
  },
})
for (const k in LEJOS) if (JARDIN[k]) JARDIN[k].lejos = LEJOS[k]
export { JARDIN }
