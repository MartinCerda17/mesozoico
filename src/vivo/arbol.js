import { BufferAttribute, BufferGeometry } from 'three'
import { DORADO, PI, RAD, TAU, abs, ceil, cos, cruz, exp, floor, gira, hypot, largo, limita, log, max, mezcla, min, normalA, pow, punto, resta, round, semilla, sin, sqrt, suave, suma, unidad } from './base.js'

// Esqueleto de ramas y las dos mallas que salen de él: madera y follaje.
// Un tallo es { p: [[x, y, z, radio]…], s: [recorrido desde la raíz…], nivel }.

// ---------- Copas anchas: las ramas crecen hacia la luz disponible ----------
const PERFIL = {
  esfera: (h) => sqrt(max(0, 1 - pow(2 * h - 1, 2))),
  domo: (h) => pow(max(0, 1 - pow(h, 2.4)), 0.5) * suave(-0.02, 0.1, h + 0.04),
  huevo: (h) => pow(sin(PI * pow(limita(h), 0.72)), 0.7),
  parasol: (h) => pow(limita(h), 0.55) * sqrt(max(0, 1 - pow(h, 5))),
  abanico: (h) => (0.25 + 0.75 * pow(h, 0.8)) * sqrt(max(0, 1 - pow(h, 7))),
  columna: (h) => pow(sin(PI * limita(h * 0.94 + 0.05)), 0.35),
}
function copa(sp, r) {
  const c = sp.copa,
    H = sp.alto,
    R = c.radio,
    y0 = c.base * H,
    alto = H - y0,
    paso = H / (c.finura || 40),
    perfil = PERFIL[c.perfil || 'esfera'],
    radio = (y) => R * perfil(limita((y - y0) / alto)),
    luz = []
  // Los árboles frondosos se ven como un cúmulo de copas pequeñas.
  const lob = []
  for (let i = 0, t = 0; i < (c.lobulos ?? 9) && t < 400; t++) {
    const h = mezcla(0.12, 0.9, pow(r(), 0.8)),
      a = i * DORADO + r() * 0.8,
      q = mezcla(0.42, 0.72, r()) * (h > 0.8 ? 0.4 : 1),
      y = y0 + h * alto,
      p = [cos(a) * radio(y) * q, y, sin(a) * radio(y) * q],
      k = R * mezcla(0.36, 0.54, r()) * (c.lobulo ?? 1)
    if (lob.some((l) => largo(resta(l.p, p)) < (l.k + k) * 0.46)) continue
    lob.push({ p, k })
    i++
  }
  // Un arbusto sin podar no es una bola: unas ramas se adelantan y entre ellas quedan huecos.
  const fase = sp.semilla || 1,
    brazos = (a, h) => 0.55 * sin(3 * a + fase + h * 4) + 0.45 * sin(5 * a + fase * 1.7 - h * 7) - 0.25
  const total = c.puntos || 900
  for (let i = 0, t = 0; i < total && t < total * 40; t++) {
    let p
    if (lob.length) {
      const l = lob[floor(r() * lob.length)],
        y = r() * 2 - 1,
        a = r() * TAU,
        s = sqrt(1 - y * y),
        q = l.k * pow(mezcla(c.hueco ?? 0.28, 1, r()), 1 / 3)
      p = [l.p[0] + cos(a) * s * q, l.p[1] + y * q * (c.chato ?? 0.72), l.p[2] + sin(a) * s * q]
      if (p[1] < y0 * 0.96 || p[1] > H || hypot(p[0], p[2]) > radio(p[1]) * (1.06 + (c.rota ? c.rota * brazos(Math.atan2(p[2], p[0]), (p[1] - y0) / alto) : 0))) continue
    } else {
      const y = y0 + r() * alto,
        a = r() * TAU,
        q = radio(y) * sqrt(mezcla(c.hueco ?? 0.15, 1, r()))
      if (r() > pow(radio(y) / R, 2) + 0.05) continue
      p = [cos(a) * q, y, sin(a) * q]
    }
    luz.push(p)
    i++
  }
  // Tronco, recto o con horquetas.
  const N = [],
    padre = [],
    nodo = (p, k) => (N.push(p), padre.push(k), N.length - 1)
  const dx = (r() - 0.5) * (sp.tronco.curva ?? 0.08) * H,
    dz = (r() - 0.5) * (sp.tronco.curva ?? 0.08) * H,
    f = r() * TAU,
    corte = c.horqueta ? y0 * c.horqueta.desde : y0
  let ult = nodo([0, 0, 0], -1)
  const eje = (y) => {
    const t = y / H
    return [dx * t * (1 + 0.6 * sin(t * 5 + f)), y, dz * t * (1 + 0.6 * cos(t * 4 + f))]
  }
  const m = max(3, round(corte / paso))
  for (let i = 1; i <= m; i++) ult = nodo(eje((corte * i) / m), ult)
  const puntas = []
  if (c.horqueta) {
    const { n, abre } = c.horqueta,
      g0 = r() * TAU
    for (let i = 0; i < n; i++) {
      const a = g0 + (i * TAU) / n + (r() - 0.5) * 0.6,
        inc = abre * RAD * mezcla(0.7, 1.15, r()),
        l = (y0 - corte) * mezcla(0.95, 1.35, r()) + paso * 2,
        k = max(3, round(l / paso))
      // Con `pie`, cada vara sale del suelo un poco aparte: así se ve un arbusto y no un arbolito.
      let u = c.horqueta.pie ? nodo(suma(N[ult], [cos(a), 0, sin(a)], c.horqueta.pie * mezcla(0.6, 1.2, r())), ult) : ult
      for (let j = 1; j <= k; j++) {
        const t = j / k,
          w = inc * (1 - 0.45 * t)
        u = nodo(suma(N[u], [cos(a) * sin(w), cos(w), sin(a) * sin(w)], l / k), u)
      }
      puntas.push(u)
    }
  } else puntas.push(ult)
  // Colonización del espacio: cada punto de luz atrae a la rama más próxima hasta que ésta llega.
  const M = luz.length,
    cerca = new Int32Array(M).fill(-1),
    d2 = new Float64Array(M).fill(1e18),
    vivo = new Uint8Array(M).fill(1),
    di = pow((c.alcance ?? 9) * paso, 2),
    dk = pow((c.llega ?? 1.9) * paso, 2)
  let desde = 0
  const mira = () => {
    // Los nodos nuevos, en una lista plana: esta vuelta se repite millones de veces.
    const a = max(desde, ceil(m * 0.6)),
      T = new Float64Array(max(0, N.length - a) * 3)
    for (let k = a, j = 0; k < N.length; k++) for (let h = 0; h < 3; h++) T[j++] = N[k][h]
    for (let i = 0; i < M; i++) {
      if (!vivo[i]) continue
      const [x, y, z] = luz[i]
      let q = d2[i],
        c = cerca[i]
      for (let j = 0, k = a; j < T.length; j += 3, k++) {
        const p = T[j] - x,
          s = T[j + 1] - y,
          t = T[j + 2] - z,
          d = p * p + s * s + t * t
        if (d < q) {
          q = d
          c = k
        }
      }
      d2[i] = q
      cerca[i] = c
      if (q < dk) vivo[i] = 0
    }
    desde = N.length
  }
  mira()
  const hijos = new Map()
  for (let vuelta = 0; vuelta < 220 && N.length < (c.tope || 4200); vuelta++) {
    const A = new Map(),
      lejos = vuelta < 30 ? 1e18 : di
    for (let i = 0; i < M; i++) {
      if (!vivo[i] || d2[i] > lejos) continue
      const k = cerca[i],
        v = unidad(resta(luz[i], N[k])),
        a = A.get(k)
      a ? ((a[0] += v[0]), (a[1] += v[1]), (a[2] += v[2])) : A.set(k, v)
    }
    if (!A.size) break
    let crecio = 0
    for (const [k, a] of A) {
      const p = padre[k] < 0 ? [0, 1, 0] : unidad(resta(N[k], N[padre[k]]))
      let d = unidad(a)
      d = unidad([d[0] + p[0] * (c.inercia ?? 0.35) + (r() - 0.5) * 0.3, d[1] + p[1] * (c.inercia ?? 0.35) + (c.sube ?? 0.12) + (r() - 0.5) * 0.3, d[2] + p[2] * (c.inercia ?? 0.35) + (r() - 0.5) * 0.3])
      const q = suma(N[k], d, paso),
        h = hijos.get(k) || []
      if (h.some((o) => largo(resta(N[o], q)) < paso * 0.45)) continue
      h.push(nodo(q, k))
      hijos.set(k, h)
      crecio++
    }
    if (!crecio) break
    mira()
  }
  return tallos(N, padre, sp, r)
}
// Grosor por la regla de Leonardo: la sección de una rama es la suma de las que sostiene.
function tallos(N, padre, sp, r) {
  const n = N.length,
    H = N.map(() => [])
  for (let i = 1; i < n; i++) H[padre[i]].push(i)
  for (let v = 0; v < 2; v++)
    for (let i = n - 1; i > 0; i--) {
      if (!H[i].length || padre[i] < 0) continue
      const q = N[padre[i]],
        h = N[H[i][0]]
      for (const j of [0, 1, 2]) N[i][j] = mezcla(N[i][j], (q[j] + h[j]) / 2, 0.4)
    }
  // g cuenta cuántas puntas sostiene cada nudo; el tronco mide exactamente lo que pide la especie.
  const g = new Float64Array(n)
  for (let i = n - 1; i >= 0; i--) g[i] = H[i].length ? H[i].reduce((s, h) => s + g[h], 0) : 1
  const R0 = sp.tronco.radio,
    r0 = sp.tronco.punta ?? 0.012,
    e = sp.copa.reparto ?? 2.15,
    rad = (i) => R0 * pow(g[i] / g[0], 1 / e),
    lista = [],
    pila = [[0, -1, 0, 0]]
  while (pila.length) {
    const [i, de, s0, nivel] = pila.pop(),
      t = { p: [], s: [], nivel }
    let s = s0,
      a = i
    if (de >= 0) {
      t.p.push([...N[de], min(rad(i) * 1.25, rad(de))])
      t.s.push(s)
      s += largo(resta(N[i], N[de]))
    }
    for (;;) {
      t.p.push([...N[a], rad(a)])
      t.s.push(s)
      if (!H[a].length) break
      const h = [...H[a]].sort((x, y) => g[y] - g[x])
      for (const o of h.slice(1)) pila.push([o, a, s, nivel + 1])
      s += largo(resta(N[h[0]], N[a]))
      a = h[0]
    }
    // El grosor baja poco a poco: así las horquetas nacen del tronco sin escalón.
    const fin = t.s[t.s.length - 1] - s0 || 1
    for (let j = 0; j < t.p.length; j++) {
      const u = (t.s[j] - s0) / fin
      t.p[j][3] = mezcla(t.p[j][3], min(r0, t.p[j][3]), pow(u, nivel ? 1.6 : 3))
      if (j) t.p[j][3] = max(t.p[j][3], t.p[j - 1][3] - (nivel ? 0.1 : 0.16) * (t.s[j] - t.s[j - 1]))
    }
    // Troncos que guardan agua, como el del baobab, son más anchos a media altura.
    if (!nivel && sp.tronco.panza) {
      // La panza se cierra donde el tronco se abre en ramas; si no, queda un escalón.
      const cima = min(t.p[t.p.length - 1][1], sp.copa.base * sp.alto)
      for (const p of t.p) p[3] *= 1 + sp.tronco.panza * sin(PI * limita(p[1] / cima))
    }
    lista.push(t)
  }
  return { tallos: lista, brotes: brotesDe(lista, sp, r) }
}
// Dónde nacen las ramitas con hojas: en la madera más joven.
function brotesDe(lista, sp, r) {
  const b = [],
    limite = sp.follaje?.madera ?? 0.05,
    cada = sp.follaje?.cada ?? 0.5
  for (const { p, s } of lista) {
    let resto = r() * cada
    for (let i = 1; i < p.length; i++) {
      const fin = i === p.length - 1
      if (p[i][3] > limite && !fin) continue
      const d = unidad(resta(p[i], p[i - 1])),
        l = largo(resta(p[i], p[i - 1]))
      resto -= l
      while (resto < 0) {
        const t = limita(1 + resto / l)
        b.push({ p: [0, 1, 2].map((k) => mezcla(p[i - 1][k], p[i][k], t)), d, s: mezcla(s[i - 1], s[i], t), fin: false })
        resto += cada * (0.7 + 0.6 * r())
      }
      if (fin) b.push({ p: p[i].slice(0, 3), d, s: s[i], fin: true })
    }
  }
  return b
}

// ---------- Un solo eje: coníferas y árboles de tronco recto ----------
function eje(sp, r) {
  const e = sp.eje,
    H = sp.alto,
    R = sp.tronco.radio,
    lista = [],
    brotes = [],
    n = 26,
    cx = (r() - 0.5) * (sp.tronco.curva ?? 0.03) * H,
    cz = (r() - 0.5) * (sp.tronco.curva ?? 0.03) * H,
    f = r() * TAU,
    en = (t) => [cx * t * t + 0.004 * H * sin(t * 9 + f), t * H, cz * t * t + 0.004 * H * cos(t * 8 + f)],
    grosor = (t) => max(R * pow(1 - t, sp.tronco.conicidad ?? 0.85), 0.012)
  const T = { p: [], s: [], nivel: 0 }
  for (let i = 0; i <= n; i++) {
    const t = pow(i / n, 0.92)
    T.p.push([...en(t), grosor(t)])
    T.s.push(t * H)
  }
  lista.push(T)
  const total = e.ramas,
    k = e.verticilo || 0,
    base = e.base ?? 0.12
  for (let i = 0; i < total; i++) {
    const q = k ? floor(i / k) / ceil(total / k) : i / total,
      t = mezcla(base, 0.985, pow(q, e.junta ?? 0.9)) + (r() - 0.5) * (k ? 0.006 : 0.012),
      az = k ? ((i % k) / k) * TAU + floor(i / k) * 1.1 + (r() - 0.5) * 0.35 : i * DORADO + (r() - 0.5) * 0.4,
      h = (t - base) / (1 - base),
      L = H * e.largo(h) * mezcla(0.82, 1.12, r())
    if (L < 0.08 || (e.falta && r() < e.falta * (1 - h))) continue
    const inc = mezcla(e.angulo[0], e.angulo[1], h) * RAD + (r() - 0.5) * 0.14,
      o = en(t),
      lat = [cos(az), 0, sin(az)],
      pts = [],
      ss = [],
      m = 7,
      rb = min(grosor(t) * 0.62, L * (e.robusta ?? 0.014) + 0.008)
    let p = o,
      s = t * H
    for (let j = 0; j <= m; j++) {
      const u = j / m,
        w = inc + (e.cae ?? 0.25) * sin(u * PI * 0.62) - (e.alza ?? 0.35) * u * u
      if (j) {
        const d = [lat[0] * sin(w), cos(w), lat[2] * sin(w)]
        p = suma(p, d, L / m)
        s += L / m
      }
      pts.push([...p, max(rb * (1 - u * 0.86), 0.005)])
      ss.push(s)
    }
    lista.push({ p: pts, s: ss, nivel: 1 })
    const sitio = (u) => {
      const x = limita(u) * m,
        j = min(m - 1, floor(x)),
        a = pts[j],
        b = pts[j + 1]
      return [[0, 1, 2].map((c) => mezcla(a[c], b[c], x - j)), unidad(resta(b, a)), mezcla(ss[j], ss[j + 1], x - j)]
    }
    // Ramillas en abanico plano a los lados de cada rama.
    const nr = max(2, round((e.ramillas ?? 10) * pow(L / (H * 0.2), 0.7))),
      ancho = e.ancho ?? 0.42
    for (let j = 0; j < nr; j++) {
      const u = mezcla(e.desnuda ?? 0.2, 0.97, (j + 0.5) / nr),
        [q0, d, s1] = sitio(u),
        lado = j % 2 ? 1 : -1,
        l = L * ancho * pow(1 - u * 0.8, 0.8) * mezcla(0.75, 1.15, r()),
        plano = unidad(cruz([0, 1, 0], d)),
        g = (e.abre ?? 55) * RAD,
        v = unidad(suma(suma(d.map((c) => c * cos(g)), plano, lado * sin(g)), [0, 1, 0], (r() - 0.5) * (e.fofo ?? 0.25) - (e.pende ?? 0.05)))
      if (l > 0.5 && !e.sinRamillas) {
        const z = [0, 0.5, 1].map((c) => [...suma(suma(q0, v, l * c), [0, 1, 0], -(e.pende ?? 0.05) * l * c * c), mezcla(min(0.018, rb * 0.5), 0.004, c)])
        lista.push({ p: z, s: [s1, s1 + l * 0.5, s1 + l], nivel: 2 })
      }
      const cu = max(1, round(l / (sp.follaje.cada ?? 0.6)))
      for (let c = 0; c < cu; c++) brotes.push({ p: suma(suma(q0, v, (l * c) / cu), [0, 1, 0], -(e.pende ?? 0.05) * l * pow(c / cu, 2)), d: v, s: s1 + (l * c) / cu, fin: c === cu - 1, plano: e.plano })
    }
    const [q1, d1, s2] = sitio(0.94)
    brotes.push({ p: q1, d: d1, s: s2, fin: true, plano: e.plano })
  }
  brotes.push({ p: en(0.97), d: [0, 1, 0], s: H * 0.97, fin: true }, { p: en(0.9), d: [0.1, 1, 0.1], s: H * 0.9, fin: true })
  return { tallos: lista, brotes }
}

// ---------- Rosetas: palmas, cícadas, helechos arborescentes, plátanos, magueyes ----------
function roseta(sp, r) {
  const q = sp.roseta,
    H = sp.tronco?.alto ?? 0,
    lista = [],
    frondas = [],
    dx = (r() - 0.5) * 2 * (sp.tronco?.curva ?? 0.1) * H,
    dz = (r() - 0.5) * 2 * (sp.tronco?.curva ?? 0.1) * H,
    en = (t) => [dx * pow(t, 1.7), t * H, dz * pow(t, 1.7)],
    cabezas = [[en(1), unidad([dx * 0.8, H || 1, dz * 0.8]), 1, H]]
  if (H > 0.05) {
    const p = [],
      s = []
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      p.push([...en(t), sp.tronco.radio * mezcla(1, sp.tronco.punta ?? 0.72, t) * (1 + (sp.tronco.panza ?? 0) * sin(t * PI))])
      s.push(t * H)
    }
    lista.push({ p, s, nivel: 0 })
  }
  // Ramas que terminan en su propia roseta (drago, pandano, algunas cícadas).
  if (q.brazos) {
    cabezas.length = 0
    const abre = (o, d, l, g, s, k) => {
      const m = k ? q.brazos.n : 0
      const f = suma(o, d, l)
      lista.push({ p: [0, 0.35, 0.7, 1].map((t) => [...suma(suma(o, d, l * t), [0, 1, 0], 0.12 * l * t * t), g * mezcla(1, 0.8, t)]), s: [0, 0.35, 0.7, 1].map((t) => s + l * t), nivel: q.brazos.veces - k + 1 })
      const u = suma(f, [0, 1, 0], 0.12 * l)
      if (!m) return cabezas.push([u, unidad(suma(d, [0, 1, 0], 0.5)), q.brazos.talla ?? 1, s + l])
      const g0 = r() * TAU
      for (let i = 0; i < m; i++) {
        const a = g0 + (i * TAU) / m + (r() - 0.5) * 0.5,
          w = (q.brazos.abre ?? 38) * RAD * mezcla(0.75, 1.2, r()),
          N = normalA(d),
          B = cruz(d, N)
        abre(u, unidad(suma(suma(d.map((c) => c * cos(w)), N, sin(w) * cos(a)), B, sin(w) * sin(a))), l * (q.brazos.acorta ?? 0.72), g * 0.78, s + l, k - 1)
      }
    }
    abre(en(1), [0, 1, 0], q.brazos.largo, sp.tronco.radio * (sp.tronco.punta ?? 0.72), H, q.brazos.veces)
  }
  // La corona se mete un poco en el tronco: si no, de lejos parece flotar sobre un poste.
  const mete = q.brazos ? 0 : 0.8 * (sp.tronco?.radio ?? 0)
  for (const [o, dir, talla, s] of cabezas) {
    const n = q.hojas,
      N = normalA(dir),
      B = cruz(dir, N)
    for (let i = 0; i < n; i++) {
      const t = i / max(1, n - 1),
        a = i * (q.giro ? q.giro * RAD : DORADO) + (r() - 0.5) * 0.2,
        inc = mezcla(q.angulo[0], q.angulo[1], pow(t, q.reparto ?? 0.9)) * RAD + (r() - 0.5) * 0.12,
        fuera = suma(N.map((c) => c * cos(a)), B, sin(a)),
        L = q.largo * talla * (q.crece ? q.crece(t) : mezcla(0.8, 1, sin(PI * min(1, t + 0.25)))) * mezcla(0.9, 1.08, r()),
        // Las hojas viejas nacen más abajo que las jóvenes.
        b = suma(suma(o, dir, -(q.corona ?? 0.12) * t * (sp.tronco?.radio ?? 0.1) * 6 - mete), fuera, (sp.tronco?.radio ?? 0.03) * 0.6)
      frondas.push({ b, fuera: unidad(fuera), dir, inc, L, W: L * q.ancho, arco: (q.arco ?? 1) * mezcla(0.8, 1.2, r()), t, s, seca: q.secas && t > 1 - q.secas })
    }
  }
  return { tallos: lista, brotes: [], frondas }
}

// ---------- Varas: muchos tallos que salen del suelo (ocotillo, bambú, rosal) ----------
function varas(sp, r) {
  const q = sp.varas,
    R = sp.tronco.radio,
    lista = []
  for (let i = 0; i < q.n; i++) {
    const k = sqrt((i + 0.5) / q.n),
      az = i * DORADO + (r() - 0.5) * 0.5,
      inc = (q.abre ?? 20) * RAD * mezcla(0.35, 1.1, k) + (r() - 0.5) * 0.08,
      L = sp.alto * mezcla(q.corta ?? 0.75, 1, r()),
      m = q.tramos ?? 9,
      pts = [],
      ss = []
    let p = [cos(az) * (q.radio ?? 0.1) * k, 0, sin(az) * (q.radio ?? 0.1) * k],
      giro = az
    for (let j = 0; j <= m; j++) {
      const t = j / m
      if (j) {
        const w = inc + (q.arco ?? 0) * t * t
        giro += (r() - 0.5) * (q.tuerce ?? 0.25)
        p = suma(p, [cos(giro) * sin(w), cos(w), sin(giro) * sin(w)], L / m)
      }
      pts.push([...p, R * mezcla(1, q.punta ?? 0.4, t) * mezcla(0.85, 1.1, (i * 0.37) % 1)])
      ss.push(L * t)
    }
    lista.push({ p: pts, s: ss, nivel: 0 })
    for (let j = 0; j < (q.ramas ?? 0); j++) {
      const t = mezcla(q.desde ?? 0.3, 0.97, (j + r() * 0.7) / q.ramas),
        x = min(m - 0.001, t * m),
        a = pts[floor(x)],
        b = pts[floor(x) + 1],
        o = [0, 1, 2].map((c) => mezcla(a[c], b[c], x % 1)),
        g = j * DORADO + az,
        w = (q.lado ?? 50) * RAD,
        l = sp.alto * (q.largo ?? 0.16) * mezcla(1, 0.45, (t - (q.desde ?? 0.3)) / 0.7) * mezcla(0.8, 1.2, r()),
        en = (c) => [...suma(suma(o, [cos(g) * sin(w), cos(w), sin(g) * sin(w)], l * c), [0, 1, 0], -(q.pende ?? 0) * l * c * c), mezcla(a[3] * 0.4, 0.003, c)]
      lista.push({ p: [0, 0.33, 0.66, 1].map(en), s: [0, 0.33, 0.66, 1].map((c) => L * t + l * c), nivel: 1 })
    }
  }
  return { tallos: lista, brotes: brotesDe(lista, sp, r) }
}

// ---------- Matas: pastos, colas de caballo, flores de campo, cultivos ----------
function mata(sp, r) {
  const q = sp.mata,
    pies = []
  for (let i = 0; i < q.n; i++) {
    const a = i * DORADO + r() * 0.7,
      d = (q.radio ?? 0.3) * sqrt((i + 0.3 * r()) / q.n),
      inc = (q.abre ?? 12) * RAD * (d / (q.radio || 1)) + (r() - 0.5) * 0.12,
      h = q.alto * mezcla(0.72, 1.1, r()),
      cual = floor(r() * (q.dibujos ?? 2))
    pies.push({ p: [cos(a) * d, 0, sin(a) * d], d: unidad([cos(a) * sin(inc), cos(inc), sin(a) * sin(inc)]), giro: r() * PI, h, w: h * q.ancho, cual, az: r() })
  }
  return { tallos: [], brotes: [], pies }
}

// ---------- Tronco caído: un leño acostado con muñones de ramas ----------
function leno(sp, r) {
  const { largo: L, radio: R, ramas = 4 } = sp.leno,
    p = [],
    s = [],
    f = r() * TAU,
    lista = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      punta = min(1, min(t, 1 - t) * 16 + 0.12)
    p.push([(t - 0.5) * L, R * 0.62 + sin(t * 4 + f) * R * 0.12, sin(t * 3 + f) * L * 0.02, R * mezcla(1, 0.66, t) * punta])
    s.push(t * L)
  }
  lista.push({ p, s, nivel: 1 })
  for (let i = 0; i < ramas; i++) {
    const t = mezcla(0.3, 0.9, r()),
      a = mezcla(0.2, PI - 0.2, r()),
      l = R * mezcla(0.8, 3, r()),
      q = p[round(t * 12)],
      d = unidad([0.7, sin(a), cos(a)])
    lista.push({ p: [0, 0.5, 1].map((k) => [...suma(q.slice(0, 3), d, l * k), R * 0.24 * mezcla(1, 0.5, k)]), s: [0, l / 2, l], nivel: 2 })
  }
  return { tallos: lista, brotes: [] }
}
// ---------- Flores: cartas que miran de frente, repartidas en las puntas ----------
function florea(E, sp, r) {
  const q = sp.flores,
    sale = []
  const pon = (p, n, s, k = 1, az = r()) => sale.push({ p, n: unidad(n), t: q.talla * k * mezcla(0.8, 1.15, r()), s, az })
  if (q.flota) {
    // Plantas flotantes: platos sobre el agua.
    for (let i = 0; i < q.n; i++) {
      const a = i * DORADO,
        d = q.flota * sqrt((i + 0.4 * r()) / q.n)
      pon([cos(a) * d, (q.sube ?? 0.03) + 0.012 * r(), sin(a) * d], [(r() - 0.5) * 0.12, 1, (r() - 0.5) * 0.12], 0)
    }
  } else if (E.pies) {
    for (const f of E.pies) if (r() < (q.n ?? 1)) pon(suma(f.p, f.d, f.h * (q.alto ?? 0.97)), suma(suma(f.d, [cos(f.giro), 0, sin(f.giro)], q.lado ?? 0.3), [0, 1, 0], q.arriba ?? 0.2), 0, 1, f.az)
  } else if (E.frondas) {
    const f0 = E.frondas[0]
    for (let i = 0; i < q.n; i++) {
      const a = i * DORADO,
        d = [cos(a), 0, sin(a)]
      pon(suma(suma(f0.b, f0.dir, q.sube ?? 0.1), d, i ? (q.radio ?? 0.12) : 0), suma([0, 1, 0], d, i ? 0.7 : 0), 0)
    }
  } else {
    const B = E.brotes.filter((b) => b.fin),
      c = [0, 1, 2].map((k) => B.reduce((s, b) => s + b.p[k], 0) / max(1, B.length))
    for (let i = 0; i < q.n && B.length; i++) {
      const b = B[floor(r() * B.length)],
        rad = unidad(resta(b.p, c))
      pon(suma(b.p, unidad(suma(b.d, rad, 0.6)), (sp.follaje?.carta ?? 1) * (q.lejos ?? 0.62)), suma(suma(rad, [0, 1, 0], q.arriba ?? 0.75), b.d, 0.4), b.s)
    }
  }
  E.flores = sale
}
export const esqueleto = (sp, n = 1) => {
  const r = semilla(n * 7919 + (sp.semilla || 1)),
    E = sp.mata ? mata(sp, r) : sp.copa ? copa(sp, r) : sp.eje ? eje(sp, r) : sp.roseta ? roseta(sp, r) : sp.varas ? varas(sp, r) : sp.leno ? leno(sp, r) : { tallos: [], brotes: [] }
  if (sp.flores) florea(E, sp, r)
  return E
}

// ---------- Mallas ----------
const NIVEL = [
  { lados: 1, minimo: 0, cartas: 1, crece: 1, cruce: 2 },
  { lados: 0.62, minimo: 0.022, cartas: 0.42, crece: 1.5, cruce: 1 },
  { lados: 0.4, minimo: 0.05, cartas: 0.13, crece: 2.5, cruce: 1 },
]
export function madera(E, sp, lod = 0) {
  const q = NIVEL[lod],
    pos = [],
    nor = [],
    uv = [],
    vida = [],
    ejes = [],
    idx = [],
    fin = max(...E.tallos.map((t) => t.s[t.s.length - 1]), 0.01),
    baja = sp.tronco?.raiz ?? { sube: 1.1, fuera: 0.55, lobulos: 5 }
  for (const [num, { p, s, nivel }] of E.tallos.entries()) {
    if (p[0][3] < q.minimo && nivel) continue
    // Los tramos casi rectos se dibujan con menos anillos.
    const v = [0]
    for (let i = 1; i < p.length - 1; i++) {
      const a = p[v[v.length - 1]],
        d1 = unidad(resta(p[i], a)),
        d2 = unidad(resta(p[i + 1], p[i])),
        lejos = largo(resta(p[i], a))
      if (punto(d1, d2) < 1 - 0.006 * (1 + lod * 3) || abs(p[i][3] - a[3]) > a[3] * (0.16 + lod * 0.12) || lejos > (nivel ? 14 + lod * 12 : 5) * p[i][3] * 2 || (!nivel && p[i][1] < p[0][3] * 6)) v.push(i)
    }
    v.push(p.length - 1)
    const R = p[0][3],
      lados = max(3, round((nivel ? limita(4 + R * 34, 4, 10) : limita(12 + R * 10 + (baja.lobulos || 0) * 1.6, 10, R > 1.4 ? 46 : 30)) * q.lados)),
      base = pos.length / 3,
      vueltas = max(1, round((TAU * R) / (sp.corteza?.talla ?? 0.9)))
    // El primer anillo queda bajo tierra: la corteza empieza ahí para no estirarse.
    const bajo = nivel ? 0 : 0.25 + R * 0.3
    let N = normalA(unidad(resta(p[v[1]], p[0]))),
      largoV = 0
    for (let k = 0; k < v.length; k++) {
      const i = v[k],
        c = p[i],
        d = unidad(resta(p[v[min(v.length - 1, k + 1)]], p[v[max(0, k - 1)]]))
      N = unidad(resta(N, d.map((x) => x * punto(N, d))))
      const B = cruz(d, N)
      if (k) largoV += hypot(largo(resta(c, p[v[k - 1]])), c[3] - p[v[k - 1]][3])
      for (let j = 0; j <= lados; j++) {
        const a = (j / lados) * TAU
        let g = c[3],
          px = 0
        if (!nivel && lod < 3) {
          // Base ensanchada, con costillas o contrafuertes según la especie.
          const y = c[1] / (R * baja.sube * 2.2),
            l = pow(0.5 + 0.5 * cos(a * (baja.lobulos || 5) + 1.7 * sin(a * 2 + num)), baja.filo ?? 1.3)
          px = exp(-y) * baja.fuera * (0.35 + 0.95 * l)
          g *= 1 + px + (sp.tronco.acanala || 0) * (l - 0.5) * exp(-y * 0.12)
        }
        const o = suma(N.map((x) => x * cos(a)), B, sin(a))
        pos.push(c[0] + o[0] * g, c[1] + o[1] * g - (k ? 0 : bajo), c[2] + o[2] * g)
        const m = unidad([o[0], o[1] + px * 0.35, o[2]])
        nor.push(round(m[0] * 127), round(m[1] * 127), round(m[2] * 127), 0)
        uv.push((j / lados) * vueltas, (largoV - (k ? 0 : bajo)) / (sp.corteza?.talla ?? 0.9))
        vida.push(round((255 * s[i]) / fin), round(255 * limita(c[3] / (sp.tronco?.radio || 0.1))), round(255 * ((num * 0.37) % 1)), nivel ? round(255 * suave(0, 0.35, k / (v.length - 1)) * 0.5 + 127) : 255)
        ejes.push(c[0], c[1], c[2])
      }
    }
    for (let k = 0; k < v.length - 1; k++)
      for (let j = 0; j < lados; j++) {
        const a = base + k * (lados + 1) + j,
          b = a + lados + 1
        idx.push(a, a + 1, b, a + 1, b + 1, b)
      }
  }
  if (!pos.length) return null
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos), 3))
  g.setAttribute('normal', new BufferAttribute(Int8Array.from(nor), 4, true))
  g.setAttribute('uv', new BufferAttribute(Float32Array.from(uv), 2))
  g.setAttribute('vida', new BufferAttribute(Uint8Array.from(vida), 4, true))
  if (!lod) g.setAttribute('eje', new BufferAttribute(Float32Array.from(ejes), 3))
  g.setIndex(new BufferAttribute(pos.length / 3 > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx), 1))
  return g
}

// El follaje son cartas: ramitas horneadas que se doblan un poco. Cada vértice guarda de dónde nace
// la carta y cuánto se aparta, para poder encogerla en otoño o desplegarla al crecer.
export function follaje(E, sp, lod = 0, n = 1, cualFlor = 0, ramo = 0) {
  const q = NIVEL[lod],
    r = semilla(n * 31 + 5 + lod),
    F = sp.follaje || {},
    fin = max(...E.tallos.map((t) => t.s[t.s.length - 1]), 0.01),
    base = [],
    fuera = [],
    nor = [],
    uv = [],
    vida = [],
    idx = []
  let B = E.brotes
  const lista = []
  // Centro y tamaño de la copa: dan volumen a la luz.
  const P = B.length ? B.map((b) => b.p) : (E.frondas || E.pies || E.flores || []).map((f) => (f.L ? suma(f.b, f.fuera, f.L * 0.5) : f.p)),
    c = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / max(1, P.length)),
    ext = [0, 1, 2].map((k) => max(0.1, sqrt(P.reduce((s, p) => s + (p[k] - c[k]) ** 2, 0) / max(1, P.length)) * 1.9))
  c[1] -= ext[1] * 0.35
  const TAM = max(0.05, B.length ? (F.carta ?? 1) * q.crece * 1.6 : 0, ...(E.frondas || []).map((f) => max(f.L, f.W * 1.6) * 1.15), ...(E.pies || []).map((f) => max(f.h, f.w * 2) * 1.2), ...(E.flores || []).map((f) => f.t * 1.3))
  const vertice = (b, o, nn, u, v, luz, az, s, cual) => {
    base.push(...b)
    fuera.push(round((o[0] / TAM) * 32767), round((o[1] / TAM) * 32767), round((o[2] / TAM) * 32767), 0)
    nor.push(round(nn[0] * 127), round(nn[1] * 127), round(nn[2] * 127), 0)
    uv.push(round(u * 255), round(v * 255), round(luz * 255), round(az * 255))
    vida.push(round(255 * limita(s / fin)), cual, round(r() * 255), 0)
    return base.length / 3 - 1
  }
  // De lejos bastan menos cartas, pero siempre quedan dos: una planta chica no se borra al alejarse.
  // Se cuentan por orden y no por azar: en una mata de cinco ramas, 0.62 son cuatro y no a veces dos.
  const corte = (l, c) => l.map((f) => f.az).sort((a, b) => a - b)[max(Math.min(2, l.length), Math.ceil(c * l.length)) - 1] ?? 0
  if (E.pies && lod >= (sp.mata.desde || 0)) {
    // Las matas de pocas ramas conservan todas a media distancia, y cruzadas: así no se ven ralas a unos pasos.
    const pocas = E.pies.length < 6, tope = lod && corte(E.pies, pocas ? [1, 1, 0.62][lod] : [1, 0.62, 0.36][lod])
    for (const f of E.pies) {
      // Las que quedan son un poco más anchas.
      if (lod && f.az > tope) continue
      const giros = lod ? (E.pies.length < 4 || (pocas && lod < 2) ? 2 : 1) : (sp.mata.cruce ?? 1),
        filas = lod > 1 ? 1 : 2
      for (let g = 0; g < giros; g++) {
        const a = f.giro + (g * PI) / giros,
          w = (f.w / 2) * (pocas ? [1, 1.1, 1.35] : [1, 1.25, 1.6])[lod]
        let lado = [cos(a), 0, sin(a)]
        lado = unidad(resta(lado, f.d.map((x) => x * punto(lado, f.d))))
        const cara = cruz(lado, f.d)
        let antes
        for (let j = 0; j <= filas; j++) {
          const v = j / filas,
            o = suma(f.d.map((x) => x * v * f.h), cara, (sp.mata.dobla ?? 0.12) * f.h * v * v),
            par = [-1, 1].map((k) => vertice(f.p, suma(o, lado, k * w), unidad(suma(suma([0, 1, 0], cara, 0.35), lado, k * 0.3)), 0.5 + k * 0.5, v, mezcla(sp.mata.sombra ?? 0.5, 1, v), f.az, 0, f.cual))
          if (antes) idx.push(antes[0], antes[1], par[0], antes[1], par[1], par[0])
          antes = par
        }
      }
    }
  }
  if (E.frondas)
    // De lejos se dibujan menos hojas, pero salteadas: la corona no pierde un lado.
    for (const [i, f] of E.frondas.entries()) {
      if (lod && E.frondas.length > 9 && (lod > 1 ? i % 2 : i % 4 === 3)) continue
      const m = (sp.roseta.pasos || [9, 5, 3])[lod],
        gordo = E.frondas.length > 9 ? [1, 1.16, 1.42][lod] : 1,
        az = r(),
        lado = unidad(cruz(f.dir, f.fuera)),
        pl = sp.roseta.pliegue ?? 0.3,
        cual = f.seca ? 1 : 0
      let p = [0, 0, 0],
        fila = []
      for (let j = 0; j <= m; j++) {
        const t = j / m,
          a = f.inc + f.arco * pow(t, sp.roseta.dobla ?? 1.5) * (f.inc > 1.9 ? 0.25 : 1),
          d = suma(f.dir.map((x) => x * cos(a)), f.fuera, sin(a)),
          arriba = unidad(suma(f.dir.map((x) => x * sin(a)), f.fuera, -cos(a)))
        if (j) p = suma(p, d, f.L / m)
        const w = (f.W / 2) * gordo,
          cols = lod < 2 ? [-1, 0, 1] : [-1, 1],
          nueva = cols.map((k) => {
            const o = suma(suma(p, lado, k * w * (1 - pl * 0.35)), arriba, abs(k) * w * pl * (sp.roseta.pliega ?? 1) * (1 - 1.6 * t * (sp.roseta.vence ?? 0.4)))
            return vertice(f.b, o, unidad(suma(arriba, lado, -k * pl * 0.9)), 0.5 + k * 0.5, t, mezcla(0.55, 1, t) * (f.seca ? 0.6 : 1), az, f.s, cual)
          })
        if (j)
          for (let k = 0; k < cols.length - 1; k++) idx.push(fila[k], fila[k + 1], nueva[k], fila[k + 1], nueva[k + 1], nueva[k])
        fila = nueva
      }
    }
  if (B.length) {
    // Aligerar al azar y agrandar lo que queda conserva la masa de la copa.
    const tope = (F.max ?? 1700) * q.cartas,
      hay = B.length * (F.dobles ?? 1)
    // «justo»: si de lejos se quedan casi todas sus cartas, casi no crecen, y la copa no se infla al alejarse.
    const prob = min(1, tope / hay),
      talla = (F.carta ?? 1) * (F.justo ? min(q.crece, 1.12 * sqrt(min(1, (F.max ?? 1700) / hay) / prob)) : q.crece)
    for (const b of B)
      for (let i = 0; i < (F.dobles ?? 1); i++) {
        if (r() > prob * (b.fin ? 1.25 : 0.9)) continue
        lista.push([b, talla * mezcla(0.78, 1.16, r()) * (b.fin ? 1 : 0.88)])
      }
    for (const [b, t] of lista) {
      const rel = [0, 1, 2].map((k) => (b.p[k] - c[k]) / ext[k]),
        radial = unidad(rel.map((v, k) => v / ext[k])),
        hondo = largo(rel),
        d = unidad(suma(suma(b.d, radial, F.afuera ?? 0.35), [0, 1, 0], F.sube ?? 0.1).map((v) => v + (r() - 0.5) * (F.revuelto ?? 0.7))),
        luz = mezcla(F.sombra ?? 0.42, 1, suave(0.3, 1.25, hondo)) * mezcla(0.78, 1, suave(-1, 0.7, rel[1])),
        az = r()
      const giros = b.plano ? 1 : q.cruce
      for (let g = 0; g < giros; g++) {
        let lado = unidad(cruz(d, b.plano ? [0, 1, 0] : [r() - 0.5, r() - 0.5, r() - 0.5]))
        if (b.plano) lado = gira(lado, d, (r() - 0.5) * 0.7)
        if (g) lado = unidad(cruz(d, lado))
        const cara = cruz(lado, d),
          mira = punto(cara, suma(radial, [0, 1, 0], 0.4)) < 0 ? cara.map((x) => -x) : cara,
          w = (t * (F.proporcion ?? 1)) / 2,
          cae = (F.cuelga ?? 0.16) * t,
          filas = lod ? 1 : 2,
          nn = (k, v) => unidad(suma(suma(suma(radial, mira, F.plana ?? 0.55), lado, k * 0.35), d, (v - 0.5) * 0.35)),
          atras = -(F.mete ?? 0.12) * t
        let antes
        for (let j = 0; j <= filas; j++) {
          const v = j / filas,
            o = suma(suma(d.map((x) => x * (v * t + atras)), [0, 1, 0], -cae * v * v), mira, -0.1 * t * v * (1 - v)),
            par = [-1, 1].map((k) => vertice(b.p, suma(o, lado, k * w), nn(k, v), 0.5 + k * 0.5, v, luz, az, b.s, lod > 1 ? ramo : 0))
          if (antes) idx.push(antes[0], antes[1], par[0], antes[1], par[1], par[0])
          antes = par
        }
      }
    }
  }
  // La flor de una mata se va junto con su tallo. Las rosetas flotantes son toda la planta: se conservan más.
  const junta = E.pies || sp.flores?.flota,
    topeF = lod && E.flores ? corte(E.flores, (sp.flores.flota ? [1, 0.8, 0.5] : E.pies ? (E.pies.length < 6 ? [1, 1, 0.62] : [1, 0.62, 0.36]) : [1, 0.5, 0.22])[lod]) : 1
  for (const f of E.flores || []) {
    // De lejos quedan menos flores y más grandes: la mancha de color se conserva.
    if (lod < (sp.flores.desde || 0)) continue
    if (lod && f.az > topeF) continue
    const m = [4, 2, 1][lod],
      w = (f.t / 2) * (junta ? [1, 1.12, 1.35] : [1, 1.35, 1.9])[lod],
      A = normalA(f.n),
      C = cruz(f.n, A),
      g = f.az * TAU,
      e1 = suma(A.map((x) => x * cos(g)), C, sin(g)),
      e2 = cruz(f.n, e1),
      ini = base.length / 3
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= m; i++) {
        const u = (i / m) * 2 - 1,
          v = (j / m) * 2 - 1,
          q2 = u * u + v * v,
          k = vertice(f.p, suma(suma(suma([0, 0, 0], e1, u * w), e2, v * w), f.n, (sp.flores.copa ?? 0.25) * w * (q2 - 0.5)), unidad(suma(suma(f.n, e1, u * 0.35), e2, v * 0.35)), i / m, j / m, 1, f.az, f.s, cualFlor)
        vida[k * 4 + 3] = 255
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < m; i++) {
        const a = ini + j * (m + 1) + i
        idx.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1)
      }
  }
  if (!idx.length) return null
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(Float32Array.from(base), 3))
  g.setAttribute('fuera', new BufferAttribute(Int16Array.from(fuera), 4, true))
  g.setAttribute('normal', new BufferAttribute(Int8Array.from(nor), 4, true))
  g.setAttribute('uvH', new BufferAttribute(Uint8Array.from(uv), 4, true))
  g.setAttribute('vida', new BufferAttribute(Uint8Array.from(vida), 4, true))
  g.setIndex(new BufferAttribute(base.length / 3 > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx), 1))
  g.userData.tam = TAM
  return g
}
