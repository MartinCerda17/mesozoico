// Rueda de giro: se mantiene apretada una flecha, o se arrastra desde el centro como palanca. La aguja marca el norte
// y, al tocarla, la vista vuelve a la normal. Cada sala pone sus iconos y su estilo (#giro).
const EJE = [[0, -1], [-1, 0], [0, 1], [1, 0]], DICE = ['Mirar más arriba', 'Girar a la derecha', 'Mirar más abajo', 'Girar a la izquierda'], V0 = 1.05, V1 = 0.62
export function giro(g, cam, iconos) {
  g.innerHTML = ['arriba', 'derecha', 'abajo', 'izquierda'].map((k, i) => `<button type="button" class="flecha ${k}" data-giro="${i}" aria-label="${DICE[i]}" title="${DICE[i]}">${iconos[i]}</button>`).join('') + '<button type="button" class="aguja" data-norte aria-label="Volver a la vista normal" title="Volver a la vista normal"><i></i></button>'
  let p = null
  const para = () => { p = null; cam.empuja(0, 0); g.classList.remove('activo') }, k = (v) => Math.max(-1, Math.min(1, v / 42))
  function norte() {
    if (cam.modo === 'pie') return cam.voltea(0, 0.03)
    cam.vuela({ x: cam.actual.x, z: cam.actual.z, d: cam.actual.d, az: 0, inc: 0 }, 1.4)
  }
  g.addEventListener('pointerdown', (e) => {
    if (e.button) return
    const b = e.target.closest('[data-giro]')
    p = { x: e.clientX, y: e.clientY, b: b ? EJE[+b.dataset.giro] : null, m: false }
    g.setPointerCapture(e.pointerId)
    if (p.b) cam.empuja(p.b[0] * V0, p.b[1] * V1)
    g.classList.add('activo')
  })
  g.addEventListener('pointermove', (e) => {
    if (!p) return
    const dx = e.clientX - p.x, dy = e.clientY - p.y
    if (!p.m && Math.hypot(dx, dy) < 7) return
    p.m = true
    cam.empuja(-k(dx) * 1.7, k(dy))
  })
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) g.addEventListener(n, (e) => {
    if (!p) return
    const era = p
    para()
    if (n === 'pointerup' && !era.b && !era.m) norte()
  })
  // Con teclado: Intro o espacio dan un paso de giro.
  g.addEventListener('keydown', (e) => {
    const b = e.target.closest('button')
    if (!b || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    if (b.dataset.giro == null) return norte()
    const [x, y] = EJE[+b.dataset.giro]
    cam.empuja(x * V0, y * V1)
    clearTimeout(g.t)
    g.t = setTimeout(() => cam.empuja(0, 0), 260)
  })
  return { norte, pinta: (az) => g.style.setProperty('--az', az.toFixed(3) + 'rad') }
}
