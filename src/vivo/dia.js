import { Color, DirectionalLight, Fog, OrthographicCamera, Vector3, WebGLRenderTarget } from 'three'
import { cielo, clima, comun, horizonte } from './luz.js'
import { aire, alCompilar } from './materia.js'
import { cos, limita, max, mezcla, min, round, sin, suave, RAD } from './base.js'

// El día: sol, cielo, luz ambiente, neblina y sombras que siguen a la cámara.
alCompilar(comun)
const c1 = new Color(),
  c2 = new Color(),
  X = new Vector3(),
  Y = new Vector3(),
  Z = new Vector3(),
  P = new Vector3()
const LUNA = [-0.45, 0.62, 0.5]
export function dia(S, R, { era = 1, sombra = 2048, neblina = [90, 420], reflejos = true } = {}) {
  const bov = cielo(),
    sol = new DirectionalLight('#fff', 6)
  bov.u.era.value = era
  S.add(bov.malla, sol, sol.target)
  // La página puede quitar la neblina de la escena; el cielo la sigue necesitando para su horizonte.
  const niebla = (S.fog = new Fog('#fff', ...neblina))
  sol.castShadow = true
  sol.shadow.mapSize.set(sombra, sombra)
  sol.shadow.radius = 1.6
  sol.shadow.autoUpdate = false
  // Segundo sol sin luz: su mapa de sombra cubre todo el terreno y se dibuja una sola vez.
  let lejos = null
  aire.tiempo = clima.tiempo
  const e = { hora: 10.5, agua: 0, calor: 0.6, azimut: -38, era, relleno: 1 },
    dir = new Vector3(0.4, 0.7, 0.3),
    astro = new Vector3(0.4, 0.7, 0.3) // el sol o la luna donde se ven; `dir` es de donde alumbran
  let lado = 0,
    envHecho = -9,
    lista = false
  // Hora del día en horas; el sol sale a las 6 y se pone a las 18.
  function luces() {
    const h = e.hora,
      alto = Math.sin(((h - 6) / 12) * Math.PI),
      n = 1 - suave(-0.16, 0.14, alto),
      bajo = max(1 - suave(0.05, 0.55, alto), e.dorado || 0),
      az = e.azimut * RAD + ((h - 12) / 12) * 0.9,
      el = max(0.16, alto) * 1.05
    clima.noche.value = n
    X.set(sin(az) * cos(el), sin(el), cos(az) * cos(el)).normalize()
    bov.u.sol.value.set(sin(az) * cos(el), alto < 0 ? -0.15 : sin(el), cos(az) * cos(el)).normalize()
    // La luna puede verse más baja de lo que alumbra: así cabe en la mirada sin que las sombras tapen todo el valle.
    bov.u.luna.value.set(...(e.luna || LUNA)).normalize()
    dir.copy(n > 0.5 ? Y.set(...LUNA).normalize() : X)
    astro.copy(n > 0.5 ? bov.u.luna.value : X)
    bov.u.lluvia.value = e.agua
    bov.u.era.value = e.era
    sol.color.set('#fff1dc').lerp(c1.set('#ffb067'), bajo * 0.75).lerp(c2.set('#8fb0ea'), n)
    sol.intensity = mezcla(7.2, 3.7, n) * (1 - 0.8 * e.agua) * (1 - 0.35 * bajo * (1 - n))
    // Ambiente en dos colores: cielo arriba, rebote del suelo abajo.
    // El relleno aclara la sombra del día, como el revelado de una foto: así se lee lo que hay bajo los árboles.
    const k = mezcla(e.relleno, 0.4, n) * (1 - 0.25 * e.agua)
    aire.cieloA.value.set('#9fc4f2').lerp(c1.set('#cfd6da'), e.agua * 0.8).lerp(c2.set('#f3b98d'), bajo * 0.35 * (1 - n)).lerp(c2.set('#4f6fae'), n).multiplyScalar(2.5 * k)
    aire.sueloA.value.set('#8f8656').lerp(c1.set('#3a4a5e'), n).multiplyScalar(1.05 * k)
    horizonte(e.era, n, e.agua, niebla.color)
    if (reflejos && Math.abs(envHecho - h - e.agua * 3) > 0.35) {
      envHecho = h + e.agua * 3
      S.environment = bov.entorno(R)
      S.environmentIntensity = 0.75
    }
    lista = true
  }
  // La caja de sombra abarca lo que se ve. Se mueve por texeles completos para que no tiemble.
  // alterna: si casi no se ha movido, la sombra se vuelve a dibujar un cuadro sí y otro no. Nadie lo nota y cuesta la mitad.
  const fue = new Vector3()
  let va = 0
  function sigue(centro, radio, alterna = false) {
    const paso = 1.22,
      q = Math.pow(paso, Math.ceil(Math.log(max(6, radio)) / Math.log(paso)))
    if (alterna && q === lado && (va ^= 1) && centro.distanceToSquared(fue) < q * q * 0.0004) return
    fue.copy(centro)
    if (q !== lado) {
      lado = q
      const c = sol.shadow.camera
      Object.assign(c, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 420 })
      c.updateProjectionMatrix()
      sol.shadow.bias = -0.0004
      sol.shadow.normalBias = (q / sombra) * 3.2
    }
    const t = (2 * q) / sombra
    Z.copy(dir)
    X.set(0, 1, 0).cross(Z).normalize()
    Y.crossVectors(Z, X)
    const a = round(centro.dot(X) / t) * t,
      b = round(centro.dot(Y) / t) * t,
      c = centro.dot(Z)
    P.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(Z, c)
    sol.target.position.copy(P)
    sol.position.copy(P).addScaledVector(Z, 200)
    sol.updateMatrixWorld()
    sol.target.updateMatrixWorld()
    sol.shadow.needsUpdate = true
  }
  const tonta = new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    chico = new WebGLRenderTarget(1, 1)
  tonta.layers.set(5)
  // antes() debe dejar en escena todo lo que da sombra; mitad = medio lado del terreno.
  function sombraLejana(mitad, antes, lado2 = 2048) {
    if (!lejos) {
      lejos = new DirectionalLight('#000', 0)
      lejos.castShadow = true
      lejos.shadow.mapSize.set(lado2, lado2)
      lejos.shadow.autoUpdate = false
      lejos.shadow.radius = 1.4
      lejos.shadow.camera.layers.enableAll()
      sol.layers.enable(5)
      lejos.layers.enable(5)
      S.add(lejos, lejos.target)
    }
    const r = mitad * 1.12
    Object.assign(lejos.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 1400 })
    lejos.shadow.camera.updateProjectionMatrix()
    lejos.shadow.bias = -0.001
    lejos.shadow.normalBias = (r / lado2) * 2.5
    lejos.target.position.set(0, 0, 0)
    lejos.position.copy(dir).multiplyScalar(700)
    lejos.updateMatrixWorld()
    lejos.target.updateMatrixWorld()
    antes()
    lejos.shadow.needsUpdate = true
    const a = sol.shadow.needsUpdate
    sol.shadow.needsUpdate = false
    const env = S.environment
    R.setRenderTarget(chico)
    R.render(S, tonta)
    R.setRenderTarget(null)
    S.environment = env
    sol.shadow.needsUpdate = a
  }
  return {
    sol,
    bov,
    sombraLejana,
    dir,
    astro,
    e,
    pon(o) {
      Object.assign(e, o)
      luces()
    },
    sigue,
    // Qué tan marcada está la sombra general del terreno: sirve para que aparezca poco a poco.
    set lejana(x) {
      if (lejos) lejos.shadow.intensity = x
    },
    get lista() {
      return lista
    },
    get radio() {
      return lado
    },
  }
}
