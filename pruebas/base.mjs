import puppeteer from 'puppeteer-core'
import {rmSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
// Si la prueba tarda de más y la detienen, también cierra y limpia.
for(const s of['SIGTERM','SIGINT'])process.on(s,()=>process.exit(1))
export {assert}
export const delay=n=>new Promise(r=>setTimeout(r,n)),direccion=process.env.URL||pathToFileURL(process.cwd()+'/docs/index.html').href
export async function launch(w=1400,h=860,scale=1,extra={},{guia=false}={}){
 const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--mute-audio','--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']})
 // Pase lo que pase con la prueba, el navegador se cierra con ella: él y sus procesos auxiliares, que son su mismo grupo.
 const chrome=browser.process(),perfil=chrome.spawnargs.find(a=>a.startsWith('--user-data-dir='))?.slice(16)
 // El perfil temporal de Chrome pesa unos 20 MB y, al cerrarlo a la fuerza, nadie lo borraría.
 const mata=()=>{try{process.kill(-chrome.pid,'SIGKILL')}catch{chrome.kill('SIGKILL')}try{if(/puppeteer_dev_chrome_profile/.test(perfil))rmSync(perfil,{recursive:true,force:true,maxRetries:5,retryDelay:60})}catch{/* si Chrome aún lo ocupa, el sistema lo borra después */}}
 process.on('exit',mata)
 const p=await browser.newPage(),errores=[]
 // Las pruebas entran sin bienvenida ni invitación a la guía: de una se encarga «visita», en la portada, y de la otra, «guia».
 await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem('museo:saludos', 'no') } catch { /* sin memoria */ } })
 if(!guia)await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('museo:guia','{"no":1}')}catch{/* sin memoria */}})
 await p.setViewport({width:w,height:h,deviceScaleFactor:scale,...extra})
 p.on('pageerror',e=>{errores.push(e.message);console.error('error',e.message.slice(0,290), e.stack?.slice(0,230))})
 p.on('console',m=>{if(m.type()==='error'){errores.push(m.text());console.log(m.text().slice(0,500))}})
 // Chrome a veces se queda esperando a la tarjeta gráfica y sus tuberías abiertas no dejan terminar la prueba.
 const cierra=async()=>{await Promise.race([browser.close().catch(()=>{}),delay(1500)]);mata();process.off('exit',mata);chrome.stdout?.destroy();chrome.stderr?.destroy()}
 return {p,browser,errores,cierra}
}
// Termina el vuelo de llegada sin esperar los segundos que dura. Va cuadro por cuadro: con pasos más largos, el
// ajuste automático creería que el equipo es lento y bajaría la calidad que se quiere medir.
export const aterriza=p=>p.evaluate(()=>{for(let i=0;i<600&&meso.V.cam.volando;i++)meso.V.anima(.016)})
// Abre la sala en una ruta y espera a que el valle esté listo. Lo que no mide tiempos corre con la calidad más ligera.
export async function sala(ruta='',{w=1280,h=768,scale=1,extra,q='?nivel=0',guia,antes}={}){
 const s=await launch(w,h,scale,extra,{guia}),{p}=s
 if(antes)await p.evaluateOnNewDocument(antes)
 await p.goto(direccion+q+(ruta?'#'+ruta:''),{waitUntil:'domcontentloaded',timeout:60000})
 await p.waitForFunction(()=>window.meso&&document.getElementById('viaje').hidden,{timeout:30000})
 const act=async(k,ms=0)=>{await p.evaluate(k=>meso.act(k),k);if(ms)await delay(ms)}
 const clic=async(k,ms=0)=>{const ok=await p.evaluate(k=>{const b=[...document.querySelectorAll('[data-go="'+k+'"]')].find(b=>b.offsetWidth);if(!b)return false;b.click();return true},k);assert(ok,'no está el botón '+k);if(ms)await delay(ms)}
 return {...s,act,clic,n:x=>p.$$eval(x,e=>e.length),txt:x=>p.$eval(x,e=>e.textContent),
  espera:(f,...a)=>p.waitForFunction(f,{timeout:15000},...a),quieta:()=>p.waitForFunction(()=>!meso.V.cam.volando,{timeout:15000})}
}
