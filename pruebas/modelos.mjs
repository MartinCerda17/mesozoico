import {launch} from './base.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
const {p,browser}=await launch(1100,1050)
try{
const js=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {list} from './src/atlas.js'
import {dinosaur} from './src/fauna.js'
const render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
render.setSize(660,386)
const scene=new T.Scene()
const cam=new T.OrthographicCamera(-5,5,2.92,-2.92,.01,100)
const key=new T.DirectionalLight(0xffefcc,2.45), edge=new T.DirectionalLight(0xffe4ac,3.5)
key.position.set(4,7,3);edge.position.set(-2,4,-5)
scene.add(key,edge,new T.HemisphereLight(0xe0f7ff,0xecc09b,1.58))
const out={}
for(const d of list){
 const a=dinosaur(d);scene.add(a.anchor)
 a.pose(2,.089,.76,d.meat?.42:0)
 a.anchor.rotation.y=-.225
 const b=new T.Box3().setFromObject(a.anchor),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 const zoom=Math.min(9.55/s.x,5.4/s.y)
 cam.zoom=zoom;cam.updateProjectionMatrix()
 cam.position.set(c.x,c.y+.63,12);cam.lookAt(c)
 render.render(scene,cam)
 out[d.id]=render.domElement.toDataURL('image/webp',.924)
 const el=new Image();el.src=out[d.id];document.body.append(el)
 scene.remove(a.anchor)
}
window.models=out
`},bundle:true,write:false})).outputFiles[0].text
await p.setContent('<style>body{background:#203632;margin:0;display:grid;grid-template-columns:repeat(3,1fr)}img{width:100%;border-bottom:1px solid #99afac44}</style>')
await p.addScriptTag({content:js})
await p.waitForFunction('window.models',{timeout:25000})
await p.screenshot({path:'pruebas/animales.png',fullPage:true})
fs.writeFileSync('src/animales.json',JSON.stringify(await p.evaluate(()=>window.models)))
}finally{await browser.close()}
