// Lo que se oye en un jardín cuando nadie habla: brisa, agua, pájaros a lo lejos y grillos de noche.
import { taller } from './musica.js'
const { random, floor, max } = Math, entre = (a, b) => a + (b - a) * random()
export function naturaleza(ctx, salida) {
  const { ruido, sala } = taller(ctx), hum = ctx.createGain(), seco = ctx.createGain()
  hum.gain.value = 0.9; seco.gain.value = 0.3; hum.connect(sala); seco.connect(salida)
  function lazo(tipo, f, q, pan) { const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = ruido; s.loop = true; h.type = tipo; h.frequency.value = f; h.Q.value = q; g.gain.value = 0; p.pan.value = pan; s.connect(h); h.connect(g); g.connect(p); p.connect(salida); s.start(0, random() * 2.5); return { g: g.gain, f: h.frequency } }
  const viento = [lazo('lowpass', 420, 0.3, -0.5), lazo('lowpass', 520, 0.3, 0.5)], hojas = lazo('bandpass', 3400, 0.5, 0.1), agua = [lazo('bandpass', 760, 0.7, -0.25), lazo('bandpass', 1500, 0.9, 0.3)]
  let E = { brisa: 0, aves: 0, grillos: 0, agua: 0 }, sig = 0, ave = 0, grillo = 0
  // Un silbido corto que sube o baja, con su distancia.
  function silbo(a, b, t, s, v, pan, vib = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan
    o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + s); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + s * 0.28); g.gain.linearRampToValueAtTime(0, t + s)
    if (vib) { const l = ctx.createOscillator(), k = ctx.createGain(); l.frequency.value = vib; k.gain.value = a * 0.03; l.connect(k); k.connect(o.frequency); l.start(t); l.stop(t + s) }
    o.connect(g); g.connect(p); p.connect(hum); p.connect(seco); o.start(t); o.stop(t + s + 0.02)
  }
  const CANTO = [
    // Gorjeo: varias notas ligeras, ninguna igual.
    (t, v, x) => { const f = entre(2300, 3300); let k = t; for (let i = 0, n = 4 + floor(random() * 4); i < n; i++) { const s = entre(0.07, 0.17); silbo(f * entre(0.85, 1.25), f * entre(0.8, 1.35), k, s, v * entre(0.5, 1), x); k += s + entre(0.03, 0.1) } },
    // Paloma: cu-cuuu, cu.
    (t, v, x) => { const f = entre(455, 520); silbo(f, f * 1.04, t, 0.2, v * 1.5, x); silbo(f * 1.12, f * 1.02, t + 0.32, 0.62, v * 2, x, 18); silbo(f, f * 0.96, t + 1.1, 0.34, v * 1.5, x); if (random() < 0.6) silbo(f, f * 0.96, t + 1.62, 0.34, v * 1.3, x) },
    // Dos notas largas que bajan.
    (t, v, x) => { const f = entre(2600, 3400); silbo(f, f * 0.98, t, 0.34, v, x); silbo(f * 0.79, f * 0.77, t + 0.42, 0.5, v, x) },
    // Trino parejo que se apaga.
    (t, v, x) => { const f = entre(3300, 4200), n = 9 + floor(random() * 6); for (let i = 0; i < n; i++) silbo(f * 1.06, f * 0.93, t + i * 0.074, 0.055, v * 0.6 * (1 - i / n * 0.7), x) },
  ]
  return {
    pon(x, seg = 2) { E = { brisa: 0, aves: 0, grillos: 0, agua: 0, ...x }; const t = ctx.currentTime; agua.forEach((a, i) => a.g.setTargetAtTime(E.agua * (i ? 0.012 : 0.03), t, seg)) },
    escribe(hasta) {
      if (sig < ctx.currentTime) sig = ctx.currentTime + 0.1
      while (sig < hasta) {
        const t = sig, r = 0.35 + 0.65 * random() ** 1.5
        viento.forEach((v, i) => { v.g.setTargetAtTime(E.brisa * 0.075 * r * (i ? 0.8 : 1), t, 1.6); v.f.setTargetAtTime(300 + 380 * r, t, 1.8) }); hojas.g.setTargetAtTime(E.brisa * 0.011 * max(0, r - 0.3), t, 1.3)
        if (ave <= t && E.aves > 0) { const x = entre(-0.8, 0.8), c = CANTO[floor(random() * CANTO.length)], v = 0.036 * entre(0.35, 1); c(t + 0.1, v, x); if (random() < 0.45) c(t + entre(2.4, 4), v * 0.8, x); ave = t + entre(5, 15) / E.aves }
        if (grillo <= t && E.grillos > 0) { const f = entre(4150, 4500), x = entre(-0.7, 0.7); let k = t; for (let i = 0, n = 4 + floor(random() * 6); i < n; i++) { for (let j = 0; j < 3; j++) silbo(f, f * 0.99, k + j * 0.034, 0.024, 0.0075 * E.grillos, x); k += entre(0.52, 0.6) } grillo = t + entre(3, 7) }
        sig += entre(2.2, 3.8)
      }
    },
  }
}
