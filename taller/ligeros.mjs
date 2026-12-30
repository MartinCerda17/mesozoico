// Versiones ligeras de los dinosaurios para el valle, donde conviven muchos a la vez.
// Toma docs/modelos/<id>.js y escribe docs/ligeros/<id>.js con el mismo formato.
// uso: node taller/ligeros.mjs [id …]
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
const CUERPO = 6800, DIENTES = 800, COLOR = 512, NORMAL = 512, ORM = 256
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync('docs/modelos').filter((f) => f.endsWith('.js') && f !== 'entorno.js').map((f) => f.slice(0, -3))
const tipo = { uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array }
await S.ready
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
fs.mkdirSync('docs/ligeros', { recursive: true })
function aligera(D, B, [pos, nor, idx, ...resto], meta, error) {
  const P = B[pos], N = B[nor], n = P.length / 4, uv = B.uv && pos === 'pos' ? B.uv : null
  const f = new Float32Array(n * 3), a = new Float32Array(n * 5)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) { f[i * 3 + j] = P[i * 4 + j] / 65535; a[i * 5 + j] = N[i * 4 + j] / 127 }
    if (uv) { a[i * 5 + 3] = uv[i * 2] / 65535; a[i * 5 + 4] = uv[i * 2 + 1] / 65535 }
  }
  const I = new Uint32Array(B[idx]), t = Math.min(I.length, meta * 3)
  const [q, e] = S.simplifyWithAttributes(I, f, 3, a, 5, uv ? [.25, .25, .25, .8, .8] : [.2, .2, .2, 0, 0], null, t, error, [])
  const [mapa, m] = S.compactMesh(q)
  const sale = { [idx]: m < 65536 ? Uint16Array.from(q) : q }
  for (const k of [pos, nor, ...resto]) {
    const w = B[k].length / n, o = new B[k].constructor(m * w)
    for (let i = 0; i < n; i++) if (mapa[i] !== 0xffffffff) for (let j = 0; j < w; j++) o[mapa[i] * w + j] = B[k][i * w + j]
    sale[k] = o
  }
  return [sale, q.length / 3, e]
}
async function uno(id) {
  const txt = fs.readFileSync('docs/modelos/' + id + '.js', 'utf8'), p = JSON.parse(txt.slice(txt.indexOf(',') + 1, txt.lastIndexOf(')')))
  const bin = new Uint8Array(Buffer.from(p.bin, 'base64')), n = new DataView(bin.buffer).getUint32(0, true), D = JSON.parse(new TextDecoder().decode(bin.subarray(4, 4 + n))), B = {}
  for (const [k, [o, c, t]] of Object.entries(D.buf)) B[k] = new tipo[t](bin.buffer.slice(4 + n + o, 4 + n + o + c * tipo[t].BYTES_PER_ELEMENT))
  const [c, tc, ec] = aligera(D, B, ['pos', 'nor', 'idx', 'uv', 'hue', 'pes'], CUERPO, .02), [x, tx] = aligera(D, B, ['xpos', 'xnor', 'xidx', 'xcol', 'xhue'], DIENTES, .05)
  const T = { ...c, ...x }, falta = Object.keys(B).filter((k) => !(k in T))
  if (falta.length) throw new Error(id + ': faltan ' + falta)
  let o = 0
  const partes = []
  D.buf = {}
  for (const [k, a] of Object.entries(T)) { D.buf[k] = [o, a.length, Object.keys(tipo).find((t) => a instanceof tipo[t])]; partes.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); o += a.byteLength; const r = (4 - (o % 4)) % 4; if (r) { partes.push(Buffer.alloc(r)); o += r } }
  let cab = Buffer.from(JSON.stringify(D)); cab = Buffer.concat([cab, Buffer.alloc((4 - (cab.length % 4)) % 4, 32)])
  const l = Buffer.alloc(4); l.writeUInt32LE(cab.length)
  const pg = await nav.newPage()
  const im = await pg.evaluate(async (v) => {
    const r = {}
    for (const [k, b, t, q] of v) {
      const i = await createImageBitmap(await (await fetch('data:image/webp;base64,' + b)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
      let s = i, w = i.width
      while (w > t) { w = Math.max(t, w / 2); const c = new OffscreenCanvas(w, w), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, w); s = c }
      const u = new Uint8Array(await (await s.convertToBlob({ type: 'image/webp', quality: q })).arrayBuffer())
      let z = ''; for (let j = 0; j < u.length; j += 8192) z += String.fromCharCode(...u.subarray(j, j + 8192)); r[k] = btoa(z)
    }
    return r
  }, [['color', p.color, COLOR, .84], ['normal', p.normal, NORMAL, .8], ['orm', p.orm, ORM, .76]])
  await pg.close()
  const s = 'MESO_PAQUETE(' + JSON.stringify(id + '~') + ',' + JSON.stringify({ bin: Buffer.concat([l, cab, ...partes]).toString('base64'), ...im }) + ')'
  fs.writeFileSync('docs/ligeros/' + id + '.js', s)
  return `${id.padEnd(16)} ${tc} + ${tx} triángulos · ${T.pos.length / 4} vértices · error ${ec.toFixed(4)} · bin ${Math.round((o + cab.length) / 1000)} · color ${Math.round(im.color.length * .75 / 1000)} · normal ${Math.round(im.normal.length * .75 / 1000)} · orm ${Math.round(im.orm.length * .75 / 1000)} · ${Math.round(s.length / 1000)} kB`
}
for (let i = 0; i < ids.length; i += 4) for (const l of await Promise.all(ids.slice(i, i + 4).map(uno))) console.log(l)
await nav.close()
