import {scores,cues} from './score.js'

// [attack, peak hold, sustain, partial amplitudes]. A single instance shares the
// small wavetables and noise buffer between the soundtrack and combat effects.
const voices={
 keys:[.006,.021,.43,[1,.53,.19,.17,.034,.054,.016]],
 bells:[.008,.04,.36,[1,.38,.08,.021,.01,.16]],
 bass:[.025,.08,.48,[1,.44,.12,.07]],
 strings:[.22,.3,.83,[1,.26,.17,.14,.08,.05,.04,.02]],
 flute:[.052,.081,.71,[1,.14,.058,.02]],
 reed:[.046,.071,.69,[1,.064,.28,.04,.081]],
 plucks:[.004,.008,.24,[1,.31,.22,.092,.061,.039]],
 horn:[.032,.09,.66,[1,.63,.21,.15,.068,.04]],
 drum:[.003,.012,.26,[1,.21,.22]],
 tap:[.002,.005,.073,[]]
}
export function instrumentBank(a){
 const waves={}
 for(const [name,[,,,spectrum]] of Object.entries(voices)){
   if(!spectrum.length)continue
   waves[name]=a.createPeriodicWave(new Float32Array(spectrum.length+1),Float32Array.of(0,...spectrum))
 }
 const noise=a.createBuffer(1,Math.ceil(a.sampleRate*.7),a.sampleRate)
 const arr=noise.getChannelData(0)
 let prev=0
 for(let i=0;i<arr.length;i++){
   const v=Math.random()-.5
   arr[i]=v-prev
   prev=v
 }
 return {waves,noise}
}

export function voiceNote(a,bank,dest,time,{voice,hz,duration,volume,pan=0,delay=0}){
 const [rise,peak,sustain]=voices[voice],t=time+delay
 const gain=a.createGain(),amp=gain.gain
 const from=t+Math.min(rise,duration*.23),to=t+Math.min(peak,duration*.32)
 const end=t+duration
 amp.setValueAtTime(0,t)
 amp.linearRampToValueAtTime(volume,from)
 amp.linearRampToValueAtTime(volume*.96,to)
 amp.exponentialRampToValueAtTime(volume*sustain,t+duration*(sustain>.5?.69:.45))
 amp.exponentialRampToValueAtTime(.00001,end)
 amp.linearRampToValueAtTime(0,end+.007)
 if(pan&&a.createStereoPanner){
    const panner=a.createStereoPanner()
    panner.pan.value=pan
    gain.connect(panner)
    panner.connect(dest)
 }else gain.connect(dest)
 let src
 if(voice==='tap'){
    src=a.createBufferSource()
    src.buffer=bank.noise
 }else{
    src=a.createOscillator()
    src.setPeriodicWave(bank.waves[voice])
    src.frequency.setValueAtTime(hz,t)
    if(voice==='drum')src.frequency.exponentialRampToValueAtTime(38,t+.1)
    if((voice==='flute'||voice==='reed')&&duration>.55){
      for(let i=0;i<Math.floor(duration*11);i++)
        src.detune.linearRampToValueAtTime((i%2?1:-1)*Math.min(7,i*1.8),t+(i+1)/11)
    }
 }
 src.connect(gain)
 src.start(t)
 src.stop(end+.012)
}

export function room(a,dest){
 const dry=a.createGain(),wet=a.createGain(),echo=a.createDelay(.5),low=a.createBiquadFilter()
 echo.delayTime.value=.276
 wet.gain.value=.14
 low.type='lowpass'
 low.frequency.value=2650
 dry.connect(dest)
 dry.connect(echo)
 echo.connect(low)
 low.connect(wet)
 wet.connect(dest)
 wet.connect(echo)
 return dry
}

const toneHz=[523.25,587.33,659.26,698.46,783.99,880,987.77,1046.5]
export class Sound {
  constructor(prefs) {
    this.prefs = prefs
    this.beat = 0
    this.next = 0
    this.track=''
    this.lastHit=-1
  }
  unlock() {
    if (!window.AudioContext) return
    if (!this.audio) {
      const a=this.audio=new AudioContext()
      this.bank=instrumentBank(a)
      const master=a.createGain()
      master.gain.value=.69
      const limit=a.createDynamicsCompressor()
      limit.threshold.value=-14
      limit.knee.value=10
      limit.ratio.value=5
      master.connect(limit)
      limit.connect(a.destination)
      this.fx = a.createGain()
      this.fx.connect(master)
      this.song =a.createGain()
      this.song.connect(master)
      this.stage=room(a,this.song)
      this.volume()
    }
    if (this.audio.state === 'suspended') this.audio.resume().catch(() => {})
  }
  volume(){
    if(!this.audio)return
    const t=this.audio.currentTime
    for(const [bus,enabled,key] of [[this.fx,'sound','effectsVolume'],[this.song,'music','musicVolume']]){
      const n=this.prefs[enabled]?(this.prefs[key]??70)/100:0
      bus.gain.cancelScheduledValues(t)
      bus.gain.setTargetAtTime(n,t,.028)
    }
  }
  note(f, d, v, delay = 0, type = 'sine', end = f) {
    if (!this.audio || this.audio.state !== 'running') return
    const a = this.audio,
      t = a.currentTime + delay,
      osc = a.createOscillator(),
      env = a.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(f, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + d)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(v, t + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, t + d)
    osc.connect(env)
    env.connect(this.fx)
    osc.start(t)
    osc.stop(t + d)
  }
  play(action, id, student=0) {
    const a=this.audio
    if (!this.prefs.sound || !a||a.state!=='running') return
    const accent=(voice,hz,duration,volume,delay=0,pan=0)=>voiceNote(a,this.bank,this.fx,a.currentTime,{voice,hz,duration,volume,delay,pan})
    if(action==='tone'){
      const f=toneHz[id]
      if(f){accent('keys',f,1.42,.24);this.note(f*2,.67,.041)}
    }else if(action==='special'){
      const f=[392,246.94,440,330,523.25,196][student]
      accent('drum',138,.43,.29)
      ;[1,1.5,2,2.5].forEach((r,i)=>accent(i%2?'bells':'plucks',f*r,.81,.122,.067*i,(i-2)*.18))
    }else if (action === 'cast') {
      const f = [832, 1046, 170, 695, 523, 310, 659][id]
      if(id<=2){
        const root=[523.25,130.81,698.46,196,392,146.83][student]*(id===1?1.5:id===2?.75:1)
        const whoosh=student===1||student===3
        if(whoosh||student===5){
           accent('tap',0,whoosh?.15:.22,.143)
           this.note(root*1.45,.23,.19,0,'triangle',whoosh?90:40)
        }else{
           accent(['bells','keys','plucks','plucks','keys','horn'][student],root,id?.44:.23,id?.16:.1)
           this.note(root*1.4,.17,.065,0,'sine',root*2)
        }
        if(id===1||id===2)accent('plucks',root*2,.5,.14,.054)
      }else if(id===5){
         accent('tap',0,.3,.097)
         this.note(f,.22,.107,0,'triangle',70)
      }else {
        for(const [i,r] of [1,1.25,1.5,2].entries())accent('bells',f*r,.78,.128,i*.084)
        if(id===4)accent('bass',130.81,1.23,.19)
      }
    } else if (action === 'kill'||action==='pickup') {
      this.note(1046, 0.21, 0.08)
      this.note(1318, 0.24, 0.07, 0.075)
    } else if (action === 'hurt' || action === 'meteor') this.note(145, 0.46, 0.23, 0, 'triangle', 32)
    else if (action === 'hit'){
      if(a.currentTime-this.lastHit<.052)return
      this.lastHit=a.currentTime
      this.note(310, 0.13, 0.071, 0, 'triangle', 60)
    }else if (action === 'lost') [392, 330, 262, 196].forEach((f, i) => this.note(f, 1.1, 0.17, i * 0.22))
    else if (['level', 'won', 'clear', 'wave'].includes(action))
      [523, 659, 784, 1046].forEach((f, i) => accent('bells',f,.74,.15,i*.092))
    else if (action === 'click') this.note(630, 0.13, 0.069, 0, 'sine', 820)
  }
  music(track) {
    const a=this.audio
    if (!a || a.state!=='running') return
    if(!this.prefs.music)track=''
    if(track!==this.track){
      const t=a.currentTime
      if(this.channel){
        this.channel.gain.cancelScheduledValues(t)
        this.channel.gain.setTargetAtTime(0,t,.18)
      }
      this.track=track
      this.beat=0
      this.next=t+.03
      if(track){
        this.channel=a.createGain()
        this.channel.gain.value=.07
        this.channel.gain.setTargetAtTime(1,t,.25)
        this.channel.connect(this.stage)
      }else this.channel=null
    }
    const score=scores[track]
    if(!score)return
    const now=a.currentTime
    if(this.next<now-.12)this.next=now+.016
    while(this.next<now+.16){
      for(const cue of cues(score,this.beat++))voiceNote(a,this.bank,this.channel,Math.max(this.next,now),cue)
      this.next+=score.step
    }
  }
}
