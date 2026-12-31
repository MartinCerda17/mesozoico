// Tiras de marcha con fondo transparente para el mapamundi: node pruebas/marcha.mjs <carpeta>
import {launch} from './base.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const out=process.argv[2]||'pruebas/marcha',HT='docs/_marcha.html',only=process.argv[3]||''
fs.mkdirSync(out,{recursive:true})
const {p,browser}=await launch(900,700)
try{
const js=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {list} from './src/atlas.js'
import {animal} from './src/animal.js'
import {clima} from './src/vivo/luz.js'
import {estudio} from './src/estudio.js'
const W=320,H=208,N=16,COL=4,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(2);R.setSize(W,H);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.32;clima.copaP.value.z=0
const S=new T.Scene(),cam=new T.PerspectiveCamera(20,W/H,.1,300),k=new T.DirectionalLight('#fff0d8',5.4),b=new T.DirectionalLight('#ffd49a',3.6),c=new T.DirectionalLight('#a8dcff',2)
k.position.set(4,11,8);b.position.set(-3,6,-8);c.position.set(9,3,-6);S.add(k,b,c);S.environment=estudio(R).entorno();S.environmentIntensity=1.2
window.tira=async id=>{const d=list.find(x=>x.id===id),a=await animal(id);S.add(a.raiz);a.raiz.rotation.y=-.34
 const q=document.createElement('canvas');q.width=W*COL;q.height=H*N/COL;const g=q.getContext('2d'),sub=3,B=new T.Box3()
 const paso=(i)=>a.mueve(1/36,{fase:((i/(N*sub))%1+1)%1,mov:1,ruge:0})
 for(let i=-3*N*sub;i<0;i++){paso(i);if(i>=-N*sub&&i%6===0){a.raiz.updateMatrixWorld(true);a.malla.computeBoundingBox();B.union(a.malla.boundingBox.clone().applyMatrix4(a.malla.matrixWorld))}}
 const s=B.getSize(new T.Vector3()),m=B.getCenter(new T.Vector3()),t=Math.tan(10*Math.PI/180),D=Math.max(s.x/(2*t*W/H),s.y/(2*t))*1.04+s.z*.35
 cam.position.set(m.x,m.y+D*.12,m.z+D);cam.lookAt(m);cam.updateMatrixWorld()
 const pie=new T.Vector3(0,B.min.y,0).project(cam)
 for(let i=0;i<N;i++){for(let j=0;j<sub;j++)paso(i*sub+j);a.est.parp=0;R.render(S,cam);g.drawImage(R.domElement,(i%COL)*W,Math.floor(i/COL)*H,W,H)}
 S.remove(a.raiz);a.libera();return {src:q.toDataURL('image/webp',.8),pie:[(pie.x+1)/2,(1-pie.y)/2]}}
window.ids=list.map(d=>d.id)`},bundle:true,write:false,format:'esm',target:'es2022'})).outputFiles[0].text
fs.writeFileSync(HT,'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
await p.goto('file://'+path.resolve(HT));await p.waitForFunction('window.ids',{timeout:90000})
const pies={}
for(const id of await p.evaluate(()=>window.ids)){if(only&&!only.split(',').includes(id))continue
 const r=await p.evaluate(id=>window.tira(id),id),b=Buffer.from(r.src.split(',')[1],'base64');fs.writeFileSync(out+'/'+id+'.webp',b);pies[id]=r.pie.map(x=>+x.toFixed(3));console.log(id,(b.length/1024).toFixed(0)+' kB',pies[id].join(','))}
const lista=out+'/pies.json';fs.writeFileSync(lista,JSON.stringify({...(fs.existsSync(lista)?JSON.parse(fs.readFileSync(lista)):{}),...pies}))
}finally{await browser.close();fs.rmSync(HT,{force:true})}
