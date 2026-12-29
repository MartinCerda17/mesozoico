// Sonidos creados en el momento con Web Audio. Las voces son una interpretación: nadie sabe cómo sonaban.
const {random,min,max}=Math
export function atmosphere(){
 let au,sal,seco,eco,viento,lluvia,rio,ruido,on=false
 const ahora=()=>au.currentTime
 function impulso(s,k){const n=au.sampleRate*s|0,b=au.createBuffer(2,n,au.sampleRate);for(let c=0;c<2;c++){const a=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){y+=((random()*2-1)-y)*.35;a[i]=y*(1-i/n)**k}}return b}
 function lazo(tipo,f,q,g0=0){const s=au.createBufferSource(),h=au.createBiquadFilter(),g=au.createGain();s.buffer=ruido;s.loop=true;h.type=tipo;h.frequency.value=f;h.Q.value=q;g.gain.value=g0;s.connect(h);h.connect(g);g.connect(sal);s.start(0,random()*3);return {g:g.gain,f:h.frequency}}
 function toggle(){
  if(!au){
   au=new (globalThis.AudioContext||globalThis.webkitAudioContext)();sal=au.createGain();sal.gain.value=0;const co=au.createDynamicsCompressor();co.threshold.value=-16;co.ratio.value=5;sal.connect(co);co.connect(au.destination)
   ruido=au.createBuffer(1,au.sampleRate*4,au.sampleRate);const a=ruido.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=random()*2-1
   seco=au.createGain();seco.connect(sal);eco=au.createConvolver();eco.buffer=impulso(2.6,2.6);const e=au.createGain();e.gain.value=.55;seco.connect(eco);eco.connect(e);e.connect(sal)
   viento=lazo('bandpass',340,.7);lluvia=lazo('highpass',2400,.3);rio=lazo('bandpass',880,.6)
  }
  au.resume();on=!on;sal.gain.setTargetAtTime(on?.75:0,ahora(),.12);return on
 }
 function update(llueve,noche,t){
  if(!on)return;const k=ahora();viento.g.setTargetAtTime(.055+.03*Math.sin(t*.7),k,.5);viento.f.setTargetAtTime(320+120*Math.sin(t*.31),k,.6);lluvia.g.setTargetAtTime(llueve?.085:0,k,.5);rio.g.setTargetAtTime(.020+.006*Math.sin(t*1.9),k,.3)
  if(!noche&&!llueve&&random()<.045)trino()
  if(noche&&!llueve&&random()<.20)tono(3650+random()*500,4200,.07,.022,'sine',0,seco)
 }
 function tono(a,b,s,v,tipo='sine',en=0,a_=seco){if(!on)return;const k=ahora()+en,o=au.createOscillator(),g=au.createGain();o.type=tipo;o.frequency.setValueAtTime(a,k);o.frequency.exponentialRampToValueAtTime(max(8,b),k+s);g.gain.setValueAtTime(0,k);g.gain.linearRampToValueAtTime(v,k+min(.02,s*.2));g.gain.exponentialRampToValueAtTime(.0001,k+s);o.connect(g);g.connect(a_);o.start(k);o.stop(k+s+.02)}
 function soplo(f0,f1,s,v,q=1,tipo='bandpass',en=0,at=.02){if(!on)return;const k=ahora()+en,n=au.createBufferSource(),h=au.createBiquadFilter(),g=au.createGain();n.buffer=ruido;h.type=tipo;h.Q.value=q;h.frequency.setValueAtTime(f0,k);h.frequency.exponentialRampToValueAtTime(f1,k+s);g.gain.setValueAtTime(0,k);g.gain.linearRampToValueAtTime(v,k+at);g.gain.exponentialRampToValueAtTime(.0001,k+s);n.connect(h);h.connect(g);g.connect(seco);n.start(k,random()*3,s+.1)}
 function trino(){const f=1500+random()*1500,n=2+random()*4|0;for(let i=0;i<n;i++)tono(f*(1+.12*random()),f*(.8+.5*random()),.09+.05*random(),.010,'sine',i*.13)}
 let curva
 // Garganta: pulsos graves con temblor, ruido y tres resonancias que se abren junto con la mandíbula.
 function call(d){
  if(!on)return;const k=ahora(),L=d.length,car=d.meat,trompa=d.id==='parasaurolophus',s=trompa?2.5:1.9,f=trompa?92:max(26,(car?150:120)/Math.sqrt(L)),en=au.createGain(),dis=au.createWaveShaper(),mez=au.createGain()
  curva??=Float32Array.from({length:1024},(_,i)=>{const x=i/512-1;return Math.tanh(x*3.2)});dis.curve=curva
  en.gain.setValueAtTime(0,k);en.gain.linearRampToValueAtTime(.55,k+.32);en.gain.setValueAtTime(.55,k+s*.62);en.gain.exponentialRampToValueAtTime(.0008,k+s+.35)
  const lfo=au.createOscillator(),lg=au.createGain();lfo.frequency.value=trompa?6:car?27:17;lg.gain.value=f*(trompa?.012:car?.30:.16);lfo.connect(lg);lfo.start(k);lfo.stop(k+s+.4)
  for(const [m,t,v] of trompa?[[1,'sawtooth',.4],[2.005,'triangle',.4],[3.01,'sine',.22]]:[[1,'sawtooth',.55],[1.013,'sawtooth',.42],[.503,'square',.34],[2.03,'sawtooth',.14]]){const o=au.createOscillator(),g=au.createGain();o.type=t;const F=f*m;o.frequency.setValueAtTime(F*(trompa?.8:.72),k);o.frequency.linearRampToValueAtTime(F*(trompa?1.25:1.28),k+s*.35);o.frequency.exponentialRampToValueAtTime(F*(trompa?.92:.55),k+s+.3);lg.connect(o.frequency);g.gain.value=v;o.connect(g);g.connect(dis);o.start(k);o.stop(k+s+.4)}
  if(!trompa){const n=au.createBufferSource(),h=au.createBiquadFilter(),g=au.createGain(),tr=au.createGain();n.buffer=ruido;n.loop=true;h.type='bandpass';h.frequency.value=car?620:380;h.Q.value=.6;g.gain.value=car?.95:.42;lfo.connect(tr.gain);tr.gain.value=.6;n.connect(h);h.connect(tr);tr.connect(g);g.connect(dis);n.start(k);n.stop(k+s+.4)}
  for(const [a,b,q,v] of trompa?[[230,310,5,1],[690,820,6,.45],[1400,1500,5,.12]]:car?[[150,390,2.4,1.25],[520,1050,3,.62],[1500,2300,2.5,.20]]:[[120,240,2.6,1.3],[380,620,3,.45],[900,1200,3,.10]]){const h=au.createBiquadFilter(),g=au.createGain();h.type='bandpass';h.Q.value=q;h.frequency.setValueAtTime(a,k);h.frequency.linearRampToValueAtTime(b,k+s*.38);h.frequency.linearRampToValueAtTime(a*.85,k+s+.2);g.gain.value=v;dis.connect(h);h.connect(g);g.connect(mez)}
  mez.connect(en);en.connect(seco);if(L>6)tono(f*1.3,22,s,.42,'sine',.12)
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
 return {toggle,update,call,evento(n,f=1){if(!on||!hace[n])return;const k=ahora();if(k-(ult[n]||-9)<.045)return;ult[n]=k;hace[n](min(1.4,f))},get on(){return on}}
}
