// Presupuesto de peso. Lo que se descarga al entrar debe caber en una conexión de celular.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import {assert} from './base.mjs'
const lista=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.isDirectory()?lista(d+'/'+f.name):[d+'/'+f.name]),L=lista('docs').filter(f=>!f.endsWith('.DS_Store')),kB=f=>fs.statSync(f).size/1000,suma=l=>l.reduce((s,f)=>s+kB(f),0),gz=f=>zlib.gzipSync(fs.readFileSync(f)).length/1000
const app=gz('docs/index.html'),valle=e=>app+e.reduce((s,id)=>s+gz('docs/ligeros/'+id+'.js'),0),J=valle(['stegosaurus','brachiosaurus','allosaurus','diplodocus','dilophosaurus','cetiosaurus']),total=suma(L)/1000,mayor=L.map(f=>[kB(f),f]).sort((a,b)=>b[0]-a[0])[0]
console.log(`Entrar al Jurásico: ${Math.round(J)} kB · página sola: ${Math.round(app)} kB · sitio completo: ${total.toFixed(0)} MB · archivo mayor: ${path.basename(mayor[1])} ${Math.round(mayor[0])} kB`)
assert(app<900,'la página pesa más de 900 kB comprimida');assert(J<3500,'entrar pesa más de 3.5 MB');assert(total<120,'el sitio pasa de 120 MB');assert(mayor[0]<8000,'hay un archivo de más de 8 MB')
