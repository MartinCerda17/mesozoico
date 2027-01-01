import { Frustum, Matrix4, Ray, Sphere, Vector3 } from 'three'
import { cos, floor, hypot, max, min, sin, sqrt } from './base.js'
import { limpiaMesa } from './horno.js'
import { repite } from './planta.js'
import { lejanos, retrato } from './lejano.js'
import { aire } from './materia.js'

// Siembra muchas plantas y decide, por cada una, con cuánto detalle vale la pena dibujarla.
const PV = new Matrix4(),
  F = new Frustum(),
  B = new Sphere()
export function bosque(S, R, { px = 128 } = {}) {
  const grupos = []
  // lista: [{ x, y, z, giro, talla, azar, v }]
  // presta: un grupo de otro bosque con la misma especie. Se usan sus texturas y retratos, y siguen siendo suyos.
  function siembra(E, lista, { lejos = true, alcance = 1e9, sombra = true, celda = 36, foto = 1, ligera = false, presta = null, fino = 1 } = {}) {
    // Se ordenan por cuadros del terreno: así se descarta de golpe todo un cuadro que no se ve.
    const clave = (q) => floor(q.x / celda) * 4096 + floor(q.z / celda)
    lista = [...lista].sort((a, b) => clave(a) - clave(b))
    const V = 1 + max(...E.partes.map((p) => p.v)),
      n = lista.length,
      g = { E, n, V, alcance, x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), c: new Float32Array(n), s: new Float32Array(n), t: new Float32Array(n), a: new Float32Array(n), v: new Uint8Array(n), nivel: new Uint8Array(n), crece: new Float32Array(n).fill(1), ve: new Float32Array(n).fill(1), radio: 1, alto: E.sp.alto, sale: [], lista, presta }
    lista.forEach((q, i) => {
      g.x[i] = q.x
      g.y[i] = q.y
      g.z[i] = q.z
      g.t[i] = q.talla
      g.c[i] = cos(q.giro) * q.talla
      g.s[i] = sin(q.giro) * q.talla
      g.a[i] = q.azar
      g.v[i] = q.v % V
    })
    const cuenta = Array.from({ length: V }, (_, v) => g.v.reduce((s, x) => s + (x === v), 0))
    for (const o of repite(E, max(1, ...cuenta), sombra)) {
      const { v, l } = o.userData
      let k = g.sale.find((q) => q.v === v && q.l === l)
      if (!k) {
        g.sale.push((k = { v, l, tramo: o.userData.tramo, mallas: [], ind: o.userData.ind, mat: o.instanceMatrix, n: 0 }))
      } else {
        o.instanceMatrix = k.mat
        o.geometry.setAttribute('ind', k.ind)
      }
      // De cerca a lejos: lo que ya está tapado cuesta mucho menos.
      o.renderOrder = l
      k.mallas.push(o)
      S.add(o)
    }
    if (lejos) {
      const T = E.tramos[2]
      g.retratos = []
      for (let v = 0; v < V; v++) {
        const r = presta?.retratos?.[v] || retrato(R, E, { px: Math.max(32, Math.round((px * foto) / 16) * 16), variante: v }),
          o = lejanos(E, r, max(1, cuenta[v]), [T[2], T[3], 0, 0])
        g.retratos.push(r)
        o.renderOrder = 3
        g.sale.push({ v, l: 3, tramo: [T[2], T[3], 1e8, 1e9], mallas: [o], ind: o.userData.ind, mat: o.instanceMatrix, n: 0 })
        S.add(o)
      }
      for (const k of g.sale) if (k.l === 2) for (const o of k.mallas) for (const m of [o.material, o.customDepthMaterial]) m.uniforms.tramo.value.set(k.tramo[0], k.tramo[1], T[2], T[3])
      for (const k of g.sale) if (k.l === 2) k.tramo = [k.tramo[0], k.tramo[1], T[2], T[3]]
    }
    if (alcance < 1e8) {
      const l = max(...g.sale.map((k) => k.l))
      for (const k of g.sale) if (k.l === l) {
        k.tramo = [k.tramo[0], k.tramo[1], alcance * 0.78, alcance]
        for (const o of k.mallas) for (const m of [o.material, o.customDepthMaterial]) m.uniforms.tramo.value.set(...k.tramo)
      }
    }
    // Sombra ligera: de cerca la planta se ve con volumen, pero la sombra la dan sus cartas. A esa talla no se nota y cuesta mil veces menos.
    if (ligera) for (const k of g.sale) {
      // El paso de carta a volumen es casi de golpe: así no quedan flores a medio borrar frente a los ojos.
      const x = E.tramos[0][3]
      if (k.l === 0) {
        k.tramo = [0, 0, x * 0.985, x]
        for (const o of k.mallas) ((o.castShadow = false), o.material.uniforms.tramo.value.set(...k.tramo))
      }
      if (k.l === 1) {
        for (const o of k.mallas) o.material.uniforms.tramo.value.set(x * 0.97, x * 0.985, k.tramo[2], k.tramo[3])
        k.tramo = [0, 0, k.tramo[2], k.tramo[3]]
        for (const o of k.mallas) o.customDepthMaterial.uniforms.tramo.value.set(...k.tramo)
      }
    }
    // fino: las que quedan junto a quien mira guardan su detalle hasta más lejos.
    if (fino !== 1) for (const k of g.sale) {
      const mas = (t) => t.map((x) => (x < 1e7 ? x * fino : x))
      k.tramo = mas(k.tramo)
      for (const o of k.mallas) for (const m of [o.material, o.customDepthMaterial]) if (m?.uniforms?.tramo) m.uniforms.tramo.value.fromArray(mas(m.uniforms.tramo.value.toArray()))
    }
    // Radio de la copa para descartar lo que no se ve.
    const p = E.partes[0]
    for (const q of [p.madera, p.follaje, p.solido])
      if (q) {
        q.g.computeBoundingSphere()
        g.radio = max(g.radio, q.g.boundingSphere.radius + hypot(q.g.boundingSphere.center.x, q.g.boundingSphere.center.z) + (q === p.follaje ? q.uniforms.tam.value * 0.5 : 0))
      }
    g.celdas = []
    for (let i = 0; i < n; ) {
      const k = clave(lista[i]),
        ini = i
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9,
        y0 = 1e9,
        y1 = -1e9
      for (; i < n && clave(lista[i]) === k; i++) {
        const q = lista[i]
        x0 = min(x0, q.x)
        x1 = max(x1, q.x)
        z0 = min(z0, q.z)
        z1 = max(z1, q.z)
        y0 = min(y0, q.y)
        y1 = max(y1, q.y)
      }
      g.celdas.push({ ini, fin: i, x: (x0 + x1) / 2, y: (y0 + y1) / 2 + g.alto / 2, z: (z0 + z1) / 2, r: hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + g.radio * 1.3 })
    }
    grupos.push(g)
    return g
  }
  let visibles = 0
  function pon(g, k, i, dx = 0) {
    const j = k.n++,
      m = k.mat.array,
      o = j * 16
    m[o] = m[o + 10] = g.c[i]
    m[o + 1] = m[o + 3] = m[o + 4] = m[o + 6] = m[o + 7] = m[o + 9] = m[o + 11] = 0
    m[o + 2] = -g.s[i]
    m[o + 5] = g.t[i]
    m[o + 8] = g.s[i]
    m[o + 12] = g.x[i] + dx
    m[o + 13] = g.y[i]
    m[o + 14] = g.z[i]
    m[o + 15] = 1
    const a = k.ind.array
    a[j * 4] = g.a[i]
    a[j * 4 + 1] = g.crece[i]
    a[j * 4 + 2] = i
    a[j * 4 + 3] = g.ve[i]
  }
  function sube(g) {
    for (const k of g.sale) {
      for (const o of k.mallas) {
        o.count = k.n
        o.visible = k.n > 0
      }
      if (!k.n) continue
      k.mat.clearUpdateRanges()
      k.mat.addUpdateRange(0, k.n * 16)
      k.mat.needsUpdate = true
      k.ind.clearUpdateRanges()
      k.ind.addUpdateRange(0, k.n * 4)
      k.ind.needsUpdate = true
    }
  }
  // sombra: vector que va del árbol a la punta de su sombra, por metro de altura.
  // foco: { x, y, z, r, dt } — lo que se está mirando; las copas que lo tapan se disuelven.
  function reparte(camara, sombra, foco) {
    camara.updateMatrixWorld()
    F.setFromProjectionMatrix(PV.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse))
    // La distancia se mide desde el mismo ojo que usa el sombreador: si cada uno midiera desde otro lado, la planta se borraría.
    const { x: ox, y: oy, z: oz } = aire.ojo.value
    visibles = 0
    const fx = foco ? foco.x - ox : 0,
      fy = foco ? foco.y - oy : 0,
      fz = foco ? foco.z - oz : 0,
      ff = fx * fx + fy * fy + fz * fz || 1,
      paso = foco ? min(1, foco.dt * 1.7) : 1,
      lupa = aire.lupa.value
    for (const g of grupos) {
      for (const k of g.sale) k.n = 0
      const h2 = g.alto * 0.5,
        sx = sombra ? sombra.x * g.alto : 0,
        sz = sombra ? sombra.z * g.alto : 0
      const largoS = hypot(sx, sz)
      for (const q of g.celdas) q.d = hypot(q.x + (q.dx || 0) - ox, q.y - oy, q.z - oz) - q.r
      g.celdas.sort((a, b) => a.d - b.d)
      for (const q of g.celdas) {
       if (q.d * lupa > g.alcance) break
       const dx = q.dx || 0
       B.center.set(q.x + dx + sx * 0.5, q.y, q.z + sz * 0.5)
       B.radius = q.r + largoS * 0.5
       if (!F.intersectsSphere(B)) continue
       for (let i = q.ini; i < q.fin; i++) {
        const t = g.t[i],
          x = g.x[i] + dx,
          y = g.y[i],
          z = g.z[i],
          d = hypot(x - ox, y - oy, z - oz)
        if (d * lupa > g.alcance) continue
        B.center.set(x + sx * t * 0.5, y + h2 * t, z + sz * t * 0.5)
        B.radius = g.radio * t + largoS * t * 0.5
        if (!F.intersectsSphere(B)) continue
        visibles++
        if (g.alto * t > (foco?.alto ?? 1.8)) {
          let ve = 1
          if (foco && foco.r > 0 && !(foco.g === g && foco.i === i)) {
            const cy = y + g.alto * t * 0.62,
              u0 = ((x - ox) * fx + (cy - oy) * fy + (z - oz) * fz) / ff,
              u = max(0, min(0.97, u0)),
              l = hypot(x - ox - fx * u, (cy - oy - fy * u) * 0.8, z - oz - fz * u)
            // Un poco de histéresis: nada parpadea en la orilla.
            // Lo que está junto a lo que se mira, o detrás, se queda: solo estorba lo que va por delante.
            ve = l < foco.r + g.radio * t * (g.ve[i] < 0.5 ? 0.72 : 0.62) && u0 * sqrt(ff) < sqrt(ff) - g.radio * t * (g.ve[i] < 0.5 ? 0.25 : 0.4) ? 0 : 1
          }
          const q = g.ve[i]
          // A paso parejo: se funde en poco más de medio segundo y no deja una cola de puntos.
          if (q !== ve) g.ve[i] = ve > q ? min(ve, q + paso) : max(ve, q - paso)
        }
        const e = (d * lupa) / t
        for (const k of g.sale) {
          if (k.v !== g.v[i] || e < k.tramo[0] || e > k.tramo[3]) continue
          pon(g, k, i, dx)
        }
       }
      }
      sube(g)
    }
    return visibles
  }
  // Un paisaje sin fin: la siembra mide `largo` y se recorre; lo que sale por un lado entra por el otro.
  function corre(avance, largo) {
    for (const g of grupos) for (const q of g.celdas) q.dx = largo * floor((avance - q.x) / largo + 0.5) - avance
  }
  // Todas las plantas en su versión más ligera, para la sombra general del terreno.
  function todas() {
    for (const g of grupos) {
      for (const k of g.sale) k.n = 0
      if (g.alcance < 1e8) {
        for (const k of g.sale) for (const o of k.mallas) o.visible = false
        continue
      }
      const l = max(...g.sale.filter((k) => k.l < 3).map((k) => k.l))
      for (let i = 0; i < g.n; i++)
        for (const k of g.sale) if (k.v === g.v[i] && k.l === l) pon(g, k, i)
      for (const k of g.sale) {
        const T = k.mallas.flatMap((o) => (o.customDepthMaterial ? [o.customDepthMaterial.uniforms.tramo.value] : []))
        k.guarda = T.map((t) => t.toArray())
        T.forEach((t) => t.set(0, 0, 1e8, 1e9))
      }
      sube(g)
    }
  }
  const vuelve = () => {
    for (const g of grupos) for (const k of g.sale) if (k.guarda) (k.mallas.filter((o) => o.customDepthMaterial).forEach((o, i) => o.customDepthMaterial.uniforms.tramo.value.set(...k.guarda[i])), (k.guarda = null))
  }
  // Qué planta se tocó: copas y troncos grandes contra el rayo; matas, por cercanía al punto del suelo.
  function toca(rayo, piso, { chicas = true, vale } = {}) {
    const o = rayo.origin,
      d = rayo.direction,
      tp = piso ? hypot(piso.x - o.x, piso.y - o.y, piso.z - o.z) : 1e9
    let mej = null,
      baja = null
    for (const g of grupos) {
      if (vale && !vale(g)) continue
      const grande = g.alto > 1.7,
        ra = g.radio * 0.66,
        rb = g.alto * 0.44
      if (!grande && (!chicas || !piso)) continue
      for (const q of g.celdas) {
        const cx = q.x - o.x,
          cy = q.y - o.y,
          cz = q.z - o.z
        if (grande) {
          const t = cx * d.x + cy * d.y + cz * d.z
          if (cx * cx + cy * cy + cz * cz - t * t > q.r * q.r) continue
        } else if (hypot(q.x - piso.x, q.z - piso.z) > q.r + 1) continue
        for (let i = q.ini; i < q.fin; i++) {
          const k = g.t[i]
          if (g.crece[i] < 0.15) continue
          if (!grande) {
            const e = hypot(g.x[i] - piso.x, g.z[i] - piso.z) / (g.radio * k * 0.8 + 0.12)
            if (e < 1 && (!baja || e < baja.e)) baja = { g, i, e, t: tp }
            continue
          }
          if (g.ve[i] < 0.5) continue
          // Elipsoide de la copa.
          const X = (o.x - g.x[i]) / (ra * k),
            Y = (o.y - g.y[i] - g.alto * k * 0.6) / (rb * k),
            Z = (o.z - g.z[i]) / (ra * k),
            u = d.x / (ra * k),
            v = d.y / (rb * k),
            w = d.z / (ra * k),
            A = u * u + v * v + w * w,
            Bq = X * u + Y * v + Z * w,
            D = Bq * Bq - A * (X * X + Y * Y + Z * Z - 1)
          let t = 1e9
          if (D > 0) {
            t = (-Bq - Math.sqrt(D)) / A
            if (t < 0) t = 1e9
          }
          // Tronco: distancia del rayo al eje vertical.
          const dx = g.x[i] - o.x,
            dz = g.z[i] - o.z,
            h2 = d.x * d.x + d.z * d.z || 1e-9,
            s = (dx * d.x + dz * d.z) / h2,
            y = o.y + d.y * s - g.y[i]
          if (s > 0 && y > 0 && y < g.alto * k * 0.6 && hypot(o.x + d.x * s - g.x[i], o.z + d.z * s - g.z[i]) < max(0.5, g.alto * k * 0.03)) t = min(t, s)
          if (t < tp + 1 && (!mej || t < mej.t)) mej = { g, i, t }
        }
      }
    }
    const s = baja && (!mej || mej.t > tp - 0.5) ? baja : mej
    if (!s) return null
    const { g, i } = s
    return { g, i, t: s.t, x: g.x[i], y: g.y[i], z: g.z[i], talla: g.t[i], alto: g.alto * g.t[i], radio: g.radio * g.t[i] }
  }
  function libera() {
    for (const g of grupos) {
      for (const k of g.sale)
        for (const o of k.mallas) {
          S.remove(o)
          o.geometry.dispose()
          o.dispose()
          if (k.l === 3) (o.material.dispose(), o.customDepthMaterial?.dispose())
        }
      if (g.presta) continue
      g.retratos?.forEach((r) => r.libera())
      g.E.libera()
    }
    grupos.length = 0
  }
  return {
    grupos,
    // Al terminar de construir se suelta la memoria de trabajo.
    limpia: limpiaMesa,
    toca,
    libera,
    siembra,
    reparte,
    corre,
    todas,
    vuelve,
    get visibles() {
      return visibles
    },
    // Al cambiar de mes se vuelven a tomar los retratos lejanos.
    retrata: (g) => g.retratos?.forEach((r) => r.dibuja()),
  }
}
