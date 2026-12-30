// El botón «atrás» del navegador (en un celular, el gesto) cierra lo que está abierto. Con todo cerrado, sale de la sala.
// Cada cosa abierta, como una ficha, una sección o la vista de cerca, ocupa un lugar en el historial del navegador.
//   donde()    la dirección de lo que se ve, sin «#». Sale del estado de la sala: al retroceder, la del navegador es otra
//   capas()    cuántas cosas hay abiertas, una encima de otra
//   cierra(n)  cierra las de arriba hasta dejar n
//   ve(d)      abre una dirección que alguien escribió o recuperó con «adelante»
//   ocupada()  cierto mientras se cambia de vista: no se anota lo de en medio, solo a dónde se llegó
// Devuelve la función que la sala llama cada vez que cambia lo que se ve. Se puede llamar de más: si nada cambió, no hace nada.
export function regreso({ donde, capas, cierra, ve, ocupada = () => false }) {
  const lee = () => location.hash.slice(1)
  // hay: las capas que ya están en el historial. piso: las que había al entrar; más abajo está la página anterior.
  let { sala: hay = -1, piso = -1 } = history.state || {}, espera = 0, turno = 0, puesta = lee()
  function anota(como) {
    const d = donde(), s = history.state
    if (como === 'replaceState' && d === lee() && s?.sala === hay && s.piso === piso) return (puesta = d, true)
    try { history[como]({ sala: hay, piso }, '', d ? '#' + d : location.pathname + location.search) } catch { return false }
    puesta = lee()
    return true
  }
  function concilia() {
    turno = 0
    // «espera» es la hora en que se pidió retroceder. Si el navegador no contesta en tres segundos, se vuelve a intentar.
    if ((espera && performance.now() - espera < 3000) || ocupada()) return
    // Una entrada sin estado es una dirección recién escrita o enlazada: primero la atiende «hashchange».
    if (hay >= 0 && history.state?.sala == null && lee() !== puesta) { turno = setTimeout(() => { puesta = lee(); concilia() }, 150); return }
    const n = capas()
    if (hay < 0) hay = piso = n
    // Algo se cerró con su propio botón: el historial retrocede lo mismo, sin salirse de la sala.
    if (n < hay && hay > piso) { espera = performance.now(); history.go(Math.max(n, piso) - hay); return }
    if (n < hay) hay = piso = n
    while (hay < n) { hay++; if (!anota('pushState')) { hay--; break } }
    anota('replaceState')
  }
  const marca = () => { turno ||= setTimeout(concilia, 0) }
  addEventListener('popstate', (e) => {
    const s = e.state, propio = espera
    espera = 0
    // Sin estado, alguien escribió la dirección a mano: de eso se encarga «hashchange».
    if (s?.sala == null) return
    const antes = hay
    hay = s.sala; piso = s.piso
    if (propio) return concilia()
    puesta = lee()
    if (hay < antes) cierra(hay)
    else ve(puesta)
    marca()
  })
  addEventListener('hashchange', () => {
    const d = lee()
    if (espera || d === puesta) return
    if (history.state?.sala == null) try { history.replaceState({ sala: hay, piso }, '', location.href) } catch { /* sin historial, la sala funciona igual */ }
    puesta = d
    ve(d)
    marca()
  })
  return marca
}
