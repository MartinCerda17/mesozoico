// Piezas de interfaz que comparten todas las vistas.
export const $=id=>document.getElementById(id)
export const esc=t=>String(t).replace(/[<>"'&]/g,x=>'&#'+x.charCodeAt(0)+';')
export function I(ic,size=18){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ic.map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'}
export const btn=(id,v,cls='',label='',active=null)=>`<button type="button" data-go="${id}" class="${cls}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''} ${active==null?'':'aria-pressed="'+active+'"'}>${v}</button>`
export const icon=(n,ic,label,active=null)=>btn(n,I(ic,19),'circle',label,active)
const flecha=[['path',{d:'M7 7h10v10'}],['path',{d:'M7 17 17 7'}]]
// Fila que se recorre de lado: la rueda del ratón también sirve, y la orilla se difumina donde todavía hay más.
export function fila(b){
 if(!b)return
 const orillas=()=>{b.style.setProperty('--i',b.scrollLeft>4?'34px':'0px');b.style.setProperty('--d',b.scrollWidth-b.clientWidth-b.scrollLeft>4?'46px':'0px')}
 b.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||b.scrollWidth<=b.clientWidth+2)return;e.preventDefault();b.scrollLeft+=e.deltaMode?e.deltaY*34:e.deltaY},{passive:false})
 b.addEventListener('scroll',orillas,{passive:true});orillas()
}
export const ext=(name,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ${I(flecha,14)}</a>`
export const museum='https://martincerda17.github.io/',local=location.protocol==='file:'
export const sala=(n,h='')=>(local?'../../'+n[0].toUpperCase()+n.slice(1)+'/docs/index.html':museum+n+'/')+(h?'#'+h:'')
export const mapa=id=>sala('meridiano','dinos'+(id?'/'+id:''))
export const portal=local?'../../MuseoDeMundos/docs/index.html':museum
export const calma=matchMedia('(prefers-reduced-motion: reduce)').matches
// Memoria del navegador; si está bloqueada, la visita sigue igual.
export const guarda={lee(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},pon(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}}
