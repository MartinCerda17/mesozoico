import { CLASE, DORADO, PI, TAU, abs, coloca, cos, floor, funde, limita, max, mezcla, min, pow, rampa, round, sin, sqrt, suave } from './base.js'
import { lamina } from './hoja.js'

// Frutos armados por capas, como se ven al partirlos. Miden una unidad de alto y cuelgan de [0, .5, 0].
// talla = largo real en metros. capas: de afuera hacia adentro; q es hasta dónde llega cada una (1 = la piel).
const liso = [CLASE.piel, 0.1, 0.75, 0.5],
  opaco = [CLASE.piel, 0.05, 0.35, 0.5],
  jugo = [CLASE.piel, 0.5, 0.65, 0.4],
  lena = [CLASE.tallo, 0, 0.25, 0.5]
// Cuerpo que gira: ancho w, llenura e, hundimiento donde se une al tallo y en la punta, costillas.
const bulto = ({ w = 0.9, e = 1, hunde = 0, punta = 0, hombro = 0, n = 0, hondo = 0.1, cintura = 0 }) => (v, a) => {
  const s = sin(PI * limita(v)),
    r = w * 0.5 * pow(max(0, s), e) * (1 + hombro * (v - 0.5) * 2) * (1 - cintura * pow(sin(PI * limita(v * 1.5 - 0.55)), 2)) * (n ? 1 - hondo * (1 - pow(abs(sin((a * n) / 2)), 0.7)) : 1)
  return [r, -0.5 * cos(PI * v) - (v > 0.5 ? hunde : -punta) * Math.exp(-pow(r / (w * 0.17), 2))]
}
const pinton = (a, b, c = 0.5) => (u, v) => funde(a, b, limita(c + 0.42 * sin(u * TAU + 0.6) + (v - 0.5) * 0.7))
// Cápsula de «n» cámaras vista por fuera y cortada a lo ancho.
function capsula(n, talla, piel, grano, op) {
  return { tipo: 'Cápsula', talla, n, hondo: 0.26, piel: (u, v) => funde(rampa(piel, limita(v * 0.8 + 0.1)), '#3d3320', 0.55 * pow(1 - abs(sin(u * PI * n)), 6)), dat: opaco, corte: 'ancho', gajos: n, capas: [['Pericarpio', 1, piel[1]], [n + ' cámaras con semillas', 0.86, ['#e3dcb0', '#f0e9c6']]], pared: piel[2], centro: 0.1, ancha: 0.12, semillas: { n: op.pocas ? 3 : op.fino ? 220 : 42, r: op.pocas ? [0.45, 0.45] : [0.22, 0.74], a: op.pocas ? 0.12 : op.fino ? 0.008 : 0.034, b: op.pocas ? 0.12 : op.fino ? 0.011 : 0.028, col: grano }, ...op }
}
export const FRUTOS = {
  mango: { tipo: 'Drupa', talla: 0.12, w: 0.72, e: 0.86, hombro: 0.12, chata: 0.8, piel: pinton('#e0a526', '#c4452c', 0.42), dat: liso, corte: 'largo', capas: [['Exocarpo', 1, '#c9632b'], ['Mesocarpo', 0.95, ['#f6a21d', '#ffb93b']], ['Endocarpo (hueso)', { x: 0, y: -0.01, a: 0.15, b: 0.36 }, '#d9bd86'], ['Semilla', { x: 0, y: 0, a: 0.085, b: 0.26 }, '#efe3c6']] },
  aguacate: { tipo: 'Baya de una semilla', talla: 0.12, w: 0.66, e: 0.8, hombro: -0.34, piel: ['#1d2a15', '#33401f'], dat: opaco, corte: 'largo', capas: [['Exocarpo', 1, '#243017'], ['Mesocarpo', 0.95, ['#ecdf7c', '#b9c653']], ['Semilla', { x: 0, y: -0.16, a: 0.185, b: 0.205, sale: 0.17 }, '#7a4a2b']] },
  manzana: { tipo: 'Pomo', talla: 0.08, w: 1.08, e: 0.72, hunde: 0.17, punta: 0.09, hombro: 0.1, piel: (u, v) => funde('#a8121a', '#dfae48', limita(0.62 * pow(0.5 + 0.5 * sin(u * TAU + 0.6), 3) + 0.16 * pow(0.5 + 0.5 * sin(u * 90), 2))), dat: liso, corte: 'largo', capas: [['Exocarpo', 1, '#b8222a'], ['Hipantio (lo que se come)', 0.965, ['#fbf3d9', '#f3e6b8']], ['Mesocarpo', 0.4, '#efe0ae'], ['Endocarpo (corazón)', 0.3, '#dfcb90']], semillas: { en: [[-0.075, 0], [0.075, 0]], a: 0.036, b: 0.07, col: '#4c2817' } },
  naranja: { tipo: 'Hesperidio', talla: 0.08, w: 1, e: 1, hunde: 0.03, piel: ['#ec7a12', '#f79a24'], dat: [CLASE.piel, 0.1, 0.55, 0.9], corte: 'ancho', gajos: 10, capas: [['Exocarpo (flavedo)', 1, '#ef8a1c'], ['Mesocarpo (albedo)', 0.94, '#fbf3df'], ['Endocarpo: gajos con jugo', 0.84, ['#f58a17', '#ffb443']]], pared: '#fdeecb', centro: 0.11 },
  jitomate: { tipo: 'Baya', talla: 0.07, w: 1.12, e: 0.8, hunde: 0.1, punta: 0.03, n: 5, hondo: 0.05, piel: ['#c4160f', '#e8391f'], dat: liso, corte: 'ancho', gajos: 5, capas: [['Exocarpo', 1, '#c4190f'], ['Mesocarpo', 0.965, ['#e2442a', '#ec6a45']], ['Lóculos con semillas', 0.76, ['#d9531f', '#e88a35']]], pared: '#ee7853', ancha: 0.17, centro: 0.3, semillas: { gajo: 3, r: [0.44, 0.62], a: 0.028, b: 0.042, col: '#f0d9a0' }, caliz: 5 },
  chile: { tipo: 'Baya hueca', talla: 0.1, w: 0.36, e: 0.62, hombro: 0.5, punta: -0.02, piel: ['#2f6a22', '#3f8a2c', '#b3231a'], dat: liso, corte: 'largo', capas: [['Exocarpo', 1, '#3c7d2a'], ['Mesocarpo', 0.93, '#8fbf58'], ['Cavidad', 0.7, '#dfe8b4']], placenta: true, caliz: 5 },
  calabaza: { tipo: 'Pepónide', talla: 0.28, w: 1.36, e: 0.72, hunde: 0.12, punta: 0.06, n: 12, hondo: 0.15, piel: ['#c26a1c', '#e08a2a', '#d6812a'], dat: opaco, corte: 'ancho', capas: [['Exocarpo (cáscara)', 1, '#d17a22'], ['Mesocarpo', 0.95, ['#f2a02c', '#f8b94c']], ['Endocarpo fibroso', 0.6, ['#e98f22', '#f3ad45']]], semillas: { n: 26, r: [0.3, 0.5], a: 0.032, b: 0.06, col: '#f7ecc9' }, rabo: 0.05 },
  cereza: { tipo: 'Drupa', talla: 0.022, w: 1.06, e: 0.9, hunde: 0.12, piel: ['#8d0f1f', '#c21d30'], dat: liso, corte: 'largo', capas: [['Exocarpo', 1, '#8f1020'], ['Mesocarpo', 0.95, ['#c8243a', '#d94a54']], ['Endocarpo (hueso)', { x: 0, y: 0, a: 0.23, b: 0.25 }, '#c9a475'], ['Semilla', { x: 0, y: 0, a: 0.15, b: 0.17 }, '#efe0c0']], rabo: 0.03, colgante: 1.6 },
  cacao: { tipo: 'Baya leñosa (mazorca)', talla: 0.2, w: 0.5, e: 0.82, hombro: 0.1, n: 10, hondo: 0.13, piel: ['#a53a1c', '#d2752a', '#e09a34'], dat: opaco, corte: 'largo', capas: [['Pericarpio', 1, '#a9572a'], ['Mesocarpo', 0.9, '#e7c98d'], ['Pulpa blanca', 0.68, '#f6efe0']], semillas: { en: [-3, -2, -1, 0, 1, 2, 3].flatMap((i) => [[-0.062, i * 0.095], [0.062, i * 0.095 + 0.04]]), a: 0.056, b: 0.043, sale: 0.04, col: '#efe3d3' }, rabo: 0.03 },
  coco: { tipo: 'Drupa fibrosa', talla: 0.28, w: 0.86, e: 0.92, n: 3, hondo: 0.06, piel: ['#6f8a35', '#8ea245', '#a08a45'], dat: opaco, corte: 'largo', capas: [['Exocarpo', 1, '#84893c'], ['Mesocarpo (fibra)', 0.96, ['#b98d58', '#a37443']], ['Endocarpo (cáscara dura)', { x: 0, y: -0.04, a: 0.275, b: 0.3 }, '#4a2f1c'], ['Endospermo (pulpa)', { x: 0, y: -0.04, a: 0.25, b: 0.275 }, '#fdfbf4'], ['Agua de coco', { x: 0, y: -0.04, a: 0.185, b: 0.21 }, '#cfd9cf']] },
  tuna: { tipo: 'Baya', talla: 0.075, w: 0.72, e: 0.62, hunde: 0.13, piel: ['#a3123f', '#c8375a'], dat: [CLASE.piel, 0.1, 0.4, 0.5], corte: 'largo', capas: [['Cáscara', 1, '#b5314f'], ['Mesocarpo', 0.93, '#d9728a'], ['Pulpa con semillas', 0.76, ['#b3123f', '#cf2a54']]], semillas: { n: 34, r: [0, 0.62], a: 0.02, b: 0.02, col: '#3a231c' }, ahuates: true },
  maracuya: { tipo: 'Baya', talla: 0.07, w: 0.96, e: 0.92, piel: ['#4b1f3f', '#6d2f52'], dat: liso, corte: 'ancho', capas: [['Pericarpio', 1, '#5a2646'], ['Mesocarpo', 0.95, '#f3e3e3'], ['Arilos con jugo', 0.78, ['#e79a16', '#f7b92c']]], semillas: { n: 30, r: [0, 0.62], a: 0.032, b: 0.05, col: '#2a211c' } },
  amapola: { tipo: 'Cápsula', talla: 0.03, w: 0.8, e: 0.72, n: 9, hondo: 0.05, piel: ['#8f9a63', '#b5ab78'], dat: opaco, corte: 'ancho', gajos: 9, capas: [['Pericarpio', 1, '#a49b6c'], ['Lóculos', 0.9, ['#d8cd9c', '#cbbd86']]], pared: '#8f8555', semillas: { n: 44, r: [0.25, 0.8], a: 0.017, b: 0.017, col: '#4a4650' }, corona: true },
  bellota: { especial: 'bellota', tipo: 'Nuez', talla: 0.03 },
  frijol: { especial: 'vaina', tipo: 'Legumbre', talla: 0.13, w: 0.1, n: 7, col: ['#5c7f35', '#8aa650'], grano: ['#1f1a22', '#3a3038'], curva: 0.05 },
  framboyan: { especial: 'vaina', tipo: 'Legumbre', talla: 0.5, w: 0.11, n: 18, col: ['#33211a', '#5a3a28'], grano: ['#7a5a3a', '#b59a70'], curva: 0.04, lena: true },
  colorin: { especial: 'vaina', tipo: 'Legumbre', talla: 0.16, w: 0.1, n: 7, col: ['#3b2a22', '#6a4a35'], grano: ['#b3120f', '#e0291c'], curva: 0.09, ceñida: 0.55, lena: true },
  arce: { especial: 'samara', tipo: 'Sámara doble', talla: 0.035 },
  maiz: { especial: 'mazorca', tipo: 'Mazorca de cariópsides', talla: 0.2 },
  fresa: { especial: 'fresa', tipo: 'Eterio: cada «semillita» es un fruto', talla: 0.035 },
  pina: { especial: 'pina', tipo: 'Sorosis: muchas flores en un solo fruto', talla: 0.2 },
  platano: { especial: 'platano', tipo: 'Baya sin semillas', talla: 0.17 },
  cono: { especial: 'cono', tipo: 'Cono (no es fruto)', talla: 0.09 },
  // ---------- Cápsulas: se secan, se abren y sueltan muchas semillas ----------
  tulipan: capsula(3, 0.035, ['#8f9a5a', '#b8b878', '#c9bd8a'], '#a5703a', { w: 0.52, e: 0.6 }),
  lirio: capsula(3, 0.05, ['#7f8f4a', '#a9b06a', '#b5a873'], '#b98a4c', { w: 0.46, e: 0.55 }),
  orquidea: capsula(3, 0.045, ['#6f8a45', '#93a85c', '#a5a765'], '#efe3b8', { w: 0.42, e: 0.7, fino: 1 }),
  paraiso: capsula(3, 0.04, ['#5f7a40', '#86984f', '#8a7a48'], '#1d1a18', { w: 0.6, e: 0.6, mechon: '#f0831c' }),
  maguey: capsula(3, 0.05, ['#6b5a3c', '#8d7a52', '#a48f62'], '#17140f', { w: 0.5, e: 0.6 }),
  nochebuena: capsula(3, 0.015, ['#6f8f45', '#93a955', '#a8a35a'], '#7d5a3a', { w: 0.95, e: 0.75, pocas: 3 }),
  hibisco: capsula(5, 0.025, ['#8a7a4a', '#ab9a66', '#b9a878'], '#4a382a', { w: 0.7, e: 0.62 }),
  baobab: { tipo: 'Cápsula leñosa', talla: 0.2, w: 0.56, e: 0.72, piel: ['#6f7248', '#8e8c5c', '#a39c6e'], dat: opaco, corte: 'largo', capas: [['Cáscara de madera', 1, '#7c7a4c'], ['Fibras rojas', 0.88, '#b5583a'], ['Pulpa seca y ácida', 0.8, ['#f3e9cf', '#fbf5e3']]], semillas: { en: [-3, -2, -1, 0, 1, 2].flatMap((i) => [-1, 0, 1].map((s) => [s * 0.1 + (i % 2) * 0.04, i * 0.105 + 0.05 + s * 0.02])), a: 0.032, b: 0.042, col: '#4a2c1c' }, colgante: 0.4 },
  // ---------- Bayas ----------
  nenufar: { tipo: 'Baya acuática', talla: 0.03, w: 0.96, e: 0.8, piel: ['#5f7a3a', '#7f9450', '#9a8a4a'], dat: opaco, corte: 'ancho', gajos: 11, capas: [['Pared esponjosa', 1, '#8a9a5c'], ['Cámaras con semillas', 0.84, ['#dfe0b4', '#f0ecc9']]], pared: '#b9bd84', centro: 0.12, semillas: { n: 60, r: [0.25, 0.92], a: 0.018, b: 0.024, col: '#6d7a3c' } },
  saguaro: { tipo: 'Baya', talla: 0.06, w: 0.62, e: 0.66, piel: ['#7d8a45', '#a8604a', '#b8443f'], dat: opaco, corte: 'largo', capas: [['Cáscara', 1, '#a34a42'], ['Mesocarpo', 0.92, '#e58a86'], ['Pulpa roja y dulce', 0.8, ['#c3172c', '#dc3040']]], semillas: { n: 90, r: [0, 0.68], a: 0.011, b: 0.013, col: '#17120f' } },
  biznaga: { tipo: 'Baya seca', talla: 0.03, w: 0.56, e: 0.55, piel: ['#efe6c9', '#d9c893', '#b8a35e'], dat: opaco, corte: 'largo', capas: [['Pared con lana', 1, '#e6dab2'], ['Cavidad seca', 0.84, ['#f3ecd2', '#e3d5a6']]], semillas: { n: 60, r: [0, 0.72], a: 0.02, b: 0.024, col: '#1f1712' } },
  alcatraz: { tipo: 'Baya', talla: 0.01, w: 0.94, e: 0.86, piel: ['#7a9a3c', '#d9a52f', '#ee8a1e'], dat: liso, corte: 'largo', capas: [['Exocarpo', 1, '#e59222'], ['Mesocarpo', 0.93, ['#f3b84c', '#f7cd78']]], semillas: { en: [[-0.14, -0.05], [0.13, -0.08], [0, 0.12]], a: 0.07, b: 0.09, col: '#a8905a' } },
  papa: { tipo: 'Baya (venenosa)', talla: 0.02, w: 1, e: 0.95, piel: ['#3f6a28', '#6d8f3c', '#8aa64a'], dat: liso, corte: 'ancho', gajos: 2, capas: [['Exocarpo', 1, '#5c8234'], ['Mesocarpo', 0.95, ['#a9c06a', '#c4d487']], ['Lóculos con semillas', 0.72, ['#c3cf7a', '#dbe2a4']]], pared: '#b7ca78', centro: 0.1, semillas: { n: 34, r: [0.2, 0.62], a: 0.03, b: 0.034, col: '#efe6b8' } },
  rosa: { tipo: 'Escaramujo', talla: 0.018, w: 0.82, e: 0.66, piel: ['#b3230f', '#d9401a', '#e55a22'], dat: liso, corte: 'largo', capas: [['Receptáculo carnoso', 1, '#d2401c'], ['Pulpa con vitamina C', 0.94, ['#ec7a34', '#f29a4e']], ['Cavidad', 0.66, '#f4d9a8']], semillas: { en: [[-0.1, -0.12], [0.02, -0.16], [0.12, -0.08], [-0.08, 0.02], [0.05, 0.02], [0.13, 0.08], [-0.02, 0.14], [-0.12, 0.12]], a: 0.038, b: 0.06, col: '#c9a468' }, caliz: 5, corona: false },
  ginkgo: { tipo: 'Semilla desnuda (no es fruto)', talla: 0.026, w: 0.88, e: 0.94, piel: ['#c98f2c', '#e3b352', '#ecc878'], dat: opaco, corte: 'largo', capas: [['Sarcotesta: la capa que huele', 1, '#dda63f'], ['Pulpa de la cubierta', 0.96, ['#ebbf62', '#f3d48a']], ['Esclerotesta: cáscara dura', { x: 0, y: -0.02, a: 0.235, b: 0.31 }, '#f3ecd6'], ['Reserva de alimento', { x: 0, y: -0.02, a: 0.195, b: 0.265 }, ['#b9c95e', '#d8dc8a']]], colgante: 0.5 },
  girasol: { tipo: 'Aquenio', talla: 0.012, w: 0.56, e: 0.62, hombro: 0.42, chata: 0.55, piel: (u, v) => funde('#1f1c1c', '#efe8d8', pow(abs(sin(u * TAU * 4.5)), 9)), dat: opaco, corte: 'largo', capas: [['Pericarpio: la cáscara', 1, '#4a4038'], ['Semilla: la pepita', 0.8, ['#e9dcc0', '#f6eeda']]], rabo: 0 },
  // ---------- Las que llegaron después ----------
  lobelia: capsula(2, 0.009, ['#7d8a4a', '#a3a566', '#b09a66'], '#8a5a34', { w: 0.8, e: 0.7, fino: 1 }),
  ocotillo: capsula(3, 0.018, ['#8a7a4a', '#a8905a', '#b8a070'], '#e9dcc0', { w: 0.46, e: 0.7, semillas: { n: 9, r: [0.3, 0.55], a: 0.055, b: 0.075, col: '#e6d6b2' } }),
  sabila: capsula(3, 0.022, ['#7f8f4a', '#a5a566', '#b09a62'], '#3a3028', { w: 0.44, e: 0.6 }),
  cazahuate: capsula(4, 0.02, ['#8a7048', '#a88a5a', '#b89a6a'], '#3a2a1e', { w: 0.72, e: 0.7, semillas: { n: 4, r: [0.45, 0.45], a: 0.11, b: 0.13, col: '#3a2a1e' } }),
  camelia: capsula(3, 0.035, ['#7d7a3a', '#a08a48', '#a8704a'], '#4a2f20', { w: 0.96, e: 0.86, pocas: 3 }),
  tigridia: capsula(3, 0.045, ['#6f8a45', '#98a65a', '#b0a068'], '#8a4a2c', { w: 0.34, e: 0.55 }),
  vainilla: { ...capsula(3, 0.18, ['#5f7a34', '#86a04a', '#a5a85a'], '#17110d', { w: 0.13, e: 0.24, hondo: 0.1, fino: 1 }), colgante: 0.12 },
  madrono: { tipo: 'Baya', talla: 0.01, w: 1, e: 0.96, n: 26, hondo: 0.05, piel: ['#a8121a', '#d3271c', '#e2502a'], dat: opaco, corte: 'ancho', gajos: 5, capas: [['Piel rugosa', 1, '#c9241c'], ['Pulpa con semillas', 0.92, ['#ecb04a', '#f3cf7a']]], pared: '#e9a03c', centro: 0.14, semillas: { n: 26, r: [0.26, 0.62], a: 0.036, b: 0.05, col: '#7a5230' } },
  cafe: { tipo: 'Drupa con dos semillas', talla: 0.015, w: 0.84, e: 0.86, hunde: 0.05, punta: 0.05, piel: ['#8d0f14', '#c41c1c', '#d8382a'], dat: liso, corte: 'largo', capas: [['Cáscara', 1, '#b3181a'], ['Pulpa dulce', 0.93, ['#d9584a', '#eb9a78']], ['Pergamino', { x: 0, y: 0, a: 0.32, b: 0.37 }, ['#e3cf98', '#efe2b8']]], semillas: { en: [[-0.145, 0], [0.145, 0]], gira: 0, a: 0.135, b: 0.31, col: '#aeb088' } },
  tejocote: { tipo: 'Pomo', talla: 0.025, w: 1.02, e: 0.84, hunde: 0.08, punta: 0.07, piel: (u, v) => funde('#d98a1c', '#f2b63a', limita(0.5 + 0.5 * sin(u * TAU * 2 + v * 4))), dat: [CLASE.piel, 0.05, 0.45, 0.9], corte: 'largo', capas: [['Piel', 1, '#e09a28'], ['Pulpa harinosa', 0.95, ['#f6d98a', '#f9e8b4']], ['Corazón', 0.42, '#efcf84']], semillas: { en: [[-0.13, -0.03], [0.13, -0.05], [0, 0.07]], a: 0.075, b: 0.12, col: '#7a4a28' }, caliz: 5 },
  bambu: { tipo: 'Cariópside', talla: 0.022, w: 0.17, e: 0.62, piel: ['#7a5a34', '#a8824e', '#c4a068'], dat: opaco, corte: 'largo', capas: [['Pared pegada a la semilla', 1, '#8a6438'], ['Reserva de almidón', 0.84, ['#efe4c6', '#f8f1dc']]], rabo: 0 },
  amaranto: { tipo: 'Pixidio: se abre como una tapa', talla: 0.002, w: 0.86, e: 0.72, punta: -0.1, piel: ['#a03a62', '#c9708a', '#dba48a'], dat: opaco, corte: 'largo', capas: [['Pared delgada', 1, '#b85a78'], ['Hueco', 0.93, '#a8707a'], ['Una sola semilla', { x: 0, y: -0.08, a: 0.3, b: 0.27 }, ['#efe3c0', '#faf4e0']]] },
  // ---------- Frutos y semillas con formas propias ----------
  ceiba: { especial: 'algodon', tipo: 'Cápsula con kapok', talla: 0.14, valvas: 5, piel: ['#5c4430', '#8a6a48', '#a5845a'], dentro: '#d9c49a', grano: '#2a1f18' },
  sauce: { especial: 'algodon', tipo: 'Cápsula con pelusa', talla: 0.007, valvas: 2, piel: ['#6f7f42', '#93a05a', '#a89a60'], dentro: '#d5cf9a', grano: '#5a5a34' },
  jacaranda: { especial: 'castanuela', tipo: 'Cápsula plana', talla: 0.06 },
  magnolia: { especial: 'foliculos', tipo: 'Polifolículo', talla: 0.09 },
  mangle: { especial: 'propagulo', tipo: 'Propágulo: una planta lista para sembrarse', talla: 0.28 },
  bugambilia: { especial: 'bractea', tipo: 'Aquenio con bráctea', talla: 0.035 },
  abedul: { especial: 'alitas', tipo: 'Sámara', talla: 0.003 },
  mirasol: { especial: 'aguja', tipo: 'Aquenio', talla: 0.012, col: ['#2a211c', '#5a4638'], pincel: 0, w: 0.07 },
  tule: { especial: 'aguja', tipo: 'Fruto con pelos', talla: 0.008, col: ['#7a5a34', '#a8824e'], pincel: '#efe9d6', w: 0.04, n1: 'Fruto diminuto, con una semilla', n2: 'Pelos: se lo lleva el viento' },
  plumeria: { especial: 'vaina', tipo: 'Dos folículos con semillas aladas', talla: 0.25, w: 0.09, n: 14, ceñida: 0, col: ['#4a3524', '#7a5a3c'], grano: ['#b08a5a', '#cda87a'], curva: 0.06, lena: true },
  liquidambar: { especial: 'globo', tipo: 'Bola de cápsulas', talla: 0.03, w: 0.94, alto: 0.94, n: 46, forma: [0.1, 0.085, 0.07], col: ['#3f2c1c', '#6f5234', '#8d6d46'], punta: 0.16, n1: 'Cada cápsula acaba en dos picos', n2: 'Por estos huecos salen las semillas' },
  cempasuchil: { especial: 'aguja', tipo: 'Aquenio', talla: 0.012, col: ['#141212', '#2c2624'], pincel: '#e9d9a4', w: 0.055 },
  dalia: { especial: 'aguja', tipo: 'Aquenio', talla: 0.009, col: ['#3a3028', '#6b5a46'], pincel: 0, w: 0.13 },
  lavanda: { especial: 'nuculas', tipo: 'Cuatro núculas', talla: 0.003 },
  zanahoria: { especial: 'ganchos', tipo: 'Esquizocarpo', talla: 0.003 },
  soros: { especial: 'soros', tipo: 'Esporas (no es fruto)', talla: 0.03 },
  osmunda: { especial: 'racimo', tipo: 'Esporas (no es fruto)', talla: 0.12 },
  cola: { especial: 'globo', tipo: 'Estróbilo con esporas', talla: 0.02, w: 0.42, alto: 1, n: 96, forma: [0.058, 0.052, 0.02], col: ['#4a3a2c', '#8d7a52', '#b5a06a'], pie: '#7f9a5a', n1: 'Escamas en forma de hexágono', n2: 'Debajo guardan las esporas' },
  ahuehuete: { especial: 'globo', tipo: 'Cono (no es fruto)', talla: 0.022, w: 0.94, alto: 0.96, n: 28, forma: [0.19, 0.16, 0.05], col: ['#5f7a5c', '#8a9a78', '#a8ab86'], punta: 0.04, n1: 'Escama', n2: 'Al madurar se deshace' },
  secuoya: { especial: 'globo', tipo: 'Cono (no es fruto)', talla: 0.06, w: 0.76, alto: 1, n: 40, forma: [0.17, 0.1, 0.055], col: ['#4a3a24', '#7d6238', '#94804a'], arruga: true, n1: 'Escama cerrada', n2: 'Adentro: unas 200 semillas' },
  oyamel: { especial: 'globo', tipo: 'Cono (no es fruto)', talla: 0.13, w: 0.36, alto: 1, n: 210, forma: [0.045, 0.02, 0.022], col: ['#352a4c', '#5a4a72', '#7a6a86'], punta: 0.03, de: '#c9b27a', n1: 'Escama con dos semillas', n2: 'Bráctea que asoma' },
  araucaria: { especial: 'globo', tipo: 'Cono (no es fruto)', talla: 0.17, w: 0.98, alto: 0.98, n: 230, forma: [0.068, 0.056, 0.03], col: ['#4f5a2c', '#7f8440', '#a39a55'], punta: 0.08, n1: 'Escama: un piñón en cada una', n2: 'Púa' },
  cicada: { especial: 'globo', tipo: 'Cono de semillas (no es fruto)', talla: 0.28, w: 0.72, alto: 1, n: 96, forma: [0.096, 0.076, 0.04], col: ['#a89468', '#d3c194', '#e8dcb8'], punta: 0.02, lana: true, n1: 'Escama lanuda', n2: 'Debajo hay dos semillas grandes' },
}
const elipse = (q, t) => [q.x + q.a * sin(t * TAU), q.y + q.b * cos(t * TAU)]
const color = (c, t) => (Array.isArray(c) ? rampa(c, t) : funde(c, c, 0))
function grano(M, p, a, b, c, col, r, giro = 0, fino = 1) {
  M.con(coloca(p, [sin(giro), cos(giro), 0], 0, [a, b, c]), () => M.esfera(1, fino < 0.6 ? 5 : 8, { col: funde(col, '#ffffff', r() * 0.12), dat: [CLASE.piel, 0.1, 0.7, r()] }))
}
// Dibuja el fruto entero o partido. Devuelve dónde está cada parte, para poder señalarla.
export function dibujaFruto(M, id, r, { corte = false, fino = 1, rabo = true } = {}) {
  const f = typeof id === 'string' ? FRUTOS[id] : id,
    partes = []
  if (f.especial) return ESPECIAL[f.especial](M, f, r, corte, fino, partes), partes
  const p = bulto(f),
    // Con menos de tres lados no hay cara: la luz saldría inválida y el fruto, negro.
    nu = max(3, round((f.n ? max(18, f.n * 5) : 22) * fino)),
    nv = max(2, round(16 * fino)),
    ch = f.chata || 1,
    ancho = f.corte === 'ancho',
    piel = typeof f.piel === 'function' ? f.piel : (u, v) => rampa(f.piel, limita(v * 0.75 + 0.14 * sin(u * TAU * 3) + 0.1))
  // Piel: completa, o solo la mitad que queda detrás del corte.
  M.parche(corte && !ancho ? nu >> 1 : nu, corte && ancho ? nv >> 1 : nv, (u, v) => {
    const a = corte && !ancho ? PI + u * PI : u * TAU,
      [R, y] = p(corte && ancho ? v * 0.5 : v, a)
    return [cos(a) * R, y, sin(a) * R * ch]
  }, { cierra: !(corte && !ancho), voltea: true, col: piel, dat: f.dat || liso, uv: (u, v) => [u, v] })
  if (corte) {
    const n = f.capas.length,
      nt = ancho ? (f.gajos ? f.gajos * 14 : 64) : 56,
      borde = (k, t) => {
        const q = f.capas[k][1]
        if (typeof q === 'object') return elipse(q, t)
        if (ancho) {
          const a = t * TAU,
            R = p(0.5, a)[0] * q
          return [cos(a) * R, sin(a) * R]
        }
        const der = t < 0.5,
          [R, y] = p(der ? 1 - t * 2 : t * 2 - 1, der ? 0 : PI)
        return [(der ? R : -R) * q, y * (1 - (1 - q) * 0.75)]
      },
      cara = ([x, y], z = 0) => (ancho ? [x, z, -y] : [x, y, z + 0.0005])
    for (let k = 0; k < n; k++) {
      const [nombre, q, c] = f.capas[k],
        gaj = f.gajos && k === n - 1,
        sale = typeof q === 'object' && q.sale
      // Cada capa es un anillo entre su contorno y el de la siguiente: los límites quedan nítidos.
      const dentro = (t) => (k < n - 1 ? borde(k + 1, t) : typeof q === 'object' ? [q.x, q.y] : [0, 0])
      if (sale) M.con(coloca(cara([q.x, q.y]), [0, 1, 0], 0, [q.a, q.b, sale]), () => M.esfera(1, 18, { col: (u, v) => funde(c, '#b98a5c', 0.25 + 0.2 * sin(u * 25 + v * 9)), dat: liso }))
      else M.parche(nt, gaj ? 14 : 4, (u, v) => {
        const a = borde(k, u),
          b = dentro(u)
        return cara([mezcla(a[0], b[0], v), mezcla(a[1], b[1], v)], gaj ? -0.012 * sin(PI * limita(v * 1.3)) : 0)
      }, {
        cierra: true, voltea: true, dat: jugo, uv: (u, v) => [u * 6, v],
        col: gaj ? (u, v) => {
          // Gajos: membrana, jugo en vesículas alargadas y eje central.
          const x = abs(((u * f.gajos) % 1) - 0.5) * 2,
            pared = suave(1 - (f.ancha ?? 0.09) / max(0.25, 1 - v), 1, x) + suave(1 - f.centro, 1 - f.centro * 0.6, v)
          return funde(color(c, limita(0.5 + 0.5 * sin(u * f.gajos * 44 + v * 3))), f.pared, limita(pared))
        } : (u, v) => color(c, limita(v * 0.8 + 0.2 * sin(u * 60) * sin(v * 5))),
      })
      const t = [0.12, 0.2, 0.3, 0.38, 0.46][k] ?? 0.4,
        [a, b] = [borde(k, t), k < n - 1 || typeof q === 'object' ? dentro(t) : borde(k, t).map((x) => x * 0.6)]
      partes.push({ n: nombre, p: cara([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sale || 0) })
    }
    const s = f.semillas
    if (s) {
      const pon = (x, y, g) => grano(M, cara([x, y], 0.006), s.a, ancho ? s.sale || s.a * 0.6 : s.b, ancho ? s.b : s.sale || s.a * 0.6, s.col, r, ancho ? 0 : g, fino)
      if (s.en) s.en.forEach(([x, y]) => pon(x, y, x * (s.gira ?? 3)))
      else if (s.gajo) for (let i = 0; i < f.gajos; i++) for (let j = 0; j < s.gajo * 2; j++) { const a = ((i + 0.5 + (j % 2 ? 0.16 : -0.16)) / f.gajos) * TAU, R = p(0.5, 0)[0] * mezcla(s.r[0], s.r[1], floor(j / 2) / max(1, s.gajo - 1)); pon(cos(a) * R, sin(a) * R, a) }
      else for (let i = 0; i < s.n; i++) { const a = i * DORADO, k = mezcla(s.r[0], s.r[1], sqrt((i + 0.5) / s.n)), R = p(0.5, 0)[0] * k; pon(cos(a) * R, sin(a) * R * (ancho ? 1 : 1.35), a) }
      partes.push({ n: 'Semillas', p: cara(s.en ? s.en[1] : [p(0.5, 0)[0] * mezcla(s.r?.[0] ?? 0.4, s.r?.[1] ?? 0.4, 0.75) * cos(3.7), p(0.5, 0)[0] * mezcla(s.r?.[0] ?? 0.4, s.r?.[1] ?? 0.4, 0.75) * sin(3.7)], 0.02) })
    }
    if (f.placenta) {
      // Chile: las semillas cuelgan de la placenta, la parte que más pica.
      M.con(coloca([0, 0.2, 0.004], [0, 1, 0], 0, [0.075, 0.2, 0.03]), () => M.esfera(1, 10, { col: '#eef0cf', dat: jugo }))
      for (let i = 0; i < 26; i++) grano(M, [(r() - 0.5) * 0.17, 0.2 + (r() - 0.62) * 0.46, 0.026], 0.013, 0.013, 0.007, '#f4dd9a', r, 0, 0.5)
      partes.push({ n: 'Placenta (lo que más pica)', p: [0.02, 0.27, 0.03] }, { n: 'Semillas', p: [-0.05, 0.02, 0.03] })
    }
  } else {
    const [, y1] = p(0.999, 0)
    if (f.caliz) for (let i = 0; i < f.caliz; i++) { const a = (i / f.caliz) * TAU; M.con(coloca([0, y1 + 0.02, 0], [cos(a), 0.12, sin(a)], 0, 1), () => lamina(M, { largo: f.w * 0.36, ancho: 0.32, beta: [0.6, 1.3], cae: -0.5, col: ['#4c6b2c', '#7a9a48'], pasos: 4, cara: 2 }, r)) }
    if (f.ahuates && fino > 0.65) for (let i = 0; i < 60 * fino; i++) { const v = 0.1 + 0.8 * r(), a = r() * TAU, [R, y] = p(v, a); M.con(coloca([cos(a) * R, y, sin(a) * R], [cos(a), 0.1, sin(a)], 0, 0.014), () => M.esfera(1, 5, { col: '#d9c48c', dat: opaco })) }
    // Lana: hebras finas y enredadas que tapan la piel.
    if (f.lana && fino > 0.65) for (let i = 0; i < f.lana * fino; i++) { let a = r() * TAU, v = 0.02 + 0.96 * r(), g = r() * TAU; const P = []; for (let j = 0; j < 5; j++) { const [R, y] = p(limita(v, 0.01, 0.99), a), k = R + 0.012 + 0.05 * r() * sin(PI * j / 4); P.push([cos(a) * k, y + 0.02 * (r() - 0.5), sin(a) * k, 0.0026]); g += (r() - 0.5) * 2.6; a += cos(g) * 0.13; v += sin(g) * 0.035 } M.tubo(P, 3, { col: r() < 0.6 ? '#ffffff' : '#f3eddd', dat: opaco }) }
    if (f.corona) M.con(coloca([0, 0.47, 0], [0, 1, 0]), () => M.torno(18, 3, (v, a) => [0.36 * sin(v * PI * 0.5) * (0.86 + 0.14 * cos(a * 9)), 0.07 - 0.04 * v], { col: '#9b8f62', dat: opaco }))
    if (rabo && f.rabo !== 0) { const g = f.rabo || 0.022, l = f.colgante || 0.18; M.tubo([[0, y1 - 0.02, 0, g * 1.25], [0.01, y1 + l * 0.5, 0, g], [0.02, y1 + l, 0, g * 1.1]], 6, { col: '#6f7a40', dat: lena }) }
  }
  return partes
}
// Frutos que no salen de girar un perfil.
const bola = (M, p, k, col, dat = opaco, dir = [0, 1, 0], n = 8) => M.con(coloca(p, dir, 0, k), () => M.esfera(1, n, { col, dat }))
export const ESPECIAL = {
  // Cono: escamas en espiral. Vistas de frente forman hileras de Fibonacci.
  globo(M, f, r, corte, fino, partes) {
    const n = round(f.n * (fino < 0.6 ? 0.6 : 1)), h = f.alto / 2, [a0, b0, c0] = f.forma.map((x) => x * sqrt(f.n / n))
    bola(M, [0, 0, 0], [f.w * 0.44, h * 0.92, f.w * 0.44], f.col[0], opaco, [0, 1, 0], 16)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, y = 1 - 2 * t, R = pow(1 - y * y, 0.42), a = i * DORADO, k = mezcla(0.62, 1.05, R), p = [cos(a) * R * f.w * 0.47, y * h, sin(a) * R * f.w * 0.47], d = [cos(a) * R, y * 0.8, sin(a) * R], c = funde(rampa(f.col, limita(0.25 + 0.5 * r() + 0.3 * t)), '#000000', 0.04)
      M.con(coloca(p, d, 0, 1), () => {
        M.con(coloca([0, 0, 0], [0, 1, 0], 0, [a0 * k, c0 * k * 1.3, b0 * k * 1.25]), () => M.esfera(1, fino < 0.6 ? 6 : 9, { col: (u, v) => funde(c, f.col[2], limita(v * 0.8 - 0.1 + (f.arruga ? 0.25 * sin(u * 60) : 0))), dat: lena }))
        if (f.punta) M.tubo([[0, c0 * k, 0, 0.012 * k], [0.01, c0 * k + f.punta * k, -f.punta * 0.4 * k, 0.002]], 4, { col: f.de || f.col[1], dat: lena })
        if (f.lana && fino > 0.6) for (let j = 0; j < 5; j++) M.tubo([[0, c0, 0, 0.002], [(r() - 0.5) * 0.09, c0 + 0.045, (r() - 0.5) * 0.09, 0.0008]], 3, { col: '#f4ecd2', dat: opaco })
      })
    }
    M.tubo([[0, f.pie ? -0.9 : -0.48, 0, f.pie ? 0.05 : 0.035], [0, f.pie ? -0.5 : -0.66, 0, f.pie ? 0.045 : 0.04]], 8, { col: f.pie || '#6b5538', dat: lena })
    if (f.pie) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; M.con(coloca([cos(a) * 0.05, -0.82, sin(a) * 0.05], [cos(a) * 0.25, 1, sin(a) * 0.25], 0, 1), () => lamina(M, { largo: 0.19, ancho: 0.2, beta: [0.4, 1], cae: -0.1, pasos: 4, cara: 2, clase: CLASE.seco, col: ['#8a9a5a', '#3a3024'] }, r)) }
    partes.push({ n: f.n1, p: [f.w * 0.36, 0.12, f.w * 0.36] }, { n: f.n2, p: [-f.w * 0.44, -0.14, f.w * 0.24] })
  },
  algodon(M, f, r, corte, fino, partes) {
    // Las valvas se abren y la pelusa asoma: así viajan las semillas.
    for (let i = 0; i < f.valvas; i++) {
      const a = (i / f.valvas) * TAU + 0.4, W = 1.9 / f.valvas
      M.parche(8, 14, (u, v) => { const s = (u - 0.5) * W * PI * 0.94, w = 0.2 * pow(sin(PI * mezcla(0.1, 0.97, v)), 0.6), g = 0.16 * v * v + 0.02, R = w * cos(s * 0.5) + g; return [cos(a) * R - sin(a) * sin(s * 0.5) * w, -0.46 + v * 0.92, sin(a) * R + cos(a) * sin(s * 0.5) * w] }, { voltea: true, col: (u, v) => rampa(f.piel, limita(0.2 + v * 0.6 + 0.2 * sin(u * 30))), dat: lena })
      M.parche(8, 14, (u, v) => { const s = (u - 0.5) * W * PI * 0.9, w = 0.185 * pow(sin(PI * mezcla(0.1, 0.97, v)), 0.6), g = 0.16 * v * v + 0.012, R = w * cos(s * 0.5) + g; return [cos(a) * R - sin(a) * sin(s * 0.5) * w, -0.455 + v * 0.905, sin(a) * R + cos(a) * sin(s * 0.5) * w] }, { col: f.dentro, dat: lena })
    }
    // Un gajo de pelusa por valva: una masa de fibras peinadas hacia arriba y miles de hilos sueltos en la orilla.
    const n = 80, P = [], N = f.valvas === 2 ? 4 : f.valvas, gajo = (i, u, v, k = 1) => {
      const b = (i / N) * TAU + 0.4, t = u * TAU, h = mezcla(0.03, 0.985, v), R = 0.15 * pow(sin(PI * pow(h, 0.8)), 0.55) * k * (1 + 0.1 * sin(t * 3 + i * 2 + v * 5) + 0.05 * sin(t * 7 - v * 6 + i) + 0.03 * sin(t * 23 + v * 4)), s = 0.075 + 0.1 * v * v
      return [cos(b) * s + cos(t) * R, -0.4 + h * 0.9 + 0.04 * sin(i * 3), sin(b) * s + sin(t) * R]
    }
    for (let i = 0; i < N; i++) M.parche(fino < 0.6 ? 10 : 64, fino < 0.6 ? 7 : 20, (u, v) => gajo(i, u, v), { cierra: true, voltea: true, col: (u, v) => rampa(['#d8cdb2', '#efe8d6', '#fffcf2'], limita(0.42 + 0.16 * sin(u * 97 + v * 6 + i) + 0.14 * sin(u * 41 - v * 4) + 0.3 * v)), dat: [CLASE.piel, 0.2, 0, 0.5] })
    for (let i = 0; i < n; i++) P.push(gajo(i % N, r(), 0.14 + 0.8 * (i / n), 0.96))
    if (fino > 0.6) for (let i = 0; i < 2600; i++) {
      const g = floor(r() * N), u = r(), v = pow(r(), 0.7), p = gajo(g, u, v, 0.98), q = gajo(g, u, v, 1.5), k = mezcla(0.3, 1.2, r()), d = [(q[0] - p[0]) * k, 0.05 + 0.09 * r(), (q[2] - p[2]) * k], e = (r() - 0.5) * 0.07
      M.tubo([[...p, 0.0026], [p[0] + d[0] * 0.6 + e, p[1] + d[1] * 0.4, p[2] + d[2] * 0.6 - e, 0.0021], [p[0] + d[0], p[1] + d[1] * 1.3, p[2] + d[2], 0.0007]], 3, { col: rampa(['#e9dfc8', '#fffdf4'], r()), dat: [CLASE.seco, 0.6, 0.05, r()] })
    }
    for (let i = 2; i < n; i += 5) { const p = P[i]; bola(M, [p[0] * 1.1, p[1], p[2] * 1.1], [0.022, 0.026, 0.02], f.grano, liso) }
    M.tubo([[0, -0.44, 0, 0.03], [0, -0.64, 0, 0.024]], 6, { col: f.piel[1], dat: lena })
    partes.push({ n: 'Valva: la cápsula se abre', p: [0.24, -0.2, 0.1] }, { n: 'Pelusa para volar', p: [-0.05, 0.36, 0.2] }, { n: 'Semilla', p: (P.filter((_, i) => i % 5 === 2).sort((a, b) => b[2] - a[2])[0] || P[0]).map((x, k) => (k === 1 ? x : x * 1.1)) })
  },
  castanuela(M, f, r, corte, fino, partes) {
    const disco = (cx, z, giro, dentro) => M.con(coloca([cx, 0, z], [0, 1, 0], giro, 1), () => { for (const s of [-1, 1]) M.parche(44, 6, (u, v) => { const a = u * TAU, R = 0.42 * v * (1 + 0.035 * sin(a * 2 + 1) + 0.05 * v * sin(a * 7) * 0.3), b = 0.075 * sqrt(max(0, 1 - v * v)); return [cos(a) * R, sin(a) * R, s * (s > 0 && dentro ? b * 0.35 : b) + 0.03 * v * v * sin(a * 3)] }, { cierra: true, voltea: s < 0, col: (u, v) => rampa(s > 0 && dentro ? ['#e6d3a4', '#d5bb84', '#8a6238'] : ['#6d4526', '#8f6238', '#5a3a22'], limita(v + 0.1 * sin(u * 40))), dat: lena }) })
    disco(-0.47, 0, 0.35, false)
    disco(0.47, -0.02, -0.25, true)
    M.tubo([[-0.47, 0.4, 0, 0.02], [-0.47, 0.62, 0, 0.018]], 6, { col: '#6b4a2c', dat: lena })
    for (let i = 0; i < 7; i++) { const a = i * DORADO, q = 0.24 * sqrt((i + 0.4) / 7), p = [0.46 + cos(a) * q, sin(a) * q, 0.05 + i * 0.006]; M.con(coloca(p, [cos(a * 3), sin(a * 3), 0.1], 0, 1), () => { M.parche(18, 3, (u, v) => { const b = u * TAU; return [cos(b) * 0.09 * v, sin(b) * 0.062 * v, 0.004 * sin(b * 5) * v] }, { cierra: true, voltea: true, col: '#f2ead2', dat: [CLASE.petalo, 0.95, 0.5, r()] }); bola(M, [0, 0, 0.003], [0.026, 0.022, 0.006], '#6a4a2a') }) }
    partes.push({ n: 'Dos tapas de madera', p: [-0.59, 0.1, 0.06] }, { n: 'Semilla con ala transparente', p: [0.46, 0.02, 0.09] })
  },
  foliculos(M, f, r, corte, fino, partes) {
    const n = round(fino < 0.6 ? 34 : 58)
    bola(M, [0, -0.04, 0], [0.19, 0.4, 0.19], '#8a6a48', lena, [0, 1, 0], 14)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, y = 1 - 2 * t, R = pow(1 - y * y, 0.45), a = i * DORADO, p = [cos(a) * R * 0.2, y * 0.4 - 0.04, sin(a) * R * 0.2], d = [cos(a), 0.35, sin(a)]
      M.con(coloca(p, d, 0, 1), () => { M.con(coloca([0, 0, 0], [0, 1, 0], 0, [0.052, 0.085, 0.05]), () => M.esfera(1, 8, { col: rampa(['#7a5a3c', '#a88560', '#b9a07a'], r()), dat: opaco })); M.tubo([[0, 0.07, 0, 0.012], [0.005, 0.12, -0.02, 0.002]], 4, { col: '#5a4028', dat: lena }) })
      if (i % 3 === 1) { const s = [p[0] + d[0] * 0.13, p[1] - 0.0 - 0.07 * r(), p[2] + d[2] * 0.13]; bola(M, s, [0.034, 0.042, 0.03], rampa(['#a80f12', '#d8261c', '#e8442a'], r()), liso, [d[0], -0.6, d[2]]); M.tubo([[p[0] + d[0] * 0.05, p[1] + 0.02, p[2] + d[2] * 0.05, 0.002], [s[0], s[1] + 0.03, s[2], 0.002]], 3, { col: '#f3efe0', dat: opaco }) }
    }
    M.tubo([[0, -0.42, 0, 0.045], [0.02, -0.64, 0, 0.04]], 8, { col: '#7d6a48', dat: lena })
    partes.push({ n: 'Folículo: se abre como bolsita', p: [0.2, 0.12, 0.14] }, { n: 'Semilla roja que cuelga de un hilo', p: [-0.27, -0.03, 0.16] })
  },
  propagulo(M, f, r, corte, fino, partes) {
    M.torno(18, 9, (v) => [0.075 * pow(sin(PI * mezcla(0.08, 0.96, v)), 0.7) * mezcla(1.15, 0.7, v), 0.24 + v * 0.22], { col: (u, v) => rampa(['#8a6238', '#7a5230', '#6b7a3a'], v), dat: opaco })
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; M.con(coloca([0, 0.44, 0], [cos(a) * 1.1, 0.5, sin(a) * 1.1], 0, 1), () => lamina(M, { largo: 0.13, ancho: 0.4, beta: [0.6, 1], cae: -0.3, pasos: 5, cara: 3, col: ['#b9b56a', '#d9cf8a'] }, r)) }
    M.tubo([[0, 0.26, 0, 0.02], [0.004, 0.1, 0, 0.03], [0.012, -0.15, 0, 0.037], [0.012, -0.38, 0, 0.033], [0.0, -0.5, 0, 0.012], [-0.004, -0.53, 0, 0.002]], 14, { col: (u, v) => rampa(['#7f9a45', '#6b8a3a', '#5f7a34', '#7a5a34'], pow(v, 1.4)), dat: [CLASE.piel, 0.1, 0.5, 0.9] })
    M.tubo([[0, 0.45, 0, 0.012], [0, 0.6, 0, 0.012]], 6, { col: '#7a8a4a', dat: lena })
    partes.push({ n: 'Fruto', p: [0.06, 0.34, 0.03] }, { n: 'Raíz que ya nació en el árbol', p: [-0.02, -0.12, 0.03] }, { n: 'Punta: se clava en el lodo', p: [0, -0.5, 0.01] })
  },
  bractea(M, f, r, corte, fino, partes) {
    M.con(coloca([0, -0.46, 0], [0, 1, 0.12], 0, 1), () => lamina(M, { largo: 0.98, ancho: 0.78, beta: [0.62, 0.95], cae: 0.18, copa: 0.18, onda: 0.05, clase: CLASE.petalo, trans: 0.95, brillo: 0.15, varia: 0, pasos: 18, cara: 8, pinta: (u, v) => funde('#a8487a', '#e39ab8', limita(v * 0.8 + 0.25 * abs(u))) }, r))
    M.tubo([[0, -0.46, 0.02, 0.008], [0, -0.2, 0.05, 0.01], [0, -0.06, 0.06, 0.018]], 6, { col: '#a8607a', dat: opaco })
    M.tubo([[0, -0.1, 0.06, 0.012], [0, -0.02, 0.07, 0.034], [0, 0.1, 0.075, 0.03], [0, 0.17, 0.08, 0.014]], 10, { col: (u, v) => rampa(['#8a6a44', '#a98a58', '#7a5a3a'], limita(0.5 + 0.5 * sin(u * TAU * 5))), dat: lena })
    M.tubo([[0, -0.62, -0.02, 0.012], [0, -0.44, 0.01, 0.012]], 6, { col: '#7a8a4a', dat: lena })
    partes.push({ n: 'Bráctea: hoja de color que hace de ala', p: [0.24, 0.12, 0.04] }, { n: 'Aquenio: el fruto', p: [0, 0.06, 0.11] })
  },
  alitas(M, f, r, corte, fino, partes) {
    for (const s of [-1, 1]) M.parche(12, 10, (u, v) => { const k = mezcla(0.03, 0.97, v), n = 0.13 * pow(sin(PI * k), 0.7), w = 0.37 * pow(sin(PI * pow(k, 0.86)), 0.5); return [s * (n + u * w), 0.4 - k * 0.78 + u * 0.1 * (0.62 - k) * 2, 0.012 * sin(u * 9 + v * 6) * u] }, { voltea: s > 0, col: (u, v) => rampa(['#cdb27c', '#ecdcae', '#e2cd97'], limita(u + 0.1 * sin(v * 46 + u * 3))), dat: [CLASE.petalo, 0.95, 0.35, 0.5] })
    M.parche(24, 14, (u, v) => { const a = u * TAU, R = pow(sin(PI * limita(v)), 0.7); return [cos(a) * R * 0.16, 0.4 - v * 0.78, sin(a) * R * 0.05] }, { cierra: true, col: (u, v) => rampa(['#8a6a3c', '#a8854c', '#7a5a30'], v), dat: opaco })
    for (const s of [-1, 1]) M.tubo([[s * 0.01, 0.38, 0, 0.012], [s * 0.05, 0.5, 0.01, 0.008], [s * 0.1, 0.56, 0.02, 0.003]], 5, { col: '#6a3f34', dat: opaco })
    partes.push({ n: 'Dos alas delgadas', p: [0.36, 0.1, 0.02] }, { n: 'Semilla', p: [-0.02, -0.05, 0.06] }, { n: 'Restos del pistilo', p: [-0.07, 0.52, 0.02] })
  },
  aguja(M, f, r, corte, fino, partes) {
    for (const [x, g] of [[-0.12, 0.06], [0.14, -0.1]]) M.con(coloca([x, 0, 0], [g, 1, 0], x * 5, 1), () => {
      // Sin pincel (dalia): aplanado, con costillas finas y dos dientecitos arriba.
      if (!f.pincel) {
        M.parche(40, 30, (u, v) => { const t = u * TAU, R = f.w * pow(sin(PI * pow(mezcla(0.02, 0.985, v), 1.55)), 0.62) * (1 + 0.035 * cos(t * 14)); return [cos(t) * R, -0.5 + v * 0.86, sin(t) * R * 0.42] }, { cierra: true, col: (u, v) => rampa(['#2c231c', '#54443a', '#8a755e'], limita(0.32 + 0.3 * cos(u * TAU * 14) + 0.22 * sin(v * 21 + u * 9))), dat: opaco })
        for (const s of [-1, 1]) M.tubo([[s * f.w * 0.22, 0.34, 0, 0.012], [s * f.w * 0.4, 0.44, 0, 0.003]], 5, { col: '#54443a', dat: opaco })
        return
      }
      M.tubo([[0, -0.5, 0, 0.006], [0, -0.3, 0, f.w * 0.62], [0, 0.0, 0, f.w], [0, 0.22, 0, f.w * 0.8], [0, 0.26, 0, f.w * 0.5]], 8, { col: (u, v) => rampa(f.col, limita(0.5 + 0.5 * sin(u * TAU * 4))), dat: lena })
      if (f.pincel) for (let i = 0; i < 11; i++) { const a = i * DORADO; M.tubo([[cos(a) * 0.02, 0.24, sin(a) * 0.02, 0.009], [cos(a) * 0.05, 0.4, sin(a) * 0.05, 0.008], [cos(a) * 0.075, 0.5 + 0.06 * r(), sin(a) * 0.075, 0.002]], 4, { col: f.pincel, dat: [CLASE.seco, 0.5, 0.2, r()] }) }
    })
    partes.push({ n: f.n1 || 'Aquenio: fruto de una sola semilla', p: [-0.12, -0.05, 0.05] })
    if (f.pincel) partes.push({ n: f.n2 || 'Vilano: el pincel', p: [0.1, 0.42, 0.05] })
  },
  nuculas(M, f, r, corte, fino, partes) {
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.5; M.con(coloca([cos(a) * 0.17, -0.06, sin(a) * 0.17], [cos(a) * 0.12, 1, sin(a) * 0.12], 0, [0.16, 0.27, 0.15]), () => M.esfera(1, 18, { col: (u, v) => rampa(['#4a3626', '#6d5238', '#8a6a48'], limita(v + 0.15 * sin(u * 50) * sin(v * 40))), dat: liso })) }
    // El cáliz es un tubo con trece costillas; se abre por el frente para ver el fondo.
    for (const cara of [0, 1]) M.parche(110, 16, (u, v) => {
      const a = PI * 0.93 + u * PI * 1.14, R = mezcla(0.13, 0.4, pow(sin(PI * 0.5 * pow(v, 0.72)), 0.9)) * (1 + 0.035 * cos(a * 13)) - cara * 0.014, alto = 0.86 + 0.05 * cos(a * 5)
      return [cos(a) * R, -0.42 + v * alto, sin(a) * R]
    }, { voltea: !cara, col: (u, v) => funde(rampa(['#93a088', '#8d84a6', '#6f5a9a'], v), '#54447a', 0.35 * pow(0.5 - 0.5 * cos((PI * 0.93 + u * PI * 1.14) * 13), 2)), dat: [CLASE.piel, 0.15, 0.2, 0.5] })
    M.tubo([[0, -0.42, 0, 0.05], [0, -0.58, 0, 0.045]], 10, { col: '#8a9a7a', dat: opaco })
    partes.push({ n: 'Cada núcula guarda una semilla', p: [0.15, 0.05, 0.28] }, { n: 'Cáliz que las protege', p: [-0.37, 0.26, -0.05] })
  },
  ganchos(M, f, r, corte, fino, partes) {
    for (const s of [-1, 1]) M.con(coloca([s * 0.2, 0, 0], [s * 0.16, 1, 0], 0, 1), () => {
      M.parche(28, 16, (u, v) => { const a = u * TAU, R = pow(sin(PI * limita(v)), 0.66) * (1 + 0.07 * cos(a * 9)); return [cos(a) * R * 0.15, 0.42 - v * 0.84, sin(a) * R * 0.13] }, { cierra: true, col: (u, v) => rampa(['#8a7a4a', '#b5a46a', '#c9bb84'], limita(0.5 + 0.5 * cos(u * TAU * 9))), dat: lena })
      for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const a = (i / 5) * TAU + s, v = mezcla(0.12, 0.88, j / 8), R = pow(sin(PI * v), 0.66), p = [cos(a) * R * 0.15, 0.42 - v * 0.84, sin(a) * R * 0.13]; M.tubo([[...p, 0.009], [p[0] + cos(a) * 0.09, p[1] + 0.012, p[2] + sin(a) * 0.09, 0.005], [p[0] + cos(a) * 0.105, p[1] + 0.034, p[2] + sin(a) * 0.105, 0.0015]], 4, { col: '#d9cb94', dat: lena }) }
    })
    partes.push({ n: 'Dos mitades, una semilla en cada una', p: [0.2, -0.02, 0.14] }, { n: 'Ganchos: viajan en el pelo de los animales', p: [-0.42, 0.12, 0.05] })
  },
  // Helecho real: la punta de la fronda se transforma en racimos de cápsulas con esporas.
  racimo(M, f, r, corte, fino, partes) {
    M.tubo([[0, -0.62, 0, 0.016], [0.01, 0, 0, 0.012], [0, 0.5, 0, 0.004]], 6, { col: '#a8854a', dat: lena })
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) M.con(coloca([0, -0.5 + i * 0.13, 0], [s, 0.4, 0.1], 0, 1), () => { for (let j = 0; j < 5; j++) for (const q of [-1, 1]) M.con(coloca([0, 0.05 + j * 0.075, 0], [q, 0.55, 0], 0, 1), () => lamina(M, { largo: 0.15 - j * 0.014, ancho: 0.42, beta: [0.4, 0.5], cae: 0.1, pasos: 8, cara: 3, col: ['#4f8a3a', '#8fb95c'], trans: 0.85 }, r)); M.tubo([[0, 0, 0, 0.007], [0, 0.42, 0, 0.003]], 5, { col: '#8a8a4a', dat: lena }) })
    for (let i = 0; i < 11; i++) for (const s of [-1, 1]) {
      const t = (i + 0.4) / 11, y = -0.2 + t * 0.7, L = 0.26 * pow(1 - t, 0.6) + 0.03, d = [s * 0.8, 0.62, (r() - 0.5) * 0.4], m = round((fino < 0.6 ? 9 : 26) * (L / 0.29)) + 3
      M.tubo([[0, y, 0, 0.005], [d[0] * L, y + d[1] * L, d[2] * L, 0.002]], 4, { col: '#9a7440', dat: lena })
      for (let k = 0; k < m; k++) { const u = (k + 0.5) / m, a = k * DORADO, q = 0.016 * (1.1 - u * 0.5); bola(M, [d[0] * L * u + cos(a) * q, y + d[1] * L * u + sin(a) * q * 0.6, d[2] * L * u + sin(a) * q], 0.0125, rampa(['#7a4a1e', '#b0713a', '#c9924e', '#8a8a3a'], r()), lena, [0, 1, 0], fino < 0.6 ? 4 : 6) }
    }
    partes.push({ n: 'Cápsulas llenas de esporas', p: [0.14, 0.12, 0.03] }, { n: 'Hojitas que no llevan esporas', p: [-0.26, -0.38, 0.02] })
  },
  soros(M, f, r, corte, fino, partes) {
    // Envés de una pinna: cada punto café es un soro lleno de esporangios.
    const n = 9
    M.tubo([[0, -0.62, 0, 0.018], [0, 0, 0.01, 0.014], [0, 0.56, 0, 0.004]], 6, { col: '#8a7a45', dat: lena })
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const t = (i + 0.5) / n, y = -0.5 + t, L = 0.44 * pow(sin(PI * mezcla(0.24, 0.97, t)), 0.7)
      M.con(coloca([0, y, 0], [s, 0.42, 0], 0, 1), () => {
        lamina(M, { largo: L, ancho: 0.115 / L * 1.0, beta: [0.28, 0.6], dientes: [7, 0.1], cae: 0.05, varia: 0, pasos: 16, cara: 4, col: ['#6d8f45', '#8fae5c'], trans: 0.8, brillo: 0.15 }, r)
        for (let j = 0; j < 7; j++) for (const q of [-1, 1]) { const v = (j + 0.7) / 7.6, w = 0.03 * pow(1 - v, 0.4); for (let k = 0; k < (fino < 0.6 ? 2 : 6); k++) { const a = k * DORADO, d = k ? 0.0085 : 0; bola(M, [q * w + cos(a) * d, v * L * 0.92 + sin(a) * d, 0.008 + 0.004 * r()], 0.0075, rampa(['#6a3f1c', '#a5662c', '#c98a44'], r()), lena, [0, 0, 1], 5) } }
      })
    }
    partes.push({ n: 'Soro: montón de cápsulas con esporas', p: [0.17, 0.05, 0.02] }, { n: 'Pínula vista por debajo', p: [-0.3, -0.12, 0.01] }, { n: 'Raquis', p: [0, -0.52, 0.02] })
  },
  bellota(M, f, r, corte, fino, partes) {
    const n = round(20 * fino), cu = (v) => [0.31 * pow(sin(PI * limita(v)), 0.62), mezcla(-0.5, 0.36, v) - (v < 0.08 ? (0.08 - v) * 0.9 : 0)]
    M.parche(corte ? n >> 1 : n, 12, (u, v) => { const a = corte ? PI + u * PI : u * TAU, [R, y] = cu(v); return [cos(a) * R, y, sin(a) * R] }, { cierra: !corte, voltea: true, col: (u, v) => rampa(['#7b4c22', '#b67f3d', '#c99c5a'], v), dat: liso })
    // Cúpula: escamas pequeñas montadas como tejas.
    for (let j = 0; j < 7; j++) for (let i = 0; i < 18; i++) { const a = ((i + (j % 2) * 0.5) / 18) * TAU, v = j / 7, R = 0.35 * cos(v * PI * 0.46); if (corte && sin(a) > 0.02) continue; M.con(coloca([cos(a) * R, 0.17 + v * 0.27, sin(a) * R], [cos(a) * 0.6, 1, sin(a) * 0.6], 0, [0.075, 0.075, 0.03]), () => M.esfera(1, 5, { col: rampa(['#7d6a4c', '#a8926c'], r()), dat: lena })) }
    M.tubo([[0, 0.42, 0, 0.035], [0.02, 0.6, 0, 0.03]], 6, { col: '#6d5b3f', dat: lena })
    if (!corte) return
    const aro = (a, b, y0, y1, c, z) => M.parche(30, 3, (u, v) => { const t = u * TAU; return [sin(t) * a * (1 - v), mezcla(y0, y1, 0.5) + cos(t) * ((y1 - y0) / 2) * (1 - v), z] }, { cierra: true, voltea: true, col: c, dat: jugo })
    aro(0.31, 0, -0.5, 0.36, '#a8743a', 0.001); aro(0.285, 0, -0.45, 0.32, '#efdcae', 0.003); aro(0.05, 0, -0.44, -0.26, '#d9b767', 0.006)
    partes.push({ n: 'Cúpula', p: [0.3, 0.3, 0] }, { n: 'Pericarpio', p: [0.296, 0.0, 0] }, { n: 'Cotiledones (reserva)', p: [0.1, 0.05, 0.01] }, { n: 'Embrión', p: [0, -0.35, 0.01] })
  },
  vaina(M, f, r, corte, fino, partes) {
    const n = f.n, w = f.w, cu = f.curva || 0, ce = f.ceñida ?? 0.16, nv = round(n * 5 * fino) + 6,
      en = (v) => { const h = pow(sin(PI * limita(v * 0.96 + 0.02)), 0.32), s = 0.5 + 0.5 * cos(TAU * (limita((v - 0.06) / 0.88) * n - 0.5)); return [cu * sin(PI * v) * 2, 0.5 - v, w * h * (1 - ce * (1 - s)), w * 0.38 * h * (ce ? 0.45 + 0.55 * s : 1)] }
    M.parche(corte ? 6 : 12, nv, (u, v) => { const [x, y, a, b] = en(v), t = corte ? PI + u * PI : u * TAU; return [x + cos(t) * a, y, sin(t) * b] }, { cierra: !corte, voltea: false, col: (u, v) => rampa(f.col, limita(0.5 + 0.4 * sin(v * 40 + u * 9))), dat: f.lena ? lena : opaco })
    const k = en(0)
    M.tubo([[k[0], 0.49, 0, 0.012], [k[0] + 0.01, 0.6, 0, 0.012]], 5, { col: f.col[0], dat: lena })
    if (!corte) return
    for (let i = 0; i < n; i++) { const [x, y] = en(0.06 + (0.88 * (i + 0.5)) / n); grano(M, [x, y, -w * 0.05], w * 0.42, (0.33 / n) * 1.1, w * 0.3, f.grano[i % 2], r) }
    const [x, y] = en(0.06 + (0.88 * 1.5) / n)
    partes.push({ n: 'Vaina (pericarpio)', p: [en(0.3)[0] + w * 0.9, 0.2, 0] }, { n: 'Semillas', p: [x, y, 0.02] }, { n: 'Sutura: por aquí se abre', p: [en(0.8)[0] - w * 0.85, -0.3, 0] })
  },
  samara(M, f, r, corte, fino, partes) {
    for (const s of [-1, 1]) {
      M.con(coloca([s * 0.1, 0.3, 0], [s * 0.72, -0.7, 0], 0, 1), () => lamina(M, { largo: 0.86, ancho: 0.32, beta: [0.55, 0.42], cae: 0.12, clase: CLASE.paralela, trans: 0.9, col: ['#a4894f', '#d6b877'], varia: 0.02, pasos: 9 }, r))
      M.con(coloca([s * 0.13, 0.27, 0.005], [s * 0.72, -0.7, 0], 0, [0.075, 0.1, 0.05]), () => M.esfera(1, 9, { col: '#8a6a3a', dat: opaco }))
    }
    M.tubo([[0, 0.31, 0, 0.012], [0, 0.55, 0, 0.01]], 5, { col: '#8d7a4d', dat: lena })
    partes.push({ n: 'Ala: la hace girar al caer', p: [0.42, -0.02, 0.01] }, { n: 'Semilla', p: [-0.14, 0.25, 0.05] })
  },
  mazorca(M, f, r, corte, fino, partes) {
    const filas = 14, n = round(34 * (fino < 0.6 ? 0.6 : 1)), R = (v) => 0.135 * pow(sin(PI * limita(0.13 + v * 0.8)), 0.5)
    M.torno(12, 6, (v) => [R(v) * 0.82, -0.44 + v * 0.9], { col: '#d9c58c', dat: opaco })
    for (let j = 0; j < n; j++) for (let i = 0; i < filas; i++) {
      const v = (j + 0.5) / n, a = ((i + (j % 2) * 0) / filas) * TAU + (r() - 0.5) * 0.05, q = R(1 - v)
      M.con(coloca([cos(a) * q, 0.46 - v * 0.9, sin(a) * q], [0, 1, 0], -a, [0.034, (0.45 / n) * 1.12, (PI * q) / filas]), () => M.esfera(1, 6, { col: rampa(['#d98f12', '#f2bd33', '#f9d768'], r()), dat: [CLASE.piel, 0.25, 0.8, r()] }))
    }
    // Totomoxtle abierto y cabellos: cada cabello es el estilo de una flor.
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; M.con(coloca([cos(a) * 0.06, -0.47, sin(a) * 0.06], [cos(a) * 0.9, 0.8, sin(a) * 0.9], 0, 1), () => lamina(M, { largo: 0.92, ancho: 0.24, beta: [0.45, 0.9], cae: 0.6, clase: CLASE.paralela, col: ['#9fae5e', '#c6cc88'], trans: 0.7, pasos: 8 }, r)) }
    for (let i = 0; i < 26 * fino; i++) { const a = r() * TAU, l = 0.12 + 0.12 * r(); M.tubo([[0, 0.44, 0, 0.0025], [cos(a) * l * 0.4, 0.5 + l * 0.6, sin(a) * l * 0.4, 0.0022], [cos(a) * l, 0.5 + l * 0.3, sin(a) * l, 0.0015]], 3, { col: rampa(['#8a4a22', '#d8a94c'], r()), dat: lena }) }
    partes.push({ n: 'Cada grano es un fruto (cariópside)', p: [0.14, 0.1, 0.05] }, { n: 'Totomoxtle (brácteas)', p: [0.45, 0.05, 0.1] }, { n: 'Cabellos (estilos)', p: [0.06, 0.58, 0.05] })
  },
  fresa(M, f, r, corte, fino, partes) {
    const p = (v) => [0.42 * pow(sin(PI * limita(v * 0.94 + 0.02)), 0.72) * mezcla(0.5, 1.12, pow(v, 0.8)), -0.5 + v * 0.86], n = round(20 * fino)
    M.parche(corte ? n >> 1 : n, 14, (u, v) => { const a = corte ? PI + u * PI : u * TAU, [R, y] = p(v); return [cos(a) * R, y, sin(a) * R] }, { cierra: !corte, voltea: true, col: (u, v) => rampa(['#a50d12', '#d3201c', '#e2452e'], v), dat: liso })
    const ns = 130 * fino * (fino < 0.5 ? 0.7 : 1), ls = fino < 0.5 ? 3 : 5
    for (let i = 0; i < ns; i++) { const v = mezcla(0.06, 0.9, (i + 0.5) / ns), a = i * DORADO, [R, y] = p(v); if (corte && sin(a) > -0.05) continue; M.con(coloca([cos(a) * R, y, sin(a) * R], [cos(a) * 0.3, 1, sin(a) * 0.3], 0, [0.012, 0.021, 0.01]), () => M.esfera(1, ls, { col: '#e8c65a', dat: opaco })) }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; if (corte && sin(a) > 0.3) continue; M.con(coloca([0, 0.35, 0], [cos(a), 0.25, sin(a)], 0, 1), () => lamina(M, { largo: 0.36, ancho: 0.36, beta: [0.6, 1.2], cae: -0.4, col: ['#4b7a2b', '#7fa84a'], pasos: 4, cara: 2 }, r)) }
    M.tubo([[0, 0.33, 0, 0.022], [0.02, 0.62, 0, 0.018]], 6, { col: '#7d9a4a', dat: lena })
    if (corte) {
      const capa = (k, c, z) => M.parche(2, 16, (u, v) => { const [R, y] = p(v); return [(u * 2 - 1) * R * k, y * k + (k - 1) * 0.05, z] }, { voltea: true, col: c, dat: jugo })
      capa(1, '#cf231c', 0.001); capa(0.86, '#ee6a52', 0.003); capa(0.55, '#f9c4ae', 0.005); capa(0.25, '#fdf0e6', 0.007)
      partes.push({ n: 'Receptáculo de la flor: la parte roja', p: [0.1, -0.05, 0.02] })
    }
    partes.push({ n: 'Aquenio: el verdadero fruto', p: [-0.3, 0.05, corte ? 0.02 : 0.24] }, { n: 'Cáliz', p: [0.24, 0.42, 0.05] })
  },
  pina(M, f, r, corte, fino, partes) {
    const p = (v) => 0.3 * pow(sin(PI * limita(v * 0.9 + 0.05)), 0.42), n = round(120 * (fino < 0.6 ? 0.55 : 1))
    M.parche(corte ? 9 : 16, 8, (u, v) => { const a = corte ? PI + u * PI : u * TAU; return [cos(a) * p(v) * 0.96, -0.5 + v * 0.66, sin(a) * p(v) * 0.96] }, { cierra: !corte, voltea: true, col: '#8a5a1c', dat: opaco })
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n, a = i * DORADO, R = p(v), t = 0.62 / sqrt(n)
      if (corte && sin(a) > 0.02) continue
      M.con(coloca([cos(a) * R, -0.5 + v * 0.66, sin(a) * R], [cos(a), 0.15, sin(a)], 0, [t, 0.03, t]), () => { M.esfera(1, 6, { col: rampa(['#a86a1a', '#d99a2b', '#8c8a35'], limita(v * 0.8 + r() * 0.3)), dat: opaco }); M.tubo([[0, 0.5, 0, 0.2], [0.1, 1.9, 0, 0.03]], 3, { col: '#b58a4a', dat: lena }) })
    }
    for (let i = 0; i < 34 * fino; i++) { const t = i / (34 * fino), a = i * DORADO; M.con(coloca([cos(a) * 0.05, 0.14 + 0.05 * (1 - t), sin(a) * 0.05], [cos(a) * mezcla(0.9, 0.08, t), 1, sin(a) * mezcla(0.9, 0.08, t)], 0, 1), () => lamina(M, { largo: mezcla(0.2, 0.36, t), ancho: 0.14, beta: [0.3, 1], cae: 0.5 * (1 - t), clase: CLASE.paralela, col: ['#4c7040', '#86a565'], pasos: 5, cara: 2, pliegue: 0.4 }, r)) }
    if (corte) {
      M.parche(24, 24, (u, v) => { const s = u * 2 - 1; return [s * p(v) * 0.99, -0.5 + v * 0.66, 0.004] }, { voltea: true, dat: jugo, col: (u, v) => { const s = abs(u * 2 - 1); return s < 0.2 ? funde('#f6dc7a', '#f0d064', s * 5) : funde('#f7c52f', '#eaa91c', 0.5 + 0.5 * sin(v * 60) * sin(s * 20)) } })
      partes.push({ n: 'Eje: el tallo de la inflorescencia', p: [0, -0.2, 0.01] }, { n: 'Pulpa: ovarios unidos', p: [0.17, -0.1, 0.01] })
    }
    partes.push({ n: 'Cada «ojo» fue una flor', p: [-0.28, -0.05, corte ? 0 : 0.1] }, { n: 'Corona: hojas que pueden dar otra planta', p: [0.1, 0.36, 0.05] })
  },
  platano(M, f, r, corte, fino, partes) {
    const en = (v) => { const a = (v - 0.5) * 1.5; return [cos(a) * 0.72 - 0.62, 0.5 - v * 1.0, 0, 0.098 * pow(sin(PI * limita(v * 0.9 + 0.05)), 0.4) * (v < 0.1 ? 0.45 + v * 5.5 : 1)] }, fin = corte ? 0.5 : 1, m = round(16 * fino)
    M.parche(15, m, (u, v) => { const [x, y, , R] = en(v * fin), a = u * TAU, k = R * (1 + 0.07 * cos(a * 5)); return [x + cos(a) * k, y, sin(a) * k] }, { cierra: true, col: (u, v) => funde(rampa(['#8a9a35', '#f0c52e', '#f6d13c', '#5a4420'], corte ? v * 0.55 : v), '#6b4a1c', 0.12 * pow(abs(cos(u * PI * 5)), 9)), dat: liso })
    if (corte) {
      const [x, y, , R] = en(0.5)
      for (const [k, k2, c] of [[1, 0.86, '#f3dc7a'], [0.86, 0.36, '#fdf3cf'], [0.36, 0, '#f1dfa4']]) M.parche(30, 3, (u, v) => { const a = u * TAU, q = R * mezcla(k, k2, v) * (1 + 0.07 * k * cos(a * 5)); return [x + cos(a) * q, y - 0.001, sin(a) * q] }, { cierra: true, voltea: true, col: c, dat: jugo })
      for (let i = 0; i < 12; i++) { const a = floor(i / 4) * (TAU / 3) + 0.3 + (i % 2) * 0.25, q = R * (0.14 + 0.05 * (i % 4)); M.con(coloca([x + cos(a) * q, y - 0.004, sin(a) * q], [0, 1, 0], 0, 0.0045), () => M.esfera(1, 5, { col: '#5a3a20', dat: opaco })) }
      partes.push({ n: 'Exocarpo (cáscara)', p: [x + R * 0.93, y, 0.02] }, { n: 'Pulpa', p: [x + R * 0.6, y, R * 0.3] }, { n: 'Semillas que no se desarrollan', p: [x, y, 0.02] })
    }
  },
  cono(M, f, r, corte, fino, partes) {
    const n = round(90 * fino)
    M.torno(10, 6, (v) => [0.2 * pow(sin(PI * limita(v * 0.9 + 0.06)), 0.6), -0.5 + v * 0.95], { col: '#4a3222', dat: lena })
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n, a = i * DORADO, R = 0.22 * pow(sin(PI * limita(v * 0.86 + 0.08)), 0.7), y = 0.45 - v * 0.95
      M.con(coloca([cos(a) * R * 0.7, y, sin(a) * R * 0.7], [cos(a), -0.35, sin(a)], 0, 1), () => lamina(M, { largo: 0.2 * mezcla(0.7, 1, sin(PI * v)), ancho: 0.85, beta: [0.8, 0.35], cae: -0.5, copa: 0.3, clase: CLASE.seco, trans: 0, col: ['#5c3d26', '#a87b4e'], pasos: 4, cara: 3, varia: 0.05 }, r))
    }
    M.tubo([[0, 0.4, 0, 0.05], [0.02, 0.6, 0, 0.045]], 6, { col: '#5a432d', dat: lena })
    partes.push({ n: 'Escamas con dos semillas cada una', p: [0.3, 0, 0.1] })
  },
}
