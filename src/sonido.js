// Sonidos creados en el momento con Web Audio. Las voces son una interpretación: nadie sabe cómo sonaban.
const {random,min,max}=Math
import {taller} from './comun/musica.js'
import {sonido as museo} from './comun/sonido.js'
import {VOCES} from './voces.js'
// La música y la voz son del museo; los pasos, el clima y los rugidos nacen en esta sala y la portada los toma prestados. Todo va por el mismo reloj.
export function atmosphere({cambia,avisa,falla,tema='valle',dato='data-go',clase='accion'}){
 const S=museo({tema,lista:VOCES,dato,clase,latencia:'interactive',cambia,avisa,falla})
 let au,sal,seco,viento,lluvia,rio,ruido
 const ahora=()=>au.currentTime
 function lazo(tipo,f,q,g0=0){const s=au.createBufferSource(),h=au.createBiquadFilter(),g=au.createGain();s.buffer=ruido;s.loop=true;h.type=tipo;h.frequency.value=f;h.Q.value=q;g.gain.value=g0;s.connect(h);h.connect(g);g.connect(sal);s.start(0,random()*2.5);return {g:g.gain,f:h.frequency}}
 S.alSonar((reloj,ambiente,directo)=>{
  au=reloj;const t=taller(au),e=au.createGain();ruido=t.ruido;sal=au.createGain();sal.gain.value=.75;sal.connect(ambiente)
  seco=au.createGain();seco.gain.value=.75;seco.connect(directo);e.gain.value=.5;seco.connect(e);e.connect(t.sala)
  viento=lazo('bandpass',340,.7);lluvia=lazo('highpass',2400,.3);rio=lazo('bandpass',880,.6)
 })
 function update(llueve,noche,t){
  if(!S.on||!S.suena)return;const k=ahora();viento.g.setTargetAtTime(.055+.03*Math.sin(t*.7),k,.5);viento.f.setTargetAtTime(320+120*Math.sin(t*.31),k,.6);lluvia.g.setTargetAtTime(llueve?.085:0,k,.5);rio.g.setTargetAtTime(.020+.006*Math.sin(t*1.9),k,.3)
  if(!noche&&!llueve&&random()<.045)trino()
  if(noche&&!llueve&&random()<.20)tono(3650+random()*500,4200,.07,.022,'sine',0,seco)
 }
 function tono(a,b,s,v,tipo='sine',en=0,a_=seco){if(!S.suena)return;const k=ahora()+en,o=au.createOscillator(),g=au.createGain();o.type=tipo;o.frequency.setValueAtTime(a,k);o.frequency.exponentialRampToValueAtTime(max(8,b),k+s);g.gain.setValueAtTime(0,k);g.gain.linearRampToValueAtTime(v,k+min(.02,s*.2));g.gain.exponentialRampToValueAtTime(.0001,k+s);o.connect(g);g.connect(a_);o.start(k);o.stop(k+s+.02)}
 function soplo(f0,f1,s,v,q=1,tipo='bandpass',en=0,at=.02){if(!S.suena)return;const k=ahora()+en,n=au.createBufferSource(),h=au.createBiquadFilter(),g=au.createGain();n.buffer=ruido;h.type=tipo;h.Q.value=q;h.frequency.setValueAtTime(f0,k);h.frequency.exponentialRampToValueAtTime(f1,k+s);g.gain.setValueAtTime(0,k);g.gain.linearRampToValueAtTime(v,k+at);g.gain.exponentialRampToValueAtTime(.0001,k+s);n.connect(h);h.connect(g);g.connect(seco);n.start(k,random()*3,s+.1)}
 function trino(){const f=1500+random()*1500,n=2+random()*4|0;for(let i=0;i<n;i++)tono(f*(1+.12*random()),f*(.8+.5*random()),.09+.05*random(),.010,'sine',i*.13)}
 let curva
 // Garganta: pulsos graves con temblor, ruido y tres resonancias que se abren junto con la mandíbula.
 function call(d,cerca=1){
  if(!S.suena)return;const k=ahora(),L=d.length,car=d.meat,trompa=d.id==='parasaurolophus',s=trompa?2.5:1.9,f=trompa?92:max(26,(car?150:120)/Math.sqrt(L)),en=au.createGain(),dis=au.createWaveShaper(),mez=au.createGain()
  curva??=Float32Array.from({length:1024},(_,i)=>{const x=i/512-1;return Math.tanh(x*3.2)});dis.curve=curva
  en.gain.setValueAtTime(0,k);en.gain.linearRampToValueAtTime(.55*cerca,k+.32);en.gain.setValueAtTime(.55*cerca,k+s*.62);en.gain.exponentialRampToValueAtTime(.0008,k+s+.35)
  const lfo=au.createOscillator(),lg=au.createGain();lfo.frequency.value=trompa?6:car?27:17;lg.gain.value=f*(trompa?.012:car?.30:.16);lfo.connect(lg);lfo.start(k);lfo.stop(k+s+.4)
  for(const [m,t,v] of trompa?[[1,'sawtooth',.4],[2.005,'triangle',.4],[3.01,'sine',.22]]:[[1,'sawtooth',.55],[1.013,'sawtooth',.42],[.503,'square',.34],[2.03,'sawtooth',.14]]){const o=au.createOscillator(),g=au.createGain();o.type=t;const F=f*m;o.frequency.setValueAtTime(F*(trompa?.8:.72),k);o.frequency.linearRampToValueAtTime(F*(trompa?1.25:1.28),k+s*.35);o.frequency.exponentialRampToValueAtTime(F*(trompa?.92:.55),k+s+.3);lg.connect(o.frequency);g.gain.value=v;o.connect(g);g.connect(dis);o.start(k);o.stop(k+s+.4)}
  if(!trompa){const n=au.createBufferSource(),h=au.createBiquadFilter(),g=au.createGain(),tr=au.createGain();n.buffer=ruido;n.loop=true;h.type='bandpass';h.frequency.value=car?620:380;h.Q.value=.6;g.gain.value=car?.95:.42;lfo.connect(tr.gain);tr.gain.value=.6;n.connect(h);h.connect(tr);tr.connect(g);g.connect(dis);n.start(k);n.stop(k+s+.4)}
  for(const [a,b,q,v] of trompa?[[230,310,5,1],[690,820,6,.45],[1400,1500,5,.12]]:car?[[150,390,2.4,1.25],[520,1050,3,.62],[1500,2300,2.5,.20]]:[[120,240,2.6,1.3],[380,620,3,.45],[900,1200,3,.10]]){const h=au.createBiquadFilter(),g=au.createGain();h.type='bandpass';h.Q.value=q;h.frequency.setValueAtTime(a,k);h.frequency.linearRampToValueAtTime(b,k+s*.38);h.frequency.linearRampToValueAtTime(a*.85,k+s+.2);g.gain.value=v;dis.connect(h);h.connect(g);g.connect(mez)}
  mez.connect(en);en.connect(seco);if(L>6)tono(f*1.3,22,s,.42*cerca,'sine',.12)
 }
 const hace={
  paso(p){tono(70+30*(1-min(1,p)),26,.30,.10+.30*min(1.2,p));soplo(420,120,.16,.05+.09*p,.8,'lowpass')},
  piedra(f){soplo(1900+random()*1400,700,.06,.16*f,3);tono(420+random()*380,180,.07,.12*f,'triangle')},
  cae(f){tono(120,48,.16,.30*f);soplo(500,160,.14,.16*f,.7,'lowpass')},golpe(f){tono(96,34,.22,.36*f);soplo(900,220,.12,.16*f,.8,'lowpass')},
  agua(f){soplo(700,2600,.34,.20*min(1.3,f),.7,'bandpass',0,.03);soplo(3200,1500,.5,.07*f,.5,'highpass',.05);for(let i=0;i<5;i++)tono(380+random()*500,900+random()*700,.07,.045*f,'sine',.12+random()*.4)},
  aire(){soplo(260,1100,.42,.26,1.4,'bandpass',.36,.18)},mordida(){tono(150,52,.13,.30);soplo(2200,500,.10,.26,1.1);for(let i=0;i<5;i++)soplo(1500+random()*900,500,.10,.09,1.2,'bandpass',.45+i*.24)},
  toque(){tono(74,52,.55,.20,'triangle');soplo(420,190,.6,.14,1.6,'bandpass',0,.16)},trueno(){soplo(900,60,3.4,.75,.4,'lowpass',0,.05);soplo(240,45,4.2,.70,.5,'lowpass',.35,.5);tono(52,24,2.4,.40)}
 }
 const ult={}
 return {...S,get on(){return S.on},get habla(){return S.habla},get reloj(){return S.reloj},update,call,evento(n,f=1){if(!S.on||!S.suena||!hace[n])return;const k=ahora();if(k-(ult[n]||-9)<.045)return;ult[n]=k;hace[n](min(1.4,f))}}
}
