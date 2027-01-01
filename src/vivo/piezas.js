import { CLASE, DORADO, PI, RAD, TAU, abs, coloca, cos, cruz, floor, limita, max, mezcla, min, normalA, pow, rampa, round, semilla, sin, sqrt, suma, unidad, Malla } from './base.js'
import * as H from './hoja.js'
import { pinta } from './flor.js'
import * as F0 from './flores.js'
import * as U0 from './fruto.js'

// Piezas con las que se arma cualquier planta del jardín: varas, racimos, columnas de cactus. Medidas en metros.
// calidad.fino: en un jardín con miles de plantas cada pieza lleva menos triángulos que cuando se estudia una sola.
export const calidad = { fino: 1 }
export const { foliolo, nervio } = H, { carta } = F0
export const con = (f) => (M, h, r, o) => f(M, h, r, { ...o, fino: (o?.fino ?? 1) * calidad.fino })
export const hoja = con(H.hoja), lamina = con(H.lamina), palmeada = con(H.palmeada), dibujaFlor = con(F0.dibujaFlor), dibujaFruto = con(U0.dibujaFruto)
export const tallo = (r = 0.5) => [CLASE.tallo, 0.15, 0.35, r]
// ---------- Flores y frutos en las ramas ----------
// Una flor se arma una vez y se copia muchas: así un árbol florece completo sin tardar.
export const FLOR_CHILE = { sepalos: { n: 5, largo: 0.16, ancho: 0.5, beta: [0.6, 1.1], col: ['#5b7d33', '#8bab52'], abre: 70, radio: 0.04 }, petalos: { n: 5, largo: 0.44, ancho: 0.52, beta: [0.7, 0.95], abre: 80, radio: 0.05, cae: 0.2, pinta: pinta({ base: '#f1efdc', punta: '#ffffff' }) }, estambres: { n: 5, largo: 0.1, abre: 14, col: '#e9ead0', antera: { largo: 0.09, grueso: 0.02, col: '#5f6d9a' } }, pistilo: { largo: 0.16, grueso: 0.014, col: '#a7bf58', estigma: { talla: 0.018 } } }
export const copias = new Map()
export const molde = (id, i, op) => {
  const k = id + i + JSON.stringify(op || 0) + calidad.fino
  if (!copias.has(k)) copias.set(k, dibujaFlor(new Malla(), id === 'chile' ? FLOR_CHILE : id, semilla(i * 17 + 5), { sinPie: true, fino: 0.4, ...op }))
  return copias.get(k)
}
// Racimos a lo largo de la ramita: n flores de cierta talla, abiertas hacia afuera.
export const floresEnRama = ({ id, n = 40, talla = 0.12, desde = 0.2, junta = 1, fondo = 0.7, cuelga = 0, abre = 78 }) => (M, S, r) => {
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
export const paniculas = ({ id, n = 5, flores = 16, largo = 0.4, talla = 0.1, forma = (t) => sin(PI * (0.2 + 0.75 * t)), ancho = 0.12, col = '#8d7a5c' }) => (M, S, r) => {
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
export const enTronco = (E, y) => {
  const T = E.tallos[0].p,
    i = max(1, T.findIndex((p) => p[1] >= y)),
    a = T[i - 1],
    b = T[i],
    t = limita((y - a[1]) / (b[1] - a[1] || 1))
  return [0, 1, 2, 3].map((k) => mezcla(a[k], b[k], t))
}
export const frutosEnRama = ({ id, n = 60, talla, racimo = 1, baja = 1.4, fuera = 0.55 }) => (M, r, lod, E) => {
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
export const floresEnteras = (id, op = {}) => (M, r, lod, E) => {
  if (lod) return
  const F = [0, 1].map((i) => dibujaFlor(new Malla(), id, semilla(i * 31 + 3), { fino: op.fino ?? 0.7, sinPie: op.sinPie ?? true }))
  E.flores.forEach((f, i) => M.brota('flor', f.az, f.p, () => M.pega(F[i % 2], coloca(f.p, f.n, f.az * TAU, f.t * (op.talla ?? 0.94)))))
}
// Celosía por la que trepa la enredadera.
export const enrejado = (M, r, lod) => {
  const h = 2.35, w = 0.5, palo = (a, b) => M.tubo([[...a, 0.018], [...b, 0.018]], lod ? 3 : 5, { col: (u, v) => rampa(['#7d6748', '#a58c66', '#8a7352'], limita(0.5 + 0.5 * sin(v * 23 + u * 9))), dat: [CLASE.tallo, 0, 0.15, 0.5] })
  for (const x of [-w, w]) palo([x, 0, 0], [x, h, 0])
  for (let i = 1; i < 5; i++) palo([-w * 1.12, i * 0.55, 0.02], [w * 1.12, i * 0.55, 0.02])
}
export const junta = (...f) => (M, r, lod, E) => f.forEach((g) => g(M, r, lod, E))

// ---------- Plantas de campo: un solo dibujo sirve de cerca (con volumen) y de lejos (como carta) ----------
// porte(M, r, op) dibuja la planta en una unidad de alto. op.vivo: con volumen; op.flor, op.fruto: qué lleva la carta.
export const enEpoca = (M, r, op, cual, p, f) => (op.vivo ? M.brota(cual, r() * 0.94, p, f) : op[cual] && f())
export const campo = (alto, sem, mata, porte, resto = {}) => ({
  alto, semilla: sem, rigidez: 0.05, detalle: 2, hoja: {}, florece: true,
  mata: { n: 5, radio: 0.4, alto, ancho: 0.8, abre: 10, dibujos: 2, cruce: 1, sombra: 0.55, dobla: 0.04, desde: 1, ...mata, dibuja: (M, r, i, flor, fruto) => porte(M, r, { flor, fruto, i }) },
  cuerpo: (M, r, lod, E) => { if (!lod) for (const f of E.pies) M.con(coloca(f.p, f.d, f.giro, f.h), () => porte(M, r, { vivo: true })) },
  ...resto,
})
// Tallo curvo con hojas alrededor. Devuelve cómo llegar a cualquier punto.
export function vara(M, r, { alto = 1, grueso = 0.012, col = '#6b8a3f', o = [0, 0, 0], d = [0, 1, 0], comba = 0.12, lados = 6, punta = 0.55 }) {
  const f = r() * TAU,
    en = (t) => suma(suma(o, unidad(d), alto * t), [cos(f), 0, sin(f)], comba * alto * t * t)
  M.tubo([0, 0.25, 0.5, 0.75, 1].map((t) => [...en(t), grueso * mezcla(1, punta, t)]), lados, { col, dat: tallo() })
  return en
}
// Hojas en espiral a lo largo de una vara.
export function hojas(M, r, en, h, { n = 10, desde = 0.08, hasta = 0.9, talla = 0.2, forma = () => 1, abre = [78, 40], giro = DORADO, fino = 0.7, opuestas = false }) {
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
export function mira(p, d, k) {
  const y = unidad(d),
    x = unidad(cruz(y, [0, 1, 0.0001])),
    z = cruz(x, y),
    m = coloca([0, 0, 0])
  m.set(x[0] * k, y[0] * k, z[0] * k, p[0], x[1] * k, y[1] * k, z[1] * k, p[1], x[2] * k, y[2] * k, z[2] * k, p[2], 0, 0, 0, 1)
  return m
}
export const florEn = (M, r, op, id, p, d, k, o = {}) => enEpoca(M, r, op, 'flor', p, () => M.con(coloca(p, d, r() * TAU, k), () => dibujaFlor(M, id, r, { sinPie: true, fino: op.vivo ? 0.75 : 0.5, ...o })))
export const frutoEn = (M, r, op, id, p, d, k, o = {}) => enEpoca(M, r, op, 'fruto', suma(p, d, k * 0.5), () => M.con(coloca(p, d, r() * TAU, k), () => dibujaFruto(M, id, r, { fino: op.vivo ? 0.7 : 0.4, ...o })))

// ---------- Cactus y magueyes ----------
// Columna con costillas y areolas; q.x cuenta costillas y q.y areolas para que la tarjeta gráfica pinte las espinas.
export function columna(M, pts, n, lod, { col = ['#46663a', '#7c9a5b'], hondo = 0.2, areola = 0.09 } = {}) {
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
export const cupula = (pts) => { const [x, y, z, R] = pts[pts.length - 1], a = pts[pts.length - 2], d = unidad([x - a[0], y - a[1], z - a[2]]); for (const t of [0.35, 0.65, 0.88, 1]) pts.push([x + d[0] * R * t, y + d[1] * R * t, z + d[2] * R * t, R * sqrt(max(0.0004, 1 - t * t))]); return pts }
// ---------- Ajustes que se repiten ----------
export const liso = (col, celdas = 9) => ({ tipo: 'lisa', col, celdas, talla: 1, liquen: 0.4 })
export const conHorqueta = (n, desde, abre, pie) => ({ n, desde, abre, pie })
export const matorral = (sp) => ({ tronco: { radio: 0.045, punta: 0.006, curva: 0.05, raiz: { sube: 0.6, fuera: 0.2, lobulos: 3 } }, corteza: liso(['#5a4d3c', '#8d7c64', '#a2937a']), detalle: 1.5, rigidez: 0.03, ...sp })
export const largas = { tipo: 'simple', largo: 1, ancho: 0.1, beta: [0.4, 0.9], clase: CLASE.paralela, trans: 0.7, brillo: 0.5, pasos: 9, cara: 3 }
