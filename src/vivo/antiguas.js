import { CLASE, DORADO, PI, RAD, TAU, coloca, cos, limita, max, mezcla, min, pow, rampa, sin, suave } from './base.js'
import { SILUETA, foliolo, hoja, lamina, nervio, palmeada } from './hoja.js'
import { ESPECIES } from './especies.js'
import { carta } from './flores.js'
import { LEJOS } from './lejos.js'

// Plantas del Mesozoico, reconstruidas a partir de fósiles de hojas, troncos y conos.
const { araucaria, helecho, helechito, cola } = ESPECIES

// ---------- Hojas con forma propia ----------
// Dicroidium: la fronda se divide en dos brazos con pínulas en forma de rombo.
const horquilla = (M, h, r) => {
  const L = h.largo,
    pie = 0.3 * L
  nervio(M, pie, L * 0.016, h.nervio || '#7d8a4c')
  const fila = (o, ang, l, n, curva) => {
    const en = (t) => [o[0] + sin(ang + curva * t) * l * t, o[1] + cos(ang + curva * t) * l * t, 0.04 * L * sin(t * 2.4)]
    M.tubo([0, 0.5, 1].map((t) => [...en(t), L * mezcla(0.012, 0.004, t)]), 4, { col: h.nervio || '#7d8a4c', dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const t = (i + 0.6 + (s > 0 ? 0.3 : 0)) / (n + 0.5),
          a = ang + curva * t + s * 58 * RAD,
          k = L * 0.17 * pow(sin(PI * limita(0.18 + t * 0.78)), 0.6)
        M.con(coloca(en(t), [sin(a), cos(a), 0.08], 0, 1), () => lamina(M, { ...h, tipo: 'simple', largo: k, ancho: 0.62, beta: [0.55, 0.62], pasos: 3, cara: 2, varia: 0.12, cae: 0.2 }, r))
      }
  }
  const g = (h.abre ?? 24) * RAD
  fila([0, pie, 0], g, L * 0.72, 9, -0.18)
  fila([0, pie, 0], -g, L * 0.7, 9, 0.18)
  for (const s of [-1, 1]) M.con(coloca([0, pie * 0.72, 0], [s, 0.7, 0.1]), () => lamina(M, { ...h, tipo: 'simple', largo: L * 0.12, ancho: 0.6, beta: [0.6, 0.6], pasos: 3, cara: 2 }, r))
}
// Palma de abanico: segmentos plegados que nacen de una costilla corta.
const abanico = (M, h, r) => {
  const L = h.largo,
    pie = L * 0.4,
    n = 34
  nervio(M, pie, L * 0.016, '#a3a65a')
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1,
      a = t * 118 * RAD,
      l = L * 0.58 * (1 - 0.22 * t * t)
    M.con(coloca([0, pie + (1 - t * t) * L * 0.08, 0], [sin(a), cos(a), (i % 2 ? 0.1 : -0.02)], (i % 2 ? 0.5 : -0.5), 1), () => lamina(M, { ...h, tipo: 'simple', largo: l, ancho: 0.085, beta: [0.45, 0.7], clase: CLASE.paralela, pasos: 5, cara: 2, pliegue: 0.35, cae: 0.24 + 0.5 * r(), varia: 0.05 }, r))
  }
}
// Hoja ancha con pliegues a lo largo, como un abanico a medio abrir.
const plisada = (M, h, r) => {
  const n = 9,
    w = (t) => 0.22 * pow(sin(PI * pow(limita(t * 0.97 + 0.015), 0.78)), 0.8)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 - 1,
      b = ((i + 1) / n) * 2 - 1,
      c = rampa(h.col, 0.3 + 0.5 * r())
    for (const m of [0, 1]) {
      const p = mezcla(a, b, m / 2),
        q = mezcla(a, b, (m + 1) / 2)
      M.parche(1, 12, (u, v) => [mezcla(p, q, u) * w(v), v, (m ? 1 - u : u) * 0.03 * sin(PI * v)], { dat: [CLASE.paralela, 0.6, 0.45, r()], col: m ? rampa(h.col, 0.75) : c, uv: (u, v) => [v, u] })
    }
  }
}
// Fronda ancha y triangular, dividida varias veces.
const triangular = (n = 15, m = 9) => ({ tipo: 'fronda', largo: 1, pinnas: n, folio: { n: m }, abre: 70, silueta: (t) => pow(limita(1 - t), 0.8) * suave(-0.05, 0.12, t) })
// Clathropteris: pinnas dentadas que se abren como un paraguas sobre un tallo largo.
const paraguas = (M, r) => {
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU,
      d = [cos(a), 0.06, sin(a)]
    M.con(coloca([0, 0, 0], d, 0, 1), () => {
      M.con(coloca([0, 0, 0], [0, 1, 0], d[0] < 0 ? 0 : 0), () => lamina(M, { largo: 0.47, ancho: 0.34, beta: [1.0, 0.75], dientes: [11, 0.32], pasos: 14, cara: 3, cae: 0, varia: 0.1, col: ['#3f6a2c', '#7fa848'], trans: 0.7, brillo: 0.35 }, r))
    })
  }
}
// Una hoja vista desde arriba: gira para mirar al cielo.
const alCielo = (M, ang, f, k = 1, p = [0, 0, 0]) => {
  // +Y de la hoja hacia afuera, +Z hacia arriba.
  M.con(coloca(p, [cos(ang), 0, sin(ang)], 0, k), () => f())
}

export const ANTIGUAS = {
  // ---------- Triásico ----------
  araucarioxilon: {
    ...araucaria,
    alto: 36, semilla: 41,
    tronco: { radio: 0.75, conicidad: 0.42, curva: 0.012, raiz: { sube: 0.9, fuera: 0.45, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#2d2620', '#7a6a58', '#95866f'], celdas: 9, talla: 1.5, liquen: 0.35 },
    eje: { ...araucaria.eje, ramas: 72, base: 0.46, largo: (h) => 0.2 * pow(1 - h, 0.5) * min(1, 0.45 + h * 3), angulo: [96, 34] },
    hoja: { tipo: 'agujas', filas: true, largo: 0.11, ancho: 0.3, n: 22, abre: 40, grueso: 0.07, col: ['#274b2a', '#5d8640'], peciolo: 0 },
  },
  dicroidium: {
    alto: 10, semilla: 43,
    tronco: { radio: 0.24, punta: 0.016, curva: 0.09, raiz: { sube: 0.9, fuera: 0.4, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#352c22', '#857360', '#a08f78'], celdas: 10, talla: 0.9, liquen: 0.4 },
    copa: { perfil: 'domo', radio: 4.2, base: 0.36, lobulos: 9, puntos: 620, finura: 34, horqueta: { n: 3, desde: 0.75, abre: 44 } },
    hoja: { tipo: 'propia', dibuja: horquilla, largo: 0.42, col: ['#2f5320', '#6a8f3d'], nervio: '#8c8a4c', trans: 0.75, brillo: 0.4, peciolo: 0 },
    ramita: { hojas: 13, talla: 0.44, laterales: 4, sub: 0, madera: '#6f5f48', angulo: 56, fondo: 0.5 },
    follaje: { carta: 1.3, cada: 0.5, madera: 0.07, max: 1500 },
  },
  neocalamites: {
    alto: 5, semilla: 45, rigidez: 0.03,
    tronco: { radio: 0.062, conicidad: 0.5, curva: 0.05, raiz: { sube: 0.5, fuera: 0.1, lobulos: 1 } },
    corteza: { tipo: 'anillos', col: ['#46592c', '#86a052', '#9fb066'], celdas: 3, talla: 0.42 },
    eje: { ramas: 72, verticilo: 6, base: 0.14, junta: 1, angulo: [66, 24], largo: (h) => 0.045 * pow(1 - h * 0.8, 0.6), cae: 0.1, alza: 0.5, sinRamillas: true, ramillas: 2, ancho: 0.4, abre: 30, desnuda: 0.1, robusta: 0.012 },
    hoja: { tipo: 'agujas', largo: 0.8, n: 7, abre: 30, grueso: 0.02, col: ['#4d7a35', '#93b659'], peciolo: 0 },
    ramita: { hojas: 2, talla: 0.9, laterales: 0, sinEje: true, eje: 0.1, madera: '#6f8a45' },
    follaje: { carta: 0.44, cada: 0.6, max: 260, cuelga: 0.25, afuera: 0.6, sube: 0.45, revuelto: 0.25, proporcion: 0.8 },
  },
  // Conífera de follaje fino: enebros antiguos y árboles jóvenes.
  conifera: {
    alto: 13, semilla: 47,
    tronco: { radio: 0.2, conicidad: 0.8, curva: 0.05, raiz: { sube: 0.8, fuera: 0.3, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#33261d', '#7d5f48', '#94775c'], celdas: 10, talla: 0.8 },
    eje: { ramas: 64, base: 0.1, junta: 0.95, angulo: [84, 30], largo: (h) => 0.24 * pow(1 - h, 0.7) * min(1, 0.5 + h * 4), cae: 0.2, alza: 0.8, ramillas: 8, ancho: 0.4, abre: 46, desnuda: 0.2, fofo: 0.6 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.14, ancho: 0.34, n: 20, abre: 46, grueso: 0.045, col: ['#2d4f2e', '#678848'], peciolo: 0 },
    ramita: { hojas: 62, talla: 0.22, laterales: 7, sub: 2, madera: '#6b523a', angulo: 42 },
    follaje: { carta: 1.0, cada: 0.42, max: 1500, sombra: 0.36 },
  },
  pterophyllum: {
    alto: 1.9, semilla: 51, rigidez: 0.02,
    tronco: { alto: 0.75, radio: 0.12, punta: 0.95, curva: 0.05, panza: 0.15, raiz: { sube: 0.8, fuera: 0.3, lobulos: 1 } },
    corteza: { tipo: 'bases', col: ['#30271c', '#75634a', '#8b795d'], celdas: 4, razon: 0.8, talla: 0.4 },
    roseta: { hojas: 22, angulo: [12, 86], largo: 1.25, ancho: 0.3, arco: 0.75, pliegue: 0.18, corona: 0.1, vence: 0.3, angosta: 0.45, secas: 0.1, pasos: [6, 4, 2] },
    hoja: { tipo: 'pinnada', largo: 1, foliolos: 30, folio: { largo: 0.15, ancho: 0.2, beta: [0.35, 0.3], cara: 2, pasos: 3, cae: 0.1, pliegue: 0.05 }, abre: 82, silueta: (t) => pow(sin(PI * pow(t * 0.94 + 0.05, 0.8)), 0.5), clase: CLASE.paralela, col: ['#41682f', '#86a84c'], nervio: '#8d8a4e', trans: 0.6, brillo: 0.5 },
  },
  clathropteris: {
    alto: 0.9, semilla: 53, rigidez: 0.05,
    mata: {
      n: 7, radio: 0.75, alto: 0.72, ancho: 0.16, abre: 14, dibujos: 1, cruce: 2, sombra: 0.4,
      dibuja(M) {
        M.tubo([0, 0.3, 0.65, 1].map((t) => [0.012 * sin(t * 3), t * 0.98, 0, mezcla(0.012, 0.006, t)]), 6, { col: (u, v) => rampa(['#5d4a2c', '#7f8a48'], v), dat: [CLASE.tallo, 0.2, 0.35, 0.5] })
      },
    },
    flores: { siempre: 1, talla: 0.95, copa: -0.18, lado: 0.12, arriba: 1.6, alto: 0.97, dibuja: paraguas },
    hoja: {},
  },
  // Sanmiguelia: hojas anchas y plegadas, como de palma joven, en una mata baja.
  sanmiguelia: {
    alto: 0.6, semilla: 52, rigidez: 0.04,
    roseta: { hojas: 10, angulo: [10, 66], largo: 0.72, ancho: 0.44, arco: 0.45, pliegue: 0.3, vence: 0.3, angosta: 0.6, pasos: [7, 4, 3] },
    hoja: { tipo: 'propia', largo: 1, col: ['#3a6a2a', '#8fb94e'], nervio: '#a5b065', trans: 0.75, brillo: 0.5, dibuja: plisada },
  },
  // Lepidopteris: arbusto bajo de fronda dura y pínulas redondeadas.
  lepidopteris: {
    alto: 1.5, semilla: 54, rigidez: 0.03,
    tronco: { alto: 0.3, radio: 0.05, punta: 0.9, curva: 0.05, raiz: { sube: 0.6, fuera: 0.3, lobulos: 1 } },
    corteza: { tipo: 'bases', col: ['#30271d', '#6f5d46', '#87745a'], celdas: 4, razon: 0.8, talla: 0.3 },
    roseta: { hojas: 13, angulo: [14, 78], largo: 1.35, ancho: 0.46, arco: 0.5, pliegue: 0.14, vence: 0.3, angosta: 0.62, secas: 0.08, pasos: [6, 4, 2] },
    hoja: { tipo: 'fronda', largo: 1, ancho: 0.46, pinnas: 13, folio: { n: 8 }, abre: 60, col: ['#3c5b36', '#8ba062'], nervio: '#6f6a3e' },
  },
  // Wielandiella: matorral que se bifurca una y otra vez, con un penacho en cada punta.
  wielandiella: {
    alto: 1.7, semilla: 56, rigidez: 0.03,
    tronco: { alto: 0.3, radio: 0.05, punta: 0.9, curva: 0.06, raiz: { sube: 0.8, fuera: 0.4, lobulos: 1 } },
    corteza: { tipo: 'fisurada', col: ['#362c20', '#7e6b52', '#95815f'], celdas: 8, talla: 0.4 },
    roseta: { hojas: 9, angulo: [18, 88], largo: 0.5, ancho: 0.3, arco: 0.6, pliegue: 0.16, vence: 0.3, angosta: 0.45, pasos: [4, 3, 2], brazos: { n: 2, veces: 3, largo: 0.5, abre: 40, acorta: 0.8, talla: 1 } },
    hoja: { tipo: 'pinnada', largo: 1, foliolos: 16, folio: { largo: 0.15, ancho: 0.34, beta: [0.4, 0.4], cara: 2, pasos: 3, cae: 0.1, pliegue: 0.05 }, abre: 78, silueta: (t) => pow(sin(PI * pow(t * 0.92 + 0.06, 0.8)), 0.5), clase: CLASE.paralela, col: ['#456b30', '#8fae54'], nervio: '#8d8a4e', trans: 0.6, brillo: 0.5 },
  },
  // ---------- Jurásico ----------
  araucaria: { ...araucaria },
  braquifilum: {
    alto: 17, semilla: 57,
    tronco: { radio: 0.34, conicidad: 0.7, curva: 0.04, raiz: { sube: 0.8, fuera: 0.4, lobulos: 6 } },
    corteza: { tipo: 'fibrosa', col: ['#37271d', '#85644c', '#9c8068'], celdas: 7, talla: 1.1 },
    eje: { ramas: 92, base: 0.14, junta: 0.95, angulo: [66, 22], largo: (h) => 0.2 * pow(sin(PI * mezcla(0.24, 0.98, h)), 0.8), cae: 0.05, alza: 0.9, ramillas: 9, ancho: 0.5, abre: 40, desnuda: 0.18, fofo: 1 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.12, ancho: 0.13, n: 16, abre: 22, grueso: 0.085, col: ['#2f5538', '#6f9150'], peciolo: 0 },
    ramita: { hojas: 90, talla: 0.17, laterales: 9, sub: 3, madera: '#59693a', angulo: 32, grueso: 0.016 },
    follaje: { carta: 1.15, cada: 0.46, max: 2000, sombra: 0.34 },
  },
  ginkgo: {
    alto: 17, semilla: 59,
    tronco: { radio: 0.36, punta: 0.014, curva: 0.04, raiz: { sube: 0.8, fuera: 0.42, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#40382e', '#928672', '#aca18d'], celdas: 9, talla: 1.1, liquen: 0.4 },
    copa: { perfil: 'huevo', radio: 5, base: 0.2, lobulos: 16, puntos: 1150, finura: 40, sube: 0.28 },
    hoja: {
      tipo: 'palmeada', largo: 0.085, col: ['#3a6726', '#769c40'], trans: 0.85, brillo: 0.35, peciolo: 0.75, cae: 0.3,
      polar: SILUETA.ginkgo,
    },
    ramita: { hojas: 130, talla: 0.113, laterales: 8, sub: 2, madera: '#857863' },
    follaje: { carta: 0.95, cada: 0.34, madera: 0.08, max: 2900, revuelto: 1.1 },
    caduca: true, otono: ['#f0c630', '#e3ab1e'],
  },
  williamsonia: {
    alto: 2.6, semilla: 61, rigidez: 0.02,
    tronco: { alto: 1.0, radio: 0.13, punta: 0.8, curva: 0.08, raiz: { sube: 0.8, fuera: 0.35, lobulos: 1 } },
    corteza: { tipo: 'bases', col: ['#2e261c', '#7a684e', '#93805f'], celdas: 4, razon: 0.8, talla: 0.42 },
    roseta: { hojas: 13, angulo: [16, 92], largo: 1.05, ancho: 0.24, arco: 0.7, pliegue: 0.2, corona: 0.12, vence: 0.3, angosta: 0.42, secas: 0.08, pasos: [6, 4, 2], brazos: { n: 3, veces: 1, largo: 0.55, abre: 46, acorta: 0.8, talla: 0.95 } },
    hoja: { tipo: 'pinnada', largo: 1, foliolos: 34, folio: { largo: 0.12, ancho: 0.24, beta: [0.45, 0.5], cara: 2, pasos: 3, cae: 0.1, pliegue: 0.05 }, abre: 72, silueta: (t) => pow(sin(PI * pow(t * 0.94 + 0.05, 0.75)), 0.5), clase: CLASE.paralela, col: ['#355c2e', '#7a9c48'], nervio: '#8d8450', trans: 0.55, brillo: 0.55 },
    flores: { siempre: 0.9, n: 4, talla: 0.34, copa: 0.5, sube: 0.12, radio: 0.2, dibuja: carta('williamsonia') },
  },
  // Cycadeoidea: tronco en barril cubierto de bases de hojas.
  cicadeoidea: {
    alto: 1.7, semilla: 62, rigidez: 0.015,
    tronco: { alto: 0.66, radio: 0.36, punta: 0.82, curva: 0.02, panza: 0.24, raiz: { sube: 0.4, fuera: 0.12, lobulos: 1 } },
    corteza: { tipo: 'bases', col: ['#2b241b', '#6f5d47', '#8a765c'], celdas: 7, razon: 0.8, talla: 0.8 },
    roseta: { hojas: 30, angulo: [8, 98], largo: 1.2, ancho: 0.24, arco: 0.7, pliegue: 0.3, corona: 0.2, vence: 0.3, angosta: 0.42, secas: 0.1, pasos: [6, 4, 2] },
    hoja: { tipo: 'pinnada', largo: 1, foliolos: 40, folio: { largo: 0.125, ancho: 0.13, beta: [0.4, 0.55], cara: 2, pasos: 3, pliegue: 0.1 }, abre: 68, silueta: (t) => pow(sin(PI * pow(t * 0.94 + 0.05, 0.72)), 0.5), clase: CLASE.paralela, col: ['#38592f', '#7f9b4d'], nervio: '#968d54', trans: 0.5, brillo: 0.6 },
  },
  // Pelourdea: mata de hojas largas en forma de cinta.
  pelourdea: {
    alto: 0.6, semilla: 64, rigidez: 0.05,
    roseta: { hojas: 20, angulo: [6, 82], largo: 0.68, ancho: 0.14, arco: 0.7, pliegue: 0.4, vence: 0.3, angosta: 0.25, pasos: [6, 4, 2] },
    hoja: { tipo: 'simple', largo: 1, ancho: 0.13, beta: [0.5, 0.85], clase: CLASE.paralela, col: ['#3f6d2f', '#93b553'], nervio: '#a3ab62', trans: 0.7, brillo: 0.45 },
  },
  arborescente: { ...helecho, alto: 6.4, semilla: 63 },
  nilsonia: {
    alto: 1.1, semilla: 65, rigidez: 0.03,
    roseta: { hojas: 13, angulo: [14, 78], largo: 1.05, ancho: 0.22, arco: 0.6, pliegue: 0.22, vence: 0.3, angosta: 0.4, pasos: [6, 3, 2] },
    hoja: { tipo: 'propia', largo: 1, col: ['#3b6a2b', '#8db24c'], nervio: '#97964f', trans: 0.7, brillo: 0.5, dibuja(M, h, r) {
      nervio(M, 0.98, 0.012, h.nervio)
      // Lámina casi entera, partida en segmentos cuadrados irregulares.
      let y = 0.08
      while (y < 0.96) {
        const alto = mezcla(0.03, 0.1, r())
        for (const s of [-1, 1]) {
          const w = 0.105 * pow(sin(PI * limita(0.1 + y * 0.86)), 0.55),
            c = rampa(h.col, r())
          M.parche(3, 2, (u, v) => [s * u * w * (1 - 0.1 * v), y + v * alto * 0.94 + u * 0.03, 0.012 * u], { dat: [CLASE.paralela, 0.7, 0.5, r()], col: c, uv: (u, v) => [v, u], voltea: s < 0 })
        }
        y += alto
      }
    } },
  },
  equisetites: { ...cola, alto: 1.7, semilla: 67, mata: { ...cola.mata, alto: 1.7, ancho: 0.22, n: 12, radio: 0.7 } },
  coniopteris: {
    ...helechito, alto: 0.95, semilla: 69,
    roseta: { hojas: 12, angulo: [20, 80], largo: 1.05, ancho: 0.62, arco: 0.8, pliegue: 0.1, vence: 0.3, angosta: 0.72, pasos: [5, 3, 2] },
    hoja: { ...triangular(13, 9), ancho: 0.62, col: ['#3d6b2b', '#94b84f'], nervio: '#77703a' },
  },
  cladophlebis: { ...helechito, semilla: 71, hoja: { ...helechito.hoja, col: ['#365f2a', '#7ea245'] } },
  // ---------- Cretácico ----------
  weichselia: {
    alto: 3.4, semilla: 73, rigidez: 0.015,
    tronco: { alto: 1.9, radio: 0.17, punta: 0.85, curva: 0.06, raiz: { sube: 1.6, fuera: 0.9, lobulos: 5, filo: 2 } },
    corteza: { tipo: 'fibrosa', col: ['#2f241a', '#6f5a43', '#87725a'], celdas: 5, talla: 0.5 },
    roseta: { hojas: 13, angulo: [38, 92], largo: 2.3, ancho: 0.5, arco: 0.55, pliegue: 0.1, corona: 0.08, vence: 0.3, angosta: 0.6, secas: 0.08 },
    hoja: { tipo: 'fronda', largo: 1, ancho: 0.5, pinnas: 22, folio: { n: 13 }, abre: 66, col: ['#34502a', '#72863f'], nervio: '#6b5530' },
  },
  metasequoia: {
    alto: 29, semilla: 75,
    tronco: { radio: 0.62, conicidad: 0.8, curva: 0.012, acanala: 0.35, raiz: { sube: 1.3, fuera: 0.7, lobulos: 7, filo: 1.6 } },
    corteza: { tipo: 'fibrosa', col: ['#38221a', '#8d6047', '#a67d61'], celdas: 7, talla: 1.4 },
    eje: { ramas: 104, base: 0.12, junta: 0.95, angulo: [82, 34], largo: (h) => 0.215 * pow(1 - h, 0.75) * min(1, 0.6 + h * 3), cae: 0.12, alza: 0.75, ramillas: 10, ancho: 0.38, abre: 50, falta: 0.12, desnuda: 0.18, fofo: 0.4 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.12, ancho: 0.4, n: 20, abre: 66, grueso: 0.036, col: ['#305a26', '#6d9443'], peciolo: 0 },
    ramita: { hojas: 66, talla: 0.24, laterales: 8, sub: 2, madera: '#8a5f42', angulo: 48 },
    follaje: { carta: 1.5, cada: 0.6, max: 2100, sombra: 0.36, plana: 0.8 },
    caduca: true, otono: ['#b9692f', '#94482a'],
  },
  platanoide: {
    alto: 19, semilla: 77,
    tronco: { radio: 0.46, punta: 0.014, curva: 0.06, raiz: { sube: 0.8, fuera: 0.4, lobulos: 6 } },
    corteza: { tipo: 'lisa', col: ['#6f6a55', '#a9a288', '#c6c2aa'], talla: 1.3, liquen: 0.35 },
    copa: { perfil: 'domo', radio: 7, base: 0.28, lobulos: 18, puntos: 1500, finura: 42, horqueta: { n: 3, desde: 0.7, abre: 38 } },
    hoja: { tipo: 'palmeada', largo: 0.2, col: ['#2c5620', '#648a36'], trans: 0.85, brillo: 0.4, peciolo: 0.35, cae: 0.45, onda: 0.05, polar: { abre: 128, pasos: 44, fondo: 0.42, lobulos: [[0, 1, 34], [58, 0.86, 32], [-58, 0.86, 32], [112, 0.55, 26], [-112, 0.55, 26]], agudo: 0.5, filo: 0.95, dientes: [3, 0.1] } },
    ramita: { hojas: 42, talla: 0.195, laterales: 6, sub: 1, madera: '#857a5f', angulo: 58 },
    follaje: { carta: 1.5, cada: 0.46, madera: 0.1, max: 2200 },
    caduca: true, otono: ['#c08a35', '#93622a'],
  },
  // Hoja angosta y dentada, como de encino: el árbol más común en los tiempos de Triceratops.
  driofilum: {
    alto: 14, semilla: 78,
    tronco: { radio: 0.34, punta: 0.014, curva: 0.07, raiz: { sube: 0.8, fuera: 0.4, lobulos: 6 } },
    corteza: { tipo: 'fisurada', col: ['#372e25', '#85765f', '#9d8e75'], celdas: 9, talla: 1, liquen: 0.45 },
    copa: { perfil: 'domo', radio: 5.4, base: 0.26, lobulos: 15, puntos: 1300, finura: 40, horqueta: { n: 3, desde: 0.7, abre: 36 } },
    hoja: { tipo: 'simple', largo: 0.17, ancho: 0.32, beta: [0.9, 1.05], dientes: [13, 0.1], col: ['#2d5322', '#6a8f3a'], trans: 0.75, brillo: 0.6, nervio: '#94a05a', cae: 0.35 },
    ramita: { hojas: 40, talla: 0.22, laterales: 6, sub: 1, madera: '#74684f', angulo: 52 },
    follaje: { carta: 1.25, cada: 0.44, madera: 0.08, max: 2100 },
  },
  magnolia: {
    alto: 9, semilla: 79,
    tronco: { radio: 0.22, punta: 0.014, curva: 0.08, raiz: { sube: 0.8, fuera: 0.4, lobulos: 5 } },
    corteza: { tipo: 'lisa', col: ['#5d574a', '#8f8977', '#a9a491'], talla: 1, liquen: 0.5 },
    copa: { perfil: 'huevo', radio: 3.7, base: 0.2, lobulos: 14, puntos: 980, finura: 36, horqueta: { n: 3, desde: 0.6, abre: 34 } },
    hoja: { tipo: 'simple', largo: 0.2, ancho: 0.42, beta: [0.95, 0.85], col: ['#25481d', '#567d2f'], brillo: 0.95, trans: 0.5, nervio: '#93a055', cae: 0.3 },
    ramita: { hojas: 34, talla: 0.25, laterales: 5, sub: 1, madera: '#6f6654', punta: 0.3 },
    follaje: { carta: 1.05, cada: 0.4, madera: 0.06, max: 1900 },
    flores: { siempre: 0.85, n: 70, talla: 0.4, copa: 0.5, lejos: 0.72, dibuja: carta('magnolia') },
  },
  sabalites: {
    alto: 8, semilla: 81,
    tronco: { alto: 5.6, radio: 0.2, punta: 0.85, curva: 0.08, raiz: { sube: 0.8, fuera: 0.4, lobulos: 1 } },
    corteza: { tipo: 'anillos', col: ['#4b4236', '#8a7d69', '#a09580'], celdas: 7, talla: 0.7 },
    roseta: { hojas: 26, angulo: [6, 126], largo: 2.5, ancho: 0.86, arco: 0.7, pliegue: 0.3, corona: 0.05, vence: 0.7, angosta: 0.86, secas: 0.14, pasos: [6, 4, 2] },
    hoja: { tipo: 'propia', dibuja: abanico, largo: 1, col: ['#345823', '#749342'], nervio: '#a3a65a', trans: 0.7, brillo: 0.5 },
  },
  cicada: {
    alto: 2.2, semilla: 83, rigidez: 0.015,
    tronco: { alto: 0.95, radio: 0.19, punta: 0.95, curva: 0.05, panza: 0.1, raiz: { sube: 0.7, fuera: 0.25, lobulos: 1 } },
    corteza: { tipo: 'bases', col: ['#2b241b', '#6d5b44', '#84715a'], celdas: 5, razon: 0.8, talla: 0.5 },
    roseta: { hojas: 34, angulo: [8, 104], largo: 1.45, ancho: 0.3, arco: 0.8, pliegue: 0.4, corona: 0.08, vence: 0.3, angosta: 0.45, secas: 0.1, pasos: [7, 4, 2] },
    hoja: { tipo: 'pinnada', largo: 1, foliolos: 48, folio: { largo: 0.17, ancho: 0.06, beta: [0.45, 0.8], cara: 2, pasos: 3, pliegue: 0.2 }, abre: 62, silueta: (t) => pow(sin(PI * pow(t * 0.94 + 0.05, 0.7)), 0.5), clase: CLASE.paralela, col: ['#31552a', '#6f9443'], nervio: '#a09a58', trans: 0.5, brillo: 0.7 },
  },
  cobbania: {
    alto: 0.12, semilla: 85, rigidez: 0,
    flores: {
      siempre: 1, flota: 2.4, n: 17, talla: 0.62, copa: 0.3, sube: 0.02,
      // Roseta flotante de hojas redondas y nervadas.
      dibuja(M, r) {
        for (let k = 0; k < 2; k++)
          for (let i = 0; i < 7 - k * 2; i++) {
            const a = (i / (7 - k * 2)) * TAU + k * 0.5
            alCielo(M, a, () => lamina(M, { largo: 0.45 - k * 0.12, ancho: 0.92, beta: [1.1, 0.42], cae: -0.25, copa: 0.3, pasos: 8, cara: 6, varia: 0.12, col: ['#4f7f33', '#9cc05c'], trans: 0.75, brillo: 0.6 }, r), 1, [0, k * 0.05, 0])
          }
      },
    },
    hoja: {},
  },
  nenufar: {
    alto: 0.25, semilla: 87, rigidez: 0,
    flores: {
      siempre: 1, flota: 2.2, n: 16, talla: 0.7, copa: 0.06, sube: 0.015,
      dibuja(M, r) {
        // Hoja redonda con su corte y una flor abierta a un lado.
        const h = (x, z, k, g) => M.con(coloca([x, 0, z], [cos(g), 0, sin(g)], 0, k), () => palmeada(M, { largo: 1, polar: { abre: 168, pasos: 40, nervios: ['abanico', 0.35], radio: (a) => 1 - 0.02 * cos(a * 8) }, cae: 0, col: ['#3b6a2c', '#7da548'], brillo: 0.8, trans: 0.4, onda: 0.02 }, r))
        h(-0.13, -0.1, 0.32, 1)
        h(0.22, 0.2, 0.22, 3.4)
        h(0.26, -0.24, 0.17, 5)
        M.con(coloca([-0.2, 0.03, 0.27], [0, 1, 0], 0, 0.34), () => carta('nenufar', 1)(M, r))
      },
    },
    hoja: {},
  },
  // Primeras hierbas con flor: matas bajas de hojas anchas y flores pequeñas.
  floridas: {
    alto: 0.8, semilla: 89, rigidez: 0.06,
    mata: {
      n: 11, radio: 0.5, alto: 0.72, ancho: 0.62, abre: 32, dibujos: 2, cruce: 2, sombra: 0.4,
      dibuja(M, r) {
        const alto = 0.92
        M.tubo([0, 0.35, 0.7, 1].map((t) => [0.02 * sin(t * 4), t * alto, 0, mezcla(0.012, 0.005, t)]), 5, { col: '#6f7f42', dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
        for (let i = 0; i < 15; i++) {
          const t = mezcla(0.08, 0.98, i / 14),
            a = (i % 2 ? 1 : -1) * mezcla(74, 26, t) * RAD
          M.con(coloca([0.02 * sin(t * 4), t * alto, 0], [sin(a), cos(a), (r() - 0.3) * 0.7], (r() - 0.5) * 0.8), () => lamina(M, { largo: mezcla(0.32, 0.17, t), ancho: 0.52, beta: [0.95, 0.95], dientes: [7, 0.08], pasos: 9, cae: 0.7, col: ['#3a6828', '#86ac47'], trans: 0.8, brillo: 0.45 }, r))
        }
      },
    },
    flores: { siempre: 0.7, n: 0.75, talla: 0.15, copa: 0.4, lado: 0.5, arriba: 0.6, alto: 0.98, dibuja: carta('manzano') },
    hoja: {},
  },
  // ---------- Piedras y madera caída ----------
  roca: { alto: 1.2, semilla: 91, rigidez: 0, roca: { talla: 1, chata: 0.66 }, corteza: { tipo: 'lisa', col: ['#4d473d', '#8a8273', '#a69e8d'], celdas: 5, talla: 1, liquen: 0.7 } },
  arenisca: { alto: 1.2, semilla: 93, rigidez: 0, roca: { talla: 1, chata: 0.55 }, corteza: { tipo: 'lisa', col: ['#6b4c38', '#a67c5d', '#c09a78'], celdas: 3, talla: 1, liquen: 0.2 } },
  leno: { alto: 1.4, semilla: 95, rigidez: 0, tronco: { radio: 0.45 }, leno: { largo: 9, radio: 0.44, ramas: 5 }, corteza: { tipo: 'fibrosa', col: ['#3a2f25', '#857461', '#9c8d77'], celdas: 6, talla: 1, liquen: 0.45 } },
}
for (const k in LEJOS) if (ANTIGUAS[k]) ANTIGUAS[k].lejos = LEJOS[k]
