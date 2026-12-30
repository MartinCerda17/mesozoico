import { InstancedBufferAttribute, InstancedMesh, Matrix4, Vector3, Vector4 } from 'three'
import { Malla, coloca, limita, max, semilla, tono } from './base.js'
import { esqueleto, follaje as geoFollaje, madera as geoMadera } from './arbol.js'
import { cartas, corteza } from './horno.js'
import { hoja, ramita } from './hoja.js'
import { follaje, madera, solido } from './materia.js'
import { roca } from './roca.js'

const PARTES = ['madera', 'follaje', 'solido']
// Piezas con volumen propio: cactus, magueyes, flores y frutos.
function cuerpo(sp, E, l, v) {
  const M = new Malla()
  sp.cuerpo(M, semilla((sp.semilla || 1) * 53 + v * 7), l, E)
  return M.idx.length ? M.geometria({ verticilos: true, ejes: !l }) : null
}
// Una especie lista para sembrarse: texturas horneadas una vez y mallas en tres niveles de detalle.
const M_HOJA = 0,
  M_SECA = 1
// Una pantalla con más puntos delata antes al retrato: ahí conviene que el árbol con volumen dure más lejos.
export const nitidez = { lejos: 1 }
// Distancia (en metros por unidad de talla) a la que cambia cada nivel, según la altura de la planta.
export const tramos = (alto, k = 1) => {
  const a = max(2, alto) * k,
    // Las plantas bajas se ven de cerca: su retrato entra más lejos. Y un árbol enorme no pasa de cien metros y pico.
    z = Math.min(a * 6 * (alto < 5 ? 1.7 : 1) * nitidez.lejos, 112 + (nitidez.lejos - 1) * 56),
    m = Math.min(a * 3.2, z * 0.86)
  return [
    [0, 0, a * 1.15, a * 1.25],
    [a * 1.15, a * 1.25, m * 0.94, m],
    [m * 0.94, m, z * 0.93, z],
  ]
}
export function especie(R, sp, { px = 512, corte = 512, variantes = 2, niveles = [0, 1, 2], detalle = 1, crece } = {}) {
  const r = semilla((sp.semilla || 1) * 101 + 7),
    F = sp.follaje || {},
    roseta = !!sp.roseta,
    esMata = !!sp.mata,
    dibujos = [],
    cuales = [0, -1, -1, -1]
  // La fronda se dibuja con sus proporciones reales y se ensancha para aprovechar toda la carta.
  const fronda = (M, h) => M.con(new Matrix4().makeScale(1 / sp.roseta.ancho, 1, 1 / sp.roseta.ancho), () => hoja(M, { ...h, largo: 0.96, sinPeciolo: true, cae: 0, varia: 0 }, r))
  if (esMata) {
    // Cada dibujo es una planta entera; el tercero es la misma planta en flor.
    const q = sp.mata,
      d = (f) => (M) => M.con(new Matrix4().makeScale(1 / q.ancho, 1, 1 / q.ancho), () => f(M, r))
    for (let i = 0; i < (q.dibujos ?? 2); i++) dibujos.push(d((M, r) => q.dibuja(M, r, i, false)))
    if (sp.florece) {
      cuales[1] = dibujos.length
      dibujos.push(d((M, r) => q.dibuja(M, r, 0, true)))
    }
    if (sp.fructifica) {
      cuales[3] = dibujos.length
      dibujos.push(d((M, r) => q.dibuja(M, r, 0, false, true)))
    }
  } else if (roseta) {
    dibujos.push((M) => fronda(M, sp.hoja))
    dibujos.push((M) => fronda(M, { ...sp.hoja, col: ['#5d4526', '#8a6b3c'], nervio: '#6d5330', trans: 0.2, clase: 7 }))
  } else if (sp.ramita) {
    dibujos.push((M) => ramita(M, sp, r))
    dibujos.push((M) => ramita(M, sp, r))
    if (sp.florece) {
      cuales[1] = dibujos.length
      dibujos.push((M) => ramita(M, sp, r, { desnuda: !sp.florece.conHoja, extra: sp.florece.dibuja }))
    }
    if (sp.caduca) {
      cuales[2] = dibujos.length
      dibujos.push((M) => ramita(M, sp, r, { desnuda: true }))
    }
    if (sp.fructifica) {
      cuales[3] = dibujos.length
      dibujos.push((M) => ramita(M, sp, r, { extra: sp.fructifica.dibuja }))
    }
  }
  // Rama completa para media distancia: muchas ramitas juntas, con las hojas a su tamaño verdadero.
  let ramo = 0
  if (sp.ramita && niveles.includes(2)) {
    ramo = dibujos.length
    dibujos.push((M) => {
      const una = [0, 1].map(() => {
          const m = new Malla()
          ramita(m, sp, r)
          return m
        }),
        // Ramitas separadas y a distinta profundidad: la silueta queda rota y se ve luz entre las hojas.
        n = 9
      M.tubo([0, 0.4, 0.8].map((t) => [0.015 * Math.sin(t * 5), t, 0, 0.009 - t * 0.007]), 4, { col: sp.ramita.madera || '#6a5a41', dat: [0, 0, 0.25, 0.5] })
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          s = i % 2 ? 1 : -1,
          a = i === n - 1 ? 0.05 : s * (78 - 50 * t + 14 * (r() - 0.5)) * 0.01745,
          fondo = (i % 3) / 2,
          talla = 0.40 * (0.72 + 0.42 * r()),
          // Tallo que sostiene cada ramita lejos del eje.
          l = i === n - 1 ? 0 : 0.10 + 0.05 * r(),
          p = [Math.sin(a) * l, 0.02 + t * 0.6 + Math.cos(a) * l, 0.05 - fondo * 0.14]
        M.tubo([[0, 0.02 + t * 0.6, 0, 0.004], [...p, 0.003]], 3, { col: sp.ramita.madera || '#6a5a41', dat: [0, 0, 0.25, 0.5] })
        M.pega(una[i % 2], coloca(p, [Math.sin(a), Math.cos(a), (r() - 0.5) * 0.4], (r() - 0.5) * 1.1, talla), 1.08 - fondo * 0.26)
      }
    })
  }
  // La flor vista de frente: su eje apunta a quien la mira.
  let flor = 0
  if (sp.flores) {
    flor = dibujos.length
    dibujos.push((M) => M.con(coloca([0, 0.5, 0], [0, 0, 1], 0, 1), () => sp.flores.dibuja(M, r)))
  }
  const columnas = 2,
    filas = Math.ceil(dibujos.length / 2),
    ancho = Math.round(px * (sp.angosta ?? sp.roseta?.angosta ?? (roseta ? 0.5 : esMata ? limita(sp.mata.ancho, 0.25, 1) : 1))),
    hechas = dibujos.length ? cartas(R, dibujos, { columnas, ancho, alto: px }) : null,
    piel = sp.corteza ? corteza(R, sp.corteza, corte) : null,
    porte = [sp.alto, sp.rigidez ?? 0.012],
    T = tramos(sp.alto, detalle * (sp.detalle ?? 1)),
    temporada = { value: new Vector4(1, sp.flores?.siempre ?? 0, 0, 0) },
    tinte = { tinteA: { value: new Vector3(...tono(sp.otono?.[0] || '#c8892c')) }, tinteB: { value: new Vector3(...tono(sp.otono?.[1] || '#a3411f')) } },
    partes = []
  let tri = []
  for (let v = 0; v < variantes; v++) {
    const E = esqueleto(sp, v + 1)
    for (const l of niveles) {
      const gm = sp.roca ? roca(sp, l, v) : piel && E.tallos.length ? geoMadera(E, sp, l) : null,
        gf = hechas ? geoFollaje(E, sp, l, v + 1, flor, ramo) : null,
        gs = sp.cuerpo ? cuerpo(sp, E, l, v) : null,
        tr = [...T[l]]
      if (l === niveles[0]) tr[0] = tr[1] = 0
      if (l === niveles[niveles.length - 1]) ((tr[2] = 1e8), (tr[3] = 1e9))
      const p = { v, l, tramo: tr }
      if (gm) p.madera = { g: gm, ...madera({ corteza: piel, porte, tramo: tr, crece, conEje: l === 0, liquen: sp.corteza.liquen ?? 0 }) }
      if (gs) p.solido = { g: gs, ...solido({ porte, tramo: tr, crece, temporada, conEje: l === 0 }) }
      if (gf) p.follaje = { g: gf, ...follaje({ cartas: hechas, tam: gf.userData.tam, porte, columnas, filas, tramo: tr, cuales, plana: roseta, clave: esMata ? 'm' : '', relieve: sp.relieve ?? 0.7, pasa: F.pasa, temporada, tinte, crece }) }
      tri[l] = ((gm?.index.count || 0) + (gf?.index.count || 0) + (gs?.index.count || 0)) / 3
      partes.push(p)
    }
  }
  return { sp, partes, temporada, tinte, tri, cartas: hechas, piel, tramos: T, libera() {
    hechas?.libera()
    piel?.libera()
    for (const p of partes) for (const k of PARTES) if (p[k]) (p[k].g.dispose(), p[k].m.dispose(), p[k].d.dispose())
  } }
}
// Mallas repetidas: una por nivel, variante y tejido.
export function repite(E, tope, sombra = true) {
  const mallas = []
  for (const p of E.partes)
    for (const k of PARTES) {
      const q = p[k]
      if (!q) continue
      const ind = new InstancedBufferAttribute(new Float32Array(tope * 4), 4),
        g = q.g.clone()
      g.setAttribute('ind', ind)
      const o = new InstancedMesh(g, q.m, tope)
      o.customDepthMaterial = q.d
      o.castShadow = sombra
      o.receiveShadow = true
      o.frustumCulled = false
      o.count = 0
      o.userData = { v: p.v, l: p.l, tramo: p.tramo, ind, parte: k }
      mallas.push(o)
    }
  return mallas
}
