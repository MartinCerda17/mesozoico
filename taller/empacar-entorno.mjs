// node taller/empacar-entorno.mjs <carpeta>  ->  docs/modelos/entorno.js
import fs from 'node:fs'
import path from 'node:path'
const dir=process.argv[2],o={}
for(const d of fs.readdirSync(dir)){const p=path.join(dir,d);if(!fs.statSync(p).isDirectory())continue;for(const f of fs.readdirSync(p))if(f.endsWith('.webp')&&!/^corteza-(color|normal)$/.test(''))o[f.slice(0,-5).replace('-','_')]=fs.readFileSync(path.join(p,f)).toString('base64')}
const s='MESO_PAQUETE("entorno",'+JSON.stringify(o)+')';fs.writeFileSync('docs/modelos/entorno.js',s);console.log(Object.keys(o).join(' '),(s.length/1e6).toFixed(2)+' MB')
