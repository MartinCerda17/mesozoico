// Largo de un modelo, medido como lo hace un museo: por la columna, de la punta de la cola a la punta del hocico.
// Y la manera de llevarlo a la medida de su ficha sin volver a esculpirlo.
const dis = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
export function largo(D, minX = D.min[0]) {
  const H = Object.fromEntries(D.huesos.map((h) => [h[0], h[2]])), n = (r) => D.huesos.filter((h) => r.test(h[0])).map((h) => h[2])
  const cola = n(/^cola/).reverse(), C = D.cabeza, u = [C.e, 0, C.e * .1], hocico = C.o.map((o, i) => o + C.R[i][0] * u[0] + C.R[i][2] * u[2])
  const L = [[Math.min(minX, cola[0][0]), 0, cola[0][2]], ...cola, H.pelvis, ...n(/^lomo/), ...n(/^cuello/), H.cabeza, hocico]
  return L.slice(1).reduce((s, p, i) => s + dis(L[i], p), 0)
}
export function escala(D, f) {
  const v = (a) => a.map((x) => +(x * f).toFixed(5))
  D.min = v(D.min); D.esc *= f; D.huesos.forEach((h) => { h[2] = v(h[2]) }); D.ojo.p = v(D.ojo.p); D.ojo.r *= f
  D.cabeza.o = v(D.cabeza.o); D.cabeza.e *= f; D.alto *= f; D.talla *= f
  for (const p of Object.values(D.extra.puntos || {})) p[1] = v(p[1])
  if (D.extra.paso) D.extra.paso *= f
  if (D.extra.plumas) D.extra.plumas.largo *= f
  return D
}
export const TIPO = { uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array }
export function abre(b) {
  const n = b.readUInt32LE(0), D = JSON.parse(b.subarray(4, 4 + n)), B = {}
  for (const [k, [o, c, t]] of Object.entries(D.buf)) B[k] = new TIPO[t](Uint8Array.from(b.subarray(4 + n + o, 4 + n + o + c * TIPO[t].BYTES_PER_ELEMENT)).buffer)
  return { D, B }
}
// Cada columna se guarda como diferencia con el valor anterior y con sus bytes separados: así la malla comprime a menos de la mitad.
export const ANCHO = { pos: 4, nor: 4, uv: 2, hue: 4, pes: 4, idx: 1, xpos: 4, xnor: 4, xcol: 4, xhue: 4, xidx: 1 }
export function trenza(a, w) {
  const by = a.BYTES_PER_ELEMENT, n = a.length / w, o = new Uint8Array(a.byteLength); let q = 0
  for (let j = 0; j < w; j++) {
    const d = new Uint32Array(n); let p = 0
    for (let i = 0; i < n; i++) { const x = a[i * w + j]; d[i] = (x - p) >>> 0; p = x }
    for (let k = 0; k < by; k++) for (let i = 0; i < n; i++) o[q++] = d[i] >>> (8 * k)
  }
  return o
}
export function desteje(b, o, c, A, w) {
  const a = new A(c), n = c / w, by = A.BYTES_PER_ELEMENT
  for (let j = 0; j < w; j++) { const r = o + j * n * by; let p = 0; for (let i = 0; i < n; i++) { let d = b[r + i]; for (let k = 1; k < by; k++) d |= b[r + k * n + i] << (8 * k); p = (p + d) | 0; a[i * w + j] = p } }
  return a
}
// Lee un modelo ya empacado, comprimido o no.
export function lee(txt, zlib) {
  const p = JSON.parse(txt.slice(txt.indexOf(',') + 1, txt.lastIndexOf(')')))
  if (!p.z) return { p, ...abre(Buffer.from(p.bin, 'base64')) }
  const b = zlib.inflateRawSync(Buffer.from(p.bin, 'base64')), n = b.readUInt32LE(0), D = JSON.parse(b.subarray(4, 4 + n)), B = {}
  for (const [k, [o, c, t, w]] of Object.entries(D.buf)) B[k] = desteje(b, 4 + n + o, c, TIPO[t], w)
  return { p, D, B }
}
