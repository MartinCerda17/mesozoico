// Genera docs/plantas/*.webp con las mismas mallas del valle. Uso: npm run plantas
import {build} from 'esbuild'
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import {FLORA} from '../src/flora.js'
const js=(await build({entryPoints:['pruebas/plantas.js'],bundle:true,write:false,target:'es2022',format:'iife'})).outputFiles[0].text
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']}),p=await b.newPage()
p.on('pageerror',e=>console.log('ERROR',e.message))
await p.setContent('<!doctype html><body style="margin:0"><script>'+js.replaceAll('</script','<\\/script')+'</script>');await p.waitForFunction('window.listo')
fs.rmSync('docs/plantas',{recursive:true,force:true});fs.mkdirSync('docs/plantas',{recursive:true})
let t=0;const L=[...new Set(Object.values(FLORA).map(x=>x.modelo))]
for(const id of L){const u=await p.evaluate(i=>window.retrata(i),id),d=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync('docs/plantas/'+id+'.webp',d);t+=d.length}
console.log(L.length+' plantas, '+Math.round(t/1000)+' kB');await b.close()
