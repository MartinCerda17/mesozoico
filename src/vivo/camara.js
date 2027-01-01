import { PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three'
import { PI, abs, asin, atan2, cos, exp, hypot, limita, log, max, mezcla, min, sin, suave } from './base.js'

// Cámara de paseo. Siempre mira de tres cuartos, nunca como un plano; al acercarse baja sola hasta quedar entre los árboles.
// Modo «aire»: arrastrar mueve, rueda o pellizco acerca, clic derecho o dos dedos giran e inclinan.
// Con `gira` encendido, un solo dedo o el clic normal giran. Cada gesto hace una sola cosa: lo que se mira no se sale de su lugar.
// Modo «pie»: se camina a la altura de los ojos.
const TAU = PI * 2,
  suave1 = (dt, v) => 1 - exp(-dt * v),
  CIELO = 1.2, // cuánto se puede levantar la mirada sobre el horizonte, en radianes
  TOPE = 1.05, // lo más alto que sube la cámara al inclinar: unos 60 grados
  MAPA = 1.1 // con «Ver desde arriba»: muy alta, pero sin aplastar las plantas
export function paseo(lienzo, T, { limite = 150, cerca = 5, lejos = 150, fov = 40, ojos = 1.62, alTocar, alMover, estorbos, quieta = false, picado = 0.62, orilla = 1e4, copas = 24 } = {}) {
  const C = new PerspectiveCamera(fov, 1, 0.25, 1400),
    // m = meta, a = actual. inc = inclinación que se suma a la de esa distancia; cie = cuánto se levanta la mirada al cielo;
    // fija = 1 cuando hay algo elegido al centro, a la altura «alza».
    m = { x: 0, z: 0, d: 80, az: 0, inc: 0, cie: 0, alza: 0, fija: 0 },
    a = { ...m },
    pie = { x: 0, z: 0, az: 0, el: 0, vx: 0, vz: 0, meta: null, bal: 0 },
    rayo = new Raycaster(),
    p2 = new Vector2(),
    v = new Vector3(),
    w = new Vector3(),
    ded = new Map(),
    teclas = new Set()
  let modo = 'aire',
    cenital = 0,
    cenitalA = 0,
    vuelo = null,
    presa = null,
    seguido = null,
    arrastre = null,
    pinza = null,
    pieA = 0,
    altoA = 0,
    corre = [0, 0],
    correA = [0, 0],
    ocio = 0,
    tope = cerca,
    vivo = true,
    gira = false,
    alCielo = false,
    enCielo = false, // se llegó con el telescopio: no hay nada elegido, solo cielo
    tocada = false,
    empujaba = 0
  const mando = { x: 0, y: 0, vx: 0, vy: 0 },
    // Lo que sigue corriendo el jardín al soltarlo, en metros por segundo.
    vuelta = { x: 0, z: 0, t: 0 }
  // Qué tan inclinada mira según la distancia: rasante de cerca, de tres cuartos de lejos.
  const inclina = (d) => mezcla(0.16, picado, suave(1.4, 5.1, log(d)))
  // Metros libres que guarda la cámara sobre el suelo. Junto a una planta chica baja casi hasta él.
  const libra = (d) => limita(0.12 + 0.15 * d, 0.3, 1.5)
  // Lo más bajo que llega: de cerca, casi al suelo; de lejos se queda sobre las copas para no meterse entre troncos.
  // Con algo elegido puede bajar hasta la altura de los ojos y mirarlo desde abajo; al alejarse vuelve a subir.
  const rasa = (d) => mezcla(0.06, min(inclina(d), asin(min(0.6, copas / d))), suave(26, 70, d))
  // Desde muy lejos la cámara queda fuera del terreno. Solo baja mientras abajo de la imagen siga habiendo suelo:
  // más allá de la orilla se verían los cerros por detrás y un fondo vacío.
  const fuera = (e) => {
    const sx = sin(e.az),
      sz = cos(e.az),
      hay = min((orilla - e.x * Math.sign(sx)) / max(1e-4, abs(sx)), (orilla - e.z * Math.sign(sz)) / max(1e-4, abs(sz))),
      medio = (fov * PI) / 360
    return min(inclina(e.d), asin(min(1, (e.d * sin(medio)) / max(1, hay))) - medio)
  }
  const cercano = (e) => 1 - suave(45, 90, e.d / max(1, e.alza / 9))
  // De lejos pasa por encima de los árboles que crecen donde está.
  const alto = (d) => mezcla(libra(d), copas, suave(45, 120, d))
  const ras = (e, h) => asin(limita((h - e.alza) / e.d, -0.42, 0.6))
  // El segundo límite es el mismo de `coloca`: si la mirada bajara más, al regresar habría un tramo que no responde.
  const piso = (e) => max(mezcla(max(rasa(e.d), fuera(e)), ras(e, libra(e.d)), e.fija * cercano(e)), mezcla(-0.42, ras(e, alto(e.d)), e.fija))
  const elev = (e) => mezcla(limita(inclina(e.d) + e.inc, piso(e), TOPE), MAPA, cenitalA)
  const mirada = (e) => e.cie * (1 - cenitalA)
  let giro = null
  const encaja = (e) => {
    e.inc = limita(e.inc, piso(e) - inclina(e.d), TOPE - inclina(e.d))
    return e
  }
  // Lo que cambian los gestos. Si la cámara va en camino a algo elegido, es su destino: así llega aunque alguien la toque antes.
  const hacia = () => (vuelo?.a.fija > 0.5 ? vuelo.a : m)
  // Al bajar hasta el horizonte la cámara se detiene. Para seguir hacia el cielo hay que soltar y volver a jalar,
  // y con una planta elegida nunca pasa: siempre queda al centro.
  const empieza = () => {
    const e = hacia()
    alCielo = e.cie > 0 || ((e.fija < 0.5 || enCielo) && !seguido && !cenital && abajo(e))
  }
  const abajo = (e) => e.inc < piso(e) - inclina(e.d) + 0.02
  const inclinaMas = (x) => {
    const e = hacia()
    if (alCielo && (e.cie > 0 || (x < 0 && abajo(e)))) e.cie = limita(e.cie - x, 0, CIELO)
    else if (!e.cie) ((e.inc += x), encaja(e))
  }
  // Cambia la distancia y conserva la inclinación que cada quien eligió, como parte de lo que se puede a esa distancia.
  const lejania = (d) => {
    const e = hacia(),
      antes = e.d,
      tras = (d) => (e.inc < 0 ? piso({ ...e, d }) : TOPE) - inclina(d),
      parte = e.inc ? e.inc / (tras(antes) || 1) : 0
    e.d = limita(d, tope, lejos)
    // Del cielo se regresa a la vista de siempre, no a ras del suelo.
    e.inc = limita(parte, 0, 1) * tras(e.d) * (enCielo && d > antes ? (antes / d) ** 2 : 1)
    // Al alejarse, la mirada baja del cielo y regresa al paisaje, que se vuelve a mover al arrastrar. Aunque ya no pueda irse más lejos.
    if (d > antes) {
      e.cie = e.cie > 0.02 ? e.cie * (antes / d) ** 2 : 0
      if (enCielo && !e.cie) {
        Object.assign(m, e, { alza: 0, fija: 0, inc: 0 })
        vuelo = null
        enCielo = false
      }
    }
    return 1 - e.d / antes
  }
  // Cuántos metros de suelo son estos pixeles de la pantalla. Sale de la distancia y no de dónde cae el rayo:
  // cerca del horizonte un pixel serían cien metros y la vista saldría disparada.
  const metros = (dx, dy, d) => {
    const k = (2 * d * Math.tan((C.fov * PI) / 360)) / (lienzo.clientHeight || 1),
      s = -(dy * k) / max(0.5, sin(elev(a))),
      sa = sin(a.az),
      ca = cos(a.az)
    return [ca * dx * k - sa * s, -sa * dx * k - ca * s]
  }
  const corre1 = (dx, dy) => {
    const [x, z] = metros(dx, dy, a.d)
    m.x -= x
    m.z -= z
    acota(m)
    return [x, z]
  }
  function coloca() {
    if (pieA < 0.999) {
      const e = elev(a),
        y = altoA + mezcla(mezcla(1.6, 0, suave(12, 60, a.d)), a.alza, a.fija)
      w.set(a.x + sin(a.az) * cos(e) * a.d, y + sin(e) * a.d, a.z + cos(a.az) * cos(e) * a.d)
      w.y = max(w.y, T.altura(w.x, w.z) + alto(a.d))
      C.position.copy(w)
      C.up.set(0, 1, 0)
      if (e > 1.4) C.up.set(-sin(a.az), 0.25, -cos(a.az)).normalize()
      const sube = mirada(a)
      if (sube > 0.0005) {
        const l = hypot(a.x - w.x, a.z - w.z) || 1,
          g = atan2(y - w.y, l) + sube
        C.lookAt(w.x + ((a.x - w.x) / l) * cos(g), w.y + sin(g), w.z + ((a.z - w.z) / l) * cos(g))
      } else C.lookAt(a.x, y, a.z)
    }
    if (pieA > 0.001) {
      const y = max(T.altura(pie.x, pie.z), -0.35) + ojos + Math.sin(pie.bal * 7.4) * 0.022
      const q = C.quaternion.clone()
      v.set(pie.x, y, pie.z)
      if (pieA < 0.999) C.position.lerp(v, pieA)
      else C.position.copy(v)
      w.set(pie.x - sin(pie.az) * cos(pie.el), y + sin(pie.el), pie.z - cos(pie.az) * cos(pie.el))
      C.up.set(0, 1, 0)
      const p = C.position.clone()
      C.position.copy(v)
      C.lookAt(w)
      C.position.copy(p)
      if (pieA < 0.999) C.quaternion.copy(q.slerp(C.quaternion, pieA))
    }
    C.updateMatrixWorld()
  }
  const acota = (e) => {
    const r = hypot(e.x, e.z)
    if (r > limite) ((e.x *= limite / r), (e.z *= limite / r))
  }
  function acerca(f, px, py) {
    corta()
    para()
    const antes = hacia().d,
      k = lejania(antes * f)
    // Se acerca hacia donde apunta el cursor, sin quitar del centro lo elegido.
    if (px != null && !seguido && hacia().fija < 0.5) {
      const r = lienzo.getBoundingClientRect(),
        [x, z] = metros(px - r.left - (r.width * (1 - correA[0])) / 2, py - r.top - (r.height * (1 + correA[1])) / 2, antes)
      m.x += x * k
      m.z += z * k
      acota(m)
    }
    if (cenital && m.d < 26) cenital = 0
    ocio = 0
    tocada = true
  }
  // Un vuelo se interrumpe al tocar, menos el que va hacia algo elegido.
  // Lo que no es posición queda como iba a quedar: si no, al soltar algo elegido el jardín ya no se movería al arrastrar.
  const corta = () => {
    if (!vuelo || hacia() !== m) return
    const { alza, fija, cie } = vuelo.a
    Object.assign(m, { alza, fija, cie })
    vuelo = null
  }
  const para = () => {
    vuelta.x = vuelta.z = 0
  }
  const toque = (e) => ({ x: e.clientX, y: e.clientY })
  const baja = (e) => {
    if (!vivo) return
    giro = null
    lienzo.setPointerCapture?.(e.pointerId)
    ded.set(e.pointerId, toque(e))
    ocio = 0
    tocada = true
    corta()
    para()
    empieza()
    if (ded.size === 1) {
      const orden = e.button === 2 || e.button === 1 || e.ctrlKey || e.shiftKey
      arrastre = { ...toque(e), t: performance.now(), n: 0, gira: gira || orden || !!seguido || hacia().fija > 0.5, orden, tipo: e.pointerType }
      presa = modo === 'aire'
    } else if (ded.size === 2) {
      pinza = { ...entre(), hace: '', vira: 0 }
      pinza.de = pinza
      arrastre = null
    }
  }
  // Lo que miden dos dedos: distancia, ángulo, centro y la altura de cada uno.
  const entre = () => {
    const [p, q] = [...ded.values()]
    return { d: hypot(p.x - q.x, p.y - q.y), g: atan2(q.y - p.y, q.x - p.x), cx: (p.x + q.x) / 2, cy: (p.y + q.y) / 2, y0: p.y, y1: q.y }
  }
  const lado = (g) => ((((g + PI) % TAU) + TAU) % TAU) - PI
  // Dos dedos que suben o bajan parejos inclinan; si se abren, se cierran o giran, acercan y rotan. Se decide al empezar y
  // no cambia hasta soltar: así un pellizco no inclina la vista sin querer.
  function pellizca() {
    const n = entre(),
      o = pinza,
      b = o.de
    if (!o.hace) {
      const u = n.y0 - b.y0,
        w = n.y1 - b.y1,
        abre = abs(n.d - b.d),
        parejos = min(abs(u), abs(w))
      if (u * w > 0 && parejos > 8 && abre < parejos * 0.6 && abs(n.cx - b.cx) < parejos) o.hace = 'inclina'
      else if (abre > 12 || abs(n.cx - b.cx) > 14 || abs(lado(n.g - b.g)) > 0.16) o.hace = 'acerca'
      else return
      return void Object.assign(o, n)
    }
    if (o.hace === 'inclina') ((cenital = 0), inclinaMas((n.cy - o.cy) * 0.0048))
    else {
      const dg = lado(n.g - o.g)
      o.vira += dg
      // Girar pide un poco de decisión: al pellizcar, los dedos siempre se tuercen algo.
      if (o.rota) hacia().az += dg
      else if (abs(o.vira) > 0.2) o.rota = true
      if (hacia().fija < 0.5 && !seguido) corre1(n.cx - o.cx, n.cy - o.cy)
      acerca(o.d / max(20, n.d), n.cx, n.cy)
    }
    Object.assign(o, n)
  }
  const mueve = (e) => {
    const ant = ded.get(e.pointerId)
    if (!ant) return
    const n = toque(e),
      dx = n.x - ant.x,
      dy = n.y - ant.y
    ded.set(e.pointerId, n)
    ocio = 0
    if (pinza && ded.size >= 2) return void (modo === 'aire' && pellizca())
    if (!arrastre) return
    arrastre.n += abs(dx) + abs(dy)
    if (arrastre.n < 6) return
    if (modo === 'pie') {
      pie.az += dx * 0.0042
      pie.el = limita(pie.el + dy * 0.0036, -1.1, 1.35)
    } else if (arrastre.gira) {
      hacia().az -= dx * 0.006
      inclinaMas(dy * 0.0036)
      cenital = 0
    } else if (presa) {
      soltarSeguido()
      // El jardín se mueve lo mismo que el dedo, siempre parejo. Al soltarlo todavía corre un poco.
      const [x, z] = corre1(dx, dy),
        t = performance.now(),
        k = 1000 / limita(t - vuelta.t, 8, 60)
      vuelta.x = mezcla(vuelta.x, -x * k, 0.4)
      vuelta.z = mezcla(vuelta.z, -z * k, 0.4)
      vuelta.t = t
    }
  }
  const sube = (e) => {
    if (!ded.delete(e.pointerId)) return
    if (ded.size < 2) pinza = null
    if (arrastre && arrastre.n < (arrastre.tipo === 'touch' ? 14 : 7) && performance.now() - arrastre.t < 600 && !arrastre.orden && e.type === 'pointerup') alTocar?.(e.clientX, e.clientY)
    if (!ded.size) arrastre = presa = null
    // Si el dedo ya estaba quieto al soltar, el jardín se queda donde está.
    if (quieta || performance.now() - vuelta.t > 70) para()
  }
  const rueda = (e) => {
    if (!vivo) return
    e.preventDefault()
    // Pellizcar sobre el panel táctil llega como rueda con Ctrl y en pasos muy chicos.
    const k = e.deltaMode === 1 ? 18 : e.ctrlKey ? 5 : 1
    if (modo === 'pie') return camina(-e.deltaY * k * 0.01)
    acerca(exp(limita(e.deltaY * k, -160, 160) * 0.0021), e.clientX, e.clientY)
  }
  const camina = (d) => {
    pie.vx -= sin(pie.az) * d
    pie.vz -= cos(pie.az) * d
    pie.meta = null
  }
  const TECLA = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', w: 'w', a: 'a', s: 's', d: 'd', q: 'q', e: 'e', r: 'r', f: 'f', PageUp: 'r', PageDown: 'f', '+': '+', '=': '+', '-': '-' }
  const tecla = (e) => {
    const k = TECLA[e.key.length === 1 ? e.key.toLowerCase() : e.key]
    if (!k || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.type === 'keyup') return void teclas.delete(k)
    if (!vivo || e.target.closest?.('input,textarea,select,[contenteditable],[role=dialog]:not(.guiaT)')) return
    // Con la ficha enfocada, las flechas son para leerla; las letras siguen girando la vista.
    if (/^(Arrow|Page)/.test(e.key) && e.target.closest?.('#ficha')) return
    if (!teclas.has(k) && (k === 'r' || k === 'f')) empieza()
    teclas.add(k)
    tocada = true
    e.preventDefault()
  }
  const limpia = () => teclas.clear()
  function soltarSeguido() {
    vuelo = null
    enCielo = false
    m.alza = m.fija = 0
    tope = cerca
    if (!seguido) return
    seguido = null
    alMover?.('suelta')
  }
  const oye = [
    ['pointerdown', baja],
    ['pointermove', mueve],
    ['pointerup', sube],
    ['pointercancel', sube],
    ['wheel', rueda, { passive: false }],
    ['contextmenu', (e) => e.preventDefault()],
  ]
  oye.forEach(([n, f, o]) => lienzo.addEventListener(n, f, o))
  addEventListener('keydown', tecla)
  addEventListener('keyup', tecla)
  addEventListener('blur', limpia)

  function actualiza(dt) {
    ocio += dt
    const k = (n) => teclas.has(n)
    if (teclas.size) {
      ocio = 0
      corta()
      para()
    }
    // Botones de giro: arrancan y frenan con suavidad.
    mando.vx += (mando.x - mando.vx) * suave1(dt, mando.x ? 6 : 9)
    mando.vy += (mando.y - mando.vy) * suave1(dt, mando.y ? 6 : 9)
    if (mando.x || mando.y) {
      ocio = 0
      tocada = true
      corta()
      para()
      cenital = 0
    }
    if (!empujaba !== !mando.y) ((empujaba = mando.y), mando.y && empieza())
    if (abs(mando.vx) + abs(mando.vy) > 0.002) {
      if (modo === 'pie') ((pie.az += mando.vx * dt), (pie.el = limita(pie.el - mando.vy * dt, -1.1, 1.35)))
      else ((hacia().az += mando.vx * dt), inclinaMas(mando.vy * dt))
    }
    if (modo === 'aire') {
      const vel = dt * (6 + a.d * 0.75),
        fx = (k('d') ? 1 : 0) - (k('a') ? 1 : 0),
        fz = (k('s') ? 1 : 0) - (k('w') ? 1 : 0)
      if (fx || fz) {
        soltarSeguido()
        m.x += (cos(m.az) * fx + sin(m.az) * fz) * vel
        m.z += (-sin(m.az) * fx + cos(m.az) * fz) * vel
        acota(m)
      }
      if (k('q')) hacia().az -= dt * 1.1
      if (k('e')) hacia().az += dt * 1.1
      if (k('r')) inclinaMas(-dt * 0.8)
      if (k('f')) inclinaMas(dt * 0.8)
      if (k('+')) lejania(hacia().d * exp(-dt * 1.2))
      if (k('-')) lejania(hacia().d * exp(dt * 1.2))
    }
    if (vuelo) {
      vuelo.t = min(1, vuelo.t + dt / vuelo.dura)
      const u = vuelo.t,
        s = u * u * u * (u * (6 * u - 15) + 10),
        o = vuelo.de,
        f = vuelo.a,
        g = vuelo.va
      // Acercarse o inclinar a medio vuelo cambia la llegada; aquí se sigue poco a poco, para que no brinque.
      for (const n in g) g[n] += (f[n] - g[n]) * suave1(dt, 7)
      if (f.obj) ((f.x = f.obj.x), (f.z = f.obj.z))
      a.x = m.x = mezcla(o.x, f.x, s)
      a.z = m.z = mezcla(o.z, f.z, s)
      // En vuelos largos primero sube sobre las copas: se entiende hacia dónde va.
      a.d = m.d = exp(mezcla(log(o.d), log(g.d), s)) * (1 + vuelo.arco * sin(PI * u))
      a.az = m.az = mezcla(o.az, f.az, s)
      a.inc = m.inc = mezcla(o.inc, g.inc, s)
      a.cie = m.cie = mezcla(o.cie, g.cie, s)
      a.alza = m.alza = mezcla(o.alza, f.alza, s)
      a.fija = m.fija = mezcla(o.fija, f.fija, s)
      if (u >= 1) {
        Object.assign(m, { d: f.d, inc: f.inc, cie: f.cie })
        vuelo = null
      }
    } else {
      if (seguido) {
        m.x = seguido.x
        m.z = seguido.z
      }
      if (!ded.size && abs(vuelta.x) + abs(vuelta.z) > 0.01 * a.d) {
        m.x += vuelta.x * dt
        m.z += vuelta.z * dt
        acota(m)
        const q = exp(-dt * 5.5)
        ;((vuelta.x *= q), (vuelta.z *= q))
      }
      // Deriva lenta al llegar, con el jardín completo a la vista. Después de tocarla, la vista se queda donde la dejaron.
      if (!quieta && ocio > (tocada ? 60 : 9) && a.d > 110 && modo === 'aire' && !seguido) m.az += dt * 0.012
      const s = suave1(dt, arrastre && !arrastre.gira ? 26 : 8.5)
      a.x += (m.x - a.x) * s
      a.z += (m.z - a.z) * s
      a.d += (m.d - a.d) * suave1(dt, 7)
      a.az += (m.az - a.az) * suave1(dt, 8)
      a.inc += (m.inc - a.inc) * suave1(dt, 7)
      a.cie += (m.cie - a.cie) * suave1(dt, 7)
      a.alza += (m.alza - a.alza) * suave1(dt, 3)
      a.fija += (m.fija - a.fija) * suave1(dt, 3)
    }
    cenitalA += (cenital - cenitalA) * suave1(dt, 3.2)
    if (abs(cenitalA - cenital) < 0.001) cenitalA = cenital
    altoA += (max(0, T.altura(a.x, a.z)) - altoA) * suave1(dt, 6)
    const pm = modo === 'pie' ? 1 : 0
    pieA = quieta ? pm : limita(pieA + (pm - pieA) * suave1(dt, 3.4) + (pm ? 1 : -1) * dt * 0.06)
    if (modo === 'pie') {
      if (teclas.size || mando.x || mando.y) giro = null
      if (giro) {
        // Voltea la cabeza hacia donde se pidió, por el lado más corto.
        let g = giro.az - pie.az
        g = ((((g + PI) % TAU) + TAU) % TAU) - PI
        const s = quieta ? 1 : suave1(dt, 2.2)
        pie.az += g * s
        pie.el += (giro.el - pie.el) * s
        if (abs(g) + abs(giro.el - pie.el) < 0.01) giro = null
      }
      let fx = (k('d') ? 1 : 0) - (k('a') ? 1 : 0),
        fz = (k('w') ? 1 : 0) - (k('s') ? 1 : 0)
      if (k('q')) pie.az += dt * 1.6
      if (k('e')) pie.az -= dt * 1.6
      const vel = 3.4
      let tx = 0,
        tz = 0
      if (fx || fz) {
        const l = hypot(fx, fz)
        pie.meta = null
        tx = ((-sin(pie.az) * fz + cos(pie.az) * fx) / l) * vel
        tz = ((-cos(pie.az) * fz - sin(pie.az) * fx) / l) * vel
      } else if (pie.meta) {
        const dx = pie.meta.x - pie.x,
          dz = pie.meta.z - pie.z,
          l = hypot(dx, dz)
        pie.meta.t += dt
        if (l < 0.7 || pie.meta.t > 14) pie.meta = null
        else {
          const v2 = min(vel * 1.5, l * 2.2)
          tx = (dx / l) * v2
          tz = (dz / l) * v2
          // Voltea poco a poco hacia donde camina.
          let g = atan2(-dx, -dz) - pie.az
          g = ((((g + PI) % TAU) + TAU) % TAU) - PI
          if (!arrastre) pie.az += g * suave1(dt, 1.8)
        }
      }
      pie.vx += (tx - pie.vx) * suave1(dt, 7)
      pie.vz += (tz - pie.vz) * suave1(dt, 7)
      let nx = pie.x + pie.vx * dt,
        nz = pie.z + pie.vz * dt
      // No se atraviesan troncos ni se entra al agua honda.
      for (const s of estorbos?.(nx, nz) || []) {
        const dx = nx - s.x,
          dz = nz - s.z,
          l = hypot(dx, dz),
          r = s.r + 0.38
        if (l < r) ((nx = s.x + (dx / (l || 1)) * r), (nz = s.z + (dz / (l || 1)) * r))
      }
      if (T.altura(nx, nz) < -0.55 && T.altura(nx, nz) < T.altura(pie.x, pie.z)) ((nx = pie.x), (nz = pie.z), (pie.meta = null))
      if (hypot(nx, nz) > limite) {
        const r = limite / hypot(nx, nz)
        nx *= r
        nz *= r
      }
      if (!quieta) pie.bal += hypot(nx - pie.x, nz - pie.z) * 0.42
      pie.x = nx
      pie.z = nz
      m.x = a.x = pie.x - sin(pie.az) * 4
      m.z = a.z = pie.z - cos(pie.az) * 4
    }
    // Junto a una planta chica, lo más cercano que se dibuja también se acerca.
    const nr = limita(a.d * 0.1, 0.06, 0.25)
    if (abs(nr - C.near) > 0.004) ((C.near = nr), lentea())
    coloca()
    // Cuando hay una ficha abierta, el centro de la imagen se corre hacia el lado libre.
    if (corre[0] !== correA[0] || corre[1] !== correA[1]) {
      for (const i of [0, 1]) correA[i] = abs(corre[i] - correA[i]) < 0.0008 || quieta ? corre[i] : correA[i] + (corre[i] - correA[i]) * suave1(dt, 4)
      lentea()
    }
  }
  function lentea() {
    C.updateProjectionMatrix()
    C.projectionMatrix.elements[8] = correA[0]
    C.projectionMatrix.elements[9] = correA[1]
    C.projectionMatrixInverse.copy(C.projectionMatrix).invert()
  }
  return {
    C,
    // x, y de -1 a 1: hacia dónde se recorre el centro de la imagen.
    corre(x, y) {
      corre = [-x, -y]
    },
    actualiza,
    meta: m,
    actual: a,
    pie,
    get modo() {
      return modo
    },
    // A dónde va: durante un vuelo, su final.
    get destino() {
      return vuelo?.a ?? m
    },
    get volando() {
      return !!vuelo
    },
    get seguido() {
      return seguido
    },
    // En una pantalla angosta hace falta alejarse más para ver lo mismo.
    set lejos(x) {
      lejos = x
    },
    get lejos() {
      return lejos
    },
    get cenital() {
      return !!cenital
    },
    get ocio() {
      return ocio
    },
    // Rayo que sale de la cámara hacia el punto tocado.
    rayo(px, py) {
      const r = lienzo.getBoundingClientRect()
      p2.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2)
      rayo.setFromCamera(p2, C)
      return rayo.ray
    },
    pon(o) {
      vuelo = null
      para()
      if (o.inc != null) m.cie = 0
      Object.assign(m, o)
      encaja(m)
      alCielo = m.cie > 0
      enCielo = false
      Object.assign(a, m)
      altoA = max(0, T.altura(a.x, a.z))
      coloca()
    },
    vuela(o, dura = 2.4) {
      if (modo === 'pie') this.vista('aire')
      seguido = null
      para()
      const f = encaja({ ...m, obj: undefined, inc: 0, cie: 0, alza: 0, fija: o.alza == null ? 0 : 1, ...o })
      tope = o.cerca ?? cerca
      alCielo = f.cie > 0
      enCielo = alCielo && f.fija > 0.5
      let g = f.az - a.az
      g = ((((g + PI) % TAU) + TAU) % TAU) - PI
      f.az = a.az + g
      const l = hypot(f.x - a.x, f.z - a.z)
      cenital = o.cenital ? 1 : 0
      vuelo = { de: { ...a }, a: f, va: { d: f.d, inc: f.inc, cie: f.cie }, t: 0, dura: quieta ? 0.01 : dura * (1 + min(0.8, l / 220)), arco: limita((l * 0.5) / Math.sqrt(a.d * f.d) - 1, 0, 5) }
      ocio = 0
    },
    // La toma más cercana en la que caben estos puntos { x, y, z }. caja = [izquierda, derecha, abajo, arriba], de -1 a 1,
    // es la parte de la pantalla que está libre.
    encuadra(puntos, { az = a.az, inc = 0, d0 = 20, d1 = lejos, caja = [-0.8, 0.8, -0.8, 0.8] } = {}) {
      const tv = Math.tan((C.fov * PI) / 360),
        th = tv * C.aspect,
        sa = sin(az),
        ca = cos(az)
      let x = 0,
        z = 0,
        cx = 0,
        cz = 0
      for (const p of puntos) ((cx += p.x / puntos.length), (cz += p.z / puntos.length))
      // Qué tanto llenan la caja vistos desde esa distancia; de paso centra la mira.
      const llena = (d) => {
        const e = limita(inclina(d) + inc, max(rasa(d), fuera({ x: cx, z: cz, d, az })), TOPE),
          se = sin(e),
          ce = cos(e)
        let r = 9
        x = cx
        z = cz
        for (let k = 0; k < 6; k++) {
          const y = max(0, T.altura(x, z)) + mezcla(1.6, 0, suave(12, 60, d))
          let x0 = 9,
            x1 = -9,
            y0 = 9,
            y1 = -9
          for (const p of puntos) {
            const dx = p.x - x,
              dy = p.y - y,
              dz = p.z - z,
              atras = dx * sa + dz * ca,
              hondo = d - atras * ce - dy * se
            // Un punto que queda junto a la cámara o detrás de ella: hay que alejarse.
            if (hondo < d * 0.2) return 9
            const px = (dx * ca - dz * sa) / (hondo * th),
              py = (dy * ce - atras * se) / (hondo * tv)
            x0 = min(x0, px)
            x1 = max(x1, px)
            y0 = min(y0, py)
            y1 = max(y1, py)
          }
          r = max((x1 - x0) / (caja[1] - caja[0]), (y1 - y0) / (caja[3] - caja[2]))
          const mx = ((x0 + x1 - caja[0] - caja[1]) / 2) * d * th,
            my = (((y0 + y1 - caja[2] - caja[3]) / 2) * d * tv) / se
          x += ca * mx - sa * my
          z += -sa * mx - ca * my
        }
        return r
      }
      let b = d0,
        l = d1
      if (llena(b) > 1) {
        for (let k = 0; k < 14; k++) {
          const d = (b + l) / 2
          if (llena(d) > 1) b = d
          else l = d
        }
        b = l
      }
      return { cabe: llena(b) <= 1.02, x, z, d: b, az, inc }
    },
    sigue(o) {
      seguido = o
    },
    suelta: soltarSeguido,
    // Vuelve a la vista normal, con el norte arriba, sin soltar lo elegido.
    endereza() {
      const { x, z, d, alza, fija } = hacia(),
        s = seguido,
        t = tope
      this.vuela({ x, z, d, az: 0, inc: 0, ...(fija > 0.5 && !enCielo ? { alza, cerca: t } : {}), ...(s ? { obj: s } : {}) }, 1.4)
      seguido = s
    },
    acerca: (f) => acerca(f),
    vista(q) {
      ocio = 0
      if (q === 'pie') {
        if (modo === 'pie') return
        soltarSeguido()
        vuelo = null
        cenital = 0
        // Busca un punto firme cerca de lo que se estaba mirando.
        let x = a.x,
          z = a.z
        for (let i = 0; i < 60 && (T.altura(x, z) < 0.15 || (estorbos?.(x, z) || []).some((s) => hypot(x - s.x, z - s.z) < s.r + 1)); i++) {
          x = a.x + cos(i * 2.4) * i * 0.9
          z = a.z + sin(i * 2.4) * i * 0.9
        }
        Object.assign(pie, { x, z, az: a.az, el: 0.03, vx: 0, vz: 0, meta: null })
        modo = 'pie'
      } else {
        if (modo === 'pie') {
          m.d = a.d = 16
          m.az = a.az = pie.az
          m.inc = a.inc = m.cie = a.cie = 0
          modo = 'aire'
        }
        cenital = q === 'cenital' ? 1 : 0
        if (q === 'cenital') {
          // Si iba en camino a otra parte, sube sobre el lugar al que iba.
          if (vuelo) Object.assign(m, vuelo.a)
          if (enCielo) m.fija = m.alza = 0
          vuelo = null
          enCielo = false
          m.d = max(m.d, 95)
          m.cie = 0
        }
      }
      alMover?.('vista')
    },
    // En modo a pie, tocar el suelo hace caminar hasta ahí.
    caminaA(px, py) {
      const r = this.rayo(px, py)
      let t = 0
      for (; t < 60; t += 0.4) {
        v.copy(r.origin).addScaledVector(r.direction, t)
        if (v.y < T.altura(v.x, v.z)) break
      }
      if (t < 60) pie.meta = { x: v.x, z: v.z, t: 0 }
      return t < 60 ? pie.meta : null
    },
    get quieta() {
      return quieta
    },
    set quieta(x) {
      quieta = x
    },
    // Botón de giro sostenido: x a los lados, y hacia arriba o abajo, en radianes por segundo.
    empuja(x, y) {
      mando.x = x
      mando.y = y
    },
    // Con esto encendido, arrastrar gira en lugar de mover.
    get gira() {
      return gira
    },
    set gira(x) {
      gira = !!x
    },
    // A pie: levanta la vista y voltea hacia un rumbo.
    voltea(az, el) {
      if (modo === 'pie') giro = { az, el }
    },
    // Hacia dónde mira, en radianes: 0 es el norte del mapa.
    get rumbo() {
      return modo === 'pie' ? pie.az : a.az
    },
    get mirada() {
      return modo === 'pie' ? pie.el : mirada(a)
    },
    // La inclinación con la que se mira a este ángulo sobre el horizonte, en radianes, desde esa distancia.
    aNivel: (d, e) => e - inclina(d),
    // Para `vuela` y `pon`: la cámara hasta abajo y la vista levantada estos radianes sobre el horizonte.
    haciaArriba: (alto) => ({ inc: -9, cie: limita(alto, 0, CIELO) }),
    set activa(x) {
      vivo = x
      mando.x = mando.y = 0
      if (!x) {
        ded.clear()
        teclas.clear()
        arrastre = pinza = presa = null
      }
    },
    mide(ancho, alto) {
      C.aspect = ancho / alto
      // En pantallas angostas se abre el ángulo para no perder contexto.
      C.fov = C.aspect < 1 ? min(62, fov * mezcla(1.38, 1, C.aspect)) : fov
      lentea()
    },
    libera() {
      oye.forEach(([n, f]) => lienzo.removeEventListener(n, f))
      removeEventListener('keydown', tecla)
      removeEventListener('keyup', tecla)
      removeEventListener('blur', limpia)
    },
  }
}
