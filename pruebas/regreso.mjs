// «Atrás» cierra lo que está abierto y solo sale de la sala cuando ya no queda nada. En un celular es el gesto más usado.
import {launch,assert,delay,direccion} from './base.mjs'
const {p,errores,cierra}=await launch(390,844,1,{isMobile:true,hasTouch:true})
const ANTES='data:text/html,<title>antes</title>antes',ve=()=>p.evaluate(()=>window.meso?[meso.modo==='cerca'?(meso.C.lab?'3d ':'cerca ')+meso.C.d.id:'valle '+meso.M.era,meso.M.ficha?.id||'',meso.S.abierto||'',meso.V.cam.modo==='pie'?'pie':'',location.hash.slice(1)].filter(Boolean).join(' · '):document.title)
const lista=()=>p.waitForFunction(()=>window.meso?.M?.listo&&document.getElementById('viaje').hidden,{timeout:30000}),act=async(k,ms=450)=>{await p.evaluate(k=>meso.act(k),k);await delay(ms)},clic0=k=>p.evaluate(k=>[...document.querySelectorAll('[data-go="'+k+'"]')].find(b=>b.offsetWidth).click(),k),clic=async k=>{await clic0(k);await delay(450)}
const pasos=[],es=async(q,n)=>{for(let i=0;i<40&&await ve()!==q;i++)await delay(150);const r=await ve();assert.equal(r,q,n+' (antes: '+pasos.slice(-3).join(' → ')+')');pasos.push(n)}
const atras=async(q,n)=>{await p.evaluate(()=>history.back()).catch(()=>{});await delay(350);await es(q,n)}
try{
 await p.goto(ANTES);await p.goto(direccion+'?nivel=0#jurasico');await lista();await es('valle 1 · jurasico','llegar')
 // Ficha, de cerca, 3D y de vuelta, una capa a la vez.
 await act('mira:stegosaurus');await es('valle 1 · stegosaurus · stegosaurus','ficha')
 await act('cerca',1200);await es('cerca stegosaurus · stegosaurus · stegosaurus/cerca','de cerca');await act('open');await es('3d stegosaurus · stegosaurus · stegosaurus/3d','en 3D')
 await atras('valle 1 · stegosaurus · stegosaurus','atrás del 3D');await atras('valle 1 · jurasico','atrás de la ficha')
 // Lo que se cierra con su botón no deja pasos muertos.
 await act('mira:allosaurus');await clic('cierra');await es('valle 1 · jurasico','cerrar con el botón')
 await act('plantas');await es('valle 1 · plantas · plantas','sección');await atras('valle 1 · jurasico','atrás de la sección')
 // Abrir y cerrar muy rápido no confunde al historial.
 for(let i=0;i<40;i++){await act('mira:allosaurus',15+i%5*12);await clic0('cierra');await delay(10+i%3*14)}
 await delay(400);await es('valle 1 · jurasico','abrir y cerrar rápido')
 await act('pie',900);await es('valle 1 · pie · jurasico','caminar');await atras('valle 1 · jurasico','atrás de caminar')
 // Una dirección escrita a mano, también desde la vista de cerca y hacia otro periodo.
 await act('mira:stegosaurus');await act('cerca',1200);await p.evaluate(()=>{location.hash='#cretacico'});await lista();await es('valle 2 · cretacico','escribir otro periodo')
 await act('visita:plateosaurus',300);await lista();await es('valle 0 · plateosaurus · plateosaurus','visitar a otro animal');await atras('valle 0 · triasico','atrás de la visita')
 // Con todo cerrado, un solo «atrás» regresa a la página anterior.
 let n=0;while(await ve()!=='antes'&&n<4){await p.evaluate(()=>history.back()).catch(()=>{});await delay(1200);n++}
 assert(n<=2,'hizo falta regresar '+n+' veces para salir');assert.equal(await ve(),'antes')
 // Quien llega con un enlace directo a una ficha y la mira, sale de una vez.
 await p.goto(direccion+'?nivel=0#triceratops');await lista();await es('valle 2 · triceratops · triceratops','enlace directo');await p.evaluate(()=>history.back()).catch(()=>{});await delay(1200);assert.equal(await ve(),'antes','el enlace directo no deja salir')
 assert.deepEqual(errores,[]);console.log('Atrás cierra ficha, 3D, sección y caminata, y después sale de la sala OK')
}finally{await cierra()}
