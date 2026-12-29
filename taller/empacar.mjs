// Junta malla y texturas en un solo script por animal.  node taller/empacar.mjs <carpeta> [ids...]
import fs from 'node:fs'
const [dir,...ids]=process.argv.slice(2),b=f=>fs.readFileSync(dir+'/'+f).toString('base64')
fs.mkdirSync('docs/modelos',{recursive:true})
for(const id of ids.length?ids:fs.readdirSync(dir).filter(f=>f.endsWith('.bin')).map(f=>f.slice(0,-4))){
 const s='MESO_PAQUETE('+JSON.stringify(id)+','+JSON.stringify({bin:b(id+'.bin'),color:b(id+'-color.webp'),normal:b(id+'-normal.webp'),orm:b(id+'-orm.webp')})+')'
 fs.writeFileSync('docs/modelos/'+id+'.js',s);console.log(id,(s.length/1e6).toFixed(2),'MB')
}
