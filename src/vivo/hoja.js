import { CLASE, DORADO, Malla, PI, RAD, TAU, abs, coloca, cos, exp, floor, funde, hypot, limita, max, mezcla, min, pow, rampa, round, sign, sin, suave, tono, unidad } from './base.js'

// Hojas y pétalos. Crecen hacia +Y, miran hacia +Z y miden «largo» sin contar el pecíolo.
//
// beta [a, b]   contorno t^a (1-t)^b: a chica = base ancha, b chica = punta redonda
// lobulos [n, prof], dientes [n, prof, desde]   recortes grandes y margen aserrado
// polar         hojas que nacen de un punto: palmeadas, acorazonadas, en abanico o de nenúfar
const contorno = ([a, b]) => {
  const t = a / (a + b),
    k = pow(t, a) * pow(1 - t, b)
  return (x) => (x <= 0 || x >= 1 ? 0 : (pow(x, a) * pow(1 - x, b)) / k)
}
const sierra = (x) => 1 - (x - floor(x))

export function lamina(M, h, r, { fino = 1 } = {}) {
  const L = h.largo * (1 + (r() - 0.5) * (h.varia ?? 0.25)),
    W = (h.ancho * L) / 2,
    w = contorno(h.beta || [0.9, 1.2]),
    [nl, pl] = h.lobulos || [0, 0],
    [nd, pd, dd = 0] = h.dientes || [0, 0],
    nv = max(3, round((h.pasos ?? 8 + nl * 5) * fino)),
    // De cerca también hacen falta más caras a lo ancho: el borde queda redondo.
    nu = round((h.cara ?? (fino < 0.6 ? 2 : 4)) * max(1, min(2.5, fino))),
    cae = (h.cae ?? 0.5) * (0.7 + 0.6 * r()),
    plieg = h.pliegue ?? 0.18,
    // En una hoja angosta la ondulación no puede ser mayor que su propio ancho.
    onda = (h.onda ?? min(0.03, h.ancho * 0.12)) * L,
    f1 = r() * TAU,
    f2 = r() * TAU,
    copa = h.copa || 0,
    muesca = h.muesca || 0,
    az = r(),
    cl = h.clase ?? CLASE.hoja,
    col = h.col || ['#4d7a2c', '#6b9a3a'],
    envés = h.trans ?? 0.8
  const borde = (t, s) => {
    let a = w(mezcla(0.004, 0.996, t))
    // Hojas sin pecíolo, como la del maíz: la base es ancha y abraza al tallo.
    if (h.vaina) a = max(a, h.vaina * (1 - t * 1.5))
    if (nl) a *= 1 - pl * pow(0.5 + 0.5 * cos(TAU * (nl * pow(t, 0.92) + (s < 0 ? 0.12 : 0))), 0.8) * suave(0.03, 0.2, t)
    if (nd) a *= 1 - pd * (1 - sierra(t * nd)) * (dd ? suave(dd, dd + 0.12, t) : 1)
    return a
  }
  // La nervadura central se arquea; se integra paso a paso para no estirar la hoja.
  const eje = [[0, 0, 0]]
  for (let j = 1; j <= nv; j++) {
    const g = cae * ((j - 0.5) / nv) * PI * 0.5 + (h.alza || 0) * RAD,
      [y, z] = eje[j - 1]
    eje.push([y + (cos(g) * L) / nv, z - (sin(g) * L) / nv, g])
  }
  M.parche(
    nu,
    nv,
    (u, v) => {
      const s = u * 2 - 1,
        j = round(v * nv),
        [y, z, g] = eje[j],
        a = W * borde(v, s),
        x = s * a,
        q = abs(s),
        // Copa: los pétalos se curvan hacia adentro también a lo ancho.
        sube = plieg * q * a + copa * q * q * a + onda * sin(v * 9 + f1 + s * 2) * q + onda * 0.6 * sin(v * 17 + f2) * q * s,
        corta = muesca ? muesca * L * exp(-pow(s / 0.35, 2)) * suave(0.75, 1, v) : 0
      return [x, y - corta + sin(g) * sube, z + cos(g) * sube]
    },
    {
      dat: [cl, envés, h.brillo ?? 0.45, az],
      col: h.pinta ? (u, v) => h.pinta(u * 2 - 1, v, az) : (u, v) => rampa(col, limita(v * 0.8 + (az - 0.5) * 0.5 + 0.12)),
      uv: (u, v) => [u, v],
    },
  )
}

// Media silueta de hojas muy conocidas: [ángulo desde la punta, distancia al pecíolo]. La otra mitad es su espejo.
export const SILUETA = {
  arce: { nervios: ['mano', 42], contorno: [[0, 1], [3, 0.87], [5.6, 0.79], [9.5, 0.75], [14.5, 0.77], [15.5, 0.64], [18.5, 0.46], [24, 0.53], [28, 0.63], [30, 0.71], [34.5, 0.73], [38.5, 0.84], [43, 1.0], [46.5, 0.85], [50, 0.78], [55, 0.79], [57, 0.66], [60, 0.53], [64, 0.44], [73, 0.52], [82, 0.64], [88, 0.5], [100, 0.42], [116, 0.32], [134, 0.21], [152, 0.1], [168, 0.02]] },
  liquidambar: { nervios: ['mano', 62], dientes: [70, 0.03], contorno: [[0, 1], [4, 0.87], [9, 0.73], [16, 0.59], [24, 0.48], [32, 0.42], [40, 0.49], [48, 0.64], [55, 0.8], [62, 0.95], [68, 0.79], [75, 0.61], [83, 0.47], [92, 0.38], [101, 0.41], [110, 0.5], [119, 0.6], [128, 0.43], [140, 0.31], [155, 0.23], [168, 0.13], [180, 0.02]] },
  ginkgo: { nervios: ['abanico', 0.6], contorno: [[0, 0.56], [2.4, 0.8], [5, 0.95], [11, 1.0], [18, 0.975], [25, 1.0], [32, 0.965], [39, 0.975], [46, 0.94], [53, 0.91], [59, 0.85], [64, 0.74], [68, 0.52], [71, 0.3], [73, 0.02]] },
  girasol: { nervios: ['mano', 38], dientes: [30, 0.045], contorno: [[0, 1], [5, 0.92], [12, 0.84], [22, 0.77], [35, 0.72], [50, 0.68], [68, 0.62], [88, 0.55], [108, 0.49], [128, 0.45], [146, 0.43], [158, 0.38], [167, 0.22], [175, 0.04]] },
  calabaza: { nervios: ['mano', 58], dientes: [40, 0.05], contorno: [[0, 1], [9, 0.93], [18, 0.83], [27, 0.76], [34, 0.77], [44, 0.86], [56, 0.93], [67, 0.87], [78, 0.75], [86, 0.68], [95, 0.69], [106, 0.74], [118, 0.75], [131, 0.69], [145, 0.6], [157, 0.46], [167, 0.24], [175, 0.05]] },
  maracuya: { nervios: ['mano', 58], dientes: [70, 0.05], contorno: [[0, 1], [7, 0.9], [15, 0.72], [22, 0.57], [29, 0.5], [36, 0.55], [44, 0.71], [52, 0.86], [58, 0.93], [64, 0.84], [73, 0.63], [84, 0.43], [98, 0.31], [116, 0.23], [138, 0.15], [158, 0.07], [172, 0.02]] },
  alcatraz: { nervios: ['arco'], contorno: [[0, 1], [4, 0.93], [10, 0.85], [18, 0.77], [28, 0.69], [40, 0.6], [55, 0.52], [72, 0.46], [92, 0.43], [112, 0.44], [130, 0.49], [144, 0.55], [154, 0.56], [162, 0.47], [169, 0.27], [175, 0.05]] },
}
// Contorno en polares. lobulos: lista de [ángulo°, largo, medio ancho°]; nervios: cómo salen del pecíolo.
export function palmeada(M, h, r, { fino = 1 } = {}) {
  const L = h.largo * (1 + (r() - 0.5) * (h.varia ?? 0.2)),
    P = h.polar,
    az = r(),
    tope = (P.abre ?? 165) * RAD,
    // Con silueta propia, cada punta cae siempre en un vértice. De lejos basta con la mitad de los puntos.
    K = P.contorno && (fino < 0.6 ? P.contorno.filter((_, i, l) => !(i % 2) || i === l.length - 1) : P.contorno),
    nc = K ? K.length - 1 : 0,
    nu = K ? 2 * nc * max(1, round((fino * (P.dientes ? 5 : 3)) / 1.6)) : round((P.pasos ?? 60) * fino),
    nv = fino < 0.6 ? 2 : fino >= 2 ? 9 : 4,
    [estilo, medida = 0] = P.nervios || [],
    lob = (P.lobulos || []).map(([a, l, m]) => [a * RAD, l, m * RAD]),
    cae = h.cae ?? 0.4,
    onda = (h.onda ?? 0.03) * L,
    f1 = r() * TAU,
    col = h.col || ['#4d7a2c', '#6b9a3a']
  const radio = (a) => {
    if (P.radio) return P.radio(a)
    let m = P.fondo ?? 0.28
    for (const [c, l, s] of lob) {
      const x = abs(a - c) / s
      if (x < 1) {
        let v = l * (1 - (P.agudo ?? 0.62) * pow(x, P.filo ?? 0.8))
        if (P.dientes) v *= 1 - P.dientes[1] * (1 - sierra(x * P.dientes[0]))
        m = max(m, v)
      }
    }
    return m
  }
  const enSilueta = (u) => {
    const s = u * 2 - 1, q = abs(s) * nc, i = min(nc - 1, floor(q)), t = q - i, a = mezcla(K[i][0], K[i + 1][0], t), k = P.dientes ? 1 - P.dientes[1] * (1 - sierra((a / 180) * P.dientes[0])) * suave(2, 9, a) : 1
    return [sign(s) * a * RAD, mezcla(K[i][1], K[i + 1][1], t) * k]
  }
  // Coordenada del lóbulo más cercano: así cada uno dibuja su propia nervadura.
  const cerca = (a) => {
    if (!lob.length) return (a / tope) * 0.5 + 0.5
    let b = lob[0]
    for (const l of lob) if (abs(a - l[0]) / l[2] < abs(a - b[0]) / b[2]) b = l
    return limita((a - b[0]) / b[2], -1, 1) * 0.5 + 0.5
  }
  M.parche(
    nu,
    nv,
    (u, v) => {
      const [a, k] = K ? enSilueta(u) : [mezcla(-tope, tope, u)],
        R = (K ? k : radio(a)) * L,
        d = v * R,
        x = sin(a) * d,
        y = cos(a) * d,
        z = (P.copa || 0) * v * v * R * 0.5 - cae * 0.35 * L * pow(d / L, 2) + onda * sin(a * 7 + f1) * v * v
      return [x, y, z]
    },
    {
      voltea: true,
      dat: [estilo ? CLASE[estilo] : h.clase ?? CLASE.hoja, h.trans ?? 0.85, h.brillo ?? 0.4, estilo === 'mano' ? medida / 90 : estilo ? medida : az],
      col: h.pinta ? (u, v) => h.pinta(u * 2 - 1, v, az) : (u, v) => rampa(col, limita(v * 0.7 + (az - 0.5) * 0.5 + 0.15)),
      // Con nervios desde el pecíolo, la coordenada es el lugar en la hoja; si no, el lóbulo que le toca.
      uv: estilo ? (u, v) => { const [a, k] = K ? enSilueta(u) : [mezcla(-tope, tope, u)], d = v * (K ? k : radio(a)); return [0.5 + 0.45 * sin(a) * d, 0.5 + 0.45 * cos(a) * d] } : (u, v) => [cerca(mezcla(-tope, tope, u)), v],
    },
  )
}

// Rombo mínimo para folíolos diminutos (jacaranda, framboyán, helechos) y agujas.
// En una lámina de estudio cada uno se dibuja con su forma completa.
let esmero = false
export function foliolo(M, p, a, l, w, c, az, clase = CLASE.hoja, alza = 0) {
  if (esmero && l > 0) {
    const d = unidad([sin(a), cos(a), 0.1 + alza])
    let s = az
    const r = () => (s = (s * 7.13 + 0.37) % 1)
    if (clase === CLASE.aguja) return M.tubo([0, 0.3, 0.75, 1].map((t) => [p[0] + d[0] * l * t, p[1] + d[1] * l * t, p[2] + (d[2] * t - 0.1 * t * t) * l, w * [0.5, 1, 0.75, 0.05][round(t * 3.2) > 2 ? 3 : round(t * 3)]]), 5, { col: c, dat: [clase, 0.4, 0.5, az] })
    return M.con(coloca(p, d), () => lamina(M, { largo: l, ancho: (w * 2.1) / l, beta: [0.6, 0.72], cae: 0.14, pliegue: 0.22, pasos: 7, cara: 4, varia: 0.04, col: [c, c.map((x) => x * 1.25)], trans: 0.8, brillo: 0.35 }, r))
  }
  const d = [sin(a), cos(a)],
    n = [d[1], -d[0]],
    e = M.m.elements,
    k = M.n
  for (const [x, y, z, u, v] of [
    [0, 0, 0, 0.5, 0],
    [w, l * 0.45, alza * l, 1, 0.45],
    [-w, l * 0.45, alza * l, 0, 0.45],
    [0, l, alza * l * 0.7, 0.5, 1],
  ]) {
    const X = p[0] + n[0] * x + d[0] * y,
      Y = p[1] + n[1] * x + d[1] * y,
      Z = p[2] + z
    M.pos.push(e[0] * X + e[4] * Y + e[8] * Z + e[12], e[1] * X + e[5] * Y + e[9] * Z + e[13], e[2] * X + e[6] * Y + e[10] * Z + e[14])
    const q = [n[0] * (u - 0.5) * 0.7, n[1] * (u - 0.5) * 0.7, 1],
      nx = e[0] * q[0] + e[4] * q[1] + e[8] * q[2],
      ny = e[1] * q[0] + e[5] * q[1] + e[9] * q[2],
      nz = e[2] * q[0] + e[6] * q[1] + e[10] * q[2],
      s = 1 / (hypot(nx, ny, nz) || 1)
    M.nor.push(nx * s, ny * s, nz * s)
    M.uv.push(u, v)
    M.col.push(...c)
    M.dat.push(clase, 0.8, 0.35, az)
    M.ver.push(M.verticilo)
  }
  M.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
}

export const nervio = (M, L, g, c, op = {}) => M.tubo([[0, 0, 0, g], [0, L * 0.5, op.arco || 0, g * 0.7], [0, L, (op.arco || 0) * 0.6, g * 0.25]], op.lados || 5, { col: c, dat: [CLASE.tallo, 0.2, 0.3, 0.5] })

// Una hoja completa, simple o compuesta, con su pecíolo.
export function hoja(M, h, r, op = {}) {
  esmero = (op.fino ?? 1) >= 2
  dibujaHoja(M, h, r, op)
  esmero = false
}
// Eje delgado de cada pinna; en las cartas del follaje no se alcanza a ver.
const raquilla = (M, p, fin, g, col) => esmero && M.tubo([[...p, g], [(p[0] + fin[0]) / 2, (p[1] + fin[1]) / 2, (p[2] + fin[2]) / 2 + (fin[2] ? -fin[2] * 0.25 : 0), g * 0.75], [...fin, g * 0.3]], 5, { col, dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
function dibujaHoja(M, h, r, op = {}) {
  const tallo = h.nervio || '#7d9050',
    pe = (h.peciolo ?? 0.12) * h.largo,
    // «tallito»: en el frijol y el colorín el folíolo de la punta nace más arriba que los otros dos.
    sube = (h.tallito || 0) * h.largo
  if (pe > 0 && !h.sinPeciolo) nervio(M, (pe + sube) * 1.04, h.largo * (h.grueso ?? 0.012), tallo, { lados: 4 })
  M.con(coloca([0, pe, 0]), () => {
    switch (h.tipo) {
      case 'propia':
        return h.dibuja(M, h, r, op)
      case 'palmeada':
        return palmeada(M, h, r, op)
      case 'pinnada': {
        // Folíolos en dos filas. «par»: sin folíolo final.
        const n = h.foliolos,
          L = h.largo,
          f = { ...h, tipo: 'simple', ...(h.folio || {}), varia: 0.15 }
        nervio(M, L * 0.98, L * 0.009, tallo)
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1]) {
            const t = (i + 0.9 + (s > 0 ? h.alterna || 0 : 0)) / (n + 0.6),
              k = (h.silueta ? h.silueta(t) : 0.75 + 0.25 * sin(t * PI)) * (h.folio?.largo ?? 0.3) * L
            M.con(coloca([0, t * L, 0], [s * sin((h.abre ?? 62) * RAD), cos((h.abre ?? 62) * RAD), 0.05 + 0.1 * r()], 0, 1), () => lamina(M, { ...f, largo: k }, r, op))
          }
        if (!h.par) M.con(coloca([0, L * 0.97, 0]), () => lamina(M, { ...f, largo: (h.folio?.largo ?? 0.3) * L * 1.05 }, r, op))
        return
      }
      case 'bipinnada': {
        const n = h.foliolos,
          m = h.folio?.n ?? 18,
          L = h.largo,
          col = h.col || ['#4d7a2c', '#6b9a3a']
        nervio(M, L, L * 0.008, tallo)
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1]) {
            const t = (i + 0.7) / (n + 0.2),
              l = L * (h.folio?.largo ?? 0.3) * (0.62 + 0.38 * sin(pow(t, 0.8) * PI)),
              a = s * mezcla(78, 28, t) * RAD,
              az = r()
            raquilla(M, [0, t * L, 0], [sin(a) * l, t * L + cos(a) * l, -0.1 * l], L * 0.0042, tallo)
            for (let q = 0; q < m; q++)
              for (const o of [-1, 1]) {
                const v = (q + 0.5) / m,
                  p = [sin(a) * l * v, t * L + cos(a) * l * v, -0.1 * l * v * v]
                foliolo(M, p, a + o * 62 * RAD, l * (h.folio?.talla ?? 0.13) * (1 - 0.45 * v * v), l * 0.024, rampa(col, limita(0.2 + az * 0.5 + v * 0.3)), az)
              }
          }
        return
      }
      case 'digitada': {
        // Folíolos que nacen de un mismo punto, como los dedos de una mano (ceiba).
        const n = h.foliolos,
          f = { ...h, ...(h.folio || {}), tipo: 'simple', varia: 0.1 }
        for (let i = 0; i < n; i++) {
          const a = mezcla(-1, 1, n > 1 ? i / (n - 1) : 0.5) * (h.abre ?? 125) * RAD
          M.con(coloca([0, a ? 0 : sube, 0], [sin(a), cos(a), 0.1], 0, 1), () => lamina(M, { ...f, largo: h.largo * mezcla(1, 0.62, abs(a) / (130 * RAD)) }, r, op))
        }
        return
      }
      case 'fronda': {
        // Helechos: pinnas que a su vez se dividen en folíolos.
        const n = h.pinnas,
          L = h.largo,
          m = h.folio?.n ?? 14,
          col = h.col || ['#41702a', '#76a13d'],
          sil = h.silueta || ((t) => pow(sin(PI * pow(limita(t * 0.93 + 0.07), 0.62)), 0.75))
        nervio(M, L, L * 0.008, tallo, { arco: 0 })
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1]) {
            const t = (i + 0.4 + (s > 0 ? 0.25 : 0)) / (n + 0.4),
              l = L * h.ancho * 0.5 * sil(t),
              a = s * mezcla(h.abre ?? 84, 40, pow(t, 2.5)) * RAD,
              az = r()
            if (!m) {
              foliolo(M, [0, t * L, 0], a, l, (L / n) * (h.folio?.ancho ?? 0.42), rampa(col, limita(0.15 + az * 0.6 + t * 0.2)), az, CLASE.hoja, 0.05)
              continue
            }
            raquilla(M, [0, t * L, 0], [sin(a) * l, t * L + cos(a) * l, 0], L * 0.0036, tallo)
            for (let q = 0; q < m; q++)
              for (const o of [-1, 1]) {
                const v = (q + 0.35) / m,
                  p = [sin(a) * l * v, t * L + cos(a) * l * v, 0.03 * l * sin(v * 3)]
                foliolo(M, p, a + o * mezcla(72, 48, v) * RAD, ((L / n) * 0.62 + l * 0.02) * pow(1 - v, 0.55), (l / m) * 0.46, rampa(col, limita(0.12 + az * 0.5 + v * 0.35)), az)
              }
          }
        return
      }
      case 'agujas': {
        // Haz de agujas desde un punto (pinos) o en dos filas (ahuehuete, oyamel, secuoya roja).
        const n = h.n,
          col = h.col || ['#2f5a2c', '#5f8a3f'],
          g = h.largo * (h.grueso ?? 0.012)
        if (h.filas) {
          nervio(M, h.largo, h.largo * 0.009, tallo)
          for (let i = 0; i < n; i++)
            for (const s of [-1, 1]) {
              const t = (i + 0.5) / n,
                l = h.largo * h.ancho * 0.5 * pow(sin(PI * limita(t * 0.9 + 0.06)), 0.45) * (0.9 + 0.2 * r())
              foliolo(M, [0, t * h.largo, 0], s * (h.abre ?? 64) * RAD, l, g, rampa(col, limita(0.2 + r() * 0.6)), r(), CLASE.aguja, r() * 0.15)
            }
        } else
          for (let i = 0; i < n; i++) {
            const a = (r() - 0.5) * 2 * (h.abre ?? 70) * RAD,
              l = h.largo * (0.8 + 0.3 * r())
            foliolo(M, [0, 0, 0], a, l * mezcla(1, 0.85, abs(a)), g, rampa(col, limita(r())), r(), CLASE.aguja, (r() - 0.3) * 0.5)
          }
        return
      }
      default:
        return lamina(M, h, r, op)
    }
  })
}

// Ramita dentro del cuadro x ∈ [-.5, .5], y ∈ [0, 1]: lo que se hornea en una carta del follaje.
// moldes: cuántas hojas distintas se dibujan. Las demás son copias giradas y de otra talla: en una carta chica no se distingue
// y una ramita de treinta hojas se hace en la quinta parte del tiempo.
const guardados = new WeakMap()
// Ya horneada la especie, sus moldes no se vuelven a usar.
export const sueltaMoldes = (sp) => guardados.delete(sp)
export function ramita(M, sp, r, { desnuda = false, extra, moldes = 0, fino = sp.ramita.fino ?? ((sp.ramita.hojas ?? 12) > 60 ? 0.5 : 0.7) } = {}) {
  const q = sp.ramita,
    n = q.hojas ?? 12,
    madera = q.madera || '#6a5a41',
    zig = q.zig ?? 0.03,
    largo = q.eje ?? 0.86,
    pts = []
  const arco = (r() - 0.5) * (q.arco ?? 0.12)
  for (let i = 0; i <= 6; i++) {
    const t = i / 6
    pts.push([arco * sin(t * PI * 0.5) + zig * (i % 2 ? 1 : -1) * t, t * largo, 0, mezcla(q.grueso ?? 0.011, 0.003, t)])
  }
  const en = (t) => {
    const x = limita(t) * 6,
      i = min(5, floor(x)),
      f = x - i
    return [0, 1, 2].map((k) => mezcla(pts[i][k], pts[i + 1][k], f))
  }
  if (!q.sinEje) M.tubo(pts, 5, { col: (u, v) => funde(madera, sp.hoja.nervio || '#7d9050', v * 0.6), dat: [CLASE.tallo, 0, 0.25, 0.5] })
  // Ramillas laterales: dan estructura en invierno y sostienen más hojas.
  const lat = q.laterales ?? 4
  const soportes = [[en, largo, 0]]
  for (let i = 0; i < lat; i++) {
    const t = mezcla(0.12, 0.72, (i + r() * 0.5) / lat),
      s = i % 2 ? 1 : -1,
      a = s * mezcla(58, 38, t) * RAD,
      l = mezcla(0.42, 0.2, t) * (q.lateral ?? 1) * (0.85 + 0.3 * r()),
      o = en(t),
      p = [0, 0.33, 0.66, 1].map((k) => [o[0] + sin(a * (1 - k * 0.3)) * l * k, o[1] + cos(a * (1 - k * 0.3)) * l * k, (r() - 0.5) * 0.05 * k, mezcla(0.006, 0.0022, k)])
    M.tubo(p, 4, { col: madera, dat: [CLASE.tallo, 0, 0.25, 0.5] })
    const enP = (t2) => {
      const x = limita(t2) * 3,
        j = min(2, floor(x))
      return [0, 1, 2].map((k) => mezcla(p[j][k], p[j + 1][k], x - j))
    }
    soportes.push([enP, l, a])
    for (let k = 0; k < (q.sub ?? 2); k++) {
      const t2 = mezcla(0.3, 0.8, (k + r() * 0.6) / (q.sub ?? 2)),
        a2 = a + (k % 2 ? 1 : -1) * mezcla(30, 48, r()) * RAD,
        l2 = l * mezcla(0.5, 0.34, t2) * (0.8 + 0.4 * r()),
        o2 = enP(t2),
        z2 = (r() - 0.4) * 0.12,
        fin = [o2[0] + sin(a2) * l2, o2[1] + cos(a2) * l2, o2[2] + z2]
      M.tubo([[...o2, 0.0032], [...fin, 0.0014]], 3, { col: madera, dat: [CLASE.tallo, 0, 0.25, 0.5] })
      soportes.push([(t3) => [0, 1, 2].map((j) => mezcla(o2[j], fin[j], t3)), l2, a2])
    }
  }
  if (extra) extra(M, soportes, r)
  if (desnuda) return M
  const total = soportes.reduce((s, x) => s + x[1], 0)
  let L = null
  if (moldes) {
    if (!guardados.has(sp)) guardados.set(sp, {})
    L = guardados.get(sp)[fino] ??= Array.from({ length: moldes }, () => { const m = new Malla(); hoja(m, sp.hoja, r, { fino }); return m })
  }
  for (const [donde, l, ang] of soportes) {
    const m = max(2, round((n * l) / total))
    for (let i = 0; i < m; i++) {
      const t = q.punta ? mezcla(q.punta, 1, (i + 0.5) / m) : (i + 0.6) / (m + 0.1),
        p = donde(t),
        lados = q.filo === 'opuesta' ? [-1, 1] : [i % 2 ? 1 : -1]
      for (const s of lados) {
        const fin = i === m - 1 && q.filo !== 'opuesta',
          a = ang + (fin ? 0 : s * mezcla(q.angulo ?? 62, 30, t * t) * RAD) + (r() - 0.5) * 0.45,
          k = (q.talla ?? 0.3) * mezcla(1, 0.72, t) * (0.85 + 0.3 * r())
        const lugar = coloca([p[0], p[1], p[2] + (r() - 0.3) * 0.03], [sin(a), cos(a), (r() - 0.25) * (q.fondo ?? 0.7)], (r() - 0.5) * (q.tuerce ?? 0.9), k / sp.hoja.largo)
        if (L) M.pega(L[floor(r() * L.length)], lugar)
        else M.con(lugar, () => hoja(M, sp.hoja, r, { fino }))
      }
    }
  }
  return M
}
