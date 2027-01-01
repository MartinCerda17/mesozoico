import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Mesh, PlaneGeometry, Points, ShaderMaterial, Vector3 } from 'three'
import { RUIDO } from './horno.js'
import { aire } from './materia.js'
import { PI, semilla } from './base.js'

// Lo que solo se ve de noche: luciérnagas que encienden despacio y una neblina baja junto al agua.
// Todo se mueve en la tarjeta gráfica: el procesador solo dice dónde se está mirando. De día no se dibuja nada.
const CAJA = 110
export function noche(S, T, { luciernagas = 0, neblina = 1, color = '#d8ff6a', alto = 2.4 } = {}) {
  const cosas = [],
    comun = { tiempo: aire.tiempo, alturas: { value: T.alturas }, lado: { value: T.lado }, foco: { value: new Vector3() }, fuerza: { value: 0 } }
  if (luciernagas) {
    const r = semilla(91),
      p = new Float32Array(luciernagas * 3).map(() => r()),
      g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(p, 3))
    const m = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { ...comun, color: { value: new Color(color) }, px: { value: 900 }, cuantas: { value: 1 }, alto: { value: alto } },
      vertexShader: `uniform float tiempo,lado,fuerza,px,alto,cuantas;uniform vec3 foco;uniform sampler2D alturas;varying float vLuz;
void main(){float c=${CAJA.toFixed(1)},f=position.y*43.7;vec2 b=position.xz*c;b+=vec2(sin(tiempo*.23+f)+.5*sin(tiempo*.61+f*2.3),cos(tiempo*.19+f*1.7)+.5*cos(tiempo*.53+f*3.1))*1.6;
 // Una caja que se repite alrededor de la mirada: siempre hay luciérnagas cerca sin tener miles.
 vec2 q=mod(b-foco.xz+c*.5,c)-c*.5,w=foco.xz+q;float h=texture2D(alturas,w/lado+.5).r;
 float y=max(h,0.)+.35+alto*fract(position.y*7.31)+.35*sin(tiempo*.7+f*5.);
 // Encienden y se apagan en varios segundos: nada parpadea.
 float s=sin(tiempo*(.32+.22*fract(f))+f*6.);vLuz=fuerza*cuantas*pow(max(s,0.),1.5)*(1.-smoothstep(c*.36,c*.5,length(q)));
 vec4 v=viewMatrix*vec4(w.x,y,w.y,1.);gl_Position=projectionMatrix*v;gl_PointSize=vLuz<=.002?0.:clamp(px*.62/-v.z,5.5,64.);if(vLuz<=.002)gl_Position.z=2.*gl_Position.w;}`,
      fragmentShader: `uniform vec3 color;varying float vLuz;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*26.)*2.2+exp(-r*3.6)*.34*(1.-smoothstep(.7,1.,r));gl_FragColor=vec4(mix(color,vec3(1.,1.,.86),exp(-r*r*40.))*a*vLuz,1.);}`,
    })
    const o = new Points(g, m)
    o.frustumCulled = false
    o.renderOrder = 8
    o.raycast = () => {}
    cosas.push(o)
  }
  for (let i = 0; i < neblina; i++) {
    const m = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...comun, tono: { value: new Color('#8fa9d6') }, y0: { value: 0.75 + i * 0.95 }, ojo: aire.ojo },
      vertexShader: 'varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform float tiempo,lado,fuerza,y0;uniform vec3 tono,ojo;uniform sampler2D alturas;varying vec3 vP;
${RUIDO}
void main(){float h=texture2D(alturas,vP.xz/lado+.5).r,e=vP.y-h;if(e<.02)discard;
 // Se junta en lo bajo y sobre el agua; donde el terreno sube, se deshace sin dejar filo.
 float hondo=smoothstep(.02,1.9,e),n=fb(vP.xz*.034+vec2(tiempo*.020,-tiempo*.012)+y0*7.),m=smoothstep(.30,.74,n);
 float d=distance(ojo,vP),a=hondo*m*smoothstep(26.,62.,d)*(1.-smoothstep(120.,260.,d))*smoothstep(.05,.24,abs(vP.y-ojo.y)/d); // de cerca o de canto cortaría en seco lo que atraviesa
 gl_FragColor=vec4(tono,a*fuerza*.42);}`,
    })
    const o = new Mesh(new PlaneGeometry(T.lado * 0.8, T.lado * 0.8).rotateX(-PI / 2), m)
    o.position.y = 0.75 + i * 0.95
    o.renderOrder = 6 + i
    o.frustumCulled = false
    o.raycast = () => {}
    cosas.push(o)
  }
  for (const o of cosas) {
    o.visible = false
    S.add(o)
  }
  return {
    // n: qué tan de noche es. alto: altura de la pantalla en pixeles, para el tamaño de cada luz.
    // cuantas: de 0 a 1, para las que solo salen en ciertos meses.
    actualiza(foco, n, px = 900, cuantas = 1) {
      const f = Math.max(0, (n - 0.35) / 0.65)
      comun.foco.value.set(foco.x, 0, foco.z)
      comun.fuerza.value = f
      for (const o of cosas) {
        o.visible = f > 0.01 && (!o.isPoints || cuantas > 0.01)
        if (o.isPoints) {
          o.material.uniforms.px.value = px
          o.material.uniforms.cuantas.value = cuantas
        }
      }
    },
    libera() {
      for (const o of cosas) {
        o.removeFromParent()
        o.geometry.dispose()
        o.material.dispose()
      }
    },
  }
}
