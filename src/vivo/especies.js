import { CLASE, PI, TAU, coloca, cos, mezcla, min, pow, rampa, sin } from './base.js'
import { hoja, lamina } from './hoja.js'
import { LEJOS } from './lejos.js'

// Porte de cada especie. Medidas en metros; ángulos en grados desde la vertical.
export const ESPECIES = {
  encino: {
    alto: 14, semilla: 3,
    tronco: { radio: 0.42, punta: 0.012, curva: 0.05, raiz: { sube: 1, fuera: 0.5, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#3b342c', '#8d8273', '#a59c8b'], celdas: 11, talla: 1.2, liquen: 0.6 },
    copa: { perfil: 'domo', radio: 7.2, base: 0.24, lobulos: 20, lobulo: 0.9, puntos: 1700, finura: 44, horqueta: { n: 4, desde: 0.75, abre: 48 } },
    hoja: { tipo: 'simple', largo: 0.11, ancho: 0.62, beta: [0.92, 0.46], dientes: [11, 0.13, 0.42], pasos: 22, cae: 0.3, pliegue: -0.12, onda: 0.035, col: ['#33481f', '#61763a'], brillo: 0.5, trans: 0.7, nervio: '#7f8f4a' },
    ramita: { hojas: 105, talla: 0.135, laterales: 8, madera: '#5d5143' },
    follaje: { carta: 1.3, cada: 0.4, madera: 0.1, max: 2300 },
    caduca: true, otono: ['#b0702a', '#8a4a20'],
  },
  ceiba: {
    alto: 32, semilla: 5,
    tronco: { radio: 1.15, punta: 0.02, curva: 0.02, raiz: { sube: 1.9, fuera: 1.5, lobulos: 6, filo: 3 } },
    corteza: { tipo: 'lisa', col: ['#5e5a4e', '#8f8c7e', '#a7a595'], talla: 2.2, liquen: 0.35 },
    copa: { perfil: 'parasol', radio: 15, base: 0.56, lobulos: 16, chato: 0.5, puntos: 1500, finura: 34, horqueta: { n: 5, desde: 0.86, abre: 62 } },
    hoja: { tipo: 'digitada', largo: 0.2, ancho: 0.27, foliolos: 7, beta: [1, 1.15], peciolo: 0.9, col: ['#33611f', '#6b9a37'], brillo: 0.45, trans: 0.85 },
    ramita: { hojas: 60, talla: 0.143, laterales: 7, madera: '#7a7666', punta: 0.3 },
    follaje: { carta: 2, cada: 0.6, madera: 0.24, max: 2300 },
    caduca: true, otono: ['#b99a35', '#8f7a2a'],
  },
  pino: {
    alto: 26, semilla: 7,
    tronco: { radio: 0.42, conicidad: 0.8, curva: 0.03, raiz: { sube: 0.8, fuera: 0.35, lobulos: 5 } },
    corteza: { tipo: 'placas', col: ['#2c2019', '#8a5c3e', '#a77c58'], celdas: 6, razon: 0.55, talla: 1.3 },
    eje: { ramas: 88, verticilo: 5, base: 0.3, junta: 0.95, angulo: [88, 34], largo: (h) => 0.2 * Math.pow(1 - h, 0.62) * Math.min(1, 0.55 + h * 3), cae: 0.18, alza: 0.55, ramillas: 9, ancho: 0.34, abre: 48, falta: 0.25, desnuda: 0.38, fofo: 0.5 },
    hoja: { tipo: 'agujas', largo: 0.24, n: 26, abre: 74, grueso: 0.011, col: ['#2c5228', '#6d9446'], peciolo: 0 },
    ramita: { hojas: 22, talla: 0.3, laterales: 6, sub: 1, madera: '#6d4c33', punta: 0.45, angulo: 46 },
    follaje: { carta: 1.35, cada: 0.62, max: 1900, sombra: 0.36, pasa: [1.1, 1.15, 0.5] },
  },
  ahuehuete: {
    alto: 24, semilla: 9,
    tronco: { radio: 1.5, punta: 0.012, curva: 0.03, acanala: 0.5, raiz: { sube: 1.3, fuera: 0.62, lobulos: 9, filo: 1.4 } },
    corteza: { tipo: 'fibrosa', col: ['#33241b', '#7a5b45', '#978472'], celdas: 9, talla: 1.5, liquen: 0.4 },
    copa: { perfil: 'domo', radio: 11, base: 0.2, lobulos: 18, chato: 0.8, puntos: 1900, finura: 46, horqueta: { n: 6, desde: 0.72, abre: 42 }, sube: 0.2 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.12, ancho: 0.34, n: 26, abre: 62, grueso: 0.028, col: ['#3a6326', '#7ba043'], peciolo: 0 },
    ramita: { hojas: 130, talla: 0.17, laterales: 10, sub: 3, madera: '#6b4c36', angulo: 42 },
    follaje: { carta: 1.36, cada: 0.27, madera: 0.1, max: 5200, cuelga: 0.6, sube: -0.5 },
    caduca: true, otono: ['#a8652b', '#7f4420'],
  },
  jacaranda: {
    alto: 12, semilla: 12,
    tronco: { radio: 0.27, punta: 0.012, curva: 0.12, raiz: { sube: 0.8, fuera: 0.4, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#4a4137', '#9a8d7b', '#b0a794'], celdas: 13, talla: 0.9, liquen: 0.3 },
    copa: { perfil: 'domo', radio: 6, base: 0.34, lobulos: 12, chato: 0.6, puntos: 1100, finura: 40, horqueta: { n: 3, desde: 0.72, abre: 46 } },
    hoja: { tipo: 'bipinnada', largo: 0.38, foliolos: 9, folio: { n: 11, largo: 0.3, talla: 0.15 }, col: ['#3d6b25', '#79a843'], peciolo: 0.06 },
    ramita: { hojas: 13, talla: 0.46, laterales: 4, sub: 0, madera: '#6f6555', angulo: 58, fondo: 0.5 },
    follaje: { carta: 1.25, cada: 0.45, madera: 0.07, max: 1900 },
    caduca: true, otono: ['#c7a53a', '#a8862c'],
  },
  palma: {
    alto: 13, semilla: 14,
    tronco: { alto: 9.5, radio: 0.19, punta: 0.72, curva: 0.16, raiz: { sube: 1.1, fuera: 0.55, lobulos: 1 } },
    corteza: { tipo: 'anillos', col: ['#4f4639', '#8b7f6c', '#a0957f'], celdas: 6, talla: 0.75 },
    roseta: { hojas: 30, angulo: [4, 122], largo: 4.8, ancho: 0.34, arco: 1.1, pliegue: 0.5, corona: 0.05, vence: 0.9, angosta: 0.5, secas: 0.1 },
    hoja: { tipo: 'pinnada', largo: 1, foliolos: 44, folio: { largo: 0.2, ancho: 0.075, beta: [0.5, 0.75], cara: 2, pasos: 4, pliegue: 0.3 }, abre: 58, silueta: (t) => Math.pow(Math.sin(Math.PI * Math.pow(t * 0.94 + 0.05, 0.75)), 0.55), clase: CLASE.paralela, col: ['#46702a', '#93b04a'], nervio: '#a8a45c', trans: 0.8, brillo: 0.6 },
  },
  helecho: {
    alto: 6, semilla: 16,
    tronco: { alto: 4, radio: 0.13, punta: 0.9, curva: 0.08, raiz: { sube: 1.4, fuera: 0.9, lobulos: 1 } },
    corteza: { tipo: 'bases', col: ['#2a2018', '#6d5641', '#7d6a50'], celdas: 5, razon: 0.8, talla: 0.5 },
    roseta: { hojas: 24, angulo: [14, 100], largo: 2.9, ancho: 0.42, arco: 1.0, pliegue: 0.12, corona: 0.1, vence: 0.3, angosta: 0.62, secas: 0.12 },
    hoja: { tipo: 'fronda', largo: 1, ancho: 0.42, pinnas: 26, folio: { n: 15 }, col: ['#35642a', '#7fae42'], nervio: '#5d5a2c' },
  },
  secuoya: {
    alto: 62, semilla: 18,
    tronco: { radio: 2.6, conicidad: 0.72, curva: 0.01, acanala: 0.25, raiz: { sube: 1.2, fuera: 0.45, lobulos: 8, filo: 1.3 } },
    corteza: { tipo: 'fibrosa', col: ['#33170f', '#9c5533', '#b67a52'], celdas: 7, talla: 3 },
    eje: { ramas: 130, base: 0.36, junta: 1, angulo: [98, 40], largo: (h) => 0.125 * Math.pow(1 - h, 0.42) * Math.min(1, 0.5 + h * 3), cae: 0.3, alza: 0.7, ramillas: 12, ancho: 0.45, abre: 50, falta: 0.15, desnuda: 0.35, fofo: 0.8, robusta: 0.028 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.1, ancho: 0.24, n: 30, abre: 40, grueso: 0.05, col: ['#2f5a34', '#6a8f4c'], peciolo: 0 },
    ramita: { hojas: 130, talla: 0.17, laterales: 9, sub: 3, madera: '#7b4a32', angulo: 40 },
    follaje: { carta: 2.7, cada: 1.25, max: 1900, sombra: 0.34 },
  },
  sauce: {
    alto: 13, semilla: 20,
    tronco: { radio: 0.45, punta: 0.012, curva: 0.12, raiz: { sube: 0.9, fuera: 0.45, lobulos: 5 } },
    corteza: { tipo: 'fisurada', col: ['#3f3629', '#8c7d64', '#a2957c'], celdas: 9, talla: 1.1, liquen: 0.4 },
    copa: { perfil: 'domo', radio: 6.4, base: 0.34, lobulos: 12, puntos: 1000, finura: 38, horqueta: { n: 4, desde: 0.75, abre: 42 } },
    hoja: { tipo: 'simple', largo: 0.13, ancho: 0.13, beta: [0.9, 1.2], cae: 0.7, col: ['#5a7d34', '#9dba5b'], brillo: 0.35, trans: 0.85 },
    ramita: { hojas: 90, talla: 0.12, laterales: 7, lateral: 1.25, sub: 1, madera: '#a3924e', angulo: 34, eje: 0.95 },
    follaje: { carta: 2.6, proporcion: 0.55, cada: 0.36, madera: 0.08, max: 1900, sube: -2.6, afuera: 0.5, revuelto: 0.35, cuelga: 0.2, mete: 0.02 },
    caduca: true, otono: ['#d6bd3f', '#b89a34'],
  },
  araucaria: {
    alto: 30, semilla: 22,
    tronco: { radio: 0.6, conicidad: 0.42, curva: 0.01, raiz: { sube: 0.9, fuera: 0.4, lobulos: 6 } },
    corteza: { tipo: 'placas', col: ['#2b2622', '#7b6f62', '#90877a'], celdas: 7, razon: 0.8, talla: 1.4, liquen: 0.5 },
    eje: { ramas: 66, verticilo: 6, base: 0.5, junta: 0.9, angulo: [100, 30], largo: (h) => 0.25 * Math.pow(1 - h, 0.38), cae: 0.35, alza: 1.1, ramillas: 9, ancho: 0.26, abre: 42, desnuda: 0.42, fofo: 0.7 },
    hoja: { tipo: 'agujas', filas: true, largo: 0.1, ancho: 0.42, n: 18, abre: 48, grueso: 0.12, col: ['#24482a', '#517a3a'], peciolo: 0 },
    ramita: { hojas: 60, talla: 0.26, laterales: 7, madera: '#4c5a34', angulo: 40, grueso: 0.02 },
    follaje: { carta: 1.7, cada: 0.6, max: 1700, sombra: 0.36, pasa: [1.05, 1.1, 0.5] },
  },
  helechito: {
    alto: 0.7, semilla: 31, rigidez: 0.05,
    roseta: { hojas: 15, angulo: [16, 84], largo: 0.85, ancho: 0.4, arco: 0.75, pliegue: 0.12, vence: 0.3, angosta: 0.6, pasos: [5, 3, 2] },
    hoja: { tipo: 'fronda', largo: 1, ancho: 0.4, pinnas: 22, folio: { n: 11 }, col: ['#37622a', '#86ad48'], nervio: '#6d6a34' },
  },
  cola: {
    alto: 1.3, semilla: 33, rigidez: 0.05,
    mata: {
      n: 11, radio: 0.55, alto: 1.3, ancho: 0.26, abre: 8, dibujos: 2, cruce: 2,
      dibuja(M, r, i) {
        const n = 13,
          c = ['#3f6a35', '#7fa351']
        M.tubo([0, 0.25, 0.5, 0.75, 1].map((t) => [0.012 * sin(t * 4 + i), t * 0.98, 0, mezcla(0.013, 0.003, t)]), 6, { col: (u, v) => rampa(['#6f8a45', '#8fae5b'], v), dat: [CLASE.tallo, 0.2, 0.4, 0.5] })
        for (let k = 1; k < n; k++) {
          const y = pow(k / n, 0.9) * 0.95,
            l = 0.125 * pow(sin(PI * min(1, k / n + 0.12)), 0.6) * (i ? 0.8 : 1)
          M.torno(6, 3, (v) => [0.0135 * (1 - y * 0.7) * (1 + 0.35 * sin(v * PI)), y - 0.006 + v * 0.016], { col: '#4d4a2c', dat: [CLASE.tallo, 0, 0.3, 0.5] })
          for (let j = 0; j < 13; j++) {
            const a = (j / 13) * TAU + k,
              q = l * (0.8 + 0.4 * r())
            M.tubo([[0, y, 0, 0.0028], [cos(a) * q * 0.6, y + q * 0.3, sin(a) * q * 0.6, 0.0022], [cos(a) * q, y + q * 0.75, sin(a) * q, 0.0008]], 3, { col: rampa(c, r()), dat: [CLASE.aguja, 0.5, 0.35, r()] })
          }
        }
      },
    },
    hoja: {},
  },
  hierba: {
    alto: 0.42, semilla: 35, rigidez: 0.12,
    mata: {
      n: 9, radio: 0.3, alto: 0.42, ancho: 0.7, abre: 26, dibujos: 2, cruce: 1, sombra: 0.35,
      dibuja(M, r) {
        for (let k = 0; k < 34; k++) {
          const x = (r() - 0.5) * 0.36,
            a = (r() - 0.5) * 1.1
          M.con(coloca([x, 0, (r() - 0.5) * 0.1], [sin(a) * 0.6, 1, (r() - 0.5) * 0.4], (r() - 0.5) * 2), () => lamina(M, { largo: mezcla(0.45, 0.95, r()), ancho: 0.03, beta: [0.25, 0.8], cae: 0.55, col: ['#3f5a22', '#8ba04a'], clase: CLASE.paralela, trans: 0.8, pasos: 5, cara: 1, varia: 0 }, r))
        }
      },
    },
    hoja: {},
  },
}
for (const k in LEJOS) if (ESPECIES[k]) ESPECIES[k].lejos = LEJOS[k]
