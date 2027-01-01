import { TAU, abs, floor, hypot, limita, max, min, semilla, sqrt, suave } from './base.js'

// Decide dónde nace cada planta: respeta agua, veredas y claros, y deja aire entre troncos.
// receta: [{ id, n, radio, orilla: [cerca, lejos], claro, sombra, grupo, zona }]
export function reparte(T, receta, { sem = 1, mitad = T.lado * 0.47, libre = () => true } = {}) {
  const r = semilla(sem),
    celda = 4,
    C = new Map(),
    clave = (x, z) => floor(x / celda) * 8192 + floor(z / celda),
    cerca = (x, z, d) => {
      const k = Math.ceil((d + 9) / celda)
      for (let i = -k; i <= k; i++)
        for (let j = -k; j <= k; j++) for (const q of C.get(clave(x + i * celda, z + j * celda)) || []) if (hypot(q[0] - x, q[1] - z) < d + q[2]) return true
      return false
    },
    sale = new Map(),
    // Las especies grandes escogen lugar primero.
    orden = [...receta].sort((a, b) => (b.radio || 1) - (a.radio || 1))
  for (const e of orden) {
    const l = sale.get(e.id) || [],
      [a, b] = e.orilla || [1.5, 1e9],
      z0 = e.zona
    const planta = (x, z, talla) => {
      const y = T.altura(x, z)
      l.push({ x, y: y - (e.hunde ?? 0.04) * (e.sesgo ? talla : 1), z, giro: r() * TAU, talla, azar: r(), v: floor(r() * 8), zona: e.zona?.id })
    }
    for (const f of e.fijos || []) {
      planta(f[0], f[1], f[2] || 1)
      C.has(clave(f[0], f[1])) || C.set(clave(f[0], f[1]), [])
      C.get(clave(f[0], f[1])).push([f[0], f[1], e.radio || 1])
    }
    let hechas = 0,
      nido = null
    for (let i = 0; i < e.n * 40 && hechas < e.n; i++) {
      let x, z
      if (nido && nido.q > 0) {
        const an = r() * TAU,
          d = sqrt(r()) * nido.r
        x = nido.x + Math.cos(an) * d
        z = nido.z + Math.sin(an) * d
        nido.q--
      } else {
        const m = z0 ? z0.r : mitad
        x = (z0 ? z0.x : 0) + (r() * 2 - 1) * m
        z = (z0 ? z0.z : 0) + (r() * 2 - 1) * m
        if (z0 && hypot(x - z0.x, z - z0.z) > z0.r) continue
        if (e.grupo) nido = { x, z, r: e.grupo[1], q: floor(e.grupo[0] * (0.5 + r())) }
      }
      if (abs(x) > mitad || abs(z) > mitad) continue
      const q = T.rio(x, z)
      if (q < a || q > b) continue
      if (T.vereda(x, z) < (e.vereda ?? 0.5) + (e.radio || 0.5) * 0.35) continue
      const c = T.claro(x, z)
      if (e.claro === false ? c > 0.25 : e.claro === true ? c < 0.35 : c > 0.25 && r() < c * (e.enClaro ?? 0.92)) continue
      if (T.pendiente(x, z) > (e.pendiente ?? 0.75)) continue
      if (e.radio && cerca(x, z, e.radio)) continue
      if (!libre(x, z, e)) continue
      planta(x, z, e.talla ? e.talla[0] + (e.talla[1] - e.talla[0]) * r() ** (e.sesgo || 1) : 0.78 + 0.42 * r())
      if (e.radio) {
        const k = clave(x, z)
        C.has(k) || C.set(k, [])
        C.get(k).push([x, z, e.radio])
      }
      hechas++
    }
    sale.set(e.id, l)
  }
  return sale
}
