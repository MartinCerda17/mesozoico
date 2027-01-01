// La guía de cada sala: un recorrido que se hace tocando la sala de verdad, los controles, el pasaporte y los PDF del museo.
// La sala trae sus capítulos y dice cuándo se cumplió cada paso; aquí vive todo lo demás. Cerrada no gasta nada.
//   capitulos  [{ id, titulo, pasos: [{ t, d, en, haz, gesto, mira, listo, ya, antes, evita }] }]
//     t, d     título y una o dos frases · en: selector o función del lugar que se señala; sin él, la escena completa
//     haz      lo que se pide · ya: lo que se dice al lograrlo · gesto: arrastra, acerca, toca, desliza, mira
//     mira()   lo que se vigila · listo(antes, ahora): cierto cuando ya se hizo; sin «listo» el paso solo se lee
//     antes()  deja la sala lista para ese paso, también al regresar · si(): el paso solo existe si esto se cumple
//   manejo     [[qué, ratón, dedo, teclado]] · ideas: [[texto, dirección]] para seguir al terminar
//   evita      selector, o función que lo da, de lo que la tarjeta no debe tapar · limpia(): la sala como al llegar · ruta(id): dirección de otra sala
//   quieta()   cierto si todo cabe en la pantalla: la página no se recorre para enseñar algo
//   puede()    si es buen momento para invitar · cambia(que): algo se abrió o se cerró, para el botón «atrás» · calla(): detiene la voz
import { PDF } from './pdf.js'
const LLAVE = 'museo:guia', CASA = 'https://martincerda17.github.io/', { min, max, abs, round } = Math
export { PDF }
// Si el navegador no deja guardar, los sellos duran lo que dure la visita.
let memoria = null
const lee = () => { if (memoria) return memoria; try { return JSON.parse(localStorage.getItem(LLAVE)) || {} } catch { return (memoria = {}) } }
const apunta = (f) => { const x = lee(); f(x); try { localStorage.setItem(LLAVE, JSON.stringify(x)) } catch { memoria = x } return x }
const suma = (l = [], x) => (l.includes(x) ? l : [...l, x])

// ---------- dibujos ----------
const trazo = (d, c = '') => `<svg class="gi ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const DEDO = '<path d="M9 12.5V5.7a1.7 1.7 0 0 1 3.4 0v5l4.3.9a2.4 2.4 0 0 1 1.9 2.6l-.4 3.2a4 4 0 0 1-4 3.6h-1.6a4 4 0 0 1-3-1.4L5.9 15a1.5 1.5 0 0 1 2.2-2Z"/>'
const G = {
  equis: trazo('<path d="m6 6 12 12M18 6 6 18"/>'), bien: trazo('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), sigue: trazo('<path d="M5 12h14m-5-5 5 5-5 5"/>'), baja: trazo('<path d="M12 4v11m-4.5-4L12 15.5 16.5 11M5 19.5h14"/>'),
  guia: trazo('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.6h.01"/>'),
  arrastra: trazo(`<g class="gm">${DEDO}</g><path d="M4 8.2 2 6.2l2-2M20 8.2l2-2-2-2M2.4 6.2H6M18 6.2h3.6"/>`, 'arrastra'), toca: trazo(`<g class="gm">${DEDO}</g><path d="M5.6 6.4a5.3 5.3 0 0 1 10.2 0"/>`, 'toca'),
  acerca: trazo('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5 5M10.5 8v5M8 10.5h5"/>', 'acerca'), desliza: trazo('<path d="M3 12h18"/><circle class="gm" cx="9" cy="12" r="3.4" fill="currentColor"/>', 'desliza'),
  mira: trazo('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>', 'mira'),
}
export const ICONO = G.guia
// Los sellos del pasaporte, con el color de cada sala.
export const SELLOS = {
  museo: ['El museo', '#e9c27c', '<circle cx="24" cy="21" r="10.5"/><path d="M16 28.5 14 34h20l-2-5.5M14.6 24c5.4-2.6 13.4-2.6 18.8 0"/>'],
  meridiano: ['Meridiano', '#7fb8f0', '<circle cx="24" cy="24" r="11"/><path d="M13 24h22M24 13c-7.6 6-7.6 16 0 22M24 13c7.6 6 7.6 16 0 22M15 18.4h18M15 29.6h18"/>'],
  mesozoico: ['Mesozoico', '#f0a463', '<path d="M24 35c-4.6 0-7-3-6.4-6.6.4-2.4 1.6-4 1.4-6.6L16.8 14c-.4-2 2.4-2.8 3.2-.8l2 6 .6-7.4c.2-2.2 3-2.2 3.2 0l.4 7.4 2.2-6c.8-2 3.6-1.2 3.2.8L29.2 21.8c-.2 2.6 1 4.2 1.4 6.6C31.2 32 28.6 35 24 35Z"/>'],
  botanica: ['Botánica', '#e88aa6', '<circle cx="24" cy="24" r="3.2"/>' + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="24" cy="16" rx="4" ry="5.6" transform="rotate(${a} 24 24)"/>`).join('')],
  espacio: ['Espacio', '#b7a4f5', '<circle cx="24" cy="24" r="7.6"/><path d="M17.4 27.8c-4.6 2.6-7.6 5-6.8 6.2 1.2 2 9.6-1.4 18-6.6s13.4-10.4 12.2-12.2c-.8-1.2-4.6-.2-9.6 2.2"/>'],
}
const sello = (id, on, nuevo) => { const [n, c, d] = SELLOS[id]; return `<svg viewBox="0 0 48 48" class="sello${on ? ' gOn' : ''}${nuevo ? ' nuevo' : ''}" style="--c:${c}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="21.5" stroke-dasharray="2.6 2.9"/><circle cx="24" cy="24" r="18" stroke-width="1.1"/>${d}</svg><span>${n}</span>` }

export function guia({ sala, nombre, capitulos, manejo = [], ideas = [], evita = '', limpia = () => {}, puede = () => true, cambia = () => {}, quieta = () => false, calla = () => {}, ruta = (id) => CASA + (id === 'museo' ? '' : id + '/'), pdf = CASA, dura = 'un minuto' }) {
  const de = ('de ' + nombre).replace('de el ', 'del ')
  const TODOS = capitulos.flatMap((c) => c.pasos.map((p) => ({ ...p, cap: c }))), $ = (s, e = document) => e.querySelector(s)
  const crea = (t, c, a = {}) => { const e = document.createElement(t); e.className = c; for (const k in a) e.setAttribute(k, a[k]); return e }
  let PASOS = TODOS, hoja = null, tarjeta = null, aro = null, invito = null, va = -1, fin = 0, antes, hecho = false, reloj = 0, puesta = '', trae = null, turno = 0, avance = 0, regreso = false, espera = false, llego = 0
  const arma = () => (PASOS = TODOS.filter((p) => !p.si || p.si()))
  // Lo que pasa dentro de la guía se queda en la guía: ni gira el mundo, ni cierra una ficha, ni pone pausa. Solo salen las teclas de moverse, para hacer el paso sin ratón.
  const MUEVE = /^(Arrow\w+|[-+=])$/
  const aparte = (e) => { for (const n of ['click', 'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'touchstart', 'touchmove', 'wheel', 'keydown']) e.addEventListener(n, (x) => { if (n === 'click') toca(x); if (e !== tarjeta || !MUEVE.test(x.key)) x.stopPropagation() }, { passive: true }); return e }
  // Un diálogo que tapa la página deja quieto lo de afuera: la tarjeta se muda adentro.
  const lugar = () => { try { return [...document.querySelectorAll('dialog:modal')].filter((d) => d !== hoja).pop() ?? document.body } catch { return document.body } }
  const sube = (e) => { const c = lugar(); if (e.parentNode !== c) c.append(e); else if (e.matches('.ve')) return; e.classList.add('ve'); try { e.showPopover() } catch { /* sin popover queda fija encima de todo */ } }
  const quita = (e) => { if (!e) return; e.classList.remove('ve'); try { e.hidePopover() } catch { /* ya estaba cerrado */ } e.remove() }

  // ---------- la hoja: empezar, controles, pasaporte y PDF ----------
  function pasaporte(nuevo) {
    const s = lee().sellos || [], son = Object.keys(SELLOS), n = son.filter((id) => s.includes(id)).length
    return `<section><h3>Tu pasaporte</h3><p>${n === son.length ? 'Ya tienes todos los sellos. Ya conoces todo el museo.' : n ? `Llevas ${n} de ${son.length} sellos. Haz el recorrido de otra sala para ganar el siguiente.` : 'Termina el recorrido de una sala y ganas su sello. Son cinco.'}</p><ul class="sellos">${Object.keys(SELLOS).map((id) => { const on = s.includes(id), d = sello(id, on, nuevo === id); return `<li>${id === sala ? `<span class="s" aria-current="true">${d}` : `<a class="s" href="${ruta(id)}">${d}`}<i class="oculto">${on ? ', ganado' : ', te falta'}</i>${id === sala ? '</span>' : '</a>'}</li>` }).join('')}</ul></section>`
  }
  function pinta(termino) {
    arma(); const x = lee(), hechos = x.caps?.[sala] || [], ya = (x.sellos || []).includes(sala)
    hoja.innerHTML = `<div class="gTope"><h2 id="guiaN" tabindex="-1">${termino ? '¡Lo lograste!' : `Guía ${de}`}</h2><button type="button" class="gX" data-guia="cierra" aria-label="Cerrar la guía">${G.equis}</button></div><div class="gCuerpo">
${termino ? `<p class="gLema">Ganaste el sello ${de}. Ahora sigue tú.</p>${pasaporte(termino === 'nuevo' && sala)}${ideas.length ? `<section><h3>¿Y ahora qué?</h3><ul class="gIdeas">${ideas.map(([t, h]) => `<li><a href="${h}" data-guia="idea">${t}${G.sigue}</a></li>`).join('')}</ul></section>` : ''}`
  : `<button type="button" class="gGrande" data-guia="empieza"><span><b>${ya ? 'Repetir el recorrido' : 'Empezar el recorrido'}</b><small>${PASOS.length} pasos, ${dura}. Se aprende tocando.</small></span>${G.sigue}</button>
<ul class="gCaps" aria-label="Capítulos">${capitulos.map((c) => `<li><button type="button" data-guia="cap:${c.id}">${hechos.includes(c.id) ? G.bien : ''}<span>${c.titulo}</span>${hechos.includes(c.id) ? '<i class="oculto">, visto</i>' : ''}</button></li>`).join('')}</ul>`}
${manejo.length && !termino ? `<section><h3>Cómo se maneja</h3><table><thead><tr><th scope="col"><span class="oculto">Qué</span></th><th scope="col" class="deRaton">Ratón</th><th scope="col" class="deDedo">Dedo</th><th scope="col" class="deRaton">Teclado</th></tr></thead><tbody>${manejo.map(([q, r, d, t]) => `<tr><th scope="row">${q}</th><td class="deRaton">${r}</td><td class="deDedo">${d}</td><td class="deRaton">${t}</td></tr>`).join('')}</tbody></table></section>` : ''}
<section><h3>Para leer o imprimir</h3><ul class="gPdf">${PDF.map((p) => `<li><a href="${pdf}${p.a}" download data-guia="pdf">${G.baja}<span><b>${p.t}</b><small>${p.d}. PDF, ${p.n}</small></span></a></li>`).join('')}</ul></section>
${termino ? '' : pasaporte()}${termino ? '<button type="button" class="gOtra" data-guia="empieza">Repetir el recorrido</button>' : ''}</div>`
  }
  function abre(termino) {
    noInvita(); if (va >= 0) sale()
    if (!hoja) { hoja = aparte(crea('dialog', 'guiaH', { 'aria-labelledby': 'guiaN' })); hoja.addEventListener('cancel', (e) => { e.preventDefault(); cierra() }) }
    pinta(termino); if (hoja.open) return; trae = document.activeElement; document.body.append(hoja); hoja.showModal(); $('#guiaN', hoja).focus({ preventScroll: true }); $('.gCuerpo', hoja).scrollTop = 0; cambia()
  }
  const guarda = () => { if (!hoja?.open) return; hoja.close(); hoja.remove() }
  // Si lo que tenía el foco ya no está, como la invitación, se queda en el botón «Guía».
  function regresaFoco() { const e = trae?.isConnected && trae !== document.body ? trae : document.querySelector('[data-guia=boton]'); trae = null; e?.focus({ preventScroll: true }) }
  function cierra() { if (hoja?.open) { guarda(); regresaFoco(); cambia() } else if (va >= 0) { sale(); regresaFoco(); cambia() } }

  // ---------- el recorrido ----------
  async function empieza(cap) {
    arma(); const i = cap ? PASOS.findIndex((p) => p.cap.id === cap) : 0; if (i < 0) return
    noInvita(); calla(); guarda(); trae ||= document.activeElement; fin = cap ? PASOS.findLastIndex((p) => p.cap.id === cap) + 1 : PASOS.length
    if (!tarjeta) { tarjeta = aparte(crea('div', 'guiaT', { popover: 'manual', role: 'dialog', 'aria-labelledby': 'guiaP' })); aro = crea('div', 'guiaA', { popover: 'manual', 'aria-hidden': 'true' }) }
    limpia(); await pon(i, true); cambia()
  }
  async function pon(i, enfoca) {
    const p = PASOS[i], t = ++turno, foco = enfoca || tarjeta.contains(document.activeElement); va = i; hecho = regreso = false; clearInterval(reloj); espera = true; tarjeta.ariaBusy = 'true'
    try { await p.antes?.() } catch (e) { console.warn('guía', e) }
    if (t !== turno) return
    espera = false; llego = performance.now(); tarjeta.ariaBusy = null
    const total = PASOS.length
    tarjeta.innerHTML = `<div class="gTope"><span class="gCap">${p.cap.titulo}</span><button type="button" class="gX" data-guia="cierra" aria-label="Salir del recorrido">${G.equis}</button></div><div class="gPaso" aria-live="polite"><h2 id="guiaP" tabindex="-1">${p.t}</h2><p class="gD">${p.d}</p>${p.haz ? `<p class="gHaz"><span class="gG">${G[p.gesto] || G.toca}</span><span class="gHazT">${p.haz}</span></p>` : ''}</div><div class="gPie"><span class="gVa" role="img" aria-label="Paso ${i + 1} de ${total}"><i style="scale:${(i + 1) / total} 1"></i></span>${i ? '<button type="button" class="gAtras" data-guia="atras">Atrás</button>' : ''}<button type="button" class="gSigue${p.haz ? '' : ' ya'}" data-guia="sigue">${i + 1 < fin ? 'Siguiente' : 'Terminar'}</button></div>`
    puesta = ''; sube(aro); sube(tarjeta); aro.classList.remove('hecho')
    const e = donde(p); if (e && e.scrollIntoView) { e.scrollIntoView({ block: 'nearest', inline: 'center' }); if (quieta()) scrollTo({ top: 0, behavior: 'instant' }) } // lo que viene entrando se mide fuera de su lugar y movía la página
    try { antes = p.mira?.() } catch { antes = undefined }
    coloca(); if (foco) $('#guiaP', tarjeta).focus({ preventScroll: true })
    reloj = setInterval(revisa, 160)
  }
  const donde = (p) => { const e = typeof p.en === 'function' ? p.en() : p.en ? [...document.querySelectorAll(p.en)].find((x) => x.getClientRects().length) : null; return e || null }
  function revisa() {
    if (document.hidden || va < 0) return
    const p = PASOS[va]
    if (!hecho && p.listo) { let si = false; try { si = p.listo(antes, p.mira?.()) } catch { /* la sala todavía no está lista */ } if (si) logro(p) }
    if (tarjeta.parentNode !== lugar()) { const f = tarjeta.contains(document.activeElement); sube(aro); sube(tarjeta); if (f) $('#guiaP', tarjeta).focus({ preventScroll: true }) }
    coloca()
  }
  function logro(p) {
    hecho = regreso = true; aro.classList.add('hecho'); const h = $('.gHaz', tarjeta); if (h) { h.classList.add('ya'); $('.gG', h).innerHTML = G.bien; $('.gHazT', h).textContent = p.ya || '¡Eso es!' }
    $('.gSigue', tarjeta).classList.add('ya')
  }
  // La tarjeta busca sola su lugar: cerca de lo que señala, sin taparlo y estorbando lo menos posible.
  const cruza = (a, b) => max(0, min(a.x + a.w, b.x + b.w) - max(a.x, b.x)) * max(0, min(a.y + a.h, b.y + b.h) - max(a.y, b.y))
  const caja = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }
  const noTapa = (v) => (typeof v === 'function' ? v() : v)
  function coloca() {
    const p = PASOS[va], W = innerWidth, H = innerHeight, e = hecho && !p.queda ? null : donde(p), r = e && caja(e), entera = !r || r.w * r.h > W * H * 0.55, w = tarjeta.offsetWidth, h = tarjeta.offsetHeight
    if (!w || !h) return // al imprimir, la tarjeta no se dibuja
    const libres = [...document.querySelectorAll(noTapa(p.evita ?? evita) || 'none')].filter((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && !x.contains(e)).map(caja)
    const firma = [W, H, w, h, hecho, entera, ...(r ? Object.values(r) : []), ...libres.flatMap(Object.values)].map(round).join(); if (firma === puesta) return; puesta = firma
    const m = 12, C = [[avance.x ?? m, avance.y ?? H - h - m], [m, H - h - m], [W - w - m, H - h - m], [m, m], [W - w - m, m], [(W - w) / 2, H - h - m], [(W - w) / 2, m], [m, (H - h) / 2], [W - w - m, (H - h) / 2]]
    for (const l of libres) C.push([(W - w) / 2, l.y - h - m], [m, l.y - h - m], [(W - w) / 2, l.y + l.h + m], [m, l.y + l.h + m], [l.x - w - m, l.y], [l.x - w - m, H - h - m])
    if (!entera) { const cx = r.x + r.w / 2 - w / 2, cy = r.y + r.h / 2 - h / 2, d = 18; C.push([cx, r.y + r.h + d], [cx, r.y - h - d], [r.x + r.w + d, cy], [r.x - w - d, cy], [r.x + r.w - w, r.y + r.h + d], [r.x, r.y + r.h + d], [r.x + r.w - w, r.y - h - d], [r.x, r.y - h - d]) }
    let mejor = null, menos = Infinity
    for (const [x0, y0] of C) {
      const c = { x: min(max(m, x0), max(m, W - w - m)), y: min(max(m, y0), max(m, H - h - m)), w, h }
      let k = libres.reduce((s, l) => s + cruza(c, l), 0) / (w * h) * 3
      if (!entera) k += (cruza(c, { x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 }) / max(1, min(r.w * r.h, w * h))) * 9 + (abs(c.x + w / 2 - r.x - r.w / 2) + abs(c.y + h / 2 - r.y - r.h / 2)) / (W + H) * 1.6
      else k += (1 - min(1, abs(c.y + h / 2 - H / 2) / (H / 2))) * 0.8 + (c.y < H / 2 ? 0.12 : 0) // con la escena completa, mejor en una orilla
      if (mejor && abs(c.x - avance.x) + abs(c.y - avance.y) < 2) k -= hecho ? 0.6 : 0.1 // si ya estaba ahí, que no brinque
      if (k < menos - 1e-6) { menos = k; mejor = c }
    }
    avance = mejor; tarjeta.style.translate = `${round(mejor.x)}px ${round(mejor.y)}px`
    aro.classList.toggle('no', entera); if (!entera) { const o = 6, x = max(3, r.x - o), y = max(3, r.y - o) /* sin cortarse en la orilla de la pantalla */; aro.style.translate = `${round(x)}px ${round(y)}px`; aro.style.width = round(min(W - 3, r.x + r.w + o) - x) + 'px'; aro.style.height = round(min(H - 3, r.y + r.h + o) - y) + 'px'; aro.style.borderRadius = `calc(${getComputedStyle(e).borderTopLeftRadius.split(' ')[0]} + ${o}px)` }
  }
  function sale() { clearInterval(reloj); turno++; va = -1; quita(tarjeta); quita(aro) }
  function sigue() {
    const p = PASOS[va], ultimo = va + 1 >= fin
    if (ultimo || PASOS[va + 1].cap !== p.cap) apunta((x) => { (x.caps ||= {})[sala] = suma(x.caps[sala], p.cap.id) })
    if (!ultimo) return pon(va + 1)
    const x = lee(), todos = capitulos.every((c) => x.caps?.[sala]?.includes(c.id)), tenia = (x.sellos || []).includes(sala)
    if (todos) apunta((y) => { y.sellos = suma(y.sellos, sala) })
    limpia(); const f = trae; sale(); abre(todos ? (tenia ? 'otra' : 'nuevo') : ''); trae = f
  }
  function toca(e) {
    const b = e.target.closest?.('[data-guia]'), o = b?.dataset.guia
    if (!b) { if (e.target === hoja) { const r = caja(hoja); if (e.clientX < r.x || e.clientX > r.x + r.w || e.clientY < r.y || e.clientY > r.y + r.h) cierra() } return }
    if (o === 'cierra') cierra(); else if (o === 'empieza') empieza(); else if (o.startsWith('cap:')) empieza(o.slice(4)); else if (o === 'sigue' || o === 'atras') { if (!espera && !(e.detail && performance.now() - llego < 350)) o === 'sigue' ? sigue() : pon(va - 1) } // dos toques seguidos no se saltan un paso que nadie vio; con el teclado (detail 0) no hace falta
    else if (o === 'idea') { trae = null; guarda(); cambia('idea') } else if (o === 'no') { apunta((x) => { x.no = 1 }); noInvita() }
  }
  // Con teclado no hay que recorrer toda la sala: Tab lleva de la tarjeta a lo que señala, y al lograr el paso, de regreso a «Siguiente».
  const FOCO = 'button, a[href], input, select, [tabindex]', toma = (e) => (e?.matches(FOCO) ? e : e?.querySelector(FOCO))
  addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || va < 0 || e.altKey || e.ctrlKey || e.metaKey) return
    const a = document.activeElement, b = $('.gSigue', tarjeta), f = toma(PASOS[va].en ? donde(PASOS[va]) : $('canvas[tabindex="0"]')), n = e.shiftKey ? (f && a === f ? b : null) : tarjeta.contains(a) ? (a === b ? f : null) : regreso ? b : null
    if (!tarjeta.contains(a)) regreso = false
    if (n) { e.preventDefault(); n.focus({ preventScroll: tarjeta.contains(n) }) }
  }, true)
  // Escape cierra primero la guía. Se atiende antes que en la sala, para que no cierre también lo de abajo.
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || (va < 0 && !hoja?.open)) return; e.preventDefault(); e.stopImmediatePropagation(); cierra() }, true)

  // ---------- la invitación ----------
  // Sale una sola vez por sala, no estorba y no roba el foco. Quien dice «Ahora no» ya no la vuelve a ver en ninguna.
  let plazo = 0, veces = 0
  function noInvita() { clearTimeout(plazo); if (!invito) return; const mio = invito.contains(document.activeElement); quita(invito); invito = null; if (mio) document.querySelector('[data-guia=boton]')?.focus({ preventScroll: true }) }
  // Con el foco en sus botones, alguien la está leyendo: se le espera.
  const vence = () => { plazo = setTimeout(() => (invito?.contains(document.activeElement) ? vence() : noInvita()), 24000) }
  function invita(ms = 2600) {
    const x = lee(); if (x.no || (x.invito || []).includes(sala) || (x.caps?.[sala] || []).length) return
    clearTimeout(plazo); plazo = setTimeout(() => {
      if (document.hidden || va >= 0 || hoja?.open || !puede()) return ++veces < 12 && invita(4000)
      apunta((y) => { y.invito = suma(y.invito, sala) })
      invito = aparte(crea('div', 'guiaI', { popover: 'manual', role: 'group', 'aria-label': 'Invitación al recorrido' }))
      invito.innerHTML = `<p><b>¿Primera vez aquí?</b> Te enseño a usar ${nombre} en ${dura}.</p><div><button type="button" class="gSigue ya" data-guia="empieza">Empezar</button><button type="button" class="gAtras" data-guia="no">Ahora no</button></div>`
      sube(invito); vence()
    }, ms)
  }
  return { manejo, abre: () => abre(), empieza, cierra, invita, noInvita, get capas() { return +(va >= 0 || !!hoja?.open) }, get hoja() { return !!hoja?.open }, get paso() { return va }, get hecho() { return hecho }, get pasos() { return PASOS }, get invitando() { return !!invito } }
}
