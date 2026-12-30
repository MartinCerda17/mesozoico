const { max, min, sqrt } = Math

// Hasta qué calidad llega la tarjeta gráfica, por el nombre que da el navegador. El dato no sale del equipo.
export function techo(gl) {
  let g = ''
  try {
    g = gl.getParameter(gl.RENDERER) || ''
    const x = /^(webkit|mozilla|$)/i.test(g) && gl.getExtension('WEBGL_debug_renderer_info')
    if (x) g = gl.getParameter(x.UNMASKED_RENDERER_WEBGL) || g
  } catch {}
  return techoDe(g)
}
export function techoDe(g) {
  // Sin tarjeta gráfica, o con una integrada de hace años.
  if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(g) || (/intel/i.test(g) && !/iris|\bxe\b|\barc\b|intel(\(r\))? graphics/i.test(g))) return 0
  // Integradas recientes y tabletas.
  if (/intel(?!.*\barc\b)|radeon(\(tm\))? (graphics|vega|\d{3}m\b)|mali|adreno|powervr|xclipse/i.test(g)) return 1
  return 2
}
// 0 celular o equipo sencillo, 1 tableta o equipo modesto, 2 computadora. Con ?nivel=0, 1 o 2 se fija a mano.
export function nivelDeEquipo(gl) {
  const fijo = new URLSearchParams(location.search).get('nivel')
  if (/^[012]$/.test(fijo || '')) return +fijo
  const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 8, dedo = matchMedia('(pointer:coarse)').matches
  // Una pantalla chica solo es de celular si se usa con el dedo: hay computadoras con la pantalla ampliada.
  if ((dedo && min(screen.width, screen.height) < 700) || n <= 2 || m <= 2) return 0
  return min(techo(gl), dedo || n <= 4 || m <= 4 ? 1 : 2)
}

// Cuida la fluidez. Si el equipo no alcanza, baja la resolución (pr) y, si aún no basta, pide aligerar la escena.
// Cada paso se comprueba: si no ayudó, se deshace y no insiste.
export function ritmo(inicio, alCambiar, { minimo = 0.6, lento = 0.0245 } = {}) {
  let t = 0, n = 0, malas = 0, tope = lento, prueba = null, salta = true, late = globalThis.requestAnimationFrame ? [] : null, u = 0
  const r = { pr: inicio, ligero: false, cuadro }
  // Mientras la sala se construye, mide cada cuánto refresca la pantalla. Si nunca baja de treinta y tantos milisegundos,
  // es un celular que ahorra batería: eso no es lentitud y no debe costarle nitidez.
  const pulso = (ms) => { if (!late) return; if (u) late.push((ms - u) / 1000); u = ms; late.length < 90 && requestAnimationFrame(pulso) }
  if (late) requestAnimationFrame(pulso)
  const cambia = () => { salta = true; malas = 0; alCambiar(r) }
  // Con el bosque ya ligero, un equipo sin tarjeta gráfica todavía puede perder algo de nitidez a cambio de moverse.
  const piso = () => (r.ligero ? minimo * 0.7 : minimo)
  const baja = (m) => { r.pr = max(piso(), r.pr * (m < 0.036 ? 0.86 : max(0.6, sqrt(0.019 / m)))); cambia() }
  function cuadro(dt) {
    if (late) { const q = late.sort((a, b) => a - b)[1]; if (late.length > 5 && q > 0.029 && q < 0.037) tope = 0.045; late = null }
    if (!(dt > 0)) return
    t += min(dt, 0.3)
    // Se juzga por tandas: 45 cuadros o cerca de un segundo.
    if (++n < 5 || (n < 45 && t < 0.9)) return
    const m = t / n
    t = n = 0
    // Después de cada cambio, la primera tanda no cuenta.
    if (salta) { salta = false; return }
    if (m <= tope) { malas = 0; prueba = null; return }
    if (!prueba && ++malas < 2 && m < 0.09) return
    // La pantalla redondea el tiempo hacia arriba: una mejora puede no notarse hasta el tercer paso.
    if (prueba && m > prueba.m * 0.93) {
      if (prueba.pr && ++prueba.pasos < 3 && r.pr > piso() + 0.01) return baja(m)
      if (prueba.pr) {
        r.pr = prueba.pr
        if (!r.ligero) { r.ligero = true; prueba = { m }; return cambia() }
      // Muy lento de por sí: se queda ligero aunque la mejora no se distinga.
      } else if (m > 0.045) { prueba = null; return }
      else r.ligero = false
      prueba = null
      tope = m * 1.3
      return cambia()
    }
    if (r.pr > piso() + 0.01) { prueba = { m, pr: r.pr, pasos: 0 }; baja(m) }
    else if (!r.ligero) { prueba = { m }; r.ligero = true; cambia() }
    else { prueba = null; tope = m * 1.3 }
  }
  return r
}
