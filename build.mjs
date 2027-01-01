import {build} from 'esbuild'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const fonts=['fraunces','dm-sans']
const license=['three','lucide',...fonts.map(f=>'@fontsource-variable/'+f)].map(n=>n+'\n'+read('node_modules/'+n+'/LICENSE')).join('\n\n')
const css=fonts.map(f=>'@font-face{font-family:'+f+';font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource-variable/'+f+'/files/'+f+'-latin-wght-normal.woff2').toString('base64')+')}').join('')+read('src/style.css')+read('src/valle.css')+read('src/comun/sonido.css')+read('src/comun/guia.css')
const code=(await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,target:'es2022',legalComments:'inline'})).outputFiles[0].text
const html=read('src/index.html').replace('/*CSS*/',()=>css).replace('/*APP*/',()=>code.replaceAll('</script','<\\/script')).replace('</body>',()=>'<template id="credits">'+license.replaceAll('<','&lt;')+'</template></body>')
fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/index.html',html)
fs.writeFileSync('LICENCIAS.txt',license)
console.log('Mesozoico',Math.round(html.length/1000),'kB')
