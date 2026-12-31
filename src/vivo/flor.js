import { Matrix4, Vector3 } from 'three'
import { CLASE, DORADO, PI, RAD, TAU, cos, cruz, funde, limita, max, mezcla, min, pow, rampa, sin, sqrt, suave, tono, unidad } from './base.js'
import { lamina } from './hoja.js'

// Flores armadas verticilo por verticilo, como se estudian en clase:
// 1 cáliz, 2 corola, 3 estambres, 4 pistilo. Crecen hacia +Y y miden cerca de una unidad de ancho.
export const VERTICILO = { pie: 0, caliz: 1, corola: 2, estambres: 3, pistilo: 4 }
const X = new Vector3(),
  Y = new Vector3(),
  Z = new Vector3()
// Marco de un pétalo: +Y a lo largo, +Z hacia adentro de la flor.
export function petalo(a, teta, radio = 0, y = 0, k = 1, tuerce = 0) {
  const c = cos(a),
    s = sin(a),
    q = cos(teta),
    w = sin(teta)
  Y.set(c * w, q, s * w)
  Z.set(-c * q, w, -s * q)
  X.crossVectors(Y, Z)
  const m = new Matrix4().makeBasis(X, Y, Z)
  if (tuerce) m.multiply(new Matrix4().makeRotationY(tuerce))
  return m.scale(new Vector3(k, k, k)).setPosition(c * radio, y, s * radio)
}
// Color de pétalo: base, punta, vetas y mancha en la garganta.
export const pinta = ({ base, punta, garganta, veta, pecas, orilla }) => {
  const [a, b] = [base, punta || base].map(tono),
    g = garganta && tono(garganta),
    o = orilla && tono(orilla),
    p = pecas && tono(pecas)
  return (u, v, az) => {
    let c = funde2(a, b, suave(0.05, 0.95, v))
    if (g) c = funde2(g, c, suave(0.06, 0.38, v + 0.1 * Math.abs(u)))
    if (o) c = funde2(c, o, suave(0.72, 1, max(Math.abs(u), v * 0.98)))
    if (veta) c = c.map((x) => x * (1 - veta * pow(0.5 + 0.5 * cos(u * 22), 3) * (1 - v)))
    if (p && Math.sin(u * 31 + az * 9) * Math.sin(v * 37 + az * 5) > 0.72 && v < 0.7) c = funde2(c, p, 0.8)
    return c.map((x) => x * (0.93 + 0.14 * az))
  }
}
const funde2 = (a, b, t) => [0, 1, 2].map((k) => mezcla(a[k], b[k], t))

export function flor(M, f, r, { abre = 1, fino = 1, sinPie = false } = {}) {
  const V = (n, g) => {
    const antes = M.verticilo
    M.verticilo = n
    g()
    M.verticilo = antes
  }
  // Copias diminutas (un cactus lleno de flores): pocos estambres y pétalos de pocas caras.
  const mini = fino <= 0.32
  const pie = f.pie
  if (pie && !sinPie) V(0, () => M.tubo([[0, -pie.largo, 0, pie.grueso ?? 0.02], [0, -pie.largo * 0.3, 0, (pie.grueso ?? 0.02) * 0.9], [0, 0, 0, (pie.grueso ?? 0.02) * 1.5]], 7, { col: pie.col || '#6f8a45', dat: [CLASE.tallo, 0.2, 0.35, 0.5] }))
  if (f.receptaculo) {
    const q = f.receptaculo
    V(q.v ?? 0, () => M.torno(14, 6, (v) => [q.r * sin(PI * mezcla(0.08, 0.94, v)) * (1 + (q.panza || 0) * (1 - v)), (q.y ?? -0.02) + q.alto * v], { col: q.col || '#7d9a4e', dat: [CLASE.tallo, 0.2, 0.35, 0.5] }))
  }
  // Las copias pequeñas llevan menos piezas y un poco más anchas: a esa talla se ven igual.
  const corona = (q, n, v) => {
    if (fino <= 0.6 && q.espiral && q.n > 24) q = { ...q, n: Math.round(q.n * 0.5), ancho: q.ancho * 1.28 }
    // vueltas: capas alternadas; «espiral» usa el ángulo de oro.
    const total = q.n * (q.vueltas ?? 1)
    V(n, () => {
      for (let i = 0; i < total; i++) {
        const t = total > 1 ? i / (total - 1) : 1,
          capa = Math.floor(i / q.n),
          a = q.espiral ? i * DORADO : (i / q.n) * TAU + (capa * PI) / q.n + (q.giro || 0) * RAD + (r() - 0.5) * (q.suelto ?? 0.06),
          ab = Array.isArray(q.abre) ? mezcla(q.abre[0], q.abre[1], q.espiral ? t : (q.vueltas ?? 1) > 1 ? capa / (q.vueltas - 1) : 1) : q.abre,
          teta = mezcla(q.cierra ?? 4, ab, abre) * RAD + (r() - 0.5) * 0.08,
          k = Array.isArray(q.talla) ? mezcla(q.talla[0], q.talla[1], q.espiral ? t : (q.vueltas ?? 1) > 1 ? capa / (q.vueltas - 1) : 1) : (q.talla ?? 1),
          rad = Array.isArray(q.radio) ? mezcla(q.radio[0], q.radio[1], t) : (q.radio ?? 0.02),
          y = (q.sube ?? 0) + (q.escalon ?? 0) * (1 - t),
          col = q.colores ? q.colores[i % q.colores.length] : null
        M.con(petalo(a, teta, rad, y, k, (q.tuerce ?? 0) * RAD + (r() - 0.5) * (q.baila ?? 0.12)), () =>
          (q.forma || lamina)(M, { clase: q.clase ?? CLASE.petalo, trans: q.trans ?? 0.75, brillo: q.brillo ?? 0.25, varia: q.varia ?? 0.06, pliegue: 0.05, ...q, ...(mini ? { cara: min(2, q.cara ?? 2), pasos: min(8, q.pasos ?? 8) } : 0), cae: mezcla(q.caeCerrada ?? -0.35, q.cae ?? 0.3, abre), pinta: col ? pinta(col) : q.pinta, abre: undefined, radio: undefined, talla: undefined }, r, { fino }),
        )
      }
    })
  }
  if (f.sepalos) corona({ clase: CLASE.hoja, trans: 0.4, brillo: 0.3, cara: 3, pasos: 5, ...f.sepalos }, 1)
  if (f.tubo) {
    const q = f.tubo
    V(2, () =>
      M.torno(q.lados ?? 20, q.pasos ?? 9, (v) => [mezcla(q.radio, q.boca, pow(v, q.curva ?? 2)) * mezcla(0.75, 1, abre) * (q.panza ? pow(sin(PI * mezcla(0.05, q.panza, v)), 0.6) : 1), q.largo * v], { col: q.pinta ? (u, v) => q.pinta(u * 2 - 1, v, 0.5) : q.col, dat: [CLASE.petalo, 0.75, 0.25, 0.5] }),
    )
  }
  for (const q of [].concat(f.petalos || [])) corona(q, 2)
  if (f.disco) {
    // Cabezuela: cientos de florecitas en espiral de Fibonacci.
    const q = f.disco,
      n = Math.round(q.n * (mini ? 0.24 : fino < 0.6 ? 0.45 : 1))
    V(q.v ?? 3, () => {
      M.torno(24, 5, (v) => [q.radio * sin(v * PI * 0.5) * 1.0, (q.sube ?? 0) + q.alto * cos(v * PI * 0.5) - 0.012], { col: q.fondo || q.col[0], dat: [CLASE.tallo, 0, 0.2, 0.5], voltea: true })
      for (let i = 0; i < n; i++) {
        const t = sqrt((i + 0.5) / n),
          a = i * DORADO,
          y = (q.sube ?? 0) + q.alto * sqrt(max(0, 1 - t * t)),
          c = rampa(q.col, limita(t + (r() - 0.5) * 0.12)),
          k = (q.talla ?? 0.03) * mezcla(0.75, 1.1, t),
          o = [cos(a) * t * q.radio, y, sin(a) * t * q.radio],
          e = [o[0] * 0.4, k * 1.6, o[2] * 0.4]
        M.tubo([[...o, k * 0.42], [o[0] + e[0] * 0.5, o[1] + e[1] * 0.6, o[2] + e[2] * 0.5, k * 0.5], [o[0] + e[0] * 0.8, o[1] + e[1], o[2] + e[2] * 0.8, k * 0.12]], mini ? 3 : fino < 0.6 ? 4 : 5, { col: c, dat: [CLASE.polen, 0.2, 0.2, r()] })
      }
    })
  }
  // Filamentos unidos en una columna, como en el hibisco y el baobab.
  if (f.columna) V(3, () => M.torno(16, 8, (v) => [mezcla(f.columna.r, f.columna.boca, v * v), f.columna.alto * v], { col: f.columna.col, dat: [CLASE.petalo, 0.5, 0.3, 0.5] }))
  if (f.estambres) {
    const q = { ...f.estambres, n: Math.ceil(f.estambres.n * (mini ? 0.16 : fino <= 0.6 ? 0.34 : fino < 0.85 ? 0.62 : 1)) },
      an = q.antera || {}
    V(3, () => {
      for (let i = 0; i < q.n; i++) {
        const t = q.n > 1 ? i / (q.n - 1) : 0.5,
          a = q.espiral ? i * DORADO : (i / q.n) * TAU + (q.giro || 0) * RAD,
          teta = mezcla(3, Array.isArray(q.abre) ? mezcla(q.abre[0], q.abre[1], r()) : (q.abre ?? 25), mezcla(0.35, 1, abre)) * RAD,
          l = q.largo * mezcla(0.85, 1.1, r()),
          rad = q.espiral ? (q.radio ?? 0.03) * sqrt(t) : (q.radio ?? 0.02),
          y0 = (q.sube ?? 0) + (q.escalon ?? 0) * (1 - t),
          curva = q.curva ?? 0.15,
          p = (u) => [cos(a) * (rad + sin(teta) * l * u + curva * l * u * u), y0 + cos(teta) * l * u - curva * l * 0.4 * u * u, sin(a) * (rad + sin(teta) * l * u + curva * l * u * u)]
        M.tubo((mini ? [0, 1] : [0, 0.5, 1]).map((u) => [...p(u), (q.grueso ?? 0.007) * (mini ? 1.5 : 1) * mezcla(1, 0.7, u)]), mini ? 3 : 4, { col: q.col || '#f3ecc9', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
        const e = p(1),
          la = an.largo ?? 0.05,
          ga = an.grueso ?? 0.013,
          d = an.cruza ? [-sin(a), 0.15, cos(a)] : unidad([cos(a) * sin(teta), cos(teta), sin(a) * sin(teta)])
        M.tubo((mini ? [-0.6, 0, 0.6] : [-0.5, -0.3, 0.3, 0.5]).map((u, j) => [e[0] + d[0] * la * u, e[1] + d[1] * la * u, e[2] + d[2] * la * u, ga * (mini ? (j % 2 ? 1.9 : 0.3) : j % 3 ? 1 : 0.35)]), mini ? 3 : 5, { col: an.col || '#e3b23a', dat: [CLASE.polen, 0.1, 0.2, r()] })
      }
    })
  }
  if (f.pistilo) {
    const q = f.pistilo
    V(4, () => {
      if (q.cono) {
        // Muchos carpelos sueltos en espiral (magnolia).
        const nc = Math.ceil(q.cono.n * (fino <= 0.6 ? 0.4 : 1))
        for (let i = 0; i < nc; i++) {
          const t = i / nc,
            a = i * DORADO,
            y = (q.sube ?? 0) + q.cono.alto * t,
            R = q.cono.r * sin(PI * mezcla(0.5, 0.97, t)),
            o = [cos(a) * R, y, sin(a) * R],
            d = [cos(a) * 0.8, 0.8, sin(a) * 0.8],
            k = q.cono.talla * (fino <= 0.6 ? 1.5 : 1)
          M.tubo([[...o, k * 0.5], [o[0] + d[0] * k * 0.8, o[1] + d[1] * k * 0.6, o[2] + d[2] * k * 0.8, k * 0.42], [o[0] + d[0] * k * 1.5, o[1] + d[1] * k * 1.8, o[2] + d[2] * k * 1.5, k * 0.1]], 5, { col: q.col || '#a8b05a', dat: [CLASE.piel, 0.3, 0.4, r()] })
        }
        return
      }
      const y0 = q.sube ?? 0,
        ov = q.ovario
      if (ov) M.torno(12, 7, (v) => [ov.r * sin(PI * mezcla(0.04, 0.93, v)), y0 + ov.alto * v], { col: ov.col || '#8fae55', dat: [CLASE.piel, 0.25, 0.45, 0.5] })
      const b = y0 + (ov ? ov.alto * 0.9 : 0)
      if (q.largo) M.tubo([[0, b, 0, q.grueso ?? 0.012], [0, b + q.largo * 0.6, 0, (q.grueso ?? 0.012) * 0.9], [0, b + q.largo, 0, q.grueso ?? 0.012]], 7, { col: q.col || '#c9d58a', dat: [CLASE.piel, 0.3, 0.4, 0.5] })
      const e = q.estigma
      if (e) {
        const n = e.n ?? 1,
          y = b + (q.largo || 0)
        if (n === 1) M.con(new Matrix4().makeTranslation(0, y, 0), () => M.esfera(e.talla, 9, { col: e.col || '#d9c65a', dat: [CLASE.polen, 0.1, 0.5, 0.5] }))
        else
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU,
              l = e.largo ?? 0.04
            M.tubo([[0, y - 0.004, 0, e.talla * 0.8], [cos(a) * l * 0.6, y + l * 0.4, sin(a) * l * 0.6, e.talla * 0.8], [cos(a) * l, y + l * 0.35, sin(a) * l, e.talla * 1.3], [cos(a) * l * 1.15, y + l * 0.3, sin(a) * l * 1.15, e.talla * 0.4]], 5, { col: e.col || '#b6364f', dat: [CLASE.polen, 0.2, 0.4, 0.5] })
          }
      }
    })
  }
  return M
}
