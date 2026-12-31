// Imágenes de los animales con los modelos definitivos. Todas: npm run miniaturas. Solo algunas: npm run miniaturas -- ids
// docs/animales son las miniaturas y docs/perfiles, el costado recortado. src/perfiles.json dice cuántos metros mide cada recorte.
import {launch} from './base.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const pide=process.argv.slice(2)
const {p,browser}=await launch(1100,1050),HT='docs/_mini.html'
try{
const js=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {list} from './src/atlas.js'
import {animal} from './src/animal.js'
import {clima} from './src/vivo/luz.js'
import {estudio} from './src/estudio.js'
const W=560,H=328,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(2);R.setSize(W,H);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;clima.copaP.value.z=0
const S=new T.Scene(),cam=new T.PerspectiveCamera(20,W/H,.1,300),k=new T.DirectionalLight('#fff0d8',5.2),b=new T.DirectionalLight('#ffd49a',3.4),c=new T.DirectionalLight('#a8dcff',2)
k.position.set(6,9,8);b.position.set(-3,6,-8);c.position.set(9,3,-6);S.add(k,b,c);S.environment=estudio(R).entorno();S.environmentIntensity=1.1
const out={},re=document.createElement('canvas');re.width=W;re.height=H;const g=re.getContext('2d')
const lado=new T.OrthographicCamera(),PX=900,pide=${JSON.stringify(pide)};window.medidas={}
for(const d of list){
 if(pide.length&&!pide.includes(d.id))continue
 const a=await animal(d.id);S.add(a.raiz);for(let i=0;i<60;i++)a.mueve(1/40,{fase:.10,mov:.75,ruge:d.meat?.5:0});a.est.parp=0;a.mueve(.001,{fase:.10,mov:.75,ruge:d.meat?.5:0})
 a.raiz.rotation.y=-.42;S.updateMatrixWorld(true)
 a.malla.computeBoundingBox();const B=a.malla.boundingBox.clone().applyMatrix4(a.malla.matrixWorld),s=B.getSize(new T.Vector3()),m=B.getCenter(new T.Vector3())
 const D=Math.max(s.x/(2*Math.tan(10*Math.PI/180)*W/H),s.y/(2*Math.tan(10*Math.PI/180)))*1.05+s.z*.3
 cam.position.set(m.x,m.y+D*.10,m.z+D);cam.lookAt(m);R.setSize(W,H);R.render(S,cam);re.width=W;re.height=H;g.clearRect(0,0,W,H);g.drawImage(R.domElement,0,0,W,H)
 out[d.id]=re.toDataURL('image/webp',.8);const el=new Image();el.src=out[d.id];document.body.append(el)
 // De costado, parado y sin perspectiva: así se puede poner junto a otro a la misma escala.
 a.raiz.rotation.y=0;for(let i=0;i<90;i++)a.mueve(1/40,{fase:.12,mov:.8});a.est.parp=0;a.mueve(.001,{fase:.12,mov:.8});S.updateMatrixWorld(true)
 a.malla.computeBoundingBox();const C=a.malla.boundingBox.clone().applyMatrix4(a.malla.matrixWorld);if(a.marfil?.isMesh){a.marfil.computeBoundingBox?.();if(a.marfil.boundingBox)C.union(a.marfil.boundingBox.clone().applyMatrix4(a.marfil.matrixWorld))}
 C.min.y=0;const w=C.max.x-C.min.x+.04,h=C.max.y+.02,pw=Math.round(w>h?PX:PX*w/h),ph=Math.round(pw*h/w)
 Object.assign(lado,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:120});lado.position.set((C.min.x+C.max.x)/2,h/2,60);lado.rotation.set(0,0,0);lado.updateProjectionMatrix();lado.updateMatrixWorld()
 R.setSize(pw,ph);R.render(S,lado);re.width=pw;re.height=ph;g.clearRect(0,0,pw,ph);g.drawImage(R.domElement,0,0,pw,ph)
 out[d.id+'/lado']=re.toDataURL('image/webp',.78);medidas[d.id]=[+w.toFixed(2),+h.toFixed(2)];S.remove(a.raiz);a.libera()
}
window.models=out`},bundle:true,write:false,format:'esm',target:'es2022'})).outputFiles[0].text
fs.writeFileSync(HT,'<style>body{background:#203632;margin:0;display:grid;grid-template-columns:repeat(3,1fr)}img{width:100%;border-bottom:1px solid #99afac44}</style><script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
await p.goto('file://'+path.resolve(HT));await p.waitForFunction('window.models',{timeout:90000})
await p.screenshot({path:'pruebas/animales.png',fullPage:true})
const M=await p.evaluate(()=>window.models),med=await p.evaluate(()=>window.medidas),J='src/perfiles.json',ya=fs.existsSync(J)?JSON.parse(fs.readFileSync(J)):{}
for(const c of['docs/animales','docs/perfiles'])fs.mkdirSync(c,{recursive:true})
for(const [k,v] of Object.entries(M)){const [id,l]=k.split('/');fs.writeFileSync((l?'docs/perfiles/':'docs/animales/')+id+'.webp',Buffer.from(v.split(',')[1],'base64'))}
fs.writeFileSync(J,JSON.stringify(Object.fromEntries(Object.entries({...ya,...med}).sort()))+'\n');console.log(med)
}finally{await browser.close();fs.rmSync(HT,{force:true})}
