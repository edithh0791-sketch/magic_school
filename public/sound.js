// Small synthesizer: glass bells, harp ostinato and spell accents.
export class Sound {
  constructor(prefs) {
    this.prefs = prefs
    this.beat = 0
    this.next = 0
  }
  unlock() {
    if (!window.AudioContext) return
    if (!this.audio) {
      this.audio = new AudioContext()
      this.out = this.audio.createGain()
      this.out.gain.value = 0.4
      this.out.connect(this.audio.destination)
    }
    if (this.audio.state === 'suspended') this.audio.resume().catch(() => {})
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
    env.connect(this.out)
    osc.start(t)
    osc.stop(t + d)
  }
  play(action, id) {
    if (!this.prefs.sound || !this.audio) return
    if(action==='tone'){
      const f=[523.25,587.33,659.26,698.46,783.99,880,987.77,1046.5][id]
      if(f){this.note(f,1.35,.21);this.note(f*2,.64,.048)}
    }else if (action === 'cast') {
      const f = [900, 1350, 170, 720, 523, 310, 660][id]
      this.note(f, 0.25, 0.14, 0, 'triangle', id === 5 ? 70 : f * 1.65)
      if (id === 3 || id === 4 || id === 6)
        [1, 1.25, 1.5, 2].forEach((r, i) => this.note(f * r, 0.69, 0.12, i * 0.084))
    } else if (action === 'kill'||action==='pickup') {
      this.note(1120, 0.21, 0.08)
      this.note(1460, 0.24, 0.07, 0.075)
    } else if (action === 'hurt' || action === 'meteor') this.note(145, 0.46, 0.23, 0, 'triangle', 32)
    else if (action === 'hit') this.note(310, 0.13, 0.07, 0, 'triangle', 60)
    else if (action === 'lost') [392, 330, 262, 196].forEach((f, i) => this.note(f, 1.1, 0.17, i * 0.22))
    else if (['level', 'won', 'clear', 'wave'].includes(action))
      [523, 659, 784, 1046].forEach((f, i) => this.note(f, 0.67, 0.15, i * 0.09))
    else if (action === 'click') this.note(630, 0.19, 0.09, 0, 'sine', 820)
  }
  music(stage) {
    if (!this.prefs.music || !this.audio || this.audio.state !== 'running') return
    if (this.next > this.audio.currentTime) return
    const b = this.beat++ % 64,
      root = [261.6, 220, 196][stage]
    const chord = [
      [0, 4, 7, 11],
      [-5, 0, 4, 7],
      [-3, 0, 4, 7],
      [-7, -3, 0, 4],
      [-5, 0, 4, 7],
      [-8, -5, 0, 4],
      [-7, -3, 0, 5],
      [-5, -1, 2, 7],
    ][Math.floor(b / 8)]
    const hz = (n) => root * 2 ** (n / 12)
    if (b % 8 === 0) {
      this.note(hz(chord[0] - 12), 2.5, 0.078)
      for (const n of chord) this.note(hz(n), 2.4, 0.026, 0, 'triangle')
    }
    if (b % 4 !== 3) this.note(hz(chord[[0, 2, 3, 1, 2, 1, 3, 2][b % 8]] + 12), 0.93, 0.06)
    this.next = this.audio.currentTime + 0.29
  }
}
