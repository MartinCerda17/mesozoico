import { CLASE, DORADO, PI, RAD, TAU, coloca, cos, limita, max, mezcla, min, pow, rampa, sin, suave } from './base.js'
import { lamina } from './hoja.js'
import { flor, petalo, pinta } from './flor.js'

// Catálogo de flores. Cada una es la lista de sus verticilos; 1 = ancho de la flor abierta.
const verde = ['#5b7d33', '#8bab52']
const capitulo = (rayo, disco, op = {}) => ({
  pie: { largo: 0.9, grueso: 0.022, col: '#6b8a3f' },
  receptaculo: { r: 0.15, alto: 0.1, y: -0.09, panza: 0.2, v: 1 },
  sepalos: { n: 10, vueltas: 2, largo: 0.17, ancho: 0.38, beta: [0.7, 1], col: verde, abre: [70, 84], radio: 0.1, sube: -0.05, cae: 0.1 },
  petalos: rayo,
  disco,
  ...op,
})
export const FLORES = {
  magnolia: {
    pie: { largo: 0.3, grueso: 0.03, col: '#7d7449' },
    petalos: [
      { n: 3, vueltas: 2, largo: 0.56, ancho: 0.62, beta: [1.15, 0.75], abre: [62, 38], cae: -0.25, copa: 0.5, pinta: pinta({ base: '#f3e6cf', punta: '#fffaf0', veta: 0.05 }), radio: 0.04 },
      { n: 3, largo: 0.5, ancho: 0.58, beta: [1.1, 0.8], abre: 76, cae: 0.12, copa: 0.45, giro: 60, pinta: pinta({ base: '#e9dcc0', punta: '#fffbf4', veta: 0.05 }), radio: 0.05, sube: -0.02 },
    ],
    estambres: { n: 70, espiral: true, radio: 0.075, largo: 0.06, abre: [35, 75], sube: 0.0, escalon: 0.06, col: '#d9b7a5', grueso: 0.008, antera: { largo: 0.05, grueso: 0.009, col: '#e8cfae' } },
    pistilo: { sube: 0.05, col: '#a9b45c', cono: { n: 46, alto: 0.17, r: 0.05, talla: 0.022 } },
  },
  nenufar: {
    petalos: [
      { n: 26, espiral: true, largo: 0.46, ancho: 0.3, beta: [1.0, 1.05], abre: [30, 82], talla: [0.72, 1.02], radio: [0.05, 0.075], escalon: 0.03, cae: -0.18, copa: 0.55, pinta: pinta({ base: '#f7dfe6', punta: '#fffdfb' }) },
    ],
    sepalos: { n: 4, largo: 0.47, ancho: 0.36, beta: [0.9, 0.95], col: ['#5d7434', '#a4a769'], abre: 88, radio: 0.07, sube: -0.02, cae: -0.1, copa: 0.3 },
    estambres: { n: 60, espiral: true, radio: 0.1, largo: 0.12, abre: [8, 48], col: '#f0b52c', grueso: 0.011, curva: -0.25, antera: { largo: 0.075, grueso: 0.01, col: '#f5c33a' }, sube: 0.02 },
    pistilo: { sube: 0.0, ovario: { r: 0.075, alto: 0.07, col: '#e6b33a' } },
  },
  // Williamsonia: la «flor» de las bennettitales, con brácteas alrededor de un cono.
  williamsonia: {
    petalos: [
      { n: 14, espiral: true, largo: 0.5, ancho: 0.27, beta: [0.8, 1.1], abre: [36, 82], talla: [0.72, 1], radio: 0.06, clase: CLASE.petalo, trans: 0.4, brillo: 0.2, cae: 0.05, copa: 0.4, pinta: pinta({ base: '#8f4d38', punta: '#e3b88c', veta: 0.12, orilla: '#f0d2a6' }) },
    ],
    pistilo: { sube: -0.01, col: '#c98f4e', cono: { n: 110, alto: 0.17, r: 0.12, talla: 0.02 } },
  },
  jacaranda: {
    pie: { largo: 0.25, grueso: 0.02, col: '#7d6a5c' },
    sepalos: { n: 5, largo: 0.09, ancho: 0.6, beta: [0.6, 1], col: ['#5d3f6b', '#7a568c'], abre: 14, radio: 0.05, sube: -0.03 },
    tubo: { largo: 0.62, radio: 0.05, boca: 0.21, curva: 1.5, pinta: (u, v) => rampa(['#7d63b0', '#8f7cc2', '#8674bd'], v) },
    petalos: { n: 5, largo: 0.27, ancho: 0.95, beta: [0.7, 0.6], abre: 66, radio: 0.2, sube: 0.6, cae: 0.55, onda: 0.09, pinta: pinta({ base: '#8472bd', punta: '#a99ad8', veta: 0.1 }) },
    estambres: { n: 4, largo: 0.5, abre: 7, sube: 0.12, col: '#efe9ff', antera: { largo: 0.07, col: '#f3e6b8' } },
    pistilo: { sube: 0.05, largo: 0.55, col: '#e9dcf5', estigma: { talla: 0.018 } },
  },
  cempasuchil: capitulo(
    { n: 170, espiral: true, largo: 0.3, ancho: 0.62, beta: [1.5, 0.35], abre: [8, 104], talla: [0.5, 1.08], radio: [0.0, 0.17], escalon: 0.2, cae: 0.45, onda: 0.13, pliegue: 0.35, muesca: 0.1, pasos: 5, cara: 4, pinta: pinta({ base: '#cf5c02', punta: '#f08205', garganta: '#a94402' }) },
    null,
    { receptaculo: { r: 0.17, alto: 0.24, y: -0.25, panza: 0.1, v: 1, col: '#6f8f3f' }, sepalos: null, pie: { largo: 1.1, grueso: 0.03, col: '#718c41' } },
  ),
  dalia: capitulo(
    { n: 120, espiral: true, largo: 0.4, ancho: 0.42, beta: [1.1, 0.8], abre: [6, 100], talla: [0.32, 1.08], radio: [0.0, 0.1], escalon: 0.16, cae: -0.15, copa: 0.9, pliegue: 0.1, pasos: 6, cara: 4, pinta: pinta({ base: '#7d0f3c', punta: '#d3245f', orilla: '#ea5c86' }) },
    null,
  ),
  daliaSilvestre: capitulo(
    { n: 8, largo: 0.42, ancho: 0.6, beta: [1.1, 0.6], abre: 84, radio: 0.09, cae: 0.12, onda: 0.05, copa: 0.2, pinta: pinta({ base: '#9d1530', punta: '#d3283d', veta: 0.1 }) },
    { n: 90, radio: 0.105, alto: 0.05, col: ['#8d5a10', '#e2a41c', '#f4c13a'], talla: 0.018 },
  ),
  girasol: capitulo(
    { n: 17, vueltas: 2, largo: 0.27, ancho: 0.36, beta: [0.8, 1.0], abre: [76, 90], radio: 0.24, cae: 0.18, onda: 0.05, pinta: pinta({ base: '#e08a07', punta: '#ffc31f', veta: 0.12 }) },
    { n: 620, radio: 0.26, alto: 0.035, col: ['#4b2d12', '#5a3413', '#8a5316', '#d39a22'], talla: 0.013, fondo: '#3a2411' },
    { sepalos: { n: 14, vueltas: 2, largo: 0.17, ancho: 0.5, beta: [0.6, 1.1], col: verde, abre: [88, 100], radio: 0.22, sube: -0.03, cae: 0.2 }, receptaculo: { r: 0.26, alto: 0.09, y: -0.075, v: 1 }, pie: { largo: 1.4, grueso: 0.035, col: '#7d9448' } },
  ),
  margarita: capitulo(
    { n: 21, largo: 0.33, ancho: 0.24, beta: [0.7, 0.5], abre: 86, radio: 0.13, cae: 0.15, pinta: pinta({ base: '#f0ecd8', punta: '#ffffff' }) },
    { n: 190, radio: 0.14, alto: 0.06, col: ['#c8860e', '#f2b61d', '#f8cf4c'], talla: 0.014 },
  ),
  rosa: {
    pie: { largo: 1, grueso: 0.03, col: '#6b8240' },
    receptaculo: { r: 0.07, alto: 0.12, y: -0.12, col: '#7a9447', v: 1 },
    sepalos: { n: 5, largo: 0.34, ancho: 0.26, beta: [0.6, 1.4], col: verde, abre: 112, radio: 0.05, sube: -0.02, cae: 0.5 },
    petalos: [{ n: 34, espiral: true, largo: 0.4, ancho: 0.98, beta: [0.95, 0.42], abre: [2, 74], talla: [0.6, 1.06], radio: [0.0, 0.05], escalon: 0.02, cae: 0.3, copa: 1.15, onda: 0.05, pasos: 9, cara: 7, pinta: pinta({ base: '#b31438', punta: '#e23a5c', veta: 0.05 }) }],
    estambres: { n: 26, espiral: true, radio: 0.03, largo: 0.12, abre: [5, 40], col: '#e8cf7a', antera: { largo: 0.02, col: '#d99e22' } },
  },
  tulipan: {
    pie: { largo: 1.5, grueso: 0.045, col: '#8aa65b' },
    petalos: [{ n: 3, vueltas: 2, largo: 0.78, ancho: 0.62, beta: [0.75, 0.62], abre: [13, 17], radio: 0.07, cae: -0.62, caeCerrada: -0.8, copa: 0.85, pasos: 10, cara: 6, pinta: pinta({ base: '#f3c338', punta: '#e23a2e', veta: 0.08, orilla: '#f2703f' }) }],
    estambres: { n: 6, largo: 0.24, abre: 12, radio: 0.04, col: '#3a2540', grueso: 0.016, antera: { largo: 0.13, grueso: 0.018, col: '#2a1a33' } },
    pistilo: { ovario: { r: 0.05, alto: 0.24, col: '#a9bd63' }, estigma: { n: 3, talla: 0.018, largo: 0.05, col: '#e3d38a' } },
  },
  hibisco: {
    pie: { largo: 0.4, grueso: 0.025 },
    sepalos: { n: 5, largo: 0.24, ancho: 0.42, beta: [0.6, 1.1], col: verde, abre: 78, radio: 0.03, copa: 0.4, sube: -0.05 },
    petalos: { n: 5, largo: 0.52, ancho: 0.95, beta: [1.25, 0.5], abre: 64, radio: 0.03, cae: 0.42, onda: 0.07, tuerce: 14, pasos: 10, cara: 7, pinta: pinta({ base: '#8a0d24', garganta: '#4d0616', punta: '#ea2f3d', veta: 0.16 }) },
    columna: { r: 0.034, boca: 0.021, alto: 0.47, col: '#e58d97' },
    estambres: { n: 54, espiral: true, radio: 0.026, largo: 0.062, abre: [58, 96], sube: 0.45, escalon: -0.22, curva: 0, col: '#f7d9d0', grueso: 0.0038, antera: { largo: 0.02, grueso: 0.0095, col: '#f2c531' } },
    pistilo: { largo: 0.56, grueso: 0.011, col: '#f0b7b0', estigma: { n: 5, talla: 0.012, largo: 0.05, col: '#c01e35' } },
  },
  pasiflora: {
    pie: { largo: 0.4, grueso: 0.018 },
    sepalos: { n: 5, largo: 0.45, ancho: 0.36, beta: [0.8, 0.8], abre: 88, radio: 0.04, giro: 36, sube: -0.012, pinta: pinta({ base: '#dfe8c8', punta: '#eef0e0' }), clase: CLASE.petalo, copa: 0.3 },
    petalos: { n: 5, largo: 0.44, ancho: 0.34, beta: [0.8, 0.75], abre: 86, radio: 0.04, copa: 0.3, pinta: pinta({ base: '#f1e9f3', punta: '#ffffff' }) },
    corona: { n: 84, vueltas: 2, largo: 0.36, col: ['#3d1550', '#5b2a86', '#f4eefc', '#6f55c9', '#5144b8'] },
    estambres: { n: 5, largo: 0.13, abre: 72, sube: 0.12, curva: 0.05, grueso: 0.013, col: '#a9b86a', antera: { largo: 0.11, grueso: 0.017, col: '#d9cf6c', cruza: true } },
    pistilo: { sube: 0.02, largo: 0.1, grueso: 0.02, col: '#a4b765', ovario: { r: 0.034, alto: 0.09, col: '#8fa858' }, estigma: { n: 3, talla: 0.014, largo: 0.13, col: '#7d2a4d' } },
  },
  amapola: {
    pie: { largo: 1.2, grueso: 0.018, col: '#7f9350' },
    petalos: [{ n: 2, vueltas: 2, largo: 0.48, ancho: 1.35, beta: [0.75, 0.38], abre: [56, 70], radio: 0.02, cae: 0.1, copa: 0.5, onda: 0.1, pasos: 9, cara: 8, trans: 0.95, pinta: pinta({ base: '#c51d12', garganta: '#2a0a14', punta: '#f0381c', veta: 0.12 }) }],
    estambres: { n: 60, espiral: true, radio: 0.05, largo: 0.12, abre: [18, 62], col: '#3b2440', antera: { largo: 0.03, grueso: 0.009, col: '#2d1c3a' } },
    pistilo: { ovario: { r: 0.055, alto: 0.1, col: '#9bab62' }, estigma: { talla: 0.05, col: '#6f5a52' } },
  },
  lirio: {
    pie: { largo: 0.6, grueso: 0.022, col: '#7d9a4a' },
    petalos: [{ n: 3, vueltas: 2, largo: 0.6, ancho: 0.32, beta: [0.95, 0.95], abre: [58, 50], radio: 0.025, cae: 0.85, copa: 0.25, onda: 0.04, pasos: 11, cara: 5, pinta: pinta({ base: '#f5b9c9', garganta: '#d8e0a0', punta: '#fbeff1', pecas: '#9b1f48', veta: 0.05 }) }],
    estambres: { n: 6, largo: 0.46, abre: 27, radio: 0.02, curva: 0.3, col: '#cfe0a3', grueso: 0.009, antera: { largo: 0.1, grueso: 0.014, col: '#a8481b', cruza: true } },
    pistilo: { largo: 0.54, grueso: 0.013, col: '#bcd08a', estigma: { talla: 0.024, col: '#7a3b52' } },
  },
  cerezo: {
    pie: { largo: 0.7, grueso: 0.015, col: '#7f8f4a' },
    sepalos: { n: 5, largo: 0.2, ancho: 0.45, beta: [0.6, 1], col: ['#8a4a4a', '#a8685c'], abre: 82, radio: 0.03, giro: 36, sube: -0.025 },
    petalos: { n: 5, largo: 0.45, ancho: 0.86, beta: [1.0, 0.45], abre: 72, radio: 0.03, cae: -0.12, copa: 0.45, muesca: 0.16, onda: 0.04, pinta: pinta({ base: '#ea7ba3', punta: '#fbd5e2', garganta: '#c93f6e' }) },
    estambres: { n: 26, largo: 0.25, abre: [12, 52], col: '#f9dbe3', grueso: 0.006, antera: { largo: 0.028, grueso: 0.011, col: '#e8b440' } },
    pistilo: { largo: 0.22, grueso: 0.009, col: '#d5dc98', estigma: { talla: 0.014 } },
  },
  manzano: {
    pie: { largo: 0.5, grueso: 0.016 },
    sepalos: { n: 5, largo: 0.2, ancho: 0.4, beta: [0.6, 1.1], col: verde, abre: 74, radio: 0.03, giro: 36 },
    petalos: { n: 5, largo: 0.45, ancho: 0.78, beta: [1.05, 0.5], abre: 72, radio: 0.035, cae: -0.1, copa: 0.5, onda: 0.05, pinta: pinta({ base: '#fff9f7', punta: '#fbe2e8', orilla: '#f3b9c9' }) },
    estambres: { n: 20, largo: 0.2, abre: [14, 44], col: '#fbf7e2', grueso: 0.007, antera: { largo: 0.035, grueso: 0.013, col: '#efc64a' } },
    pistilo: { largo: 0.17, col: '#d5dc98', estigma: { n: 5, talla: 0.008, largo: 0.03, col: '#cbd488' } },
  },
  azahar: {
    pie: { largo: 0.35, grueso: 0.02 },
    sepalos: { n: 5, largo: 0.1, ancho: 0.8, beta: [0.6, 0.8], col: verde, abre: 92, radio: 0.04, sube: -0.03, cae: -0.5 },
    petalos: { n: 5, largo: 0.5, ancho: 0.36, beta: [0.75, 0.85], abre: 76, radio: 0.045, cae: 0.4, copa: 0.4, brillo: 0.5, pinta: pinta({ base: '#fbf8ea', punta: '#ffffff' }) },
    estambres: { n: 20, largo: 0.22, abre: 14, radio: 0.05, col: '#ffffff', grueso: 0.013, curva: 0, antera: { largo: 0.055, grueso: 0.016, col: '#f0b92c' } },
    pistilo: { ovario: { r: 0.045, alto: 0.08, col: '#9cb95a' }, largo: 0.16, grueso: 0.02, col: '#e6e9b5', estigma: { talla: 0.036, col: '#e8c63c' } },
  },
  framboyan: {
    pie: { largo: 0.5, grueso: 0.02, col: '#a4453a' },
    sepalos: { n: 5, largo: 0.3, ancho: 0.34, beta: [0.7, 1], abre: 96, radio: 0.03, giro: 36, cae: 0.4, col: ['#b3372c', '#8f2a26'] },
    petalos: { n: 5, largo: 0.5, ancho: 0.72, beta: [2.4, 0.45], abre: 76, radio: 0.03, cae: 0.2, onda: 0.11, colores: [{ base: '#f0a56a', punta: '#f7cfa2', veta: 0.4, pecas: '#c8230f' }, { base: '#cc1d08', punta: '#ea3b17' }, { base: '#cc1d08', punta: '#ea3b17' }, { base: '#c01605', punta: '#e23110' }, { base: '#cc1d08', punta: '#ea3b17' }] },
    estambres: { n: 10, largo: 0.42, abre: [24, 42], curva: 0.35, col: '#d6402e', grueso: 0.009, antera: { largo: 0.04, col: '#5a2a20' } },
    pistilo: { largo: 0.4, grueso: 0.012, col: '#b8c26a', estigma: { talla: 0.012 } },
  },
  bugambilia: {
    petalos: { n: 3, largo: 0.52, ancho: 0.78, beta: [0.62, 0.85], abre: 38, radio: 0.02, cae: 0.2, copa: 0.35, clase: CLASE.hoja, trans: 0.95, brillo: 0.15, pinta: pinta({ base: '#c21a78', punta: '#ea4bb0', veta: 0.04 }) },
    florecitas: { n: 3, largo: 0.34, radio: 0.014, boca: 0.052, col: ['#d98aa8', '#fdf6e3'] },
  },
  nochebuena: {
    petalos: [
      { n: 7, vueltas: 2, largo: 0.52, ancho: 0.44, beta: [0.95, 1.15], abre: [70, 88], talla: [0.66, 1], radio: 0.05, cae: 0.24, clase: CLASE.hoja, trans: 0.6, brillo: 0.3, onda: 0.05, pinta: pinta({ base: '#b30c1c', punta: '#e01f2b' }) },
    ],
    disco: { n: 14, radio: 0.09, alto: 0.03, col: ['#f0c030', '#a4b33a', '#c9a62c'], talla: 0.036, fondo: '#6f8f3a' },
  },
  alcatraz: { especial: 'alcatraz' },
  paraiso: { especial: 'paraiso' },
  orquidea: { especial: 'orquidea' },
  // Flor de legumbre: estandarte, dos alas y una quilla que guarda los estambres.
  frijol: { especial: 'papilionada', caliz: '#7f9a4e', bandera: { largo: 0.5, ancho: 1.1, base: '#c9a6dc', punta: '#f1e6f6', veta: 0.18, abre: 62 }, alas: { largo: 0.42, ancho: 0.62, base: '#b58ad0', punta: '#dcc3ea' }, quilla: '#e8dcef' },
  colorin: { especial: 'papilionada', caliz: '#7a3b2c', bandera: { largo: 1.05, ancho: 0.24, base: '#b8140f', punta: '#e8341f', veta: 0.1, abre: 12, copa: 1.5 }, alas: { largo: 0.16, ancho: 0.5, base: '#c9584a', punta: '#e08a78' }, quilla: '#d98a7c', corta: 0.42 },
  cactus: {
    receptaculo: { r: 0.11, alto: 0.2, y: -0.18, col: '#6f8a4a', v: 1 },
    petalos: [{ n: 30, espiral: true, largo: 0.44, ancho: 0.32, beta: [1.2, 0.6], abre: [26, 74], talla: [0.75, 1.05], radio: 0.05, escalon: 0.03, cae: 0.12, copa: 0.4, brillo: 0.5, pinta: pinta({ base: '#f0a01e', punta: '#ffd53a', garganta: '#d9661a' }) }],
    estambres: { n: 80, espiral: true, radio: 0.07, largo: 0.16, abre: [4, 40], col: '#f8e7a0', grueso: 0.005, antera: { largo: 0.022, grueso: 0.009, col: '#f3cf45' } },
    pistilo: { largo: 0.24, grueso: 0.016, col: '#d8dc8a', estigma: { n: 7, talla: 0.013, largo: 0.05, col: '#8fb24a' } },
  },
  saguaro: {
    receptaculo: { r: 0.12, alto: 0.34, y: -0.3, col: '#7f9455', v: 1 },
    petalos: [{ n: 34, espiral: true, largo: 0.36, ancho: 0.42, beta: [1.1, 0.5], abre: [50, 98], talla: [0.85, 1.05], radio: 0.12, escalon: 0.02, cae: 0.3, copa: 0.25, brillo: 0.4, pinta: pinta({ base: '#f1edd0', punta: '#ffffff' }) }],
    estambres: { n: 120, espiral: true, radio: 0.13, largo: 0.11, abre: [2, 30], col: '#fbf3c6', grueso: 0.005, antera: { largo: 0.02, grueso: 0.009, col: '#f0cf52' } },
    pistilo: { largo: 0.2, grueso: 0.018, col: '#dfe0a0', estigma: { n: 9, talla: 0.012, largo: 0.05, col: '#c8d489' } },
  },
  calabaza: {
    pie: { largo: 0.4, grueso: 0.035 },
    sepalos: { n: 5, largo: 0.28, ancho: 0.16, beta: [0.6, 1.4], col: verde, abre: 38, radio: 0.05 },
    petalos: { n: 5, largo: 0.62, ancho: 0.8, beta: [0.55, 0.85], abre: 34, radio: 0.05, cae: 0.7, copa: 0.55, onda: 0.07, pasos: 10, cara: 6, pinta: pinta({ base: '#e9a21a', punta: '#ffc52c', veta: 0.15, garganta: '#b9b53a' }) },
    estambres: { n: 3, largo: 0.2, abre: 3, col: '#f2d27a', grueso: 0.026, antera: { largo: 0.13, grueso: 0.036, col: '#f0a71c' } },
  },
  jitomate: {
    pie: { largo: 0.5, grueso: 0.022 },
    sepalos: { n: 5, largo: 0.4, ancho: 0.18, beta: [0.6, 1.3], col: verde, abre: 97, radio: 0.03, giro: 36, cae: 0.2, sube: -0.025 },
    petalos: { n: 5, largo: 0.48, ancho: 0.34, beta: [0.6, 1.2], abre: 92, radio: 0.03, cae: 0.5, pinta: pinta({ base: '#f0c01c', punta: '#ffdd3c' }) },
    estambres: { n: 6, largo: 0.05, abre: 2, radio: 0.028, col: '#f5cf30', grueso: 0.02, antera: { largo: 0.28, grueso: 0.026, col: '#f3b71c' }, sube: 0.08, curva: 0 },
    pistilo: { largo: 0.3, grueso: 0.008, col: '#a7bf58', estigma: { talla: 0.014, col: '#7f9d3a' } },
  },
  papa: {
    pie: { largo: 0.5, grueso: 0.022 },
    sepalos: { n: 5, largo: 0.26, ancho: 0.2, beta: [0.6, 1.3], col: verde, abre: 92, radio: 0.03, giro: 36, sube: -0.03 },
    petalos: { n: 5, largo: 0.44, ancho: 1.0, beta: [0.6, 0.7], abre: 84, radio: 0.02, cae: 0.12, pliegue: 0.2, pinta: pinta({ base: '#cfc6ea', punta: '#a892d6', garganta: '#e9e6c2' }) },
    estambres: { n: 5, largo: 0.05, abre: 3, radio: 0.03, col: '#e9b41c', grueso: 0.02, antera: { largo: 0.2, grueso: 0.034, col: '#f0a91a' }, sube: 0.06, curva: 0 },
    pistilo: { largo: 0.27, grueso: 0.01, col: '#a7bf58', estigma: { talla: 0.016, col: '#6f9133' } },
  },
  fresa: {
    pie: { largo: 0.6, grueso: 0.018 },
    sepalos: { n: 10, largo: 0.3, ancho: 0.34, beta: [0.6, 1.1], col: verde, abre: 86, radio: 0.05 },
    petalos: { n: 5, largo: 0.36, ancho: 0.98, beta: [0.95, 0.4], abre: 82, radio: 0.12, copa: 0.35, pinta: pinta({ base: '#f6f3dc', punta: '#ffffff' }) },
    estambres: { n: 22, largo: 0.09, abre: [30, 60], radio: 0.11, col: '#f3e39a', antera: { largo: 0.035, grueso: 0.014, col: '#e9b22c' } },
    pistilo: { col: '#d9d35a', cono: { n: 90, alto: 0.1, r: 0.09, talla: 0.012 } },
  },
  // ---------- Árboles y cultivos de flor discreta ----------
  ceiba: {
    pie: { largo: 0.35, grueso: 0.03, col: '#7d7a45' },
    sepalos: { n: 5, largo: 0.2, ancho: 0.72, beta: [0.5, 0.6], col: ['#6f7a3c', '#9aa35c'], abre: 20, radio: 0.055, copa: 0.5 },
    petalos: { n: 5, largo: 0.54, ancho: 0.36, beta: [1.1, 0.7], abre: 68, radio: 0.04, cae: 0.4, copa: 0.35, brillo: 0.15, pinta: pinta({ base: '#f3e2bd', punta: '#eab0b4', veta: 0.08 }) },
    estambres: { n: 5, largo: 0.46, abre: [22, 28], col: '#f3e9cf', grueso: 0.014, curva: 0.08, antera: { largo: 0.08, grueso: 0.022, col: '#d99f3a', cruza: true } },
    pistilo: { ovario: { r: 0.04, alto: 0.07 }, largo: 0.44, grueso: 0.012, col: '#ead9a8', estigma: { talla: 0.022, col: '#e08a9a' } },
  },
  cacao: {
    pie: { largo: 0.55, grueso: 0.018, col: '#c98f7d' },
    sepalos: { n: 5, giro: 36, largo: 0.5, ancho: 0.3, beta: [0.7, 1.2], col: ['#f3d9d2', '#e9b7b4'], clase: CLASE.petalo, trans: 0.8, abre: 88, radio: 0.04, cae: 0.12 },
    petalos: { n: 5, largo: 0.3, ancho: 0.42, beta: [0.9, 0.5], abre: 44, radio: 0.06, cae: 1.0, copa: 1.1, pinta: pinta({ base: '#8d2f45', punta: '#f2d98a', garganta: '#b5405a' }) },
    estambres: { n: 5, giro: 36, largo: 0.32, abre: 7, radio: 0.05, col: '#8d1d3a', grueso: 0.014, antera: { largo: 0.03, grueso: 0.006, col: '#7d1c34' } },
    pistilo: { ovario: { r: 0.035, alto: 0.07, col: '#e9e0b8' }, largo: 0.1, grueso: 0.01, estigma: { n: 5, talla: 0.007, largo: 0.03, col: '#f4efd8' } },
  },
  palma: {
    petalos: [
      { n: 3, largo: 0.15, ancho: 0.85, beta: [0.6, 0.6], abre: 46, radio: 0.06, brillo: 0.5, copa: 0.4, pinta: pinta({ base: '#cfc489', punta: '#e8dfae' }) },
      { n: 3, giro: 60, largo: 0.5, ancho: 0.46, beta: [0.7, 0.8], abre: 58, radio: 0.05, brillo: 0.6, cae: -0.1, copa: 0.35, pinta: pinta({ base: '#dccf8b', punta: '#f6efc9' }) },
    ],
    estambres: { n: 6, largo: 0.2, abre: 26, col: '#f3ecc9', grueso: 0.014, antera: { largo: 0.16, grueso: 0.022, col: '#e7c257' } },
    pistilo: { ovario: { r: 0.03, alto: 0.05 }, largo: 0.04, estigma: { n: 3, talla: 0.008, largo: 0.03, col: '#cfd08a' } },
  },
  mangle: {
    pie: { largo: 0.5, grueso: 0.03, col: '#8a9a55' },
    sepalos: { n: 4, largo: 0.46, ancho: 0.36, beta: [0.6, 1.2], col: ['#d2c97e', '#efe6a9'], abre: 72, radio: 0.06, cae: 0.1, brillo: 0.6 },
    petalos: { n: 4, giro: 45, largo: 0.34, ancho: 0.2, beta: [0.7, 1], abre: 62, radio: 0.05, cae: 0.5, copa: 0.6, onda: 0.08, pinta: pinta({ base: '#f4efdb', punta: '#e9ddc0' }) },
    estambres: { n: 8, largo: 0.1, abre: 26, radio: 0.05, col: '#f2ebc8', antera: { largo: 0.13, grueso: 0.02, col: '#e6c25a' } },
    pistilo: { ovario: { r: 0.055, alto: 0.08, col: '#b9bf6a' }, largo: 0.12, estigma: { n: 2, talla: 0.01, largo: 0.03, col: '#8f9a4a' } },
  },
  platano: {
    receptaculo: { r: 0.06, alto: 0.44, y: -0.42, col: '#a9bf66', v: 4 },
    petalos: [
      { n: 5, largo: 0.46, ancho: 0.32, beta: [0.35, 0.5], abre: 9, radio: 0.055, cae: 0.5, copa: 0.5, pinta: pinta({ base: '#f3ecc6', punta: '#f0a83a' }) },
      { n: 1, giro: 180, largo: 0.32, ancho: 0.72, beta: [0.6, 0.6], abre: 24, radio: 0.09, copa: 0.5, trans: 1, brillo: 0.6, pinta: pinta({ base: '#fbf7ea', punta: '#ffffff' }) },
    ],
    estambres: { n: 5, largo: 0.4, abre: 6, radio: 0.035, col: '#f5eed2', antera: { largo: 0.14, grueso: 0.014, col: '#c99a6a' } },
    pistilo: { largo: 0.46, grueso: 0.022, col: '#f6efcf', estigma: { talla: 0.045, col: '#e9c95a' } },
  },
  pina: {
    receptaculo: { r: 0.13, alto: 0.24, y: -0.2, col: '#b5693f', v: 4 },
    sepalos: { n: 3, largo: 0.24, ancho: 0.8, beta: [0.6, 0.9], col: ['#b84a3c', '#e08a6a'], abre: 24, radio: 0.09, copa: 0.5 },
    petalos: { n: 3, giro: 60, largo: 0.64, ancho: 0.34, beta: [0.6, 0.7], abre: 20, radio: 0.045, cae: 0.6, copa: 0.7, pinta: pinta({ base: '#f3eef6', punta: '#6a3fa8' }) },
    estambres: { n: 6, largo: 0.4, abre: 7, col: '#f0e9f2', antera: { largo: 0.07, grueso: 0.013, col: '#e9d08a' } },
    pistilo: { largo: 0.46, grueso: 0.012, col: '#efe8f3', estigma: { n: 3, talla: 0.008, largo: 0.04, col: '#b9a2da' } },
  },
  maguey: {
    receptaculo: { r: 0.075, alto: 0.48, y: -0.46, col: '#8fa35a', v: 4 },
    petalos: { n: 6, largo: 0.34, ancho: 0.3, beta: [0.5, 0.7], abre: 16, radio: 0.055, copa: 0.6, cae: 0.1, pinta: pinta({ base: '#b9bf5a', punta: '#efcf4a' }) },
    estambres: { n: 6, largo: 0.78, abre: 15, radio: 0.04, col: '#e9d77a', grueso: 0.013, curva: 0.06, antera: { largo: 0.2, grueso: 0.018, col: '#e6b02c', cruza: true } },
    pistilo: { largo: 0.7, grueso: 0.016, col: '#cfd07a', estigma: { talla: 0.022, col: '#e3d99a' } },
  },
  arce: {
    pie: { largo: 0.9, grueso: 0.011, col: '#b9b56a' },
    sepalos: { n: 5, largo: 0.3, ancho: 0.62, beta: [0.6, 0.7], col: ['#c9c45e', '#e6df8a'], clase: CLASE.petalo, trans: 0.8, abre: 26, radio: 0.06, copa: 0.4 },
    estambres: { n: 8, largo: 0.42, abre: [10, 26], col: '#e9e4a9', grueso: 0.009, antera: { largo: 0.07, grueso: 0.018, col: '#d9a92c' } },
    pistilo: { ovario: { r: 0.05, alto: 0.07, col: '#a3ae55' }, largo: 0.16, grueso: 0.01, estigma: { n: 2, talla: 0.008, largo: 0.1, col: '#d8d08a' } },
  },
  baobab: {
    pie: { largo: 0.6, grueso: 0.035, col: '#7f8a55' },
    sepalos: { n: 5, largo: 0.46, ancho: 0.44, beta: [0.6, 0.8], col: ['#6f7f4a', '#cdbf95'], abre: 122, radio: 0.06, cae: 0.5, copa: 0.2 },
    petalos: { n: 5, giro: 36, largo: 0.52, ancho: 0.88, beta: [0.9, 0.5], abre: 98, radio: 0.05, cae: 0.35, copa: 0.3, onda: 0.07, pinta: pinta({ base: '#efe8d0', punta: '#fffdf4' }) },
    columna: { r: 0.05, boca: 0.075, alto: 0.26, col: '#f4eed6' },
    estambres: { n: 170, espiral: true, radio: 0.075, sube: 0.24, largo: 0.2, abre: [4, 98], col: '#fbf6e2', grueso: 0.005, antera: { largo: 0.022, grueso: 0.009, col: '#e3b95a' } },
    pistilo: { largo: 0.66, grueso: 0.012, col: '#f0ead0', estigma: { n: 7, talla: 0.009, largo: 0.05, col: '#e9dfb6' } },
  },
  chile: {
    pie: { largo: 0.5, grueso: 0.026 },
    sepalos: { n: 5, largo: 0.14, ancho: 0.7, beta: [0.5, 0.8], col: verde, abre: 98, radio: 0.045, giro: 36, sube: -0.035, cae: 0.7 },
    petalos: { n: 5, largo: 0.48, ancho: 0.46, beta: [0.55, 1.0], abre: 84, radio: 0.03, cae: 0.25, pliegue: 0.12, pinta: pinta({ base: '#f6f5e2', punta: '#ffffff', garganta: '#dfe6b0' }) },
    estambres: { n: 5, largo: 0.1, abre: 22, radio: 0.04, col: '#eee9dc', grueso: 0.012, antera: { largo: 0.13, grueso: 0.028, col: '#6f7fb0' } },
    pistilo: { ovario: { r: 0.05, alto: 0.09 }, largo: 0.16, grueso: 0.012, col: '#dfe3ae', estigma: { talla: 0.02, col: '#9cab4a' } },
  },
  aguacate: {
    pie: { largo: 0.35, grueso: 0.026, col: '#a3b06a' },
    petalos: { n: 3, vueltas: 2, largo: 0.46, ancho: 0.42, beta: [0.7, 0.85], abre: 72, radio: 0.05, cae: 0.12, copa: 0.3, pinta: pinta({ base: '#b9c46a', punta: '#e6e8a9' }) },
    estambres: { n: 9, largo: 0.24, abre: [14, 44], radio: 0.05, col: '#e3e3a4', grueso: 0.012, antera: { largo: 0.075, grueso: 0.02, col: '#e0b03a' } },
    pistilo: { ovario: { r: 0.055, alto: 0.1, col: '#a9bd5e' }, largo: 0.15, grueso: 0.012, estigma: { talla: 0.02, col: '#f1ecc2' } },
  },
  mango: {
    pie: { largo: 0.4, grueso: 0.022, col: '#c08a6a' },
    sepalos: { n: 5, giro: 36, largo: 0.24, ancho: 0.6, beta: [0.6, 0.9], col: ['#a9b05a', '#d8d08a'], abre: 78, radio: 0.05 },
    petalos: { n: 5, largo: 0.46, ancho: 0.42, beta: [0.9, 0.8], abre: 74, radio: 0.05, cae: 0.45, copa: 0.25, pinta: pinta({ base: '#e9b04a', punta: '#fbf0d8', veta: 0.3, garganta: '#d9793a' }) },
    estambres: { n: 1, giro: 20, largo: 0.26, abre: 22, col: '#f0d9d0', grueso: 0.014, antera: { largo: 0.07, grueso: 0.03, col: '#b03a5a' } },
    pistilo: { ovario: { r: 0.085, alto: 0.12, col: '#c9cf5e' }, largo: 0.17, grueso: 0.012, estigma: { talla: 0.012, col: '#efe9b0' } },
  },
  // ---------- Las que llegaron después ----------
  lobelia: {
    pie: { largo: 0.3, grueso: 0.018, col: '#7a4a3a' },
    receptaculo: { r: 0.075, alto: 0.14, y: -0.12, col: '#7f8f4a', v: 1 },
    sepalos: { n: 5, largo: 0.3, ancho: 0.14, beta: [0.5, 1.3], col: ['#6d7f3c', '#a8604a'], abre: 34, radio: 0.06 },
    tubo: { largo: 0.44, radio: 0.05, boca: 0.085, curva: 1.6, pinta: (u, v) => rampa(['#9d0f18', '#cf1620', '#e0202a'], v) },
    // Tres lóbulos anchos abajo, donde nadie se posa, y dos angostos arriba.
    petalos: [[0, 0.44, 0.44, 72], [46, 0.42, 0.42, 74], [-46, 0.42, 0.42, 74], [138, 0.4, 0.17, 84], [222, 0.4, 0.17, 84]].map(([giro, largo, ancho, abre]) => ({ n: 1, suelto: 0, giro, largo, ancho, beta: [0.8, 0.9], abre, radio: 0.07, sube: 0.4, cae: 0.35, copa: 0.2, pinta: pinta({ base: '#b80f1c', punta: '#ee2430', veta: 0.08 }) })),
    columna: { r: 0.022, boca: 0.024, alto: 0.84, col: '#c81420' },
    estambres: { n: 5, largo: 0.05, abre: 12, radio: 0.02, sube: 0.82, curva: -0.2, col: '#8d939c', grueso: 0.014, antera: { largo: 0.09, grueso: 0.02, col: '#7d858f' } },
    pistilo: { largo: 0.93, grueso: 0.01, col: '#e0626a', estigma: { n: 2, talla: 0.014, largo: 0.03, col: '#f0a9a4' } },
  },
  madrono: {
    pie: { largo: 0.4, grueso: 0.035, col: '#b5654a' },
    sepalos: { n: 5, largo: 0.18, ancho: 0.7, beta: [0.6, 0.8], col: ['#b98a6a', '#d9c2a0'], abre: 60, radio: 0.08, sube: -0.02 },
    // Corola en forma de olla: la abeja se cuelga de ella.
    tubo: { largo: 0.72, radio: 0.31, boca: 0.13, curva: 3, panza: 0.62, pasos: 14, pinta: (u, v) => rampa(['#e3c3b0', '#efe0d0', '#f1e4d6', '#e6b8ac'], v) },
    petalos: { n: 5, largo: 0.17, ancho: 0.85, beta: [0.8, 0.5], abre: 84, radio: 0.12, sube: 0.71, cae: 0.7, pinta: pinta({ base: '#e6b8ac', punta: '#f1ddd2' }) },
    estambres: { n: 10, largo: 0.3, abre: 14, radio: 0.09, col: '#f4ecd8', grueso: 0.018, antera: { largo: 0.09, grueso: 0.028, col: '#a8452c' } },
    pistilo: { ovario: { r: 0.09, alto: 0.16, col: '#9db35a' }, largo: 0.42, grueso: 0.018, estigma: { talla: 0.03, col: '#c9c06a' } },
  },
  cafe: {
    pie: { largo: 0.2, grueso: 0.024 },
    receptaculo: { r: 0.05, alto: 0.1, y: -0.08, col: '#7d9a4a', v: 4 },
    sepalos: { n: 5, largo: 0.06, ancho: 0.8, beta: [0.6, 0.8], col: verde, abre: 60, radio: 0.04 },
    tubo: { largo: 0.36, radio: 0.032, boca: 0.055, curva: 2, col: '#fbf9f0' },
    petalos: { n: 5, largo: 0.46, ancho: 0.32, beta: [0.8, 0.9], abre: 80, radio: 0.045, sube: 0.35, cae: 0.35, copa: 0.25, tuerce: 12, brillo: 0.4, pinta: pinta({ base: '#ece9da', punta: '#f6f4ec' }) },
    estambres: { n: 5, giro: 36, largo: 0.1, abre: 40, radio: 0.05, sube: 0.36, col: '#ffffff', grueso: 0.01, antera: { largo: 0.17, grueso: 0.013, col: '#e3cf9a' } },
    pistilo: { largo: 0.62, grueso: 0.012, col: '#f6f2dc', estigma: { n: 2, talla: 0.01, largo: 0.07, col: '#f4efd2' } },
  },
  vainilla: { especial: 'orquidea', angosta: 0.62, tinte: { base: '#b9cc78', punta: '#e3eab0', veta: 0.08 }, labelo: { base: '#e6cf4e', garganta: '#f0b92c', punta: '#f0eec0', veta: 0.12, orilla: '#f7f4d0' } },
  ocotillo: {
    pie: { largo: 0.2, grueso: 0.022, col: '#a84a32' },
    sepalos: { n: 5, largo: 0.24, ancho: 0.8, beta: [0.7, 0.6], col: ['#a8382a', '#d9705a'], abre: 10, radio: 0.08, copa: 0.6 },
    tubo: { largo: 0.72, radio: 0.09, boca: 0.13, curva: 1.4, pinta: (u, v) => rampa(['#d9381a', '#e8421c', '#f05a24'], v) },
    petalos: { n: 5, largo: 0.2, ancho: 0.8, beta: [0.8, 0.6], abre: 112, radio: 0.12, sube: 0.7, cae: 0.7, pinta: pinta({ base: '#e8421c', punta: '#f5713a' }) },
    estambres: { n: 14, largo: 0.9, abre: [4, 12], radio: 0.06, sube: 0.2, curva: 0.03, col: '#e8563a', grueso: 0.009, antera: { largo: 0.08, grueso: 0.02, col: '#efc23c' } },
    pistilo: { largo: 1.0, grueso: 0.009, col: '#e9a08a', estigma: { n: 3, talla: 0.01, largo: 0.06, col: '#e9c9a0' } },
  },
  sabila: {
    pie: { largo: 0.2, grueso: 0.026, col: '#a9a95a' },
    petalos: { n: 3, vueltas: 2, largo: 0.82, ancho: 0.2, beta: [0.5, 0.7], abre: [5, 8], radio: 0.09, copa: 0.7, cae: 0.12, pinta: pinta({ base: '#f0b52c', punta: '#f6dc5c', veta: 0.14, orilla: '#dfe08a' }) },
    estambres: { n: 6, largo: 0.92, abre: 4, radio: 0.035, curva: 0.02, col: '#f3e9a8', grueso: 0.012, antera: { largo: 0.08, grueso: 0.024, col: '#d9791f' } },
    pistilo: { ovario: { r: 0.05, alto: 0.2, col: '#a9b85a' }, largo: 0.78, grueso: 0.012, col: '#f0e6a0', estigma: { talla: 0.018, col: '#f4e9a0' } },
  },
  cazahuate: {
    pie: { largo: 0.3, grueso: 0.024, col: '#9aa06a' },
    sepalos: { n: 5, largo: 0.2, ancho: 0.7, beta: [0.7, 0.6], col: ['#7d8a4e', '#b5b98a'], abre: 16, radio: 0.05, copa: 0.5 },
    // Cinco pétalos soldados en un embudo.
    tubo: { largo: 0.42, radio: 0.05, boca: 0.2, curva: 2.4, pinta: (u, v) => rampa(['#c9c694', '#dcd9bc', '#e6e3d2'], v) },
    petalos: { n: 5, largo: 0.36, ancho: 1.28, beta: [0.55, 0.42], abre: 72, radio: 0.18, sube: 0.4, cae: 0.3, onda: 0.05, muesca: 0.06, pinta: pinta({ base: '#dfdcc8', punta: '#f1efe6', veta: 0.08 }) },
    estambres: { n: 5, largo: 0.36, abre: 12, radio: 0.03, col: '#f6f2e2', grueso: 0.011, antera: { largo: 0.08, grueso: 0.018, col: '#efe3b0' } },
    pistilo: { largo: 0.46, grueso: 0.011, col: '#f3efd8', estigma: { n: 2, talla: 0.024, largo: 0.02, col: '#f0ead0' } },
  },
  plumeria: {
    pie: { largo: 0.35, grueso: 0.024, col: '#b5705a' },
    sepalos: { n: 5, largo: 0.06, ancho: 0.8, beta: [0.6, 0.8], col: ['#a8604a', '#c98a6a'], abre: 40, radio: 0.04 },
    tubo: { largo: 0.24, radio: 0.032, boca: 0.055, curva: 1.4, pinta: (u, v) => rampa(['#e9a08a', '#f3c9a0'], v) },
    // Los pétalos se tuercen en rehilete.
    petalos: { n: 5, suelto: 0, largo: 0.5, ancho: 0.62, beta: [0.9, 0.62], abre: 70, radio: 0.04, sube: 0.22, cae: 0.3, copa: 0.18, tuerce: 24, brillo: 0.35, pasos: 10, cara: 6, pinta: pinta({ base: '#f7b91e', garganta: '#f0940f', punta: '#fdf6f2', orilla: '#f08fae' }) },
  },
  camelia: {
    sepalos: { n: 6, largo: 0.17, ancho: 0.95, beta: [0.9, 0.5], col: ['#6f8a3c', '#a5ab6a'], abre: 60, radio: 0.05, sube: -0.04, copa: 0.5 },
    petalos: { n: 6, largo: 0.52, ancho: 0.98, beta: [0.85, 0.42], abre: 58, radio: 0.05, cae: 0.12, copa: 0.55, muesca: 0.1, onda: 0.04, pasos: 10, cara: 7, brillo: 0.4, pinta: pinta({ base: '#a80f24', punta: '#dc2440', veta: 0.08 }) },
    columna: { r: 0.09, boca: 0.105, alto: 0.2, col: '#f6ead0' },
    estambres: { n: 90, espiral: true, radio: 0.1, sube: 0.19, largo: 0.1, abre: [0, 26], curva: 0, col: '#f9f0d6', grueso: 0.007, antera: { largo: 0.035, grueso: 0.014, col: '#f0b41c' } },
    pistilo: { ovario: { r: 0.05, alto: 0.1 }, largo: 0.22, grueso: 0.014, estigma: { n: 3, talla: 0.01, largo: 0.05, col: '#e3e0a0' } },
  },
  mirasol: capitulo(
    { n: 8, largo: 0.42, ancho: 0.72, beta: [0.8, 0.32], abre: 84, radio: 0.08, cae: 0.12, muesca: 0.1, pliegue: 0.16, onda: 0.04, pasos: 9, cara: 6, pinta: pinta({ base: '#c2328a', punta: '#ee86c4', veta: 0.2, garganta: '#96206a' }) },
    { n: 90, radio: 0.1, alto: 0.05, col: ['#b5760e', '#eab020', '#f8cf3c'], talla: 0.018 },
    { pie: { largo: 1.3, grueso: 0.014, col: '#7d9a4a' }, receptaculo: { r: 0.09, alto: 0.07, y: -0.06, panza: 0.2, v: 1 } },
  ),
  mirasolBlanco: capitulo(
    { n: 8, largo: 0.42, ancho: 0.72, beta: [0.8, 0.32], abre: 84, radio: 0.08, cae: 0.12, muesca: 0.1, pliegue: 0.16, onda: 0.04, pasos: 9, cara: 6, pinta: pinta({ base: '#f3e3ee', punta: '#ffffff', veta: 0.08 }) },
    { n: 90, radio: 0.1, alto: 0.05, col: ['#b5760e', '#eab020', '#f8cf3c'], talla: 0.018 },
  ),
  tigridia: {
    pie: { largo: 0.5, grueso: 0.026, col: '#7f9a4a' },
    petalos: [
      { n: 3, suelto: 0, largo: 0.54, ancho: 0.86, beta: [0.5, 0.55], abre: 74, radio: 0.03, cae: 0.55, copa: 0.45, pasos: 12, cara: 8, pinta: pinta({ base: '#f0a83e', garganta: '#f3e6a8', punta: '#de1c16', pecas: '#9c0f1a' }) },
      { n: 3, suelto: 0, giro: 60, largo: 0.27, ancho: 0.8, beta: [0.6, 0.7], abre: 60, radio: 0.03, cae: 0.7, copa: 0.5, pasos: 8, cara: 6, pinta: pinta({ base: '#f6e6a4', punta: '#f0b93a', pecas: '#9d1220' }) },
    ],
    columna: { r: 0.02, boca: 0.022, alto: 0.4, col: '#e8705a' },
    estambres: { n: 3, largo: 0.05, abre: 24, radio: 0.02, sube: 0.38, col: '#e8705a', grueso: 0.014, antera: { largo: 0.16, grueso: 0.018, col: '#f0c22c' } },
    pistilo: { largo: 0.44, grueso: 0.01, col: '#e9a08a', estigma: { n: 6, talla: 0.008, largo: 0.07, col: '#e8563a' } },
  },
  tejocote: {
    pie: { largo: 0.45, grueso: 0.02 },
    sepalos: { n: 5, giro: 36, largo: 0.2, ancho: 0.42, beta: [0.6, 1.1], col: verde, abre: 80, radio: 0.06 },
    petalos: { n: 5, largo: 0.42, ancho: 1.0, beta: [0.95, 0.42], abre: 76, radio: 0.06, cae: -0.08, copa: 0.5, onda: 0.05, pinta: pinta({ base: '#f6f2e2', punta: '#ffffff' }) },
    estambres: { n: 18, largo: 0.26, abre: [22, 52], radio: 0.06, col: '#fbf7e6', grueso: 0.009, antera: { largo: 0.045, grueso: 0.018, col: '#d97a8a' } },
    pistilo: { ovario: { r: 0.08, alto: 0.07 }, largo: 0.14, grueso: 0.014, estigma: { n: 4, talla: 0.012, largo: 0.04, col: '#cbd488' } },
  },
  // Amentos: espigas de flores sin pétalos que sueltan su polen al viento. A un lado, una flor femenina.
  sauce: { especial: 'amento', largo: 0.86, n: 120, radio: 0.05, bractea: ['#6d6a4a', '#d9dcc0'], pelo: true, filamento: 0.13, anteras: 2, antera: '#f0c52e', hembra: 2, sube: true },
  encino: { especial: 'amento', largo: 1.05, n: 34, radio: 0.02, bractea: ['#8f8a4a', '#c9c06a'], filamento: 0.05, anteras: 6, antera: '#e3c04a', hembra: 3 },
  abedul: { especial: 'amento', largo: 0.95, n: 130, radio: 0.05, bractea: ['#8a6a3a', '#c9a85a'], filamento: 0.05, anteras: 3, antera: '#edc93e', hembra: 2 },
  liquidambar: { especial: 'amento', sube: true, largo: 0.62, n: 90, radio: 0.075, bractea: ['#8a9a4a', '#c9c86a'], filamento: 0.035, anteras: 2, antera: '#d9b23a', hembra: 14 },
  amaranto: { especial: 'amento', sube: true, largo: 0.95, n: 170, radio: 0.1, bractea: ['#8d1248', '#d62f74'], filamento: 0.03, anteras: 1, antera: '#ecc84a', hembra: 3 },
  tule: { especial: 'tule' },
  lavanda: { especial: 'labiada' },
  maiz: { especial: 'espiguilla' },
  zanahoria: { especial: 'umbela', rayos: 24, flores: 19 },
}
// Formas que no siguen la simetría de los verticilos.
export const ESPECIAL = {
  // Muchas flores en un eje que cuelga. Sin pétalos: el viento no necesita anuncios.
  amento(M, r, abre, f) {
    const s = f.sube ? 1 : -1, y0 = f.sube ? -0.4 : 0.5, x0 = -0.2, eje = (t) => [x0 + 0.05 * sin(t * 3), y0 + s * f.largo * t, 0.04 * sin(t * 2.2)]
    M.verticilo = 0
    M.tubo([-0.14, 0, 0.3, 0.65, 1].map((t) => [...eje(t), mezcla(0.016, 0.006, max(0, t))]), 6, { col: '#8a8a4e', dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
    for (let i = 0; i < f.n; i++) {
      const t = (i + 0.5) / f.n, a = i * DORADO, o = eje(t), k = sin(PI * mezcla(0.12, 0.94, t)), R = f.radio * (0.7 + 0.3 * k), d = [cos(a), s * 0.35, sin(a)], p = [o[0] + d[0] * R * 0.4, o[1], o[2] + d[2] * R * 0.4]
      M.verticilo = 1
      for (let j = 0; j < (f.n < 60 ? 5 : 1); j++) { const b = a + (f.n < 60 ? (j / 5) * TAU : 0), e = f.n < 60 ? [d[0] + cos(b) * 0.7, d[1] + 0.4, d[2] + sin(b) * 0.7] : d; M.con(coloca(p, e, 0, 1), () => lamina(M, { largo: f.n < 60 ? 0.045 : 0.062 + f.radio * 0.3, ancho: 0.8, beta: [0.6, 0.7], cae: 0.2, copa: 0.5, pasos: 4, cara: 2, clase: CLASE.seco, trans: 0.3, col: f.bractea }, r)) }
      if (f.pelo) for (let j = 0; j < 3; j++) { const g = [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5]; M.tubo([[...p, 0.0016], [p[0] + (d[0] + g[0]) * 0.1, p[1] + (d[1] + g[1]) * 0.1, p[2] + (d[2] + g[2]) * 0.1, 0.0007]], 3, { col: '#f4f3e6', dat: [CLASE.petalo, 0.9, 0.2, r()] }) }
      M.verticilo = 3
      for (let j = 0; j < f.anteras; j++) {
        const b = ((j + 0.5) / f.anteras - 0.5) * (f.anteras > 3 ? TAU : 0.9), e = [d[0] * cos(b * 0.6) - d[2] * sin(b), d[1] + sin(b * 1.7) * 0.4, d[2] * cos(b * 0.6) + d[0] * sin(b)], l = f.filamento * mezcla(0.25, 1, abre) * mezcla(0.8, 1.1, r()), q = [p[0] + e[0] * (l + R * 0.6), p[1] + e[1] * l, p[2] + e[2] * (l + R * 0.6)]
        M.tubo([[...p, 0.0028], [...q, 0.002]], 3, { col: '#f1ecc0', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
        M.con(coloca(q, e, 0, [0.011, 0.015, 0.011]), () => M.esfera(1, 5, { col: f.antera, dat: [CLASE.polen, 0.1, 0.2, r()] }))
      }
    }
    // Flor femenina, ampliada.
    const X = 0.32, Y = -0.12
    M.verticilo = 0
    M.tubo([[X, Y - 0.34, 0, 0.018], [X, Y - 0.08, 0, 0.022]], 7, { col: '#8a9a55', dat: [CLASE.tallo, 0.2, 0.4, 0.5] })
    M.verticilo = 1
    for (let i = 0; i < 9; i++) { const a = i * DORADO; M.con(coloca([X + cos(a) * 0.03, Y - 0.1 + i * 0.006, sin(a) * 0.03], [cos(a) * 0.6, 1, sin(a) * 0.6], 0, 1), () => lamina(M, { largo: 0.15, ancho: 0.7, beta: [0.6, 0.8], cae: -0.2, copa: 0.5, pasos: 6, cara: 3, col: ['#7d8a44', '#b9b872'] }, r)) }
    M.verticilo = 4
    M.con(coloca([X, Y - 0.08, 0]), () => M.torno(14, 8, (v) => [0.062 * pow(sin(PI * mezcla(0.06, 0.96, v)), 0.8), v * 0.2], { col: '#9db35a', dat: [CLASE.piel, 0.3, 0.45, 0.5] }))
    for (let i = 0; i < f.hembra; i++) { const a = (i / f.hembra) * TAU + 0.4; M.tubo([[X, Y + 0.1, 0, 0.012], [X + cos(a) * 0.04, Y + 0.17, sin(a) * 0.04, 0.012], [X + cos(a) * 0.1, Y + 0.2, sin(a) * 0.1, 0.007]], 6, { col: '#b8455a', dat: [CLASE.polen, 0.2, 0.4, 0.5] }) }
  },
  // Tule: arriba las flores masculinas, abajo las femeninas y un tramo de tallo vacío entre las dos.
  tule(M, r, abre) {
    const eje = (y) => [0.02 * sin(y * 3), y, 0]
    M.verticilo = 0
    M.tubo([-0.9, -0.5, 0, 0.5, 0.98].map((y) => [...eje(y), mezcla(0.026, 0.01, (y + 0.9) / 1.9)]), 8, { col: '#8a9a52', dat: [CLASE.tallo, 0.2, 0.4, 0.5] })
    for (const [v, y0, y1, R, n, c] of [[4, -0.55, 0.12, 0.085, 420, ['#6f4a22', '#9a6a34', '#b98a4c']], [3, 0.26, 0.92, 0.05, 260, ['#c98f1c', '#ecbc34', '#f6d862']]]) {
      M.verticilo = v
      M.torno(14, 8, (t) => [R * 0.8 * pow(sin(PI * mezcla(0.03, 0.97, t)), 0.25), mezcla(y0, y1, t)], { col: c[0], dat: [CLASE.polen, 0.1, 0.2, 0.5] })
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, a = i * DORADO, p = eje(mezcla(y0, y1, t)), q = R * pow(sin(PI * mezcla(0.03, 0.97, t)), 0.25), l = v === 3 ? 0.05 * abre : 0.016
        M.tubo([[p[0] + cos(a) * q * 0.7, p[1], sin(a) * q * 0.7, 0.004], [p[0] + cos(a) * (q + l * 0.7), p[1] + 0.006, sin(a) * (q + l * 0.7), v === 3 ? 0.007 : 0.005], [p[0] + cos(a) * (q + l), p[1] + 0.01, sin(a) * (q + l), 0.002]], 3, { col: rampa(c, r()), dat: [CLASE.polen, 0.15, 0.2, r()] })
      }
    }
  },
  // Lavanda y parientes: una corola de dos labios, pista de aterrizaje para abejas.
  labiada(M, r, abre) {
    M.verticilo = 0
    M.tubo([[0, -0.62, 0, 0.02], [0, -0.42, 0, 0.026]], 7, { col: '#8d9a72', dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
    M.verticilo = 1
    M.torno(26, 9, (v, a) => [mezcla(0.045, 0.115, pow(sin(PI * mezcla(0.1, 0.8, v)), 0.8)) * (1 + 0.07 * cos(a * 13)), -0.44 + v * 0.46 + 0.02 * pow(v, 6) * cos(a * 5)], { col: (u, v) => rampa(['#8d9a86', '#7d6f9c', '#6a4f96'], v), dat: [CLASE.hoja, 0.3, 0.2, 0.5] })
    M.verticilo = 2
    M.torno(18, 8, (v) => [mezcla(0.05, 0.11, pow(v, 2)) * mezcla(0.8, 1, abre), -0.1 + v * 0.36], { col: ['#8a74c4', '#a592dc'][0], dat: [CLASE.petalo, 0.8, 0.25, 0.5] })
    const c = pinta({ base: '#8468c2', punta: '#b7a4ea', garganta: '#6a4aa8' })
    for (const [g, l, w] of [[62, 0.27, 0.8], [118, 0.27, 0.8], [206, 0.2, 0.8], [270, 0.22, 0.86], [334, 0.2, 0.8]]) M.con(petalo(g * RAD, mezcla(6, g < 180 ? 52 : 76, abre) * RAD, 0.09, 0.25, 1), () => lamina(M, { largo: l, ancho: w, beta: [0.7, 0.45], cae: 0.3, copa: 0.2, onda: 0.05, pasos: 9, cara: 6, clase: CLASE.petalo, trans: 0.8, varia: 0.02, pinta: c }, r))
    M.verticilo = 3
    for (const [g, y] of [[230, 0.17], [310, 0.17], [215, 0.12], [325, 0.12]]) { const a = g * RAD; M.tubo([[cos(a) * 0.05, 0.02, sin(a) * 0.05, 0.006], [cos(a) * 0.05, y, sin(a) * 0.05, 0.005], [cos(a) * 0.02, y + 0.09, sin(a) * 0.03, 0.005]], 5, { col: '#e9e2f4', dat: [CLASE.petalo, 0.5, 0.2, 0.5] }); M.con(coloca([cos(a) * 0.02, y + 0.1, sin(a) * 0.03]), () => M.esfera(0.018, 7, { col: '#e6b84a', dat: [CLASE.polen, 0.1, 0.2, r()] })) }
    M.verticilo = 4
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; M.con(coloca([cos(a) * 0.026, -0.36, sin(a) * 0.026], [0, 1, 0], 0, [0.022, 0.036, 0.022]), () => M.esfera(1, 8, { col: '#7f9a4a', dat: [CLASE.piel, 0.2, 0.4, 0.5] })) }
    M.tubo([[0, -0.36, 0, 0.007], [0, 0.05, 0, 0.006], [0, 0.2, -0.01, 0.008]], 6, { col: '#d9cfe9', dat: [CLASE.piel, 0.3, 0.4, 0.5] })
  },
  // Maíz: a la izquierda, dos flores masculinas de la espiga; a la derecha, una femenina con su cabello.
  espiguilla(M, r, abre) {
    const x = -0.26
    M.verticilo = 0
    M.tubo([[x - 0.02, -0.62, 0, 0.018], [x, -0.18, 0, 0.02]], 6, { col: '#9aa860', dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
    M.verticilo = 1
    for (const s of [-1, 1]) for (const [l, w, g, k] of [[0.62, 0.36, 24, 0], [0.5, 0.34, 12, 0.04]]) M.con(coloca([x + s * (0.02 + k), -0.18, 0], [s * sin(mezcla(4, g, abre) * RAD), cos(g * RAD), 0], s * PI * 0.5, 1), () => lamina(M, { largo: l, ancho: w, beta: [0.6, 0.9], cae: 0.06, copa: 0.8, pasos: 14, cara: 6, clase: CLASE.paralela, trans: 0.6, varia: 0.02, col: k ? ['#d6d59a', '#efe9c0'] : ['#8a9a52', '#a8705a'] }, r))
    M.verticilo = 3
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3, l = mezcla(0.1, 0.44, abre) * mezcla(0.85, 1.1, r()), e = [x + cos(a) * 0.26 * abre, 0.24 - l * 0.55, sin(a) * 0.2 * abre + 0.05]
      M.tubo([[x, 0.05, 0, 0.004], [x + cos(a) * 0.09, 0.27 + 0.04 * abre, sin(a) * 0.08, 0.004], [...e, 0.003]], 4, { col: '#f3efd8', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
      M.tubo([[e[0], e[1], e[2], 0.008], [e[0], e[1] - 0.05, e[2], 0.024], [e[0], e[1] - 0.2, e[2], 0.024], [e[0], e[1] - 0.24, e[2], 0.007]], 7, { col: ['#e6c04a', '#c98a5a'][i % 2], dat: [CLASE.polen, 0.1, 0.25, r()] })
    }
    const X = 0.34
    M.verticilo = 1
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; M.con(coloca([X + cos(a) * 0.05, -0.42, sin(a) * 0.05], [cos(a) * 0.7, 1, sin(a) * 0.7], 0, 1), () => lamina(M, { largo: 0.2, ancho: 0.8, beta: [0.6, 0.6], cae: -0.1, copa: 0.6, pasos: 6, cara: 3, clase: CLASE.paralela, trans: 0.8, col: ['#e6e3b4', '#f6f2d4'] }, r)) }
    M.verticilo = 4
    M.con(coloca([X, -0.3, 0], [0, 1, 0], 0, [0.13, 0.16, 0.12]), () => M.esfera(1, 18, { col: (u, v) => rampa(['#d7dc8a', '#f3eeb4', '#f7f2cc'], v), dat: [CLASE.piel, 0.4, 0.6, 0.5] }))
    M.tubo([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map((t) => [X + 0.1 * sin(t * 4.4), -0.18 + 0.86 * t - 0.16 * t * t * t, 0.1 * sin(t * 3), mezcla(0.012, 0.005, t)]), 6, { col: (u, v) => rampa(['#e3e6a0', '#e9c9a0', '#b3543a'], v), dat: [CLASE.petalo, 0.7, 0.4, 0.5] })
    for (let i = 0; i < 46; i++) { const t = mezcla(0.35, 1, i / 46), a = i * DORADO, p = [X + 0.1 * sin(t * 4.4), -0.18 + 0.86 * t - 0.16 * t * t * t, 0.1 * sin(t * 3)]; M.tubo([[...p, 0.0018], [p[0] + cos(a) * 0.035, p[1] + 0.012, p[2] + sin(a) * 0.035, 0.0007]], 3, { col: '#d99a72', dat: [CLASE.petalo, 0.8, 0.3, r()] }) }
  },
  // Umbela: muchos rayos iguales, cada uno con su ramito de florecitas.
  umbela(M, r, abre, f) {
    M.verticilo = 0
    M.tubo([[0, -0.72, 0, 0.026], [0, -0.3, 0, 0.022], [0, -0.05, 0, 0.026]], 8, { col: '#7f9a4e', dat: [CLASE.tallo, 0.2, 0.3, 0.5] })
    M.verticilo = 1
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; for (const g of [-0.5, 0, 0.5]) M.con(coloca([0, -0.05, 0], [cos(a + g * 0.5) * 1.2, 0.1, sin(a + g * 0.5) * 1.2], 0, 1), () => lamina(M, { largo: g ? 0.2 : 0.3, ancho: 0.06, beta: [0.5, 1], cae: 0.5, pasos: 6, cara: 2, col: verde }, r)) }
    for (let i = 0; i < f.rayos; i++) {
      const t = (i + 0.5) / f.rayos, a = i * DORADO, w = mezcla(0.16, 0.62, abre) * pow(t, 0.55), l = mezcla(0.4, 0.5, t), d = [cos(a) * w, 0.9 - w * 0.45, sin(a) * w], e = d.map((x, k) => x * l / Math.hypot(...d) * 1.12 + (k === 1 ? -0.05 : 0))
      M.verticilo = 0
      M.tubo([[0, -0.05, 0, 0.007], [e[0] * 0.55, e[1] * 0.45, e[2] * 0.55, 0.0055], [...e, 0.006]], 4, { col: '#8fa85a', dat: [CLASE.tallo, 0.3, 0.3, 0.5] })
      for (let j = 0; j < f.flores; j++) {
        const u = Math.sqrt((j + 0.5) / f.flores), b = j * DORADO, q = [e[0] + cos(b) * u * 0.085 * mezcla(0.6, 1, abre), e[1] + 0.055 - u * u * 0.02, e[2] + sin(b) * u * 0.085 * mezcla(0.6, 1, abre)]
        M.verticilo = 0
        M.tubo([[...e, 0.0022], [q[0], q[1] - 0.004, q[2], 0.0022]], 3, { col: '#a9bb72', dat: [CLASE.tallo, 0.3, 0.2, 0.5] })
        M.verticilo = 2
        const oscura = i === 0 && j === 0
        for (let k = 0; k < 5; k++) { const c = (k / 5) * TAU + b; M.con(coloca(q, [cos(c) + d[0] * 0.5, 0.35, sin(c) + d[2] * 0.5], 0, 1), () => lamina(M, { largo: 0.024 * mezcla(0.5, 1, abre), ancho: 0.95, beta: [0.9, 0.4], cae: 0.2, pasos: 3, cara: 2, clase: CLASE.petalo, trans: 0.8, varia: 0.2, col: oscura ? ['#5a1030', '#7d1c48'] : ['#f3f1df', '#ffffff'] }, r)) }
        M.verticilo = 3
        M.con(coloca([q[0], q[1] + 0.01, q[2]]), () => M.esfera(0.006, 4, { col: '#e3dc9a', dat: [CLASE.polen, 0.1, 0.2, r()] }))
      }
    }
  },
  alcatraz(M, r, abre) {
    M.verticilo = 0
    M.tubo([[0, -1.2, 0, 0.045], [0, -0.5, 0, 0.044], [0, -0.05, 0, 0.05]], 9, { col: '#7f9f52', dat: [CLASE.tallo, 0.3, 0.5, 0.5] })
    // Espata: una sola bráctea enrollada en embudo.
    M.verticilo = 2
    M.parche(40, 16, (u, v) => {
      const a = (u - 0.5) * TAU * 1.12,
        k = pow(cos((u - 0.5) * PI), 2),
        R = mezcla(0.045, mezcla(0.16, 0.44, abre) * (0.72 + 0.35 * k), pow(v, 1.35)) * (1 - 0.1 * Math.abs(u - 0.5)),
        y = -0.05 + v * (0.62 + 0.34 * k) - pow(v, 5) * (0.3 - 0.06 * k) * abre,
        cola = pow(v, 7) * pow(k, 12) * 0.2
      return [sin(a) * R, y + cola * 0.35, -cos(a) * (R + cola)].map((x, i) => (i === 2 ? -x : x))
    }, { dat: [CLASE.petalo, 0.7, 0.45, 0.4], col: (u, v) => rampa(['#a9c07a', '#eef0dc', '#fffdf6', '#fffefa'], pow(v, 0.7)) })
    M.verticilo = 3
    M.torno(12, 16, (v) => [0.042 * pow(sin(PI * mezcla(0.1, 0.97, v)), 0.4), 0.02 + v * 0.58], { col: '#f0b51c', dat: [CLASE.polen, 0.1, 0.25, 0.5] })
  },
  paraiso(M, r, abre) {
    M.verticilo = 0
    M.tubo([[0, -1.3, 0, 0.04], [0, -0.3, 0, 0.036], [0.02, -0.02, 0, 0.034]], 8, { col: '#76954c', dat: [CLASE.tallo, 0.2, 0.4, 0.5] })
    // Espata en forma de pico.
    M.verticilo = 1
    M.parche(10, 16, (u, v) => {
      const a = (u - 0.5) * PI * 1.35,
        R = 0.07 * pow(sin(PI * mezcla(0.12, 1, v)), 0.55)
      return [v * 0.95 - 0.06, -0.01 + sin(v * 1.9) * 0.1 - R * cos(a) * 0.9, sin(a) * R]
    }, { dat: [CLASE.paralela, 0.3, 0.55, 0.4], col: (u, v) => rampa(['#6f8f4b', '#7f9150', '#a5524b', '#8d3f55'], limita(v * 0.8 + Math.abs(u - 0.5) * 0.7)) })
    for (let i = 0; i < 4; i++) {
      const x = 0.08 + i * 0.09,
        g = mezcla(8, 58, i / 3) * abre
      for (const s of [-1, 0, 1]) {
        M.verticilo = 2
        M.con(coloca([x, 0.07, 0], [sin((g + (s ? 0 : 16)) * RAD) * -0.7 + 0.25, cos(g * RAD), s * 0.26], 0, 1), () => lamina(M, { largo: 0.62, ancho: 0.17, beta: [0.7, 1.1], cae: 0.12, copa: 0.5, clase: CLASE.petalo, trans: 0.8, varia: 0.1, pinta: pinta({ base: '#f06a10', punta: '#ffab1c' }) }, r))
      }
      M.verticilo = 3
      M.con(coloca([x + 0.02, 0.08, 0], [sin((g + 34) * RAD) + 0.15, cos((g + 34) * RAD), 0], PI / 2, 1), () => lamina(M, { largo: 0.44, ancho: 0.24, beta: [0.45, 1.6], cae: 0.05, clase: CLASE.petalo, brillo: 0.5, trans: 0.3, pinta: pinta({ base: '#2b2f9c', punta: '#4a63e0' }) }, r))
    }
  },
  papilionada(M, r, abre, f) {
    const b = f.bandera, k = f.corta ?? 1, t = (g) => mezcla(14, g, abre) * RAD
    M.verticilo = 0
    M.tubo([[0, -0.62, -0.2, 0.016], [0, -0.3, -0.1, 0.017], [0, -0.05, -0.04, 0.026]], 7, { col: '#7d9350', dat: [CLASE.tallo, 0.2, 0.4, 0.5] })
    // Cinco sépalos unidos en una copa.
    M.verticilo = 1
    M.con(coloca([0, -0.04, -0.06], [0, 0.35, 1]), () => M.torno(20, 7, (v, a) => [0.025 + 0.085 * pow(v, 0.55), v * (0.17 + 0.05 * pow(0.5 + 0.5 * cos(a * 5), 2))], { col: f.caliz, dat: [CLASE.hoja, 0.3, 0.35, 0.5] }))
    const hoja = (dir, l, w, q, op = {}) => M.con(coloca([0, 0, 0.05], dir, op.g || 0), () => lamina(M, { largo: l, ancho: w, beta: [0.8, 0.6], cae: 0.18, copa: 0.3, clase: CLASE.petalo, trans: 0.8, varia: 0.03, pasos: 12, cara: 8, pinta: pinta(q), ...op }, r))
    M.verticilo = 2
    hoja([0, cos(t(30)) * 0.6 + sin(t(b.abre)) * 0.7, cos(t(b.abre))], b.largo, b.ancho, b, { muesca: 0.1, copa: b.copa ?? 0.25, cae: -0.3 })
    for (const s of [-1, 1]) hoja([s * mezcla(0.1, 0.5, abre), 0.02, 1], f.alas.largo, f.alas.ancho, f.alas, { g: s * 1.1, beta: [1.1, 0.5], cae: 0.1 })
    // Quilla: dos pétalos soldados, con forma de barquito.
    M.tubo([[0, -0.03, 0.07, 0.02], [0, -0.075, 0.17 * k + 0.03, 0.05 * k + 0.012], [0, -0.05, 0.29 * k + 0.03, 0.055 * k + 0.01], [0, 0.03, 0.37 * k + 0.03, 0.032 * k + 0.006], [0, 0.1 * k, 0.39 * k + 0.03, 0.006]], 12, { col: f.quilla, dat: [CLASE.petalo, 0.8, 0.3, 0.5] })
    // Diez estambres: nueve unidos por la base y uno suelto.
    M.verticilo = 3
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU, d = i ? 0.014 : 0.03, x = cos(a) * d, y = i ? sin(a) * d : 0.032, L = f.corta ? 0.62 : 0.33
      M.tubo([[x, y - 0.03, 0.06, 0.006], [x, y - 0.04, L * 0.55, 0.005], [x * 1.4, y + 0.02 + r() * 0.03, L, 0.004]], 5, { col: '#f4eed2', dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
      M.tubo([[x * 1.4, y + 0.02, L - 0.01, 0.004], [x * 1.4, y + 0.04, L + 0.02, 0.011], [x * 1.4, y + 0.05, L + 0.045, 0.003]], 5, { col: '#e0a92e', dat: [CLASE.polen, 0.1, 0.2, r()] })
    }
    M.verticilo = 4
    const L = f.corta ? 0.7 : 0.36
    M.tubo([[0, -0.03, 0.06, 0.008], [0, -0.035, L * 0.3, 0.017], [0, -0.03, L * 0.62, 0.013], [0, 0.0, L * 0.85, 0.006], [0, 0.07, L, 0.005]], 7, { col: '#8fae55', dat: [CLASE.piel, 0.3, 0.4, 0.5] })
    M.con(coloca([0, 0.075, L]), () => M.esfera(0.012, 8, { col: '#e8dd9a', dat: [CLASE.polen, 0.1, 0.5, 0.5] }))
  },
  orquidea(M, r, abre, f) {
    const t = (g) => mezcla(10, g, abre) * RAD,
      fina = f.angosta ?? 1,
      c = pinta(f.tinte || { base: '#e9c2ea', punta: '#c986d6', veta: 0.16 })
    M.verticilo = 0
    M.tubo([[0, -0.1, -0.5, 0.014], [0, -0.04, -0.2, 0.016], [0, 0, 0, 0.026]], 7, { col: '#8a9a5a', dat: [CLASE.tallo, 0.2, 0.4, 0.5] })
    // Mira hacia +Z: tres sépalos, dos pétalos y un labelo.
    const hoja = (ang, l, w, op = {}) => M.con(coloca([0, 0, 0], [sin(ang * RAD) * sin(t(86)), cos(ang * RAD) * sin(t(86)), cos(t(86))], 0, 1).multiply(coloca([0, 0, 0], [0, 1, 0], op.g || 0)), () => lamina(M, { largo: l, ancho: w * fina, beta: [0.95, 0.85], cae: 0.12, copa: 0.2, clase: CLASE.petalo, trans: 0.8, varia: 0.03, pinta: c, pasos: 9, cara: 6, ...op }, r))
    M.verticilo = 1
    hoja(0, 0.5, 0.36)
    hoja(126, 0.48, 0.38)
    hoja(-126, 0.48, 0.38)
    M.verticilo = 2
    hoja(68, 0.5, 0.78, { beta: [0.9, 0.55], onda: 0.06 })
    hoja(-68, 0.5, 0.78, { beta: [0.9, 0.55], onda: 0.06 })
    const L = pinta(f.labelo || { base: '#f2b434', garganta: '#f6d25c', punta: '#8d1c78', veta: 0.25, orilla: '#b13a96' })
    M.con(coloca([0, -0.02, 0.05], [0, -0.75, 0.62], 0, 1), () => lamina(M, { largo: 0.4, ancho: 0.95, beta: [0.9, 0.5], cae: 0.6, copa: 0.9, onda: 0.12, muesca: 0.12, clase: CLASE.petalo, trans: 0.7, varia: 0.02, pinta: L, pasos: 10, cara: 8 }, r))
    M.verticilo = 4
    M.tubo([[0, 0, 0.01, 0.03], [0, 0.03, 0.09, 0.036], [0, 0.02, 0.15, 0.03], [0, 0.0, 0.17, 0.01]], 9, { col: '#f7eef4', dat: [CLASE.petalo, 0.5, 0.4, 0.5] })
  },
}
export function dibujaFlor(M, id, r, op = {}) {
  const f = typeof id === 'string' ? FLORES[id] : id
  if (f.especial) {
    ESPECIAL[f.especial](M, r, op.abre ?? 1, f)
    M.verticilo = 0
    return M
  }
  flor(M, f, r, op)
  if (f.corona) {
    // Corona de filamentos de la flor de la pasión.
    const q = f.corona
    M.verticilo = 2
    for (let k = 0; k < q.vueltas; k++)
      for (let i = 0; i < q.n / (op.fino < 0.6 ? 2 : 1); i++) {
        const a = (i / (q.n / (op.fino < 0.6 ? 2 : 1))) * TAU + k * 0.03,
          l = q.largo * (k ? 0.62 : 1) * mezcla(0.92, 1.05, r()) * mezcla(0.4, 1, op.abre ?? 1),
          z = r() * 0.05,
          P = [0, 0.3, 0.55, 0.8, 1].map((t) => [cos(a + z * t) * (0.06 + l * t), 0.015 + k * 0.02 + sin(t * PI * 0.8) * 0.045, sin(a + z * t) * (0.06 + l * t), mezcla(0.0062, 0.003, t)])
        M.tubo(P, 4, { col: (u, v) => rampa(q.col, v), dat: [CLASE.petalo, 0.4, 0.2, 0.5] })
      }
    M.verticilo = 0
  }
  if (f.florecitas) {
    const q = f.florecitas
    M.verticilo = 3
    for (let i = 0; i < q.n; i++) {
      const a = (i / q.n) * TAU + 0.3
      M.con(coloca([cos(a) * 0.05, 0.02, sin(a) * 0.05], [cos(a) * 0.2, 1, sin(a) * 0.2]), () => {
        M.torno(8, 6, (v) => [v < 0.9 ? mezcla(q.radio, q.radio * 1.5, v) : q.boca, v * q.largo], { col: (u, v) => rampa(q.col, pow(v, 2)), dat: [CLASE.petalo, 0.5, 0.2, 0.5] })
      })
    }
    M.verticilo = 0
  }
  return M
}
// Dibujo para una carta que mira de frente: la flor llena el cuadro.
export const carta = (id, k = 0.94, op = {}) => (M, r) => M.con(coloca([0, 0, 0], [0, 1, 0], 0, k), () => dibujaFlor(M, id, r, { sinPie: true, fino: 0.8, ...op }))
