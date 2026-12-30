import * as T from 'three'
import { especie, repite } from './planta.js'
import { aire } from './materia.js'
import { dia } from './dia.js'
import { lente } from './lente.js'

// Fotografía una especie sola y recortada, con fondo transparente, para catálogos y miniaturas.
// Se dibuja dos veces, sobre negro y sobre blanco: la diferencia entre ambas es la transparencia exacta.
export function retratista({ hora = 9.6, azimut = -46, sombra = 0.42 } = {}) {
  const A = 1080, H = 900,
    R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  R.setPixelRatio(1)
  R.setSize(A, H)
  R.shadowMap.enabled = true
  const S = new T.Scene(), D = dia(S, R, { neblina: [400, 900] }), L = lente(R), C = new T.PerspectiveCamera(24, A / H, 0.05, 900), m = new T.Matrix4(), tono = { value: 0 }
  D.pon({ hora, azimut })
  aire.tiempo.value = 3
  S.traverse((o) => { if (o.isMesh) o.visible = false })
  S.fog = null
  const fondo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { tono }, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'uniform float tono;void main(){gl_FragColor=vec4(vec3(tono),1.);}' }))
  fondo.frustumCulled = false
  fondo.renderOrder = -9
  S.add(fondo)
  const suelo = new T.Mesh(new T.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: sombra }))
  suelo.receiveShadow = true
  S.add(suelo)
  const lee = (() => { const c = new OffscreenCanvas(A, H).getContext('2d', { willReadFrequently: true }); return () => (c.drawImage(R.domElement, 0, 0), c.getImageData(0, 0, A, H)) })()
  // sp: especie · vida: [giro, tono, edad, fase, variante] · devuelve un canvas recortado al tamaño pedido.
  function retrata(sp, { objeto, ancho = 320, alto = 240, giro = 0.7, vida = [0, 0.4, 1, 0, 1], temporada, alzado = 0.16, margen = 0.04, prepara, piso = true, expo = 1.3 } = {}) {
    if (temporada) aire.temporada?.value.set(...temporada)
    // objeto: una malla ya hecha, por ejemplo una hoja con el material de estudio.
    const E = objeto ? { libera() { objeto.geometry.dispose() } } : especie(R, sp, { niveles: [0], variantes: 1 }), M = objeto ? [objeto] : repite(E, 1)
    m.makeRotationY(giro)
    let radio = 0
    for (const o of M) {
      if (objeto) o.rotation.y = giro
      else { o.setMatrixAt(0, m); o.userData.ind.setXYZW(0, vida[1], vida[2], vida[3], vida[4]); o.count = 1 }
      S.add(o)
      o.geometry.computeBoundingSphere()
      const b = o.geometry.boundingSphere
      radio = Math.max(radio, b.center.length() + b.radius)
    }
    prepara?.(E, M)
    const flota = sp.flores?.flota, d = (flota ? flota * 1.25 : Math.max(sp.alto * 0.75, Math.min(radio, sp.alto * 2.2) * 0.9)) / Math.tan((12 * Math.PI) / 180), y = flota ? 0 : sp.alto * 0.46
    C.position.set(0, y + d * (flota ? 0.52 : alzado), d * (flota ? 0.85 : 0.98))
    C.lookAt(0, y, 0)
    C.updateMatrixWorld()
    aire.ojo.value.copy(C.position)
    suelo.visible = piso
    suelo.scale.setScalar(Math.max(sp.alto, radio, flota || 0) * 2)
    D.sigue(new T.Vector3(0, 0, 0), Math.max(sp.alto, radio, flota || 0) * 1.35)
    L.u.expo.value = expo
    L.u.foco.value = d
    const toma = (v) => { tono.value = v; D.sol.shadow.needsUpdate = true; L.pinta(S, C, { abre: 0, oclusion: 0 }); return lee().data }
    const N = toma(0).slice(), B = toma(1)
    for (const o of M) S.remove(o)
    E.libera()
    const n0 = N[1], b0 = B[1], im = new ImageData(A, H), q = im.data
    let x0 = A, x1 = 0, y0 = H, y1 = 0
    for (let i = 0, k = 0; k < A * H; k++, i += 4) {
      const a = Math.min(1, Math.max(0, 1 - (B[i + 1] - N[i + 1]) / (b0 - n0)))
      if (a < 0.012) continue
      for (let c = 0; c < 3; c++) q[i + c] = Math.max(0, Math.min(255, (N[i + c] - (1 - a) * n0) / a))
      q[i + 3] = a * 255
      // El recorte se decide con la planta, no con su sombra.
      if (a > 0.62) { const x = k % A, y = (k / A) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    }
    const src = new OffscreenCanvas(A, H)
    src.getContext('2d').putImageData(im, 0, 0)
    const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min((ancho * (1 - margen * 2)) / w, (alto * (1 - margen * 2)) / h),
      out = document.createElement('canvas')
    out.width = ancho
    out.height = alto
    const c = out.getContext('2d')
    c.imageSmoothingQuality = 'high'
    c.drawImage(src, ancho / 2 - ((x0 + x1) / 2) * k, alto * (1 - margen) - y1 * k, A * k, H * k)
    return out
  }
  return { R, S, C, D, L, retrata }
}
