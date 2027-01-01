import { CLASE, PI, TAU, coloca, cos, floor, funde, limita, max, mezcla, min, pow, rampa, semilla, sin, tono } from './base.js'
import { hoja } from './hoja.js'
import { tapete } from './horno.js'

// Tapetes de suelo de 4 × 4 metros. Todo se esparce pieza por pieza: hojas, varas, pasto y piedras.
const METRO = 1 / 4
function esparce(M, r, n, f) {
  for (let i = 0; i < n; i++) f(r(), r(), r() * TAU, i / n)
}
const piedra = (M, r, x, y, t, col) =>
  M.con(coloca([x, y, 0], [(r() - 0.5) * 0.6, (r() - 0.5) * 0.6, 1], r() * TAU, [t, t * mezcla(0.3, 0.6, r()), t * mezcla(0.6, 1, r())]), () => {
    const f = r() * 9
    M.torno(9, 5, (v, a) => [sin(v * PI) * (1 + 0.16 * sin(a * 2 + f) + 0.1 * sin(a * 3 + f * 2)), -cos(v * PI)], { col: funde(col[0], col[1], r()), dat: [CLASE.tallo, 0, 0.3, r()] })
  })
const brizna = (M, r, x, y, l, w, col, pie = 0.35) => {
  const a = r() * TAU,
    d = [cos(a), sin(a)],
    n = [-d[1], d[0]],
    c = rampa(col, r()),
    h = l * mezcla(0.4, 1, r()),
    cur = (r() - 0.5) * l * 0.7,
    k = M.n,
    az = r()
  for (const [t, s] of [[0, 1], [0, -1], [0.5, 0.8], [0.5, -0.8], [1, 0]]) {
    const g = (w * s) / 2,
      o = t * l * pie + t * t * l * (1 - pie)
    M.pos.push(x + d[0] * o + n[0] * (g + cur * t * t), y + d[1] * o + n[1] * (g + cur * t * t), 0.002 + h * sin(t * PI * 0.62) * 0.55)
    M.nor.push(d[0] * 0.35 + n[0] * s * 0.4, d[1] * 0.35 + n[1] * s * 0.4, 0.85)
    M.uv.push(s * 0.5 + 0.5, t)
    M.col.push(...c.map((q) => q * mezcla(0.42, 1.12, t)))
    M.dat.push(CLASE.paralela, 0.7, 0.35, az)
    M.ver.push(0)
  }
  M.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4)
}
export const SUELOS = {
  // Hojarasca: hojas caídas de las especies del lugar, varas y tierra húmeda.
  hojarasca: (op = {}) => ({
    base: { col: op.tierra || ['#2a231a', '#51432f', '#645640'] },
    hondo: [-0.003, 0.026],
    dibuja(M) {
      const r = semilla(op.semilla || 11),
        hojas = op.hojas || [{ tipo: 'simple', largo: 0.09, ancho: 0.5, beta: [0.85, 1] }],
        col = op.col || ['#5b4a31', '#8b744d', '#6b5535', '#a08d62', '#574a34', '#5f6238'],
        n = op.n || 1500
      esparce(M, r, 90, (x, y, a) => {
        const l = mezcla(0.06, 0.32, r()) * METRO * 2.4
        M.tubo([0, 0.5, 1].map((t) => [x + cos(a + t * 0.3) * l * t, y + sin(a + t * 0.3) * l * t, 0.006 + 0.004 * r(), mezcla(0.0022, 0.001, t)]), 5, { col: funde('#4b3a2a', '#83705a', r()), dat: [CLASE.tallo, 0, 0.3, r()] })
      })
      esparce(M, r, n, (x, y, a, t) => {
        const h = hojas[floor(r() * hojas.length)],
          c = rampa(col, r()),
          k = mezcla(0.75, 1.25, r())
        M.con(coloca([x, y, 0.004 + t * 0.018], [cos(a), sin(a), (r() - 0.35) * 0.5], (r() - 0.5) * 1.2, METRO * k * (op.talla || 1)), () => hoja(M, { ...h, col: [c.map((q) => q * 0.7), c], nervio: '#6b5234', trans: 0.15, brillo: 0.25, clase: CLASE.seco, sinPeciolo: true, cae: r() * 0.9 - 0.2, onda: 0.07 }, r, { fino: 0.4 }))
      })
      esparce(M, r, op.verde ?? 260, (x, y) => brizna(M, r, x, y, 0.05 * METRO * mezcla(1, 2.4, r()), 0.007 * METRO * 2, ['#3c4d1f', '#6f7d38']))
    },
  }),
  pasto: (op = {}) => ({
    base: { col: ['#1f2412', '#39401f', '#4c4a2a'] },
    hondo: [-0.004, 0.03],
    dibuja(M) {
      const r = semilla(op.semilla || 21)
      esparce(M, r, op.n || 9500, (x, y) => brizna(M, r, x, y, mezcla(0.09, 0.2, r()) * METRO, 0.0085 * METRO * 1.5, r() < (op.seco ?? 0.12) ? ['#8d8148', '#a99a5c'] : op.col || ['#34481a', '#56702a', '#7b8f3f']))
      esparce(M, r, op.trebol ?? 260, (x, y, a) => {
        for (let k = 0; k < 3; k++) M.con(coloca([x, y, 0.016], [cos(a + (k * TAU) / 3), sin(a + (k * TAU) / 3), 0.15], 0, 0.028 * METRO), () => hoja(M, { tipo: 'simple', largo: 1, ancho: 0.95, beta: [1.1, 0.35], col: ['#3f5a24', '#5f7f36'], sinPeciolo: true, cae: 0.2 }, r, { fino: 0.4 }))
      })
    },
  }),
  // Musgo, licopodios y helechos rastreros: el suelo verde antes de que existieran los pastos.
  musgo: (op = {}) => ({
    base: { col: ['#1c2110', '#38401e', '#4d4a2b'], tipo: 'tierra', cubre: 0.7, musgo: '#4c5a26' },
    hondo: [-0.004, 0.022],
    dibuja(M) {
      const r = semilla(op.semilla || 31),
        col = op.col || ['#33451c', '#52672a', '#77863c']
      esparce(M, r, 5200, (x, y) => brizna(M, r, x, y, mezcla(0.02, 0.055, r()) * METRO, 0.011 * METRO, col, 0.8))
      esparce(M, r, 210, (x, y, a) => M.con(coloca([x, y, 0.008 + r() * 0.01], [cos(a), sin(a), 0.12], (r() - 0.5) * 0.5, METRO * mezcla(0.16, 0.34, r())), () => hoja(M, { tipo: 'fronda', largo: 1, ancho: 0.4, pinnas: 11, folio: { n: 0, ancho: 0.4 }, col, sinPeciolo: true }, r)))
      esparce(M, r, 160, (x, y) => piedra(M, r, x, y, mezcla(0.006, 0.02, r()) * METRO * 2, ['#4d483c', '#7a7362']))
    },
  }),
  barro: (op = {}) => ({
    base: { col: op.col || ['#3a2c1e', '#6d5840', '#84705a'], celdas: 4 },
    hondo: [-0.006, 0.012],
    dibuja(M) {
      const r = semilla(op.semilla || 41)
      esparce(M, r, op.piedras ?? 620, (x, y) => piedra(M, r, x, y, mezcla(0.004, 0.034, pow(r(), 4)) * METRO * 2.4, op.piedra || ['#5d5142', '#93856f']))
      esparce(M, r, op.varas ?? 70, (x, y, a) => {
        const l = mezcla(0.03, 0.14, r()) * METRO * 2
        M.tubo([[x, y, 0.002, 0.0012], [x + cos(a) * l, y + sin(a) * l, 0.003, 0.0007]], 4, { col: '#5b4a36', dat: [CLASE.tallo, 0, 0.3, r()] })
      })
    },
  }),
  grava: (op = {}) => ({
    base: { col: op.base || ['#3b352b', '#6e6453', '#857b69'], celdas: 5 },
    hondo: [-0.006, 0.02],
    dibuja(M) {
      const r = semilla(op.semilla || 51)
      esparce(M, r, op.n || 1500, (x, y) => piedra(M, r, x, y, mezcla(0.007, 0.036, pow(r(), 2.2)) * METRO * 2, op.col || ['#5f574a', '#a39a88']))
    },
  }),
}
export const suelo = (R, nombre, op, px) => tapete(R, { ...SUELOS[nombre](op), px })
