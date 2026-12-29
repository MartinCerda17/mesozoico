import puppeteer from 'puppeteer-core'
export const delay=n=>new Promise(r=>setTimeout(r,n))
export async function launch(w=1400,h=860,scale=1){
 const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking']})
 const p=await browser.newPage()
 await p.setViewport({width:w,height:h,deviceScaleFactor:scale})
 p.on('pageerror',e=>console.error('error',e.message.slice(0,290), e.stack?.slice(0,230)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
 return {p,browser}
}
