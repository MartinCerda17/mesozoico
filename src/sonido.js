// Síntesis local de ambiente, pisadas y llamadas ilustrativas.
export function atmosphere(){
 let audio,master,wind,shower,filter,on=false
 function loop(f,q){
  const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),a=buffer.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  const src=audio.createBufferSource(),shape=audio.createBiquadFilter(),g=audio.createGain()
  shape.type='bandpass';shape.frequency.value=f;shape.Q.value=q
  src.buffer=buffer;src.loop=true;src.connect(shape);shape.connect(g);g.connect(master)
  g.gain.value=0;src.start();return g
 }
 function toggle(){
  if(!audio){
   audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination)
   wind=loop(331,.74);shower=loop(2870,.42);filter=loop(69,2)
  }
  audio.resume();on=!on
  master.gain.setTargetAtTime(on?.59:0,audio.currentTime,.13)
  return on
 }
 function update(rain,night,t){
  if(!audio||!on)return
  const k=audio.currentTime
  wind.gain.setTargetAtTime(.118+.041*Math.sin(t*.71),k,.4)
  shower.gain.setTargetAtTime(rain?.176:0,k,.39)
  filter.gain.setTargetAtTime(rain?.313:.049,k,.6)
 }
 function pulse(from,to,time,volume,type='sine',wait=0){
  if(!on)return
  const start=audio.currentTime+wait,o=audio.createOscillator(),g=audio.createGain()
  o.type=type;o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(to,start+time)
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(volume,start+time*.13);g.gain.exponentialRampToValueAtTime(.00001,start+time)
  o.connect(g);g.connect(master);o.start(start);o.stop(start+time)
 }
 return {toggle,update,
  foot:()=>pulse(92,34,.31,.138),
  cricket:()=>pulse(3770,4300,.076,.035),
  call(d){const f=d.meat?112:159;for(let i=0;i<8;i++)pulse(f+i*3,39+i*1.87,1.61,.044,'triangle',i*.047);pulse(f*.62,f*.293,1.41,.151)}
 }
}
