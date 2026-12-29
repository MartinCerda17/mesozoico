// Estudio de revisión: node pruebas/visor.mjs <id> <salida> <tomas...>   toma: vista:fase:mov:ruge
import {launch,delay} from './base.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const [id,out,...tomas]=process.argv.slice(2)
const js=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {Sky} from 'three/addons/objects/Sky.js'
import {animal} from './src/animal.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1400,860);document.body.append(r.domElement)
r.shadowMap.enabled=true;r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.0
const s=new T.Scene(),c=new T.PerspectiveCamera(32,1400/860,.05,400)
const sol=new T.DirectionalLight('#ffe9c8',4.2);sol.position.set(7,11,8);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-11,right:11,top:9,bottom:-9,near:.1,far:40});sol.shadow.bias=-.0004;sol.shadow.normalBias=.03;s.add(sol)
const contra=new T.DirectionalLight('#a9cdf5',1.3);contra.position.set(-8,5,-9);s.add(contra)
const e=new T.Scene();e.background=new T.Color('#7f94a8');const dome=new T.Mesh(new T.SphereGeometry(50,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 k=mix(vec3(.75,.80,.84),vec3(.20,.38,.70),smoothstep(0.,.8,p.y));k=mix(vec3(.12,.10,.07),k,smoothstep(-.06,.05,p.y));k+=vec3(6.,5.,3.6)*pow(max(dot(p,normalize(vec3(7.,11.,8.))),0.),60.);gl_FragColor=vec4(k,1.);}'}));e.add(dome)
s.environment=new T.PMREMGenerator(r).fromScene(e,.02).texture;s.environmentIntensity=.75
s.background=new T.Color('#8b979c');s.fog=new T.Fog('#8b979c',30,90)
const piso=new T.Mesh(new T.CircleGeometry(80,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#6d6353',roughness:1}));piso.receiveShadow=true;s.add(piso)
const a=await animal('${id}');s.add(a.raiz);window.a=a
const bb=new T.Box3().setFromBufferAttribute(a.malla.geometry.attributes.position),L=bb.max.x-bb.min.x,cx=(bb.max.x+bb.min.x)/2,hz=bb.max.z
window.toma=(v,f,m,g,come)=>{
 if(come===9){come=0;a.malla.material=new T.MeshBasicMaterial({map:a.piel.map})}
 if(come===8){come=0;a.malla.material=new T.MeshBasicMaterial({map:a.piel.aoMap})}
 for(let i=0;i<90;i++)a.mueve(1/45,{fase:(f+1-(90-i)*.012*(m>0?1:0)+1)%1,mov:m,ruge:g,come})
 a.est.parp=0;a.mueve(.001,{fase:f,mov:m,ruge:g,come})
 s.updateMatrixWorld(true);const h=a.cabeza(),o=a.punto('cabeza',a.D.ojo.p),k=a.D.cabeza.e
 const P={lado:[[cx,hz*.62,L*1.42],[cx,hz*.47,0],32],tres:[[cx+L*.72,hz*.75,L*.78],[cx+L*.06,hz*.45,0],32],atras:[[cx-L*.75,hz*1.1,L*.7],[cx,hz*.45,0],32],frente:[[h.x+L*.75,hz*.8,L*.16],[cx+L*.2,hz*.52,0],26],cara:[[o.x+k*1.5,o.y+k*.15,o.z+k*2.0],[o.x+k*.16,o.y-k*.16,0],34],boca:[[o.x+k*1.15,o.y+k*.12,o.z+k*.75],[o.x+k*.10,o.y-k*.30,0],24],ojo:[[o.x+k*.45,o.y+k*.10,o.z+k*.75],[o.x+k*.05,o.y-k*.02,0],26],pata:[[L*.22,hz*.42,L*.34],[.1,hz*.24,0],34]}[v]
 c.fov=P[2];c.position.set(...P[0]);c.lookAt(...P[1]);c.updateProjectionMatrix();r.render(s,c)
}
window.listo=true
`},bundle:true,write:false,format:'esm',target:'es2022'})).outputFiles[0].text
const HT='docs/_visor-'+id+'.html'
const {p,browser}=await launch(1400,860)
try{
 fs.writeFileSync(HT,'<style>body{margin:0}</style><script>MESO_RAIZ="'+(process.env.RAIZ||'modelos/')+'"</script><script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
 await p.goto('file://'+path.resolve(HT));await p.waitForFunction('window.listo',{timeout:40000})
 for(const t of tomas){const [v,f=.1,m=0,g=0,come=0]=t.split(':');await p.evaluate((...x)=>window.toma(...x),v,+f,+m,+g,+come);await p.screenshot({path:out+'/'+id+'-'+t.replaceAll(':','_')+'.png'})}
}finally{await browser.close();fs.rmSync(HT,{force:true})}
