// La voz que cuenta las historias. Cada grabación se baja solo cuando alguien la pide, y las palabras se marcan al decirse.
const DIBUJO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" class="vozI"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="2"/><circle class="vozA" cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2" pathLength="1" stroke-dasharray="1" stroke-linecap="round" transform="rotate(-90 12 12)"/><path class="vozP" d="M9.8 8v8l6.4-4z" fill="currentColor"/><path class="vozD" d="M8.8 8.8h6.4v6.4H8.8z" fill="currentColor"/></svg>'
// Los tiempos vienen en pares de letras en base 36: cuántas centésimas dobles pasan de una palabra a la siguiente.
export const tiempos = (s) => { const T = []; let t = 0; for (let i = 0; i < s.length; i += 2) T.push((t += parseInt(s.slice(i, i + 2), 36) / 50)); return T }

export function voz({ lista, ruta = 'voces/', dato = 'data-ir', clase = '', baja = () => {}, avisa = () => {}, falla = () => {} }) {
  const marca = globalThis.CSS?.highlights && globalThis.Highlight ? new Highlight() : null
  let au = null, va = null, cierra = null, L = [], T = [], cual = -1, cuadro = 0
  if (marca) CSS.highlights.set('voz', marca)
  const botones = (id) => document.querySelectorAll(`[data-habla="${id}"]`)
  function pinta(id, on) { for (const b of botones(id)) { b.setAttribute('aria-pressed', on); b.querySelector('.vozT').textContent = on ? 'Detener' : 'Escuchar'; b.style.setProperty('--va', 0) } }
  // Las palabras del cuento en pantalla, sin tocar la página.
  function palabras(id) {
    const e = document.querySelector(`[data-cuento="${id}"]`), r = []; if (!e) return r
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n
    while ((n = w.nextNode())) for (const m of n.data.matchAll(/\S+/g)) { const x = new Range(); x.setStart(n, m.index); x.setEnd(n, m.index + m[0].length); r.push(x) }
    return r.length === T.length ? r : []
  }
  // Un cuento partido en <span> es un subtítulo: solo se ve la frase que se está diciendo.
  function frase(x) { const f = x?.startContainer.parentElement; if (f?.tagName === 'SPAN' && f.hidden) for (const s of f.parentElement.children) s.hidden = s !== f }
  function sigue() {
    cuadro = requestAnimationFrame(sigue); if (!va) return
    const t = au.currentTime + 0.06, d = au.duration || lista[va].s; for (const b of botones(va)) b.style.setProperty('--va', Math.min(1, t / d).toFixed(3))
    let i = cual < 0 || T[cual] <= t ? cual : -1; while (i + 1 < T.length && T[i + 1] <= t) i++
    if (i !== cual) { cual = i; const x = L[i]?.startContainer.isConnected ? L[i] : null; frase(x); if (marca) { marca.clear(); if (x) marca.add(x) } }
  }
  function acaba(bien) { if (!va) return; const id = va, f = cierra; va = null; cierra = null; cancelAnimationFrame(cuadro); marca?.clear(); cual = -1; pinta(id, false); baja(false); avisa(id, false); f?.(bien) }
  // «ya» la corta en seco: la página se va y al volver no debe seguir a media frase.
  function calla(ya) { if (!va) return; const a = au; acaba(false); if (ya === true) return a.pause(); let v = 1; const q = () => { v -= 0.2; if (va || v <= 0) { if (!va) a.pause(); a.volume = 1; return } a.volume = v; setTimeout(q, 32) }; q() }
  const empieza = (id) => { pinta(id, true); baja(true); avisa(id, true) }
  // «sola»: nadie la pidió. Si el navegador no la deja sonar, no pasa nada; si suena, avisa con esa función.
  function cuenta(id, sola) {
    const d = lista[id]; if (!d) return Promise.resolve(false)
    if (va) acaba(false)
    if (!au) { au = new Audio(); au.preload = 'auto'; au.addEventListener('ended', () => acaba(true)); au.addEventListener('error', () => { if (va) { acaba(false); falla() } }) }
    au.volume = 1; au.src = `${ruta}${id}.m4a?v=${d.v}`; va = id; T = tiempos(d.t || ''); L = palabras(id); cual = -1; frase(L[0]); if (!sola) empieza(id)
    return new Promise((ok) => { cierra = ok; au.play().then(() => { if (va !== id) return; if (sola) { empieza(id); sola() } cancelAnimationFrame(cuadro); sigue() }, (e) => { if (e.name !== 'AbortError' && va === id) { acaba(false); if (!sola) falla() } }) })
  }
  return {
    hay: (id) => !!lista[id], cuenta, calla,
    alterna(id) { return va === id ? (calla(), Promise.resolve(false)) : cuenta(id) },
    boton(id, c = clase) { const d = lista[id]; if (!d) return ''; const on = va === id; return `<button type="button" class="voz ${c}" ${dato}="voz:${id}" data-habla="${id}" aria-pressed="${on}" title="Voz de ${d.n} · ${Math.round(d.s)} segundos">${DIBUJO}<span class="vozT">${on ? 'Detener' : 'Escuchar'}</span></button>` },
    pausa(si) { if (va && au) si ? au.pause() : au.play().catch(() => {}) }, get habla() { return va },
  }
}
