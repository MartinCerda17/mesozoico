// Música de ambiente del museo. Se compone sola mientras suena: acordes largos, pocas notas y mucho silencio.
// No descarga nada: cada instrumento se construye con ondas sencillas y una sala de eco.
const { random, min, max, PI, exp, sin, round, floor } = Math
const entre = (a, b) => a + (b - a) * random(), uno = (l) => l[floor(random() * l.length)], hz = (m) => 440 * 2 ** ((m - 69) / 12)
const LIDIO = [0, 2, 4, 6, 7, 9, 11], MAYOR = [0, 2, 4, 5, 7, 9, 11], DORICO = [0, 2, 3, 5, 7, 9, 10], EOLIO = [0, 2, 3, 5, 7, 8, 10]

// Los acordes son semitonos sobre la raíz, con las voces ya repartidas. Los motivos, [grado de la escala, pulsos].
// «evita» es el grado que chocaría con algún acorde del tema.
export const TEMAS = {
  // La entrada: una pregunta que sube y se queda abierta.
  museo: { raiz: 62, escala: LIDIO, pulso: 60, acorde: 3, vol: 0.78,
    acordes: [[-12, -5, 4, 11, 14], [-12, -3, 2, 6], [-15, -8, -5, 0, 11], [-17, -10, -1, 4, 9], [-12, -5, 2, 6, 9]], bajo: [-24, -24, -27, -29, -24],
    motivos: [[[4, 1], [5, .5], [6, .5], [8, 2], [10, 1.5], [9, 2.5]], [[9, .5], [8, .5], [6, 1], [8, 3]], [[2, .5], [4, .5], [5, .5], [6, .5], [9, 3]], [[11, 1], [10, .5], [8, .5], [9, 3]]],
    voz: 'celesta', otra: 'arpa', aire: .5, colchon: 1, arpegio: .8, calla: .3 },
  // El jardín: luz de mañana.
  jardin: { raiz: 67, escala: MAYOR, evita: 3, pulso: 66, acorde: 3, vol: 0.92,
    acordes: [[-12, -5, -1, 2, 4], [-19, -12, -3, 4, 7], [-15, -8, 0, 4, 7], [-17, -10, -3, -1, 4], [-12, -5, 2, 4]], bajo: [-24, -31, -27, -29, -24],
    motivos: [[[0, .5], [2, .5], [4, 1], [5, .5], [4, 1.5]], [[4, .5], [5, .5], [7, 1], [6, .5], [4, 2]], [[2, 1], [1, .5], [2, .5], [4, 3]], [[7, .5], [8, .5], [9, 1.5], [7, 2]]],
    voz: 'kalimba', otra: 'flauta', aire: .15, colchon: .8, arpegio: .75, calla: .34 },
  noche: { raiz: 64, escala: EOLIO, pulso: 52, acorde: 3, vol: .8,
    acordes: [[-12, -5, 0, 3, 7], [-16, -9, 0, 7], [-9, -2, 3, 7], [-12, -5, 2, 7]], bajo: [-24, -28, -21, -24],
    motivos: [[[4, 1.5], [2, .5], [0, 3]], [[0, 1], [2, 1], [4, 1], [6, 3]], [[7, 1], [6, 1], [4, 3]]],
    voz: 'cristal', otra: 'arpa', aire: .4, colchon: 1, arpegio: .45, calla: .45 },
  // De cerca, en el estudio: casi nada.
  estudio: { raiz: 60, escala: LIDIO, evita: 3, pulso: 54, acorde: 3, vol: .85,
    acordes: [[-12, -5, 4, 11], [-7, 0, 4, 9], [-3, 4, 7, 12], [-8, -1, 4, 7]], bajo: [-24, -31, -27, -32],
    motivos: [[[4, 1], [6, 1], [8, 3]], [[9, 1.5], [8, 3]], [[2, 1], [4, 1], [6, 3]]],
    voz: 'celesta', otra: 'celesta', aire: .25, colchon: .75, arpegio: .3, calla: .5 },
  // El valle: madera, viento y algo enorme a lo lejos.
  valle: { raiz: 62, escala: DORICO, pulso: 56, acorde: 4, vol: .8,
    acordes: [[-12, -5, 0, 3, 14], [-12, -7, -3, 5, 9], [-14, -7, -2, 2, 7], [-17, -10, -2, 2, 9], [-12, -5, 2, 9]], bajo: [-24, -24, -26, -29, -24],
    motivos: [[[0, 1], [2, .5], [3, .5], [4, 3]], [[4, 1], [3, .5], [2, .5], [0, 1], [1, 3]], [[4, .5], [6, .5], [7, 2], [5, 3]], [[7, 1.5], [6, .5], [4, 3.5]]],
    voz: 'flauta', otra: 'marimba', aire: .7, colchon: 1.1, arpegio: .4, calla: .36 },
  // El mapamundi: aire y distancia.
  mundo: { raiz: 60, escala: LIDIO, evita: 3, pulso: 62, acorde: 3, vol: .8,
    acordes: [[-12, -5, 2, 4, 11], [-15, -8, 0, 7, 11], [-7, 0, 4, 9, 14], [-10, -3, 2, 6, 9], [-12, -5, 2, 7, 14]], bajo: [-24, -27, -31, -22, -24],
    motivos: [[[4, 1], [8, 1], [6, .5], [5, .5], [4, 3]], [[1, .5], [4, .5], [5, 1], [8, 3]], [[8, 1], [9, .5], [8, .5], [5, 3]], [[2, 1], [4, 1], [9, 3]]],
    voz: 'cristal', otra: 'arpa', aire: .6, colchon: 1, arpegio: .6, calla: .34 },
  // El espacio: notas largas, muy separadas, y mucho silencio.
  espacio: { raiz: 57, escala: LIDIO, pulso: 46, acorde: 4, vol: .86,
    acordes: [[-12, -5, 2, 7, 14], [-15, -3, 4, 6, 11], [-10, -5, 2, 9, 14], [-17, -5, 0, 7, 11], [-12, 0, 6, 9, 16]], bajo: [-24, -27, -22, -29, -24],
    motivos: [[[4, 2], [8, 2], [9, 4]], [[1, 1.5], [5, 1.5], [8, 4]], [[11, 2], [8, 1], [10, 4]], [[2, 2], [6, 1], [7, 1], [11, 4]]],
    voz: 'cristal', otra: 'celesta', aire: .75, colchon: 1.25, arpegio: .35, calla: .46 },
}

// Una sala de piedra grande, sin estridencias: el eco se va apagando primero en lo agudo.
function eco(ctx, seg = 2.8) {
  const n = floor(ctx.sampleRate * seg), b = ctx.createBuffer(2, n, ctx.sampleRate), ini = floor(ctx.sampleRate * 0.016)
  for (let c = 0; c < 2; c++) {
    const a = b.getChannelData(c); let y = 0, z = 0, e = 0
    for (let i = ini; i < n; i++) { const t = (i - ini) / n, k = 0.5 * exp(-t * 3.4) + 0.035; y += (random() * 2 - 1 - y) * k; z += (y - z) * 0.004; a[i] = (y - z) * exp(-t * 6.2) * min(1, (i - ini) / (ctx.sampleRate * 0.03)) }
    for (let i = 0; i < n; i++) e += a[i] * a[i]
    const g = 0.9 / Math.sqrt(e); for (let i = 0; i < n; i++) a[i] *= g
  }
  return b
}
// Una cuerda pulsada (Karplus y Strong): ruido que da vueltas en un lazo y se suaviza en cada vuelta.
function cuerda(ctx, m) {
  const sr = 32000, f = hz(m), n = floor(sr * 2.8), b = ctx.createBuffer(1, n, sr), a = b.getChannelData(0), L = floor(sr / f), l = new Float32Array(L), afina = sr / L / f
  let y = 0; for (let i = 0; i < L; i++) { y += (random() * 2 - 1 - y) * 0.42; l[i] = y * sin(PI * i / L) ** 0.4 }
  const am = 0.9985 - 0.0025 * max(0, (m - 60) / 30)
  for (let i = 0, j = 0; i < n; i++) { const s = l[j], k = j + 1 === L ? 0 : j + 1; a[i] = s * min(1, (n - i) / 4000); l[j] = am * (0.52 * s + 0.48 * l[k]); j = k }
  let p = 0; for (const s of a) p = max(p, Math.abs(s)); for (let i = 0; i < n; i++) a[i] *= 0.8 / p
  return { b, m: m + 12 * Math.log2(afina) }
}

// Lo que cuesta fabricar se hace una vez por reloj de audio.
const hecho = new WeakMap()
export function taller(ctx) {
  if (!hecho.has(ctx)) { const r = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), a = r.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = random() * 2 - 1
    // Una sola sala de eco para todos: es lo que más trabajo le da al procesador.
    const sala = ctx.createConvolver(); sala.buffer = eco(ctx); hecho.set(ctx, { ruido: r, sala, blanda: ctx.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.24, 0.17, 0.07, 0.05, 0.03, 0.02, 0.012])), cuerdas: null }) }
  return hecho.get(ctx)
}

export function musica(ctx, salida, tema = 'museo') {
  const { ruido, sala, blanda } = taller(ctx), bus = ctx.createGain(), seco = ctx.createGain(), hum = ctx.createGain(), manda = ctx.createGain()
  hum.gain.value = 0.62; seco.gain.value = 0.7; bus.connect(salida); manda.connect(sala); seco.connect(bus); hum.connect(manda)
  // Cada voz sale con su lugar en la sala: un poco de frente y un poco del eco.
  function sitio(pan, moja) { const p = ctx.createStereoPanner(), e = ctx.createGain(); p.pan.value = pan; e.gain.value = moja; p.connect(seco); p.connect(e); e.connect(hum); return p }
  const lado = (m) => max(-0.6, min(0.6, (m - 70) / 34)) + entre(-0.12, 0.12)
  // Láminas y campanas: parciales con su propia caída.
  const LAMINA = {
    kalimba: [[1, 1, .62], [2.01, .10, .3], [5.42, .16, .045], [8.9, .05, .02]],
    celesta: [[1, 1, .85], [2.756, .11, .22], [5.404, .05, .06], [4.02, .06, .4]],
    marimba: [[1, 1, .30], [3.99, .17, .07], [9.2, .05, .02]],
    cristal: [[1, 1, 1.5], [2.0015, .16, 1.0], [4.01, .10, .5], [6.9, .02, .12]],
  }
  function lamina(tipo, m, t, v, moja = 0.8) {
    const f = hz(m), d = sitio(lado(m), moja), grave = 2 ** ((72 - m) / 30)
    for (const [k, g, cae] of LAMINA[tipo]) {
      if (f * k > 9000) continue
      const o = ctx.createOscillator(), a = ctx.createGain(), c = cae * grave
      o.frequency.value = f * k; o.detune.value = entre(-3, 3)
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * g, t + (tipo === 'cristal' ? 0.012 : 0.004)); a.gain.setTargetAtTime(0, t + 0.012, c)
      o.connect(a); a.connect(d); o.start(t); o.stop(t + c * 7 + 0.1)
    }
    if (tipo !== 'cristal') { const n = ctx.createBufferSource(), h = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = ruido; h.type = 'lowpass'; h.frequency.value = tipo === 'marimba' ? 520 : 900; a.gain.setValueAtTime(v * 0.18, t); a.gain.setTargetAtTime(0, t, 0.008); n.connect(h); h.connect(a); a.connect(d); n.start(t, random() * 2); n.stop(t + 0.08) }
  }
  function arpa(m, t, v, moja = 0.7) {
    const c = (taller(ctx).cuerdas ??= [45, 53, 61, 69, 77].map((k) => cuerda(ctx, k))).reduce((a, b) => (Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a)), s = ctx.createBufferSource(), a = ctx.createGain(), h = ctx.createBiquadFilter()
    s.buffer = c.b; s.playbackRate.value = 2 ** ((m - c.m) / 12); h.type = 'lowpass'; h.frequency.value = 1000 + 6200 * v; h.Q.value = 0.3; a.gain.value = v
    s.connect(h); h.connect(a); a.connect(sitio(lado(m), moja)); s.start(t)
  }
  function flauta(m, t, dur, v) {
    const f = hz(m), d = sitio(entre(-0.3, 0.3), 1), en = ctx.createGain(), vib = ctx.createOscillator(), vg = ctx.createGain()
    en.gain.setValueAtTime(0, t); en.gain.linearRampToValueAtTime(v, t + 0.14); en.gain.setTargetAtTime(v * 0.72, t + 0.16, 0.5); en.gain.setTargetAtTime(0, t + dur * 0.92, 0.13); en.connect(d)
    vib.frequency.value = entre(4.4, 5.1); vg.gain.setValueAtTime(0, t); vg.gain.setTargetAtTime(f * 0.0045, t + 0.3, 0.4); vib.connect(vg); vib.start(t); vib.stop(t + dur + 1)
    for (const [k, g] of [[1, 1], [2, 0.13], [3, 0.045]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(f * k * 0.988, t); o.frequency.setTargetAtTime(f * k, t, 0.035); vg.connect(o.frequency); a.gain.value = g; o.connect(a); a.connect(en); o.start(t); o.stop(t + dur + 1) }
    const n = ctx.createBufferSource(), h = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = ruido; n.loop = true; h.type = 'bandpass'; h.frequency.value = f * 1.02; h.Q.value = 5; a.gain.value = 0.34; n.connect(h); h.connect(a); a.connect(en); n.start(t, random() * 2); n.stop(t + dur + 1)
  }
  // Colchón: ondas blandas que entran y salen sin que se note cuándo.
  function colchon(notas, t, dur, v, aire) {
    const lp = ctx.createBiquadFilter(), en = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), a = min(4.2, dur * 0.4)
    lp.type = 'lowpass'; lp.Q.value = 0.2; lp.frequency.value = 820; lp.frequency.automationRate = 'k-rate'; lfo.frequency.value = entre(0.04, 0.09); lg.gain.value = 280; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(t); lfo.stop(t + dur + 8)
    en.gain.setValueAtTime(0, t); en.gain.linearRampToValueAtTime(v, t + a); en.gain.setValueAtTime(v, t + dur); en.gain.setTargetAtTime(0, t + dur, 1.7); lp.connect(en); en.connect(sitio(0, 0.9))
    notas.forEach((m, i) => {
      const p = ctx.createStereoPanner(); p.pan.value = (i % 2 ? 1 : -1) * (0.25 + 0.12 * i); p.connect(lp)
      const h = ctx.createGain(); h.gain.value = 0.5 / (1 + i * 0.14); h.connect(p); const d = min(1, max(0.12, (m - 44) / 24)); for (const det of [-5 * d, 6 * d]) { const o = ctx.createOscillator(); o.setPeriodicWave(blanda); o.frequency.value = hz(m); o.detune.value = det; o.connect(h); o.start(t); o.stop(t + dur + 8) }
      // Aire que resuena en la misma nota, como cuando soplas en una botella.
      if (aire > 0 && i && i < 4) { const n = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(), e = ctx.createGain(); n.buffer = ruido; n.loop = true; h.type = 'bandpass'; h.frequency.value = hz(m + 12); h.Q.value = 55; g.gain.value = aire * 1.5; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a * 1.3); e.gain.setTargetAtTime(0, t + dur * 0.9, 1.6); n.connect(h); h.connect(g); g.connect(e); e.connect(hum); n.start(t, random() * 2); n.stop(t + dur + 8) }
    })
  }
  // Un piso suave, nunca un retumbo.
  function grave(m, t, dur, v) { while (m < 45) m += 12; const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = hz(m); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + 1.4); a.gain.setTargetAtTime(0, t + dur * 0.55, dur * 0.22); o.connect(a); a.connect(seco); o.start(t); o.stop(t + dur * 2) }
  const suena = (tipo, m, t, dur, v) => (tipo === 'arpa' ? arpa(m, t, v * 0.9) : tipo === 'flauta' ? flauta(m, t, dur, v * 0.42) : lamina(tipo, m, t, v * (tipo === 'marimba' ? 1.1 : tipo === 'cristal' ? 0.55 : 0.8)))

  const T = TEMAS[tema]
  let k = 0, sig = 0, ultimo = null, vuelta = 0, acorde = T.acordes[0]
  const nota = (g) => { if ((((g % 7) + 7) % 7) === T.evita) g++; const e = T.escala, o = floor(g / 7); return T.raiz + e[g - 7 * o] + 12 * o }
  // El motivo regresa cambiado: así se reconoce sin repetirse.
  function varia(m) { const r = random(); if (r < 0.3) return m; if (r < 0.55) return m.filter((x, i) => i === m.length - 1 || random() > 0.3); if (r < 0.8) { const s = uno([-1, 1, 2]); return m.map(([g, d]) => [g + s, d]) } return m.map(([g, d]) => [g, d * 1.25]) }
  function frase(t, tipo, fuerza, oct = 0) {
    const p = 60 / T.pulso, m = ultimo && random() < 0.45 ? varia(ultimo) : uno(T.motivos); ultimo = m
    let x = t; m.forEach(([g, d], i) => { suena(tipo, nota(g) + oct, x + entre(-0.012, 0.02), d * p, fuerza * entre(0.72, 1) * (i ? 1 : 0.9)); x += d * p }); return x
  }
  // Un acorde completo, con lo que pase encima.
  function pasa() {
    const p = 60 / T.pulso, c = T.acordes[k], dur = p * 4 * T.acorde, v = T.vol, t = sig, descansa = vuelta % 9 === 8; acorde = c
    colchon(c.map((s) => T.raiz + s), t, dur, 0.036 * v * T.colchon, T.aire); grave(T.raiz + T.bajo[k], t, dur, 0.045 * v)
    if (!descansa) {
      if (random() < T.arpegio) { const n = [...new Set(c.map((s) => T.raiz + s + (s < -4 ? 12 : 0)))].sort((a, b) => a - b), paso = entre(0.16, 0.3); let x = t + p * uno([0, 0.5, 1]); for (const m of random() < 0.3 ? [...n, n[n.length - 2]] : n) { arpa(m, x, 0.075 * v * entre(0.7, 1)); x += paso } }
      if (random() > T.calla) { const f = frase(t + p * uno([2, 3, 4]), T.voz, 0.115 * v); if (random() < 0.42 && f < t + dur - p * 3) frase(f + p * uno([1, 2]), T.otra, 0.075 * v, T.otra === 'flauta' ? 0 : -12) } else if (random() < 0.5) suena(T.voz, T.raiz + max(...c) + (max(...c) < 5 ? 12 : 0), t + p * uno([3, 5, 6]), p * 3, 0.07 * v)
    }
    sig = t + dur; vuelta++; let q; do q = floor(random() * T.acordes.length); while (q === k); k = random() < 0.62 ? (k + 1) % T.acordes.length : q
  }
  return {
    // Entra o se va poco a poco, con todo y su eco.
    nivel(x, seg) { const t = ctx.currentTime; for (const g of [bus.gain, manda.gain]) { g.cancelScheduledValues(t); if (seg) { g.setValueAtTime(x ? 0 : g.value, t); g.linearRampToValueAtTime(x, t + seg) } else g.value = x } },
    fuera() { bus.disconnect(); manda.disconnect() },
    // Deja escrito lo que sonará hasta «hasta» (segundos del reloj de audio).
    escribe(hasta) { if (sig < ctx.currentTime) sig = ctx.currentTime + 0.15; while (sig < hasta) pasa() },
    // Una o varias notas que siempre caen bien con lo que está sonando: para celebrar un toque o un hallazgo.
    toca(n = 1, v = 0.07) { const c = [...acorde].sort((a, b) => a - b), t = ctx.currentTime + 0.02, i = floor(random() * 2); for (let j = 0; j < n; j++) { const s = c[(i + j) % c.length] + 12 * floor((i + j) / c.length); lamina('celesta', T.raiz + 12 + (s < 0 ? s + 12 : s), t + j * 0.13, v * (0.8 + 0.1 * j)) } },
  }
}
