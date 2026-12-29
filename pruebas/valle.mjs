import {build} from 'esbuild'
import {launch,delay} from './base.mjs'
const {browser,p}=await launch(1280,780)
try{
const contents=`import {habitat} from './src/escena.js';import {selected} from './src/atlas.js';const g=habitat(document.querySelector("canvas"));window.show=(id,night=false,rain=false,lab=false)=>{g.choose(selected(id));g.inspect(lab);g.animate(5,{night,rain,temp:26})};`
const js=(await build({stdin:{resolveDir:process.cwd(),contents},write:false,bundle:true})).outputFiles[0].text
await p.setContent('<style>body{margin:0}canvas{width:100%;height:100vh;display:block}</style><canvas></canvas>')
await p.addScriptTag({content:js})
for(const [n,...args] of [['j','stegosaurus'],['c','tyrannosaurus'],['t','plateosaurus'],['n','triceratops',true],['l','stegosaurus',false,false,true]]){
 await p.evaluate(a=>window.show(...a),args)
 await delay(280)
 await p.screenshot({path:'pruebas/valle'+n+'.png'})
}
}finally{await browser.close()}
