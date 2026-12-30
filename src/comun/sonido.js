// Música, naturaleza y voz de las salas. Empieza con el primer toque (los navegadores no dejan antes), es suave,
// se quita con un botón y el museo recuerda tu elección en todas las salas.
import { musica, taller } from './musica.js'
import { naturaleza } from './naturaleza.js'
import { voz } from './voz.js'
const LLAVE = 'museo:sonido', lee = () => { try { return localStorage.getItem(LLAVE) } catch { return null } }
// Qué salas ya dieron la bienvenida. Dura lo que la visita, es decir, la pestaña: al ir y venir entre salas no se repite.
const VISITA = 'museo:saludos', saludaron = () => { try { return (sessionStorage.getItem(VISITA) || '').split(' ') } catch { return [] } }
const apunta = (x) => { try { sessionStorage.setItem(VISITA, [...saludaron(), x].join(' ').trim()) } catch { /* sin memoria */ } }

export function sonido({ tema = 'museo', lista = {}, ruta, dato, clase, latencia = 'playback', cambia = () => {}, avisa, falla }) {
  let on = lee() !== 'no', ctx = null, sal, baja, directo, dormir = 0, urge = false, M = null, N = null, cual = tema, afuera = {}, reloj = 0, tocado = false
  const oyen = [], puede = () => on && tocado && !document.hidden
  const V = voz({ lista, ruta, dato, clase, avisa, falla, baja: (si) => baja?.gain.setTargetAtTime(si ? 0.3 : 1, ctx.currentTime, si ? 0.25 : 0.9) })
  function escribe() { const h = ctx.currentTime + 2.2; M?.escribe(h); N?.escribe(h) }
  function entra(seg) { M = musica(ctx, baja, cual); M.nivel(1, seg) }
  function arranca() {
    const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return
    // A 32 kHz se oye igual en este tipo de música y cuesta la mitad.
    try { ctx = new A({ latencyHint: latencia, sampleRate: 32000 }) } catch { ctx = new A() }
    sal = ctx.createGain(); sal.gain.value = 0; baja = ctx.createGain()
    const tope = ctx.createDynamicsCompressor(); tope.threshold.value = -14; tope.ratio.value = 6; baja.connect(sal); sal.connect(tope); tope.connect(ctx.destination); taller(ctx).sala.connect(baja)
    directo = ctx.createGain(); directo.connect(tope)
    entra(3); N = naturaleza(ctx, baja); N.pon(afuera); for (const f of oyen) f(ctx, sal, directo)
  }
  function ajusta(rapido) {
    if (puede()) { if (!ctx) arranca(); if (!ctx) return; ctx.resume(); sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(1, ctx.currentTime, rapido ? 0.25 : 0.8); if (!reloj) { escribe(); reloj = setInterval(escribe, 900) } }
    else if (ctx) { sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(0, ctx.currentTime, 0.12); clearInterval(reloj); reloj = 0; setTimeout(() => { if (!puede() && !urge) ctx.suspend() }, 700) }
  }
  // La bienvenida de la sala suena sola, una vez por visita: al llegar desde otra sala o, si el navegador no deja, con el primer toque.
  let saludo = null, sola = null
  function saluda(id, sala) { const S = saludaron(); if (V.hay(id) && !S.includes(sala) && !S.includes('no') && !navigator.connection?.saveData) { saludo = { id, sala }; bienvenida() } }
  function bienvenida(e) {
    if (!saludo || !on || document.hidden || V.habla === saludo.id) return
    const { id, sala } = saludo
    // Quien ya pidió una historia o va de salida no la necesita.
    if (V.habla || e?.target?.closest?.('[data-habla], a[href]:not([href^="#"])')) { saludo = null; return apunta(sala) }
    V.cuenta(id, () => { saludo = null; sola = id; apunta(sala); if (!tocado) { tocado = true; ajusta() } }).then(() => { if (sola === id) sola = null })
  }
  function primerToque(e) { bienvenida(e); if (tocado && (!on || ctx?.state === 'running')) return; tocado = true; ajusta() }
  for (const e of ['pointerup', 'keydown', 'touchend', 'click']) addEventListener(e, primerToque, { passive: true, capture: true })
  // En Chrome, crear el audio por primera vez detiene la página una décima de segundo. Se adelanta a un momento libre,
  // ya que se vio la primera imagen, para que el primer toque responda al instante. Safari lo crea enseguida y no lo necesita.
  setTimeout(() => globalThis.requestIdleCallback?.(() => { if (on && !ctx) { arranca(); ctx?.suspend() } }), 600)
  document.addEventListener('visibilitychange', () => { V.pausa(document.hidden); ajusta(true) })
  addEventListener('pagehide', () => V.calla(true))
  function pon(x) { if (x === on) return; on = x; try { localStorage.setItem(LLAVE, on ? 'si' : 'no') } catch { /* sin memoria */ } tocado = true; if (!on) { saludo = null; V.calla() } ajusta(true); cambia(on) }
  return {
    get on() { return on }, get reloj() { return ctx }, pon, alterna() { pon(!on); return on },
    tema(x, seg = 4) { if (x === cual) return; cual = x; if (!ctx) return; const v = M; v.nivel(0, seg); setTimeout(() => v.fuera(), (seg + 1) * 1000); entra(seg) },
    afuera(x) { afuera = x; N?.pon(x) },
    toca(n, v) { if (puede() && ctx) M.toca(n, v) },
    // Para que una sala agregue sus propios efectos al mismo reloj: f(reloj, ambiente, directo).
    alSonar(f) { oyen.push(f); if (ctx) f(ctx, sal, directo) },
    // Un efecto que alguien pidió con un botón se oye aunque la música esté apagada.
    despierta(seg = 4) { tocado = true; if (!ctx) arranca(); if (!ctx || puede()) return ajusta(); urge = true; ctx.resume(); clearTimeout(dormir); dormir = setTimeout(() => { urge = false; if (!puede()) ctx.suspend() }, seg * 1000) },
    get suena() { return !!ctx && (puede() || urge) },
    // Cerrar una ficha calla su historia, pero no la bienvenida; «corta» calla lo que sea.
    hay: V.hay, boton: V.boton, saluda, calla() { if (V.habla !== (sola || saludo?.id)) V.calla() }, corta: () => V.calla(), get habla() { return V.habla },
    // Conecta un medidor a lo que sale: lo usan las pruebas.
    prueba(a) { sal?.connect(a) },
    // Pedida con un botón suena siempre; en un recorrido, solo si hay sonido.
    // Si alguien detiene una bienvenida, las demás salas ya no saludan en esa visita.
    alterna_voz(id) { saludo = null; if (sola === id && V.habla === id) apunta('no'); return V.alterna(id) }, cuenta: (id) => (on && tocado ? V.cuenta(id) : Promise.resolve(false)),
  }
}
