// Junta malla y texturas en un solo script por animal, a la medida de su ficha.  node taller/empacar.mjs <carpeta> [ids...]
import fs from 'node:fs'
import zlib from 'node:zlib'
import { list } from '../src/atlas.js'
import { largo, escala, abre, trenza, ANCHO } from './medidas.mjs'
const [dir, ...ids] = process.argv.slice(2), b = (f) => fs.readFileSync(dir + '/' + f)
fs.mkdirSync('docs/modelos', { recursive: true })
for (const id of ids.length ? ids : fs.readdirSync(dir).filter((f) => f.endsWith('.bin')).map((f) => f.slice(0, -4))) {
  const d = list.find((x) => x.id === id), { D, B } = abre(b(id + '.bin')), l = largo(D), f = d ? d.length / l : 1
  if (!d) console.log('  sin ficha en atlas.js: se queda como se esculpió')
  escala(D, f)
  const partes = []; let o = 0
  D.buf = {}
  for (const [k, a] of Object.entries(B)) { const t = trenza(a, ANCHO[k]); D.buf[k] = [o, a.length, a.constructor.name.replace('Array', '').toLowerCase(), ANCHO[k]]; partes.push(t); o += t.length }
  const cab = Buffer.from(JSON.stringify(D)), n = Buffer.alloc(4); n.writeUInt32LE(cab.length)
  const s = 'MESO_PAQUETE(' + JSON.stringify(id) + ',' + JSON.stringify({ z: 1, bin: zlib.deflateRawSync(Buffer.concat([n, cab, ...partes]), { level: 9 }).toString('base64'), color: b(id + '-color.webp').toString('base64'), normal: b(id + '-normal.webp').toString('base64'), orm: b(id + '-orm.webp').toString('base64') }) + ')'
  fs.writeFileSync('docs/modelos/' + id + '.js', s); console.log(id.padEnd(20), `medía ${l.toFixed(2)} m, queda en ${(l * f).toFixed(2)} m (×${f.toFixed(3)}) ·`, (s.length / 1e6).toFixed(2), 'MB')
}
