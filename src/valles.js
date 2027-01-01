// Los cuatro valles. Cada región representa un lugar y un momento reales: solo conviven ahí los animales y plantas
// cuyos fósiles son de la misma época. Al cruzar el valle cambian el sitio y los millones de años.
const {cos,sin,PI,hypot,max,min}=Math,TAU=PI*2
// «mira» es el rumbo desde el que se ve mejor cada región. Con él se toma la foto de llegada: si lo cambias, corre taller/llegadas.mjs.
// Donde las dunas de Mongolia no llegan.
const SIN_DUNAS=['kemkem','dinosaurpark','hellcreek']
export const VALLES=[
 { // ---------- Triásico ----------
  tapiz:{pie:['#3a3a1c','#4a4522'],punta:['#6f7f3a','#9c9c4e'],seco:['#8a6238','#ab8350']},era:0,verdor:[.050,.062,.022,.42],hora:9.2,azimut:-46,semilla:14,ondula:9,neblina:[110,540],inicio:{x:-8,z:6,d:158,az:.04},llega:'plateosaurus',
  rios:[{ancho:5,puntos:[[-280,-86],[-170,-44],[-104,-22],[-52,-26],[-8,2],[36,6],[78,20],[140,4],[280,48]]}],
  lagos:[{x:-4,z:2,r:17}],
  regiones:[
   {id:'ischigualasto',seca:0.4,nombre:'Ischigualasto',pais:'Argentina',edad:230,x:-56,z:34,r:44,mira:3.93,tinte:[1.24,.94,.78]},
   {id:'chinle',seca:0.3,nombre:'Bosque Petrificado',pais:'Estados Unidos',edad:210,x:34,z:-48,r:50,mira:3.14,tinte:[1.30,.90,.72]},
   {id:'trossingen',nombre:'Trossingen',pais:'Alemania',edad:210,x:42,z:58,r:46,mira:0,tinte:[1.12,1.0,.88]}],
  suelos:[['hojarasca',{tierra:['#33241a','#6b4a34','#7d5a40'],n:900,verde:0,col:['#6b5233','#94784d','#7a5a38','#5a5a34']}],['musgo',{}],['barro',{col:['#4a2f20','#8a5a3e','#a37453']}],['grava',{col:['#6f5444','#b0917a']}]],
  claros:[{x:-54,z:32,r:27},{x:30,z:-42,r:32},{x:40,z:52,r:33},{x:-84,z:50,r:17},{x:80,z:62,r:20}],
  manadas:[
   {id:'herrerasaurus',n:2,x:-54,z:32,r:20,region:'ischigualasto',tallas:[1,.92]},
   {id:'eoraptor',n:4,x:-84,z:50,r:14,region:'ischigualasto',tallas:[1,.96,1.03,.9]},
   {id:'coelophysis',n:9,x:30,z:-42,r:22,region:'chinle',tallas:[1,.96,1.03,.9,1,.94,.8,.98,.72]},
   {id:'plateosaurus',n:6,x:40,z:52,r:26,region:'trossingen',tallas:[1,.95,1.05,.9,.62,.55]},
   {id:'liliensternus',n:2,x:80,z:62,r:16,region:'trossingen',tallas:[1,.92]}],
  flora:[
   {id:'araucarioxilon',n:520,talla:[.5,1.05],radio:4.3,orilla:[7,1e9],en:['ischigualasto','chinle','trossingen'],ralo:{ischigualasto:.3,trossingen:.5},pendiente:.9},
   {id:'conifera',n:1269,talla:[.55,1.2],radio:2.38,orilla:[5,1e9],grupo:[5,18],ralo:{trossingen:.6},pendiente:.95},
   {id:'dicroidium',n:896,talla:[.6,1.25],radio:2.55,orilla:[3,1e9],grupo:[4,17],en:['ischigualasto'],pendiente:.9},
   {id:'baiera',n:150,talla:[.55,1.1],radio:2.7,orilla:[4,120],grupo:[3,14],en:['chinle','trossingen'],pendiente:.9},
   {id:'cicada',n:120,talla:[.6,1.15],radio:1.3,orilla:[3,1e9],grupo:[3,8],en:['ischigualasto'],enClaro:.5},
   {id:'pterophyllum',n:300,talla:[.55,1.2],radio:1.1,orilla:[2,90],grupo:[4,8],en:['chinle'],enClaro:.55},
   {id:'wielandiella',n:250,talla:[.7,1.25],radio:1.1,orilla:[2,70],grupo:[4,8],en:['trossingen'],enClaro:.5},
   {id:'lepidopteris',n:300,talla:[.6,1.25],radio:1,orilla:[2,1e9],grupo:[6,9],en:['trossingen'],enClaro:.5},
   {id:'neocalamites',n:900,talla:[.5,1.25],radio:.45,orilla:[-1.4,9],grupo:[18,6],hunde:.12},
   {id:'sanmiguelia',n:900,talla:[.7,1.3],radio:0,orilla:[.6,30],grupo:[10,5],en:['chinle'],enClaro:.4,bajo:1},
   {id:'clathropteris',n:1300,talla:[.6,1.3],radio:0,orilla:[.8,26],grupo:[12,6],en:['chinle','trossingen'],bajo:1},
   {id:'flebopteris',n:420,talla:[.6,1.2],radio:0,orilla:[.8,30],grupo:[8,6],bajo:1,en:['chinle','trossingen'],enClaro:.5},
   {id:'cladophlebis',n:26000,talla:[.45,1.3],radio:0,orilla:[.6,1e9],grupo:[20,7],enClaro:.6,bajo:1},
   {id:'arenisca',n:1100,talla:[.05,1.7],sesgo:3.2,radio:.2,orilla:[-3,1e9],grupo:[10,6],hunde:.28,pendiente:2,enClaro:.7},
   {id:'leno',n:34,talla:[.6,1.15],radio:3.5,orilla:[2,1e9],en:['chinle','ischigualasto'],hunde:.1}]
 },
 { // ---------- Jurásico ----------
  era:1,verdor:[.040,.066,.022,.72],hora:10,azimut:-38,semilla:23,ondula:10,neblina:[100,520],inicio:{x:4,z:4,d:172,az:-.10},llega:'brachiosaurus',
  rios:[{ancho:5.5,puntos:[[-290,50],[-190,20],[-122,-2],[-70,8],[-28,-4],[14,6],[56,0],[100,-6],[180,14],[290,-30]]}],
  lagos:[{x:8,z:3,r:16}],
  regiones:[
   {id:'kayenta',seca:0.55,nombre:'Kayenta',pais:'Estados Unidos',edad:184,x:-82,z:-46,r:46,mira:3.93,tinte:[1.30,.92,.74]},
   {id:'oxford',nombre:'Oxfordshire',pais:'Reino Unido',edad:166,x:-76,z:54,r:48,mira:4.71,tinte:[.98,1.04,.94]},
   {id:'morrison',nombre:'Formación Morrison',pais:'Estados Unidos',edad:150,x:52,z:2,r:88,mira:1.57,tinte:[1.10,1.0,.88]}],
  suelos:[['hojarasca',{tierra:['#2b2219','#55422f','#6a543c'],n:1200,verde:0}],['musgo',{}],['barro',{}],['grava',{}]],
  claros:[{x:-82,z:-44,r:26},{x:-72,z:50,r:32},{x:8,z:-48,r:42},{x:84,z:-46,r:33},{x:82,z:40,r:28},{x:18,z:52,r:29},{x:-48,z:84,r:21},{x:54,z:86,r:20}],
  manadas:[
   {id:'dilophosaurus',n:2,x:-82,z:-44,r:20,region:'kayenta',tallas:[1,.9]},
   {id:'cetiosaurus',n:3,x:-72,z:50,r:28,region:'oxford',tallas:[1,.9,.55]},
   {id:'megalosaurus',n:1,x:-48,z:84,r:17,region:'oxford',tallas:[1]},
   {id:'diplodocus',n:3,x:6,z:-50,r:34,e:1.3,region:'morrison',tallas:[1,.92,.6]},
   {id:'brachiosaurus',n:2,x:84,z:-48,r:28,region:'morrison',tallas:[1,.68]},
   {id:'stegosaurus',n:4,x:82,z:42,r:21,region:'morrison',tallas:[1,.93,.9,.55]},
   {id:'allosaurus',n:2,x:18,z:54,r:23,region:'morrison',tallas:[1,.88]},
   {id:'ceratosaurus',n:1,x:54,z:86,r:16,region:'morrison',tallas:[1]}],
  flora:[
   {id:'araucaria',n:638,talla:[.5,1.1],radio:3.52,orilla:[8,1e9],grupo:[4,24],en:['morrison','kayenta'],ralo:{kayenta:.45},pendiente:.95},
   {id:'braquifilum',n:1480,talla:[.5,1.2],radio:2.46,orilla:[5,1e9],grupo:[5,20],ralo:{kayenta:.35},pendiente:.95},
   {id:'ginkgo',n:694,talla:[.5,1.1],radio:3.17,orilla:[4,120],grupo:[3,16],en:['oxford','morrison']},
   {id:'czekanowskia',n:260,talla:[.55,1.15],radio:2,orilla:[3,110],grupo:[4,14],en:['morrison'],pendiente:.9},
   {id:'arborescente',n:338,talla:[.45,1.15],radio:1.6,orilla:[1.5,60],grupo:[5,10],en:['oxford']},
   {id:'sagenopteris',n:150,talla:[.6,1.2],radio:1.6,orilla:[2,90],grupo:[3,10],en:['oxford'],enClaro:.6},
   {id:'williamsonia',n:190,talla:[.6,1.25],radio:1.2,orilla:[2,100],grupo:[4,9],en:['oxford'],enClaro:.55},
   {id:'pterophyllum',n:190,talla:[.6,1.15],radio:1.1,orilla:[1,34],grupo:[6,7],en:['oxford'],enClaro:.5},
   {id:'cicadeoidea',n:380,talla:[.6,1.25],radio:1.2,orilla:[3,1e9],grupo:[4,9],en:['morrison','kayenta'],enClaro:.55},
   {id:'nilsonia',n:480,talla:[.5,1.25],radio:0,orilla:[1.5,60],grupo:[7,7],bajo:1,en:['oxford']},
   {id:'pelourdea',n:620,talla:[.7,1.3],radio:0,orilla:[1.5,70],grupo:[9,6],bajo:1,en:['oxford'],enClaro:.45},
   {id:'clathropteris',n:420,talla:[.6,1.2],radio:0,orilla:[.6,15],grupo:[12,6],bajo:1,en:['kayenta']},
   {id:'equisetites',n:2600,talla:[.55,1.25],radio:0,orilla:[-1.2,7],grupo:[22,5],hunde:.12,bajo:1},
   {id:'coniopteris',n:27000,talla:[.4,1.2],radio:0,orilla:[.6,1e9],grupo:[20,7],enClaro:.62,bajo:1,en:['oxford','morrison']},
   {id:'arenisca',n:800,talla:[.05,1.6],sesgo:4,radio:.2,orilla:[-3,1e9],grupo:[11,5],hunde:.3,pendiente:2,en:['kayenta'],enClaro:.7},
   {id:'roca',n:620,talla:[.06,1.7],sesgo:3.4,radio:.2,orilla:[-3,1e9],grupo:[9,6],hunde:.28,pendiente:2,en:['oxford','morrison']},
   {id:'leno',n:26,talla:[.6,1.1],radio:3.5,orilla:[2,1e9],hunde:.1}]
 },
 { // ---------- Cretácico ----------
  tapiz:{pie:['#26391a','#33491f'],punta:['#4f8040','#7fa24c'],seco:['#7d6238','#9a7d49']},era:2,luciernagas:true,verdor:[.036,.064,.022,.80],hora:11.4,azimut:-34,semilla:31,ondula:8,neblina:[100,520],inicio:{x:6,z:4,d:172,az:.10},llega:'triceratops',
  rios:[{ancho:6,puntos:[[-290,-24],[-190,-10],[-120,4],[-70,22],[-26,6],[10,-4],[50,6],[92,-4],[180,18],[290,2]]}],
  lagos:[{x:-68,z:28,r:23,e:1.35},{x:40,z:3,r:13},{x:47,z:-80,r:13}],
  regiones:[
   {id:'djadokhta',seca:0.94,nombre:'Formación Djadokhta',pais:'Mongolia',edad:75,x:-74,z:-48,r:48,mira:1.57,tinte:[1.42,1.02,.72]},
   {id:'kemkem',seca:0.35,nombre:'Kem Kem',pais:'Marruecos',edad:97,x:-72,z:52,r:52,mira:0,tinte:[1.28,.96,.76]},
   {id:'dinosaurpark',nombre:'Dinosaur Park',pais:'Canadá',edad:76,x:14,z:-60,r:48,mira:3.14,tinte:[1.04,1.02,.92]},
   {id:'hellcreek',nombre:'Hell Creek',pais:'Estados Unidos',edad:67,x:60,z:26,r:74,mira:1.57,tinte:[1.05,1.0,.88]}],
  suelos:[['hojarasca',{hojas:[{tipo:'simple',largo:.12,ancho:.55,beta:[.9,.9]}],n:1300,verde:0}],['musgo',{col:['#30431b','#4e6729','#73843a']}],['barro',{}],['grava',{}]],
  claros:[{x:-74,z:-44,r:29},{x:-76,z:62,r:18},{x:12,z:-48,r:31},{x:15,z:47,r:36},{x:72,z:40,r:22},{x:82,z:-42,r:28},{x:-86,z:-68,r:18},{x:-16,z:-92,r:22},{x:32,z:-104,r:20},{x:46,z:82,r:17},{x:108,z:34,r:26}],
  manadas:[
   {id:'protoceratops',n:6,x:-72,z:-38,r:17,region:'djadokhta',tallas:[1,.95,1.03,.9,.55,.5]},
   {id:'velociraptor',n:2,x:-86,z:-68,r:16,region:'djadokhta',tallas:[1,.95]},
   {id:'spinosaurus',n:1,x:-68,z:30,r:23,region:'kemkem',tallas:[1],agua:[-3.4,-.4]},
   {id:'carcharodontosaurus',n:1,x:-86,z:78,r:19,region:'kemkem',tallas:[1]},
   {id:'parasaurolophus',n:3,x:12,z:-50,r:25,region:'dinosaurpark',tallas:[1,.95,.58]},
   {id:'styracosaurus',n:4,x:-16,z:-92,r:17,region:'dinosaurpark',tallas:[1,.95,.9,.55]},
   {id:'gorgosaurus',n:1,x:32,z:-104,r:16,region:'dinosaurpark',tallas:[1]},
   {id:'triceratops',n:5,x:14,z:48,r:23,region:'hellcreek',tallas:[1,.94,.96,.9,.5]},
   {id:'ankylosaurus',n:1,x:72,z:42,r:16,region:'hellcreek',tallas:[1]},
   {id:'pachycephalosaurus',n:3,x:46,z:82,r:13,region:'hellcreek',tallas:[1,.95,.9]},
   {id:'edmontosaurus',n:4,x:108,z:34,r:20,region:'hellcreek',tallas:[1,.94,.9,.55]},
   {id:'tyrannosaurus',n:2,x:84,z:-44,r:22,region:'hellcreek',tallas:[1,.86]}],
  flora:[
   {id:'metasequoia',n:918,talla:[.45,1.1],radio:3.34,orilla:[5,1e9],grupo:[5,22],en:['dinosaurpark','hellcreek'],enClaro:.99,pendiente:.95},
   {id:'araucaria',n:334,talla:[.5,1.05],radio:3.52,orilla:[8,1e9],grupo:[4,22],en:['kemkem'],pendiente:.95},
   {id:'platanoide',n:400,talla:[.5,1.1],radio:3.61,orilla:[4,160],grupo:[3,18],en:['dinosaurpark','hellcreek'],ralo:{dinosaurpark:.25}},
   {id:'driofilum',n:600,talla:[.55,1.15],radio:2.99,orilla:[4,1e9],grupo:[4,18],en:['hellcreek'],enClaro:.98,pendiente:.9},
   {id:'ginkgo',n:272,talla:[.5,1.1],radio:3.17,orilla:[4,140],grupo:[2,16],en:['dinosaurpark','hellcreek'],ralo:{hellcreek:.12}},
   {id:'magnolia',n:540,talla:[.55,1.2],radio:2.55,orilla:[3,1e9],grupo:[3,14],en:['hellcreek','kemkem'],enClaro:.94},
   {id:'sabalites',n:273,talla:[.6,1.2],radio:2.2,orilla:[2,70],grupo:[4,14],en:['hellcreek']},
   {id:'weichselia',n:430,talla:[.55,1.25],radio:1.7,orilla:[1.2,90],grupo:[6,11],en:['kemkem'],enClaro:.55},
   {id:'cicada',n:24,talla:[.7,1.2],radio:1.3,orilla:[3,1e9],en:['hellcreek'],enClaro:.55},
   {id:'velvichia',n:130,talla:[.7,1.25],radio:1.3,orilla:[6,1e9],en:['kemkem'],enClaro:.8},
   {id:'arbustoseco',n:260,talla:[.35,1.15],radio:1,orilla:[3,1e9],grupo:[4,12],en:['djadokhta'],enClaro:.7},
   {id:'floridas',n:2200,talla:[.55,1.4],radio:0,orilla:[1,60],grupo:[14,6],bajo:1,en:['dinosaurpark','hellcreek'],enClaro:.45},
   {id:'nenufar',n:60,talla:[.8,1.2],radio:2.6,orilla:[-12,-2.6],en:['kemkem'],agua:1},
   {id:'cobbania',n:60,talla:[.8,1.3],radio:2.4,orilla:[-9,-2.6],en:['dinosaurpark','hellcreek'],agua:1},
   {id:'quereuxia',n:60,talla:[.8,1.3],radio:2,orilla:[-9,-2.2],en:['hellcreek'],agua:1},
   {id:'cola',n:2000,talla:[.6,1.3],radio:0,orilla:[-1.2,7],grupo:[22,5],hunde:.12,bajo:1,en:['hellcreek']},
   {id:'helechito',n:24000,talla:[.45,1.35],radio:0,orilla:[.6,1e9],grupo:[20,7],enClaro:.62,ralo:{kemkem:.6},bajo:1,en:SIN_DUNAS},
   {id:'roca',n:620,talla:[.06,1.7],sesgo:3.4,radio:.2,orilla:[-3,1e9],grupo:[9,6],hunde:.28,pendiente:2,en:SIN_DUNAS},
   {id:'arenisca',n:1000,talla:[.05,1.5],sesgo:4,radio:.2,orilla:[1,1e9],grupo:[11,5],hunde:.3,pendiente:2,en:['djadokhta','kemkem'],enClaro:.8},
   {id:'leno',n:26,talla:[.6,1.1],radio:3.5,orilla:[2,1e9],hunde:.1,en:SIN_DUNAS}]
 },
 { // ---------- Cretácico temprano ----------
  tapiz:{pie:['#253a20','#304a26'],punta:['#4b7a45','#78985a'],seco:['#75603c','#8f7850']},era:3,cielo:2,verdor:[.038,.062,.026,.74],hora:9.6,azimut:-42,semilla:47,ondula:10,neblina:[90,500],inicio:{x:6,z:0,d:172,az:-.06},llega:'iguanodon',
  rios:[{ancho:5.5,puntos:[[-290,20],[-190,4],[-120,-14],[-66,2],[-20,14],[22,8],[62,14],[104,26],[180,10],[290,34]]}],
  lagos:[{x:44,z:-44,r:24,e:1.3},{x:-14,z:12,r:14}],
  regiones:[
   {id:'bernissart',nombre:'Bernissart',pais:'Bélgica',edad:125,x:-72,z:-30,r:62,mira:3.93,tinte:[.92,.98,.86]},
   {id:'yixian',nombre:'Formación Yixian',pais:'China',edad:125,x:58,z:-52,r:66,mira:2.36,tinte:[.96,.98,.96]},
   {id:'cloverly',seca:0.2,nombre:'Formación Cloverly',pais:'Estados Unidos',edad:110,x:20,z:66,r:72,mira:0.785,tinte:[1.16,1.0,.84]}],
  suelos:[['hojarasca',{hojas:[{tipo:'simple',largo:.09,ancho:.4,beta:[.9,.9]}],n:1100,verde:0}],['musgo',{}],['barro',{}],['grava',{}]],
  claros:[{x:-74,z:-44,r:30},{x:18,z:-86,r:23},{x:88,z:-56,r:27},{x:58,z:-10,r:18},{x:-46,z:60,r:26},{x:14,z:62,r:32},{x:74,z:64,r:25}],
  manadas:[
   {id:'iguanodon',n:4,x:-74,z:-45,r:24,region:'bernissart',tallas:[1,.93,.9,.58]},
   {id:'yutyrannus',n:2,x:90,z:-58,r:20,region:'yixian',tallas:[1,.88]},
   {id:'psittacosaurus',n:7,x:16,z:-88,r:17,region:'yixian',tallas:[1,.95,1.04,.5,.46,.52,.42]},
   {id:'sinosauropteryx',n:3,x:60,z:-9,r:11,region:'yixian',tallas:[1,.95,.9]},
   {id:'deinonychus',n:4,x:-46,z:60,r:19,region:'cloverly',tallas:[1,.94,.97,.9]},
   {id:'tenontosaurus',n:4,x:14,z:64,r:23,region:'cloverly',tallas:[1,.94,.9,.52]},
   {id:'sauropelta',n:2,x:74,z:66,r:18,region:'cloverly',tallas:[1,.92]}],
  flora:[
   {id:'metasequoia',n:900,talla:[.45,1.1],radio:3.34,orilla:[5,1e9],grupo:[5,22],en:['yixian','cloverly'],ralo:{cloverly:.7},pendiente:.95},
   {id:'braquifilum',n:780,talla:[.5,1.2],radio:2.46,orilla:[5,1e9],grupo:[5,20],en:['bernissart'],pendiente:.95},
   {id:'ginkgo',n:330,talla:[.5,1.1],radio:3.17,orilla:[4,140],grupo:[3,16],en:['yixian','cloverly'],ralo:{cloverly:.5}},
   {id:'tempskya',n:260,talla:[.55,1.25],radio:1.1,orilla:[1.5,80],grupo:[4,9],en:['cloverly'],enClaro:.55},
   {id:'weichselia',n:430,talla:[.55,1.25],radio:1.7,orilla:[1.2,60],grupo:[6,11],en:['bernissart'],enClaro:.55},
   {id:'efedra',n:300,talla:[.6,1.3],radio:.7,orilla:[4,1e9],grupo:[4,9],en:['yixian'],enClaro:.45},
   {id:'nilsonia',n:420,talla:[.5,1.25],radio:0,orilla:[1.5,60],grupo:[7,7],bajo:1,en:['cloverly']},
   {id:'flebopteris',n:480,talla:[.6,1.25],radio:0,orilla:[.8,24],grupo:[9,6],bajo:1,en:['bernissart'],enClaro:.5},
   {id:'arqueofruto',n:70,talla:[.8,1.3],radio:1.5,orilla:[-7,-1.6],en:['yixian'],agua:1},
   {id:'cola',n:2000,talla:[.6,1.3],radio:0,orilla:[-1.2,7],grupo:[22,5],hunde:.12,bajo:1,en:['yixian','cloverly']},
   {id:'helechito',n:24000,talla:[.45,1.35],radio:0,orilla:[.6,1e9],grupo:[20,7],enClaro:.62,bajo:1},
   {id:'roca',n:620,talla:[.06,1.7],sesgo:3.4,radio:.2,orilla:[-3,1e9],grupo:[9,6],hunde:.28,pendiente:2},
   {id:'leno',n:26,talla:[.6,1.1],radio:3.5,orilla:[2,1e9],hunde:.1}]
 }
]
// A qué región pertenece un punto del valle.
export function region(v,x,z,o=0){let m=null,k=1e9;for(const q of v.regiones){const d=hypot(x-q.x,z-q.z)/q.r+o;if(d<k){k=d;m=q}}return m}
// El sendero de cada manada es una curva cerrada que rodea su claro y respeta la orilla.
export function senderos(v){
 return ({rio,ruido})=>v.manadas.map((m,j)=>{
  const n=9,P=[],[a,b]=m.agua||[5+m.r*.06,1e9]
  for(let i=0;i<n;i++){
   const g=i/n*TAU+j,k=.80+.55*(ruido(i*1.7+j*9,j*3.1,2)-.35);let x=m.x+cos(g)*m.r*k*(m.e||1.12),z=m.z+sin(g)*m.r*k*.92
   for(let t=0;t<40;t++){const q=rio(x,z);if(q>=a&&q<=b)break;const s=q<a?1:-1,dx=rio(x+1.5,z)-rio(x-1.5,z),dz=rio(x,z+1.5)-rio(x,z-1.5),l=hypot(dx,dz)||1;x+=dx/l*s*.9;z+=dz/l*s*.9}
   P.push([x,z])
  }
  return {cierra:true,puntos:P,ancho:m.agua?.2:1.1}
 })
}
