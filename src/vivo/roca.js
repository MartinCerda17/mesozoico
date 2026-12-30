import { BufferAttribute, BufferGeometry } from 'three'
import { PI, TAU, abs, cos, hypot, max, mezcla, round, semilla, sin } from './base.js'

// Piedra: una esfera achatada con caras partidas. Usa el mismo material que las cortezas.
export function roca(sp, lod, v) {
  const { talla: T, chata = 0.62, filo = 0.5 } = sp.roca,
    r = semilla((sp.semilla || 1) * 31 + v * 977),
    m = [22, 12, 7][lod],
    n = [14, 8, 5][lod],
    // Planos de fractura: recortan la esfera y le dan caras.
    cortes = Array.from({ length: 11 }, () => {
      const a = r() * TAU,
        y = r() * 1.6 - 0.6,
        c = Math.sqrt(max(0, 1 - y * y))
      return [cos(a) * c, y, sin(a) * c, mezcla(0.62, 0.95, r())]
    }),
    f = [r() * 9, r() * 9, r() * 9],
    pos = [],
    uv = [],
    vida = [],
    ejes = [],
    idx = []
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= m; i++) {
      const a = ((i % m) / m) * TAU,
        b = (j / n) * PI,
        d = [cos(a) * sin(b), cos(b), sin(a) * sin(b)]
      let k = 1
      for (const [x, y, z, h] of cortes) {
        const p = d[0] * x + d[1] * y + d[2] * z
        if (p > 0) k = Math.min(k, mezcla(1, h / p, p > h ? 0.94 : 0))
      }
      k *= 1 + 0.05 * sin(d[0] * 5 + f[0]) * cos(d[2] * 6 + f[1]) + 0.025 * sin(d[1] * 13 + d[0] * 11 + f[2])
      const p = [d[0] * k * T, (d[1] * k * chata + chata * 0.42) * T, d[2] * k * T * 0.84]
      pos.push(...p)
      uv.push((i / m) * max(1, round(T * 2.2)), (j / n) * max(1, round(T * 1.4)))
      vida.push(0, 255, round(255 * r()), round(255 * mezcla(0.45, 1, max(0, Math.min(1, p[1] / (T * 0.4))))))
      ejes.push(0, 0, 0)
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < m; i++) {
      const a = j * (m + 1) + i,
        b = a + m + 1
      idx.push(a, a + 1, b, a + 1, b + 1, b)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos), 3))
  g.setIndex(new BufferAttribute(Uint16Array.from(idx), 1))
  g.computeVertexNormals()
  const N = g.attributes.normal.array,
    q = new Int8Array((N.length / 3) * 4)
  // Se cierra la costura: el primer y el último meridiano comparten normal.
  for (let j = 0; j <= n; j++) {
    const a = (j * (m + 1)) * 3,
      b = a + m * 3
    for (let c = 0; c < 3; c++) N[a + c] = N[b + c] = N[a + c] + N[b + c]
  }
  for (let i = 0; i < N.length / 3; i++) {
    const l = hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1
    for (let c = 0; c < 3; c++) q[i * 4 + c] = round((N[i * 3 + c] / l) * 127)
  }
  g.setAttribute('normal', new BufferAttribute(q, 4, true))
  g.setAttribute('uv', new BufferAttribute(Float32Array.from(uv), 2))
  g.setAttribute('vida', new BufferAttribute(Uint8Array.from(vida), 4, true))
  if (!lod) g.setAttribute('eje', new BufferAttribute(Float32Array.from(ejes), 3))
  return g
}
