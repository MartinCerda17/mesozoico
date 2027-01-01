import { PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from 'three'
import { PI, abs, asin, atan2, cos, exp, hypot, limita, log, max, mezcla, min, sin, suave } from './base.js'

// Cámara de paseo. De lejos se mira como un mapa; al acercarse baja sola hasta quedar entre los árboles.
// Modo «aire»: arrastrar mueve, rueda o pellizco acerca, clic derecho o dos dedos giran e inclinan.
// Con `gira` encendido, un solo dedo o el clic normal giran. Al inclinar hasta abajo, la mirada sigue hacia el cielo.
// Modo «pie»: se camina a la altura de los ojos.
const TAU = PI * 2,
  arriba = new Vector3(0, 1, 0),
  suave1 = (dt, v) => 1 - exp(-dt * v),
  CIELO = 1.2 // cuánto se puede levantar la mirada sobre el horizonte, en radianes
export function paseo(lienzo, T, { limite = 150, cerca = 5, lejos = 150, fov = 40, ojos = 1.62, alTocar, alMover, estorbos, quieta = false } = {}) {
  const C = new PerspectiveCamera(fov, 1, 0.25, 1400),
    // m = meta, a = actual
    m = { x: 0, z: 0, d: 80, az: 0, inc: 0, alza: 0, fija: 0 },
    a = { ...m },
    pie = { x: 0, z: 0, az: 0, el: 0, vx: 0, vz: 0, meta: null, bal: 0 },
    rayo = new Raycaster(),
    pl = new Plane(arriba, 0),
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
    gira = false
  const mando = { x: 0, y: 0, vx: 0, vy: 0 }
  // Qué tan inclinada mira según la distancia: rasante de cerca, casi vertical de lejos.
  const inclina = (d) => mezcla(0.16, 1.08, suave(log(cerca), log(lejos * 0.95), log(d)))
  // Lo más bajo que llega la cámara: de cerca, casi al suelo; de lejos se queda sobre las copas para no meterse entre troncos.
  const rasa = (d) => mezcla(0.06, asin(min(0.7, 32 / d)), suave(26, 70, d))
  const eleva = (d, inc) => limita(inclina(d) + inc, rasa(d), 1.5)
  const elev = (e) => mezcla(eleva(e.d, e.inc), 1.5, cenitalA)
  // Lo que sobra al llegar abajo se vuelve mirada hacia arriba.
  const mirada = (e) => limita(rasa(e.d) - inclina(e.d) - e.inc, 0, CIELO) * (1 - cenitalA)
  let giro = null
  const inclinaMas = (x) => {
    m.inc = limita(m.inc + x, rasa(m.d) - inclina(m.d) - CIELO, 1.5 - inclina(m.d))
  }
  const suelo = (px, py, y = altoA) => {
    const r = lienzo.getBoundingClientRect()
    p2.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2)
    rayo.setFromCamera(p2, C)
    pl.constant = -y
    return rayo.ray.intersectPlane(pl, v) && v.distanceTo(C.position) < 900 ? v : null
  }
  function coloca() {
    if (pieA < 0.999) {
      const e = elev(a),
        y = altoA + mezcla(mezcla(1.6, 0, suave(12, 60, a.d)), a.alza, a.fija)
      w.set(a.x + sin(a.az) * cos(e) * a.d, y + sin(e) * a.d, a.z + cos(a.az) * cos(e) * a.d)
      w.y = max(w.y, T.altura(w.x, w.z) + 1.1)
      C.position.copy(w)
      C.up.set(0, 1, 0)
      if (e > 1.4) C.up.set(-sin(a.az), 0.25, -cos(a.az)).normalize()
      const alto = mirada(a)
      if (alto > 0.0005) {
        const l = hypot(a.x - w.x, a.z - w.z) || 1,
          g = atan2(y - w.y, l) + alto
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
    const antes = m.d
    m.d = limita(m.d * f, tope, lejos)
    // Se acerca hacia donde apunta el cursor.
    if (px != null && !seguido) {
      const q = suelo(px, py)
      if (q) {
        const k = 1 - m.d / antes
        m.x += (q.x - m.x) * k
        m.z += (q.z - m.z) * k
        acota(m)
      }
    }
    if (cenital && m.d < 26) cenital = 0
    ocio = 0
    corta()
  }
  // Al interrumpir un vuelo se conserva la altura a la que iba a llegar.
  const corta = () => {
    if (vuelo) ((m.alza = vuelo.a.alza), (m.fija = vuelo.a.fija))
    vuelo = null
  }
  const toque = (e) => ({ x: e.clientX, y: e.clientY })
  const baja = (e) => {
    if (!vivo) return
    giro = null
    lienzo.setPointerCapture?.(e.pointerId)
    ded.set(e.pointerId, toque(e))
    ocio = 0
    corta()
    if (ded.size === 1) {
      const orden = e.button === 2 || e.button === 1 || e.ctrlKey || e.shiftKey
      arrastre = { ...toque(e), t: performance.now(), n: 0, gira: gira || orden || !!seguido || m.fija > 0.5, orden, tipo: e.pointerType }
      const q = modo === 'aire' && suelo(e.clientX, e.clientY)
      presa = q ? { x: q.x, z: q.z } : null
    } else if (ded.size === 2) {
      const [p, q] = [...ded.values()]
      pinza = { d: hypot(p.x - q.x, p.y - q.y), g: atan2(q.y - p.y, q.x - p.x), cx: (p.x + q.x) / 2, cy: (p.y + q.y) / 2 }
      arrastre = null
    }
  }
  const mueve = (e) => {
    const ant = ded.get(e.pointerId)
    if (!ant) return
    const n = toque(e),
      dx = n.x - ant.x,
      dy = n.y - ant.y
    ded.set(e.pointerId, n)
    ocio = 0
    if (pinza && ded.size >= 2) {
      const [p, q] = [...ded.values()],
        d = hypot(p.x - q.x, p.y - q.y),
        g = atan2(q.y - p.y, q.x - p.x),
        cx = (p.x + q.x) / 2,
        cy = (p.y + q.y) / 2
      if (modo === 'aire') {
        let dg = g - pinza.g
        if (dg > PI) dg -= TAU
        if (dg < -PI) dg += TAU
        m.az += dg
        acerca(pinza.d / max(20, d), cx, cy)
        inclinaMas((cy - pinza.cy) * 0.004)
      }
      pinza = { d, g, cx, cy }
      return
    }
    if (!arrastre) return
    arrastre.n += abs(dx) + abs(dy)
    if (arrastre.n < 6) return
    if (modo === 'pie') {
      pie.az += dx * 0.0042
      pie.el = limita(pie.el + dy * 0.0036, -1.1, 1.35)
    } else if (arrastre.gira) {
      m.az -= dx * 0.006
      inclinaMas(dy * 0.005)
      cenital = 0
    } else if (presa) {
      const q = suelo(n.x, n.y)
      if (q) {
        soltarSeguido()
        // El punto agarrado se queda debajo del dedo.
        const ex = presa.x - q.x,
          ez = presa.z - q.z,
          t = min(1, 90 / (hypot(ex, ez) + 0.01))
        m.x = a.x + ex * t
        m.z = a.z + ez * t
        m.alza = m.fija = 0
        acota(m)
      }
    }
  }
  const sube = (e) => {
    if (!ded.delete(e.pointerId)) return
    if (ded.size < 2) pinza = null
    if (arrastre && arrastre.n < (arrastre.tipo === 'touch' ? 14 : 7) && performance.now() - arrastre.t < 600 && !arrastre.orden && e.type === 'pointerup') alTocar?.(e.clientX, e.clientY)
    if (!ded.size) arrastre = presa = null
  }
  const rueda = (e) => {
    if (!vivo) return
    e.preventDefault()
    const k = e.deltaMode === 1 ? 18 : 1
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
    teclas.add(k)
    e.preventDefault()
  }
  const limpia = () => teclas.clear()
  function soltarSeguido() {
    vuelo = null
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
    }
    // Botones de giro: arrancan y frenan con suavidad.
    mando.vx += (mando.x - mando.vx) * suave1(dt, mando.x ? 6 : 9)
    mando.vy += (mando.y - mando.vy) * suave1(dt, mando.y ? 6 : 9)
    if (mando.x || mando.y) {
      ocio = 0
      corta()
      cenital = 0
    }
    if (abs(mando.vx) + abs(mando.vy) > 0.002) {
      if (modo === 'pie') ((pie.az += mando.vx * dt), (pie.el = limita(pie.el - mando.vy * dt, -1.1, 1.35)))
      else ((m.az += mando.vx * dt), inclinaMas(mando.vy * dt))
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
      if (k('q')) m.az -= dt * 1.1
      if (k('e')) m.az += dt * 1.1
      if (k('r')) inclinaMas(-dt * 0.8)
      if (k('f')) inclinaMas(dt * 0.8)
      if (k('+')) m.d = max(tope, m.d * exp(-dt * 1.2))
      if (k('-')) m.d = min(lejos, m.d * exp(dt * 1.2))
    }
    if (vuelo) {
      vuelo.t = min(1, vuelo.t + dt / vuelo.dura)
      const u = vuelo.t,
        s = u * u * u * (u * (6 * u - 15) + 10),
        o = vuelo.de,
        f = vuelo.a
      if (f.obj) ((f.x = f.obj.x), (f.z = f.obj.z))
      a.x = m.x = mezcla(o.x, f.x, s)
      a.z = m.z = mezcla(o.z, f.z, s)
      // En vuelos largos primero sube sobre las copas: se entiende hacia dónde va.
      a.d = m.d = exp(mezcla(log(o.d), log(f.d), s)) * (1 + vuelo.arco * sin(PI * u))
      a.az = m.az = mezcla(o.az, f.az, s)
      a.inc = m.inc = mezcla(o.inc, f.inc, s)
      a.alza = m.alza = mezcla(o.alza, f.alza, s)
      a.fija = m.fija = mezcla(o.fija, f.fija, s)
      if (u >= 1) vuelo = null
    } else {
      if (seguido) {
        m.x = seguido.x
        m.z = seguido.z
      }
      // Deriva lenta cuando nadie toca nada: la escena nunca se siente congelada.
      if (!quieta && ocio > 9 && modo === 'aire' && !seguido) m.az += dt * 0.012
      const s = suave1(dt, arrastre && !arrastre.gira ? 22 : 8.5)
      a.x += (m.x - a.x) * s
      a.z += (m.z - a.z) * s
      a.d += (m.d - a.d) * suave1(dt, 7)
      a.az += (m.az - a.az) * suave1(dt, 8)
      a.inc += (m.inc - a.inc) * suave1(dt, 7)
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
      corta()
      Object.assign(m, o)
      Object.assign(a, m)
      altoA = max(0, T.altura(a.x, a.z))
      coloca()
    },
    vuela(o, dura = 2.4) {
      if (modo === 'pie') this.vista('aire')
      seguido = null
      const f = { ...m, inc: 0, alza: 0, fija: o.alza == null ? 0 : 1, ...o }
      tope = o.cerca ?? cerca
      let g = f.az - a.az
      g = ((((g + PI) % TAU) + TAU) % TAU) - PI
      f.az = a.az + g
      const l = hypot(f.x - a.x, f.z - a.z)
      cenital = o.cenital ? 1 : 0
      vuelo = { de: { ...a }, a: f, t: 0, dura: quieta ? 0.01 : dura * (1 + min(0.8, l / 220)), arco: limita((l * 0.5) / Math.sqrt(a.d * f.d) - 1, 0, 5) }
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
        const e = eleva(d, inc),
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
          m.inc = a.inc = 0
          modo = 'aire'
        }
        cenital = q === 'cenital' ? 1 : 0
        if (q === 'cenital') m.d = max(m.d, 95)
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
    // La inclinación que hace falta para levantar la vista estos radianes sobre el horizonte.
    haciaArriba: (d, alto) => rasa(d) - inclina(d) - limita(alto, 0, CIELO),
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
