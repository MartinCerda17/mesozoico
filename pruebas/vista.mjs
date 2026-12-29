import {launch,delay} from './base.mjs'
import {pathToFileURL} from 'node:url'
const {browser,p}=await launch(1420,860)
const click=async key=>{await p.evaluate(k=>document.querySelector('[data-go="'+k+'"]').click(),key);await delay(430)}
try{
 await p.goto(process.argv[2]||pathToFileURL(process.cwd()+'/docs/index.html').href)
 await p.waitForSelector('#loader[hidden]',{timeout:10000})
 await delay(370)
 await p.screenshot({path:'pruebas/home.png'})
 await click('open')
 await p.screenshot({path:'pruebas/lab.png'})
 await click('back');await click('night');await delay(1320)
 await p.screenshot({path:'pruebas/luna.png'})
 await click('catalog')
 await p.screenshot({path:'pruebas/books.png'})
 await click('dismiss')
 await p.setViewport({width:390,height:844})
 await click('day')
 await delay(1080)
 await p.screenshot({path:'pruebas/movil.png'})
 await click('open')
 await p.screenshot({path:'pruebas/mlab.png'})
}finally{await browser.close()}
